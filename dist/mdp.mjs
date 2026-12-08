#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import http from "node:http";
import crypto from "node:crypto";
import net from "node:net";
import os from "node:os";
// src/daemon/http.ts
/**
* HTTP building blocks for the daemon. API for other modules:
*
*   const d = await createDaemon({ runDir, idleMs, version })   // lifecycle.ts
*   d.tcp.get('/s/x', ({ req, res, url, match }) => { ... })    // loopback TCP: Host + token checked
*   d.sock.post('/ingest', async ({ req, res }) => { ... })     // Unix socket: no token (0700 dir)
*   d.touch()              // call on every push (resets the idle timer)
*   d.sseClientOpened() / d.sseClientClosed()   // keep the daemon alive while pages stream
*   d.close(); await d.closed
*
* Router.get/post/put/delete(path | RegExp, handler). A string matches the
* pathname exactly; a RegExp is tested against the pathname and its match is
* passed as `ctx.match`. Handlers may be async; a thrown error answers 500.
* Unmatched routes answer 404. Auth is done before routing on the TCP side:
* handlers never see unauthenticated requests.
*/
var Router = class {
	routes = [];
	add(method, path, handler) {
		this.routes.push({
			method,
			path,
			handler
		});
		return this;
	}
	get(path, h) {
		return this.add("GET", path, h);
	}
	post(path, h) {
		return this.add("POST", path, h);
	}
	put(path, h) {
		return this.add("PUT", path, h);
	}
	delete(path, h) {
		return this.add("DELETE", path, h);
	}
	async dispatch(req, res, url) {
		const method = req.method === "HEAD" ? "GET" : req.method;
		for (const r of this.routes) {
			if (r.method !== method) continue;
			let match = null;
			if (typeof r.path === "string") {
				if (r.path !== url.pathname) continue;
			} else {
				match = url.pathname.match(r.path);
				if (!match) continue;
			}
			try {
				await r.handler({
					req,
					res,
					url,
					match
				});
			} catch (e) {
				if (!res.headersSent) send(res, 500, "internal error");
				else res.destroy();
				console.error("mdp: handler error", e);
			}
			return;
		}
		send(res, 404, "not found");
	}
};
function send(res, status, body = "", type) {
	const isObj = typeof body === "object";
	res.writeHead(status, {
		"content-type": type ?? (isObj ? "application/json" : "text/plain; charset=utf-8"),
		"cache-control": "no-store"
	});
	res.end(isObj ? JSON.stringify(body) : body);
}
var COOKIE = "mdpk";
function cookieOf(req, name) {
	for (const part of (req.headers.cookie ?? "").split(";")) {
		const i = part.indexOf("=");
		if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
	}
	return null;
}
function tokenEq(a, token) {
	if (!a) return false;
	const x = crypto.createHash("sha256").update(a).digest();
	const y = crypto.createHash("sha256").update(token).digest();
	return crypto.timingSafeEqual(x, y);
}
/** The TCP server: Host check (403), token check (401), then the router. */
function createTcpServer(router, token, getPort) {
	return http.createServer(async (req, res) => {
		const port = getPort();
		const host = req.headers.host;
		if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return send(res, 403, "forbidden");
		let url;
		try {
			url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
		} catch {
			return send(res, 400, "bad request");
		}
		if (tokenEq(url.searchParams.get("k"), token)) {
			const cookie = `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/`;
			if (req.method === "GET" && (req.headers.accept ?? "").includes("text/html")) {
				url.searchParams.delete("k");
				res.writeHead(302, {
					"set-cookie": cookie,
					location: url.pathname + url.search + url.hash,
					"cache-control": "no-store"
				});
				res.end();
				return;
			}
			res.setHeader("set-cookie", cookie);
		} else if (!tokenEq(cookieOf(req, "mdpk"), token)) return send(res, 401, "unauthorized");
		await router.dispatch(req, res, url);
	});
}
// src/daemon/socket.ts
/** Does something answer on this Unix socket? */
function probe(sockPath, timeoutMs = 1e3) {
	return new Promise((resolve) => {
		const c = net.connect(sockPath);
		const done = (ok) => {
			c.destroy();
			resolve(ok);
		};
		c.setTimeout(timeoutMs, () => done(false));
		c.once("connect", () => done(true));
		c.once("error", () => done(false));
	});
}
/** Creates the HTTP server for the ingest socket (no token: the run dir is 0700). */
function createSocketServer(router) {
	return http.createServer((req, res) => {
		router.dispatch(req, res, new URL(req.url ?? "/", "http://sock")).catch(() => res.destroy());
	});
}
/** Small client for the socket: JSON in/out. */
function sockRequest(sockPath, method, path, body, timeoutMs = 2e3) {
	return new Promise((resolve, reject) => {
		const data = body === void 0 ? void 0 : JSON.stringify(body);
		const req = http.request({
			socketPath: sockPath,
			method,
			path,
			timeout: timeoutMs,
			headers: data ? {
				"content-type": "application/json",
				"content-length": Buffer.byteLength(data)
			} : {}
		}, (res) => {
			const chunks = [];
			res.on("data", (c) => chunks.push(c));
			res.on("end", () => {
				const text = Buffer.concat(chunks).toString("utf8");
				let json = null;
				try {
					json = JSON.parse(text);
				} catch {
					json = text;
				}
				resolve({
					status: res.statusCode ?? 0,
					json
				});
			});
		});
		req.on("timeout", () => req.destroy(/* @__PURE__ */ new Error("timeout")));
		req.on("error", reject);
		req.end(data);
	});
}
var unlinkQuiet = (p) => {
	try {
		fs.unlinkSync(p);
	} catch {}
};
// src/daemon/lock.ts
var AlreadyRunning = class extends Error {
	constructor() {
		super("already running");
	}
};
var sleep$1 = (ms) => new Promise((r) => setTimeout(r, ms));
function listen(server, sockPath) {
	return new Promise((resolve, reject) => {
		const onErr = (e) => e.code === "EADDRINUSE" ? resolve("inuse") : reject(e);
		server.once("error", onErr);
		server.listen(sockPath, () => {
			server.off("error", onErr);
			resolve("ok");
		});
	});
}
/**
* Binding the socket is the lock. A live socket means another daemon runs
* (throws AlreadyRunning); a dead socket file is unlinked and taken over. The
* takeover itself is serialized by an atomic mkdir so two daemons that both
* see a dead socket cannot both bind.
*/
async function acquire(server, sockPath) {
	const guard = path.join(path.dirname(sockPath), "takeover.lock");
	for (let attempt = 0; attempt < 100; attempt++) {
		if (await listen(server, sockPath) === "ok") return;
		if (await probe(sockPath)) throw new AlreadyRunning();
		let held = false;
		try {
			fs.mkdirSync(guard);
			held = true;
		} catch {
			try {
				if (Date.now() - fs.statSync(guard).mtimeMs > 5e3) fs.rmdirSync(guard);
			} catch {}
		}
		if (!held) {
			await sleep$1(25);
			continue;
		}
		try {
			if (await probe(sockPath)) throw new AlreadyRunning();
			unlinkQuiet(sockPath);
			if (await listen(server, sockPath) === "ok") return;
		} finally {
			try {
				fs.rmdirSync(guard);
			} catch {}
		}
	}
	throw new Error("could not take over the ingest socket");
}
// src/daemon/run.ts
var defaultRunDir = () => process.env.MDP_RUN_DIR || path.join(os.homedir(), ".claude", "markdown-preview", "run");
var sockPathOf = (runDir) => path.join(runDir, "ingest.sock");
var infoPathOf = (runDir) => path.join(runDir, "daemon.json");
function ensureRunDir(runDir) {
	fs.mkdirSync(runDir, {
		recursive: true,
		mode: 448
	});
	fs.chmodSync(runDir, 448);
	if (Buffer.byteLength(sockPathOf(runDir)) >= 100) throw new Error(`run dir too long for a Unix socket: ${runDir}`);
}
function readInfo(runDir) {
	try {
		return JSON.parse(fs.readFileSync(infoPathOf(runDir), "utf8"));
	} catch {
		return null;
	}
}
/** The per-install token: kept from an earlier daemon.json, else created once. */
function loadToken(runDir) {
	const t = readInfo(runDir)?.token;
	return typeof t === "string" && /^[0-9a-f]{64}$/.test(t) ? t : crypto.randomBytes(32).toString("hex");
}
function writeInfo(runDir, info) {
	const p = infoPathOf(runDir);
	const tmp = `${p}.${process.pid}.tmp`;
	fs.writeFileSync(tmp, JSON.stringify(info), { mode: 384 });
	fs.renameSync(tmp, p);
}
// src/daemon/lifecycle.ts
var DEFAULT_IDLE_MS = 18e5;
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
/** Is version a strictly newer than b? Unparseable versions are never newer. */
function newer(a, b) {
	const x = SEMVER.exec(a), y = SEMVER.exec(b);
	if (!x || !y) return false;
	for (let i = 1; i <= 3; i++) if (x[i] !== y[i]) return Number(x[i]) > Number(y[i]);
	return false;
}
function listenTcp(server, port) {
	return new Promise((resolve) => {
		const onErr = (e) => {
			if (e.code === "EADDRINUSE") resolve(false);
			else throw e;
		};
		server.once("error", onErr);
		server.listen(port, "127.0.0.1", () => {
			server.off("error", onErr);
			resolve(true);
		});
	});
}
/** Starts a daemon. Throws AlreadyRunning (lock.ts) when one is alive in runDir. */
async function createDaemon(opts) {
	const runDir = opts.runDir ?? defaultRunDir();
	const idleMs = opts.idleMs ?? 18e5;
	const sockPath = sockPathOf(runDir);
	ensureRunDir(runDir);
	const token = loadToken(runDir);
	const prev = readInfo(runDir);
	const tcp = new Router();
	const sock = new Router();
	let port = 0;
	const sockServer = createSocketServer(sock);
	await acquire(sockServer, sockPath);
	const tcpServer = createTcpServer(tcp, token, () => port);
	const want = opts.port ?? prev?.port ?? 0;
	if (!(want && await listenTcp(tcpServer, want))) await listenTcp(tcpServer, 0);
	port = tcpServer.address().port;
	writeInfo(runDir, {
		pid: process.pid,
		port,
		version: opts.version,
		token
	});
	let sse = 0;
	let timer;
	let done = false;
	let resolveClosed;
	const closed = new Promise((r) => {
		resolveClosed = r;
	});
	const arm = () => {
		clearTimeout(timer);
		if (done) return;
		timer = setTimeout(() => {
			if (sse > 0) arm();
			else close();
		}, idleMs);
	};
	const close = async () => {
		if (done) return closed;
		done = true;
		clearTimeout(timer);
		for (const s of [tcpServer, sockServer]) s.close();
		for (const s of [tcpServer, sockServer]) s.closeAllConnections();
		unlinkQuiet(sockPath);
		resolveClosed();
		return closed;
	};
	sock.get("/health", ({ res }) => send(res, 200, {
		version: opts.version,
		pid: process.pid,
		port
	}));
	sock.post("/admin/exit", ({ res }) => {
		send(res, 200, { ok: true });
		res.once("finish", () => void close());
	});
	arm();
	return {
		tcp,
		sock,
		port,
		token,
		runDir,
		closed,
		close,
		touch: arm,
		sseClientOpened() {
			sse++;
		},
		sseClientClosed() {
			sse = Math.max(0, sse - 1);
			arm();
		}
	};
}
async function health(sockPath) {
	try {
		const r = await sockRequest(sockPath, "GET", "/health", void 0, 1500);
		return r.status === 200 && r.json && typeof r.json.version === "string" ? r.json : null;
	} catch {
		return null;
	}
}
/** Makes sure a daemon at least as new as opts.version answers; starts or replaces one when needed. */
async function ensure(opts) {
	const runDir = opts.runDir ?? defaultRunDir();
	const timeout = opts.timeoutMs ?? 5e3;
	const sockPath = sockPathOf(runDir);
	ensureRunDir(runDir);
	let started = false;
	let h = await health(sockPath);
	if (h && newer(opts.version, h.version)) {
		await sockRequest(sockPath, "POST", "/admin/exit", {}).catch(() => {});
		const end = Date.now() + timeout;
		while (Date.now() < end && await probe(sockPath, 300)) await sleep(25);
		h = null;
	}
	if (!h) {
		const args = [
			opts.script,
			"daemon",
			"--run-dir",
			runDir,
			"--version",
			opts.version,
			...opts.idleMs ? ["--idle-ms", String(opts.idleMs)] : [],
			...opts.extraArgs ?? []
		];
		spawn(process.execPath, args, {
			detached: true,
			stdio: "ignore"
		}).unref();
		started = true;
		const end = Date.now() + timeout;
		while (Date.now() < end && !(h = await health(sockPath))) await sleep(25);
		if (!h) throw new Error("daemon did not become ready");
	}
	const info = readInfo(runDir);
	return {
		port: h.port,
		token: String(info?.token ?? ""),
		version: h.version,
		started
	};
}
// src/daemon/main.ts
var here = path.dirname(fileURLToPath(import.meta.url));
function pluginVersion() {
	for (const rel of ["../.claude-plugin/plugin.json", "../../.claude-plugin/plugin.json"]) try {
		return JSON.parse(fs.readFileSync(path.resolve(here, rel), "utf8")).version;
	} catch {}
	return "0.0.0";
}
function opt(argv, name) {
	const i = argv.indexOf(name);
	return i >= 0 ? argv[i + 1] : void 0;
}
async function main(argv) {
	if (argv[0] !== "daemon") {
		console.error("usage: mdp daemon [--ensure] [--run-dir D] [--version X] [--idle-ms N]");
		return 2;
	}
	const runDir = opt(argv, "--run-dir") ?? defaultRunDir();
	const version = opt(argv, "--version") ?? process.env.MDP_VERSION ?? pluginVersion();
	const idle = Number(opt(argv, "--idle-ms") ?? process.env.MDP_IDLE_MS);
	const idleMs = idle > 0 ? idle : DEFAULT_IDLE_MS;
	if (argv.includes("--ensure")) try {
		const r = await ensure({
			runDir,
			version,
			script: process.argv[1],
			idleMs: idle > 0 ? idle : void 0
		});
		console.log(JSON.stringify({
			port: r.port,
			token: r.token,
			version: r.version
		}));
		return 0;
	} catch (e) {
		console.error(`mdp: ${e.message}`);
		return 1;
	}
	try {
		const d = await createDaemon({
			runDir,
			idleMs,
			version
		});
		console.error(`mdp daemon ${version} on 127.0.0.1:${d.port}`);
		for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => void d.close());
		await d.closed;
		return 0;
	} catch (e) {
		if (e instanceof AlreadyRunning) {
			console.error("mdp daemon: already running");
			return 0;
		}
		throw e;
	}
}
main(process.argv.slice(2)).then((code) => process.exit(code), (e) => {
	console.error(e);
	process.exit(1);
});
export { main };
