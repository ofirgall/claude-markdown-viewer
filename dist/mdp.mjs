#!/usr/bin/env node
import fs, { createReadStream, existsSync } from "node:fs";
import path, { basename, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile, execFileSync, spawn, spawnSync } from "node:child_process";
import http from "node:http";
import crypto, { createHash, randomBytes } from "node:crypto";
import net$1 from "node:net";
import os, { homedir, tmpdir } from "node:os";
import { access, chmod, mkdir, mkdtemp, open, readFile, readdir, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import zlib, { gunzip, gzip as gzip$1 } from "node:zlib";
import { promisify } from "node:util";
import { setTimeout as setTimeout$1 } from "node:timers/promises";
import { Readable } from "node:stream";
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
var cookieName = (port) => `${COOKIE}_${port}`;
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
/** The token from `Authorization: Bearer <token>`, or null. */
function bearerOf(req) {
	const m = /^Bearer +(\S+)$/i.exec(req.headers.authorization ?? "");
	return m ? m[1] : null;
}
/** Does the request carry the token as a Bearer header (proxy access, mobile-viewer D7)? */
function hasBearer(req, token) {
	return tokenEq(bearerOf(req), token);
}
/** Does the request carry the token as its cookie (a `?k=` token alone does not count)? */
function hasCookie(req, token, port) {
	return tokenEq(cookieOf(req, cookieName(port)), token);
}
/** Why a request has no valid cookie, for the log (never the token itself). */
function cookieTrouble(req, token, port) {
	const v = cookieOf(req, cookieName(port));
	const names = (req.headers.cookie ?? "").split(";").map((p) => p.split("=")[0].trim()).filter((n) => n.startsWith(COOKIE));
	if (v === null) return `no ${cookieName(port)} cookie${names.length ? ` (has ${names.join(",")})` : ""}`;
	return tokenEq(v, token) ? "cookie ok" : `${cookieName(port)} cookie holds another token (a restarted daemon or a stale page)`;
}
/** The TCP server: Host check (403), token check (401), then the router. */
function createTcpServer(router, token, getPort, log) {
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
		const k = url.searchParams.get("k");
		if (bearerOf(req) !== null && url.pathname.startsWith("/api/")) {
			if (!tokenEq(bearerOf(req), token)) {
				log?.(`http: 401 ${req.method} ${url.pathname}: wrong bearer token`);
				return send(res, 401, "unauthorized");
			}
			if (req.headers.origin !== void 0) {
				log?.(`http: 403 ${req.method} ${url.pathname}: bearer token with an Origin header`);
				return send(res, 403, { error: "bearer with origin" });
			}
			await router.dispatch(req, res, url);
			return;
		}
		if (tokenEq(k, token)) {
			const cookie = `${cookieName(port)}=${token}; HttpOnly; SameSite=Strict; Path=/`;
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
		} else if (!tokenEq(cookieOf(req, cookieName(port)), token)) {
			log?.(`http: 401 ${req.method} ${url.pathname}: ${k ? "wrong ?k= token" : cookieTrouble(req, token, port)}`);
			return send(res, 401, "unauthorized");
		}
		await router.dispatch(req, res, url);
	});
}
// src/daemon/socket.ts
/** Does something answer on this Unix socket? */
function probe(sockPath, timeoutMs = 1e3) {
	return new Promise((resolve) => {
		const c = net$1.connect(sockPath);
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
var sleep$2 = (ms) => new Promise((r) => setTimeout(r, ms));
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
			await sleep$2(25);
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
// src/shared/ask-protocol.ts
var PROTOCOL$1 = {
	major: 1,
	minor: 7
};
var ASK_KINDS = [
	"question",
	"plan",
	"permission",
	"elicitation"
];
var ASK_BYS = [
	"terminal",
	"desktop",
	"phone"
];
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
var sleep$1 = (ms) => new Promise((r) => setTimeout(r, ms));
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
	const tcpServer = createTcpServer(tcp, token, () => port, opts.log);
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
	const healthExtra = {};
	sock.get("/health", ({ res }) => send(res, 200, {
		version: opts.version,
		pid: process.pid,
		port,
		protocol: PROTOCOL$1,
		...healthExtra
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
		health: healthExtra,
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
		while (Date.now() < end && await probe(sockPath, 300)) await sleep$1(25);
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
		while (Date.now() < end && !(h = await health(sockPath))) await sleep$1(25);
		if (!h) throw new Error("daemon did not become ready");
	}
	const info = readInfo(runDir);
	return {
		port: h.port,
		token: String(info?.token ?? ""),
		version: h.version,
		protocol: h.protocol ?? {
			major: 0,
			minor: 0
		},
		started
	};
}
// src/daemon/text.ts
var OPEN = /^[ \t]*(?:>[ \t]*)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?(`{3,}|~{3,})(.*)$/;
var CLOSE = /^[ \t]*(?:>[ \t]*)*(`{3,}|~{3,})[ \t]*$/;
/**
* Fence-aware scan: the fenced blocks (``` or ~~~, any length; a closing fence
* has the same character, at least as long, and no info string; an unclosed one
* runs to the end) and the Markdown outside them.
*/
function scanFences(md) {
	const fences = [];
	const outside = [];
	let open;
	const finish = () => {
		if (!open) return;
		fences.push({
			lang: open.lang,
			body: open.body.join("\n"),
			mermaid: open.lang.toLowerCase() === "mermaid"
		});
		open = void 0;
	};
	for (const line of md.split("\n")) {
		if (open) {
			const c = CLOSE.exec(line)?.[1];
			if (c && c[0] === open.ch && c.length >= open.len) finish();
			else open.body.push(line);
			continue;
		}
		const m = OPEN.exec(line);
		if (m && !(m[1][0] === "`" && m[2].includes("`"))) {
			open = {
				ch: m[1][0],
				len: m[1].length,
				lang: m[2].trim().split(/\s+/)[0] ?? "",
				body: []
			};
			continue;
		}
		outside.push(line);
	}
	finish();
	return {
		fences,
		outside: outside.join("\n")
	};
}
/** Markdown to searchable plain text: links, emphasis, headings, quotes and inline code marks dropped. */
function plain(md) {
	return md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>\n]+>/g, "").replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "").replace(/^[ \t]*(?:>[ \t]*)+/gm, "").replace(/(\*\*|__|~~)/g, "").replace(/`+/g, "").replace(/[ \t]+\n/g, "\n").trim();
}
function parts(md, item, text, counts) {
	const { fences, outside } = scanFences(md);
	for (const f of fences) if (f.mermaid) {
		counts.diagrams++;
		text.diagrams.push({
			item,
			text: f.body
		});
	} else {
		counts.code++;
		text.code.push({
			item,
			text: f.body
		});
	}
	return plain(outside);
}
/** Counts and plain text of a turn (prompt and assistant text; tool text is in blobs). */
function analyzeTurn(turn) {
	const counts = {
		code: 0,
		diagrams: 0
	};
	const text = {
		prompts: "",
		responses: [],
		code: [],
		diagrams: []
	};
	text.prompts = parts(turn.attachments?.length ? `${turn.prompt}\n${turn.attachments.map((a) => a.name).join("\n")}` : turn.prompt, -1, text, counts);
	turn.items.forEach((it, i) => {
		if (it.kind !== "text") return;
		const p = parts(it.md, i, text, counts);
		if (p) text.responses.push({
			item: i,
			text: p
		});
	});
	return {
		counts,
		text
	};
}
// src/daemon/files.ts
var EDIT_TOOLS = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
var MD_FILE = /\.(md|markdown|mdx)$/i;
/** The file an edit tool call changed, if it is one that counts. */
function editPath(tool, input) {
	if (!EDIT_TOOLS.has(tool)) return void 0;
	const path = input.file_path ?? input.notebook_path;
	return typeof path === "string" && path ? path : void 0;
}
/**
* Edited files from per-turn edit paths (one entry per successful edit call), in first-edit order. `agents` are the edits of agents'
* runs, each attributed to the main turn that holds the agent's outermost Agent call (subagent-view D9): within a turn the main
* conversation's edits come first, then each agent's in the order given. `EditedFile.agents` lists the agents that edited the file.
*/
function deriveFiles(turns, agents = []) {
	const files = /* @__PURE__ */ new Map();
	const add = (path, n, agent) => {
		const f = files.get(path) ?? {
			path,
			turns: [],
			edits: 0,
			isMarkdown: MD_FILE.test(path)
		};
		f.edits++;
		if (f.turns.at(-1) !== n) f.turns.push(n);
		if (agent && !(f.agents ??= []).includes(agent)) f.agents.push(agent);
		files.set(path, f);
	};
	for (const t of turns) {
		for (const path of t.editPaths) add(path, t.n);
		for (const a of agents) if (a.turn === t.n) for (const path of a.editPaths) add(path, t.n, a.agent);
	}
	return [...files.values()];
}
/**
* The content of a Markdown file Claude edited in the session. Only paths in the
* edited set are served: anything else, a non-Markdown file, a file over 2 MB or
* an unreadable one gives undefined.
*/
async function readEditedMarkdown(files, path) {
	const f = files.find((x) => x.path === path);
	if (!f || !f.isMarkdown) return void 0;
	try {
		const s = await stat(path);
		if (!s.isFile() || s.size > 2e6) return void 0;
		const text = await readFile(path, "utf8");
		return text.length > 2e6 ? void 0 : text;
	} catch {
		return;
	}
}
// src/shared/attachment-block.ts
var BLOCK_OPEN = "<mdp-attachments>";
var BLOCK_CLOSE = "</mdp-attachments>";
var BLOCK_INSTRUCTION = "The user attached these files to this message. Read each one with the Read tool before answering.";
/**
* An original file name made safe to show and to quote in the block: no path segments, no control characters or line
* breaks, no quotes or angle brackets (so it cannot close the quote, the block or a line), at most 120 characters,
* never empty. Idempotent.
*/
function sanitizeName(raw) {
	let s = String(raw ?? "");
	s = s.split(/[\\/]/).pop() ?? "";
	s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, " ").replace(/"/g, "'").replace(/</g, "‹").replace(/>/g, "›").replace(/\s+/g, " ").trim();
	s = [...s].slice(0, 120).join("").trim();
	if (!s || /^\.+$/.test(s)) return "file";
	return s;
}
/** `a.jpg`, `a.jpg + 2 more`: the label of a prompt that has attachments and no text. */
function attachmentLabel(atts) {
	if (!atts.length) return "";
	return atts.length === 1 ? atts[0].name : `${atts[0].name} + ${atts.length - 1} more`;
}
/** The prompt text followed by the block. With no attachments the text is returned as it is. */
function compose(text, attachments) {
	if (!attachments.length) return text;
	const block = [
		BLOCK_OPEN,
		BLOCK_INSTRUCTION,
		...attachments.map((a) => `- "${sanitizeName(a.name)}" (${a.mediaType}, ${a.size} bytes): ${a.path}`),
		BLOCK_CLOSE
	].join("\n");
	const typed = text.trimEnd();
	return typed.trim() ? `${typed}\n\n${block}` : block;
}
var KIND_OF_EXT = {
	png: "image",
	jpg: "image",
	gif: "image",
	webp: "image",
	pdf: "pdf",
	txt: "text"
};
var ITEM = /^- "([^"\n]*)" \(([a-z]+\/[a-z0-9.+-]+), (\d{1,12}) bytes\): (\/\S.*)$/;
var FILE = /^([0-9a-f]{32})\.([a-z]+)$/;
/**
* Recognize a trailing attachment block in a (cleaned) prompt. It is accepted only when the block is at the very end,
* has the fixed instruction line and at least one item, and every path is exactly
* `<sessionsRoot>/<sid>/attachments/<32 hex>.<ext>`; anything else (a look-alike, a block mid-text, a path outside the
* session's directory) returns undefined and the prompt stays as written.
*/
function parse$2(text, sessionsRoot, sid) {
	const end = text.trimEnd();
	if (!end.endsWith("</mdp-attachments>")) return void 0;
	const at = end.lastIndexOf(BLOCK_OPEN);
	if (at < 0 || at > 0 && !end.slice(0, at).endsWith("\n\n")) return void 0;
	const lines = end.slice(at + 17, end.length - 18).split("\n");
	if (lines.length < 4 || lines[0] !== "" || lines[1] !== "The user attached these files to this message. Read each one with the Read tool before answering." || lines.at(-1) !== "") return void 0;
	const dir = `${sessionsRoot.replace(/\/+$/, "")}/${sid}/attachments/`;
	const attachments = [];
	for (const line of lines.slice(2, -1)) {
		const m = ITEM.exec(line);
		if (!m || !m[4].startsWith(dir)) return void 0;
		const f = FILE.exec(m[4].slice(dir.length));
		const kind = f && KIND_OF_EXT[f[2]];
		if (!f || !kind) return void 0;
		attachments.push({
			id: f[1],
			name: m[1],
			kind,
			mediaType: m[2],
			size: Number(m[3])
		});
	}
	return {
		text: end.slice(0, at).trimEnd(),
		attachments
	};
}
// node_modules/diff/libesm/diff/base.js
var Diff = class {
	diff(oldStr, newStr, options = {}) {
		let callback;
		if (typeof options === "function") {
			callback = options;
			options = {};
		} else if ("callback" in options) callback = options.callback;
		const oldString = this.castInput(oldStr, options);
		const newString = this.castInput(newStr, options);
		const oldTokens = this.removeEmpty(this.tokenize(oldString, options));
		const newTokens = this.removeEmpty(this.tokenize(newString, options));
		return this.diffWithOptionsObj(oldTokens, newTokens, options, callback);
	}
	diffWithOptionsObj(oldTokens, newTokens, options, callback) {
		var _a;
		const done = (value) => {
			value = this.postProcess(value, options);
			if (callback) {
				setTimeout(function() {
					callback(value);
				}, 0);
				return;
			} else return value;
		};
		const newLen = newTokens.length, oldLen = oldTokens.length;
		let editLength = 1;
		let maxEditLength = newLen + oldLen;
		if (options.maxEditLength != null) maxEditLength = Math.min(maxEditLength, options.maxEditLength);
		const maxExecutionTime = (_a = options.timeout) !== null && _a !== void 0 ? _a : 1e400;
		const abortAfterTimestamp = Date.now() + maxExecutionTime;
		const bestPath = [{
			oldPos: -1,
			lastComponent: void 0
		}];
		let newPos = this.extractCommon(bestPath[0], newTokens, oldTokens, 0, options);
		if (bestPath[0].oldPos + 1 >= oldLen && newPos + 1 >= newLen) return done(this.buildValues(bestPath[0].lastComponent, newTokens, oldTokens));
		let minDiagonalToConsider = -1e400, maxDiagonalToConsider = 1e400;
		const execEditLength = () => {
			for (let diagonalPath = Math.max(minDiagonalToConsider, -editLength); diagonalPath <= Math.min(maxDiagonalToConsider, editLength); diagonalPath += 2) {
				let basePath;
				const removePath = bestPath[diagonalPath - 1], addPath = bestPath[diagonalPath + 1];
				if (removePath) bestPath[diagonalPath - 1] = void 0;
				let canAdd = false;
				if (addPath) {
					const addPathNewPos = addPath.oldPos - diagonalPath;
					canAdd = addPath && 0 <= addPathNewPos && addPathNewPos < newLen;
				}
				const canRemove = removePath && removePath.oldPos + 1 < oldLen;
				if (!canAdd && !canRemove) {
					bestPath[diagonalPath] = void 0;
					continue;
				}
				if (!canRemove || canAdd && removePath.oldPos < addPath.oldPos) basePath = this.addToPath(addPath, true, false, 0, options);
				else basePath = this.addToPath(removePath, false, true, 1, options);
				newPos = this.extractCommon(basePath, newTokens, oldTokens, diagonalPath, options);
				if (basePath.oldPos + 1 >= oldLen && newPos + 1 >= newLen) return done(this.buildValues(basePath.lastComponent, newTokens, oldTokens)) || true;
				else {
					bestPath[diagonalPath] = basePath;
					if (basePath.oldPos + 1 >= oldLen) maxDiagonalToConsider = Math.min(maxDiagonalToConsider, diagonalPath - 1);
					if (newPos + 1 >= newLen) minDiagonalToConsider = Math.max(minDiagonalToConsider, diagonalPath + 1);
				}
			}
			editLength++;
		};
		if (callback) (function exec() {
			setTimeout(function() {
				if (editLength > maxEditLength || Date.now() > abortAfterTimestamp) return callback(void 0);
				if (!execEditLength()) exec();
			}, 0);
		})();
		else while (editLength <= maxEditLength && Date.now() <= abortAfterTimestamp) {
			const ret = execEditLength();
			if (ret) return ret;
		}
	}
	addToPath(path, added, removed, oldPosInc, options) {
		const last = path.lastComponent;
		if (last && !options.oneChangePerToken && last.added === added && last.removed === removed) return {
			oldPos: path.oldPos + oldPosInc,
			lastComponent: {
				count: last.count + 1,
				added,
				removed,
				previousComponent: last.previousComponent
			}
		};
		else return {
			oldPos: path.oldPos + oldPosInc,
			lastComponent: {
				count: 1,
				added,
				removed,
				previousComponent: last
			}
		};
	}
	extractCommon(basePath, newTokens, oldTokens, diagonalPath, options) {
		const newLen = newTokens.length, oldLen = oldTokens.length;
		let oldPos = basePath.oldPos, newPos = oldPos - diagonalPath, commonCount = 0;
		while (newPos + 1 < newLen && oldPos + 1 < oldLen && this.equals(oldTokens[oldPos + 1], newTokens[newPos + 1], options)) {
			newPos++;
			oldPos++;
			commonCount++;
			if (options.oneChangePerToken) basePath.lastComponent = {
				count: 1,
				previousComponent: basePath.lastComponent,
				added: false,
				removed: false
			};
		}
		if (commonCount && !options.oneChangePerToken) basePath.lastComponent = {
			count: commonCount,
			previousComponent: basePath.lastComponent,
			added: false,
			removed: false
		};
		basePath.oldPos = oldPos;
		return newPos;
	}
	equals(left, right, options) {
		if (options.comparator) return options.comparator(left, right);
		else return left === right || !!options.ignoreCase && left.toLowerCase() === right.toLowerCase();
	}
	removeEmpty(array) {
		const ret = [];
		for (let i = 0; i < array.length; i++) if (array[i]) ret.push(array[i]);
		return ret;
	}
	castInput(value, options) {
		return value;
	}
	tokenize(value, options) {
		return Array.from(value);
	}
	join(chars) {
		return chars.join("");
	}
	postProcess(changeObjects, options) {
		return changeObjects;
	}
	get useLongestToken() {
		return false;
	}
	buildValues(lastComponent, newTokens, oldTokens) {
		const components = [];
		let nextComponent;
		while (lastComponent) {
			components.push(lastComponent);
			nextComponent = lastComponent.previousComponent;
			delete lastComponent.previousComponent;
			lastComponent = nextComponent;
		}
		components.reverse();
		const componentLen = components.length;
		let componentPos = 0, newPos = 0, oldPos = 0;
		for (; componentPos < componentLen; componentPos++) {
			const component = components[componentPos];
			if (!component.removed) {
				if (!component.added && this.useLongestToken) {
					let value = newTokens.slice(newPos, newPos + component.count);
					value = value.map(function(value, i) {
						const oldValue = oldTokens[oldPos + i];
						return oldValue.length > value.length ? oldValue : value;
					});
					component.value = this.join(value);
				} else component.value = this.join(newTokens.slice(newPos, newPos + component.count));
				newPos += component.count;
				if (!component.added) oldPos += component.count;
			} else {
				component.value = this.join(oldTokens.slice(oldPos, oldPos + component.count));
				oldPos += component.count;
			}
		}
		return components;
	}
};
// node_modules/diff/libesm/diff/character.js
var CharacterDiff = class extends Diff {};
new CharacterDiff();
// node_modules/diff/libesm/util/string.js
function longestCommonPrefix(str1, str2) {
	let i = 0;
	for (; i < str1.length && i < str2.length; i++) if (str1[i] != str2[i]) return str1.slice(0, i);
	return str1.slice(0, i);
}
function longestCommonSuffix(str1, str2) {
	let i;
	if (!str1 || !str2 || str1[str1.length - 1] != str2[str2.length - 1]) return "";
	for (i = 0; i < str1.length && i < str2.length; i++) if (str1[str1.length - (i + 1)] != str2[str2.length - (i + 1)]) return str1.slice(-i);
	return str1.slice(-i);
}
function replacePrefix(string, oldPrefix, newPrefix) {
	if (string.slice(0, oldPrefix.length) != oldPrefix) throw Error(`string ${JSON.stringify(string)} doesn't start with prefix ${JSON.stringify(oldPrefix)}; this is a bug`);
	return newPrefix + string.slice(oldPrefix.length);
}
function replaceSuffix(string, oldSuffix, newSuffix) {
	if (!oldSuffix) return string + newSuffix;
	if (string.slice(-oldSuffix.length) != oldSuffix) throw Error(`string ${JSON.stringify(string)} doesn't end with suffix ${JSON.stringify(oldSuffix)}; this is a bug`);
	return string.slice(0, -oldSuffix.length) + newSuffix;
}
function removePrefix(string, oldPrefix) {
	return replacePrefix(string, oldPrefix, "");
}
function removeSuffix(string, oldSuffix) {
	return replaceSuffix(string, oldSuffix, "");
}
function maximumOverlap(string1, string2) {
	return string2.slice(0, overlapCount(string1, string2));
}
function overlapCount(a, b) {
	let startA = 0;
	if (a.length > b.length) startA = a.length - b.length;
	let endB = b.length;
	if (a.length < b.length) endB = a.length;
	const map = Array(endB);
	let k = 0;
	map[0] = 0;
	for (let j = 1; j < endB; j++) {
		if (b[j] == b[k]) map[j] = map[k];
		else map[j] = k;
		while (k > 0 && b[j] != b[k]) k = map[k];
		if (b[j] == b[k]) k++;
	}
	k = 0;
	for (let i = startA; i < a.length; i++) {
		while (k > 0 && a[i] != b[k]) k = map[k];
		if (a[i] == b[k]) k++;
	}
	return k;
}
/**
* Returns true if the string consistently uses Windows line endings.
*/
function hasOnlyWinLineEndings(string) {
	return string.includes("\r\n") && !string.startsWith("\n") && !string.match(/[^\r]\n/);
}
/**
* Returns true if the string consistently uses Unix line endings.
*/
function hasOnlyUnixLineEndings(string) {
	return !string.includes("\r\n") && string.includes("\n");
}
/**
* Split a string into segments using a word segmenter, merging consecutive
* segments if they are both whitespace segments. Whitespace segments can
* appear adjacent to one another for two reasons:
* - newlines always get their own segment
* - where a diacritic is attached to a whitespace character in the text, the
*   segment ends after the diacritic, so e.g. " \u0300 " becomes two segments.
* This function therefore runs the segmenter's .segment() method and then
* merges consecutive segments of whitespace into a single part.
*/
function segment(string, segmenter) {
	const parts = [];
	for (const segmentObj of Array.from(segmenter.segment(string))) {
		const segment = segmentObj.segment;
		if (parts.length && /\s/.test(parts[parts.length - 1]) && /\s/.test(segment)) parts[parts.length - 1] += segment;
		else parts.push(segment);
	}
	return parts;
}
function trailingWs(string, segmenter) {
	if (segmenter) return leadingAndTrailingWs(string, segmenter)[1];
	let i;
	for (i = string.length - 1; i >= 0; i--) if (!string[i].match(/\s/)) break;
	return string.substring(i + 1);
}
function leadingWs(string, segmenter) {
	if (segmenter) return leadingAndTrailingWs(string, segmenter)[0];
	const match = string.match(/^\s*/);
	return match ? match[0] : "";
}
function leadingAndTrailingWs(string, segmenter) {
	if (!segmenter) return [leadingWs(string), trailingWs(string)];
	if (segmenter.resolvedOptions().granularity != "word") throw new Error("The segmenter passed must have a granularity of \"word\"");
	const segments = segment(string, segmenter);
	const firstSeg = segments[0];
	const lastSeg = segments[segments.length - 1];
	return [/\s/.test(firstSeg) ? firstSeg : "", /\s/.test(lastSeg) ? lastSeg : ""];
}
// node_modules/diff/libesm/diff/word.js
var extendedWordChars = "a-zA-Z0-9_\\u{AD}\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2C6}\\u{2C8}-\\u{2D7}\\u{2DE}-\\u{2FF}\\u{1E00}-\\u{1EFF}";
var tokenizeIncludingWhitespace = new RegExp(`[${extendedWordChars}]+|\\s+|[^${extendedWordChars}]`, "ug");
var WordDiff = class extends Diff {
	equals(left, right, options) {
		if (options.ignoreCase) {
			left = left.toLowerCase();
			right = right.toLowerCase();
		}
		return left.trim() === right.trim();
	}
	tokenize(value, options = {}) {
		let parts;
		if (options.intlSegmenter) {
			const segmenter = options.intlSegmenter;
			if (segmenter.resolvedOptions().granularity != "word") throw new Error("The segmenter passed must have a granularity of \"word\"");
			parts = segment(value, segmenter);
		} else parts = value.match(tokenizeIncludingWhitespace) || [];
		const tokens = [];
		let prevPart = null;
		parts.forEach((part) => {
			if (/\s/.test(part)) {
				if (prevPart == null) tokens.push(part);
				else tokens.push(tokens.pop() + part);
			} else if (prevPart != null && /\s/.test(prevPart)) {
				if (tokens[tokens.length - 1] == prevPart) tokens.push(tokens.pop() + part);
				else tokens.push(prevPart + part);
			} else tokens.push(part);
			prevPart = part;
		});
		return tokens;
	}
	join(tokens) {
		return tokens.map((token, i) => {
			if (i == 0) return token;
			else return token.replace(/^\s+/, "");
		}).join("");
	}
	postProcess(changes, options) {
		if (!changes || options.oneChangePerToken) return changes;
		let lastKeep = null;
		let insertion = null;
		let deletion = null;
		changes.forEach((change) => {
			if (change.added) insertion = change;
			else if (change.removed) deletion = change;
			else {
				if (insertion || deletion) dedupeWhitespaceInChangeObjects(lastKeep, deletion, insertion, change, options.intlSegmenter);
				lastKeep = change;
				insertion = null;
				deletion = null;
			}
		});
		if (insertion || deletion) dedupeWhitespaceInChangeObjects(lastKeep, deletion, insertion, null, options.intlSegmenter);
		return changes;
	}
};
new WordDiff();
function dedupeWhitespaceInChangeObjects(startKeep, deletion, insertion, endKeep, segmenter) {
	if (deletion && insertion) {
		const [oldWsPrefix, oldWsSuffix] = leadingAndTrailingWs(deletion.value, segmenter);
		const [newWsPrefix, newWsSuffix] = leadingAndTrailingWs(insertion.value, segmenter);
		if (startKeep) {
			const commonWsPrefix = longestCommonPrefix(oldWsPrefix, newWsPrefix);
			startKeep.value = replaceSuffix(startKeep.value, newWsPrefix, commonWsPrefix);
			deletion.value = removePrefix(deletion.value, commonWsPrefix);
			insertion.value = removePrefix(insertion.value, commonWsPrefix);
		}
		if (endKeep) {
			const commonWsSuffix = longestCommonSuffix(oldWsSuffix, newWsSuffix);
			endKeep.value = replacePrefix(endKeep.value, newWsSuffix, commonWsSuffix);
			deletion.value = removeSuffix(deletion.value, commonWsSuffix);
			insertion.value = removeSuffix(insertion.value, commonWsSuffix);
		}
	} else if (insertion) {
		if (startKeep) {
			const ws = leadingWs(insertion.value, segmenter);
			insertion.value = insertion.value.substring(ws.length);
		}
		if (endKeep) {
			const ws = leadingWs(endKeep.value, segmenter);
			endKeep.value = endKeep.value.substring(ws.length);
		}
	} else if (startKeep && endKeep) {
		const newWsFull = leadingWs(endKeep.value, segmenter), [delWsStart, delWsEnd] = leadingAndTrailingWs(deletion.value, segmenter);
		const newWsStart = longestCommonPrefix(newWsFull, delWsStart);
		deletion.value = removePrefix(deletion.value, newWsStart);
		const newWsEnd = longestCommonSuffix(removePrefix(newWsFull, newWsStart), delWsEnd);
		deletion.value = removeSuffix(deletion.value, newWsEnd);
		endKeep.value = replacePrefix(endKeep.value, newWsFull, newWsEnd);
		startKeep.value = replaceSuffix(startKeep.value, newWsFull, newWsFull.slice(0, newWsFull.length - newWsEnd.length));
	} else if (endKeep) {
		const endKeepWsPrefix = leadingWs(endKeep.value, segmenter);
		const overlap = maximumOverlap(trailingWs(deletion.value, segmenter), endKeepWsPrefix);
		deletion.value = removeSuffix(deletion.value, overlap);
	} else if (startKeep) {
		const overlap = maximumOverlap(trailingWs(startKeep.value, segmenter), leadingWs(deletion.value, segmenter));
		deletion.value = removePrefix(deletion.value, overlap);
	}
}
var WordsWithSpaceDiff = class extends Diff {
	tokenize(value) {
		const regex = new RegExp(`(\\r?\\n)|[${extendedWordChars}]+|[^\\S\\n\\r]+|[^${extendedWordChars}]`, "ug");
		return value.match(regex) || [];
	}
};
new WordsWithSpaceDiff();
// node_modules/diff/libesm/diff/line.js
var LineDiff = class extends Diff {
	constructor() {
		super(...arguments);
		this.tokenize = tokenize;
	}
	equals(left, right, options) {
		if (options.ignoreWhitespace) {
			if (!options.newlineIsToken || !left.includes("\n")) left = left.trim();
			if (!options.newlineIsToken || !right.includes("\n")) right = right.trim();
		} else if (options.ignoreNewlineAtEof && !options.newlineIsToken) {
			if (left.endsWith("\n")) left = left.slice(0, -1);
			if (right.endsWith("\n")) right = right.slice(0, -1);
		}
		return super.equals(left, right, options);
	}
};
var lineDiff = new LineDiff();
function diffLines(oldStr, newStr, options) {
	return lineDiff.diff(oldStr, newStr, options);
}
function tokenize(value, options) {
	if (options.stripTrailingCr) value = value.replace(/\r\n/g, "\n");
	const retLines = [], linesAndNewlines = value.split(/(\n|\r\n)/);
	if (!linesAndNewlines[linesAndNewlines.length - 1]) linesAndNewlines.pop();
	for (let i = 0; i < linesAndNewlines.length; i++) {
		const line = linesAndNewlines[i];
		if (i % 2 && !options.newlineIsToken) retLines[retLines.length - 1] += line;
		else retLines.push(line);
	}
	return retLines;
}
// node_modules/diff/libesm/diff/sentence.js
function isSentenceEndPunct(char) {
	return char == "." || char == "!" || char == "?";
}
var SentenceDiff = class extends Diff {
	tokenize(value) {
		var _a;
		const result = [];
		let tokenStartI = 0;
		for (let i = 0; i < value.length; i++) {
			if (i == value.length - 1) {
				result.push(value.slice(tokenStartI));
				break;
			}
			if (isSentenceEndPunct(value[i]) && value[i + 1].match(/\s/)) {
				result.push(value.slice(tokenStartI, i + 1));
				i = tokenStartI = i + 1;
				while ((_a = value[i + 1]) === null || _a === void 0 ? void 0 : _a.match(/\s/)) i++;
				result.push(value.slice(tokenStartI, i + 1));
				tokenStartI = i + 1;
			}
		}
		return result;
	}
};
new SentenceDiff();
// node_modules/diff/libesm/diff/css.js
var CssDiff = class extends Diff {
	tokenize(value) {
		return value.split(/([{}:;,]|\s+)/);
	}
};
new CssDiff();
// node_modules/diff/libesm/diff/json.js
var JsonDiff = class extends Diff {
	constructor() {
		super(...arguments);
		this.tokenize = tokenize;
	}
	get useLongestToken() {
		return true;
	}
	castInput(value, options) {
		const { undefinedReplacement, stringifyReplacer = (k, v) => typeof v === "undefined" ? undefinedReplacement : v } = options;
		return typeof value === "string" ? value : JSON.stringify(canonicalize(value, null, null, stringifyReplacer), null, "  ");
	}
	equals(left, right, options) {
		return super.equals(left.replace(/,([\r\n])/g, "$1"), right.replace(/,([\r\n])/g, "$1"), options);
	}
};
new JsonDiff();
function canonicalize(obj, stack, replacementStack, replacer, key) {
	stack = stack || [];
	replacementStack = replacementStack || [];
	if (replacer) obj = replacer(key === void 0 ? "" : key, obj);
	let i = 0;
	for (; i < stack.length; i += 1) if (stack[i] === obj) return replacementStack[i];
	let canonicalizedObj;
	if ("[object Array]" === Object.prototype.toString.call(obj)) {
		stack.push(obj);
		canonicalizedObj = new Array(obj.length);
		replacementStack.push(canonicalizedObj);
		for (i = 0; i < obj.length; i += 1) canonicalizedObj[i] = canonicalize(obj[i], stack, replacementStack, replacer, String(i));
		stack.pop();
		replacementStack.pop();
		return canonicalizedObj;
	}
	if (obj && obj.toJSON) obj = obj.toJSON();
	if (typeof obj === "object" && obj !== null) {
		stack.push(obj);
		canonicalizedObj = {};
		replacementStack.push(canonicalizedObj);
		const sortedKeys = [];
		let key;
		for (key in obj)
 /* istanbul ignore else */
		if (Object.prototype.hasOwnProperty.call(obj, key)) sortedKeys.push(key);
		sortedKeys.sort();
		for (i = 0; i < sortedKeys.length; i += 1) {
			key = sortedKeys[i];
			canonicalizedObj[key] = canonicalize(obj[key], stack, replacementStack, replacer, key);
		}
		stack.pop();
		replacementStack.pop();
	} else canonicalizedObj = obj;
	return canonicalizedObj;
}
// node_modules/diff/libesm/diff/array.js
var ArrayDiff = class extends Diff {
	tokenize(value) {
		return value.slice();
	}
	join(value) {
		return value;
	}
	removeEmpty(value) {
		return value;
	}
};
new ArrayDiff();
// node_modules/diff/libesm/patch/line-endings.js
function unixToWin(patch) {
	if (Array.isArray(patch)) return patch.map((p) => unixToWin(p));
	return Object.assign(Object.assign({}, patch), { hunks: patch.hunks.map((hunk) => Object.assign(Object.assign({}, hunk), { lines: hunk.lines.map((line, i) => {
		var _a;
		return line.startsWith("\\") || line.endsWith("\r") || ((_a = hunk.lines[i + 1]) === null || _a === void 0 ? void 0 : _a.startsWith("\\")) ? line : line + "\r";
	}) })) });
}
function winToUnix(patch) {
	if (Array.isArray(patch)) return patch.map((p) => winToUnix(p));
	return Object.assign(Object.assign({}, patch), { hunks: patch.hunks.map((hunk) => Object.assign(Object.assign({}, hunk), { lines: hunk.lines.map((line) => line.endsWith("\r") ? line.substring(0, line.length - 1) : line) })) });
}
/**
* Returns true if the patch consistently uses Unix line endings (or only involves one line and has
* no line endings).
*/
function isUnix(patch) {
	if (!Array.isArray(patch)) patch = [patch];
	return !patch.some((index) => index.hunks.some((hunk) => hunk.lines.some((line) => !line.startsWith("\\") && line.endsWith("\r"))));
}
/**
* Returns true if the patch uses Windows line endings and only Windows line endings.
*/
function isWin(patch) {
	if (!Array.isArray(patch)) patch = [patch];
	return patch.some((index) => index.hunks.some((hunk) => hunk.lines.some((line) => line.endsWith("\r")))) && patch.every((index) => index.hunks.every((hunk) => hunk.lines.every((line, i) => {
		var _a;
		return line.startsWith("\\") || line.endsWith("\r") || ((_a = hunk.lines[i + 1]) === null || _a === void 0 ? void 0 : _a.startsWith("\\"));
	})));
}
// node_modules/diff/libesm/patch/parse.js
/**
* Parses a unified diff format patch into a structured patch object.
*
* `parsePatch` has some understanding of Git's particular dialect of unified diff format.
* When parsing a Git patch, each index in the result may contain additional
* fields (`isRename`, `isBinary`, etc) not included in the data structure returned by
* `structuredPatch`; see the `StructuredPatch` interface for a full list.
*
* @return a JSON object representation of the patch, suitable for use with the `applyPatch`
* method. This parses to the same structure returned by `structuredPatch`, except that
* `oldFileName` and `newFileName` may be `undefined` if the patch doesn't contain enough
* information to determine them (e.g. a hunk-only patch with no file headers).
*/
function parsePatch(uniDiff) {
	const diffstr = uniDiff.split(/\n/), list = [];
	let i = 0;
	function isGitDiffHeader(line) {
		return /^diff --git /.test(line);
	}
	function isDiffHeader(line) {
		return isGitDiffHeader(line) || /^Index:\s/.test(line) || /^diff(?: -r \w+)+\s/.test(line);
	}
	function isFileHeader(line) {
		return /^(---|\+\+\+)\s/.test(line);
	}
	function isHunkHeader(line) {
		return /^@@\s/.test(line);
	}
	function parseIndex() {
		var _a;
		const index = {};
		index.hunks = [];
		list.push(index);
		let seenDiffHeader = false;
		while (i < diffstr.length) {
			const line = diffstr[i];
			if (isFileHeader(line) || isHunkHeader(line)) break;
			if (isGitDiffHeader(line)) {
				if (seenDiffHeader) return;
				seenDiffHeader = true;
				index.isGit = true;
				const paths = parseGitDiffHeader(line);
				if (paths) {
					index.oldFileName = paths.oldFileName;
					index.newFileName = paths.newFileName;
				}
				i++;
				while (i < diffstr.length) {
					const extLine = diffstr[i];
					if (isFileHeader(extLine) || isHunkHeader(extLine) || isDiffHeader(extLine)) break;
					const renameFromMatch = /^rename from (.*)/.exec(extLine);
					if (renameFromMatch) {
						index.oldFileName = "a/" + unquoteIfQuoted(renameFromMatch[1]);
						index.isRename = true;
					}
					const renameToMatch = /^rename to (.*)/.exec(extLine);
					if (renameToMatch) {
						index.newFileName = "b/" + unquoteIfQuoted(renameToMatch[1]);
						index.isRename = true;
					}
					const copyFromMatch = /^copy from (.*)/.exec(extLine);
					if (copyFromMatch) {
						index.oldFileName = "a/" + unquoteIfQuoted(copyFromMatch[1]);
						index.isCopy = true;
					}
					const copyToMatch = /^copy to (.*)/.exec(extLine);
					if (copyToMatch) {
						index.newFileName = "b/" + unquoteIfQuoted(copyToMatch[1]);
						index.isCopy = true;
					}
					const newFileModeMatch = /^new file mode (\d+)/.exec(extLine);
					if (newFileModeMatch) {
						index.isCreate = true;
						index.newMode = newFileModeMatch[1];
					}
					const deletedFileModeMatch = /^deleted file mode (\d+)/.exec(extLine);
					if (deletedFileModeMatch) {
						index.isDelete = true;
						index.oldMode = deletedFileModeMatch[1];
					}
					const oldModeMatch = /^old mode (\d+)/.exec(extLine);
					if (oldModeMatch) index.oldMode = oldModeMatch[1];
					const newModeMatch = /^new mode (\d+)/.exec(extLine);
					if (newModeMatch) index.newMode = newModeMatch[1];
					if (/^Binary files /.test(extLine)) index.isBinary = true;
					i++;
				}
				continue;
			} else if (isDiffHeader(line)) {
				if (seenDiffHeader) return;
				seenDiffHeader = true;
				const headerMatch = /^(?:Index:|diff(?: -r \w+)+)\s+/.exec(line);
				if (headerMatch) index.index = line.substring(headerMatch[0].length).trim();
			}
			i++;
		}
		parseFileHeader(index);
		parseFileHeader(index);
		if (index.oldFileName === void 0 !== (index.newFileName === void 0)) throw new Error("Missing " + (index.oldFileName !== void 0 ? "\"+++ ...\"" : "\"--- ...\"") + " file header for " + ((_a = index.oldFileName) !== null && _a !== void 0 ? _a : index.newFileName));
		while (i < diffstr.length) {
			const line = diffstr[i];
			if (isDiffHeader(line) || isFileHeader(line) || /^===================================================================/.test(line)) break;
			else if (isHunkHeader(line)) index.hunks.push(parseHunk());
			else i++;
		}
	}
	/**
	* Parses the old and new filenames from a `diff --git` header line.
	*
	* The format is:
	*     diff --git a/<old-path> b/<new-path>
	*
	* When filenames contain special characters (including newlines, tabs,
	* backslashes, or double quotes), Git quotes them with C-style escaping:
	*     diff --git "a/file\twith\ttabs.txt" "b/file\twith\ttabs.txt"
	*
	* When filenames don't contain special characters and the old and new names
	* are the same, we can unambiguously split on ` b/` by finding where the
	* two halves (including their a/ and b/ prefixes) yield matching bare names.
	*
	* A pathological case exists in which we cannot reliably determine the paths
	* from the `diff --git` header. This case is when the following are true:
	* - the old and new file paths differ
	* - they are both unquoted (i.e. contain no special characters)
	* - at least one of the underlying file paths includes the substring ` b/`
	* In this scenario, we do not know which occurrence of ` b/` indicates the
	* start of the new file path, so the header is inherently ambiguous. We thus
	* select a possible interpretation arbitrarily and return that.
	*
	* Fortunately, this ambiguity should never matter, because in any patch
	* genuinely output by Git in which this pathological scenario occurs, there
	* must also be `rename from`/`rename to` or `copy from`/`copy to` extended
	* headers present below the `diff --git` header. `parseIndex` will parse
	* THOSE headers, from which we CAN unambiguously determine the filenames,
	* and will discard the result returned by this function.
	*
	* Returns null if the header can't be parsed at all — e.g. a quoted filename
	* has an unterminated quote, or if the unquoted header doesn't match the
	* expected `a/... b/...` format. In that case, the caller (parseIndex)
	* skips setting oldFileName/newFileName from this header, but they may
	* still be set later from `---`/`+++` lines or `rename from`/`rename to`
	* extended headers; if none of those are present either, they'll remain
	* undefined in the output.
	*/
	function parseGitDiffHeader(line) {
		const rest = line.substring(11);
		if (rest.startsWith("\"")) {
			const oldPath = parseQuotedFileName(rest);
			if (oldPath === null) return null;
			const afterOld = rest.substring(oldPath.rawLength + 1);
			let newFileName;
			if (afterOld.startsWith("\"")) {
				const newPath = parseQuotedFileName(afterOld);
				if (newPath === null) return null;
				newFileName = newPath.fileName;
			} else newFileName = afterOld;
			return {
				oldFileName: oldPath.fileName,
				newFileName
			};
		}
		const quoteIdx = rest.indexOf("\"");
		if (quoteIdx > 0) {
			const oldFileName = rest.substring(0, quoteIdx - 1);
			const newPath = parseQuotedFileName(rest.substring(quoteIdx));
			if (newPath === null) return null;
			return {
				oldFileName,
				newFileName: newPath.fileName
			};
		}
		if (rest.startsWith("a/")) {
			const splits = [];
			let idx = 0;
			while (true) {
				idx = rest.indexOf(" b/", idx + 1);
				if (idx === -1) break;
				splits.push(idx);
			}
			if (splits.length > 0) {
				const mid = splits[Math.floor(splits.length / 2)];
				return {
					oldFileName: rest.substring(0, mid),
					newFileName: rest.substring(mid + 1)
				};
			}
		}
		return null;
	}
	/**
	* If `s` starts with a double quote, unquotes it using C-style escape
	* rules (as used by Git). Otherwise returns `s` as-is.
	*/
	function unquoteIfQuoted(s) {
		if (s.startsWith("\"")) {
			const parsed = parseQuotedFileName(s);
			if (parsed) return parsed.fileName;
		}
		return s;
	}
	/**
	* Parses a C-style quoted filename as used by Git or GNU `diff -u`.
	* Returns the unescaped filename and the raw length consumed (including quotes).
	*/
	function parseQuotedFileName(s) {
		if (!s.startsWith("\"")) return null;
		let result = "";
		let j = 1;
		while (j < s.length) {
			if (s[j] === "\"") return {
				fileName: result,
				rawLength: j + 1
			};
			if (s[j] === "\\" && j + 1 < s.length) {
				j++;
				switch (s[j]) {
					case "a":
						result += "\x07";
						break;
					case "b":
						result += "\b";
						break;
					case "f":
						result += "\f";
						break;
					case "n":
						result += "\n";
						break;
					case "r":
						result += "\r";
						break;
					case "t":
						result += "	";
						break;
					case "v":
						result += "\v";
						break;
					case "\\":
						result += "\\";
						break;
					case "\"":
						result += "\"";
						break;
					case "0":
					case "1":
					case "2":
					case "3":
					case "4":
					case "5":
					case "6":
					case "7": {
						if (j + 2 >= s.length || s[j + 1] < "0" || s[j + 1] > "7" || s[j + 2] < "0" || s[j + 2] > "7") return null;
						const bytes = [parseInt(s.substring(j, j + 3), 8)];
						j += 3;
						while (s[j] === "\\" && s[j + 1] >= "0" && s[j + 1] <= "7") {
							if (j + 3 >= s.length || s[j + 2] < "0" || s[j + 2] > "7" || s[j + 3] < "0" || s[j + 3] > "7") return null;
							bytes.push(parseInt(s.substring(j + 1, j + 4), 8));
							j += 4;
						}
						result += new TextDecoder("utf-8").decode(new Uint8Array(bytes));
						continue;
					}
					default: return null;
				}
			} else result += s[j];
			j++;
		}
		return null;
	}
	function parseFileHeader(index) {
		const fileHeaderMatch = /^(---|\+\+\+)\s+/.exec(diffstr[i]);
		if (fileHeaderMatch) {
			const prefix = fileHeaderMatch[1], data = diffstr[i].substring(3).trim().split("	", 2), header = (data[1] || "").trim();
			let fileName = data[0];
			if (fileName.startsWith("\"")) fileName = unquoteIfQuoted(fileName);
			else fileName = fileName.replace(/\\\\/g, "\\");
			if (prefix === "---") {
				index.oldFileName = fileName;
				index.oldHeader = header;
			} else {
				index.newFileName = fileName;
				index.newHeader = header;
			}
			i++;
		}
	}
	function parseHunk() {
		var _a;
		const chunkHeaderIndex = i, chunkHeader = diffstr[i++].split(/@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
		const hunk = {
			oldStart: +chunkHeader[1],
			oldLines: typeof chunkHeader[2] === "undefined" ? 1 : +chunkHeader[2],
			newStart: +chunkHeader[3],
			newLines: typeof chunkHeader[4] === "undefined" ? 1 : +chunkHeader[4],
			lines: []
		};
		if (hunk.oldLines === 0) hunk.oldStart += 1;
		if (hunk.newLines === 0) hunk.newStart += 1;
		let addCount = 0, removeCount = 0;
		for (; i < diffstr.length && (removeCount < hunk.oldLines || addCount < hunk.newLines || ((_a = diffstr[i]) === null || _a === void 0 ? void 0 : _a.startsWith("\\"))); i++) {
			const operation = diffstr[i].length == 0 && i != diffstr.length - 1 ? " " : diffstr[i][0];
			if (operation === "+" || operation === "-" || operation === " " || operation === "\\") {
				hunk.lines.push(diffstr[i]);
				if (operation === "+") addCount++;
				else if (operation === "-") removeCount++;
				else if (operation === " ") {
					addCount++;
					removeCount++;
				}
			} else throw new Error(`Hunk at line ${chunkHeaderIndex + 1} contained invalid line ${diffstr[i]}`);
		}
		if (!addCount && hunk.newLines === 1) hunk.newLines = 0;
		if (!removeCount && hunk.oldLines === 1) hunk.oldLines = 0;
		if (addCount !== hunk.newLines) throw new Error("Added line count did not match for hunk at line " + (chunkHeaderIndex + 1));
		if (removeCount !== hunk.oldLines) throw new Error("Removed line count did not match for hunk at line " + (chunkHeaderIndex + 1));
		if (i < diffstr.length && diffstr[i] && /^[+ -]/.test(diffstr[i]) && !isFileHeader(diffstr[i])) throw new Error("Hunk at line " + (chunkHeaderIndex + 1) + " has more lines than expected (expected " + hunk.oldLines + " old lines and " + hunk.newLines + " new lines)");
		return hunk;
	}
	while (i < diffstr.length) parseIndex();
	return list;
}
// node_modules/diff/libesm/util/distance-iterator.js
function distance_iterator_default(start, minLine, maxLine) {
	let wantForward = true, backwardExhausted = false, forwardExhausted = false, localOffset = 1;
	return function iterator() {
		if (wantForward && !forwardExhausted) {
			if (backwardExhausted) localOffset++;
			else wantForward = false;
			if (start + localOffset <= maxLine) return start + localOffset;
			forwardExhausted = true;
		}
		if (!backwardExhausted) {
			if (!forwardExhausted) wantForward = true;
			if (minLine <= start - localOffset) return start - localOffset++;
			backwardExhausted = true;
			return iterator();
		}
	};
}
// node_modules/diff/libesm/patch/apply.js
/**
* attempts to apply a unified diff patch.
*
* Hunks are applied first to last.
* `applyPatch` first tries to apply the first hunk at the line number specified in the hunk header, and with all context lines matching exactly.
* If that fails, it tries scanning backwards and forwards, one line at a time, to find a place to apply the hunk where the context lines match exactly.
* If that still fails, and `fuzzFactor` is greater than zero, it increments the maximum number of mismatches (missing, extra, or changed context lines) that there can be between the hunk context and a region where we are trying to apply the patch such that the hunk will still be considered to match.
* Regardless of `fuzzFactor`, lines to be deleted in the hunk *must* be present for a hunk to match, and the context lines *immediately* before and after an insertion must match exactly.
*
* Once a hunk is successfully fitted, the process begins again with the next hunk.
* Regardless of `fuzzFactor`, later hunks must be applied later in the file than earlier hunks.
*
* If a hunk cannot be successfully fitted *anywhere* with fewer than `fuzzFactor` mismatches, `applyPatch` fails and returns `false`.
*
* If a hunk is successfully fitted but not at the line number specified by the hunk header, all subsequent hunks have their target line number adjusted accordingly.
* (e.g. if the first hunk is applied 10 lines below where the hunk header said it should fit, `applyPatch` will *start* looking for somewhere to apply the second hunk 10 lines below where its hunk header says it goes.)
*
* If the patch was applied successfully, returns a string containing the patched text.
* If the patch could not be applied (because some hunks in the patch couldn't be fitted to the text in `source`), `applyPatch` returns false.
*
* @param patch a string diff or the output from the `parsePatch` or `structuredPatch` methods.
*/
function applyPatch(source, patch, options = {}) {
	let patches;
	if (typeof patch === "string") patches = parsePatch(patch);
	else if (Array.isArray(patch)) patches = patch;
	else patches = [patch];
	if (patches.length > 1) throw new Error("applyPatch only works with a single input.");
	return applyStructuredPatch(source, patches[0], options);
}
function applyStructuredPatch(source, patch, options = {}) {
	if (options.autoConvertLineEndings || options.autoConvertLineEndings == null) {
		if (hasOnlyWinLineEndings(source) && isUnix(patch)) patch = unixToWin(patch);
		else if (hasOnlyUnixLineEndings(source) && isWin(patch)) patch = winToUnix(patch);
	}
	const lines = source.split("\n"), hunks = patch.hunks, compareLine = options.compareLine || ((lineNumber, line, operation, patchContent) => line === patchContent), fuzzFactor = options.fuzzFactor || 0;
	let minLine = 0;
	if (fuzzFactor < 0 || !Number.isInteger(fuzzFactor)) throw new Error("fuzzFactor must be a non-negative integer");
	if (!hunks.length) return source;
	let prevLine = "", removeEOFNL = false, addEOFNL = false;
	for (let i = 0; i < hunks[hunks.length - 1].lines.length; i++) {
		const line = hunks[hunks.length - 1].lines[i];
		if (line[0] == "\\") {
			if (prevLine[0] == "+") removeEOFNL = true;
			else if (prevLine[0] == "-") addEOFNL = true;
		}
		prevLine = line;
	}
	if (removeEOFNL) {
		if (addEOFNL) {
			if (!fuzzFactor && lines[lines.length - 1] == "") return false;
		} else if (lines[lines.length - 1] == "") lines.pop();
		else if (!fuzzFactor) return false;
	} else if (addEOFNL) {
		if (lines[lines.length - 1] != "") lines.push("");
		else if (!fuzzFactor) return false;
	}
	/**
	* Checks if the hunk can be made to fit at the provided location with at most `maxErrors`
	* insertions, substitutions, or deletions, while ensuring also that:
	* - lines deleted in the hunk match exactly, and
	* - wherever an insertion operation or block of insertion operations appears in the hunk, the
	*   immediately preceding and following lines of context match exactly
	*
	* `toPos` should be set such that lines[toPos] is meant to match hunkLines[0].
	*
	* If the hunk can be applied, returns an object with properties `oldLineLastI` and
	* `replacementLines`. Otherwise, returns null.
	*/
	function applyHunk(hunkLines, toPos, maxErrors, hunkLinesI = 0, lastContextLineMatched = true, patchedLines = [], patchedLinesLength = 0) {
		let nConsecutiveOldContextLines = 0;
		let nextContextLineMustMatch = false;
		for (; hunkLinesI < hunkLines.length; hunkLinesI++) {
			const hunkLine = hunkLines[hunkLinesI], operation = hunkLine.length > 0 ? hunkLine[0] : " ", content = hunkLine.length > 0 ? hunkLine.substr(1) : hunkLine;
			if (operation === "-") {
				if (compareLine(toPos + 1, lines[toPos], operation, content)) {
					toPos++;
					nConsecutiveOldContextLines = 0;
				} else {
					if (!maxErrors || lines[toPos] == null) return null;
					patchedLines[patchedLinesLength] = lines[toPos];
					return applyHunk(hunkLines, toPos + 1, maxErrors - 1, hunkLinesI, false, patchedLines, patchedLinesLength + 1);
				}
			}
			if (operation === "+") {
				if (!lastContextLineMatched) return null;
				patchedLines[patchedLinesLength] = content;
				patchedLinesLength++;
				nConsecutiveOldContextLines = 0;
				nextContextLineMustMatch = true;
			}
			if (operation === " ") {
				nConsecutiveOldContextLines++;
				patchedLines[patchedLinesLength] = lines[toPos];
				if (compareLine(toPos + 1, lines[toPos], operation, content)) {
					patchedLinesLength++;
					lastContextLineMatched = true;
					nextContextLineMustMatch = false;
					toPos++;
				} else {
					if (nextContextLineMustMatch || !maxErrors) return null;
					return lines[toPos] && (applyHunk(hunkLines, toPos + 1, maxErrors - 1, hunkLinesI + 1, false, patchedLines, patchedLinesLength + 1) || applyHunk(hunkLines, toPos + 1, maxErrors - 1, hunkLinesI, false, patchedLines, patchedLinesLength + 1)) || applyHunk(hunkLines, toPos, maxErrors - 1, hunkLinesI + 1, false, patchedLines, patchedLinesLength);
				}
			}
		}
		patchedLinesLength -= nConsecutiveOldContextLines;
		toPos -= nConsecutiveOldContextLines;
		patchedLines.length = patchedLinesLength;
		return {
			patchedLines,
			oldLineLastI: toPos - 1
		};
	}
	const resultLines = [];
	let prevHunkOffset = 0;
	for (let i = 0; i < hunks.length; i++) {
		const hunk = hunks[i];
		let hunkResult;
		const maxLine = lines.length - hunk.oldLines + fuzzFactor;
		let toPos;
		for (let maxErrors = 0; maxErrors <= fuzzFactor; maxErrors++) {
			toPos = hunk.oldStart + prevHunkOffset - 1;
			const iterator = distance_iterator_default(toPos, minLine, maxLine);
			for (; toPos !== void 0; toPos = iterator()) {
				hunkResult = applyHunk(hunk.lines, toPos, maxErrors);
				if (hunkResult) break;
			}
			if (hunkResult) break;
		}
		if (!hunkResult) return false;
		for (let i = minLine; i < toPos; i++) resultLines.push(lines[i]);
		for (let i = 0; i < hunkResult.patchedLines.length; i++) {
			const line = hunkResult.patchedLines[i];
			resultLines.push(line);
		}
		minLine = hunkResult.oldLineLastI + 1;
		prevHunkOffset = toPos + 1 - hunk.oldStart;
	}
	for (let i = minLine; i < lines.length; i++) resultLines.push(lines[i]);
	return resultLines.join("\n");
}
// node_modules/diff/libesm/patch/create.js
function structuredPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, options) {
	let optionsObj;
	if (!options) optionsObj = {};
	else if (typeof options === "function") optionsObj = { callback: options };
	else optionsObj = options;
	if (typeof optionsObj.context === "undefined") optionsObj.context = 4;
	const context = optionsObj.context;
	if (optionsObj.newlineIsToken) throw new Error("newlineIsToken may not be used with patch-generation functions, only with diffing functions");
	if (!optionsObj.callback) return diffLinesResultToPatch(diffLines(oldStr, newStr, optionsObj));
	else {
		const { callback } = optionsObj;
		diffLines(oldStr, newStr, Object.assign(Object.assign({}, optionsObj), { callback: (diff) => {
			const patch = diffLinesResultToPatch(diff);
			callback(patch);
		} }));
	}
	function diffLinesResultToPatch(diff) {
		if (!diff) return;
		diff.push({
			value: "",
			lines: []
		});
		function contextLines(lines) {
			return lines.map(function(entry) {
				return " " + entry;
			});
		}
		const hunks = [];
		let oldRangeStart = 0, newRangeStart = 0, curRange = [], oldLine = 1, newLine = 1;
		for (let i = 0; i < diff.length; i++) {
			const current = diff[i], lines = current.lines || splitLines(current.value);
			current.lines = lines;
			if (current.added || current.removed) {
				if (!oldRangeStart) {
					const prev = diff[i - 1];
					oldRangeStart = oldLine;
					newRangeStart = newLine;
					if (prev) {
						curRange = context > 0 ? contextLines(prev.lines.slice(-context)) : [];
						oldRangeStart -= curRange.length;
						newRangeStart -= curRange.length;
					}
				}
				for (const line of lines) curRange.push((current.added ? "+" : "-") + line);
				if (current.added) newLine += lines.length;
				else oldLine += lines.length;
			} else {
				if (oldRangeStart) {
					if (lines.length <= context * 2 && i < diff.length - 2) for (const line of contextLines(lines)) curRange.push(line);
					else {
						const contextSize = Math.min(lines.length, context);
						for (const line of contextLines(lines.slice(0, contextSize))) curRange.push(line);
						const hunk = {
							oldStart: oldRangeStart,
							oldLines: oldLine - oldRangeStart + contextSize,
							newStart: newRangeStart,
							newLines: newLine - newRangeStart + contextSize,
							lines: curRange
						};
						hunks.push(hunk);
						oldRangeStart = 0;
						newRangeStart = 0;
						curRange = [];
					}
				}
				oldLine += lines.length;
				newLine += lines.length;
			}
		}
		for (const hunk of hunks) for (let i = 0; i < hunk.lines.length; i++) if (hunk.lines[i].endsWith("\n")) hunk.lines[i] = hunk.lines[i].slice(0, -1);
		else {
			hunk.lines.splice(i + 1, 0, "\\ No newline at end of file");
			i++;
		}
		return {
			oldFileName,
			newFileName,
			oldHeader,
			newHeader,
			hunks
		};
	}
}
/**
* Split `text` into an array of lines, including the trailing newline character (where present)
*/
function splitLines(text) {
	const hasTrailingNl = text.endsWith("\n");
	const result = text.split("\n").map((line) => line + "\n");
	if (hasTrailingNl) result.pop();
	else result.push(result.pop().slice(0, -1));
	return result;
}
// src/daemon/changes.ts
var sha1$1 = (s) => createHash("sha1").update(s).digest("hex");
/** The size and time limits of the change routes (D8), in one place. */
var LIMITS$1 = {
	/** lines of one file diff, default */
	fileLines: 3e3,
	/** lines of one file diff with `full=1` or `ctx=all`: the hard cap */
	hardLines: 5e4,
	/** lines of hunks in one `changes/t/<n>` / `changes/file` answer */
	answerLines: 2e4,
	/** content kept as a snapshot, and diffed for a net diff */
	snapshot: 1e6,
	/** jsdiff gives up after this */
	diffMs: 2e3,
	/** entries of the (before, after, context) LRU */
	lru: 64
};
var EMPTY = sha1$1("");
var isObj$2 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var isInt = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;
/** Claude Code's `structuredPatch`, checked: undefined for anything that is not an array of well-formed hunks. */
function validHunks(v) {
	if (!Array.isArray(v)) return void 0;
	for (const h of v) {
		if (!isObj$2(h) || !isInt(h.oldStart) || !isInt(h.oldLines) || !isInt(h.newStart) || !isInt(h.newLines)) return void 0;
		if (!Array.isArray(h.lines) || h.lines.some((l) => typeof l !== "string")) return void 0;
	}
	return v;
}
function countHunks(hunks) {
	let add = 0, del = 0;
	for (const h of hunks) for (const l of h.lines) if (l.startsWith("+")) add++;
	else if (l.startsWith("-")) del++;
	return {
		add,
		del
	};
}
var hunkLines = (hunks) => hunks.reduce((n, h) => n + h.lines.length, 0);
/** The lines of a string, without the empty piece after a final newline. */
var linesOf = (s) => {
	if (!s) return [];
	const a = s.split("\n");
	if (a.at(-1) === "") a.pop();
	return a;
};
/** One unlocated hunk: the old lines removed, the new lines added (line numbers unknown: starts are 0). */
var unlocated = (oldS, newS) => {
	const o = linesOf(oldS), n = linesOf(newS);
	return {
		oldStart: 0,
		oldLines: o.length,
		newStart: 0,
		newLines: n.length,
		lines: [...o.map((l) => `-${l}`), ...n.map((l) => `+${l}`)]
	};
};
/** A new file's content as one hunk of additions. */
var allAdded = (text) => {
	const l = linesOf(text);
	return {
		oldStart: 0,
		oldLines: 0,
		newStart: 1,
		newLines: l.length,
		lines: [...l.map((x) => `+${x}`), ...text.endsWith("\n") ? [] : ["\\ No newline at end of file"]]
	};
};
var MODES = /* @__PURE__ */ new Set([
	"replace",
	"insert",
	"delete"
]);
function finish(c, snaps = /* @__PURE__ */ new Map()) {
	return {
		change: {
			v: 1,
			...c,
			...countHunks(c.hunks)
		},
		snaps
	};
}
/**
* The change one successful edit call made, from its input and the result record Claude Code stored (D2).
* `result` may be absent (a headless session, a turn stored before this feature): the change is then reconstructed from
* the input and marked not located. Returns undefined for a call that changed nothing: staged for review, a Write that
* wrote the same content, an input that holds nothing to show.
*/
/** How many times `extractChange` ran (tests: a re-push must not extract unchanged calls again). */
var extractStats = { calls: 0 };
function extractChange(tool, input, result, call) {
	extractStats.calls++;
	const path = editPath(tool, input);
	if (!path || tool !== "Edit" && tool !== "Write" && tool !== "MultiEdit" && tool !== "NotebookEdit") return void 0;
	const res = isObj$2(result) ? result : void 0;
	const kind = tool;
	if (res?.staged === true) return void 0;
	if (kind === "NotebookEdit") return notebook(call, path, input, res);
	let patch = res ? validHunks(res.structuredPatch) : void 0;
	const orig = res && "originalFile" in res ? res.originalFile : void 0;
	const created = res?.type === "create";
	if (created && !patch?.length) {
		const text = typeof res?.content === "string" ? res.content : typeof input.content === "string" ? input.content : void 0;
		if (text !== void 0) patch = text ? [allAdded(text)] : [];
	}
	const flags = {
		...res?.replaceAll === true || input.replace_all === true ? { replaceAll: true } : {},
		...res?.userModified === true ? { userModified: true } : {}
	};
	if (patch && (patch.length > 0 || created)) {
		const added = created || orig === null && patch.length > 0 && patch.every((h) => h.oldLines === 0);
		return withSnapshots({
			call,
			tool: kind,
			path,
			status: added ? "added" : "modified",
			hunks: patch,
			located: true,
			...flags
		}, kind === "Write" && typeof res?.content === "string" ? res.content : void 0, added ? "" : orig);
	}
	if (patch && typeof orig === "string") return void 0;
	return reconstruct(kind, path, input, call, created, flags);
}
/** What the input alone says (no patch recorded): see D2.3. */
function reconstruct(tool, path, input, call, created, flags) {
	const str = (k) => typeof input[k] === "string" ? input[k] : void 0;
	if (tool === "Write") {
		const content = str("content");
		if (content === void 0) return void 0;
		return finish({
			call,
			tool,
			path,
			status: created ? "added" : "modified",
			hunks: content ? [unlocated("", content)] : [],
			located: false,
			...flags,
			...created ? {} : { note: "previous-unknown" }
		});
	}
	if (tool === "MultiEdit") {
		const hunks = (Array.isArray(input.edits) ? input.edits : []).flatMap((e) => isObj$2(e) && typeof e.old_string === "string" && typeof e.new_string === "string" ? [unlocated(e.old_string, e.new_string)] : []);
		return hunks.length ? finish({
			call,
			tool,
			path,
			status: "modified",
			hunks,
			located: false,
			...flags
		}) : void 0;
	}
	const o = str("old_string"), n = str("new_string");
	if (o === void 0 || n === void 0) return void 0;
	return finish({
		call,
		tool,
		path,
		status: o === "" ? "added" : "modified",
		hunks: [unlocated(o, n)],
		located: false,
		...flags
	});
}
/** Snapshots (D4): `before`/`after` hashes when the file's content before the call is known and small enough. */
function withSnapshots(c, content, orig) {
	if (typeof orig !== "string") return finish(c);
	if (orig.length > LIMITS$1.snapshot) return finish({
		...c,
		noSnap: "too-large"
	});
	const snaps = /* @__PURE__ */ new Map();
	const keep = (s) => {
		const h = s ? sha1$1(s) : EMPTY;
		if (s) snaps.set(h, s);
		return h;
	};
	const before = keep(orig);
	let after = content ?? applyPatch(orig, {
		oldFileName: "a",
		newFileName: "b",
		oldHeader: void 0,
		newHeader: void 0,
		hunks: c.hunks
	});
	if (after === false) return finish({
		...c,
		before
	}, snaps);
	if (after.length > LIMITS$1.snapshot) return finish({
		...c,
		before,
		noSnap: "too-large"
	}, snaps);
	return finish({
		...c,
		before,
		after: keep(after)
	}, snaps);
}
/** NotebookEdit: a line diff of the cell's old source against the new one; cell-relative line numbers, no file snapshot. */
function notebook(call, path, input, res) {
	const mode = input.edit_mode ?? res?.edit_mode ?? "replace";
	if (typeof mode !== "string" || !MODES.has(mode)) return void 0;
	const m = mode;
	const id = typeof input.cell_id === "string" ? input.cell_id : typeof res?.cell_id === "string" ? res.cell_id : void 0;
	const cell = {
		...id ? { id } : {},
		mode: m
	};
	const next = m === "delete" ? "" : typeof input.new_source === "string" ? input.new_source : typeof res?.new_source === "string" ? res.new_source : void 0;
	if (next === void 0) return void 0;
	const prev = m === "insert" ? "" : typeof res?.old_source === "string" ? res.old_source : void 0;
	const base = {
		call,
		tool: "NotebookEdit",
		path,
		status: "modified",
		cell
	};
	if (prev === void 0) {
		if (m === "delete") return void 0;
		return finish({
			...base,
			hunks: next ? [unlocated("", next)] : [],
			located: false,
			note: "previous-unknown"
		});
	}
	const d = diffText(prev ? `${prev}\n` : "", next ? `${next}\n` : "", 3);
	return d === "too-different" ? finish({
		...base,
		hunks: [unlocated(prev, next)],
		located: false
	}) : finish({
		...base,
		hunks: d,
		located: true
	});
}
var stats = { computed: 0 };
var lru = /* @__PURE__ */ new Map();
/**
* Line diff of two texts as hunks (`ctx` lines of context, or the whole file). 'too-different' when jsdiff gave up.
* Results are pure functions of the two texts, so the cache is keyed by their hashes when the caller has them.
*/
function diffText(a, b, ctx, keys) {
	const key = keys && `${keys[0]}:${keys[1]}:${ctx}`;
	const hit = key && lru.get(key);
	if (hit) {
		lru.delete(key);
		lru.set(key, hit);
		return hit;
	}
	stats.computed++;
	const p = structuredPatch("a", "b", a, b, void 0, void 0, {
		context: ctx === "all" ? 1e400 : ctx,
		timeout: LIMITS$1.diffMs
	});
	const out = p ? p.hunks : "too-different";
	if (key) {
		lru.set(key, out);
		while (lru.size > LIMITS$1.lru) lru.delete(lru.keys().next().value);
	}
	return out;
}
/** Hunks cut at `limit` lines: whole hunks while they fit, else the first hunk's first lines. `truncated.lines` is the total. */
function cutHunks(hunks, limit) {
	const total = hunkLines(hunks);
	if (total <= limit) return { hunks };
	const kept = [];
	let n = 0;
	for (const h of hunks) {
		if (n + h.lines.length > limit) break;
		kept.push(h);
		n += h.lines.length;
	}
	if (!kept.length && hunks[0] && limit > 0) {
		const lines = hunks[0].lines.slice(0, limit);
		const oldLines = lines.filter((l) => l[0] === " " || l[0] === "-").length;
		const newLines = lines.filter((l) => l[0] === " " || l[0] === "+").length;
		kept.push({
			...hunks[0],
			oldLines,
			newLines,
			lines
		});
	}
	return {
		hunks: kept,
		truncated: { lines: total }
	};
}
// src/daemon/turns.ts
var sha1 = (s) => createHash("sha1").update(s).digest("hex");
var PLUGIN_FRAME = /^The [\w.@/-]+ plugin sent a message:[ \t]*\n?([\s\S]*?)\s*This is how Claude Code surfaces a prompt a plugin submits[\s\S]*$/;
/** The text a plugin submitted, without Claude Code's framing; other prompts unchanged. */
var unframe = (s) => {
	const m = PLUGIN_FRAME.exec(s);
	return m ? m[1] : s;
};
var INTERRUPT = /^\[Request interrupted by user[^\]]*\]$/;
var isInterruptMarker = (text) => INTERRUPT.test(text.trim());
var TEAMMATE_MESSAGE = /<teammate-message\b([^>]*)>([\s\S]*?)<\/teammate-message>/g;
/** A prompt made of teammate message wrappers, without them: each body, led by its sender (`teammate_id`) when the wrapper names one. Other prompts unchanged. */
function unwrapTeammate(s) {
	if (!s.includes("<teammate-message")) return s;
	const parts = [];
	const rest = s.replace(TEAMMATE_MESSAGE, (_all, attrs, body) => {
		const from = /\bteammate_id="([^"]*)"/.exec(attrs)?.[1]?.trim();
		const text = body.trim();
		if (text) parts.push(from ? `${from}: ${text}` : text);
		return "";
	}).trim();
	return rest ? [...parts, rest].join("\n\n") : parts.join("\n\n") || s;
}
/** Strip system reminders, command wrapper tags and the plugin-prompt framing from a prompt. */
var clean = (s) => unframe(s.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").replace(/<\/?(command-name|command-message|command-args|local-command-stdout)>/g, "").trim()).trim();
var oneLine$1 = (s, max = 70) => {
	const line = s.replace(/\s+/g, " ").trim();
	return line.length > max ? `${line.slice(0, max - 1)}…` : line;
};
var toolLabel = (tool, input) => {
	const pick = input.command ?? input.file_path ?? input.pattern ?? input.url ?? input.query ?? input.description ?? input.skill ?? input.prompt;
	return typeof pick === "string" ? `${tool} — ${oneLine$1(pick, 80)}` : tool;
};
var hashMessage = (m) => sha1(JSON.stringify(m));
/**
* Split messages into turns: a user message whose cleaned text is non-empty
* starts one. Tool-result-only user messages never do. Messages before the first
* prompt (a resumed or compacted session) form a first turn with an empty prompt.
*/
function splitTurns(messages, offset = 0, agentRun = false) {
	const groups = [];
	messages.forEach((m, i) => {
		if (agentRun && groups.length && m.role === "user" && isInterruptMarker(clean(m.text))) {
			groups.at(-1).messages.push(m);
			return;
		}
		if (m.role === "user" && clean(m.text) || groups.length === 0) groups.push({
			start: offset + i,
			messages: []
		});
		groups.at(-1).messages.push(m);
	});
	return groups;
}
/** Tools whose call ids are kept in `agentCalls`: the ones that can start or resume an agent, or a workflow's agents. */
var AGENT_TOOLS = /* @__PURE__ */ new Set([
	"Agent",
	"Task",
	"Workflow",
	"SendMessage"
]);
var NOTICE_TEXT_MAX = 4e3;
var cut = (s, max) => s.length > max ? s.slice(0, max) : s;
/**
* The first user message of a turn read as a finished background agent's task notification (D12): the whole cleaned message is one
* `<task-notification>` block whose `<task-id>` is an agent of the session, with a status of completed, killed or failed. Anything
* else (a background command, an unknown id, a block with other text around it) is not a notice.
*/
function parseNotice(cleaned, agents) {
	if (!agents) return void 0;
	const m = /^<task-notification>([\s\S]*)<\/task-notification>$/.exec(cleaned);
	if (!m || m[1].includes("<task-notification>")) return void 0;
	const body = m[1];
	const field = (tag) => new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(body)?.[1];
	const id = field("task-id")?.trim();
	const raw = field("status")?.trim();
	const status = raw === "completed" ? "completed" : raw === "killed" ? "stopped" : raw === "failed" ? "failed" : void 0;
	const a = id ? agents(id) : void 0;
	if (!id || !status || !a) return void 0;
	let text;
	if (status === "completed") text = /<result>([\s\S]*)<\/result>/.exec(body)?.[1]?.trim();
	else if (status === "failed") {
		const sum = field("summary") ?? "";
		const i = sum.indexOf("failed: ");
		text = (i >= 0 ? sum.slice(i + 8) : "").trim() || void 0;
	}
	const label = `Background agent "${a.name?.trim() || oneLine$1(a.description, 60)}" ${status === "completed" ? "finished" : status === "failed" ? "failed" : "was stopped"}`;
	return {
		notice: {
			agent: id,
			status,
			...text ? { text: cut(text, NOTICE_TEXT_MAX) } : {}
		},
		label
	};
}
var stringify = (v) => v === void 0 ? void 0 : JSON.stringify(v, null, 2);
function buildCall(t, r, blobs) {
	const isError = t.isError === true || r?.isError === true;
	const out = t.text ?? r?.text ?? stringify(t.result ?? r?.result);
	const input = JSON.stringify(t.input, null, 2) ?? "{}";
	const inRef = sha1(input);
	blobs.set(inRef, input);
	const call = {
		id: t.tool_use_id,
		name: t.tool,
		label: toolLabel(t.tool, t.input ?? {}),
		status: isError ? "failed" : out === void 0 ? "running" : "done",
		inRef,
		inBytes: Buffer.byteLength(input),
		outBytes: 0,
		...t.agentId ? { agent: t.agentId } : {}
	};
	if (out !== void 0) {
		call.outRef = sha1(out);
		call.outBytes = Buffer.byteLength(out);
		blobs.set(call.outRef, out);
	}
	return call;
}
/** A prompt split into its typed text and the attachments of a trailing, valid attachment block. */
function splitPrompt(cleaned, scope) {
	const b = scope && parse$2(cleaned, scope.sessionsRoot, scope.sid);
	return b ? {
		prompt: b.text,
		attachments: b.attachments
	} : { prompt: cleaned };
}
/** Model one turn (rev 0, unsealed: the caller stamps those) from its messages. */
function buildTurn(n, messages, scope, memo, agents, agentRun = false) {
	const results = /* @__PURE__ */ new Map();
	for (const m of messages) for (const r of m.toolResults ?? []) results.set(r.tool_use_id, r);
	let prompt = "";
	let attachments;
	const items = [];
	const blobs = /* @__PURE__ */ new Map();
	const editPaths = [];
	const snaps = /* @__PURE__ */ new Map();
	let failed = false;
	let recorded = false;
	let notice;
	const agentIds = [];
	const agentCalls = [];
	const localOutput = messages[0]?.role === "user" && messages[0].text.trimStart().startsWith("<local-command-stdout>");
	const attachmentRead = (t) => {
		const fp = t.input?.file_path;
		if (!attachments || !scope || t.tool !== "Read" || typeof fp !== "string") return void 0;
		const m = /^([0-9a-f]{32})\.[a-z]+$/.exec(fp.slice(fp.lastIndexOf("/") + 1));
		if (!m || fp !== `${scope.sessionsRoot}/${scope.sid}/attachments/${m[0]}`) return void 0;
		return attachments.find((a) => a.id === m[1]);
	};
	messages.forEach((m, i) => {
		if (m.role === "user") {
			if (i === 0) {
				const cleaned = clean(m.text);
				const n = parseNotice(cleaned, agents);
				if (n) {
					prompt = n.label;
					notice = n.notice;
				} else ({prompt, attachments} = splitPrompt(agentRun ? unwrapTeammate(cleaned) : cleaned, scope));
			}
			return;
		}
		const text = m.text.trim();
		if (text) items.push({
			kind: "text",
			md: text
		});
		for (const t of m.toolUses ?? []) {
			const call = buildCall(t, results.get(t.tool_use_id), blobs);
			const att = attachmentRead(t);
			if (EDIT_TOOLS.has(t.tool)) {
				recorded = true;
				const result = t.result ?? results.get(t.tool_use_id)?.result;
				const key = call.status === "done" ? `${t.tool_use_id}:${sha1(JSON.stringify([
					t.tool,
					t.input ?? {},
					result ?? null
				]))}` : void 0;
				let m = key !== void 0 ? memo?.prev.get(key) : void 0;
				if (key !== void 0 && !m) {
					const ex = extractChange(t.tool, t.input ?? {}, result, t.tool_use_id);
					const json = ex && JSON.stringify(ex.change);
					m = {
						ex,
						...json !== void 0 ? {
							json,
							ref: sha1(json)
						} : {}
					};
				}
				if (key !== void 0 && m) memo?.next.set(key, m);
				const ex = m?.ex;
				if (ex && m?.json !== void 0 && m.ref !== void 0) {
					const { json, ref } = m;
					blobs.set(ref, json);
					for (const [h, text] of ex.snaps) snaps.set(h, text);
					call.change = {
						ref,
						add: ex.change.add,
						del: ex.change.del
					};
				}
			}
			if (call.agent && !agentIds.includes(call.agent)) agentIds.push(call.agent);
			if (call.agent || AGENT_TOOLS.has(t.tool)) agentCalls.push(t.tool_use_id);
			if (att) {
				call.attachment = att.id;
				call.label = `${t.tool} — ${oneLine$1(att.name, 80)}`;
			}
			const last = items.at(-1);
			if (last?.kind === "tools") last.calls.push(call);
			else items.push({
				kind: "tools",
				calls: [call]
			});
			if (call.status === "failed") failed = true;
			else {
				const p = editPath(t.tool, t.input ?? {});
				if (p) editPaths.push(p);
			}
		}
	});
	return {
		turn: {
			n,
			rev: 0,
			sealed: false,
			prompt,
			...attachments ? { attachments } : {},
			items,
			failed,
			...recorded ? { recorded: true } : {},
			...notice ? { notice } : {},
			...localOutput ? { localOutput: true } : {}
		},
		blobs,
		editPaths,
		snaps,
		hash: sha1(JSON.stringify(notice ? [
			prompt,
			items,
			attachments ?? null,
			notice
		] : attachments ? [
			prompt,
			items,
			attachments
		] : [prompt, items])),
		agents: agentIds,
		agentCalls
	};
}
// src/daemon/ingest.ts
var promptKey = (prompt) => sha1(prompt);
/** The turn with the transcript's images after its own attachments. */
var withImages = (t, list) => ({
	...t,
	attachments: [...t.attachments ?? [], ...list]
});
/** Per session, in memory only (never persisted): what extracting each edit call's change gave (see buildTurn's ExtractMemo). */
var memos = /* @__PURE__ */ new WeakMap();
var newState = (id) => ({
	id,
	seq: 0,
	options: {},
	hashes: [],
	records: [],
	tail: [],
	liveStart: 0,
	ended: false
});
var noWrites = () => ({
	dirty: false,
	blobs: /* @__PURE__ */ new Map(),
	snaps: /* @__PURE__ */ new Map(),
	sealed: []
});
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function titleOf(s) {
	if (s.meta?.title) return s.meta.title;
	const name = s.meta?.workspace.split("/").filter(Boolean).at(-1);
	return name ? `Conversation · ${name}` : "Conversation";
}
var publicTurn = ({ n, rev, sealed, prompt, attachments, failed, counts, items, agent }) => ({
	n,
	rev,
	sealed,
	prompt,
	...attachments ? { attachments } : {},
	failed,
	counts,
	items,
	...agent ? { agent } : {}
});
function buildIndex$1(s, agentEdits) {
	return {
		id: s.id,
		seq: s.seq,
		title: titleOf(s),
		meta: s.meta ?? null,
		options: s.options,
		turnCount: s.records.length,
		turns: s.records.map(publicTurn),
		files: deriveFiles(s.records.map((r) => ({
			n: r.n,
			editPaths: r.editPaths
		})), agentEdits)
	};
}
function indexSig(s) {
	return JSON.stringify([
		titleOf(s),
		s.meta ?? null,
		s.options,
		s.records.map((r) => r.sealed ? publicTurn(r) : [
			r.n,
			r.prompt,
			r.attachments,
			r.failed,
			r.counts,
			r.agent
		]),
		deriveFiles(s.records.map((r) => ({
			n: r.n,
			editPaths: r.editPaths
		})))
	]);
}
/**
* Apply one push. Mutates `state`; returns the result and what to persist.
*
* - `from` past the end, or `base !== pushSeq` (an agent's: `seq`) with `from !== 0`, or a `from` before
*   the last turn's first message (its raw messages are no longer kept) gives
*   409 resync, unless the push is a duplicate (its messages already match what
*   is applied at `from`), which is accepted whatever its base.
* - `from: 0` replaces everything, but the common prefix with the applied
*   messages is skipped so a resync costs only the changed tail.
* - A turn's `rev` is the session seq at which its content last changed (so a
*   rewritten sealed turn always gets a file name never used before).
* - Idempotent: a push that changes nothing returns the current seq and an empty
*   change summary and does not bump seq.
* - Images found in the transcript stay on their turn while its prompt stays (terminal-prompt-images D5).
*/
function applyIngest(s, body, sessionsRoot, agents, agentRun = false) {
	if (!Array.isArray(body.messages) || !Number.isInteger(body.from) || body.from < 0) return {
		result: {
			status: 400,
			error: "bad ingest body"
		},
		writes: noWrites()
	};
	const msgs = body.messages;
	const hashes = msgs.map(hashMessage);
	const len = s.hashes.length;
	let from = body.from;
	let messages = msgs;
	let newHashes = hashes;
	const acked = agentRun ? s.seq : s.pushSeq ?? s.seq;
	const dup = from <= len && from + hashes.length === len && hashes.every((h, i) => s.hashes[from + i] === h);
	if (!dup) {
		if (from > len || body.base !== acked && from !== 0) return resync();
		if (from === 0) {
			let p = 0;
			while (p < len && p < hashes.length && s.hashes[p] === hashes[p]) p++;
			if (p >= s.liveStart) {
				from = p;
				messages = msgs.slice(p);
				newHashes = hashes.slice(p);
			}
		}
		if (from !== 0 && from < s.liveStart) return resync();
	}
	const before = indexSig(s);
	const nextSeq = s.seq + 1;
	const oldRecords = s.records;
	const oldSealed = oldRecords.map((r) => r.sealed);
	const oldLive = s.live;
	const writes = noWrites();
	if (body.version) s.version = body.version;
	if (body.meta !== void 0) s.meta = body.meta;
	if (body.options !== void 0) s.options = body.options;
	const changedN = /* @__PURE__ */ new Set();
	const built = /* @__PURE__ */ new Map();
	if (!dup) {
		const regionStart = from === 0 ? 0 : s.liveStart;
		const region = from === 0 ? messages : s.tail.slice(0, from - s.liveStart).concat(messages);
		const firstN = from === 0 ? 1 : oldRecords.length;
		const groups = splitTurns(region, regionStart, agentRun);
		const known = /* @__PURE__ */ new Set();
		for (const it of oldLive?.items ?? []) if (it.kind === "tools") for (const c of it.calls) {
			known.add(c.inRef);
			if (c.outRef) known.add(c.outRef);
			if (c.change) known.add(c.change.ref);
		}
		const records = oldRecords.slice(0, firstN - 1);
		const memo = {
			prev: memos.get(s) ?? /* @__PURE__ */ new Map(),
			next: /* @__PURE__ */ new Map()
		};
		groups.forEach((g, i) => {
			const n = firstN + i;
			const b = buildTurn(n, g.messages, sessionsRoot === void 0 ? void 0 : {
				sessionsRoot,
				sid: s.id
			}, memo, agents, agentRun);
			const old = oldRecords[n - 1];
			const images = old?.images && old.images.key === promptKey(b.turn.prompt) ? old.images : void 0;
			if (images) b.turn = withImages(b.turn, images.list);
			if (old && old.hash === b.hash) {
				records.push({
					...old,
					start: g.start
				});
				built.set(n, b.turn);
				return;
			}
			changedN.add(n);
			const { counts } = analyzeTurn(b.turn);
			records.push({
				n,
				rev: nextSeq,
				sealed: false,
				failed: b.turn.failed,
				prompt: oneLine$1(b.turn.prompt || attachmentLabel(b.turn.attachments ?? []), 400),
				...b.turn.attachments ? { attachments: b.turn.attachments.length } : {},
				counts,
				items: b.turn.items.length,
				hash: b.hash,
				start: g.start,
				editPaths: b.editPaths,
				...b.turn.notice ? { agent: b.turn.notice.agent } : {},
				...b.agents.length ? { agents: b.agents } : {},
				...b.agentCalls.length ? { agentCalls: b.agentCalls } : {},
				...images ? { images } : {}
			});
			built.set(n, b.turn);
			for (const [h, text] of b.blobs) if (!(oldLive?.n === n && known.has(h))) writes.blobs.set(h, text);
			for (const [h, text] of b.snaps) writes.snaps.set(h, text);
		});
		memos.set(s, memo.next);
		s.records = records;
		s.hashes = s.hashes.slice(0, from).concat(newHashes);
		const last = groups.at(-1);
		s.liveStart = last?.start ?? 0;
		s.tail = last?.messages ?? [];
	}
	const nLast = s.records.length;
	if (nLast === 0) s.ended = false;
	else {
		if (changedN.has(nLast)) s.ended = false;
		if (body.ended === true) s.ended = true;
	}
	for (const r of s.records) r.sealed = r.n < nLast || r.n === nLast && s.ended;
	const sealedNow = s.records.filter((r) => r.sealed && (changedN.has(r.n) || !oldSealed[r.n - 1]));
	const model = (r) => {
		const t = built.get(r.n) ?? (oldLive?.n === r.n ? oldLive : void 0);
		return t && {
			...t,
			rev: r.rev,
			sealed: r.sealed
		};
	};
	for (const r of sealedNow) {
		const t = model(r);
		if (t) writes.sealed.push({
			turn: t,
			text: analyzeTurn(t).text
		});
	}
	const lastRec = s.records.at(-1);
	s.live = lastRec && !lastRec.sealed ? model(lastRec) : void 0;
	const lastChanged = !!lastRec && changedN.has(lastRec.n);
	const liveChange = s.live && lastRec && lastChanged ? {
		n: s.live.n,
		rev: s.live.rev,
		fromItem: fromItem(oldLive, s.live)
	} : void 0;
	const index = indexSig(s) !== before;
	const turns = sealedNow.map((r) => r.n);
	const any = index || turns.length > 0 || !!liveChange;
	writes.dirty = !dup || any;
	if (!any) {
		answered();
		return {
			result: {
				status: 200,
				seq: s.seq,
				changed: {
					index: false,
					turns: []
				}
			},
			writes
		};
	}
	s.seq = nextSeq;
	answered();
	const changed = {
		index,
		turns
	};
	if (liveChange) changed.live = liveChange;
	if ([...changedN].some((n) => built.has(n) && completedWorkspaceCall(built.get(n), oldLive))) changed.touched = true;
	return {
		result: {
			status: 200,
			seq: s.seq,
			changed
		},
		writes
	};
	function answered() {
		if (agentRun) return;
		if (acked !== s.seq) writes.dirty = true;
		s.pushSeq = s.seq;
	}
	function resync() {
		return {
			result: {
				status: 409,
				resync: true
			},
			writes: noWrites()
		};
	}
}
/** Did an edit or Bash call of `next` become done or failed in this push (it was absent or running in `old`)? change-review D9. */
function completedWorkspaceCall(next, old) {
	const before = /* @__PURE__ */ new Map();
	if (old?.n === next.n) {
		for (const it of old.items) if (it.kind === "tools") for (const c of it.calls) before.set(c.id, c.status);
	}
	for (const it of next.items) {
		if (it.kind !== "tools") continue;
		for (const c of it.calls) if ((c.name === "Bash" || EDIT_TOOLS.has(c.name)) && c.status !== "running" && (before.get(c.id) ?? "running") === "running") return true;
	}
	return false;
}
function fromItem(old, next) {
	if (!old || old.n !== next.n || old.prompt !== next.prompt) return 0;
	const k = Math.min(old.items.length, next.items.length);
	for (let i = 0; i < k; i++) if (!same(old.items[i], next.items[i])) return i;
	return k;
}
// src/daemon/transcript-images.ts
var defaultProjectsDir = () => join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "projects");
/** Whether `file` may be read as the session's transcript (D2): absolute, named `<sid>.jsonl`, and really a regular file of that name. */
async function isTranscript(file, sid) {
	const name = `${sid}.jsonl`;
	if (!isAbsolute(file) || basename(file) !== name) return false;
	try {
		const real = await realpath(file);
		return basename(real) === name && (await stat(real)).isFile();
	} catch {
		return false;
	}
}
/** The session's transcript: the reported path while it passes the check, else `<projectsDir>/<any>/<sid>.jsonl`. No root: no search. */
async function locateTranscript(sid, reported, projectsDir) {
	if (reported && await isTranscript(reported, sid)) return reported;
	if (!projectsDir) return void 0;
	for (const d of await readdir(projectsDir).catch(() => [])) {
		const file = join(projectsDir, d, `${sid}.jsonl`);
		if (await isTranscript(file, sid)) return file;
	}
}
var USER = Buffer.from("\"type\":\"user\"");
var ASSISTANT = Buffer.from("\"type\":\"assistant\"");
var TOOL_RESULT = Buffer.from("\"type\":\"tool_result\"");
var MARKER$1 = /\[Image #(\d+)\]/g;
/** The complete lines of a file with their byte offsets; a last line with no newline is included (it may be half written). */
async function* lines(file) {
	let parts = [];
	let at = 0;
	for await (const chunk of createReadStream(file)) {
		let from = 0;
		for (let nl = chunk.indexOf(10); nl >= 0; nl = chunk.indexOf(10, from)) {
			parts.push(chunk.subarray(from, nl));
			const line = parts.length === 1 ? parts[0] : Buffer.concat(parts);
			yield {
				at,
				line
			};
			at += line.length + 1;
			parts = [];
			from = nl + 1;
		}
		if (from < chunk.length) parts.push(chunk.subarray(from));
	}
	if (parts.length) yield {
		at,
		line: Buffer.concat(parts)
	};
}
var parse$1 = (line) => {
	try {
		return JSON.parse(line.toString("utf8"));
	} catch {
		return;
	}
};
/** The images of one row's content, numbered by its `imagePasteIds` when there is one per image (D3). */
function imagesOf(content, ids, at, len) {
	const blocks = content.flatMap((b, i) => b?.type === "image" && b.source?.type === "base64" && typeof b.source.data === "string" ? [i] : []);
	const numbered = Array.isArray(ids) && ids.length === blocks.length && ids.every((x) => Number.isInteger(x));
	return blocks.map((block, i) => ({
		at,
		len,
		block,
		...numbered ? { mark: ids[i] } : {}
	}));
}
/** Without paste ids the distinct markers of the text number the images, only when there are as many of them; else no image gets a number. */
function number(row) {
	if (!row.images.length || row.images.every((i) => i.mark !== void 0)) return;
	const marks = [...new Set([...row.text.matchAll(MARKER$1)].map((m) => Number(m[1])))];
	row.images = row.images.map(({ mark: _, ...i }, k) => marks.length === row.images.length ? {
		...i,
		mark: marks[k]
	} : i);
}
/** Every main-conversation prompt of the transcript, in file order. `log` gets one line, without the path, when it cannot be read. */
async function readPrompts(file, log = () => {}) {
	const found = [];
	let cur;
	const settle = () => {
		if (cur) cur.row.settled = true;
		cur = void 0;
	};
	try {
		for await (const { at, line } of lines(file)) {
			if (!line.includes(USER)) {
				if (cur && line.includes(ASSISTANT)) {
					const r = parse$1(line);
					if (r?.type === "assistant" && !r.isSidechain) settle();
				}
				continue;
			}
			if (line.includes(TOOL_RESULT)) continue;
			const r = parse$1(line);
			if (r?.type !== "user" || r.isSidechain) continue;
			const c = r.message?.content;
			const blocks = Array.isArray(c) ? c : [];
			if (r.isMeta) {
				if (cur && r.promptId !== void 0 && r.promptId === cur.promptId && !r.sourceToolUseID) cur.row.images.push(...imagesOf(blocks, r.imagePasteIds, at, line.length));
				continue;
			}
			const texts = typeof c === "string" ? [c] : blocks.flatMap((b) => b?.type === "text" && typeof b.text === "string" ? [b.text] : []);
			const text = clean(texts.join("\n"));
			settle();
			if (!text) continue;
			const alt = texts.length > 1 ? clean(texts.join("")) : text;
			cur = {
				row: {
					text,
					...alt !== text ? { alt } : {},
					images: imagesOf(blocks, r.imagePasteIds, at, line.length),
					settled: false
				},
				promptId: r.promptId
			};
			found.push(cur);
		}
	} catch (e) {
		log(`transcript read failed: ${e.code ?? "error"}`);
		return [];
	}
	for (const f of found) number(f.row);
	return found.map((f) => f.row);
}
/** The bytes of a found image; undefined when the file no longer holds it there. */
async function readImage(file, ref) {
	const fh = await open(file, "r").catch(() => void 0);
	if (!fh) return void 0;
	try {
		const buf = Buffer.alloc(ref.len);
		const { bytesRead } = await fh.read(buf, 0, ref.len, ref.at);
		const data = bytesRead === ref.len ? parse$1(buf)?.message?.content?.[ref.block]?.source?.data : void 0;
		return typeof data === "string" ? Buffer.from(data, "base64") : void 0;
	} finally {
		await fh.close();
	}
}
/** The stored index line of a text: the cheap first filter of the match (D4). */
var indexLine = (text) => oneLine$1(text, 400);
/**
* Which row is which turn's (D4): equal cleaned text, paired from the end (compaction drops old turns, and a rewound attempt comes
* before the one that replaced it). `turns` are in order and hold every turn of the texts in question. A text with fewer rows than
* turns is left unpaired: the newest row is probably not written yet, and pairing from the end would give its turn an older image.
*/
function matchRows(turns, rows) {
	const byText = /* @__PURE__ */ new Map();
	for (const t of turns) if (t.prompt) byText.set(t.prompt, [...byText.get(t.prompt) ?? [], t.n]);
	const out = /* @__PURE__ */ new Map();
	for (const [text, ns] of byText) {
		const same = rows.filter((r) => r.text === text || r.alt === text);
		if (same.length < ns.length) continue;
		ns.forEach((n, i) => out.set(n, same[same.length - ns.length + i]));
	}
	return out;
}
// src/daemon/agents.ts
/** Agent ids the daemon accepts (D5): a teammate's address (`name@session-…`) has an `@`. */
var AGENT_ID = /^[A-Za-z0-9][A-Za-z0-9._@-]{0,127}$/;
var isAgentId = (id) => typeof id === "string" && AGENT_ID.test(id);
/** `GET agents` serves at most this many, the newest by start (D10). */
var AGENTS_LIST_MAX = 1e3;
var PUSHED_STATUSES = [
	"running",
	"waiting",
	"idle",
	"completed",
	"failed",
	"stopped"
];
/** a status the engine may still change: served as `unknown` while the session's mod is not pushing (D5) */
var ACTIVE = [
	"running",
	"waiting",
	"idle"
];
var KINDS$1 = [
	"subagent",
	"teammate",
	"workflow"
];
var STR = [
	"call",
	"parent",
	"type",
	"description",
	"name",
	"model"
];
var NUM$1 = ["startedAt", "durationMs"];
/** Check an `info` push: the fields it may carry, by type. A string is the error. */
function parseInfo(raw) {
	if (raw === void 0) return {};
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return "bad info";
	const r = raw;
	const out = {};
	for (const k of STR) {
		if (r[k] === void 0) continue;
		if (typeof r[k] !== "string" || r[k].length > 2e3) return `bad info.${k}`;
		out[k] = r[k];
	}
	for (const k of NUM$1) {
		if (r[k] === void 0) continue;
		if (typeof r[k] !== "number" || !Number.isFinite(r[k])) return `bad info.${k}`;
		out[k] = r[k];
	}
	for (const k of ["endedAt", "runStartedAt"]) {
		if (r[k] === void 0) continue;
		if (r[k] !== null && (typeof r[k] !== "number" || !Number.isFinite(r[k]))) return `bad info.${k}`;
		out[k] = r[k];
	}
	if (r.background !== void 0) {
		if (typeof r.background !== "boolean") return "bad info.background";
		out.background = r.background;
	}
	if (r.statusOnly !== void 0) {
		if (r.statusOnly !== true) return "bad info.statusOnly";
		out.statusOnly = true;
	}
	if (r.kind !== void 0) {
		if (!KINDS$1.includes(r.kind)) return "bad info.kind";
		out.kind = r.kind;
	}
	if (r.status !== void 0) {
		if (!PUSHED_STATUSES.includes(r.status)) return "bad info.status";
		out.status = r.status;
	}
	return out;
}
/** The fields of a new agent that no push named: an agent the daemon first hears of through a full push without `info`. */
var defaults = (now) => ({
	type: "agent",
	description: "",
	background: false,
	kind: "subagent",
	status: "running",
	startedAt: now
});
/** Merge a checked push into the stored fields (`null` clears `endedAt` and `runStartedAt`). Returns whether anything changed. */
function mergeInfo(info, push) {
	let changed = false;
	const set = (k, v) => {
		const cur = info;
		if (v === null || v === void 0) {
			if (k in cur) {
				delete cur[k];
				changed = true;
			}
			return;
		}
		if (cur[k] !== v) {
			cur[k] = v;
			changed = true;
		}
	};
	for (const k of Object.keys(push)) set(k, push[k]);
	return changed;
}
var bad = (status, error) => ({ result: {
	status,
	error
} });
/**
* Apply one agent push to the session's table. Mutates the table only for a push that is accepted.
* - An unknown agent is created by a full push (`from: 0`), also with no messages (`info` alone); a delta for it is `409 resync`.
* - The runs follow `applyIngest` (own seq, idempotent, sealing). `info` is merged on top; a change of `info` alone bumps the agent's
*   seq, so its `rev` moves whenever the summary does.
* - A push with messages for a status-only agent is refused (`400`): no runs are recorded for it (D3).
*/
function applyAgentPush(table, body, now, sessionsRoot) {
	if (!isAgentId(body.agent)) return bad(400, "bad agent id");
	if (!Array.isArray(body.messages) || !Number.isInteger(body.from) || body.from < 0 || !Number.isInteger(body.base) || body.base < 0) return bad(400, "bad agent push");
	const info = parseInfo(body.info);
	if (typeof info === "string") return bad(400, info);
	let rec = table.get(body.agent);
	const created = !rec;
	if (!rec) {
		if (body.from !== 0) return { result: {
			status: 409,
			resync: true
		} };
		rec = {
			id: body.agent,
			state: newState(body.agent),
			info: defaults(now),
			fresh: true
		};
	}
	if ((rec.info.statusOnly === true || info.statusOnly === true) && body.messages.length) return bad(400, "status-only agent: no runs are recorded");
	const { state } = rec;
	const before = state.seq;
	const r = applyIngest(state, {
		session: body.agent,
		base: body.base,
		from: body.from,
		messages: body.messages,
		...body.ended === true ? { ended: true } : {}
	}, sessionsRoot, lookupOf(table), true);
	if (r.result.status !== 200) return r.result.status === 409 ? { result: r.result } : bad(400, "bad agent push");
	const infoChanged = mergeInfo(rec.info, info);
	if ((created || infoChanged) && state.seq === before) state.seq += 1;
	if (created || infoChanged) r.writes.dirty = true;
	if (created) table.set(rec.id, rec);
	return {
		result: {
			status: 200,
			seq: state.seq
		},
		...r.writes.dirty ? { writes: r.writes } : {},
		rec,
		...created ? { created: true } : {},
		...r.result.changed.touched ? { touched: true } : {}
	};
}
/** Which main turn an agent belongs to: the turn whose Agent call linked it, or the root of its `parent` chain (D5); a workflow agent by its `call`. */
function turnResolver(records, table) {
	const byAgent = /* @__PURE__ */ new Map();
	const byCall = /* @__PURE__ */ new Map();
	for (const r of records) {
		for (const a of r.agents ?? []) if (!byAgent.has(a)) byAgent.set(a, r.n);
		for (const c of r.agentCalls ?? []) if (!byCall.has(c)) byCall.set(c, r.n);
	}
	return (rec) => {
		let root = rec;
		for (let i = 0; i < 16; i++) {
			const p = root.info.parent ? table.get(root.info.parent) : void 0;
			if (!p || p === rec) break;
			root = p;
		}
		return byAgent.get(root.id) ?? (root.info.call ? byCall.get(root.info.call) : void 0);
	};
}
/** The served status: a stored running, waiting or idle agent is `unknown` while the session's mod has not pushed since this daemon started. */
var servedStatus = (info, live) => !live && ACTIVE.includes(info.status) ? "unknown" : info.status;
/** The summary of an agent as served and sent on `agent` events. */
function summarize$1(rec, live, turnOf) {
	const { info, state } = rec;
	const runs = state.records.length;
	const last = state.records.at(-1);
	const status = servedStatus(info, live);
	const ended = info.status === "completed" || info.status === "failed" || info.status === "stopped";
	const turn = turnOf(rec);
	const duration = ended && info.endedAt !== void 0 ? Math.max(0, info.endedAt - info.startedAt) : info.durationMs;
	const edits = state.records.reduce((n, r) => n + r.editPaths.length, 0);
	return {
		id: rec.id,
		call: info.call ?? "",
		...info.parent ? { parent: info.parent } : {},
		...turn !== void 0 ? { turn } : {},
		type: info.type,
		description: info.description,
		...info.name ? { name: info.name } : {},
		...info.model ? { model: info.model } : {},
		background: info.background,
		kind: info.kind,
		...info.statusOnly ? { statusOnly: true } : {},
		status,
		startedAt: info.startedAt,
		...info.endedAt !== void 0 ? { endedAt: info.endedAt } : {},
		...info.runStartedAt !== void 0 ? { runStartedAt: info.runStartedAt } : {},
		...duration !== void 0 ? { durationMs: duration } : {},
		runs,
		rev: state.seq,
		sealed: ended && (runs === 0 || !!last?.sealed),
		...last && !last.sealed ? { live: {
			k: last.n,
			rev: last.rev
		} } : {},
		...edits ? { edits } : {}
	};
}
/** All summaries, ordered by start (then id). */
function summaries(table, records, live) {
	const turnOf = turnResolver(records, table);
	return [...table.values()].map((r) => summarize$1(r, live, turnOf)).sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1));
}
/** `index.agents`: the agents of the session and how many work now (running, or waiting on their own work). */
function countAgents(table, live) {
	let running = 0;
	for (const r of table.values()) {
		const s = servedStatus(r.info, live);
		if (s === "running" || s === "waiting") running++;
	}
	return {
		total: table.size,
		running
	};
}
/** `GET a/<id>`: the summary and one index line per run. */
function agentIndex(rec, live, turnOf) {
	return {
		...summarize$1(rec, live, turnOf),
		runList: rec.state.records.map(publicTurn)
	};
}
/** What a main push's notice recognition (D12) needs. */
var lookupOf = (table) => (id) => {
	const r = table.get(id);
	return r && {
		...r.info.name ? { name: r.info.name } : {},
		description: r.info.description
	};
};
// src/daemon/store.ts
var defaultSessionsRoot = () => join(homedir(), ".claude", "markdown-preview", "sessions");
var gz = promisify(gzip$1);
var gunz = promisify(gunzip);
var EMPTY_SHA = "da39a3ee5e6b4b0d3255bfef95601890afd80709";
var ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
var HASH$1 = /^[0-9a-f]{40}$/;
var isSessionId = (id) => typeof id === "string" && ID.test(id);
var tmpCounter = 0;
async function writeAtomic(path, data) {
	const tmp = `${path}.${process.pid}.${tmpCounter++}.tmp`;
	await writeFile(tmp, data);
	await rename(tmp, path);
}
var exists = (p) => access(p).then(() => true, () => false);
async function writeIfAbsent(path, data) {
	if (!await exists(path)) await writeAtomic(path, data);
}
var readJson = async (path) => {
	try {
		return JSON.parse(await readFile(path, "utf8"));
	} catch {
		return;
	}
};
var SessionStore = class {
	root;
	lruMax;
	sessions = /* @__PURE__ */ new Map();
	cache = /* @__PURE__ */ new Map();
	textCache = /* @__PURE__ */ new Map();
	/** sessions whose mod pushed (main or agent) since this store was made: an agent stored as running is `unknown` until then */
	pushed = /* @__PURE__ */ new Set();
	constructor(opts = {}) {
		this.root = opts.root ?? defaultSessionsRoot();
		this.lruMax = opts.lru ?? 50;
	}
	dir(id) {
		return join(this.root, id);
	}
	/** Ids of the sessions on disk. */
	async list() {
		return (await readdir(this.root).catch(() => [])).filter((n) => ID.test(n));
	}
	/** Whether the session exists in memory or on disk. */
	async has(id) {
		if (!isSessionId(id)) return false;
		return this.sessions.has(id) || exists(join(this.dir(id), "state.json"));
	}
	/** The session's last status report as stored (the raw JSON: the caller validates it); undefined when there is none. */
	async readStatus(id) {
		if (!isSessionId(id)) return void 0;
		return readJson(join(this.dir(id), "status.json"));
	}
	/** Store the session's status report, replacing the previous one (atomic, mode 0600). */
	async writeStatus(id, report) {
		if (!isSessionId(id)) return;
		const dir = this.dir(id);
		await mkdir(dir, { recursive: true });
		const path = join(dir, "status.json");
		const tmp = `${path}.${process.pid}.${tmpCounter++}.tmp`;
		await writeFile(tmp, JSON.stringify(report), { mode: 384 });
		await rename(tmp, path);
	}
	/** Has the session's mod pushed since this daemon started? */
	isLive(id) {
		return this.pushed.has(id);
	}
	/** Apply a push (serialized per session) and persist it. */
	async ingest(body) {
		if (!isSessionId(body?.session)) return {
			status: 400,
			error: "bad session id"
		};
		this.pushed.add(body.session);
		const l = await this.load(body.session);
		const run = l.queue.then(async () => {
			const table = await this.table(l);
			const files = JSON.stringify(this.filesOf(l, table));
			const reported = typeof body.transcript === "string" && body.transcript !== l.state.transcript && await isTranscript(body.transcript, body.session);
			const { result, writes } = applyIngest(l.state, body, this.root, lookupOf(table));
			if (reported && result.status === 200) {
				l.state.transcript = body.transcript;
				writes.dirty = true;
			}
			if (result.status === 200 && !result.changed.index && JSON.stringify(this.filesOf(l, table)) !== files) result.changed.index = true;
			if (writes.dirty) await this.persist(l, writes, table);
			return result;
		});
		l.queue = run.catch(() => {});
		return run;
	}
	/**
	* Apply an agent push (serialized with the session's other writes) and persist it. The session's own seq never moves (D4). A session the
	* daemon has never been pushed is `404 unknown session`: the main push creates it first.
	*/
	async ingestAgent(body) {
		if (!isSessionId(body?.session)) return { result: {
			status: 400,
			error: "bad session id"
		} };
		if (!isAgentId(body.agent)) return { result: {
			status: 400,
			error: "bad agent id"
		} };
		if (!await this.knows(body.session)) return { result: {
			status: 404,
			error: "unknown session"
		} };
		this.pushed.add(body.session);
		const l = await this.load(body.session);
		const run = l.queue.then(async () => {
			const table = await this.table(l);
			const before = table.get(body.agent);
			const turnOf0 = turnResolver(l.state.records, table);
			const sumBefore = before && JSON.stringify(summarize$1(before, true, turnOf0));
			const counts = JSON.stringify(countAgents(table, true));
			const files = JSON.stringify(this.filesOf(l, table));
			const o = applyAgentPush(table, body, Date.now(), this.root);
			if (!o.rec || o.result.status !== 200) return { result: o.result };
			if (o.writes) await this.persistAgent(l, o.rec, o.writes);
			const summary = summarize$1(o.rec, true, turnResolver(l.state.records, table));
			const out = {
				result: o.result,
				summary
			};
			if (JSON.stringify(summary) !== sumBefore) out.summaryChanged = true;
			if (JSON.stringify(countAgents(table, true)) !== counts) out.countsChanged = true;
			if (JSON.stringify(this.filesOf(l, table)) !== files) {
				out.filesChanged = true;
				await writeAtomic(join(this.dir(l.state.id), "index.json"), JSON.stringify(buildIndex$1(l.state, this.agentEdits(l, table))));
			}
			if (o.touched) out.touched = true;
			return out;
		});
		l.queue = run.catch(() => {});
		return run;
	}
	/**
	* Put images found in the transcript on their turns (terminal-prompt-images D5), queued with the session's writes: one seq bump, a new
	* rev for each changed turn (a sealed turn is immutable per rev), persisted. A turn whose prompt changed or that has images is skipped.
	*/
	async setImages(id, updates) {
		const l = await this.get(id);
		if (!l) return void 0;
		const run = l.queue.then(async () => {
			const table = await this.table(l);
			const s = l.state;
			const todo = [];
			for (const u of updates) {
				const rec = s.records[u.n - 1];
				if (!rec || rec.images || !u.list.length) continue;
				const turn = rec.sealed ? await this.sealedTurn(id, u.n, rec.rev) : s.live;
				if (turn && turn.n === u.n && promptKey(turn.prompt) === u.key) todo.push({
					rec,
					turn,
					u
				});
			}
			if (!todo.length) return void 0;
			s.pushSeq ??= s.seq;
			s.seq++;
			const writes = {
				dirty: true,
				blobs: /* @__PURE__ */ new Map(),
				snaps: /* @__PURE__ */ new Map(),
				sealed: []
			};
			for (const { rec, turn, u } of todo) {
				const next = withImages({
					...turn,
					rev: s.seq
				}, u.list);
				rec.rev = s.seq;
				rec.images = {
					key: u.key,
					list: u.list
				};
				rec.attachments = next.attachments.length;
				rec.prompt = oneLine$1(next.prompt || attachmentLabel(next.attachments), 400);
				if (rec.sealed) writes.sealed.push({
					turn: next,
					text: analyzeTurn(next).text
				});
				else s.live = next;
			}
			await this.persist(l, writes, table);
			return {
				seq: s.seq,
				turns: todo.map((t) => t.u.n)
			};
		});
		l.queue = run.catch(() => {});
		return run;
	}
	async records(id) {
		const l = await this.get(id);
		return l ? l.state.records.map((r) => ({
			n: r.n,
			rev: r.rev,
			sealed: r.sealed,
			line: r.prompt,
			images: !!r.images
		})) : [];
	}
	async transcriptOf(id) {
		return (await this.get(id))?.state.transcript;
	}
	async index(id) {
		const l = await this.get(id);
		return l && buildIndex$1(l.state, this.agentEdits(l, await this.table(l)));
	}
	/** The pushed options and workspace alone: cheap enough for every key of the composer's nvim. */
	async config(id) {
		const l = await this.get(id);
		return l && {
			options: l.state.options,
			workspace: l.state.meta?.workspace
		};
	}
	/** The agents of a session by start, all of them; each status as served (`unknown` until the session's mod pushed). */
	async agents(id) {
		const l = await this.get(id);
		return l ? summaries(await this.table(l), l.state.records, this.pushed.has(id)) : [];
	}
	/** The list `GET agents` serves: the newest `AGENTS_LIST_MAX` by start. */
	async agentList(id) {
		const l = await this.get(id);
		if (!l) return void 0;
		const all = summaries(await this.table(l), l.state.records, this.pushed.has(id));
		return all.length > 1e3 ? {
			agents: all.slice(-AGENTS_LIST_MAX),
			truncated: true
		} : { agents: all };
	}
	async agentCounts(id) {
		const l = await this.get(id);
		return l ? countAgents(await this.table(l), this.pushed.has(id)) : {
			total: 0,
			running: 0
		};
	}
	async agentSummary(id, agent) {
		const x = await this.agentIndex(id, agent);
		if (!x) return void 0;
		const { runList: _runs, ...summary } = x;
		return summary;
	}
	/** `a/<id>`: the summary and one index line per run; undefined for an agent the session does not have. */
	async agentIndex(id, agent) {
		if (!isAgentId(agent)) return void 0;
		const l = await this.get(id);
		if (!l) return void 0;
		const table = await this.table(l);
		const rec = table.get(agent);
		return rec && agentIndex(rec, this.pushed.has(id), turnResolver(l.state.records, table));
	}
	/** A run of an agent: the live one from memory, a sealed one from the LRU or disk. With `rev`, that revision if it is on disk. */
	async agentRun(id, agent, k, rev) {
		if (!isAgentId(agent)) return void 0;
		const l = await this.get(id);
		const rec = l && (await this.table(l)).get(agent);
		const r = rec?.state.records[k - 1];
		if (!rec || !r) return void 0;
		if (rev === void 0 || rev === r.rev) return r.sealed ? this.sealedRun(id, agent, k, r.rev) : rec.state.live;
		return this.sealedRun(id, agent, k, rev);
	}
	/** The search text of a sealed run (written beside it; nothing searches it yet). */
	async agentRunText(id, agent, k, rev) {
		if (!isSessionId(id) || !isAgentId(agent)) return void 0;
		return readJson(join(this.dir(id), "agents", agent, "t", `${k}.${rev}.text.json`));
	}
	/** The runs of an agent as `Turn`s (live ones too), for the per-agent change routes. */
	async agentRuns(id, agent) {
		const idx = await this.agentIndex(id, agent);
		const out = [];
		for (const r of idx?.runList ?? []) {
			const t = await this.agentRun(id, agent, r.n);
			if (t) out.push(t);
		}
		return out;
	}
	/** A turn: the live one from memory, a sealed one from the LRU or disk. With `rev`, that revision if it is on disk. */
	async turn(id, n, rev) {
		const l = await this.get(id);
		const rec = l?.state.records[n - 1];
		if (!l || !rec) return void 0;
		if (rev === void 0 || rev === rec.rev) {
			if (!rec.sealed) return l.state.live;
			return this.sealedTurn(id, n, rec.rev);
		}
		return this.sealedTurn(id, n, rev);
	}
	/** A sealed turn for a walk over many (composer-sources D3): from the LRU when there, never added to it. */
	async peekTurn(id, n, rev) {
		if (!isSessionId(id)) return void 0;
		return this.cache.get(`${id}/${n}.${rev}`) ?? readJson(join(this.dir(id), "t", `${n}.${rev}.json`));
	}
	/** Per-kind plain text of a turn (live: computed now; sealed: cached next to its file). */
	async turnText(id, n, rev) {
		const l = await this.get(id);
		const rec = l?.state.records[n - 1];
		if (!l || !rec) return void 0;
		if (!rec.sealed && (rev === void 0 || rev === rec.rev)) return l.state.live && analyzeTurn(l.state.live).text;
		const r = rev ?? rec.rev;
		const key = `${id}/${n}.${r}`;
		const hit = this.textCache.get(key);
		if (hit) return hit;
		const text = await readJson(join(this.dir(id), "t", `${n}.${r}.text.json`));
		if (text) this.remember(this.textCache, key, text);
		return text;
	}
	/** A tool input/output blob of the session. */
	async blob(id, hash) {
		if (!isSessionId(id) || !HASH$1.test(hash)) return void 0;
		return readFile(join(this.dir(id), "blobs", hash)).catch(() => void 0);
	}
	/** A file snapshot a change names (D4): its text; undefined when it was never stored. The empty file needs none. */
	async snap(id, hash) {
		if (!isSessionId(id) || !HASH$1.test(hash)) return void 0;
		if (hash === EMPTY_SHA) return "";
		try {
			return (await gunz(await readFile(join(this.dir(id), "snap", `${hash}.gz`)))).toString("utf8");
		} catch {
			return;
		}
	}
	async files(id) {
		return (await this.index(id))?.files ?? [];
	}
	/** Content of a Markdown file Claude edited in the session; undefined for anything else. */
	async readEditedMarkdown(id, path) {
		return readEditedMarkdown(await this.files(id), path);
	}
	async get(id) {
		return await this.has(id) ? this.load(id) : void 0;
	}
	load(id) {
		let p = this.sessions.get(id);
		if (!p) {
			p = this.read(id);
			this.sessions.set(id, p);
			p.catch(() => this.sessions.delete(id));
		}
		return p;
	}
	async read(id) {
		const dir = this.dir(id);
		const saved = await readJson(join(dir, "state.json"));
		if (!saved) return {
			state: newState(id),
			fresh: true,
			blobs: /* @__PURE__ */ new Set(),
			snaps: /* @__PURE__ */ new Set(),
			queue: Promise.resolve()
		};
		return {
			state: {
				...saved,
				tail: await readJson(join(dir, "live.msgs.json")) ?? [],
				live: await readJson(join(dir, "live.json"))
			},
			fresh: false,
			blobs: /* @__PURE__ */ new Set(),
			snaps: /* @__PURE__ */ new Set(),
			queue: Promise.resolve()
		};
	}
	async persist(l, w, table) {
		const { state } = l;
		const dir = this.dir(state.id);
		if (l.fresh) {
			await rm(join(dir, "t"), {
				recursive: true,
				force: true
			});
			l.fresh = false;
		}
		await this.writeShared(l, dir, w);
		await mkdir(join(dir, "t"), { recursive: true });
		for (const { turn, text } of w.sealed) {
			const base = join(dir, "t", `${turn.n}.${turn.rev}`);
			await writeIfAbsent(`${base}.text.json`, JSON.stringify(text));
			await writeIfAbsent(`${base}.json`, JSON.stringify(turn));
			this.remember(this.cache, `${state.id}/${turn.n}.${turn.rev}`, turn);
			this.remember(this.textCache, `${state.id}/${turn.n}.${turn.rev}`, text);
		}
		if (state.live) await writeAtomic(join(dir, "live.json"), JSON.stringify(state.live));
		else await rm(join(dir, "live.json"), { force: true });
		await writeAtomic(join(dir, "live.msgs.json"), JSON.stringify(state.tail));
		const { tail: _t, live: _l, ...saved } = state;
		await writeAtomic(join(dir, "state.json"), JSON.stringify(saved));
		await writeAtomic(join(dir, "index.json"), JSON.stringify(buildIndex$1(state, this.agentEdits(l, table))));
	}
	/** Is the session known: pushed to this daemon and persisted, or on disk? (A session only loaded, never pushed, is not.) */
	async knows(id) {
		if (!isSessionId(id)) return false;
		const p = this.sessions.get(id);
		if (p) {
			const l = await p.catch(() => void 0);
			return !!l && !l.fresh;
		}
		return exists(join(this.dir(id), "state.json"));
	}
	table(l) {
		return l.agents ??= this.readAgents(l.state.id);
	}
	async readAgents(sid) {
		const table = /* @__PURE__ */ new Map();
		const root = join(this.dir(sid), "agents");
		const ids = (await readdir(root).catch(() => [])).filter(isAgentId);
		const load = async (agent) => {
			const dir = join(root, agent);
			const saved = await readJson(join(dir, "state.json"));
			if (!saved?.state || !saved.info) return;
			const state = {
				...saved.state,
				tail: await readJson(join(dir, "live.msgs.json")) ?? [],
				live: await readJson(join(dir, "live.json"))
			};
			table.set(agent, {
				id: agent,
				state,
				info: saved.info,
				fresh: false
			});
		};
		for (let i = 0; i < ids.length; i += 16) await Promise.all(ids.slice(i, i + 16).map(load));
		return table;
	}
	/** The edits of every agent's runs, each attributed to the agent's main turn (the newest turn while its link is not known yet). */
	agentEdits(l, table) {
		if (!table.size || !l.state.records.length) return [];
		const turnOf = turnResolver(l.state.records, table);
		const out = [];
		const recs = [...table.values()].sort((a, b) => a.info.startedAt - b.info.startedAt || (a.id < b.id ? -1 : 1));
		for (const r of recs) {
			const editPaths = r.state.records.flatMap((x) => x.editPaths);
			if (editPaths.length) out.push({
				agent: r.id,
				turn: turnOf(r) ?? l.state.records.length,
				editPaths
			});
		}
		return out;
	}
	filesOf(l, table) {
		return buildIndex$1(l.state, this.agentEdits(l, table)).files;
	}
	async writeShared(l, dir, w) {
		await mkdir(join(dir, "blobs"), { recursive: true });
		for (const [hash, text] of w.blobs) {
			if (l.blobs.has(hash)) continue;
			await writeIfAbsent(join(dir, "blobs", hash), text);
			l.blobs.add(hash);
		}
		if (w.snaps.size) await mkdir(join(dir, "snap"), { recursive: true });
		for (const [hash, text] of w.snaps) {
			if (l.snaps.has(hash)) continue;
			const file = join(dir, "snap", `${hash}.gz`);
			if (!await exists(file)) await writeAtomic(file, await gz(text));
			l.snaps.add(hash);
		}
	}
	async persistAgent(l, rec, w) {
		const { state } = rec;
		const sid = l.state.id;
		const dir = this.dir(sid);
		const adir = join(dir, "agents", rec.id);
		if (rec.fresh) {
			await rm(join(adir, "t"), {
				recursive: true,
				force: true
			});
			rec.fresh = false;
		}
		await this.writeShared(l, dir, w);
		await mkdir(join(adir, "t"), { recursive: true });
		for (const { turn, text } of w.sealed) {
			const base = join(adir, "t", `${turn.n}.${turn.rev}`);
			await writeIfAbsent(`${base}.text.json`, JSON.stringify(text));
			await writeIfAbsent(`${base}.json`, JSON.stringify(turn));
			this.remember(this.cache, `${sid}/a/${rec.id}/${turn.n}.${turn.rev}`, turn);
		}
		if (state.live) await writeAtomic(join(adir, "live.json"), JSON.stringify(state.live));
		else await rm(join(adir, "live.json"), { force: true });
		await writeAtomic(join(adir, "live.msgs.json"), JSON.stringify(state.tail));
		const { tail: _t, live: _l, ...saved } = state;
		await writeAtomic(join(adir, "state.json"), JSON.stringify({
			v: 1,
			state: saved,
			info: rec.info
		}));
	}
	async sealedRun(id, agent, k, rev) {
		const key = `${id}/a/${agent}/${k}.${rev}`;
		const hit = this.cache.get(key);
		if (hit) return hit;
		const turn = await readJson(join(this.dir(id), "agents", agent, "t", `${k}.${rev}.json`));
		if (turn) this.remember(this.cache, key, turn);
		return turn;
	}
	async sealedTurn(id, n, rev) {
		const key = `${id}/${n}.${rev}`;
		const hit = this.cache.get(key);
		if (hit) return hit;
		const turn = await readJson(join(this.dir(id), "t", `${n}.${rev}.json`));
		if (turn) this.remember(this.cache, key, turn);
		return turn;
	}
	remember(m, key, v) {
		m.delete(key);
		m.set(key, v);
		while (m.size > this.lruMax) m.delete(m.keys().next().value);
	}
};
// src/daemon/open.ts
function inHerdr() {
	return !!(process.env.HC_TERMINAL_SOCKET || process.env.HERDR_APP_HOME) && spawnSync("herdr-app", ["--version"], { stdio: "ignore" }).error === void 0;
}
function openUrl(url, { browser = false, down = false } = {}) {
	if (!browser && inHerdr()) {
		const args = JSON.stringify({
			direction: down ? "down" : "right",
			mod: "@web",
			props: { url },
			focus: false
		});
		const r = spawnSync("herdr-app", [
			"do",
			"pane.split",
			args
		], { encoding: "utf8" });
		if (r.status === 0 && !/error|no mod/i.test(r.stdout + r.stderr)) {
			let pane;
			try {
				pane = JSON.parse(r.stdout).pane;
			} catch {}
			return {
				how: "herdr",
				pane
			};
		}
	}
	const [cmd, ...args] = process.platform === "darwin" ? ["open", url] : process.platform === "win32" ? [
		"cmd",
		"/C",
		"start",
		"",
		url
	] : ["xdg-open", url];
	spawn(cmd, args, {
		stdio: "ignore",
		detached: true
	}).unref();
	return { how: "browser" };
}
// src/shared/prompt-protocol.ts
/** SPEC 8.2: a different major is refused at hello; minors are additive. */
var PROTOCOL = {
	major: 1,
	minor: 0
};
/** SPEC 5.1: `session:` keys take no scope; an empty scope is no scope. */
function agentKey(host, id, scope) {
	return `${host}:${id}${scope && host !== "session" ? `@${scope}` : ""}`;
}
/** Undefined for a malformed key (SPEC 5.1; the bridge answers `bad_request` for those). */
function parseAgentKey(key) {
	const m = /^([a-z][a-z0-9-]{0,31}):(.+)$/s.exec(key);
	if (!m) return void 0;
	const host = m[1];
	const rest = m[2];
	if (host === "session") return {
		host,
		id: rest
	};
	const at = rest.indexOf("@");
	const id = at < 0 ? rest : rest.slice(0, at);
	if (!id) return void 0;
	return at < 0 || at === rest.length - 1 ? {
		host,
		id
	} : {
		host,
		id,
		scope: rest.slice(at + 1)
	};
}
/** The alias the viewer addresses a session by (SPEC 5.3). */
var sessionKey = (id) => agentKey("session", id);
/** Client-to-daemon op names the viewer and the mod send (SPEC 8.5). */
var REQ = {
	hello: "hello",
	subscribe: "subscribe",
	draftGet: "draft.get",
	draftPut: "draft.put",
	historyList: "history.list",
	agentSubmit: "agent.submit",
	agentSteer: "agent.steer",
	pluginRegister: "plugin.register"
};
/** SPEC 8.2: the version check a client applies to the bridge's `hello` result or `version` error. */
var versionOk = (v) => typeof v === "object" && v !== null && v.major === PROTOCOL.major;
// src/daemon/bridge-discovery.ts
var BRIDGE_FILE = "bridge.json";
var LIVE_CHECK_MS = 1e3;
/** SPEC 4.1: the first match wins. */
function stateDir(o = {}) {
	const env = o.env ?? process.env;
	const platform = o.platform ?? process.platform;
	const home = o.home ?? os.homedir();
	if (env.AGENTS_BRIDGE_DIR) return env.AGENTS_BRIDGE_DIR;
	if (platform === "darwin") return path.posix.join(home, "Library", "Application Support", "agents-bridge");
	if (platform === "win32") return path.win32.join(env.LOCALAPPDATA || path.win32.join(home, "AppData", "Local"), "agents-bridge");
	return path.posix.join(env.XDG_STATE_HOME || path.posix.join(home, ".local", "state"), "agents-bridge");
}
var bridgeFilePath = (o) => path.join(stateDir(o), BRIDGE_FILE);
/** SPEC 4.3. Undefined when the file is missing, unreadable or not a bridge.json (a half-written one is never seen: the bridge renames it into place). */
function readBridgeFile(o) {
	try {
		const j = JSON.parse(fs.readFileSync(bridgeFilePath(o), "utf8"));
		if (!j || typeof j !== "object" || !Number.isInteger(j.port) || j.port <= 0 || typeof j.token !== "string" || !j.token) return void 0;
		return j;
	} catch {
		return;
	}
}
/** One JSON-lines `hello` (role ui) against the bridge named by `f`, answered within `timeoutMs`. */
function checkLive(f, timeoutMs = LIVE_CHECK_MS) {
	return new Promise((resolve) => {
		const c = net$1.connect({
			host: "127.0.0.1",
			port: f.port
		});
		let buf = "";
		let done = false;
		const finish = (r) => {
			if (done) return;
			done = true;
			clearTimeout(timer);
			c.destroy();
			resolve(r);
		};
		const timer = setTimeout(() => finish({
			ok: false,
			reason: "down"
		}), timeoutMs);
		c.setEncoding("utf8");
		c.once("error", () => finish({
			ok: false,
			reason: "down"
		}));
		c.once("close", () => finish({
			ok: false,
			reason: "down"
		}));
		c.once("connect", () => {
			c.write(JSON.stringify({
				t: "req",
				id: 1,
				op: "hello",
				args: {
					version: PROTOCOL,
					role: "ui",
					name: "mdp-probe",
					token: f.token
				}
			}) + "\n");
		});
		c.on("data", (chunk) => {
			buf += chunk;
			const nl = buf.indexOf("\n");
			if (nl < 0) return;
			let m;
			try {
				m = JSON.parse(buf.slice(0, nl));
			} catch {
				return finish({
					ok: false,
					reason: "down"
				});
			}
			if (m.t !== "res") return finish({
				ok: false,
				reason: "down"
			});
			if (m.ok) return finish(versionOk(m.result?.version) ? { ok: true } : {
				ok: false,
				reason: "version",
				speaks: m.result?.version
			});
			const e = m.error;
			if (e?.code === "unauthorized") return finish({
				ok: false,
				reason: "unauthorized"
			});
			if (e?.code === "version") return finish({
				ok: false,
				reason: "version",
				speaks: e.data?.speaks
			});
			finish({
				ok: false,
				reason: "down"
			});
		});
	});
}
/** Read bridge.json and check it is live. */
async function findBridge(o = {}) {
	const file = readBridgeFile(o);
	if (!file) return { state: "missing" };
	const r = await checkLive(file, o.timeoutMs);
	if (r.ok) return {
		state: "live",
		file
	};
	if (r.reason === "version") return {
		state: "version",
		file,
		speaks: r.speaks
	};
	return {
		state: "stale",
		reason: r.reason
	};
}
/** Run `agents-bridge serve --detach` found on PATH. 'absent' when there is no such program. */
function startBridge(env, timeoutMs, log) {
	return new Promise((resolve) => {
		log(`running agents-bridge serve --detach (launcher pid=${execFile("agents-bridge", ["serve", "--detach"], {
			env,
			timeout: timeoutMs,
			windowsHide: true
		}, (err, _out, stderr) => {
			if (!err) return resolve("started");
			if (err.code === "ENOENT") return resolve("absent");
			resolve({ error: `agents-bridge serve --detach failed: ${String(stderr).trim().split("\n")[0] || err.message}` });
		}).pid ?? "?"}, parent pid=${process.pid})`);
	});
}
/**
* `mdp bridge --ensure` (design D2): the live bridge's {port, token, editor}; when there is none, start it from PATH
* and look again; {missing} when agents-bridge isn't installed, or speaks another protocol major.
*/
async function ensureBridge(o = {}) {
	const env = o.env ?? process.env;
	const log = o.log ?? (() => {});
	const find = () => findBridge({
		...o,
		env
	});
	const result = (f) => ({
		port: f.port,
		token: f.token,
		editor: f.editor ?? ""
	});
	let r = await find();
	if (r.state === "live") {
		log(`found live bridge port=${r.file.port}`);
		return result(r.file);
	}
	if (r.state === "version") {
		log("bridge speaks another protocol major: missing");
		return { missing: true };
	}
	log(`no live bridge (${r.state === "stale" ? `stale bridge.json: ${r.reason}` : "no bridge.json"}); starting one`);
	const started = await startBridge(env, o.startMs ?? 3e3, log);
	if (started === "absent") {
		log("agents-bridge not found on PATH: missing");
		return { missing: true };
	}
	if (started !== "started") {
		log(`error: ${started.error}`);
		return started;
	}
	const deadline = Date.now() + (o.startMs ?? 3e3);
	for (;;) {
		r = await find();
		if (r.state === "live") {
			log(`started bridge, live on port=${r.file.port}`);
			return result(r.file);
		}
		if (r.state === "version") {
			log("started bridge speaks another protocol major: missing");
			return { missing: true };
		}
		if (Date.now() >= deadline) {
			log("error: agents-bridge did not come up");
			return { error: "agents-bridge did not come up" };
		}
		await new Promise((res) => setTimeout(res, 100));
	}
}
var CMD_MAX = 120;
/** The parent process's command line (`ps -o command= -p <ppid>`), one line, truncated; undefined on Windows or on failure. */
function parentCommand(ppid = process.ppid, platform = process.platform) {
	if (platform === "win32") return void 0;
	try {
		const cmd = execFileSync("ps", [
			"-o",
			"command=",
			"-p",
			String(ppid)
		], {
			encoding: "utf8",
			timeout: 1e3,
			stdio: [
				"ignore",
				"pipe",
				"ignore"
			]
		}).replace(/\s+/g, " ").trim();
		return cmd ? cmd.length > CMD_MAX ? `${cmd.slice(0, CMD_MAX)}...` : cmd : void 0;
	} catch {
		return;
	}
}
/** The first log line of an ensure: who called (parent pid and command, and the caller's own `--by` name when given). */
function callerLine(by, ppid = process.ppid, cmd = parentCommand(ppid)) {
	return `caller: ppid=${ppid}${cmd ? ` cmd="${cmd}"` : ""}${by ? ` by="${by.replace(/[\r\n]+/g, " ").slice(0, 80)}"` : ""}`;
}
// src/daemon/daemon-log.ts
var LOG_FILE = "daemon.log";
/** A line logger appending `<ISO time with ms> [<tag> pid=<pid>] <line>` to <runDir>/daemon.log. */
function createDaemonLog(runDir, tag, o = {}) {
	const file = path.join(runDir, LOG_FILE);
	const max = o.maxBytes ?? 1048576;
	const pid = o.pid ?? process.pid;
	return (line) => {
		try {
			const text = `${(o.now?.() ?? /* @__PURE__ */ new Date()).toISOString()} [${tag} pid=${pid}] ${line.replace(/[\r\n]+/g, " ")}\n`;
			fs.mkdirSync(runDir, {
				recursive: true,
				mode: 448
			});
			try {
				if (fs.statSync(file).size + text.length > max) fs.renameSync(file, `${file}.1`);
			} catch {}
			fs.appendFileSync(file, text, { mode: 384 });
		} catch {}
	};
}
// src/daemon/cli.ts
var USAGE = `usage: mdp <file.md> [--browser] [--down] [--no-open]   show a Markdown file, live
       mdp url <file.md>                              print the page's address
       mdp open <url|path> [--browser] [--down]       open a page (a path is shown as a document)
       some-cmd | mdp [-]                             show piped Markdown (a snapshot)
       mdp bridge --ensure [--by <name>]              find agents-bridge (starting it when installed); print {port,token,editor},
                                                      {"missing":true} or {"error":"..."} as one JSON line
       mdp daemon [--ensure] [--run-dir D] [--version X] [--idle-ms N]`;
function parse(argv) {
	const flags = /* @__PURE__ */ new Set();
	const rest = [];
	let runDir = defaultRunDir();
	let by;
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === "--run-dir") runDir = argv[++i] ?? runDir;
		else if (a === "--by") by = argv[++i];
		else if (a.startsWith("--")) flags.add(a);
		else rest.push(a);
	}
	flags.delete("--full");
	flags.delete("--fg");
	return {
		flags,
		rest,
		runDir,
		by
	};
}
var maskToken = (u) => u.replace(/([?&]k=)[^&#]*/, "$1…");
/** Ensure the daemon, register the document, and return its page address (with the access token). */
async function documentUrl(c, runDir, doc) {
	const d = await ensure({
		runDir,
		version: c.version,
		script: c.script,
		extraArgs: []
	});
	const r = await sockRequest(sockPathOf(runDir), "POST", "/doc", doc, 2e4);
	if (r.status !== 200 || typeof r.json?.hash !== "string") throw new Error(r.json?.error ?? `daemon answered ${r.status}`);
	return `http://127.0.0.1:${d.port}/f/${r.json.hash}?k=${d.token}`;
}
function show(url, a) {
	if (a.flags.has("--no-open")) {
		console.log(url);
		return 0;
	}
	const { how, pane } = openUrl(url, {
		browser: a.flags.has("--browser"),
		down: a.flags.has("--down")
	});
	console.log(`opened in ${how}${pane ? ` (pane ${pane})` : ""}: ${maskToken(url)}`);
	return 0;
}
function readStdin() {
	if (process.stdin.isTTY) return null;
	try {
		return fs.readFileSync(0, "utf8");
	} catch {
		return null;
	}
}
var fileOf = (p) => path.resolve(p);
async function cli(argv, c) {
	const a = parse(argv);
	try {
		if (a.flags.has("--help") || a.flags.has("-h")) {
			console.log(USAGE);
			return 0;
		}
		const [cmd, ...more] = a.rest;
		if (cmd === "bridge") {
			if (!a.flags.has("--ensure")) {
				console.error(USAGE);
				return 2;
			}
			const log = createDaemonLog(argv.includes("--run-dir") ? a.runDir : c.env?.MDP_RUN_DIR || a.runDir, "mdp-bridge-ensure");
			log(callerLine(a.by));
			const r = await ensureBridge({
				env: c.env,
				log
			});
			console.log(JSON.stringify(r));
			return "error" in r ? 1 : 0;
		}
		if (cmd === "open") {
			const target = more[0];
			if (!target) {
				console.error(USAGE);
				return 2;
			}
			if (/^[a-z][\w+.-]*:/i.test(target)) return show(target, a);
			const file = fileOf(target);
			if (!fs.existsSync(file)) {
				console.error(`mdp: no file ${file}`);
				return 1;
			}
			return show(await documentUrl(c, a.runDir, { path: file }), a);
		}
		if (cmd === "url") {
			if (!more[0]) {
				console.error(USAGE);
				return 2;
			}
			const file = fileOf(more[0]);
			if (!fs.existsSync(file)) {
				console.error(`mdp: no file ${file}`);
				return 1;
			}
			console.log(await documentUrl(c, a.runDir, { path: file }));
			return 0;
		}
		if (cmd === void 0 || cmd === "-") {
			const md = readStdin();
			if (md === null || cmd === void 0 && md === "") {
				console.error(USAGE);
				return 1;
			}
			return show(await documentUrl(c, a.runDir, { snapshot: {
				name: "stdin.md",
				md
			} }), a);
		}
		const file = fileOf(cmd);
		if (!fs.existsSync(file)) {
			console.error(`mdp: no file ${file}`);
			return 1;
		}
		return show(await documentUrl(c, a.runDir, { path: file }), a);
	} catch (e) {
		console.error(`mdp: ${e.message}`);
		return 1;
	}
}
var frame = (name, data, id) => `${id === void 0 ? "" : `id: ${id}\n`}event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
var SseHub = class {
	rings = /* @__PURE__ */ new Map();
	timers = /* @__PURE__ */ new Set();
	opts;
	constructor(opts) {
		this.opts = opts;
	}
	ring(session, floor) {
		let r = this.rings.get(session);
		if (!r) this.rings.set(session, r = {
			entries: [],
			floor,
			clients: /* @__PURE__ */ new Set()
		});
		return r;
	}
	/** Buffer an event and send it to the session's subscribers. */
	emit(session, seq, name, data) {
		const r = this.ring(session, seq - 1);
		const f = frame(name, data, seq);
		if (name === "status") r.entries = r.entries.filter((e) => e.name !== "status");
		r.entries.push({
			seq,
			frame: f,
			sticky: name === "ask" || name === "ask-done" || name === "queue" || name === "controls" || name === "status",
			name
		});
		const max = this.opts.ring ?? 256;
		while (r.entries.length > max) r.floor = Math.max(r.floor, r.entries.shift().seq);
		for (const c of r.clients) c.write(f);
	}
	clients(session) {
		return this.rings.get(session)?.clients.size ?? 0;
	}
	sessionsWithClients() {
		return [...this.rings].filter(([, r]) => r.clients.size).map(([s]) => s);
	}
	broadcast(session, name, data, seq) {
		const r = this.rings.get(session);
		if (!r) return;
		const f = frame(name, data, seq);
		for (const c of r.clients) c.write(f);
	}
	/**
	* Open a stream. `seq` is the session's current seq (0 if unknown); `fresh` builds the
	* events for a client that cannot be caught up from the buffer. `head` builds the one frame every connect gets first.
	*/
	async subscribe(session, since, seq, req, res, fresh, head) {
		res.writeHead(200, {
			"content-type": "text/event-stream; charset=utf-8",
			"cache-control": "no-cache, no-transform",
			connection: "keep-alive",
			"x-accel-buffering": "no"
		});
		res.write(`retry: 2000\n${frame("version", { assets: this.opts.version() })}`);
		const r = this.ring(session, seq);
		let held = [];
		const client = {
			write: (s) => held ? held.push(s) : void res.write(s),
			end: () => void res.end()
		};
		r.clients.add(client);
		if (head) res.write(await head());
		if (since !== void 0) {
			if (since <= seq && since >= r.floor) {
				for (const e of r.entries) if (e.seq > since || e.sticky && e.seq === since) res.write(e.frame);
			} else for (const f of await fresh(since)) res.write(f);
		}
		for (const f of held) res.write(f);
		held = null;
		this.opts.onOpen?.();
		const beat = setInterval(() => res.write(": ping\n\n"), this.opts.heartbeatMs ?? 15e3);
		beat.unref();
		this.timers.add(beat);
		let closed = false;
		const done = () => {
			if (closed) return;
			closed = true;
			clearInterval(beat);
			this.timers.delete(beat);
			r.clients.delete(client);
			this.opts.onClose?.();
		};
		req.on("close", done);
		res.on("close", done);
	}
	close() {
		for (const t of this.timers) clearInterval(t);
		for (const r of this.rings.values()) for (const c of r.clients) c.end();
	}
};
// src/daemon/ask-registry.ts
var ASK_ID = /^[A-Za-z0-9._:@-]{1,200}$/;
var KEEP_CLOSED = 50;
var str$2 = (v) => typeof v === "string" ? v : "";
/** One line for alerts, from whatever the mod put in the payload; never the whole of it. */
function summarize(kind, payload) {
	const p = payload && typeof payload === "object" ? payload : {};
	const first = Array.isArray(p.questions) ? p.questions[0] : void 0;
	let s = "";
	if (kind === "question") s = str$2(first?.question) || str$2(p.question);
	else if (kind === "plan") s = "Plan approval";
	else if (kind === "permission") s = [str$2(p.tool), str$2(p.summary) || str$2(p.input)].filter(Boolean).join(": ");
	else s = str$2(p.message);
	s = s.replace(/\s+/g, " ").trim();
	return s.length > 200 ? s.slice(0, 199) + "…" : s || kind;
}
var summaryOf = (a) => ({
	id: a.id,
	kind: a.kind,
	answerable: a.answerable,
	openedAt: a.openedAt,
	summary: summarize(a.kind, a.payload)
});
/** Validates a POST /ask body; undefined when it is not one. */
function parseAskInput(b) {
	if (!b || typeof b !== "object") return void 0;
	const o = b;
	if (typeof o.session !== "string" || typeof o.id !== "string" || !ASK_ID.test(o.id)) return void 0;
	if (!ASK_KINDS.includes(o.kind) || typeof o.answerable !== "boolean") return void 0;
	return {
		session: o.session,
		id: o.id,
		kind: o.kind,
		payload: o.payload ?? null,
		answerable: o.answerable
	};
}
function parseDone(b) {
	if (!b || typeof b !== "object") return void 0;
	const o = b;
	if (!ASK_BYS.includes(o.by)) return void 0;
	if (o.outcome !== void 0 && typeof o.outcome !== "string") return void 0;
	return {
		by: o.by,
		...o.outcome !== void 0 ? { outcome: o.outcome } : {}
	};
}
var AskRegistry = class {
	entries = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Set();
	key = (session, id) => `${session}\0${id}`;
	/** Subscribe to openings and closings. Returns the unsubscribe. */
	on(fn) {
		this.listeners.add(fn);
		return () => {
			this.listeners.delete(fn);
		};
	}
	emit(e) {
		for (const f of this.listeners) try {
			f(e);
		} catch {}
	}
	/** Open asks (open or delivering) of one session, oldest first. */
	open(session) {
		return [...this.entries.values()].filter((e) => e.session === session && e.ask.state !== "closed").map((e) => e.ask).sort((a, b) => a.openedAt - b.openedAt);
	}
	/** Open asks of every session. */
	openAll() {
		return [...this.entries.values()].filter((e) => e.ask.state !== "closed").map((e) => ({
			session: e.session,
			ask: e.ask
		}));
	}
	/** Finds an ask by id; `session` narrows it (ids are the model's tool_use_ids, unique in practice). */
	find(id, session) {
		if (session !== void 0) return this.entries.get(this.key(session, id));
		for (const e of this.entries.values()) if (e.ask.id === id) return e;
	}
	hasOpen(session) {
		return this.open(session).length > 0;
	}
	/** Publishing an id again changes nothing and returns the ask as it is (the mod republishes after a reconnect). */
	publish(session, input) {
		const had = this.entries.get(this.key(session, input.id));
		if (had) return {
			ask: had.ask,
			created: false
		};
		const ask = {
			id: input.id,
			kind: input.kind,
			payload: input.payload,
			answerable: input.answerable,
			openedAt: Date.now(),
			state: "open"
		};
		this.entries.set(this.key(session, input.id), {
			session,
			ask
		});
		this.emit({
			type: "ask",
			session,
			ask
		});
		return {
			ask,
			created: true
		};
	}
	/** Closes an ask (from any state). Closing a closed ask is a no-op that returns it. */
	done(session, id, d) {
		const e = this.entries.get(this.key(session, id));
		if (!e) return void 0;
		if (e.ask.state === "closed") return {
			ask: e.ask,
			changed: false
		};
		e.ask.state = "closed";
		e.ask.by = d.by;
		if (d.outcome !== void 0) e.ask.outcome = d.outcome;
		const w = e.waiter;
		e.waiter = void 0;
		if (w && !w.writableEnded) w.end();
		this.emit({
			type: "ask-done",
			session,
			done: {
				id,
				by: d.by,
				...d.outcome !== void 0 ? { outcome: d.outcome } : {}
			}
		});
		this.trim(session);
		return {
			ask: e.ask,
			changed: true
		};
	}
	trim(session) {
		const closed = [...this.entries].filter(([, e]) => e.session === session && e.ask.state === "closed");
		for (const [k] of closed.slice(0, Math.max(0, closed.length - KEEP_CLOSED))) this.entries.delete(k);
	}
	/**
	* The mod's wait stream: kept open until one answer line is written to it. A newer wait for the same
	* ask replaces the older one (the mod reconnected before the old connection was noticed dead).
	* Returns false when the ask is unknown or no longer open.
	*/
	wait(session, id, res) {
		const e = this.entries.get(this.key(session, id));
		if (!e) return "unknown";
		if (e.ask.state !== "open") return "not_open";
		const old = e.waiter;
		e.waiter = res;
		if (old && old !== res && !old.writableEnded) old.end();
		res.once("close", () => {
			if (e.waiter === res) e.waiter = void 0;
		});
		return "ok";
	}
	/** Hands the first answer to the mod's wait stream. */
	async answer(session, id, answer, from) {
		const e = this.entries.get(this.key(session, id));
		if (!e) return "closed";
		if (e.ask.state !== "open") return "already_answered";
		if (!e.ask.answerable) return "not_answerable";
		const w = e.waiter;
		if (!w || w.destroyed || w.writableEnded) return "no_waiter";
		e.ask.state = "delivering";
		e.ask.by = from;
		e.waiter = void 0;
		if (!await new Promise((resolve) => {
			w.write(JSON.stringify({
				answer,
				from
			}) + "\n", (err) => resolve(!err));
		})) {
			e.ask.state = "open";
			delete e.ask.by;
			return "no_waiter";
		}
		w.end();
		return "ok";
	}
};
// src/daemon/asks.ts
function registerAsks(d, o) {
	const reg = new AskRegistry();
	const SID = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
	const AID = ASK_ID.source.slice(1, -1);
	let chain = Promise.resolve();
	reg.on((e) => {
		chain = chain.then(async () => {
			const seq = (await o.store.index(e.session))?.seq ?? 0;
			if (e.type === "ask") o.hub.emit(e.session, seq, "ask", e.ask);
			else o.hub.emit(e.session, seq, "ask-done", e.done);
		}).catch(() => {});
	});
	const followers = /* @__PURE__ */ new Set();
	reg.on((e) => {
		const f = e.type === "ask" ? frame("ask", {
			session: e.session,
			ask: summaryOf(e.ask)
		}) : frame("ask-done", {
			session: e.session,
			...e.done
		});
		for (const r of followers) r.write(f);
	});
	d.sock.post("/ask", async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const a = parseAskInput(b);
		if (!a || !isSessionId(a.session)) return send(ctx.res, 400, {
			error: "bad_request",
			message: "session, id, kind and answerable are required"
		});
		const r = reg.publish(a.session, a);
		if (r.created) o.log(`ask published session=${a.session} id=${a.id} kind=${a.kind} answerable=${a.answerable}`);
		send(ctx.res, 200, {
			ok: true,
			created: r.created,
			state: r.ask.state
		});
	});
	const target = ({ match, url }) => ({
		id: match[1],
		session: url.searchParams.get("session") ?? void 0
	});
	d.sock.post(new RegExp(`^/ask/(${AID})/done$`), async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const d1 = parseDone(b);
		if (!d1) return send(ctx.res, 400, {
			error: "bad_request",
			message: "by (terminal|desktop|phone) is required"
		});
		const t = target(ctx);
		const e = reg.find(t.id, typeof b.session === "string" ? b.session : t.session);
		if (!e) return send(ctx.res, 404, { error: "unknown" });
		const r = reg.done(e.session, t.id, d1);
		if (r.changed) o.log(`ask closed session=${e.session} id=${t.id} by=${d1.by}${d1.outcome ? ` outcome=${d1.outcome}` : ""}`);
		send(ctx.res, 200, {
			ok: true,
			changed: r.changed
		});
	});
	d.sock.get(new RegExp(`^/ask/(${AID})/wait$`), (ctx) => {
		d.touch();
		const t = target(ctx);
		const e = reg.find(t.id, t.session);
		if (!e) return send(ctx.res, 404, { error: "unknown" });
		if (reg.wait(e.session, t.id, ctx.res) === "not_open") return send(ctx.res, 409, { error: "not_open" });
		ctx.res.writeHead(200, {
			"content-type": "application/x-ndjson",
			"cache-control": "no-store"
		});
		ctx.res.flushHeaders();
	});
	d.tcp.post(new RegExp(`^/api/s/${SID}/asks/(${AID})/answer$`), async (ctx) => {
		if (!o.guard(ctx, true)) return;
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const session = ctx.match[1], id = ctx.match[2];
		if (!("answer" in b) || b.answer === void 0 || b.from !== "desktop" && b.from !== "phone") return send(ctx.res, 400, {
			error: "bad_request",
			message: "answer and from (desktop|phone) are required"
		});
		const r = await reg.answer(session, id, b.answer, b.from);
		o.log(`ask answer session=${session} id=${id} from=${b.from}: ${r}`);
		if (r === "ok") return send(ctx.res, 200, { ok: true });
		if (r === "already_answered") return send(ctx.res, 409, { error: "already_answered" });
		if (r === "closed") return send(ctx.res, 410, { error: "closed" });
		if (r === "not_answerable") return send(ctx.res, 422, { error: "not_answerable" });
		send(ctx.res, 503, { error: "no_waiter" });
	});
	d.tcp.get("/api/asks/events", ({ req, res }) => {
		res.writeHead(200, {
			"content-type": "text/event-stream; charset=utf-8",
			"cache-control": "no-cache, no-transform",
			connection: "keep-alive",
			"x-accel-buffering": "no"
		});
		res.write("retry: 2000\n\n");
		for (const { session, ask } of reg.openAll()) res.write(frame("ask", {
			session,
			ask: summaryOf(ask)
		}));
		followers.add(res);
		d.sseClientOpened();
		const beat = setInterval(() => res.write(": ping\n\n"), o.heartbeatMs ?? 15e3);
		beat.unref();
		let closed = false;
		const end = () => {
			if (closed) return;
			closed = true;
			clearInterval(beat);
			followers.delete(res);
			d.sseClientClosed();
		};
		req.on("close", end);
		res.on("close", end);
	});
	d.closed.then(() => {
		for (const r of followers) r.end();
		followers.clear();
	});
	return reg;
}
// src/shared/queue-protocol.ts
var QUEUE_ID = /^[A-Za-z0-9._:@-]{1,200}$/;
// src/daemon/queue.ts
var MAX_PENDING = 50;
var MAX_TEXT = 1e5;
var STATES = [
	"queued",
	"entered",
	"dropped",
	"failed"
];
var oneLine = (s) => s.replace(/\s+/g, " ").trim();
var preview = (s) => {
	const t = oneLine(s);
	return t.length > 120 ? t.slice(0, 119) + "…" : t;
};
function registerQueue(d, o) {
	const sessions = /* @__PURE__ */ new Map();
	const list = (session) => [...sessions.get(session)?.values() ?? []].map(({ id, preview, at, files }) => ({
		id,
		preview,
		at,
		...files.length ? { attachments: files.length } : {}
	}));
	let chain = Promise.resolve();
	const emit = (session, ended) => {
		const ev = {
			pending: list(session),
			...ended ? { ended } : {}
		};
		chain = chain.then(async () => {
			const seq = (await o.store.index(session))?.seq ?? 0;
			o.hub.emit(session, seq, "queue", ev);
		}).catch(() => {});
	};
	d.sock.post("/queue", async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const { session, id, state } = b;
		if (typeof session !== "string" || !isSessionId(session) || typeof id !== "string" || !QUEUE_ID.test(id) || !STATES.includes(state) || b.text !== void 0 && typeof b.text !== "string" || b.reason !== void 0 && typeof b.reason !== "string" || b.preview !== void 0 && typeof b.preview !== "string") return send(ctx.res, 400, {
			error: "bad_request",
			message: "session, id and state (queued|entered|dropped|failed) are required"
		});
		const scope = {
			sessionsRoot: o.store.root,
			sid: session
		};
		const split = typeof b.text === "string" ? splitPrompt(b.text, scope) : void 0;
		const text = split?.prompt.slice(0, MAX_TEXT);
		const files = split?.attachments ?? [];
		const map = sessions.get(session) ?? /* @__PURE__ */ new Map();
		const had = map.get(id);
		if (state === "queued") {
			if (had) return send(ctx.res, 200, {
				ok: true,
				changed: false
			});
			if (map.size >= MAX_PENDING) map.delete(map.keys().next().value);
			const at = typeof b.at === "number" && Number.isFinite(b.at) ? b.at : Date.now();
			const shown = files.length ? text || attachmentLabel(files) : typeof b.preview === "string" && b.preview ? b.preview : text ?? "";
			map.set(id, {
				id,
				preview: preview(shown),
				at,
				text: text ?? "",
				files
			});
			sessions.set(session, map);
			o.log(`queue queued session=${session} id=${id}`);
			emit(session);
			return send(ctx.res, 200, {
				ok: true,
				changed: true
			});
		}
		map.delete(id);
		if (map.size) sessions.set(session, map);
		else sessions.delete(session);
		const ended = {
			id,
			state
		};
		if (typeof b.reason === "string" && b.reason) ended.reason = b.reason.slice(0, 300);
		if (state !== "entered") {
			const full = text ?? had?.text, atts = split ? files : had?.files;
			if (full) ended.text = full;
			if (atts?.length) ended.attachments = atts;
		}
		o.log(`queue ${state} session=${session} id=${id}${ended.reason ? ` reason=${ended.reason}` : ""}`);
		emit(session, ended);
		send(ctx.res, 200, {
			ok: true,
			changed: !!had
		});
	});
	return { pending: list };
}
// src/daemon/ledger.ts
var isObj$1 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var n = (v) => typeof v === "number" && Number.isFinite(v) ? v : 0;
var sum = (a) => a.reduce((x, y) => x + y, 0);
/** `epoch`: epoch seconds, or an ISO time (`2026-12-20T10:50:00.000Z`; only the `Z` form, as jq's fromdateiso8601), else 0 */
function epoch(raw) {
	if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
	const t = raw.trim();
	if (t !== "" && Number.isFinite(Number(t))) return Number(t);
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?Z$/.exec(raw);
	if (!m) return 0;
	return Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) / 1e3);
}
var spent = (l, c) => sum(Object.values(l.sessions ?? {}).map((s) => n(s?.[c])));
function histRate(win) {
	const d = sum((win.hist ?? []).map((h) => n(h.d)));
	const c = sum((win.hist ?? []).map((h) => n(h.c)));
	return c >= 5 && d > 0 ? d / c : null;
}
/** Move limit `k` (spend field `c`) to the reading `p` / `r`. Sessions report the numbers of their own latest response, so an idle one repeats stale ones: readings only move a window forward. */
function step(l, k, c, p, r, keep) {
	const win = l[k];
	if (win === void 0 || win === null) l[k] = {
		reset: r,
		start: p,
		last: p,
		out: 0,
		hist: []
	};
	else if (r > 0 && r > n(win.reset) + 60) {
		const sp = spent(l, c);
		const hist = [...win.hist ?? [], ...sp > 0 ? [{
			d: n(win.last) - n(win.start) - n(win.out),
			c: sp
		}] : []];
		l[k] = {
			...win,
			hist: hist.slice(-keep),
			reset: r,
			start: 0,
			last: p,
			out: 0
		};
		for (const s of Object.values(l.sessions ?? {})) s[c] = 0;
	} else if (r > 0 && r < n(win.reset) - 60) {} else win.last = Math.max(n(win.last), p);
}
/** outside use: what this window rose beyond what our spend explains, less a slack for whole-percent rounding and rate drift; recomputed each reading */
function outside(l, k, c) {
	const win = l[k];
	const hr = histRate(win);
	if (hr === null) win.out = 0;
	else {
		const exp = hr * spent(l, c);
		win.out = Math.max(0, n(win.last) - n(win.start) - exp - 1.5 - .25 * exp);
	}
}
function rateOf(l, k, c) {
	const win = l[k];
	const d = sum((win.hist ?? []).map((h) => n(h.d))) + (n(win.last) - n(win.start) - n(win.out));
	const sp = sum((win.hist ?? []).map((h) => n(h.c))) + spent(l, c);
	return sp >= .5 && d > 0 ? {
		r: d / sp,
		d
	} : null;
}
/** Apply one reading. Pure: the input is not changed. A ledger of the wrong shape starts over, as the script's does. */
function stepLedger(input, reading) {
	const l = isObj$1(input) && isObj$1(input.s) ? structuredClone(input) : {};
	if (!isObj$1(l.sessions)) l.sessions = {};
	const sessions = l.sessions;
	const sid = reading.session;
	const me = sessions[sid] ? { ...sessions[sid] } : {
		cost: reading.cost,
		cs: 0,
		cw: 0,
		seen: 0
	};
	const dc = reading.cost < n(me.cost) ? reading.cost : reading.cost - n(me.cost);
	step(l, "s", "cs", reading.fiveHour, epoch(reading.fiveHourReset), 30);
	step(l, "w", "cw", reading.weekly, epoch(reading.weeklyReset), 8);
	const cur = sessions[sid] ?? {};
	const next = {
		...me,
		...cur,
		cost: reading.cost,
		seen: reading.now
	};
	next.cs = n(next.cs) + dc;
	next.cw = n(next.cw) + dc;
	sessions[sid] = next;
	for (const [id, s] of Object.entries(sessions)) if (!(n(s?.seen) > reading.now - 691200)) delete sessions[id];
	outside(l, "s", "cs");
	outside(l, "w", "cw");
	l.rate = {
		s: rateOf(l, "s", "cs"),
		w: rateOf(l, "w", "cw")
	};
	return l;
}
/** the session's share of each window in points, `null` until the ledger has a rate (or knows the session) */
function shareOf(ledger, sessionId) {
	const me = ledger?.sessions?.[sessionId];
	if (!me) return {
		s: null,
		w: null
	};
	const one = (k, c) => {
		const r = ledger?.rate?.[k];
		return r ? n(me[c]) * r.r : null;
	};
	return {
		s: one("s", "cs"),
		w: one("w", "cw")
	};
}
var ledgerPath = (configDir, env = process.env) => env["MDP_STATUS_LEDGER"] || join(configDir, "statusline-usage.json");
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** run `f` while holding the ledger's lock directory; `undefined` when the lock was not won */
async function withLock(path, o, f) {
	const lock = `${path}.lock`;
	const tries = o.tries ?? 10, delay = o.delayMs ?? 50, stale = o.staleMs ?? 1e4;
	const sleep = o.sleep ?? wait, now = o.now ?? Date.now;
	let got = false;
	for (let i = 0; i < tries; i++) {
		try {
			await mkdir(lock);
			got = true;
			break;
		} catch (e) {
			if (e.code !== "EEXIST") return void 0;
		}
		const t = await stat(lock).then((s) => s.mtimeMs, () => void 0);
		if (t !== void 0 && now() - t > stale) await rm(lock, {
			recursive: true,
			force: true
		}).catch(() => {});
		await sleep(delay);
	}
	if (!got) return void 0;
	try {
		return { value: await f() };
	} finally {
		await rm(lock, {
			recursive: true,
			force: true
		}).catch(() => {});
	}
}
/** the ledger as it is on disk; undefined when the file is absent or not JSON */
async function readLedger(path) {
	try {
		const v = JSON.parse(await readFile(path, "utf8"));
		return v && typeof v === "object" && !Array.isArray(v) ? v : void 0;
	} catch {
		return;
	}
}
var chains = /* @__PURE__ */ new Map();
/**
* Apply a reading to the ledger file under its lock. Keys the port does not know are kept. A file of the wrong shape, an empty
* one or one that is not JSON starts over (the script leaves a non-JSON file alone and then never reads a share again; a
* ledger that cannot recover is worse than one that restarts).
*/
function updateLedger(path, reading, o = {}) {
	const run = (chains.get(path) ?? Promise.resolve()).then(async () => {
		const locked = await withLock(path, o, async () => {
			const next = stepLedger(await readLedger(path), reading);
			const tmp = `${path}.${process.pid}`;
			try {
				await writeFile(tmp, JSON.stringify(next, null, 2));
				await rename(tmp, path);
				return next;
			} catch {
				await rm(tmp, { force: true }).catch(() => {});
				return;
			}
		});
		if (locked?.value) return {
			updated: true,
			ledger: locked.value
		};
		return {
			updated: false,
			ledger: await readLedger(path)
		};
	});
	chains.set(path, run.catch(() => {}));
	return run;
}
// src/shared/status-protocol.ts
/** the limit kinds the ledger tracks a share for, and its keys */
var LEDGER_KINDS = {
	five_hour: "s",
	seven_day: "w"
};
// src/daemon/status.ts
var MAX_PATH$2 = 4096;
/** a window's readings of two sessions are the same window when their reset times are this close (seconds), as the ledger's rule */
var SAME_WINDOW_S = 60;
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var num$1 = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
var str$1 = (v, max = 200) => typeof v === "string" && v.length > 0 && v.length <= max;
/** Check a report's shape and bounds; returns the report rebuilt from the known fields only, or the first problem (never a value: it may be the email) */
function parseReport(b) {
	const bad = (field) => ({ error: `bad ${field}` });
	if (!isObj(b)) return bad("body");
	if (!isSessionId(b.session)) return bad("session");
	if (typeof b.configDir !== "string" || b.configDir.length > MAX_PATH$2 || !isAbsolute(b.configDir)) return bad("configDir");
	if (!num$1(b.at)) return bad("at");
	if (!isObj(b.model) || !str$1(b.model.id) || !str$1(b.model.name)) return bad("model");
	if (b.thinking !== void 0 && typeof b.thinking !== "boolean") return bad("thinking");
	if (b.fast !== void 0 && typeof b.fast !== "boolean") return bad("fast");
	if (b.effort !== void 0 && !str$1(b.effort) && !num$1(b.effort)) return bad("effort");
	if (!isObj(b.context) || !num$1(b.context.window) || b.context.tokens !== void 0 && !num$1(b.context.tokens)) return bad("context");
	const c = b.compact;
	if (!isObj(c) || !num$1(c.window) || c.threshold !== null && !num$1(c.threshold) || typeof c.enabled !== "boolean") return bad("compact");
	if (!Array.isArray(b.rateLimits) || b.rateLimits.length > 8) return bad("rateLimits");
	const rateLimits = [];
	for (const l of b.rateLimits) {
		if (!isObj(l) || !str$1(l.kind) || !num$1(l.percentUsed) || l.resetsAt !== void 0 && !str$1(l.resetsAt)) return bad("rateLimits");
		rateLimits.push({
			kind: l.kind,
			percentUsed: l.percentUsed,
			...l.resetsAt !== void 0 ? { resetsAt: l.resetsAt } : {}
		});
	}
	if (b.cost !== void 0 && (!isObj(b.cost) || !num$1(b.cost.usd) || b.cost.hasUnknownPrice !== void 0 && b.cost.hasUnknownPrice !== true)) return bad("cost");
	if (b.email !== void 0 && !str$1(b.email, 320)) return bad("email");
	let worktree;
	if (b.worktree !== void 0) {
		const w = b.worktree;
		if (!isObj(w) || !str$1(w.name) || !str$1(w.path, MAX_PATH$2) || w.branch !== null && !str$1(w.branch)) return bad("worktree");
		worktree = {
			name: w.name,
			path: w.path,
			branch: w.branch
		};
	}
	const cost = b.cost;
	return { report: {
		session: b.session,
		configDir: b.configDir,
		at: b.at,
		model: {
			id: b.model.id,
			name: b.model.name
		},
		...b.thinking !== void 0 ? { thinking: b.thinking } : {},
		...b.fast !== void 0 ? { fast: b.fast } : {},
		...b.effort !== void 0 ? { effort: b.effort } : {},
		context: {
			...b.context.tokens !== void 0 ? { tokens: b.context.tokens } : {},
			window: b.context.window
		},
		compact: {
			window: c.window,
			threshold: c.threshold,
			enabled: c.enabled
		},
		rateLimits,
		...cost ? { cost: {
			usd: cost.usd,
			...cost.hasUnknownPrice ? { hasUnknownPrice: true } : {}
		} } : {},
		...b.email !== void 0 ? { email: b.email } : {},
		...worktree ? { worktree } : {}
	} };
}
/** tokens as a percentage of the auto-compact threshold, or of the model window when auto-compact is off; capped at 100 */
function fillOf(r) {
	const { tokens, window } = r.context;
	if (tokens === void 0) return void 0;
	const limit = r.compact.enabled && r.compact.threshold ? r.compact.threshold : window;
	return limit > 0 ? Math.min(100, tokens * 100 / limit) : void 0;
}
/** whether `next` replaces the held reading: a later window, or the same window read later */
function fresher(held, next) {
	if (!held) return true;
	const a = held.resetsAt ? epoch(held.resetsAt) : 0, b = next.resetsAt ? epoch(next.resetsAt) : 0;
	if (a > 0 && b > 0 && Math.abs(a - b) > SAME_WINDOW_S) return b > a;
	return next.readAt >= held.readAt;
}
var hashOf = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 8);
function registerStatus(d, o) {
	const reports = /* @__PURE__ */ new Map();
	const absent = /* @__PURE__ */ new Set();
	const loading = /* @__PURE__ */ new Map();
	const byConfig = /* @__PURE__ */ new Map();
	const readings = /* @__PURE__ */ new Map();
	const ledgers = /* @__PURE__ */ new Map();
	const lastLedgerIn = /* @__PURE__ */ new Map();
	const lastSent = /* @__PURE__ */ new Map();
	const chains = /* @__PURE__ */ new Map();
	const pathOf = o.ledgerPath ?? ((dir) => ledgerPath(dir));
	const hold = (r) => {
		const prev = reports.get(r.session);
		if (prev && prev.configDir !== r.configDir) byConfig.get(prev.configDir)?.delete(r.session);
		reports.set(r.session, r);
		absent.delete(r.session);
		let set = byConfig.get(r.configDir);
		if (!set) byConfig.set(r.configDir, set = /* @__PURE__ */ new Set());
		set.add(r.session);
		let acc = readings.get(r.configDir);
		if (!acc) readings.set(r.configDir, acc = /* @__PURE__ */ new Map());
		for (const l of r.rateLimits) {
			const next = {
				percentUsed: l.percentUsed,
				...l.resetsAt !== void 0 ? { resetsAt: l.resetsAt } : {},
				readAt: r.at
			};
			if (fresher(acc.get(l.kind), next)) acc.set(l.kind, next);
		}
	};
	/** the session's report: in memory, else from disk (validated; one that no longer fits is ignored) */
	async function load(session) {
		const held = reports.get(session);
		if (held) return held;
		if (absent.has(session)) return void 0;
		let p = loading.get(session);
		if (!p) {
			p = (async () => {
				const raw = await o.store.readStatus(session);
				const parsed = raw === void 0 ? void 0 : parseReport(raw);
				if (!parsed || "error" in parsed || parsed.report.session !== session) {
					absent.add(session);
					return;
				}
				if (!reports.has(session)) hold(parsed.report);
				return reports.get(session);
			})().finally(() => loading.delete(session));
			loading.set(session, p);
		}
		return p;
	}
	async function ledgerOf(configDir) {
		if (!ledgers.has(configDir)) ledgers.set(configDir, await readLedger(pathOf(configDir)));
		return ledgers.get(configDir);
	}
	function derive(r, ledger) {
		const share = shareOf(ledger, r.session);
		const acc = readings.get(r.configDir);
		const limits = [...acc?.keys() ?? []].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1)).map((kind) => {
			const x = acc.get(kind);
			const key = LEDGER_KINDS[kind];
			return {
				kind,
				percentUsed: x.percentUsed,
				...x.resetsAt !== void 0 ? { resetsAt: x.resetsAt } : {},
				readAt: x.readAt,
				...key ? { share: share[key] } : {}
			};
		});
		const fill = fillOf(r);
		return {
			at: r.at,
			model: r.model,
			...r.thinking !== void 0 ? { thinking: r.thinking } : {},
			...r.fast !== void 0 ? { fast: r.fast } : {},
			...r.effort !== void 0 ? { effort: r.effort } : {},
			context: {
				...r.context.tokens !== void 0 ? { tokens: r.context.tokens } : {},
				window: r.context.window,
				...fill !== void 0 ? { fill } : {}
			},
			compact: r.compact,
			limits,
			...r.cost ? { cost: r.cost } : {},
			...r.email !== void 0 ? { email: r.email } : {},
			...r.worktree ? { worktree: r.worktree } : {}
		};
	}
	const rank = (k) => k === "five_hour" ? 0 : k === "seven_day" ? 1 : 2;
	async function view(session) {
		const r = await load(session);
		if (!r) return void 0;
		const status = derive(r, await ledgerOf(r.configDir));
		const json = JSON.stringify(status);
		lastSent.set(session, json);
		return {
			status,
			hash: hashOf(json)
		};
	}
	let emitChain = Promise.resolve();
	/** send the session's status to its pages, riding the session's current seq like asks and queued sends (sticky replay) */
	function emit(session, status, json) {
		lastSent.set(session, json);
		emitChain = emitChain.then(async () => {
			const seq = (await o.store.index(session))?.seq ?? 0;
			o.hub.emit(session, seq, "status", status);
		}).catch(() => {});
	}
	/** re-derive the sessions of a config directory that have a page open, and send those whose status changed */
	async function fanOut(configDir, except) {
		const ledger = await ledgerOf(configDir);
		for (const s of byConfig.get(configDir) ?? []) {
			if (s === except || !o.hub.clients(s)) continue;
			const r = reports.get(s);
			if (!r) continue;
			const status = derive(r, ledger);
			const json = JSON.stringify(status);
			if (lastSent.get(s) !== json) emit(s, status, json);
		}
	}
	const readingOf = (r) => {
		const five = r.rateLimits.find((l) => l.kind === "five_hour"), week = r.rateLimits.find((l) => l.kind === "seven_day");
		if (!five || !week) return void 0;
		return {
			session: r.session,
			now: Math.floor(r.at / 1e3),
			cost: r.cost?.usd ?? 0,
			fiveHour: five.percentUsed,
			weekly: week.percentUsed,
			fiveHourReset: five.resetsAt ?? "",
			weeklyReset: week.resetsAt ?? ""
		};
	};
	async function handle(r) {
		hold(r);
		const status = derive(r, await ledgerOf(r.configDir));
		emit(r.session, status, JSON.stringify(status));
		fanOut(r.configDir, r.session).catch(() => {});
		const reading = readingOf(r);
		if (reading) {
			const key = JSON.stringify([
				reading.cost,
				reading.fiveHour,
				reading.weekly,
				reading.fiveHourReset,
				reading.weeklyReset
			]);
			const prev = lastLedgerIn.get(r.session);
			if (!prev || prev.key !== key || reading.now - prev.now > 600) {
				lastLedgerIn.set(r.session, {
					key,
					now: reading.now
				});
				const done = await updateLedger(pathOf(r.configDir), reading);
				if (!done.updated) o.log(`status ledger busy session=${r.session}: update skipped`);
				ledgers.set(r.configDir, done.ledger);
				const after = derive(reports.get(r.session) ?? r, done.ledger);
				const json = JSON.stringify(after);
				if (lastSent.get(r.session) !== json) emit(r.session, after, json);
				fanOut(r.configDir, r.session).catch(() => {});
			}
		}
	}
	d.sock.post("/status", async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const parsed = parseReport(b);
		if ("error" in parsed) {
			o.log(`status rejected session=${typeof b.session === "string" && isSessionId(b.session) ? b.session : "?"}: ${parsed.error}`);
			return send(ctx.res, 400, {
				error: "bad_request",
				message: parsed.error
			});
		}
		const r = parsed.report;
		if (!await stat(r.configDir).then((s) => s.isDirectory(), () => false)) {
			o.log(`status rejected session=${r.session}: bad configDir`);
			return send(ctx.res, 400, {
				error: "bad_request",
				message: "bad configDir"
			});
		}
		const run = (chains.get(r.session) ?? Promise.resolve()).then(async () => {
			await o.store.writeStatus(r.session, r);
			await handle(r);
		});
		chains.set(r.session, run.catch(() => {}));
		try {
			await run;
		} catch (e) {
			o.log(`status failed session=${r.session}: ${e instanceof Error ? e.message : String(e)}`);
			return send(ctx.res, 500, {
				error: "internal",
				message: "could not store the status"
			});
		}
		o.log(`status session=${r.session}`);
		send(ctx.res, 200, { ok: true });
	});
	return { view };
}
// src/daemon/compress.ts
var gzip = promisify(zlib.gzip);
var brotli = promisify(zlib.brotliCompress);
var IMMUTABLE = "public, max-age=31536000, immutable";
var etagOf = (data) => `"${crypto.createHash("sha1").update(data).digest("hex")}"`;
function matches(header, etag) {
	if (!header) return false;
	return header.split(",").some((p) => {
		const t = p.trim().replace(/^W\//, "");
		return t === "*" || t === etag;
	});
}
function pick(accept) {
	if (!accept) return null;
	const ok = (name) => new RegExp(`(^|[\\s,])${name}\\s*(;\\s*q=(?!0(\\.0*)?(,|$)))?\\s*(,|$)`, "i").test(accept);
	return ok("br") ? "br" : ok("gzip") ? "gzip" : null;
}
async function reply(req, res, r) {
	const headers = {
		"content-type": r.type,
		"cache-control": r.cache,
		vary: "Accept-Encoding",
		...r.headers
	};
	if (r.etag) {
		headers.etag = r.etag;
		if (matches(req.headers["if-none-match"], r.etag)) {
			res.writeHead(304, headers);
			res.end();
			return;
		}
	}
	let body = typeof r.body === "string" ? Buffer.from(r.body) : r.body;
	const enc = r.compress === false || body.length < 1024 ? null : pick(req.headers["accept-encoding"]);
	if (enc) {
		body = enc === "br" ? await brotli(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }) : await gzip(body);
		headers["content-encoding"] = enc;
	}
	headers["content-length"] = body.length;
	res.writeHead(r.status ?? 200, headers);
	res.end(req.method === "HEAD" ? void 0 : body);
}
// src/daemon/agents-routes.ts
var SID$3 = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
/** The agent id of a path segment: decoded (a teammate's `@` may arrive as `%40`) and checked; undefined when it is not one. */
function agentIdOf(segment) {
	try {
		const id = decodeURIComponent(segment);
		return isAgentId(id) ? id : void 0;
	} catch {
		return;
	}
}
var rev = (s) => s === null ? void 0 : /^\d+$/.test(s) ? Number(s) : "bad";
function registerAgents(d, o) {
	const { store } = o;
	const notFound = (res) => send(res, 404, "not found");
	d.tcp.get(new RegExp(`^/api/s/${SID$3}/agents$`), async ({ req, res, match }) => {
		const list = await store.agentList(match[1]);
		if (!list) return notFound(res);
		const tag = crypto.createHash("sha1").update(JSON.stringify([list.agents.map((a) => [
			a.id,
			a.rev,
			a.status,
			a.turn ?? null
		]), list.truncated ?? false])).digest("hex").slice(0, 16);
		await reply(req, res, {
			type: "application/json",
			body: JSON.stringify(list),
			cache: "no-cache",
			etag: `"${tag}"`
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID$3}/a/([^/]+)$`), async ({ req, res, url, match }) => {
		const sid = match[1];
		const agent = agentIdOf(match[2]);
		if (!agent) return send(res, 400, "bad agent id");
		const r = rev(url.searchParams.get("rev"));
		if (r === "bad") return send(res, 400, "bad rev");
		const idx = await store.agentIndex(sid, agent);
		if (!idx) return notFound(res);
		await reply(req, res, {
			type: "application/json",
			body: JSON.stringify(idx),
			cache: idx.sealed && r === idx.rev ? IMMUTABLE : "no-cache",
			etag: `"${idx.rev}.${idx.status}"`
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID$3}/a/([^/]+)/r/(\\d+)(?:\\.(\\d+))?$`), async ({ req, res, url, match }) => {
		const sid = match[1];
		const agent = agentIdOf(match[2]);
		if (!agent) return send(res, 400, "bad agent id");
		const k = Number(match[3]);
		const q = rev(url.searchParams.get("rev"));
		if (q === "bad") return send(res, 400, "bad rev");
		const inPath = match[4] === void 0 ? void 0 : Number(match[4]);
		if (q !== void 0 && inPath !== void 0 && q !== inPath) return send(res, 400, "rev given twice");
		const want = q ?? inPath;
		const sum = await store.agentSummary(sid, agent);
		if (!sum) return notFound(res);
		if (sum.statusOnly) return send(res, 404, {
			error: "no_runs",
			message: "No runs are recorded for this agent."
		});
		const t = await store.agentRun(sid, agent, k, want);
		if (!t) return notFound(res);
		const body = JSON.stringify(t);
		if (!t.sealed) return reply(req, res, {
			type: "application/json",
			body,
			cache: "no-store"
		});
		await reply(req, res, {
			type: "application/json",
			body,
			cache: want === void 0 ? "no-cache" : IMMUTABLE,
			etag: `"${t.rev}"`
		});
	});
}
// src/shared/controls-protocol.ts
/** Shift+Tab order, as measured on Claude Code 2.1.353. `bypassPermissions` and `auto` may be missing from a session's cycle. */
var CYCLE = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
];
/** Modes that a request must confirm explicitly (`confirm: true`). */
var needsConfirm = (m) => m === "bypassPermissions" || m === "auto";
var isMode = (v) => typeof v === "string" && CYCLE.includes(v);
/** `/Users/x/work/p` → `~/work/p` (the form `meta.workspace` uses). */
function tildePath(abs, home) {
	if (home && (abs === home || abs.startsWith(home.endsWith("/") ? home : home + "/"))) return "~" + abs.slice(home.length);
	return abs;
}
/** The state as pages may see it: the absolute `cwd` never leaves the daemon. */
function publicControls(s, home, epoch) {
	return {
		...s,
		cwd: tildePath(s.cwd, home),
		...epoch !== void 0 ? { epoch } : {}
	};
}
/** HTTP status per code (D2). The 409 ones carry the current `state`. */
var CONTROL_ERROR_STATUS = {
	unavailable: 503,
	timeout: 504,
	bad_value: 400,
	busy: 409,
	confirm_required: 409,
	mode_unavailable: 409,
	locked: 409,
	unsupported: 409,
	not_found: 404
};
var SURFACES = ["desktop", "phone"];
/** Validate a `POST /controls` body. A bad shape is `bad_value`; the daemon checks `confirm_required` on the result. */
function parseControlsBody(b) {
	const from = b.from === void 0 ? void 0 : SURFACES.includes(b.from) ? b.from : null;
	if (from === null) return {
		ok: false,
		message: "from must be desktop or phone"
	};
	const f = from ? { from } : {};
	switch (b.key) {
		case "mode":
			if (!isMode(b.value)) return {
				ok: false,
				message: "value is not a mode"
			};
			if (b.confirm !== void 0 && b.confirm !== true) return {
				ok: false,
				message: "confirm must be true when present"
			};
			return {
				ok: true,
				body: {
					key: "mode",
					value: b.value,
					...b.confirm ? { confirm: true } : {},
					...f
				}
			};
		case "model":
		case "effort":
			if (typeof b.value !== "string" || !b.value || b.value.length > 100) return {
				ok: false,
				message: "value must be a non-empty string"
			};
			return {
				ok: true,
				body: {
					key: b.key,
					value: b.value,
					...f
				}
			};
		case "thinking":
			if (typeof b.value !== "boolean") return {
				ok: false,
				message: "value must be true or false"
			};
			return {
				ok: true,
				body: {
					key: "thinking",
					value: b.value,
					...f
				}
			};
		default: return {
			ok: false,
			message: "key must be mode, model, effort or thinking"
		};
	}
}
var DEDUP_MS = 6e4;
var DEDUP_MAX = 200;
var STATUSES = [
	"busy",
	"waiting",
	"idle"
];
var SOURCES = [
	"builtin",
	"plugin",
	"user",
	"mcp"
];
var REQUEST_ID = /^[A-Za-z0-9._:@-]{1,200}$/;
var hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
function registerControls(d, o) {
	const SID = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
	const home = o.home ?? os.homedir();
	const now = o.now ?? Date.now;
	const recs = /* @__PURE__ */ new Map();
	const pending = /* @__PURE__ */ new Map();
	const rec = (s) => {
		let r = recs.get(s);
		if (!r) recs.set(s, r = { fresh: true });
		return r;
	};
	const live = (r) => !!r?.stream && !r.stream.destroyed && !r.stream.writableEnded;
	let lastEpoch = 0;
	const nextEpoch = () => lastEpoch = Math.max(now(), lastEpoch + 1);
	const view = (s) => {
		const r = recs.get(s);
		if (!live(r)) return { available: false };
		return r.state ? {
			available: true,
			epoch: r.epoch,
			state: publicControls(r.state, home, r.epoch)
		} : {
			available: true,
			epoch: r.epoch
		};
	};
	let chain = Promise.resolve();
	const changed = (s) => {
		const r = recs.get(s);
		if (live(r) && r.state?.cwd?.startsWith("/")) o.paths.setRoot(s, r.state.cwd);
		else o.paths.clearRoot(s);
		const v = view(s);
		const sig = JSON.stringify(v);
		if ((r?.lastView ?? JSON.stringify({ available: false })) === sig) return;
		if (r) r.lastView = sig;
		chain = chain.then(async () => {
			const seq = (await o.store.index(s))?.seq ?? 0;
			o.hub.emit(s, seq, "controls", v);
		}).catch(() => {});
	};
	const applyState = (s, st) => {
		const r = rec(s);
		if (!r.fresh && r.state && st.rev <= r.state.rev) return false;
		r.state = st;
		r.fresh = false;
		changed(s);
		return true;
	};
	const failPending = (s, kind) => {
		for (const [id, p] of pending) if (p.session === s) {
			clearTimeout(p.timer);
			pending.delete(id);
			p.resolve({ kind });
		}
	};
	const relay = (s, op, args, timeoutMs = o.timeoutMs ?? 1e4) => new Promise((resolve) => {
		const r = recs.get(s);
		if (!live(r)) return resolve({ kind: "unavailable" });
		const id = crypto.randomUUID();
		const timer = setTimeout(() => {
			pending.delete(id);
			resolve({ kind: "timeout" });
		}, timeoutMs);
		pending.set(id, {
			session: s,
			resolve,
			timer
		});
		const line = {
			id,
			op,
			args
		};
		r.stream.write(JSON.stringify(line) + "\n", (err) => {
			if (!err) return;
			const p = pending.get(id);
			if (p) {
				clearTimeout(p.timer);
				pending.delete(id);
				p.resolve({ kind: "unavailable" });
			}
		});
	});
	d.sock.get("/control/wait", (ctx) => {
		d.touch();
		const s = ctx.url.searchParams.get("session");
		if (!isSessionId(s)) return send(ctx.res, 400, {
			error: "bad_request",
			message: "session is required"
		});
		const r = rec(s);
		const old = r.stream;
		r.stream = ctx.res;
		r.epoch = nextEpoch();
		r.fresh = true;
		if (old && old !== ctx.res && !old.writableEnded) old.end();
		ctx.res.writeHead(200, {
			"content-type": "application/x-ndjson",
			"cache-control": "no-store"
		});
		ctx.res.flushHeaders();
		o.log(`control stream opened session=${s}${old ? " (replaced the older)" : ""}`);
		ctx.res.once("close", () => {
			const cur = recs.get(s);
			if (!cur || cur.stream !== ctx.res) return;
			cur.stream = void 0;
			cur.state = void 0;
			cur.commands = void 0;
			cur.fresh = true;
			failPending(s, "unavailable");
			o.log(`control stream closed session=${s}`);
			changed(s);
			o.onStreamClosed?.(s);
		});
		changed(s);
	});
	d.sock.post(new RegExp(`^/control/([A-Za-z0-9._:@-]{1,200})/result$`), async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const id = ctx.match[1];
		const bad = () => send(ctx.res, 400, {
			error: "bad_request",
			message: "session and ok are required; ok:false needs error.code"
		});
		if (typeof b.session !== "string" || typeof b.ok !== "boolean") return bad();
		const err = b.error;
		if (!b.ok && (!err || typeof err.code !== "string" || !(err.code in CONTROL_ERROR_STATUS))) return bad();
		const p = pending.get(id);
		if (!p || p.session !== b.session) return send(ctx.res, 200, {
			ok: true,
			accepted: false
		});
		clearTimeout(p.timer);
		pending.delete(id);
		p.resolve({
			kind: "result",
			result: b
		});
		send(ctx.res, 200, {
			ok: true,
			accepted: true
		});
	});
	d.sock.post("/controls", async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const st = b.state;
		const m = st?.mode;
		if (typeof b.session !== "string" || !isSessionId(b.session) || !st || typeof st !== "object" || typeof st.rev !== "number" || !STATUSES.includes(st.status) || !m || !isMode(m.value) || typeof st.cwd !== "string" || !st.model || !st.effort) return send(ctx.res, 400, {
			error: "bad_request",
			message: "session and a controls state are required"
		});
		send(ctx.res, 200, {
			ok: true,
			changed: applyState(b.session, st)
		});
	});
	d.sock.post("/commands", async (ctx) => {
		d.touch();
		const b = await o.jsonBody(ctx);
		if (!b) return;
		if (typeof b.session !== "string" || !isSessionId(b.session) || !Array.isArray(b.commands)) return send(ctx.res, 400, {
			error: "bad_request",
			message: "session and commands are required"
		});
		const list = [];
		for (const c of b.commands) {
			if (!c || typeof c.name !== "string" || !c.name || typeof c.source !== "string" || !SOURCES.includes(c.source)) continue;
			list.push({
				name: c.name,
				description: typeof c.description === "string" ? c.description : "",
				source: c.source,
				...typeof c.plugin === "string" ? { plugin: c.plugin } : {}
			});
		}
		const r = rec(b.session);
		const rev = hash(JSON.stringify(list));
		r.commands = {
			list,
			rev,
			at: now()
		};
		send(ctx.res, 200, {
			ok: true,
			rev
		});
	});
	const known = async (s) => !!await o.store.index(s) || recs.has(s);
	const optBody = async (ctx) => {
		const chunks = [];
		for await (const c of ctx.req) chunks.push(c);
		const t = Buffer.concat(chunks).toString("utf8");
		if (!t.trim()) return {};
		try {
			const v = JSON.parse(t);
			if (v && typeof v === "object" && !Array.isArray(v)) return v;
		} catch {}
		send(ctx.res, 400, {
			error: "bad_request",
			message: "bad json"
		});
	};
	const pub = (s, session) => s ? publicControls(s, home, session ? recs.get(session)?.epoch : void 0) : void 0;
	const errBody = (code, message, state, session) => ({
		error: code,
		message,
		...state ? { state: pub(state, session) } : {}
	});
	/** Request ids de-duplicate a retried write: the same id on the same route answers what the first did (a 503/504 is not replayed). */
	const seen = /* @__PURE__ */ new Map();
	const dedup = (ctx, scope, run) => {
		const rid = String(ctx.req.headers["x-request-id"] ?? "");
		if (!REQUEST_ID.test(rid)) return run();
		const key = `${scope}\0${rid}`;
		const t = now();
		for (const [k, v] of seen) if (t - v.at > DEDUP_MS) seen.delete(k);
		const had = seen.get(key);
		if (had) return had.out;
		const out = run();
		seen.set(key, {
			at: t,
			out
		});
		while (seen.size > DEDUP_MAX) seen.delete(seen.keys().next().value);
		out.then((r) => {
			if (r.status === 503 || r.status === 504) seen.delete(key);
		}, () => seen.delete(key));
		return out;
	};
	const fmt = (op, v = {}) => `control ${op}${(op === "mode" || op === "model") && typeof v.value === "string" ? ` value=${v.value}` : ""}${v.confirm ? " confirm=true" : ""}${v.from ? ` from=${v.from}` : ""}`;
	/** Relay one request and map the mod's answer to the page's status and body (D2). */
	async function run(session, op, args, meta) {
		const t0 = Date.now();
		const before = recs.get(session)?.state?.mode.value;
		const out = await relay(session, op, args);
		let status, body, outcome, after = before;
		if (out.kind !== "result") {
			const code = out.kind;
			status = CONTROL_ERROR_STATUS[code];
			body = errBody(code, code === "timeout" ? "the session did not answer in time" : "the session cannot be controlled right now");
			outcome = `error:${code}`;
		} else if (out.result.ok) {
			if (out.result.state) applyState(session, out.result.state);
			after = recs.get(session)?.state?.mode.value ?? after;
			status = 200;
			body = op === "stop" || op === "stop-agent" ? { result: out.result.result } : {
				result: out.result.result,
				state: pub(recs.get(session)?.state, session)
			};
			outcome = String(out.result.result);
		} else {
			const e = out.result.error;
			if (out.result.state) applyState(session, out.result.state);
			status = CONTROL_ERROR_STATUS[e.code];
			body = errBody(e.code, e.message ?? e.code, recs.get(session)?.state, session);
			outcome = `error:${e.code}`;
		}
		const modeNote = op === "mode" ? ` mode=${before ?? "?"}->${after ?? "?"}` : "";
		o.log(`${fmt(op, meta)} session=${session}${modeNote} result=${outcome} in ${Date.now() - t0} ms`);
		return {
			status,
			body
		};
	}
	d.tcp.get(new RegExp(`^/api/s/${SID}/controls$`), async (ctx) => {
		if (!o.guard(ctx, false)) return;
		const id = ctx.match[1];
		if (!await known(id)) return send(ctx.res, 404, "not found");
		send(ctx.res, 200, view(id));
	});
	d.tcp.post(new RegExp(`^/api/s/${SID}/stop$`), async (ctx) => {
		if (!o.guard(ctx, true)) return;
		const id = ctx.match[1];
		const b = await optBody(ctx);
		if (!b) return;
		if (b.from !== void 0 && b.from !== "desktop" && b.from !== "phone") return send(ctx.res, 400, errBody("bad_value", "from must be desktop or phone"));
		if (!await known(id)) return send(ctx.res, 404, "not found");
		const from = b.from;
		const r = await dedup(ctx, `${id}\0stop`, () => run(id, "stop", from ? { from } : {}, { from }));
		send(ctx.res, r.status, r.body);
	});
	d.tcp.post(new RegExp(`^/api/s/${SID}/agents/([^/]+)/stop$`), async (ctx) => {
		if (!o.guard(ctx, true)) return;
		const id = ctx.match[1];
		const agent = agentIdOf(ctx.match[2]);
		if (!agent) return send(ctx.res, 400, errBody("bad_value", "bad agent id"));
		const b = await optBody(ctx);
		if (!b) return;
		if (b.from !== void 0 && b.from !== "desktop" && b.from !== "phone") return send(ctx.res, 400, errBody("bad_value", "from must be desktop or phone"));
		if (!await known(id)) return send(ctx.res, 404, "not found");
		const sum = await o.store.agentSummary(id, agent);
		if (!sum) return send(ctx.res, 404, errBody("not_found", "this agent is not known to the session"));
		const from = b.from;
		if (sum.statusOnly) {
			o.log(`${fmt("stop-agent", { from })} session=${id} result=refused:unsupported`);
			return send(ctx.res, 409, errBody("unsupported", "steps and stop are not available for this agent"));
		}
		if (!live(recs.get(id))) {
			o.log(`${fmt("stop-agent", { from })} session=${id} result=refused:unavailable`);
			return send(ctx.res, 503, errBody("unavailable", "the session cannot be controlled right now"));
		}
		const r = await dedup(ctx, `${id}\0stop-agent\0${agent}`, () => run(id, "stop-agent", {
			agent,
			...from ? { from } : {}
		}, { from }));
		send(ctx.res, r.status, r.body);
	});
	d.tcp.post(new RegExp(`^/api/s/${SID}/controls$`), async (ctx) => {
		if (!o.guard(ctx, true)) return;
		const id = ctx.match[1];
		const b = await o.jsonBody(ctx);
		if (!b) return;
		const p = parseControlsBody(b);
		if (!p.ok) return send(ctx.res, 400, errBody("bad_value", p.message));
		if (!await known(id)) return send(ctx.res, 404, "not found");
		const { key, value, from } = p.body;
		const confirm = p.body.key === "mode" && p.body.confirm === true;
		if (!live(recs.get(id))) {
			o.log(`${fmt(key, {
				value,
				confirm,
				from
			})} session=${id} result=refused:unavailable`);
			return send(ctx.res, 503, errBody("unavailable", "the session cannot be controlled right now"));
		}
		if (p.body.key === "mode" && needsConfirm(p.body.value) && !confirm) {
			o.log(`${fmt(key, {
				value,
				from
			})} session=${id} result=refused:confirm_required`);
			return send(ctx.res, 409, errBody("confirm_required", `${p.body.value} needs confirmation`, recs.get(id)?.state, id));
		}
		const args = {
			value,
			...confirm ? { confirm: true } : {},
			...from ? { from } : {}
		};
		const r = await dedup(ctx, `${id}\0${key}`, () => run(id, key, args, {
			value,
			confirm,
			from
		}));
		send(ctx.res, r.status, r.body);
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/commands$`), async (ctx) => {
		if (!o.guard(ctx, false)) return;
		const id = ctx.match[1];
		if (!await known(id)) return send(ctx.res, 404, "not found");
		const r = recs.get(id);
		if (!live(r)) return send(ctx.res, 503, errBody("unavailable", "the session cannot be controlled right now"));
		if (!r.commands || now() - r.commands.at > 3e4) {
			r.refresh ??= relay(id, "commands", {}, o.commandsWaitMs ?? 1e3).finally(() => {
				r.refresh = void 0;
			});
			await r.refresh;
		}
		const c = recs.get(id)?.commands;
		if (!c) return send(ctx.res, 503, errBody("unavailable", "the command list is not available yet"));
		const body = {
			rev: c.rev,
			commands: c.list
		};
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body: JSON.stringify(body),
			cache: "no-cache",
			etag: `"${c.rev}"`
		});
	});
	d.closed.then(() => {
		for (const p of pending.values()) clearTimeout(p.timer);
		pending.clear();
		for (const r of recs.values()) r.stream?.end();
	});
	return {
		view,
		state: (s) => recs.get(s)?.state,
		available: (s) => live(recs.get(s)),
		relay
	};
}
// src/daemon/paths.ts
var INDEX_CAP = 1e5;
var GIT_TIMEOUT_MS = 5e3;
var GIT_MAX_BUFFER = 67108864;
var WALK_SKIP = /* @__PURE__ */ new Set([".git", "node_modules"]);
var IndexBuilder = class {
	idx = {
		paths: [],
		lower: [],
		dir: [],
		base: [],
		truncated: false
	};
	dirs = /* @__PURE__ */ new Set();
	get full() {
		return this.idx.paths.length >= INDEX_CAP;
	}
	push(p, dir) {
		this.idx.paths.push(p);
		this.idx.lower.push(p.toLowerCase());
		this.idx.dir.push(dir);
		this.idx.base.push(p.lastIndexOf("/") + 1);
	}
	cut() {
		this.idx.truncated = true;
		return false;
	}
	/** Adds the directories above `p` (not yet seen), then `p`. False when the cap stopped it. */
	add(p, dir) {
		if (!p || p.startsWith("/") || p.split("/").some((s) => s === "..")) return true;
		for (let i = p.indexOf("/"); i !== -1; i = p.indexOf("/", i + 1)) {
			const d = p.slice(0, i);
			if (!this.dirs.has(d)) {
				if (this.full) return this.cut();
				this.dirs.add(d);
				this.push(d, true);
			}
		}
		if (dir) {
			if (this.dirs.has(p)) return true;
			this.dirs.add(p);
		}
		if (this.full) return this.cut();
		this.push(p, dir);
		return true;
	}
};
function gitList(cwd) {
	return new Promise((resolve) => {
		execFile("git", [
			"-C",
			cwd,
			"ls-files",
			"-z",
			"--cached",
			"--others",
			"--exclude-standard"
		], {
			timeout: GIT_TIMEOUT_MS,
			maxBuffer: GIT_MAX_BUFFER,
			encoding: "utf8",
			windowsHide: true
		}, (err, stdout) => {
			if (!err) return resolve({
				out: stdout,
				partial: false
			});
			if (err.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" && stdout) return resolve({
				out: stdout,
				partial: true
			});
			resolve(void 0);
		});
	});
}
/** A breadth-first walk that follows no symlink, skips `.git` and `node_modules`, and stops at depth 12 and at the cap. */
async function walk(root) {
	const b = new IndexBuilder();
	let level = [""];
	for (let depth = 0; level.length && depth < 12; depth++) {
		const next = [];
		for (const rel of level) {
			let ents;
			try {
				ents = await readdir(path.join(root, rel), { withFileTypes: true });
			} catch (e) {
				if (depth === 0) throw e;
				continue;
			}
			ents.sort((x, y) => x.name < y.name ? -1 : x.name > y.name ? 1 : 0);
			for (const e of ents) {
				if (WALK_SKIP.has(e.name)) continue;
				const p = rel ? `${rel}/${e.name}` : e.name;
				const r = path.relative(root, path.join(root, p));
				if (r.startsWith("..") || path.isAbsolute(r)) continue;
				const isDir = e.isDirectory();
				if (!b.add(p, isDir)) return b.idx;
				if (isDir) next.push(p);
			}
		}
		level = next;
	}
	return b.idx;
}
/** Lists a workspace: git first (tracked plus untracked-not-ignored), the bounded walk otherwise. Throws when `root` can't be read at all. */
async function buildIndex(root) {
	const g = await gitList(root);
	if (!g) return walk(root);
	const b = new IndexBuilder();
	if (g.partial) b.idx.truncated = true;
	const out = g.out;
	let start = 0;
	while (start < out.length) {
		let end = out.indexOf("\0", start);
		if (end === -1) {
			if (g.partial) break;
			end = out.length;
		}
		if (!b.add(out.slice(start, end), false)) break;
		start = end + 1;
	}
	return b.idx;
}
/**
* One index per root, built once and shared by concurrent queries. An index older than `staleMs` is served while a rebuild
* runs, so typing never waits on git. It is dropped when the session's edited files change (`editedKey`) and after `idleMs`
* unused.
*/
var PathCache = class {
	m = /* @__PURE__ */ new Map();
	now;
	staleMs;
	idleMs;
	build;
	constructor(o = {}) {
		this.now = o.now ?? Date.now;
		this.staleMs = o.staleMs ?? 1e4;
		this.idleMs = o.idleMs ?? 6e5;
		this.build = o.build ?? buildIndex;
	}
	/** Throws when the root can't be listed and there is no older index. */
	async get(root, editedKey = "") {
		const t = this.now();
		this.sweep(t);
		let e = this.m.get(root);
		if (e && e.editedKey !== editedKey) {
			this.m.delete(root);
			e = void 0;
		}
		if (!e) {
			e = {
				builtAt: 0,
				lastUsed: t,
				editedKey
			};
			this.m.set(root, e);
		}
		e.lastUsed = t;
		if (!e.index) {
			await this.start(root, e);
			if (!e.index) {
				this.m.delete(root);
				return this.build(root);
			}
		} else if (t - e.builtAt > this.staleMs && !e.building) this.start(root, e);
		return e.index;
	}
	start(root, e) {
		e.building ??= this.build(root).then((i) => {
			e.index = i;
			e.builtAt = this.now();
		}, () => {
			e.builtAt = this.now();
		}).finally(() => {
			e.building = void 0;
		});
		return e.building;
	}
	drop(root) {
		this.m.delete(root);
	}
	sweep(t = this.now()) {
		for (const [k, e] of this.m) if (t - e.lastUsed > this.idleMs) this.m.delete(k);
	}
	has(root) {
		return this.m.has(root);
	}
	/** every build in flight has finished */
	async whenIdle() {
		await Promise.all([...this.m.values()].map((e) => e.building));
	}
};
var SEP = /* @__PURE__ */ new Set([
	"/",
	"_",
	"-",
	".",
	" "
]);
function subsequence(s, from, q) {
	const pos = [];
	let at = from;
	for (let i = 0; i < q.length; i++) {
		at = s.indexOf(q[i], at);
		if (at === -1) return void 0;
		pos.push(at++);
	}
	return pos;
}
var run = (at, n) => Array.from({ length: n }, (_, i) => at + i);
/** Score a path for a lowercase query; undefined when the query's characters don't occur in order. */
function scorePath(p, lower, base, q) {
	let inBase = true;
	let pos;
	const sub = lower.indexOf(q, base);
	if (sub !== -1) pos = run(sub, q.length);
	else if (!(pos = subsequence(lower, base, q))) {
		inBase = false;
		const whole = lower.indexOf(q);
		pos = whole !== -1 ? run(whole, q.length) : subsequence(lower, 0, q);
		if (!pos) return void 0;
	}
	let score = inBase ? 4e3 : 0;
	if (pos.length > 1 && pos[pos.length - 1] - pos[0] === pos.length - 1) score += 1e3;
	for (let i = 0; i < pos.length; i++) {
		const at = pos[i];
		if (i > 0 && at === pos[i - 1] + 1) score += 40;
		const prev = at > 0 ? p[at - 1] : "/";
		const c = p[at];
		if (SEP.has(prev) || c !== c.toLowerCase() && prev === prev.toLowerCase()) score += 25;
	}
	if (pos[0] === base) score += 100;
	return score;
}
function clampLimit(raw) {
	const n = raw === null || raw === void 0 || raw === "" ? NaN : Number(raw);
	if (!Number.isFinite(n)) return 50;
	return Math.min(100, Math.max(1, Math.floor(n)));
}
/**
* The session's edited files as paths relative to `root`, the newest-edited first; anything outside the root is dropped.
* (`files` is in first-edit order, so the last entry leads.)
*/
function relativeEdited(root, files) {
	const out = [];
	for (const f of files) {
		const rel = path.isAbsolute(f.path) ? path.relative(root, f.path) : path.normalize(f.path);
		if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) continue;
		out.push(rel.split(path.sep).join("/"));
	}
	return out.reverse();
}
/**
* Rank the index for `q`. Order: score (base-name over directory matches, contiguous over scattered), then edited files, then
* shorter paths, then alphabetical. An empty query gives the edited files (newest first), then the top-level entries,
* directories first. `edited` is relative paths, newest first.
*/
function queryIndex(ix, qRaw, limit, edited = []) {
	const editedSet = new Set(edited);
	const item = (i) => ({
		path: ix.paths[i],
		dir: ix.dir[i],
		...!ix.dir[i] && editedSet.has(ix.paths[i]) ? { edited: true } : {}
	});
	const q = qRaw.toLowerCase();
	if (!q) {
		const at = /* @__PURE__ */ new Map();
		for (let i = 0; i < ix.paths.length; i++) if (!ix.dir[i] && editedSet.has(ix.paths[i])) at.set(ix.paths[i], i);
		const items = [];
		const shown = /* @__PURE__ */ new Set();
		for (const p of edited) {
			const i = at.get(p);
			if (i !== void 0 && items.length < limit) {
				items.push(item(i));
				shown.add(i);
			}
		}
		const top = [];
		for (let i = 0; i < ix.paths.length; i++) if (ix.base[i] === 0 && !shown.has(i)) top.push(i);
		top.sort((a, b) => ix.dir[a] === ix.dir[b] ? ix.paths[a] < ix.paths[b] ? -1 : 1 : ix.dir[a] ? -1 : 1);
		for (const i of top) {
			if (items.length >= limit) break;
			items.push(item(i));
		}
		return {
			items,
			truncated: ix.truncated
		};
	}
	const better = (a, b) => a.score !== b.score ? a.score > b.score : a.edited !== b.edited ? a.edited : a.len !== b.len ? a.len < b.len : ix.paths[a.i] < ix.paths[b.i];
	const best = [];
	const last = q[q.length - 1];
	for (let i = 0; i < ix.paths.length; i++) {
		const lower = ix.lower[i];
		if (!lower.includes(last)) continue;
		const score = scorePath(ix.paths[i], lower, ix.base[i], q);
		if (score === void 0) continue;
		const c = {
			i,
			score,
			edited: !ix.dir[i] && editedSet.has(ix.paths[i]),
			len: ix.paths[i].length
		};
		if (best.length === limit && !better(c, best[limit - 1])) continue;
		let lo = 0, hi = best.length;
		while (lo < hi) {
			const mid = lo + hi >> 1;
			if (better(best[mid], c)) lo = mid + 1;
			else hi = mid;
		}
		best.splice(lo, 0, c);
		if (best.length > limit) best.pop();
	}
	return {
		items: best.map((b) => item(b.i)),
		truncated: ix.truncated
	};
}
// src/daemon/paths-routes.ts
function registerPaths(d, o) {
	const roots = /* @__PURE__ */ new Map();
	const cache = o.cache ?? new PathCache();
	const home = o.home ?? os.homedir();
	d.tcp.get(new RegExp(`^/api/s/([A-Za-z0-9][A-Za-z0-9._-]{0,127})/paths$`), async (ctx) => {
		if (!o.guard(ctx, false)) return;
		const id = ctx.match[1];
		if (!isSessionId(id)) return send(ctx.res, 404, "not found");
		const q = ctx.url.searchParams.get("q") ?? "";
		if (q.length > 256) return send(ctx.res, 400, {
			error: "bad_request",
			message: `q is at most 256 characters`
		});
		const idx = await o.store.index(id);
		if (!idx) return send(ctx.res, 404, "not found");
		const root = roots.get(id);
		if (!root) return send(ctx.res, 503, {
			error: "unavailable",
			message: "workspace unavailable"
		});
		const edited = relativeEdited(root, idx.files);
		let index;
		try {
			index = await cache.get(root, edited.join("\n"));
		} catch {
			return send(ctx.res, 503, {
				error: "unavailable",
				message: "workspace unavailable"
			});
		}
		const r = queryIndex(index, q, clampLimit(ctx.url.searchParams.get("limit")), edited);
		const body = {
			root: tildePath(root, home),
			items: r.items,
			truncated: r.truncated
		};
		send(ctx.res, 200, body);
	});
	return {
		cache,
		setRoot: (s, cwd) => {
			if (isSessionId(s) && cwd.startsWith("/")) roots.set(s, cwd);
		},
		clearRoot: (s) => {
			roots.delete(s);
		},
		rootOf: (s) => roots.get(s)
	};
}
// src/daemon/sniff.ts
var u16be = (b, i) => b.readUInt16BE(i);
var u16le = (b, i) => b.readUInt16LE(i);
var ascii = (b, s, e) => b.toString("latin1", s, e);
function png(b) {
	if (b.length >= 24 && ascii(b, 12, 16) === "IHDR") return {
		width: b.readUInt32BE(16),
		height: b.readUInt32BE(20)
	};
	return {};
}
function gif(b) {
	return b.length >= 10 ? {
		width: u16le(b, 6),
		height: u16le(b, 8)
	} : {};
}
function jpeg(b) {
	let i = 2;
	while (i + 4 <= b.length) {
		if (b[i] !== 255) return {};
		const m = b[i + 1];
		if (m === 255) {
			i++;
			continue;
		}
		if (m === 1 || m >= 208 && m <= 217) {
			i += 2;
			continue;
		}
		if (m === 218) return {};
		const len = u16be(b, i + 2);
		if (m >= 192 && m <= 207 && m !== 196 && m !== 200 && m !== 204) return i + 9 <= b.length ? {
			height: u16be(b, i + 5),
			width: u16be(b, i + 7)
		} : {};
		i += 2 + len;
	}
	return {};
}
function webp(b) {
	if (b.length < 30) return {};
	const type = ascii(b, 12, 16);
	const d = 20;
	if (type === "VP8 " && b[23] === 157 && b[24] === 1 && b[25] === 42) return {
		width: u16le(b, 26) & 16383,
		height: u16le(b, 28) & 16383
	};
	if (type === "VP8L" && b[d] === 47) return {
		width: 1 + (b[21] | (b[22] & 63) << 8),
		height: 1 + (b[22] >> 6 | b[23] << 2 | (b[24] & 15) << 10)
	};
	if (type === "VP8X") return {
		width: 1 + (b[24] | b[25] << 8 | b[26] << 16),
		height: 1 + (b[27] | b[28] << 8 | b[29] << 16)
	};
	return {};
}
var HEIC_BRANDS = /* @__PURE__ */ new Set([
	"heic",
	"heix",
	"hevc",
	"hevx",
	"heim",
	"heis",
	"hevm",
	"hevs",
	"mif1",
	"msf1"
]);
function sniff(b) {
	if (b.length === 0) return {
		ok: false,
		reason: "empty",
		message: "The file is empty."
	};
	const has = (...bytes) => b.length >= bytes.length && bytes.every((x, i) => b[i] === x);
	if (has(137, 80, 78, 71, 13, 10, 26, 10)) return {
		ok: true,
		kind: "image",
		mediaType: "image/png",
		ext: "png",
		...png(b)
	};
	if (has(255, 216, 255)) return {
		ok: true,
		kind: "image",
		mediaType: "image/jpeg",
		ext: "jpg",
		...jpeg(b)
	};
	if (b.length >= 6 && (ascii(b, 0, 6) === "GIF87a" || ascii(b, 0, 6) === "GIF89a")) return {
		ok: true,
		kind: "image",
		mediaType: "image/gif",
		ext: "gif",
		...gif(b)
	};
	if (b.length >= 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP") return {
		ok: true,
		kind: "image",
		mediaType: "image/webp",
		ext: "webp",
		...webp(b)
	};
	if (b.length >= 5 && ascii(b, 0, 5) === "%PDF-") return {
		ok: true,
		kind: "pdf",
		mediaType: "application/pdf",
		ext: "pdf"
	};
	if (b.length >= 12 && ascii(b, 4, 8) === "ftyp") {
		if (HEIC_BRANDS.has(ascii(b, 8, 12))) return {
			ok: true,
			kind: "image",
			mediaType: "image/heic",
			ext: "heic",
			heic: true
		};
		return {
			ok: false,
			reason: "binary",
			message: "This kind of file cannot be attached. Claude can read images, PDFs and text."
		};
	}
	if (has(255, 254) || has(254, 255)) return {
		ok: false,
		reason: "utf16",
		message: "UTF-16 text is not supported; save it as UTF-8."
	};
	if (!b.includes(0)) try {
		new TextDecoder("utf-8", { fatal: true }).decode(b);
		return {
			ok: true,
			kind: "text",
			mediaType: "text/plain",
			ext: "txt"
		};
	} catch {}
	return {
		ok: false,
		reason: "binary",
		message: "This kind of file cannot be attached. Claude can read images, PDFs and text."
	};
}
// src/daemon/attachments.ts
var MiB = 1048576;
var LIMITS = {
	file: 20 * MiB,
	session: 200 * MiB,
	global: 2048 * MiB,
	perSend: 10,
	unsentMs: 864e5,
	sentMs: 2592e6,
	tmpMs: 36e5
};
/** how much of an oversized body is read and thrown away so the client gets its answer instead of a reset */
var DRAIN = 64 * MiB;
/** Answered as `{ error: code, message, reason? }` with `status`. */
var AttachmentError = class extends Error {
	status;
	code;
	reason;
	constructor(status, code, message, reason) {
		super(message);
		this.status = status;
		this.code = code;
		this.reason = reason;
	}
	body() {
		return {
			error: this.code,
			message: this.message,
			...this.reason ? { reason: this.reason } : {}
		};
	}
};
var HeicError = class extends Error {
	why;
	constructor(why) {
		super(`heic ${why}`);
		this.why = why;
	}
};
var SIPS = "/usr/bin/sips";
/** macOS `sips` with a fixed argv (no shell) and a timeout. */
function sipsConverter(sips = SIPS, timeoutMs = 2e4) {
	return async (input) => {
		if (!existsSync(sips)) throw new HeicError("absent");
		const dir = await mkdtemp(join(tmpdir(), "mdp-heic-"));
		try {
			const src = join(dir, "in.heic"), out = join(dir, "out.jpg");
			await writeFile(src, input, { mode: 384 });
			await new Promise((resolve, reject) => {
				execFile(sips, [
					"-s",
					"format",
					"jpeg",
					src,
					"--out",
					out
				], {
					timeout: timeoutMs,
					killSignal: "SIGKILL",
					windowsHide: true
				}, (err) => {
					if (!err) return resolve();
					reject(new HeicError(err.killed ? "timeout" : "failed"));
				});
			});
			return await readFile(out);
		} catch (e) {
			throw e instanceof HeicError ? e : new HeicError("failed");
		} finally {
			await rm(dir, {
				recursive: true,
				force: true
			});
		}
	};
}
var EXT = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/gif": "gif",
	"image/webp": "webp",
	"application/pdf": "pdf",
	"text/plain": "txt"
};
var ATTACHMENT_ID = /^[0-9a-f]{32}$/;
var Attachments = class {
	limits;
	now;
	convert;
	chains = /* @__PURE__ */ new Map();
	sweeping;
	store;
	constructor(store, opts = {}) {
		this.store = store;
		this.limits = {
			...LIMITS,
			...opts.limits
		};
		this.now = opts.now ?? Date.now;
		this.convert = opts.convertHeic ?? sipsConverter();
	}
	dir(sid) {
		return join(this.store.dir(sid), "attachments");
	}
	/** absolute path of the stored file of an entry */
	pathOf(sid, e) {
		return join(this.dir(sid), `${e.id}.${EXT[e.mediaType] ?? "bin"}`);
	}
	/** run `fn` after everything queued before it for the session */
	chain(sid, fn) {
		const run = (this.chains.get(sid) ?? Promise.resolve()).then(fn);
		const tail = run.catch(() => {});
		this.chains.set(sid, tail);
		tail.then(() => {
			if (this.chains.get(sid) === tail) this.chains.delete(sid);
		});
		return run;
	}
	async readManifest(sid) {
		try {
			const v = JSON.parse(await readFile(join(this.dir(sid), "manifest.json"), "utf8"));
			return Array.isArray(v?.entries) ? v.entries : [];
		} catch {
			return [];
		}
	}
	async writeManifest(sid, entries) {
		const file = join(this.dir(sid), "manifest.json");
		const tmp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
		await writeFile(tmp, JSON.stringify({ entries }), { mode: 384 });
		await rename(tmp, file);
	}
	/**
	* Store one upload. `body` is the request's byte stream: it is written to a temp file while hashed and counted, sniffed,
	* converted when HEIC, then renamed into place (or discarded when the bytes are already stored). Throws AttachmentError;
	* a refused upload leaves nothing stored.
	*/
	async put(sid, rawName, body) {
		if (!await this.store.has(sid)) throw new AttachmentError(404, "not_found", "Unknown session.");
		const dir = this.dir(sid);
		await mkdir(dir, {
			recursive: true,
			mode: 448
		});
		await chmod(dir, 448).catch(() => {});
		const tmp = join(dir, `.tmp-${randomBytes(8).toString("hex")}`);
		try {
			const fh = await open(tmp, "w", 384);
			const hash = createHash("sha256");
			let size = 0, over = false;
			try {
				for await (const c of body) {
					size += c.length;
					if (size > this.limits.file) {
						over = true;
						if (size > this.limits.file + DRAIN) break;
						continue;
					}
					hash.update(c);
					await fh.write(c);
				}
			} finally {
				await fh.close();
			}
			if (over) throw new AttachmentError(413, "too_large", `That file is larger than the ${this.limits.file / MiB} MiB limit.`, "file_limit");
			let bytes = await readFile(tmp);
			let sniffed = sniff(bytes);
			let digest = hash.digest("hex");
			let name = sanitizeName(rawName);
			if (!sniffed.ok) throw new AttachmentError(415, "unsupported", sniffed.message, sniffed.reason);
			if (sniffed.heic) {
				try {
					bytes = await this.convert(bytes);
				} catch (e) {
					const why = e instanceof HeicError ? e.why : "failed";
					throw new AttachmentError(415, "unsupported", why === "absent" ? "HEIC is not supported here." : "The HEIC photo could not be converted.", why === "absent" ? "heic_unsupported" : "heic_failed");
				}
				sniffed = sniff(bytes);
				if (!sniffed.ok || sniffed.heic || sniffed.mediaType !== "image/jpeg") throw new AttachmentError(415, "unsupported", "The HEIC photo could not be converted.", "heic_failed");
				await writeFile(tmp, bytes, { mode: 384 });
				digest = createHash("sha256").update(bytes).digest("hex");
				name = sanitizeName(name.replace(/\.(heic|heif)$/i, ".jpg"));
			}
			const id = digest.slice(0, 32);
			const { kind, mediaType, ext } = sniffed;
			const entry = {
				id,
				name,
				kind,
				mediaType,
				size: bytes.length,
				...sniffed.width && sniffed.height ? {
					width: sniffed.width,
					height: sniffed.height
				} : {},
				uploadedAt: this.now()
			};
			return await this.chain(sid, async () => {
				const entries = await this.readManifest(sid);
				const final = join(dir, `${id}.${ext}`);
				const have = entries.find((e) => e.id === id);
				if (have && existsSync(final)) {
					have.uploadedAt = entry.uploadedAt;
					await this.writeManifest(sid, entries);
					return pub(have);
				}
				if (entries.reduce((n, e) => n + e.size, 0) + entry.size > this.limits.session) throw new AttachmentError(413, "quota", `This session's attachments would pass ${this.limits.session / MiB} MiB.`, "session_quota");
				await rename(tmp, final);
				await this.writeManifest(sid, [...entries.filter((e) => e.id !== id), entry]);
				return pub(entry);
			});
		} finally {
			await rm(tmp, { force: true });
		}
	}
	/** The entry and the path of its file, when both exist. */
	async get(sid, id) {
		if (!ATTACHMENT_ID.test(id)) return void 0;
		const entry = (await this.readManifest(sid)).find((e) => e.id === id);
		if (!entry) return void 0;
		const file = this.pathOf(sid, entry);
		return existsSync(file) ? {
			entry,
			file
		} : void 0;
	}
	/** The entries (with their paths) for a send's ids, in order and without repeats; throws on any that this session does not have. */
	async resolve(sid, ids) {
		const entries = await this.readManifest(sid);
		const out = [];
		const missing = [];
		for (const id of new Set(ids)) {
			const e = entries.find((x) => x.id === id);
			const path = e && this.pathOf(sid, e);
			if (e && path && existsSync(path)) out.push({
				...e,
				path
			});
			else missing.push(id);
		}
		if (missing.length) throw new AttachmentError(400, "bad_request", `Unknown attachment${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.`, "unknown_attachment");
		return out;
	}
	/** A send carried these: they are kept for the sent retention from now. */
	async markSent(sid, ids) {
		await this.chain(sid, async () => {
			const entries = await this.readManifest(sid);
			const at = this.now();
			let changed = false;
			for (const e of entries) if (ids.includes(e.id)) {
				e.lastSentAt = at;
				changed = true;
			}
			if (changed) await this.writeManifest(sid, entries);
		});
	}
	/** The retention rules (D6). One sweep at a time. */
	sweep() {
		return this.sweeping ??= this.runSweep().finally(() => {
			this.sweeping = void 0;
		});
	}
	async runSweep() {
		const L = this.limits;
		const sent = [];
		let total = 0;
		for (const sid of await this.store.list()) await this.chain(sid, async () => {
			const dir = this.dir(sid);
			const names = await readdir(dir).catch(() => void 0);
			if (!names) return;
			const now = this.now();
			const entries = await this.readManifest(sid);
			const keep = [];
			const files = /* @__PURE__ */ new Set(["manifest.json"]);
			for (const e of entries) {
				const file = this.pathOf(sid, e);
				if ((e.lastSentAt === void 0 ? now - e.uploadedAt > L.unsentMs : now - e.lastSentAt > L.sentMs) || !existsSync(file)) {
					await rm(file, { force: true });
					continue;
				}
				keep.push(e);
				files.add(`${e.id}.${EXT[e.mediaType]}`);
			}
			for (const n of names) {
				if (files.has(n)) continue;
				const st = await stat(join(dir, n)).catch(() => void 0);
				if (!st) continue;
				if ((n.startsWith(".tmp-") || n.endsWith(".tmp")) && now - st.mtimeMs <= L.tmpMs) continue;
				await rm(join(dir, n), {
					recursive: true,
					force: true
				});
			}
			if (keep.length !== entries.length) await this.writeManifest(sid, keep);
			for (const e of keep) {
				total += e.size;
				if (e.lastSentAt !== void 0) sent.push({
					sid,
					id: e.id,
					at: e.lastSentAt,
					size: e.size
				});
			}
		});
		if (total <= L.global) return;
		sent.sort((a, b) => a.at - b.at);
		for (const s of sent) {
			if (total <= L.global) break;
			await this.chain(s.sid, async () => {
				const entries = await this.readManifest(s.sid);
				const e = entries.find((x) => x.id === s.id);
				if (!e) return;
				await rm(this.pathOf(s.sid, e), { force: true });
				await this.writeManifest(s.sid, entries.filter((x) => x.id !== s.id));
			});
			total -= s.size;
		}
	}
};
var pub = (e) => ({
	id: e.id,
	name: e.name,
	kind: e.kind,
	mediaType: e.mediaType,
	size: e.size,
	...e.width ? {
		width: e.width,
		height: e.height
	} : {}
});
// src/daemon/bridge-error.ts
var BridgeError = class BridgeError extends Error {
	code;
	data;
	constructor(code, message, data) {
		super(message);
		this.code = code;
		this.data = data;
	}
	static from(e) {
		return new BridgeError(e.code, e.message, e.data);
	}
};
// src/daemon/changes-view.ts
/** Lines of hunks an answer may still carry. */
var Budget = class {
	left;
	constructor(left) {
		this.left = left;
	}
	/** hunks cut to what the file limit and the budget allow; `omitted` when none is left */
	take(hunks, limit) {
		if (this.left <= 0 && hunks.length) return {
			hunks: [],
			omitted: true
		};
		const out = cutHunks(hunks, Math.min(limit, this.left));
		this.left -= hunkLines(out.hunks);
		return out;
	}
};
var isEditChange = (v) => {
	const c = v;
	return !!c && typeof c === "object" && c.v === 1 && typeof c.path === "string" && typeof c.call === "string" && !!validHunks(c.hunks) && Number.isInteger(c.add) && Number.isInteger(c.del) && (c.status === "added" || c.status === "modified");
};
/** The turn's edit changes in call order: recorded ones from their blob; reconstructed from input for a turn stored before the feature (D3). */
async function editsOf(turn, src) {
	const out = [];
	for (const it of turn.items) {
		if (it.kind !== "tools") continue;
		for (const c of it.calls) {
			if (c.status !== "done" || !EDIT_TOOLS.has(c.name)) continue;
			if (c.change) {
				let rec;
				try {
					rec = JSON.parse(await src.blob(c.change.ref) ?? "null");
				} catch {
					rec = void 0;
				}
				if (isEditChange(rec)) {
					out.push(rec);
					continue;
				}
			} else if (turn.recorded) continue;
			let input;
			try {
				input = JSON.parse(await src.blob(c.inRef) ?? "null");
			} catch {
				input = void 0;
			}
			if (!input || typeof input !== "object") continue;
			const ex = extractChange(c.name, input, void 0, c.id);
			if (ex) out.push(ex.change);
		}
	}
	return out;
}
var linesIn = (s) => s ? s.split("\n").length - (s.endsWith("\n") ? 1 : 0) : 0;
/** The diff already holds the whole file (so `ctx=all` would give nothing more). */
function whole(hunks, before) {
	const n = linesIn(before);
	if (n === 0) return true;
	const h = hunks[0];
	return hunks.length === 1 && !!h && h.oldStart <= 1 && h.oldStart + h.oldLines - 1 >= n;
}
/** Net diff of a file's edits (first `before` to last `after`) and whether something changed it between the edits (D4). */
async function net(edits, src, ctx) {
	const first = edits[0], last = edits.at(-1);
	let outside = false;
	for (let i = 1; i < edits.length; i++) {
		const a = edits[i - 1].after, b = edits[i].before;
		if (a && b && a !== b) outside = true;
	}
	const flag = outside ? { outside: true } : {};
	if (!first.before || !last.after) return {
		why: !first.before && first.noSnap || !last.after && last.noSnap ? "too-large" : "unknown",
		...flag
	};
	const [a, b] = await Promise.all([first.before === EMPTY ? "" : src.snap(first.before), last.after === EMPTY ? "" : src.snap(last.after)]);
	if (a === void 0 || b === void 0) return {
		why: "unknown",
		...flag
	};
	const d = diffText(a, b, ctx ?? 3, [first.before, last.after]);
	if (d === "too-different") return {
		why: "too-different",
		...flag
	};
	return {
		hunks: d,
		...flag,
		expandable: !ctx && d.length > 0 && !whole(d, a)
	};
}
var diffOf = (path, status, full, b, limit, expandable) => {
	const { add, del } = countHunks(full);
	const cut = b.take(full, limit);
	return {
		path,
		status,
		add,
		del,
		hunks: cut.hunks,
		...cut.truncated ? { truncated: cut.truncated } : {},
		...cut.omitted ? { omitted: true } : {},
		expandable: expandable && !cut.truncated
	};
};
async function editEntry(e, src, o, b, limit, agent) {
	let hunks = e.hunks;
	const snapshots = !!(e.before && e.after);
	if (o.ctx === "all" && snapshots) {
		const [x, y] = await Promise.all([e.before === EMPTY ? "" : src.snap(e.before), e.after === EMPTY ? "" : src.snap(e.after)]);
		const d = x !== void 0 && y !== void 0 ? diffText(x, y, "all", [e.before, e.after]) : "too-different";
		if (d !== "too-different") hunks = d;
	}
	const cut = b.take(hunks, limit);
	return {
		call: e.call,
		tool: e.tool,
		status: e.status,
		add: e.add,
		del: e.del,
		located: e.located,
		...e.cell ? { cell: e.cell } : {},
		...e.note ? { note: e.note } : {},
		...e.replaceAll ? { replaceAll: true } : {},
		...e.userModified ? { userModified: true } : {},
		...cut.omitted ? { omitted: true } : { hunks: cut.hunks },
		...cut.truncated ? { truncated: cut.truncated } : {},
		expandable: o.ctx !== "all" && snapshots && !cut.truncated,
		...agent ? { agent } : {}
	};
}
async function fileEntry(path, edits, src, o, b, limit, owner) {
	const status = edits[0].status;
	const n = await net(edits, src, o.ctx);
	const netDiff = n.hunks ? diffOf(path, status, n.hunks, b, limit, !!n.expandable) : null;
	const entries = [];
	for (const e of edits) entries.push(await editEntry(e, src, o, b, limit, owner?.get(e)));
	const counts = netDiff ?? {
		add: entries.reduce((s, e) => s + e.add, 0),
		del: entries.reduce((s, e) => s + e.del, 0)
	};
	return {
		path,
		status,
		add: counts.add,
		del: counts.del,
		net: netDiff,
		...n.why ? { netWhy: n.why } : {},
		...n.outside ? { outside: true } : {},
		edits: entries
	};
}
var budgets = (o) => {
	const hard = !!(o.full || o.ctx === "all");
	return {
		limit: hard ? LIMITS$1.hardLines : LIMITS$1.fileLines,
		budget: new Budget(hard && o.path ? LIMITS$1.hardLines : LIMITS$1.answerLines)
	};
};
/** `changes/t/<n>`: the files the turn's edit calls changed, in first-edit order; undefined when the turn does not exist. */
async function turnChanges(src, n, rev, o = {}) {
	const turn = await src.turn(n, rev);
	if (!turn) return void 0;
	const byPath = /* @__PURE__ */ new Map();
	for (const e of await editsOf(turn, src)) {
		if (o.path !== void 0 && e.path !== o.path) continue;
		byPath.set(e.path, [...byPath.get(e.path) ?? [], e]);
	}
	const { limit, budget } = budgets(o);
	const files = [];
	for (const [path, edits] of byPath) files.push(await fileEntry(path, edits, src, o, budget, limit));
	return {
		answer: {
			n: turn.n,
			rev: turn.rev,
			files
		},
		sealed: turn.sealed
	};
}
/**
* `changes/a/<id>` (subagent-view D9): one agent's changes, per run that changed files, in the shape of a turn's. The answer's line budget is
* shared by the runs, so it is as large as a turn's. `rev` is the agent's rev.
*/
async function agentChanges(id, rev, runs, src, o = {}) {
	const { limit, budget } = budgets(o);
	const out = [];
	for (const run of runs) {
		const byPath = /* @__PURE__ */ new Map();
		for (const e of await editsOf(run, src)) {
			if (o.path !== void 0 && e.path !== o.path) continue;
			byPath.set(e.path, [...byPath.get(e.path) ?? [], e]);
		}
		if (!byPath.size) continue;
		const files = [];
		for (const [path, edits] of byPath) files.push(await fileEntry(path, edits, src, o, budget, limit));
		out.push({
			k: run.n,
			rev: run.rev,
			files
		});
	}
	return {
		id,
		rev,
		runs: out
	};
}
/** `changes/file`: each turn's change to the file and the session net; `file` must come from the session's edited-files list. */
async function fileChanges(src, file, o = {}) {
	const { limit, budget } = budgets({
		...o,
		path: file.path
	});
	const all = [];
	const perTurn = [];
	const owner = /* @__PURE__ */ new Map();
	for (const n of file.turns) {
		const turn = await src.turn(n);
		if (!turn) continue;
		const edits = (await editsOf(turn, src)).filter((e) => e.path === file.path);
		for (const a of await src.agents?.(n) ?? []) for (const run of a.runs) for (const e of (await editsOf(run, src)).filter((x) => x.path === file.path)) {
			owner.set(e, a.agent);
			edits.push(e);
		}
		if (!edits.length) continue;
		perTurn.push({
			turn,
			edits
		});
		all.push(...edits);
	}
	let session = null;
	let sessionWhy;
	let outside = false;
	if (all.length) {
		const s = await net(all, src, o.ctx);
		outside = !!s.outside;
		if (s.hunks) session = diffOf(file.path, all[0].status, s.hunks, budget, limit, !!s.expandable);
		else sessionWhy = s.why;
	}
	const turnOpts = { path: file.path };
	const turnBudget = new Budget(LIMITS$1.answerLines);
	const turns = [];
	for (const { turn, edits } of perTurn) {
		const { path: _p, ...rest } = await fileEntry(file.path, edits, src, turnOpts, turnBudget, LIMITS$1.fileLines, owner);
		turns.push({
			n: turn.n,
			rev: turn.rev,
			...rest
		});
	}
	return {
		path: file.path,
		turns,
		session,
		...sessionWhy ? { sessionWhy } : {},
		...outside ? { outside: true } : {}
	};
}
// src/daemon/changes-routes.ts
var SID$2 = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
var MAX_PATH$1 = 4096;
var sourceOf = (store, id) => ({
	turn: (n, rev) => store.turn(id, n, rev),
	blob: async (h) => (await store.blob(id, h))?.toString("utf8"),
	snap: (h) => store.snap(id, h),
	agents: async (n) => {
		const out = [];
		for (const a of await store.agents(id)) if (a.turn === n && !a.statusOnly && a.edits) out.push({
			agent: a.id,
			runs: await store.agentRuns(id, a.id)
		});
		return out;
	}
});
/** The query keys the change routes take, checked: `full` only as `1`, `ctx` only as `all`. A string is an error answer. */
function options(url, needsPath) {
	const q = url.searchParams;
	const full = q.get("full"), ctx = q.get("ctx"), path = q.get("path");
	if (full !== null && full !== "1") return "full must be 1";
	if (ctx !== null && ctx !== "all") return "ctx must be all";
	if (path !== null && (!path || path.length > MAX_PATH$1 || path.includes("\0"))) return "bad path";
	if ((full !== null || ctx !== null) && path === null && needsPath) return "full and ctx need a path";
	return {
		...full ? { full: true } : {},
		...ctx ? { ctx: "all" } : {},
		...path !== null ? { path } : {}
	};
}
function registerChanges(d, o) {
	const { store } = o;
	const bad = (ctx, why) => send(ctx.res, 400, {
		error: "bad_request",
		message: why
	});
	d.tcp.get(new RegExp(`^/api/s/${SID$2}/changes/t/(\\d+)(?:\\.(\\d+))?$`), async (ctx) => {
		const id = ctx.match[1], n = Number(ctx.match[2]);
		const q = ctx.url.searchParams;
		const revQ = q.get("rev");
		if (revQ !== null && !/^\d+$/.test(revQ)) return bad(ctx, "bad rev");
		if (revQ !== null && ctx.match[3] !== void 0 && revQ !== ctx.match[3]) return bad(ctx, "rev given twice");
		const rev = revQ !== null ? Number(revQ) : ctx.match[3] !== void 0 ? Number(ctx.match[3]) : void 0;
		const opts = options(ctx.url, true);
		if (typeof opts === "string") return bad(ctx, opts);
		const idx = await store.index(id);
		if (!idx || n < 1 || n > idx.turnCount) return send(ctx.res, 404, "not found");
		const r = await turnChanges(sourceOf(store, id), n, rev, opts);
		if (!r) return send(ctx.res, 404, "not found");
		const body = JSON.stringify(r.answer);
		if (!r.sealed) return reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-store"
		});
		const query = [...q].filter(([k]) => k !== "rev").map(([k, v]) => `${k}=${v}`).sort().join("&");
		const etag = `"${r.answer.rev}${query ? `.${crypto.createHash("sha1").update(query).digest("hex").slice(0, 8)}` : ""}"`;
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: rev === void 0 ? "no-cache" : IMMUTABLE,
			etag
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID$2}/changes/a/([^/]+)$`), async (ctx) => {
		const id = ctx.match[1];
		const agent = agentIdOf(ctx.match[2]);
		if (!agent) return bad(ctx, "bad agent id");
		const q = ctx.url.searchParams;
		const revQ = q.get("rev");
		if (revQ !== null && !/^\d+$/.test(revQ)) return bad(ctx, "bad rev");
		const opts = options(ctx.url, true);
		if (typeof opts === "string") return bad(ctx, opts);
		const sum = await store.agentSummary(id, agent);
		if (!sum) return send(ctx.res, 404, "not found");
		const runs = sum.statusOnly ? [] : await store.agentRuns(id, agent);
		const body = JSON.stringify(await agentChanges(agent, sum.rev, runs, sourceOf(store, id), opts));
		if (!sum.sealed) return reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-store"
		});
		const query = [...q].filter(([k]) => k !== "rev").map(([k, v]) => `${k}=${v}`).sort().join("&");
		const etag = `"${sum.rev}${query ? `.${crypto.createHash("sha1").update(query).digest("hex").slice(0, 8)}` : ""}"`;
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: revQ !== null && Number(revQ) === sum.rev ? IMMUTABLE : "no-cache",
			etag
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID$2}/changes/file$`), async (ctx) => {
		const id = ctx.match[1];
		const path = ctx.url.searchParams.get("path");
		if (!path) return bad(ctx, "path is required");
		const opts = options(ctx.url, false);
		if (typeof opts === "string") return bad(ctx, opts);
		const idx = await store.index(id);
		const file = idx?.files.find((f) => f.path === path);
		if (!idx || !file) return send(ctx.res, 404, "not found");
		const body = JSON.stringify(await fileChanges(sourceOf(store, id), file, opts));
		const key = JSON.stringify([
			path,
			opts.ctx ?? null,
			file.turns.map((t) => idx.turns[t - 1]?.rev),
			(await store.agents(id)).filter((a) => a.turn !== void 0 && file.turns.includes(a.turn)).map((a) => [a.id, a.rev])
		]);
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-cache",
			etag: `"${crypto.createHash("sha1").update(key).digest("hex").slice(0, 16)}"`
		});
	});
}
// src/daemon/git-parse.ts
var RAW = /^:\d+ \d+ [0-9a-f]+ [0-9a-f]+ ([A-Z])\d*$/;
var NUM = /^(\d+|-)\t(\d+|-)\t([\s\S]*)$/;
var STATUS = {
	A: "added",
	D: "deleted",
	M: "modified",
	T: "modified",
	U: "modified",
	R: "renamed",
	C: "added"
};
/**
* The tracked part of the summary from `git diff --raw --numstat -z -M <base>`: raw records first (`:<modes> <shas> <status>\0path\0`,
* two paths for a rename), then numstat records (`add\tdel\tpath\0`, or `add\tdel\t\0old\0new\0` for a rename). `partial` drops a
* record cut by an output limit.
*/
function parseRaw(out, partial = false) {
	const tok = out.split("\0");
	if (partial || tok.at(-1) === "") tok.pop();
	const files = [];
	const byPath = /* @__PURE__ */ new Map();
	let i = 0;
	while (i < tok.length) {
		const t = tok[i];
		const raw = RAW.exec(t);
		if (raw) {
			const letter = raw[1];
			const two = letter === "R" || letter === "C";
			const a = tok[i + 1], b = two ? tok[i + 2] : void 0;
			i += two ? 3 : 2;
			if (a === void 0 || two && b === void 0) break;
			const f = {
				path: two ? b : a,
				...two && letter === "R" ? { oldPath: a } : {},
				status: STATUS[letter] ?? "modified",
				add: 0,
				del: 0
			};
			files.push(f);
			byPath.set(f.path, f);
			continue;
		}
		const num = NUM.exec(t);
		if (num) {
			let path = num[3];
			i++;
			if (path === "") {
				path = tok[i + 1] ?? "";
				i += 2;
			}
			const f = byPath.get(path);
			if (f) {
				if (num[1] === "-") f.binary = true;
				else {
					f.add = Number(num[1]);
					f.del = Number(num[2]);
				}
			}
			continue;
		}
		i++;
	}
	return files;
}
/** A C-quoted path as git writes it with core.quotepath off (`"a\tb"`, `"a\"b"`, `"a\\b"`, octal escapes). */
function unquote(s) {
	if (!(s.length >= 2 && s.startsWith("\"") && s.endsWith("\""))) return s;
	const bytes = [];
	const body = s.slice(1, -1);
	for (let i = 0; i < body.length; i++) {
		const c = body[i];
		if (c !== "\\") {
			bytes.push(...Buffer.from(c));
			continue;
		}
		const n = body[++i];
		const oct = /^[0-7]{3}/.exec(body.slice(i, i + 3));
		if (oct) {
			bytes.push(parseInt(oct[0], 8));
			i += 2;
		} else bytes.push(...Buffer.from({
			t: "	",
			n: "\n",
			r: "\r",
			a: "\x07",
			b: "\b",
			f: "\f",
			v: "\v"
		}[n] ?? n));
	}
	return Buffer.from(bytes).toString("utf8");
}
var HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;
/** The path of a `--- a/x` / `+++ b/x` line, `undefined` for /dev/null. */
function side(line) {
	let p = unquote(line.slice(4).replace(/\t$/, ""));
	if (p === "/dev/null") return void 0;
	if (/^[ab]\//.test(p)) p = p.slice(2);
	return p;
}
/** `diff --git a/x b/y`: both paths when no rename/---/+++ lines name them (unquoted, no space in either). */
function gitLine(line) {
	const rest = line.slice(11);
	const q = /^("(?:[^"\\]|\\.)*"|\S+) ("(?:[^"\\]|\\.)*"|\S+)$/.exec(rest);
	if (q) return {
		a: unquote(q[1]).replace(/^a\//, ""),
		b: unquote(q[2]).replace(/^b\//, "")
	};
	const mid = Math.floor((rest.length - 1) / 2);
	return {
		a: rest.slice(2, mid),
		b: rest.slice(mid + 3)
	};
}
/** The sections of `git diff` output (-U<n>, no color) as FileDiffs, hunks in full: the caller cuts. */
function parseDiff(text) {
	const L = text.split("\n");
	const out = [];
	let i = 0;
	while (i < L.length) {
		if (!L[i].startsWith("diff --git ")) {
			i++;
			continue;
		}
		const names = gitLine(L[i]);
		i++;
		let status = "modified";
		let oldPath, path = names.b;
		let binary = false;
		let renamed = false;
		const hunks = [];
		while (i < L.length && !L[i].startsWith("diff --git ")) {
			const l = L[i];
			const h = HUNK.exec(l);
			if (h) {
				let o = h[2] === void 0 ? 1 : Number(h[2]), n = h[4] === void 0 ? 1 : Number(h[4]);
				const hunk = {
					oldStart: Number(h[1]),
					oldLines: o,
					newStart: Number(h[3]),
					newLines: n,
					lines: []
				};
				i++;
				while (i < L.length && (o > 0 || n > 0)) {
					const b = L[i];
					const c = b[0];
					if (c === "\\") {
						hunk.lines.push(b);
						i++;
						continue;
					}
					if (c === "-") o--;
					else if (c === "+") n--;
					else {
						o--;
						n--;
					}
					hunk.lines.push(c === " " || c === "-" || c === "+" ? b : ` ${b}`);
					i++;
				}
				while (i < L.length && L[i][0] === "\\") hunk.lines.push(L[i++]);
				hunks.push(hunk);
				continue;
			}
			if (l.startsWith("new file mode")) status = "added";
			else if (l.startsWith("deleted file mode")) status = "deleted";
			else if (l.startsWith("rename from ")) {
				renamed = true;
				oldPath = unquote(l.slice(12));
			} else if (l.startsWith("rename to ")) path = unquote(l.slice(10));
			else if (l.startsWith("--- ")) {
				const p = side(l);
				if (p !== void 0 && !renamed) oldPath = void 0;
				if (p === void 0) status = "added";
			} else if (l.startsWith("+++ ")) {
				const p = side(l);
				if (p === void 0) status = "deleted";
				else path = p;
			} else if (l.startsWith("Binary files ") || l.startsWith("GIT binary patch")) binary = true;
			i++;
		}
		if (renamed) status = "renamed";
		if (status === "deleted") path = names.a;
		out.push({
			path,
			...oldPath !== void 0 && renamed ? { oldPath } : {},
			status,
			...countHunks(hunks),
			...binary ? { binary: true } : {},
			hunks
		});
	}
	return out;
}
// src/daemon/git.ts
var GIT_LIMITS = {
	summaryMs: 5e3,
	fileMs: 1e4,
	summaryBytes: 16777216,
	fileBytes: 8388608,
	files: 1e3,
	untrackedRead: 1e6,
	/** untracked bytes read for one summary, all files together */
	untrackedBudget: 33554432,
	sniff: 8192,
	perSession: 1,
	overall: 4,
	/** a summary this young vouches for `git/file` paths */
	freshMs: 2e3
};
var EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
var SAFE_OPTS = [
	"--no-pager",
	"-c",
	"core.fsmonitor=false",
	"-c",
	"core.quotepath=off",
	"-c",
	"diff.external=",
	"-c",
	"color.ui=false"
];
var Timeout = class extends Error {};
var GitFail = class extends Error {
	code;
	stderr;
	constructor(code, stderr) {
		super(stderr || `git exited ${code}`);
		this.code = code;
		this.stderr = stderr;
	}
};
/** At most `perSession` tasks per key and `overall` in all; the rest queue in arrival order. */
var Limiter = class {
	running = 0;
	busy = /* @__PURE__ */ new Set();
	waiting = [];
	overall;
	perSession;
	constructor(overall, perSession = 1) {
		this.overall = overall;
		this.perSession = perSession;
	}
	/** most tasks that ran at once (tests) */
	peak = 0;
	run(key, fn) {
		return new Promise((resolve, reject) => {
			const go = () => {
				this.running++;
				this.busy.add(key);
				this.peak = Math.max(this.peak, this.running);
				fn().then(resolve, reject).finally(() => {
					this.running--;
					this.busy.delete(key);
					this.pump();
				});
			};
			this.waiting.push({
				key,
				go
			});
			this.pump();
		});
	}
	pump() {
		for (let i = 0; i < this.waiting.length && this.running < this.overall; i++) {
			const w = this.waiting[i];
			if (this.busy.has(w.key)) continue;
			this.waiting.splice(i--, 1);
			w.go();
		}
	}
};
/** A path the summary does not list: the route answers 404 and no `git diff` ran for it. */
var NOT_LISTED = Symbol("not-listed");
var un = (unavailable, message) => ({
	unavailable,
	message
});
var short = (sha) => sha.slice(0, 7);
var refOk = (r) => /^[A-Za-z0-9._/@{}-]+$/.test(r) && !r.startsWith("-");
var Git = class {
	limiter;
	lim;
	/** git processes started (tests) */
	spawned = 0;
	bin;
	now;
	roots = /* @__PURE__ */ new Map();
	cache = /* @__PURE__ */ new Map();
	inflight = /* @__PURE__ */ new Map();
	constructor(o = {}) {
		this.lim = {
			...GIT_LIMITS,
			...o.limits
		};
		this.bin = o.bin ?? "git";
		this.now = o.now ?? Date.now;
		this.limiter = new Limiter(this.lim.overall, this.lim.perSession);
	}
	forget(sid) {
		this.roots.delete(sid);
		for (const k of [...this.cache.keys()]) if (k.startsWith(`${sid}\0`)) this.cache.delete(k);
	}
	env(index) {
		const e = {
			...index ? { GIT_INDEX_FILE: index } : {},
			GIT_OPTIONAL_LOCKS: "0",
			GIT_TERMINAL_PROMPT: "0",
			GIT_LITERAL_PATHSPECS: "1",
			LC_ALL: "C"
		};
		for (const k of [
			"PATH",
			"HOME",
			"TMPDIR",
			"USER",
			"LOGNAME",
			"SYSTEMROOT"
		]) if (process.env[k] !== void 0) e[k] = process.env[k];
		return e;
	}
	/** One git process, killed at the deadline; output beyond `maxBuffer` is cut (truncated), not an error. */
	exec(cwd, deadline, index) {
		return (args, o = {}) => new Promise((resolve, reject) => {
			const left = deadline - this.now();
			if (left <= 0) return reject(new Timeout());
			this.spawned++;
			execFile(this.bin, [...SAFE_OPTS, ...args], {
				cwd,
				env: this.env(index),
				encoding: "buffer",
				timeout: left,
				killSignal: "SIGKILL",
				maxBuffer: o.maxBuffer ?? 1e6,
				windowsHide: true
			}, (err, stdout, stderr) => {
				if (!err) return resolve({
					stdout,
					truncated: false
				});
				const e = err;
				if (e.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return resolve({
					stdout: Buffer.from(e.stdout ?? stdout ?? ""),
					truncated: true
				});
				if (e.killed || e.signal === "SIGKILL") return reject(new Timeout());
				reject(new GitFail(typeof e.code === "number" ? e.code : e.code ?? null, Buffer.from(stderr ?? "").toString("utf8").trim()));
			});
		});
	}
	/** Run `fn` in the session's git slot; map the failures every operation shares to an `unavailable` answer. */
	async guarded(sid, cwd, ms, fn) {
		if (!cwd || !path.isAbsolute(cwd)) return un("no-workspace", "the session has no workspace");
		try {
			if (!fs.statSync(cwd).isDirectory()) return un("no-workspace", "the workspace is not a directory");
		} catch {
			return un("no-workspace", "the workspace no longer exists");
		}
		return this.limiter.run(sid, async () => {
			const deadline = this.now() + ms;
			const x = this.exec(cwd, deadline);
			try {
				let known = this.roots.get(sid);
				if (known?.cwd !== cwd) known = void 0;
				let root = known?.root;
				if (!root) {
					root = (await x(["rev-parse", "--show-toplevel"])).stdout.toString("utf8").trim();
					this.roots.set(sid, {
						cwd,
						root
					});
				}
				const priv = fs.mkdtempSync(path.join(os.tmpdir(), "mdp-git-"));
				try {
					const real = (await this.exec(root, deadline)([
						"rev-parse",
						"--git-path",
						"index"
					])).stdout.toString("utf8").trim();
					const copy = path.join(priv, "index");
					try {
						const src = path.resolve(root, real);
						fs.copyFileSync(src, copy);
						const st = fs.statSync(src);
						fs.utimesSync(copy, st.atime, st.mtime);
					} catch {}
					return await fn(this.exec(root, deadline, copy), root);
				} finally {
					fs.rmSync(priv, {
						recursive: true,
						force: true
					});
				}
			} catch (e) {
				this.roots.delete(sid);
				if (e instanceof Timeout) return un("timeout", "git took too long");
				if (e instanceof GitFail) return /not a git repository/i.test(e.stderr) ? un("not-a-repo", "the workspace is not a git repository") : un("error", e.stderr.slice(0, 300) || "git failed");
				return un("error", e instanceof Error ? e.message : "git failed");
			}
		});
	}
	async resolveBase(x, kind) {
		const out = async (args) => {
			try {
				return (await x(args)).stdout.toString("utf8").trim() || void 0;
			} catch (e) {
				if (e instanceof GitFail) return void 0;
				throw e;
			}
		};
		const commit = (ref) => refOk(ref) ? out([
			"rev-parse",
			"--verify",
			"-q",
			`${ref}^{commit}`
		]) : Promise.resolve(void 0);
		const head = await commit("HEAD");
		const headBase = head ? {
			sha: head,
			label: `HEAD @ ${short(head)}`
		} : {
			sha: EMPTY_TREE,
			label: "empty tree (no commits)"
		};
		if (kind === "head" || !head) return headBase;
		let def;
		const remoteHead = await out([
			"symbolic-ref",
			"-q",
			"--short",
			"refs/remotes/origin/HEAD"
		]);
		if (remoteHead && await commit(remoteHead)) def = remoteHead;
		else for (const c of [
			"origin/main",
			"origin/master",
			"main",
			"master"
		]) if (await commit(c)) {
			def = c;
			break;
		}
		if (!def) return {
			...headBase,
			label: `${headBase.label} (no default branch)`
		};
		const current = await out([
			"symbolic-ref",
			"-q",
			"--short",
			"HEAD"
		]);
		if (current !== void 0 && current === def.replace(/^origin\//, "")) {
			const up = await out([
				"rev-parse",
				"--abbrev-ref",
				"--symbolic-full-name",
				"@{upstream}"
			]);
			const upSha = up ? await commit(up) : void 0;
			return up && upSha ? {
				sha: upSha,
				label: `${up} @ ${short(upSha)}`
			} : headBase;
		}
		const mb = await out([
			"merge-base",
			"HEAD",
			def
		]);
		return mb ? {
			sha: mb,
			label: `${def} @ ${short(mb)}`
		} : headBase;
	}
	/** The summary of the workspace diff against `kind`, or why there is none. */
	async summary(sid, cwd, kind) {
		const key = `${sid}\0${kind}`;
		const p = this.inflight.get(key) ?? this.compute(sid, cwd, kind, key).finally(() => this.inflight.delete(key));
		this.inflight.set(key, p);
		return p;
	}
	async compute(sid, cwd, kind, key) {
		const r = await this.guarded(sid, cwd, this.lim.summaryMs, async (x, root) => {
			const base = await this.resolveBase(x, kind);
			const diff = await x([
				"diff",
				"--raw",
				"--numstat",
				"-z",
				"-M",
				"--no-ext-diff",
				"--no-textconv",
				"--no-color",
				base.sha,
				"--"
			], { maxBuffer: this.lim.summaryBytes });
			const tracked = parseRaw(diff.stdout.toString("utf8"), diff.truncated);
			const ls = await x([
				"ls-files",
				"--others",
				"--exclude-standard",
				"-z"
			], { maxBuffer: this.lim.summaryBytes });
			const names = ls.stdout.toString("utf8").split("\0");
			if (ls.truncated || names.at(-1) === "") names.pop();
			const total = tracked.length + names.length;
			const room = Math.max(0, this.lim.files - tracked.length);
			const untracked = await this.untracked(root, names.slice(0, room));
			const files = [...tracked, ...untracked].slice(0, this.lim.files);
			return {
				root,
				base: {
					kind,
					sha: base.sha,
					label: base.label
				},
				files,
				total,
				...total > files.length || diff.truncated || ls.truncated ? { truncated: true } : {}
			};
		});
		if ("unavailable" in r) return { r };
		const etag = `"${createHash("sha1").update(JSON.stringify(r)).digest("hex").slice(0, 16)}"`;
		this.cache.set(key, {
			at: this.now(),
			value: r,
			etag
		});
		return {
			r,
			etag
		};
	}
	/** Untracked files as added: lines counted from disk, never following a symlink; -1 when not counted. */
	async untracked(root, names) {
		let budget = this.lim.untrackedBudget;
		const out = [];
		for (const p of names) {
			const f = {
				path: p,
				status: "untracked",
				add: -1,
				del: 0
			};
			out.push(f);
			const c = await readUntracked(root, p, Math.min(this.lim.untrackedRead, budget), this.lim.sniff);
			if (!c) continue;
			budget -= c.read;
			if (c.binary) {
				f.binary = true;
				f.add = 0;
			} else if (c.hunk) f.add = c.hunk.lines.filter((l) => l[0] === "+").length;
			else f.add = 0;
		}
		return out;
	}
	/** One file's diff. `NOT_LISTED` when the summary (at most `freshMs` old, else recomputed) does not list the path. */
	async file(sid, cwd, kind, p, o = {}) {
		const key = `${sid}\0${kind}`;
		let c = this.cache.get(key);
		if (!c || this.now() - c.at > this.lim.freshMs) {
			const s = await this.summary(sid, cwd, kind);
			if ("unavailable" in s.r) return s.r;
			c = this.cache.get(key);
			if (!c) return un("error", "summary missing");
		}
		const entry = c.value.files.find((f) => f.path === p);
		if (!entry) return NOT_LISTED;
		const base = { sha: c.value.base.sha };
		const cap = o.full || o.ctx ? LIMITS$1.hardLines : LIMITS$1.fileLines;
		const shape = (d, expandable) => {
			const total = hunkLines(d.hunks);
			const cut = cutHunks(d.hunks, cap);
			return {
				...d,
				hunks: cut.hunks,
				...cut.truncated ? { truncated: cut.truncated } : {},
				expandable: expandable && !cut.truncated && total > 0,
				base
			};
		};
		if (entry.status === "untracked") {
			const r = await readUntracked(c.value.root, p, this.lim.untrackedRead, this.lim.sniff);
			if (!r || r.binary || !r.hunk) return {
				path: p,
				status: "untracked",
				add: r?.binary || r ? 0 : -1,
				del: 0,
				...r?.binary ? { binary: true } : {},
				hunks: [],
				expandable: false,
				base
			};
			return shape({
				path: p,
				status: "untracked",
				add: r.hunk.lines.filter((l) => l[0] === "+").length,
				del: 0,
				hunks: [r.hunk]
			}, false);
		}
		return await this.guarded(sid, cwd, this.lim.fileMs, async (x) => {
			const run = await x([
				"diff",
				o.ctx ? "-U1000000" : "-U3",
				"-M",
				"--no-ext-diff",
				"--no-textconv",
				"--no-color",
				c.value.base.sha,
				"--",
				p,
				...entry.oldPath ? [entry.oldPath] : []
			], { maxBuffer: this.lim.fileBytes });
			const d = parseDiff(run.stdout.toString("utf8")).find((s) => s.path === p || s.oldPath === p) ?? {
				path: p,
				status: entry.status,
				add: 0,
				del: 0,
				hunks: []
			};
			const counts = run.truncated ? {
				add: entry.add,
				del: entry.del
			} : {
				add: d.add,
				del: d.del
			};
			const whole = d.status === "added" || d.status === "deleted";
			return shape({
				...d,
				path: p,
				...entry.oldPath ? { oldPath: entry.oldPath } : {},
				status: entry.status,
				...counts
			}, !o.ctx && !whole && !d.binary);
		});
	}
};
/** An untracked file read for its counts and hunk: `lstat`, a symlink shown as its target, a NUL in the first bytes means binary. */
async function readUntracked(root, rel, limit, sniff) {
	try {
		const abs = path.resolve(root, rel);
		const realRoot = await fs.promises.realpath(root);
		const dir = await fs.promises.realpath(path.dirname(abs));
		if (dir !== realRoot && !dir.startsWith(realRoot + path.sep)) return void 0;
		const st = await fs.promises.lstat(path.join(dir, path.basename(abs)));
		if (st.isSymbolicLink()) return {
			binary: false,
			hunk: {
				oldStart: 0,
				oldLines: 0,
				newStart: 1,
				newLines: 1,
				lines: [`+${await fs.promises.readlink(path.join(dir, path.basename(abs)))}`, "\\ No newline at end of file"]
			},
			read: 0
		};
		if (!st.isFile() || st.size > limit) return void 0;
		const buf = await fs.promises.readFile(path.join(dir, path.basename(abs)));
		if (buf.subarray(0, sniff).includes(0)) return {
			binary: true,
			read: buf.length
		};
		const text = buf.toString("utf8");
		return {
			binary: false,
			hunk: text ? allAdded(text) : void 0,
			read: buf.length
		};
	} catch {
		return;
	}
}
// src/daemon/git-routes.ts
var SID$1 = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
var MAX_PATH = 4096;
function registerGit(d, o) {
	const git = o.git instanceof Git ? o.git : new Git(o.git);
	const bad = (res, why) => send(res, 400, {
		error: "bad_request",
		message: why
	});
	const baseOf = (v) => v === "head" || v === "branch" ? v : void 0;
	const workspace = async (id) => {
		const idx = await o.store.index(id);
		return idx ? { cwd: idx.meta?.workspace || o.rootOf?.(id) } : void 0;
	};
	d.tcp.get(new RegExp(`^/api/s/${SID$1}/git$`), async (ctx) => {
		const id = ctx.match[1], q = ctx.url.searchParams;
		const base = baseOf(q.get("base"));
		if (!base) return bad(ctx.res, "base must be head or branch");
		if (!isSessionId(id)) return send(ctx.res, 404, "not found");
		const ws = await workspace(id);
		if (!ws) return send(ctx.res, 404, "not found");
		const { r, etag } = await git.summary(id, ws.cwd, base);
		const body = JSON.stringify(r);
		if ("unavailable" in r) return reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-store"
		});
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-cache",
			etag
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID$1}/git/file$`), async (ctx) => {
		const id = ctx.match[1], q = ctx.url.searchParams;
		const base = baseOf(q.get("base")), path = q.get("path"), full = q.get("full"), cx = q.get("ctx");
		if (!base) return bad(ctx.res, "base must be head or branch");
		if (!path || path.length > MAX_PATH || path.includes("\0")) return bad(ctx.res, "bad path");
		if (full !== null && full !== "1") return bad(ctx.res, "full must be 1");
		if (cx !== null && cx !== "all") return bad(ctx.res, "ctx must be all");
		if (!isSessionId(id)) return send(ctx.res, 404, "not found");
		const ws = await workspace(id);
		if (!ws) return send(ctx.res, 404, "not found");
		const r = await git.file(id, ws.cwd, base, path, {
			...full ? { full: true } : {},
			...cx ? { ctx: "all" } : {}
		});
		if (r === NOT_LISTED) return send(ctx.res, 404, "not found");
		const body = JSON.stringify(r);
		if ("unavailable" in r) return reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-store"
		});
		const etag = `"${createHash("sha1").update(body).digest("hex").slice(0, 16)}"`;
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body,
			cache: "no-cache",
			etag
		});
	});
	return git;
}
// src/shared/themes.ts
var THEMES = {
	"catppuccin-mocha": {
		mode: "dark",
		pair: "catppuccin-latte",
		bg: "#1e1e2e",
		panel: "#181825",
		stroke: "#313244",
		fg: "#cdd6f4",
		muted: "#a6adc8",
		code: "#181825",
		red: "#f38ba8",
		yellow: "#f9e2af",
		green: "#a6e3a1",
		cyan: "#94e2d5",
		blue: "#89b4fa",
		purple: "#cba6f7"
	},
	"catppuccin-latte": {
		mode: "light",
		pair: "catppuccin-mocha",
		bg: "#eff1f5",
		panel: "#e6e9ef",
		stroke: "#ccd0da",
		fg: "#4c4f69",
		muted: "#6c6f85",
		code: "#e6e9ef",
		red: "#d20f39",
		yellow: "#df8e1d",
		green: "#40a02b",
		cyan: "#179299",
		blue: "#1e66f5",
		purple: "#8839ef"
	},
	"tokyo-night": {
		mode: "dark",
		pair: "tokyo-day",
		bg: "#1a1b26",
		panel: "#16161e",
		stroke: "#292e42",
		fg: "#c0caf5",
		muted: "#737aa2",
		code: "#16161e",
		red: "#f7768e",
		yellow: "#e0af68",
		green: "#9ece6a",
		cyan: "#7dcfff",
		blue: "#7aa2f7",
		purple: "#bb9af7"
	},
	"tokyo-day": {
		mode: "light",
		pair: "tokyo-night",
		bg: "#e1e2e7",
		panel: "#d0d5e3",
		stroke: "#c4c8da",
		fg: "#3760bf",
		muted: "#6172b0",
		code: "#d0d5e3",
		red: "#f52a65",
		yellow: "#8c6c3e",
		green: "#587539",
		cyan: "#007197",
		blue: "#2e7de9",
		purple: "#9854f1"
	},
	"gruvbox-dark": {
		mode: "dark",
		pair: "gruvbox-light",
		bg: "#282828",
		panel: "#32302f",
		stroke: "#504945",
		fg: "#ebdbb2",
		muted: "#a89984",
		code: "#32302f",
		red: "#fb4934",
		yellow: "#fabd2f",
		green: "#b8bb26",
		cyan: "#8ec07c",
		blue: "#83a598",
		purple: "#d3869b"
	},
	"gruvbox-light": {
		mode: "light",
		pair: "gruvbox-dark",
		bg: "#fbf1c7",
		panel: "#f2e5bc",
		stroke: "#d5c4a1",
		fg: "#3c3836",
		muted: "#7c6f64",
		code: "#f2e5bc",
		red: "#9d0006",
		yellow: "#b57614",
		green: "#79740e",
		cyan: "#427b58",
		blue: "#076678",
		purple: "#8f3f71"
	},
	"rose-pine": {
		mode: "dark",
		pair: "rose-pine-dawn",
		bg: "#191724",
		panel: "#1f1d2e",
		stroke: "#26233a",
		fg: "#e0def4",
		muted: "#908caa",
		code: "#1f1d2e",
		red: "#eb6f92",
		yellow: "#f6c177",
		green: "#9ccfd8",
		cyan: "#9ccfd8",
		blue: "#31748f",
		purple: "#c4a7e7"
	},
	"rose-pine-dawn": {
		mode: "light",
		pair: "rose-pine",
		bg: "#faf4ed",
		panel: "#fffaf3",
		stroke: "#dfdad9",
		fg: "#575279",
		muted: "#797593",
		code: "#f2e9e1",
		red: "#b4637a",
		yellow: "#ea9d34",
		green: "#56949f",
		cyan: "#56949f",
		blue: "#286983",
		purple: "#907aa9"
	},
	dracula: {
		mode: "dark",
		pair: "catppuccin-latte",
		bg: "#282a36",
		panel: "#21222c",
		stroke: "#44475a",
		fg: "#f8f8f2",
		muted: "#6272a4",
		code: "#21222c",
		red: "#ff5555",
		yellow: "#f1fa8c",
		green: "#50fa7b",
		cyan: "#8be9fd",
		blue: "#bd93f9",
		purple: "#ff79c6"
	},
	nord: {
		mode: "dark",
		pair: "catppuccin-latte",
		bg: "#2e3440",
		panel: "#3b4252",
		stroke: "#434c5e",
		fg: "#eceff4",
		muted: "#9aa3b5",
		code: "#3b4252",
		red: "#bf616a",
		yellow: "#ebcb8b",
		green: "#a3be8c",
		cyan: "#88c0d0",
		blue: "#81a1c1",
		purple: "#b48ead"
	}
};
var DEFAULT_THEME = "github";
var VARIANTS = { "github-dark-ofir": {
	mode: "dark",
	vars: {
		"inline-code": "#cba6f7",
		strong: "#7a9cff",
		"user-bg": "color-mix(in srgb, #cba6f7 16%, transparent)",
		"user-mark": "#cba6f7",
		"assistant-mark": "#cba6f7"
	}
} };
var safeColor = (s) => typeof s === "string" && /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]+|(rgb|rgba|hsl|hsla|oklch|lab|lch)\([0-9.,%\s/+-]+\))$/.test(s.trim()) ? s.trim() : "";
var GENERIC = /* @__PURE__ */ new Set([
	"serif",
	"sans-serif",
	"monospace",
	"cursive",
	"fantasy",
	"system-ui",
	"ui-serif",
	"ui-sans-serif",
	"ui-monospace",
	"ui-rounded",
	"math",
	"emoji",
	"fangsong",
	"-apple-system",
	"blinkmacsystemfont"
]);
var NAME = /^[\p{L}\p{M}\p{N} _.-]+$/u;
function fontList(s) {
	if (typeof s !== "string" || s.length > 300 || /[;{}()<>\\@\p{Cc}\u2028\u2029]|\/\*/u.test(s)) return "";
	const out = [];
	for (const part of s.split(",")) {
		const quoted = /^ *(?:"([^"]*)"|'([^']*)') *$/.exec(part);
		const name = (quoted ? quoted[1] ?? quoted[2] : part).trim();
		if (GENERIC.has(name.toLowerCase())) out.push(name);
		else if (quoted ? name && !name.includes("\"") : NAME.test(name)) out.push(`"${name}"`);
		else return "";
	}
	return out.join(",");
}
function vars(p) {
	const dark = p.mode === "dark";
	const v = {
		bg: p.bg,
		panel: p.panel,
		stroke: p.stroke,
		fg: p.fg,
		"fg-muted": p.muted,
		link: p.blue,
		accent: p.blue,
		"code-bg": p.code,
		"blockquote-border": p.stroke,
		"table-border": p.stroke,
		"table-row-alt": dark ? "rgba(255,255,255,.03)" : "rgba(0,0,0,.025)",
		"scroll-thumb": `color-mix(in srgb, ${p.muted} 45%, transparent)`,
		"badge-bg": `color-mix(in srgb, ${p.fg} 6%, transparent)`,
		"badge-fg": p.muted,
		skeleton: `color-mix(in srgb, ${p.fg} 4%, transparent)`,
		"skeleton-shine": `color-mix(in srgb, ${p.fg} 8%, transparent)`,
		"err-fg": p.red,
		"err-bg": `color-mix(in srgb, ${p.red} 12%, transparent)`,
		"err-border": `color-mix(in srgb, ${p.red} 35%, transparent)`,
		"color-h1": p.blue,
		"color-h2": p.purple,
		"color-h3": p.green,
		"color-h4": p.cyan,
		"color-h5": p.yellow,
		"color-h6": p.green,
		"color-note": p.blue,
		"color-tip": p.green,
		"color-important": p.purple,
		"color-warning": p.yellow,
		"color-caution": p.red,
		"user-bg": `color-mix(in srgb, ${p.purple} 8%, transparent)`,
		"assistant-mark": p.purple,
		"diff-add": p.green,
		"diff-mod": p.yellow,
		"diff-del": p.red
	};
	return Object.entries(v).map(([k, val]) => `--${k}:${val};`).join("");
}
function themeCss(options) {
	const name = typeof options.theme === "string" && (THEMES[options.theme] || VARIANTS[options.theme]) ? options.theme : DEFAULT_THEME;
	const main = THEMES[name];
	const variant = VARIANTS[name];
	const pair = main && THEMES[main.pair];
	const dark = main?.mode === "dark" ? main : pair;
	const light = main?.mode === "light" ? main : pair;
	const inline = safeColor(options.inlineCodeColor);
	const strong = safeColor(options.strongColor);
	const text = fontList(options.textFont);
	const mono = fontList(options.monoFont);
	return [
		`/* generated by markdown-preview from its settings: theme ${name} */`,
		`:root{--configured-theme:${name};${main || variant ? `--configured-mode:${(main ?? variant).mode};` : ""}}`,
		dark ? `:root,[data-theme="dark"]{${vars(dark)}}` : "",
		light ? `[data-theme="light"]{${vars(light)}}` : "",
		variant ? `[data-theme="${variant.mode}"]{${Object.entries(variant.vars).map(([k, v]) => `--${k}:${v};`).join("")}}` : "",
		inline ? `:root{--inline-code:${inline};}` : "",
		strong ? `:root{--strong:${strong};}` : "",
		text ? `:root{--font-text:${text},var(--font-text-default);}\n:where(button,input,select){font-family:var(--font-text);}` : "",
		mono ? `:root{--mono:${mono},var(--mono-default);}\n:where(pre,code,samp){font-family:var(--mono);}` : "",
		""
	].join("\n");
}
// src/daemon/docs.ts
var DOC_ID = "[0-9a-f]{16}";
var DEBOUNCE_MS = 50;
var POLL_MS = 2e3;
var SNAPSHOT_MAX = 2e7;
var hashOfPath = (abs) => crypto.createHash("sha1").update(abs).digest("hex").slice(0, 16);
var DocRegistry = class {
	entries = /* @__PURE__ */ new Map();
	last = /* @__PURE__ */ new Map();
	live = /* @__PURE__ */ new Map();
	file;
	snapDir;
	onChange;
	constructor(file, onChange) {
		this.onChange = onChange;
		this.file = file;
		this.snapDir = path.join(path.dirname(file), "snapshots");
		try {
			for (const e of JSON.parse(fs.readFileSync(file, "utf8"))) if (e && /^[0-9a-f]{16}$/.test(e.hash) && typeof e.name === "string") this.entries.set(e.hash, e);
		} catch {}
	}
	persist() {
		fs.mkdirSync(path.dirname(this.file), { recursive: true });
		const tmp = `${this.file}.${process.pid}.tmp`;
		fs.writeFileSync(tmp, JSON.stringify([...this.entries.values()]));
		fs.renameSync(tmp, this.file);
	}
	register(input) {
		if (typeof input.path === "string") {
			const p = input.path;
			if (!path.isAbsolute(p)) return {
				status: 400,
				error: "path must be absolute"
			};
			let st;
			try {
				st = fs.statSync(p);
			} catch {
				return {
					status: 404,
					error: `no file ${p}`
				};
			}
			if (!st.isFile()) return {
				status: 400,
				error: "not a file"
			};
			const hash = hashOfPath(p);
			if (!this.entries.has(hash)) {
				this.entries.set(hash, {
					hash,
					path: p,
					name: path.basename(p)
				});
				this.persist();
			}
			return { hash };
		}
		const s = input.snapshot;
		if (s && typeof s.md === "string") {
			if (s.md.length > SNAPSHOT_MAX) return {
				status: 413,
				error: "too large"
			};
			const name = typeof s.name === "string" && s.name ? path.basename(s.name) : "stdin.md";
			const hash = crypto.createHash("sha1").update(name).update("\0").update(s.md).digest("hex").slice(0, 16);
			if (!this.entries.has(hash)) {
				fs.mkdirSync(this.snapDir, { recursive: true });
				fs.writeFileSync(path.join(this.snapDir, `${hash}.md`), s.md);
				this.entries.set(hash, {
					hash,
					name
				});
				this.persist();
			}
			return { hash };
		}
		return {
			status: 400,
			error: "need {path} or {snapshot:{name,md}}"
		};
	}
	has(hash) {
		return this.entries.has(hash);
	}
	entry(hash) {
		return this.entries.get(hash);
	}
	readNow(e) {
		if (!e.path) try {
			return {
				md: fs.readFileSync(path.join(this.snapDir, `${e.hash}.md`), "utf8"),
				gone: false
			};
		} catch {
			return {
				md: "",
				gone: true
			};
		}
		try {
			if (!fs.statSync(e.path).isFile()) throw new Error("not a file");
			return {
				md: fs.readFileSync(e.path, "utf8"),
				gone: false
			};
		} catch {
			return {
				md: this.last.get(e.hash)?.md ?? "",
				gone: true
			};
		}
	}
	/** Current state; reading keeps the last content for the gone state. */
	state(hash) {
		const e = this.entries.get(hash);
		if (!e) return void 0;
		const r = this.readNow(e);
		this.last.set(hash, r.gone ? {
			md: r.md,
			gone: true
		} : r);
		return {
			path: e.path ?? "",
			name: e.name,
			md: r.md,
			gone: r.gone,
			snapshot: !e.path
		};
	}
	/** Directory (real path) that relative files must stay below, or undefined for snapshots. */
	baseDir(hash) {
		const p = this.entries.get(hash)?.path;
		if (!p) return void 0;
		try {
			return fs.realpathSync(path.dirname(p));
		} catch {
			return;
		}
	}
	watching(hash) {
		return !!this.live.get(hash)?.watcher || !!this.live.get(hash)?.poll;
	}
	/** A page started streaming this document; returns the function to call when it leaves. */
	subscribe(hash) {
		const e = this.entries.get(hash);
		let l = this.live.get(hash);
		if (!l) this.live.set(hash, l = { subs: 0 });
		l.subs++;
		if (e.path && !l.watcher && !l.poll) this.startWatch(e, l);
		let done = false;
		return () => {
			if (done) return;
			done = true;
			if (--l.subs > 0) return;
			this.stopWatch(l);
			this.live.delete(hash);
		};
	}
	startWatch(e, l) {
		const file = e.path;
		const base = path.basename(file);
		if (!this.last.has(e.hash)) this.state(e.hash);
		const check = () => {
			const prev = this.last.get(e.hash);
			const r = this.readNow(e);
			if (r.gone) {
				if (!prev?.gone) {
					this.last.set(e.hash, {
						md: r.md,
						gone: true
					});
					this.onChange(e.hash, "gone");
				}
				return;
			}
			this.last.set(e.hash, r);
			if (!prev || prev.gone || prev.md !== r.md) this.onChange(e.hash, "doc");
		};
		const schedule = () => {
			clearTimeout(l.timer);
			l.timer = setTimeout(check, DEBOUNCE_MS);
		};
		try {
			l.watcher = fs.watch(path.dirname(file), (_ev, name) => {
				if (!name || name === base) schedule();
			});
			l.watcher.on("error", () => {});
		} catch {}
		l.poll = setInterval(check, POLL_MS);
		l.poll.unref();
	}
	stopWatch(l) {
		l.watcher?.close();
		l.watcher = void 0;
		clearInterval(l.poll);
		l.poll = void 0;
		clearTimeout(l.timer);
	}
	close() {
		for (const l of this.live.values()) this.stopWatch(l);
		this.live.clear();
	}
};
var MIME$1 = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".avif": "image/avif",
	".svg": "image/svg+xml",
	".ico": "image/x-icon",
	".bmp": "image/bmp",
	".pdf": "application/pdf",
	".mp4": "video/mp4",
	".webm": "video/webm",
	".mov": "video/quicktime",
	".mp3": "audio/mpeg",
	".wav": "audio/wav",
	".json": "application/json",
	".csv": "text/csv; charset=utf-8",
	".md": "text/markdown; charset=utf-8",
	".markdown": "text/markdown; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
	".html": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8"
};
var COMPRESSIBLE = /* @__PURE__ */ new Set([
	".svg",
	".json",
	".csv",
	".md",
	".markdown",
	".txt",
	".html",
	".css",
	".js"
]);
async function readBody$1(req) {
	const chunks = [];
	for await (const c of req) chunks.push(c);
	return Buffer.concat(chunks);
}
function registerDocs(d, o) {
	const key = (hash) => `f:${hash}`;
	let seq = 0;
	const reg = new DocRegistry(o.docsFile, (hash, kind) => o.hub.broadcast(key(hash), kind, { hash }, ++seq));
	const notFound = (res) => send(res, 404, "not found");
	d.sock.post("/doc", async ({ req, res }) => {
		let body;
		try {
			body = JSON.parse((await readBody$1(req)).toString("utf8"));
		} catch {
			return send(res, 400, { error: "bad json" });
		}
		d.touch();
		const r = reg.register(body ?? {});
		if ("error" in r) return send(res, r.status, { error: r.error });
		send(res, 200, r);
	});
	const withDoc = (fn) => (c) => {
		const hash = c.match[1];
		if (!reg.has(hash)) return notFound(c.res);
		return fn(c, hash);
	};
	d.tcp.get(new RegExp(`^/api/f/(${DOC_ID})$`), withDoc(async ({ req, res }, hash) => {
		const s = reg.state(hash);
		const body = JSON.stringify(s);
		await reply(req, res, {
			type: "application/json",
			body,
			cache: "no-cache",
			etag: etagOf(body)
		});
	}));
	d.tcp.get(new RegExp(`^/api/f/(${DOC_ID})/events$`), withDoc(async ({ req, res }, hash) => {
		const unsub = reg.subscribe(hash);
		req.on("close", unsub);
		res.on("close", unsub);
		await o.hub.subscribe(key(hash), void 0, seq, req, res, async () => []);
	}));
	d.tcp.get(new RegExp(`^/api/f/(${DOC_ID})/rel/(.+)$`), withDoc(async ({ req, res, match }, hash) => {
		const base = reg.baseDir(hash);
		if (!base) return notFound(res);
		let rel;
		try {
			rel = decodeURIComponent(match[2]);
		} catch {
			return send(res, 400, "bad request");
		}
		if (rel.includes("\0") || path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) return notFound(res);
		let real;
		try {
			real = fs.realpathSync(path.resolve(base, rel));
		} catch {
			return notFound(res);
		}
		if (!real.startsWith(base + path.sep)) return notFound(res);
		let data;
		try {
			if (!fs.statSync(real).isFile()) return notFound(res);
			data = fs.readFileSync(real);
		} catch {
			return notFound(res);
		}
		const ext = path.extname(real).toLowerCase();
		await reply(req, res, {
			type: MIME$1[ext] ?? "application/octet-stream",
			body: data,
			cache: "no-cache",
			etag: etagOf(data),
			compress: COMPRESSIBLE.has(ext),
			headers: {
				"content-security-policy": "sandbox",
				"x-content-type-options": "nosniff"
			}
		});
	}));
	const themeOptions = async (url) => {
		const opts = { ...await o.latestOptions() };
		const t = url.searchParams.get("theme");
		if (t) opts.theme = t;
		return opts;
	};
	d.tcp.get(new RegExp(`^/f/(${DOC_ID})/theme\\.css$`), withDoc(async ({ req, res, url }) => {
		const css = themeCss(await themeOptions(url));
		await reply(req, res, {
			type: o.mime[".css"],
			body: css,
			cache: "no-cache",
			etag: etagOf(css)
		});
	}));
	d.tcp.get(new RegExp(`^/f/(${DOC_ID})/custom\\.css$`), withDoc(async ({ req, res }) => {
		let css = "";
		try {
			css = await fs.promises.readFile(o.customCssPath(await o.latestOptions()), "utf8");
		} catch {}
		await reply(req, res, {
			type: o.mime[".css"],
			body: css,
			cache: "no-cache",
			etag: etagOf(css)
		});
	}));
	return reg;
}
// src/daemon/msgpack.ts
/** An extension value. nvim's handles are ext 0 (buffer), 1 (window), 2 (tabpage); they encode back as they came. */
var Ext = class {
	type;
	data;
	constructor(type, data) {
		this.type = type;
		this.data = Buffer.from(data);
	}
	/** the handle number: the data is itself a msgpack integer */
	get id() {
		return Number(new Decoder().push(this.data)[0]);
	}
};
var MsgpackError = class extends Error {
	constructor(message) {
		super(`msgpack: ${message}`);
		this.name = "MsgpackError";
	}
};
var MAX_DEPTH = 128;
/** `undefined` object values are left out, as JSON does; a lone surrogate becomes U+FFFD. */
function encode(value) {
	let buf = Buffer.allocUnsafe(256);
	let n = 0;
	const room = (k) => {
		if (n + k <= buf.length) return;
		const next = Buffer.allocUnsafe(Math.max(buf.length * 2, n + k));
		buf.copy(next, 0, 0, n);
		buf = next;
	};
	const u8 = (tag, v) => {
		room(2);
		buf[n++] = tag;
		buf[n++] = v & 255;
	};
	const u16 = (tag, v) => {
		room(3);
		buf[n++] = tag;
		n = buf.writeUInt16BE(v, n);
	};
	const u32 = (tag, v) => {
		room(5);
		buf[n++] = tag;
		n = buf.writeUInt32BE(v, n);
	};
	const one = (b) => {
		room(1);
		buf[n++] = b;
	};
	const bytes = (b) => {
		room(b.length);
		buf.set(b, n);
		n += b.length;
	};
	/** header of a sized value: `fix` below `fixMax`, else 8 (when the format has one), 16 or 32 bits */
	const head = (len, fix, fixMax, t8, t16, t32) => {
		if (len < fixMax) one(fix | len);
		else if (t8 && len <= 255) u8(t8, len);
		else if (len <= 65535) u16(t16, len);
		else u32(t32, len);
	};
	const big = (v) => {
		room(9);
		if (v >= 0n) {
			buf[n++] = 207;
			n = buf.writeBigUInt64BE(v, n);
		} else {
			buf[n++] = 211;
			n = buf.writeBigInt64BE(v, n);
		}
	};
	const int = (v) => {
		if (v >= 0) {
			if (v < 128) one(v);
			else if (v <= 255) u8(204, v);
			else if (v <= 65535) u16(205, v);
			else if (v <= 0xffffffff) u32(206, v);
			else big(BigInt(v));
		} else if (v >= -32) one(v & 255);
		else if (v >= -128) u8(208, v);
		else if (v >= -32768) u16(209, v & 65535);
		else if (v >= -0x80000000) u32(210, v >>> 0);
		else big(BigInt(v));
	};
	const put = (v, depth) => {
		if (depth > MAX_DEPTH) throw new MsgpackError("nested too deeply (a cycle?)");
		if (v === null || v === void 0) one(192);
		else if (typeof v === "boolean") one(v ? 195 : 194);
		else if (typeof v === "number") {
			if (Number.isSafeInteger(v)) int(v);
			else {
				room(9);
				buf[n++] = 203;
				n = buf.writeDoubleBE(v, n);
			}
		} else if (typeof v === "bigint") {
			if (v < -(1n << 63n) || v >= 1n << 64n) throw new MsgpackError("integer out of the 64-bit range");
			big(v);
		} else if (typeof v === "string") {
			const len = Buffer.byteLength(v);
			head(len, 160, 32, 217, 218, 219);
			room(len);
			n += buf.write(v, n, "utf8");
		} else if (v instanceof Uint8Array) {
			head(v.length, 0, 0, 196, 197, 198);
			bytes(v);
		} else if (v instanceof Ext) {
			const len = v.data.length;
			const fix = [
				1,
				2,
				4,
				8,
				16
			].indexOf(len);
			if (fix >= 0) one(212 + fix);
			else head(len, 0, 0, 199, 200, 201);
			one(v.type & 255);
			bytes(v.data);
		} else if (Array.isArray(v)) {
			head(v.length, 144, 16, 0, 220, 221);
			for (const x of v) put(x, depth + 1);
		} else if (typeof v === "object") {
			const e = v instanceof Map ? [...v] : Object.entries(v).filter((x) => x[1] !== void 0);
			head(e.length, 128, 16, 0, 222, 223);
			for (const [k, x] of e) {
				put(k, depth + 1);
				put(x, depth + 1);
			}
		} else throw new MsgpackError(`cannot encode a ${typeof v}`);
	};
	put(value, 0);
	return buf.subarray(0, n);
}
var Decoder = class {
	chunks = [];
	length = 0;
	/** bytes the next item needs before it is worth looking again */
	need = 1;
	stack = [];
	failed;
	/** Feed a chunk, get the messages it completes. Throws MsgpackError on corrupt input, and again on every later call. */
	push(chunk) {
		if (this.failed) throw this.failed;
		this.chunks.push(chunk);
		this.length += chunk.length;
		if (this.length < this.need) return [];
		const buf = this.chunks.length === 1 ? this.chunks[0] : Buffer.concat(this.chunks, this.length);
		const out = [];
		let pos = 0;
		try {
			for (;;) {
				const next = this.item(buf, pos, out);
				if (next < 0) {
					this.need = -next;
					break;
				}
				pos = next;
			}
		} catch (e) {
			this.chunks = [];
			this.length = 0;
			throw this.failed = e instanceof MsgpackError ? e : new MsgpackError(e.message);
		}
		const rest = buf.subarray(pos);
		this.chunks = rest.length ? [rest] : [];
		this.length = rest.length;
		return out;
	}
	/** Reads one scalar or one container header at `pos`: the position after it, or minus the bytes needed from `pos`. */
	item(b, pos, out) {
		const have = b.length - pos;
		if (have < 1) return -1;
		const t = b[pos];
		const done = (v, size) => {
			this.value(v, out);
			return pos + size;
		};
		const str = (at, len) => {
			if (len > 67108864) throw new MsgpackError(`string of ${len} bytes`);
			return have < at + len ? -(at + len) : done(b.toString("utf8", pos + at, pos + at + len), at + len);
		};
		const bin = (at, len) => {
			if (len > 67108864) throw new MsgpackError(`binary of ${len} bytes`);
			return have < at + len ? -(at + len) : done(Buffer.from(b.subarray(pos + at, pos + at + len)), at + len);
		};
		const ext = (at, len) => {
			if (len > 67108864) throw new MsgpackError(`extension of ${len} bytes`);
			return have < at + 1 + len ? -(at + 1 + len) : done(new Ext(b.readInt8(pos + at), b.subarray(pos + at + 1, pos + at + 1 + len)), at + 1 + len);
		};
		const open = (size, count, isMap) => {
			if (count > 16777216) throw new MsgpackError(`container of ${count} items`);
			if (!count) return done(isMap ? {} : [], size);
			if (this.stack.length >= MAX_DEPTH) throw new MsgpackError("nested too deeply");
			this.stack.push(isMap ? {
				map: {},
				left: count
			} : {
				arr: [],
				left: count
			});
			return pos + size;
		};
		if (t < 128) return done(t, 1);
		if (t >= 224) return done(t - 256, 1);
		if (t < 144) return open(1, t & 15, true);
		if (t < 160) return open(1, t & 15, false);
		if (t < 192) return str(1, t & 31);
		/** the fixed part of each format from 0xc0, tag included */
		const size = [
			1,
			1,
			1,
			1,
			2,
			3,
			5,
			2,
			3,
			5,
			5,
			9,
			2,
			3,
			5,
			9,
			2,
			3,
			5,
			9,
			1,
			1,
			1,
			1,
			1,
			2,
			3,
			5,
			3,
			5,
			3,
			5
		][t - 192];
		if (have < size) return -size;
		const p = pos + 1;
		const wide = (v) => done(v >= BigInt(Number.MIN_SAFE_INTEGER) && v <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v, 9);
		switch (t) {
			case 192: return done(null, 1);
			case 194: return done(false, 1);
			case 195: return done(true, 1);
			case 196: return bin(2, b[p]);
			case 197: return bin(3, b.readUInt16BE(p));
			case 198: return bin(5, b.readUInt32BE(p));
			case 199: return ext(2, b[p]);
			case 200: return ext(3, b.readUInt16BE(p));
			case 201: return ext(5, b.readUInt32BE(p));
			case 202: return done(b.readFloatBE(p), 5);
			case 203: return done(b.readDoubleBE(p), 9);
			case 204: return done(b[p], 2);
			case 205: return done(b.readUInt16BE(p), 3);
			case 206: return done(b.readUInt32BE(p), 5);
			case 207: return wide(b.readBigUInt64BE(p));
			case 208: return done(b.readInt8(p), 2);
			case 209: return done(b.readInt16BE(p), 3);
			case 210: return done(b.readInt32BE(p), 5);
			case 211: return wide(b.readBigInt64BE(p));
			case 212: return ext(1, 1);
			case 213: return ext(1, 2);
			case 214: return ext(1, 4);
			case 215: return ext(1, 8);
			case 216: return ext(1, 16);
			case 217: return str(2, b[p]);
			case 218: return str(3, b.readUInt16BE(p));
			case 219: return str(5, b.readUInt32BE(p));
			case 220: return open(3, b.readUInt16BE(p), false);
			case 221: return open(5, b.readUInt32BE(p), false);
			case 222: return open(3, b.readUInt16BE(p), true);
			case 223: return open(5, b.readUInt32BE(p), true);
			default: throw new MsgpackError(`invalid type byte 0x${t.toString(16)}`);
		}
	}
	/** Puts a finished value into the innermost open container, closing every container it fills. */
	value(v, out) {
		for (;;) {
			const top = this.stack[this.stack.length - 1];
			if (!top) {
				out.push(v);
				return;
			}
			if (top.arr) top.arr.push(v);
			else if (top.key === void 0) {
				if (typeof v === "object" && !Buffer.isBuffer(v)) throw new MsgpackError("unusable map key");
				top.key = String(v);
				return;
			} else {
				Object.defineProperty(top.map, top.key, {
					value: v,
					enumerable: true,
					writable: true,
					configurable: true
				});
				top.key = void 0;
			}
			if (--top.left) return;
			this.stack.pop();
			v = top.arr ?? top.map;
		}
	}
};
/** after the child exits, what its pipes (or a forked nvim holding them) get to finish */
var DRAIN_MS = 500;
/** notifications kept until the first listener */
var BACKLOG = 1e4;
var NvimError = class extends Error {
	code;
	constructor(code, message) {
		super(message);
		this.name = "NvimError";
		this.code = code;
	}
};
/** Words with '…', "…" and backslash, leading NAME=value words as environment, `~` at the start of a word. Nothing else of a shell. */
function parseCommand(s, home = os.homedir()) {
	const argv = [];
	const env = {};
	const bad = (why) => new NvimError("command", `nvim command: ${why}`);
	let i = 0;
	const space = (c) => c === " " || c === "	" || c === "\n" || c === "\r";
	while (i < s.length) {
		if (space(s[i])) {
			i++;
			continue;
		}
		let word = "";
		/** length of the leading part written without quotes or backslash: only there do NAME= and ~ count */
		let plain = -1;
		const quoted = () => {
			if (plain < 0) plain = word.length;
		};
		while (i < s.length && !space(s[i])) {
			const c = s[i++];
			if (c === "\\") {
				if (i >= s.length) throw bad("ends in a backslash");
				quoted();
				word += s[i++];
			} else if (c === "'" || c === "\"") {
				quoted();
				for (;;) {
					if (i >= s.length) throw bad(`unterminated ${c} quote`);
					const d = s[i++];
					if (d === c) break;
					if (c === "\"" && d === "\\" && (s[i] === "\"" || s[i] === "\\")) word += s[i++];
					else word += d;
				}
			} else word += c;
		}
		if (plain < 0) plain = word.length;
		const tilde = (w, unquoted) => w[0] === "~" && unquoted > 0 && (w.length === 1 ? unquoted === 1 : w[1] === "/" && unquoted > 1) ? home + w.slice(1) : w;
		const set = argv.length ? null : /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(word.slice(0, plain));
		if (set) env[set[1]] = tilde(word.slice(set[0].length), plain - set[0].length);
		else argv.push(tilde(word, plain));
	}
	if (!argv[0]) throw bad(Object.keys(env).length ? "only environment values, no program" : "empty");
	return {
		argv,
		env
	};
}
/** D8: the agent's and its pane's variables, or a config that knows agents-bridge would sync the draft a second time. */
var AGENT_VARS = /^(HERDR_|HC_|AGENTS_BRIDGE_|KOALA_EDIT_PROMPT_|CLAUDE)|^(NVIM|NVIM_LISTEN_ADDRESS)$/;
function cleanEnv(env) {
	return Object.fromEntries(Object.entries(env).filter(([k]) => !AGENT_VARS.test(k)));
}
var UI_OPTIONS = {
	rgb: true,
	ext_linegrid: true,
	ext_multigrid: true,
	ext_cmdline: true,
	ext_messages: true,
	ext_popupmenu: true,
	ext_hlstate: true
};
var live = /* @__PURE__ */ new Set();
var hooked = false;
/** SIGKILL to every nvim, synchronously: for the daemon's exit. */
function killAll() {
	for (const p of live) p.killNow();
}
async function startNvim(opts) {
	const cmd = parseCommand(opts.command);
	const [bin, ...args] = cmd.argv;
	const at = args.indexOf("--");
	args.splice(at < 0 ? args.length : at, 0, "--embed");
	let dir = false;
	try {
		dir = fs.statSync(opts.cwd).isDirectory();
	} catch {}
	if (!dir) throw new NvimError("cwd", `no such directory: ${opts.cwd}`);
	const env = {
		...cleanEnv(opts.env ?? process.env),
		...cmd.env,
		MDP_COMPOSER: "1"
	};
	const failed = (e) => {
		opts.log?.(`mdp nvim: cannot start ${path.basename(bin)}: ${e.code ?? "error"}`);
		return e.code === "ENOENT" ? new NvimError("not-found", `command not found: ${bin}`) : new NvimError("spawn", `cannot start ${bin}: ${e.code ?? e.message}`);
	};
	let child;
	try {
		child = spawn(bin, args, {
			cwd: opts.cwd,
			env,
			stdio: "pipe",
			detached: true
		});
	} catch (e) {
		throw failed(e);
	}
	if (child.pid === void 0) throw failed(await new Promise((r) => child.once("error", r)));
	const nvim = new NvimProcess(child, opts);
	if (!hooked) {
		hooked = true;
		process.on("exit", killAll);
	}
	live.add(nvim);
	nvim.record();
	try {
		await nvim.requestWithin(opts.startTimeoutMs ?? 1e4, "nvim_ui_attach", opts.cols, opts.rows, {
			...UI_OPTIONS,
			...opts.ui
		});
	} catch (e) {
		opts.log?.(`mdp nvim: start failed pid=${nvim.pid}: ${e.code}`);
		await nvim.close();
		throw e;
	}
	await nvim.record();
	opts.log?.(`mdp nvim: started pid=${nvim.pid} (${path.basename(bin)})`);
	return nvim;
}
var NvimProcess = class {
	pid;
	child;
	opts;
	decoder = new Decoder();
	nextId = 1;
	pending = /* @__PURE__ */ new Map();
	notes = /* @__PURE__ */ new Set();
	backlog = [];
	requestFn;
	exitFns = /* @__PURE__ */ new Set();
	stderr = Buffer.alloc(0);
	ended;
	gone;
	closing;
	timers = [];
	holds = 0;
	recording = Promise.resolve();
	file;
	done;
	constructor(child, opts) {
		this.child = child;
		this.opts = opts;
		this.pid = child.pid;
		this.file = path.join(opts.runDir, "nvim", `${this.pid}.json`);
		if (opts.onNotification) this.onNotification(opts.onNotification);
		this.requestFn = opts.onRequest;
		for (const s of [
			child.stdin,
			child.stdout,
			child.stderr
		]) s.on("error", () => {});
		child.on("error", () => {});
		child.stdout.on("data", (c) => this.read(c));
		child.stderr.on("data", (c) => {
			this.stderr = Buffer.concat([this.stderr, c.subarray(-8192)]).subarray(-8192);
		});
		this.done = new Promise((resolve) => {
			let drain;
			const end = (code, signal) => {
				clearTimeout(drain);
				if (this.ended) return;
				this.finish(code, signal);
				resolve();
			};
			child.once("exit", (code, signal) => {
				drain = setTimeout(end, DRAIN_MS, code, signal);
			});
			child.once("close", end);
		});
		this.ref(false);
	}
	ref(on) {
		for (const h of [
			this.child,
			this.child.stdin,
			this.child.stdout,
			this.child.stderr
		]) on ? h.ref() : h.unref();
	}
	hold(n) {
		this.holds += n;
		if (this.holds === (n > 0 ? 1 : 0)) this.ref(n > 0);
	}
	request(method, ...args) {
		return this.call(0, method, args);
	}
	requestWithin(timeoutMs, method, ...args) {
		return this.call(timeoutMs, method, args);
	}
	call(timeoutMs, method, args) {
		if (this.gone) return Promise.reject(this.gone);
		return new Promise((resolve, reject) => {
			const id = this.nextId++;
			const bytes = encode([
				0,
				id,
				method,
				args
			]);
			const p = {
				resolve,
				reject
			};
			if (timeoutMs) p.timer = setTimeout(() => {
				this.take(id)?.reject(new NvimError("timeout", `${method} got no answer in ${timeoutMs} ms`));
			}, timeoutMs);
			this.pending.set(id, p);
			this.hold(1);
			this.child.stdin.write(bytes);
		});
	}
	take(id) {
		const p = this.pending.get(id);
		if (!p) return;
		this.pending.delete(id);
		clearTimeout(p.timer);
		this.hold(-1);
		return p;
	}
	notify(method, ...args) {
		if (!this.gone) this.child.stdin.write(encode([
			2,
			method,
			args
		]));
	}
	onNotification(fn) {
		this.notes.add(fn);
		const early = this.backlog;
		this.backlog = void 0;
		for (const [m, a] of early ?? []) this.emit(fn, m, a);
		return () => {
			this.notes.delete(fn);
		};
	}
	onRequest(fn) {
		this.requestFn = fn;
	}
	onExit(fn) {
		const info = this.ended;
		if (info) queueMicrotask(() => fn(info));
		else this.exitFns.add(fn);
		return () => {
			this.exitFns.delete(fn);
		};
	}
	emit(fn, method, args) {
		try {
			fn(method, args);
		} catch (e) {
			this.opts.log?.(`mdp nvim: notification listener failed: ${e.name}`);
		}
	}
	read(chunk) {
		let messages;
		try {
			messages = this.decoder.push(chunk);
			for (const m of messages) this.message(m);
		} catch {
			if (this.gone) return;
			this.fail(new NvimError("protocol", "output on stdout is not msgpack-RPC"));
			this.opts.log?.(`mdp nvim: bad output pid=${this.pid}`);
			this.close();
		}
	}
	message(m) {
		if (!Array.isArray(m)) throw new Error("not rpc");
		const [type, a, b, c] = m;
		if (type === 1) {
			const p = this.take(a);
			if (b === null) p?.resolve(c);
			else p?.reject(new NvimError("rpc", String(Array.isArray(b) ? b[1] : b)));
		} else if (type === 2) {
			const method = String(a), args = b;
			if (this.backlog) {
				if (this.backlog.length < BACKLOG) this.backlog.push([method, args]);
			} else for (const f of [...this.notes]) this.emit(f, method, args);
		} else if (type === 0) this.answer(a, String(b), c);
		else throw new Error("not rpc");
	}
	/** nvim blocks until its request is answered, so it always is. */
	async answer(id, method, args) {
		let reply;
		try {
			if (!this.requestFn) throw new Error(`no handler for ${method}`);
			reply = encode([
				1,
				id,
				null,
				await this.requestFn(method, args)
			]);
		} catch (e) {
			reply = encode([
				1,
				id,
				e.message ?? "failed",
				null
			]);
		}
		if (!this.gone) this.child.stdin.write(reply);
	}
	fail(e) {
		this.gone ??= e;
		for (const id of [...this.pending.keys()]) this.take(id)?.reject(this.gone);
	}
	signal(sig) {
		try {
			process.kill(-this.pid, sig);
		} catch {}
	}
	killNow() {
		this.signal("SIGKILL");
		fs.rmSync(this.file, { force: true });
	}
	close() {
		if (this.closing) return this.closing;
		if (this.ended) return this.done;
		this.fail(new NvimError("closed", "nvim was closed"));
		this.hold(1);
		this.child.stdin.end();
		this.timers = [setTimeout(() => this.signal("SIGTERM"), this.opts.termAfterMs ?? 1e3), setTimeout(() => this.signal("SIGKILL"), this.opts.killAfterMs ?? 3e3)];
		return this.closing = this.done;
	}
	finish(code, signal) {
		for (const t of this.timers) clearTimeout(t);
		this.signal("SIGKILL");
		for (const s of [
			this.child.stdin,
			this.child.stdout,
			this.child.stderr
		]) s.destroy();
		const info = this.ended = {
			code,
			signal,
			stderr: this.stderr.toString("utf8")
		};
		live.delete(this);
		fs.rmSync(this.file, { force: true });
		this.fail(new NvimError("exited", `nvim exited (${signal ?? `code ${code}`})${info.stderr ? `: ${info.stderr.trim().slice(-500)}` : ""}`));
		this.opts.log?.(`mdp nvim: exited pid=${this.pid} ${signal ? `signal=${signal}` : `code=${code}`}`);
		for (const f of this.exitFns) try {
			f(info);
		} catch (e) {
			this.opts.log?.(`mdp nvim: exit listener failed: ${e.name}`);
		}
		this.exitFns.clear();
	}
	/** Writes the pid file with each process of the group. Calls run in order; a failure only costs the sweep. */
	record() {
		return this.recording = this.recording.then(async () => {
			const procs = (await processes()).filter((p) => p.pgid === this.pid);
			if (this.ended || !procs.length) return;
			fs.mkdirSync(path.dirname(this.file), {
				recursive: true,
				mode: 448
			});
			fs.writeFileSync(this.file, JSON.stringify({
				pgid: this.pid,
				owner: process.pid,
				procs
			}), { mode: 384 });
		}).catch(() => {
			this.opts.log?.(`mdp nvim: cannot write the pid file of pid=${this.pid}`);
		});
	}
};
var PS = [
	"-axww",
	"-o",
	"pid=",
	"-o",
	"pgid=",
	"-o",
	"lstart=",
	"-o",
	"command="
];
var PS_OPTS = {
	env: {
		LC_ALL: "C",
		TZ: "UTC"
	},
	encoding: "utf8",
	maxBuffer: 16777216,
	timeout: 5e3
};
var parsePs = (out) => out.split("\n").flatMap((line) => {
	const m = /^\s*(\d+)\s+(\d+)\s+(\S+\s+\S+\s+\d+\s+[\d:]+\s+\d+)\s+(.*)$/.exec(line);
	return m ? [{
		pid: Number(m[1]),
		pgid: Number(m[2]),
		start: m[3],
		command: m[4].trimEnd()
	}] : [];
});
/** Linux: /proc, whose start time in ticks does not move with the clock as `ps lstart` can. */
function procfs() {
	return fs.readdirSync("/proc").flatMap((name) => {
		if (!/^\d+$/.test(name)) return [];
		try {
			const stat = fs.readFileSync(`/proc/${name}/stat`, "utf8");
			const f = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
			const command = fs.readFileSync(`/proc/${name}/cmdline`, "utf8").replaceAll("\0", " ").trimEnd();
			return [{
				pid: Number(name),
				pgid: Number(f[2]),
				start: f[19],
				command
			}];
		} catch {
			return [];
		}
	});
}
function processes() {
	if (process.platform === "linux") return Promise.resolve(procfs());
	return new Promise((resolve, reject) => execFile("/bin/ps", PS, PS_OPTS, (e, out) => e ? reject(e) : resolve(parsePs(out))));
}
/**
* For a starting daemon (it holds the run dir's lock): ends the groups the pid files of an earlier one name, but only
* while a recorded process is still there with the same group, start time and command line, so a reused pid is safe.
*/
function sweepLeftovers(runDir, log) {
	const dir = path.join(runDir, "nvim");
	let names;
	try {
		names = fs.readdirSync(dir);
	} catch {
		return;
	}
	if (!names.length) return;
	let table;
	try {
		table = process.platform === "linux" ? procfs() : parsePs(execFileSync("/bin/ps", PS, PS_OPTS));
	} catch {
		log?.("mdp nvim: cannot list processes; leftovers not swept");
		return;
	}
	for (const name of names) {
		const file = path.join(dir, name);
		try {
			const r = JSON.parse(fs.readFileSync(file, "utf8"));
			if (r.owner === process.pid) continue;
			if (r.pgid > 1 && r.procs.some((p) => table.some((t) => t.pid === p.pid && t.pgid === r.pgid && t.start === p.start && t.command === p.command))) {
				process.kill(-r.pgid, "SIGKILL");
				log?.(`mdp nvim: ended leftover pid=${r.pgid}`);
			}
		} catch {
			log?.(`mdp nvim: bad pid file ${name}`);
		}
		fs.rmSync(file, { force: true });
	}
}
var PUM_ROWS = 15;
var PUM_Z = 100;
function modeOf(mode) {
	if (mode.startsWith("no")) return "operator";
	switch (mode[0]) {
		case "i":
		case "t": return "insert";
		case "R": return "replace";
		case "v": return "visual";
		case "V": return "visual-line";
		case "": return "visual-block";
		case "s":
		case "S":
		case "": return "select";
		case "c": return "cmdline";
		case "r": return "prompt";
		default: return "normal";
	}
}
var blank = () => ({
	t: " ",
	h: 0
});
var handle = (w) => typeof w === "number" ? w : w.id;
var hex = (n) => "#" + (n & 0xffffff).toString(16).padStart(6, "0");
var ROLES = {
	Visual: "visual",
	VisualNOS: "visual",
	Search: "search",
	Substitute: "search",
	CurSearch: "current-search",
	IncSearch: "current-search"
};
/** backgrounds a whole line or window gets: they are the colour scheme's, not a mark's */
var AMBIENT = [
	"Normal",
	"NormalNC",
	"CursorLine",
	"CursorColumn",
	"ColorColumn"
];
var fonts = (a) => ({
	...a.bold && { bold: true },
	...a.italic && { italic: true },
	...(a.underline || a.underdouble || a.underdotted || a.underdashed) && { underline: true },
	...a.undercurl && { undercurl: true },
	...a.strikethrough && { strike: true }
});
var sameStyle = (a, b) => a.role === b.role && a.fg === b.fg && a.bg === b.bg && a.bold === b.bold && a.italic === b.italic && a.underline === b.underline && a.undercurl === b.undercurl && a.strike === b.strike;
/** Cells to a row; `keep` is the cursor's cell, or -1. `at` is that cell as a range of the text. */
function toRow(line, styleOf, keep) {
	const styles = line.map(styleOf);
	const styled = (i) => {
		for (const _ in styles[i]) return true;
		return false;
	};
	let last = line.length - 1;
	while (last >= 0 && last !== keep && (line[last].t === " " || line[last].t === "") && !styled(last)) last--;
	let text = "", end = 0, from = -1, to = -1;
	const cells = [];
	const spans = [];
	for (let i = 0; i <= last; i++) {
		const t = line[i].t;
		if (!t) continue;
		const start = text.length, width = line[i + 1]?.t === "" ? 2 : 1;
		text += t;
		for (let k = start; k < text.length; k++) cells.push(i);
		end = i + width;
		if (keep >= i && keep < end) {
			from = start;
			to = text.length;
		}
		if (!styled(i)) continue;
		const prev = spans.at(-1);
		if (prev && prev.to === start && sameStyle(prev, styles[i])) prev.to = text.length;
		else spans.push({
			from: start,
			to: text.length,
			...styles[i]
		});
	}
	if (from < 0) from = to = text.length;
	return {
		row: end === text.length && cells.every((c, k) => c === k) ? {
			text,
			spans
		} : {
			text,
			spans,
			cells: [...cells, end]
		},
		from,
		to
	};
}
var WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦\u{20000}-\u{3fffd}]|\p{Emoji_Presentation}|️/u;
var segmenter$1;
/** for text the screen makes itself (the popup menu); grid text arrives as cells */
function toCells(s, h) {
	const out = [];
	for (const { segment } of (segmenter$1 ??= new Intl.Segmenter()).segment(s.replace(/[\x00-\x1f]/g, " "))) {
		out.push({
			t: segment,
			h
		});
		if (WIDE.test(segment)) out.push({
			t: "",
			h
		});
	}
	return out;
}
var utf16At = (s, bytes) => Buffer.from(s).subarray(0, Math.max(0, bytes)).toString().length;
var chunks = (content) => Array.isArray(content) ? content.map((c) => String(c[1] ?? "")).join("") : "";
var bounded$1 = (s) => s.length > 2e4 ? s.slice(0, 19999) + "…" : s;
var levelOf = (kind) => /^(emsg|echoerr|lua_error|rpc_error|shell_err)$/.test(kind) ? "error" : kind === "wmsg" ? "warning" : "info";
var Screen = class {
	/** `flush` events seen */
	flushed = 0;
	prompt = -1;
	grids = /* @__PURE__ */ new Map();
	wins = /* @__PURE__ */ new Map();
	hls = /* @__PURE__ */ new Map();
	groups = /* @__PURE__ */ new Map();
	fg = 0;
	bg = 0xffffff;
	cursor = {
		grid: 1,
		row: 0,
		col: 0
	};
	/** per grid: screen rows above the first one (scroll_delta counts those) */
	viewports = /* @__PURE__ */ new Map();
	lines = /* @__PURE__ */ new Map();
	block = [];
	pum = null;
	messages = [];
	nextMessage = 1;
	pending = "";
	setPrompt(win) {
		this.prompt = handle(win);
	}
	/** nvim says msg_clear rarely: the caller drops old messages when the person goes on */
	clearMessages() {
		this.messages = [];
	}
	apply(events) {
		const shows = events.reduce((n, e) => n + (e[0] === "msg_show" ? e.length - 1 : 0), 0);
		for (const event of events) {
			const [name, ...calls] = event;
			for (const a of calls) this.event(name, a, shows);
		}
	}
	event(name, a, shows) {
		switch (name) {
			case "flush":
				this.flushed++;
				break;
			case "grid_resize":
				this.resize(a[0], a[1], a[2]);
				break;
			case "grid_line":
				this.line(a[0], a[1], a[2], a[3]);
				break;
			case "grid_scroll":
				this.scroll(a[0], a[1], a[2], a[3], a[4], a[5]);
				break;
			case "grid_clear":
				for (const l of this.grids.get(a[0])?.lines ?? []) for (let i = 0; i < l.length; i++) l[i] = blank();
				break;
			case "grid_destroy":
				this.grids.delete(a[0]);
				this.wins.delete(a[0]);
				this.viewports.delete(a[0]);
				break;
			case "grid_cursor_goto":
				this.cursor = {
					grid: a[0],
					row: a[1],
					col: a[2]
				};
				break;
			case "default_colors_set":
				this.fg = a[0] < 0 ? this.fg : a[0];
				this.bg = a[1] < 0 ? this.bg : a[1];
				break;
			case "hl_attr_define":
				this.hls.set(a[0], {
					attr: a[1],
					info: a[3] ?? []
				});
				break;
			case "hl_group_set":
				this.groups.set(a[0], a[1]);
				break;
			case "win_pos":
				this.wins.set(a[0], {
					float: false,
					win: handle(a[1]),
					row: a[2],
					col: a[3],
					hidden: false
				});
				break;
			case "win_float_pos":
				this.wins.set(a[0], {
					float: true,
					win: handle(a[1]),
					corner: a[2],
					anchor: a[3],
					row: a[4],
					col: a[5],
					z: a[7] ?? 50,
					order: a[8] ?? 0,
					screen: a[10] === void 0 ? void 0 : [a[9], a[10]],
					hidden: false
				});
				break;
			case "win_hide": {
				const w = this.wins.get(a[0]);
				if (w) w.hidden = true;
				break;
			}
			case "win_close": {
				const w = this.wins.get(a[0]);
				if (w) w.hidden = true;
				break;
			}
			case "win_viewport": {
				const before = this.viewports.get(a[0]);
				this.viewports.set(a[0], {
					topline: a[2],
					botline: a[3],
					lines: a[6],
					top: Math.max(a[2], before ? before.top + (a[7] ?? a[2] - before.topline) : a[2])
				});
				break;
			}
			case "cmdline_show":
				this.lines.set(a[5], {
					first: a[2],
					prompt: a[3],
					text: chunks(a[0]),
					pos: a[1],
					indent: a[4]
				});
				break;
			case "cmdline_pos": {
				const l = this.lines.get(a[1]);
				if (l) {
					l.pos = a[0];
					delete l.special;
				}
				break;
			}
			case "cmdline_special_char": {
				const l = this.lines.get(a[2]);
				if (l) l.special = {
					c: a[0],
					shift: a[1]
				};
				break;
			}
			case "cmdline_hide": {
				const level = a[0] ?? Math.max(0, ...this.lines.keys());
				for (const k of [...this.lines.keys()]) if (k >= level) this.lines.delete(k);
				if (this.pum?.grid === -1) this.pum = null;
				break;
			}
			case "cmdline_block_show":
				this.block = a[0].map(chunks);
				break;
			case "cmdline_block_append":
				this.block = [...this.block, chunks(a[0])].slice(-200);
				break;
			case "cmdline_block_hide":
				this.block = [];
				break;
			case "popupmenu_show":
				this.pum = {
					items: a[0],
					selected: a[1],
					row: a[2],
					col: a[3],
					grid: a[4]
				};
				break;
			case "popupmenu_select":
				if (this.pum) this.pum.selected = a[0];
				break;
			case "popupmenu_hide":
				this.pum = null;
				break;
			case "msg_show":
				this.show(a, shows);
				break;
			case "msg_clear":
				this.messages = [];
				break;
			case "msg_showcmd":
				this.pending = chunks(a[0]);
				break;
			case "msg_history_show":
				this.messages = [];
				for (const [kind, content, append] of a[0].slice(-50)) this.add(kind, chunks(content), append);
		}
	}
	show([kind, content, replaceLast, , append, id], shows) {
		if (kind === "empty") {
			if (shows === 1) this.messages = [];
			return;
		}
		const text = chunks(content);
		const target = (id === void 0 || id === -1 ? void 0 : this.messages.find((m) => m.from === id)) ?? (replaceLast ? this.messages.at(-1) : void 0);
		if (!target) return this.add(kind, text, append, id);
		Object.assign(target, {
			kind: levelOf(kind),
			text: bounded$1(text.trimEnd()),
			from: id
		});
	}
	add(kind, text, append, from) {
		const last = this.messages.at(-1);
		if (append && last) {
			last.text = bounded$1(last.text + text);
			return;
		}
		if (!text.trim()) return;
		this.messages.push({
			id: this.nextMessage++,
			kind: levelOf(kind),
			text: bounded$1(text.trimEnd()),
			from
		});
		if (this.messages.length > 50) this.messages.shift();
	}
	resize(id, w, h) {
		const old = this.grids.get(id)?.lines ?? [];
		this.grids.set(id, {
			w,
			lines: Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => old[r]?.[c] ?? blank()))
		});
	}
	line(id, row, col, cells) {
		const g = this.grids.get(id), line = g?.lines[row];
		if (!line) return;
		let h = 0;
		for (const [t, hl, repeat = 1] of cells) {
			if (hl !== void 0) h = hl;
			for (let k = 0; k < repeat && col < g.w; k++) line[col++] = {
				t,
				h
			};
		}
	}
	scroll(id, top, bot, left, right, rows) {
		const lines = this.grids.get(id)?.lines;
		if (!lines) return;
		const src = lines.map((l) => l.slice(left, right));
		for (let r = top; r < bot; r++) {
			if (r + rows < top || r + rows >= bot || !lines[r]) continue;
			for (let c = left; c < right; c++) lines[r][c] = src[r + rows][c - left];
		}
	}
	has(h, ui) {
		return !!this.hls.get(h)?.info.some((i) => i.ui_name === ui);
	}
	colors(a) {
		const fg = a.foreground ?? this.fg, bg = a.background ?? this.bg;
		return a.reverse ? {
			fg: bg,
			bg: fg
		} : {
			fg,
			bg
		};
	}
	/** D2's rule for the prompt's text */
	promptStyle() {
		const ambient = /* @__PURE__ */ new Set([this.bg]);
		for (const name of AMBIENT) {
			const bg = this.hls.get(this.groups.get(name) ?? -1)?.attr.background;
			if (bg !== void 0) ambient.add(bg);
		}
		const seen = /* @__PURE__ */ new Map();
		const make = (h) => {
			const hl = this.hls.get(h);
			if (!h || !hl) return {};
			const { attr, info } = hl;
			const role = ROLES[info.findLast((i) => ROLES[i.ui_name ?? ""])?.ui_name ?? info.findLast((i) => ROLES[i.hi_name ?? ""])?.hi_name ?? ""];
			if (role) return {
				role,
				...fonts(attr)
			};
			if (!attr.reverse && (attr.background === void 0 || ambient.has(attr.background))) return fonts(attr);
			const { fg, bg } = this.colors(attr);
			return {
				fg: hex(fg),
				bg: hex(bg),
				...fonts(attr)
			};
		};
		return (c) => seen.get(c.h) ?? (seen.set(c.h, make(c.h)), seen.get(c.h));
	}
	/** A float keeps its colours: the commonest pair is the float's, spans carry what differs. */
	paint(lines, cursor) {
		const tally = {
			fg: /* @__PURE__ */ new Map(),
			bg: /* @__PURE__ */ new Map()
		};
		const count = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
		for (const l of lines) for (const c of l) {
			const { fg, bg } = this.colors(this.hls.get(c.h)?.attr ?? {});
			count(tally.bg, bg);
			if (c.t !== " " && c.t !== "") count(tally.fg, fg);
		}
		const top = (m, or) => [...m].reduce((best, e) => e[1] > best[1] ? e : best, [or, 0])[0];
		const fg = top(tally.fg, this.fg), bg = top(tally.bg, this.bg);
		const styleOf = (c) => {
			const attr = this.hls.get(c.h)?.attr ?? {}, own = this.colors(attr), font = fonts(attr);
			return {
				...(c.t !== " " || font.underline || font.undercurl || font.strike) && own.fg !== fg && { fg: hex(own.fg) },
				...own.bg !== bg && { bg: hex(own.bg) },
				...font
			};
		};
		let at;
		return {
			rows: lines.map((l, r) => {
				const here = cursor?.row === r;
				const made = toRow(l, styleOf, here ? cursor.col : -1);
				if (here) at = {
					row: r,
					from: made.from,
					to: made.to
				};
				return made.row;
			}),
			fg: hex(fg),
			bg: hex(bg),
			at
		};
	}
	promptGrid() {
		for (const [id, w] of this.wins) if (!w.float && w.win === this.prompt) return id;
		return -1;
	}
	/** Where a float sits, seen from the page: the prompt, nvim's screen, or a float that is shown. */
	anchorOf(w, grid, prompt) {
		let { anchor, row, col } = w;
		const corner = w.corner;
		for (let hops = 0; hops < 16; hops++) {
			const on = this.wins.get(anchor), g = this.grids.get(anchor);
			if (!on?.float || !on.hidden || !g) break;
			row += on.row - (on.corner[0] === "S" ? g.lines.length : 0);
			col += on.col - (on.corner[1] === "E" ? g.w : 0);
			anchor = on.anchor;
		}
		const on = this.wins.get(anchor);
		if (anchor === prompt) return {
			to: "prompt",
			corner,
			row,
			cell: col
		};
		if (on?.float && !on.hidden) return {
			to: "float",
			id: anchor,
			corner,
			row,
			cell: col
		};
		if (on && !on.float) {
			row += on.row;
			col += on.col;
		} else if (anchor !== 1 && w.screen) {
			const [r, c] = w.screen;
			return this.onEditor("NW", r, c, grid);
		}
		return this.onEditor(corner, row, col, grid);
	}
	onEditor(corner, row, cell, grid) {
		const height = grid.lines.length, screen = this.grids.get(1)?.lines.length ?? 0;
		return {
			to: "editor",
			corner,
			row,
			cell,
			...(corner[0] === "S" ? row - height : row) + height / 2 > screen / 2 && { lower: true }
		};
	}
	floats(prompt, inCmdline) {
		const out = [];
		for (const [id, w] of this.wins) {
			const grid = this.grids.get(id);
			if (!w.float || w.hidden || !grid?.w || !grid.lines.length) continue;
			if (grid.lines.every((l) => l.every((c) => c.t === " ")) && grid.lines.some((l) => l.some((c) => (this.hls.get(c.h)?.attr.blend ?? 0) > 0))) continue;
			const cursor = !inCmdline && this.cursor.grid === id ? this.cursor : null;
			const { rows, fg, bg, at } = this.paint(grid.lines, cursor);
			out.push({
				id,
				rows,
				cols: grid.w,
				fg,
				bg,
				anchor: this.anchorOf(w, grid, prompt),
				z: w.z,
				order: w.order,
				...at && { at }
			});
		}
		const menu = this.completionMenu(prompt);
		if (menu) out.push(menu);
		return out.sort((a, b) => a.z - b.z || a.order - b.order || a.id - b.id).map(({ order, ...f }) => f);
	}
	/** nvim's completion menu in a window, which ext_popupmenu leaves to us: a float below the word (id 0) */
	completionMenu(prompt) {
		const p = this.pum;
		if (!p || p.grid === -1 || !p.items.length) return null;
		const first = Math.min(Math.max(0, p.selected - PUM_ROWS + 1), Math.max(0, p.items.length - PUM_ROWS));
		const group = (name) => this.groups.get(name) ?? 0;
		const lines = p.items.slice(first, first + PUM_ROWS).map((item, i) => toCells(item.slice(0, 3).filter(Boolean).join(" ").slice(0, 200), group(first + i === p.selected ? "PmenuSel" : "Pmenu")));
		const cols = Math.max(...lines.map((l) => l.length));
		for (const l of lines) {
			const h = l[0]?.h ?? group("Pmenu");
			while (l.length < cols) l.push({
				t: " ",
				h
			});
		}
		const { rows, fg, bg } = this.paint(lines, null);
		return {
			id: 0,
			rows,
			cols,
			fg,
			bg,
			anchor: {
				...p.grid === prompt ? { to: "prompt" } : this.wins.get(p.grid)?.float ? {
					to: "float",
					id: p.grid
				} : { to: "editor" },
				corner: "NW",
				row: p.row + 1,
				cell: p.col
			},
			z: PUM_Z,
			order: 1e400
		};
	}
	cmdline() {
		const level = Math.max(0, ...this.lines.keys()), l = this.lines.get(level);
		if (!l) return null;
		let text = l.text, cursor = utf16At(l.text, l.pos);
		if (l.special) {
			const over = l.special.shift ? 0 : String.fromCodePoint(text.codePointAt(cursor) ?? 0).length;
			text = text.slice(0, cursor) + l.special.c + text.slice(cursor + over);
		}
		const before = (this.block.length ? this.block.join("\n") + "\n" : "") + " ".repeat(l.indent);
		const menu = this.pum?.grid === -1 ? this.pum : null;
		const first = menu ? Math.min(Math.max(0, menu.selected - 500 + 1), Math.max(0, menu.items.length - 500)) : 0;
		return {
			first: l.first,
			prompt: l.prompt,
			text: before + text,
			cursor: before.length + cursor,
			...menu && { menu: {
				items: menu.items.slice(first, first + 500).map((i) => String(i[0])),
				selected: menu.selected < 0 ? -1 : menu.selected - first
			} }
		};
	}
	view(caller = {}) {
		const id = this.promptGrid(), grid = this.grids.get(id), cmdline = this.cmdline();
		const cursor = !cmdline && this.cursor.grid === id ? this.cursor : null;
		const rows = [];
		let at = null;
		const styleOf = this.promptStyle();
		for (const [r, line] of (grid?.lines ?? []).entries()) {
			if (line[0] && this.has(line[0].h, "EndOfBuffer")) continue;
			const end = line.at(-1);
			const cells = end?.t === ">" && this.has(end.h, "NonText") ? [...line.slice(0, -1), blank()] : line;
			const here = cursor?.row === r;
			const made = toRow(cells, styleOf, here ? cursor.col : -1);
			if (here) at = {
				row: rows.length,
				from: made.from,
				to: made.to
			};
			rows.push(made.row);
		}
		const v = this.viewports.get(id);
		const top = v?.top ?? 0;
		return {
			mode: modeOf(caller.mode ?? "n"),
			recording: caller.recording ?? "",
			pending: this.pending,
			rows,
			scroll: caller.scroll ?? {
				top,
				total: top + rows.length + Math.max(0, (v?.lines ?? 0) - (v?.botline ?? 0))
			},
			at,
			cmdline,
			floats: this.floats(id, !!cmdline),
			messages: this.messages.map(({ from, ...m }) => m)
		};
	}
};
// src/daemon/nvim-setup.ts
var SETUP_LUA = String.raw`
local initial = ...
local api, fn = vim.api, vim.fn
local M = {}
_G.__mdp = M
local function note(name, arg) vim.rpcnotify(0, name, arg) end
local function term(s) return api.nvim_replace_termcodes(s, true, true, true) end
local group = api.nvim_create_augroup('mdp_composer', { clear = true })
local function au(events, opts) opts.group = group; api.nvim_create_autocmd(events, opts) end

local WIN = { wrap = true, linebreak = true, number = false, relativenumber = false, signcolumn = 'no', foldcolumn = '0',
  statuscolumn = '', winbar = '', conceallevel = 0, foldenable = false, colorcolumn = '' }
local GLOBAL = { laststatus = 0, showtabline = 0, cmdheight = 0, mouse = 'a', showcmd = true, showcmdloc = 'last', winbar = '' }

-- text ---------------------------------------------------------------------------------------------------------------
local function lines_of() return api.nvim_buf_get_lines(M.buf, 0, -1, false) end
local function text_of() return table.concat(lines_of(), '\n') end
local CHAR = '()([%z\1-\127\194-\253][\128-\191]*)'
local function u16(s) local n = 0; for _, c in s:gmatch(CHAR) do n = n + (#c == 4 and 2 or 1) end; return n end
local function byte_at(s, units)
  local n = 0
  for p, c in s:gmatch(CHAR) do
    if n >= units then return p - 1 end
    n = n + (#c == 4 and 2 or 1)
  end
  return #s
end

-- completion and rendering off ----------------------------------------------------------------------------------------
local function quiet()
  if not api.nvim_buf_is_loaded(M.buf) then return end
  vim.b[M.buf].completion = false
  for k, v in pairs({ complete = '', omnifunc = '', completefunc = '' }) do
    if vim.bo[M.buf][k] ~= v then vim.bo[M.buf][k] = v end
  end
  if fn.exists('+autocomplete') == 1 and api.nvim_get_option_value('autocomplete', { buf = M.buf }) ~= false then
    pcall(api.nvim_set_option_value, 'autocomplete', false, { buf = M.buf })
  end
  if package.loaded.cmp then pcall(api.nvim_buf_call, M.buf, function() require('cmp').setup.buffer({ enabled = false }) end) end
  if package.loaded['render-markdown'] and not M.raw then
    M.raw = pcall(api.nvim_buf_call, M.buf, function() require('render-markdown').buf_disable() end)
  end
end

-- Esc -----------------------------------------------------------------------------------------------------------------
local function default_register()
  local cb = vim.o.clipboard
  return cb:find('unnamedplus') and '+' or cb:find('unnamed') and '*' or '"'
end
local ESC = term('<Esc>')
local mine -- a buffer-local Esc of the person, which ours replaces
local function users_esc()
  if mine then return mine end
  for _, m in ipairs(api.nvim_get_keymap('n')) do if term(m.lhs) == ESC then return m end end
end
-- their mapping under another name, so nvim runs it with its own expr, remap and script rules
local function as_plug(m)
  local d = vim.deepcopy(m)
  d.lhs, d.lhsraw, d.lhsrawalt, d.buffer, d.nowait = '<Plug>(mdp-user)', term('<Plug>(mdp-user)'), nil, 1, 0
  -- a leading Esc in a recursive rhs would be ours again; in normal mode it does nothing anyway
  if d.rhs and d.noremap == 0 and d.expr == 0 then d.rhs = d.rhs:gsub('^<[Ee][Ss][Cc]>', '') end
  api.nvim_buf_call(M.buf, function() fn.mapset('n', false, d) end)
end
local running, clean = false, false
local function esc()
  -- an Esc their mapping sends itself
  if running then return api.nvim_feedkeys(ESC, 'ni', false) end
  local count, register = vim.v.count, vim.v.register
  clean = count == 0 and register == default_register() and fn.reg_recording() == '' and fn.reg_executing() == ''
    and api.nvim_get_current_win() == M.win
  local m = users_esc()
  local keys = ''
  if m and m.rhs ~= '' then
    as_plug(m)
    running = true
    keys = (register ~= default_register() and '"' .. register or '') .. (count > 0 and tostring(count) or '') .. term('<Plug>(mdp-user)')
  end
  api.nvim_feedkeys(keys .. term('<Plug>(mdp-after)'), 'mi', false)
end
function M.after()
  running = false
  if clean and api.nvim_get_mode().mode == 'n' and api.nvim_get_current_win() == M.win then note('mdp_leave') end
  clean = false
end
local function wrap_esc()
  local m = api.nvim_buf_call(M.buf, function() return fn.maparg('<Esc>', 'n', false, true) end)
  if m.buffer == 1 then
    if m.desc == 'mdp-esc' then return end
    mine = m
  end
  vim.keymap.set('n', '<Esc>', esc, { buffer = M.buf, nowait = true, desc = 'mdp-esc' })
end

-- the buffer and its window -------------------------------------------------------------------------------------------
local forcing, asked = false, false
local function force()
  asked = false
  if forcing or not (M.buf and api.nvim_win_is_valid(M.win)) then return end
  forcing = true
  for k, v in pairs(WIN) do
    if api.nvim_get_option_value(k, { win = M.win }) ~= v then api.nvim_set_option_value(k, v, { win = M.win, scope = 'local' }) end
  end
  for k, v in pairs(GLOBAL) do if vim.go[k] ~= v then vim.go[k] = v end end
  quiet()
  forcing = false
end
-- once per burst: a plugin that sets an option back must not make a busy loop
local function force_soon()
  if asked or forcing then return end
  asked = true
  vim.schedule(function() local ok = pcall(force); if not ok then forcing = false end end)
end

local function keys_of_buffer()
  local buf = M.buf
  vim.keymap.set('n', '<Plug>(mdp-after)', '<Cmd>lua __mdp.after()<CR>', { buffer = buf })
  wrap_esc()
  -- :close refuses the last window; these mean quit
  vim.keymap.set('n', '<C-w>c', '<Cmd>quit<CR>', { buffer = buf })
  -- keys that ask for nvim's completion, which is the page's here; with nothing to complete from, <C-n> types itself
  for _, k in ipairs({ '<C-Space>', '<C-n>', '<C-p>', '<C-x>' }) do
    if api.nvim_buf_call(buf, function() return fn.maparg(k, 'i') end) == '' then vim.keymap.set('i', k, '<Nop>', { buffer = buf }) end
  end
end

-- where the cursor and the selection are, without the text
local function place()
  local w = api.nvim_get_current_win() == M.win and M.win or nil
  local c = api.nvim_win_get_cursor(M.win)
  local v = w and fn.getpos('v')
  return { row = c[1] - 1, col = c[2], vrow = v and v[2] - 1 or nil, vcol = v and v[3] - 1 or nil, rec = fn.reg_recording() }
end

local function attach(lines)
  local buf = api.nvim_create_buf(true, false)
  M.buf, M.raw, mine = buf, false, nil
  -- before the name: naming opens a swap file, and two composers would fight over the same one
  vim.bo[buf].swapfile = false
  api.nvim_buf_set_name(buf, 'mdp://prompt')
  vim.bo[buf].buftype = 'acwrite'
  vim.bo[buf].bufhidden = 'hide'
  -- the initial text is not a change to undo
  vim.bo[buf].undolevels = -1
  api.nvim_buf_set_lines(buf, 0, -1, false, lines)
  vim.bo[buf].undolevels = -123456
  api.nvim_win_set_buf(M.win, buf)
  api.nvim_set_current_win(M.win)
  vim.bo[buf].filetype = 'markdown'
  vim.bo[buf].modified = false
  au('BufWriteCmd', { buffer = buf, callback = function() vim.bo[buf].modified = false; note('mdp_write') end })
  au({ 'BufWinEnter', 'WinEnter', 'InsertEnter', 'LspAttach' }, { buffer = buf, callback = function(e)
    if e.event == 'BufWinEnter' then M.raw = false end
    force_soon()
  end })
  -- a key wait answers no calls: the page's text and cursor are told as they change
  -- only what changed, this runs for every key typed. The lines are right in on_lines (on_bytes can come before them,
  -- as with J) and the column in on_bytes.
  api.nvim_buf_attach(buf, false, {
    on_lines = function(_, b, _, first, last, now)
      if b ~= M.buf then return true end
      note('mdp_pre', { rec = fn.reg_recording(), splice = { first, last - first, api.nvim_buf_get_lines(b, first, now, false) } })
    end,
    on_bytes = function(_, b, _, sr, sc, _, _, _, _, er, ec)
      if b ~= M.buf then return true end
      note('mdp_pre', { row = math.min(sr + er, api.nvim_buf_line_count(b) - 1), col = er == 0 and sc + ec or ec, rec = fn.reg_recording() })
    end,
  })
  keys_of_buffer()
  force()
end

local function ensure()
  if not api.nvim_buf_is_valid(M.buf) then
    if not api.nvim_win_is_valid(M.win) then M.win = api.nvim_get_current_win() end
    return attach(M.lines)
  end
  if not api.nvim_buf_is_loaded(M.buf) then
    fn.bufload(M.buf)
    api.nvim_buf_set_lines(M.buf, 0, -1, false, M.lines)
    keys_of_buffer()
  end
  -- the second window of a quit: it takes over, or goes when the quit was refused
  if M.spare then
    if not api.nvim_win_is_valid(M.win) then M.win = M.spare
    elseif api.nvim_win_is_valid(M.spare) then pcall(api.nvim_win_close, M.spare, true) end
    M.spare = nil
  end
  if not api.nvim_win_is_valid(M.win) then
    M.win = fn.win_findbuf(M.buf)[1] or api.nvim_get_current_win()
    api.nvim_win_set_buf(M.win, M.buf)
  elseif api.nvim_win_get_buf(M.win) ~= M.buf then
    api.nvim_win_set_buf(M.win, M.buf)
  end
  wrap_esc()
end

-- calls ---------------------------------------------------------------------------------------------------------------
local alts, alts_at = nil, 0
local function alt_of(mode)
  local seen, out = {}, {}
  for _, list in ipairs({ api.nvim_get_keymap(mode), api.nvim_buf_get_keymap(M.buf, mode) }) do
    for _, m in ipairs(list) do
      local k = m.lhs:match('^<[MA]%-(>)>') or m.lhs:match('^<[MA]%-([^>]+)>')
      -- nvim spells Ctrl letters in capitals
      if k then k = k:gsub('C%-(%u)$', function(c) return 'C-' .. c:lower() end) end
      if k and not seen[k] then seen[k] = true; out[#out + 1] = k end
    end
  end
  table.sort(out)
  return out
end

-- a block's text: all its lines, drawn or not, and whole lines however they wrap
local function block_of()
  if fn.exists('*getregion') == 0 or api.nvim_get_mode().mode ~= '\22' or api.nvim_get_current_win() ~= M.win then return end
  local v, c = fn.getpos('v'), fn.getpos('.')
  if fn.getcurpos()[5] ~= vim.v.maxcol then return table.concat(fn.getregion(v, c, { type = '\22' }), '\n') end
  -- after $ each line goes to its own end: ask for the widest, then take the padding off
  local top, bottom = math.min(v[2], c[2]), math.max(v[2], c[2])
  local lines, width = api.nvim_buf_get_lines(M.buf, top - 1, bottom, false), 1
  for _, l in ipairs(lines) do width = math.max(width, fn.strdisplaywidth(l)) end
  local out = fn.getregion(v, c, { type = '\22' .. width })
  for i, s in ipairs(out) do
    local kept = s:gsub(' +$', '')
    out[i] = kept == '' and '' or kept .. lines[i]:match('[ \t]*$')
  end
  return table.concat(out, '\n')
end

function M.snap(rows, resized)
  ensure()
  force()
  local win = M.win
  local total = api.nvim_win_text_height(win, {}).all
  local info = fn.getwininfo(win)[1]
  local skip = api.nvim_win_call(win, function() return fn.winsaveview().skipcol end)
  -- all of it fits: a scroll from before the grid grew is undone
  if total <= rows and (info.topline > 1 or skip > 0) then
    api.nvim_win_call(win, function() fn.winrestview({ topline = 1, skipcol = 0 }) end)
    info, skip = fn.getwininfo(win)[1], 0
  end
  local function hidden()
    local n = info.topline > 1 and api.nvim_win_text_height(win, { end_row = info.topline - 2 }).all or 0
    return n + math.floor(skip / math.max(1, info.width))
  end
  local above = hidden()
  -- a new height may leave room below the last line: scroll back to fill it
  if resized and total > rows and total - above < rows then
    api.nvim_win_call(win, function() vim.cmd('normal! ' .. (rows - total + above) .. '\25') end)
    info, skip = fn.getwininfo(win)[1], api.nvim_win_call(win, function() return fn.winsaveview().skipcol end)
    above = hidden()
  end
  local now = vim.uv.now()
  if not alts or now - alts_at > 500 then
    alts, alts_at = { normal = alt_of('n'), insert = alt_of('i'), visual = alt_of('x') }, now
  end
  local s = place()
  M.lines = lines_of()
  s.text = text_of()
  s.selected = block_of()
  s.win, s.total, s.above, s.alt = win, total, above, alts
  s.timeout = vim.o.timeout and vim.o.timeoutlen or 0
  vim.cmd('redraw')
  note('mdp_mark')
  return s
end

function M.paste(on)
  if on and not M.saved then
    M.saved = { paste = vim.o.paste, backspace = vim.o.backspace }
    vim.o.paste, vim.o.backspace = true, 'indent,eol,start'
  elseif not on and M.saved then
    local s = M.saved
    M.saved = nil
    vim.o.paste, vim.o.backspace = s.paste, s.backspace
  end
end
au({ 'InsertLeave', 'SafeState' }, { callback = function(e)
  M.paste(false)
  if e.event == 'SafeState' then running = false end
end })

-- characters typed without mappings, abbreviations or indentation; erase is keys before them
function M.type(s, erase)
  local m = api.nvim_get_mode().mode:sub(1, 1)
  local insert = m == 'i' or m == 'R'
  s = s:gsub('\r\n?', '\n'):gsub('%z', ''):gsub('[\1-\8\11-\31\127]', '\22%0'):gsub('\n', '\r')
  if insert then api.nvim_feedkeys(term('<Cmd>lua __mdp.paste(true)<CR>'), 'n', false) end
  if erase and erase ~= '' then api.nvim_feedkeys(term(erase), 'nt', false) end
  api.nvim_feedkeys(s, 'nt', true)
  if insert then api.nvim_feedkeys(term('<Cmd>lua __mdp.paste(false)<CR>'), 'n', false) end
end

function M.replace(from, to, s)
  if api.nvim_get_current_win() ~= M.win then return end
  local lines, c = lines_of(), api.nvim_win_get_cursor(M.win)
  local row, col = c[1], c[2]
  local base = 0
  for i = 1, row - 1 do base = base + u16(lines[i]) + 1 end
  local line = lines[row]
  from, to = from - base, to - base
  if from < 0 or to < from or to > u16(line) then return end
  local a, b = byte_at(line, from), byte_at(line, to)
  if a > col or b < col then return end
  local erase = string.rep('<BS>', fn.strcharlen(line:sub(a + 1, col))) .. string.rep('<Del>', fn.strcharlen(line:sub(col + 1, b)))
  -- Replace mode's <BS> restores instead of deleting
  if erase ~= '' and api.nvim_get_mode().mode:sub(1, 1) == 'R' then erase = '<Insert>' .. erase .. '<Insert>' end
  M.type(s, erase)
end

local function boundary(s, i) -- i bytes is between two characters
  local b = s:byte(i + 1)
  return not b or b < 128 or b >= 192
end
function M.set(new)
  ensure()
  local old = text_of()
  if old == new then return end
  local m = api.nvim_get_mode().mode:sub(1, 1)
  if m == 'v' or m == 'V' or m == '\22' or m == 's' or m == 'S' or m == '\19' then vim.cmd('normal! \27') end
  local max = math.min(#old, #new)
  local p = 0
  while p < max and old:byte(p + 1) == new:byte(p + 1) do p = p + 1 end
  while not (boundary(old, p) and boundary(new, p)) do p = p - 1 end
  local s = 0
  while s < max - p and old:byte(#old - s) == new:byte(#new - s) do s = s + 1 end
  while not (boundary(old, #old - s) and boundary(new, #new - s)) do s = s - 1 end
  local function pos(text, off)
    local row, start = 0, 0
    while true do
      local nl = text:find('\n', start + 1, true)
      if not nl or nl > off then return row, off - start end
      row, start = row + 1, nl
    end
  end
  local c = api.nvim_win_get_cursor(M.win)
  local o = c[2]
  local lines = lines_of()
  for i = 1, c[1] - 1 do o = o + #lines[i] + 1 end
  if o > p then o = o >= #old - s and o + #new - #old or math.min(o, #new - s) end
  while o > 0 and not boundary(new, o) do o = o - 1 end
  local sr, sc = pos(old, p)
  local er, ec = pos(old, #old - s)
  local function undo_break() api.nvim_buf_call(M.buf, function() vim.cmd('let &l:undolevels = &l:undolevels') end) end
  undo_break()
  api.nvim_buf_set_text(M.buf, sr, sc, er, ec, vim.split(new:sub(p + 1, #new - s), '\n', { plain = true }))
  undo_break()
  local row, col = pos(new, o)
  api.nvim_win_set_cursor(M.win, { row + 1, col })
end

function M.enter(fresh)
  local mode = api.nvim_get_mode().mode
  local m = mode:sub(1, 1)
  if m == 'i' or m == 'R' or m == 'c' or m == 't' or m == 'r' or api.nvim_get_current_win() ~= M.win then return end
  local keys = m ~= 'n' and ESC or ''
  local c = api.nvim_win_get_cursor(M.win)
  local last = api.nvim_buf_get_mark(M.buf, '^')
  local char = fn.strcharpart(api.nvim_get_current_line():sub(c[2] + 1), 0, 1)
  -- unmoved since insert mode was left behind the cursor's character: go on there
  local after = fresh or (last[1] == c[1] and last[2] > c[2] and last[2] <= c[2] + #char)
  api.nvim_feedkeys(keys .. (after and 'a' or 'i'), 'n', false)
end

-- start ---------------------------------------------------------------------------------------------------------------
local function start()
  local win = api.nvim_get_current_win()
  local function floating(w) return api.nvim_win_get_config(w).relative ~= '' end
  if floating(win) then
    for _, w in ipairs(api.nvim_list_wins()) do if not floating(w) then win = w; break end end
  end
  -- a tree or a dashboard split opened at start
  for _, w in ipairs(api.nvim_list_wins()) do if w ~= win and not floating(w) then pcall(api.nvim_win_close, w, false) end end
  M.win = win
  local before = api.nvim_win_get_buf(win)
  M.lines = vim.split(initial, '\n', { plain = true })
  attach(M.lines)
  if api.nvim_buf_is_valid(before) and api.nvim_buf_get_name(before) == '' and not vim.bo[before].modified then
    pcall(api.nvim_buf_delete, before, {})
  end
  api.nvim_win_set_cursor(win, { #M.lines, #M.lines[#M.lines] })

  local watched = { 'complete', 'omnifunc', 'completefunc', 'autocomplete' }
  for k in pairs(vim.tbl_extend('keep', vim.deepcopy(WIN), GLOBAL)) do watched[#watched + 1] = k end
  au('OptionSet', { pattern = watched, callback = force_soon })
  au('ModeChanged', { pattern = '*:n', callback = function() pcall(wrap_esc) end })
  au('User', { pattern = 'VeryLazy', callback = force_soon })
  au('QuitPre', { callback = function()
    if not api.nvim_buf_is_valid(M.buf) then return end
    -- the draft has the text; unmodified, no quit stops at a question
    vim.bo[M.buf].modified = false
    if api.nvim_get_current_win() ~= M.win or api.nvim_get_current_buf() ~= M.buf then return end
    M.spare = api.nvim_open_win(M.buf, false, { split = 'above', win = M.win, noautocmd = true })
    note('mdp_leave')
    vim.schedule(function() ensure(); force() end)
  end })
  au('VimLeavePre', { callback = function()
    local ok, s = pcall(function() local s = place(); s.text = text_of(); return s end)
    note('mdp_bye', { info = ok and s or nil, dying = vim.v.dying })
  end })

  local sent = ''
  vim.on_key(function()
    pcall(function()
      if fn.reg_executing() ~= '' or api.nvim_get_mode().mode:sub(1, 1) == 'i' then return end
      local s = place()
      local key = table.concat({ s.row, s.col, s.vrow or '', s.vcol or '', s.rec, api.nvim_buf_get_changedtick(M.buf) }, ',')
      if key ~= sent then sent = key; note('mdp_pre', s) end
    end)
  end, api.nvim_create_namespace('mdp_composer'))
  note('mdp_ready')
end

-- after what the config schedules for after start (VeryLazy)
local function soon() vim.schedule(function() vim.schedule(function()
  local ok, err = pcall(start)
  if not ok then note('mdp_ready', tostring(err)) end
end) end) end
if vim.v.vim_did_enter == 1 then soon() else au('VimEnter', { once = true, callback = soon }) end
`;
// src/daemon/nvim-session.ts
/** nvim's screen keeps a terminal's height, so floats and pagers have room; only the prompt's grid follows the text */
var UI_ROWS = 40;
var SETUP_TIMEOUT_MS = 1e4;
/** a prompt at start (a config's confirm) is dismissed after this */
var START_PROMPT_MS = 1500;
var COALESCE_MS = 15;
var PASTE_CHUNK = 32768;
var INPUT_CHUNK = 4e3;
/** answers kept for a repeated seq */
var KEPT = 16;
/** waits for a key, a mapping's next key, or an answer to a prompt: a deferred call would wait with it */
var stuck = (m) => m.blocking || m.mode[0] === "r";
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var segmenter;
/** Cursor and selection as UTF-16 offsets; nvim counts bytes. */
function offsets(t, mode) {
	const lines = t.text.split("\n");
	const starts = [0];
	for (const l of lines) starts.push(starts.at(-1) + l.length + 1);
	const at = (row, col) => {
		const r = Math.max(0, Math.min(row, lines.length - 1));
		return starts[r] + Buffer.from(lines[r]).subarray(0, Math.max(0, col)).toString().length;
	};
	const cursor = at(t.row, t.col);
	if (t.vrow === void 0 || !(mode.startsWith("visual") || mode === "select")) return {
		cursor,
		selection: null
	};
	if (mode === "visual-line") {
		const [a, b] = t.vrow < t.row ? [t.vrow, t.row] : [t.row, t.vrow];
		return {
			cursor,
			selection: {
				from: starts[a],
				to: starts[b] + (lines[b]?.length ?? 0)
			}
		};
	}
	const other = at(t.vrow, t.vcol ?? 0);
	const from = Math.min(cursor, other), last = Math.max(cursor, other);
	return {
		cursor,
		selection: {
			from,
			to: last + ((segmenter ??= new Intl.Segmenter()).segment(t.text.slice(last, last + 64))[Symbol.iterator]().next().value?.segment.length ?? 0)
		}
	};
}
/** text for nvim_input */
var asKeys = (s) => s.replaceAll("<", "<lt>").replace(/\r\n?|\n/g, "<CR>");
/** Pieces of at most `size`, none ending inside a `<…>` name. */
function keyPieces(keys, size) {
	const out = [];
	while (keys.length > size) {
		let end = size;
		const open = keys.lastIndexOf("<", end - 1);
		if (open > 0 && keys.indexOf(">", open) >= end) end = open;
		if ((keys.charCodeAt(end - 1) & 64512) === 55296) end--;
		out.push(keys.slice(0, end));
		keys = keys.slice(end);
	}
	return keys ? [...out, keys] : out;
}
function chunksOf(s, size) {
	const out = [];
	for (let i = 0; i < s.length;) {
		let end = Math.min(s.length, i + size);
		if (end < s.length && (s.charCodeAt(end - 1) & 64512) === 55296) end--;
		out.push(s.slice(i, end));
		i = end;
	}
	return out;
}
async function startSession(opts) {
	const session = new NvimSession(opts);
	await session.start();
	return session;
}
var NvimSession = class {
	nvim;
	screen = new Screen();
	opts;
	cols;
	maxRows;
	told;
	/** line changes told since the last snapshot, not yet put into its text */
	splices = [];
	grids = /* @__PURE__ */ new Map();
	/** the prompt's grid as last asked for */
	sized = null;
	mode = {
		mode: "n",
		blocking: false
	};
	rev = 0;
	last = "";
	lastState;
	queue = Promise.resolve();
	answers = /* @__PURE__ */ new Map();
	inputs = 0;
	leave = false;
	write = false;
	/** something was drawn since the last snapshot */
	dirty = false;
	timer;
	closing = false;
	exit;
	/** nvim told us it was exiting, not because of a signal */
	quit = false;
	/** the cursor is still where setup put it, at the end */
	fresh = true;
	ready;
	live = false;
	constructor(opts) {
		this.opts = opts;
		this.cols = opts.start.cols;
		this.maxRows = opts.start.maxRows;
		this.told = {
			text: opts.start.text,
			row: 0,
			col: 0,
			rec: "",
			win: 0,
			total: 1,
			above: 0,
			alt: {
				normal: [],
				insert: [],
				visual: []
			},
			timeout: 1e3
		};
	}
	get pid() {
		return this.nvim.pid;
	}
	get uiRows() {
		return Math.max(UI_ROWS, this.maxRows + 2);
	}
	async start() {
		const { command, cwd, runDir, log, env } = this.opts;
		const flag = " --cmd \"let g:mdp_composer=1\"";
		const dash = /\s--(\s|$)/.exec(command);
		this.nvim = await startNvim({
			command: dash ? command.slice(0, dash.index) + flag + command.slice(dash.index) : command + flag,
			cwd,
			runDir,
			log,
			env,
			cols: this.cols,
			rows: this.uiRows,
			onNotification: (m, a) => this.note(m, a)
		});
		this.nvim.onExit((info) => this.exited(info));
		try {
			await this.setup();
			await this.look();
		} catch (e) {
			this.closing = true;
			await this.nvim.close();
			log?.(`mdp nvim: setup failed pid=${this.nvim.pid}`);
			throw e;
		}
		this.live = true;
		if (this.dirty) this.later();
	}
	async setup() {
		let done = false, error;
		this.ready = (e) => {
			done = true;
			error = e;
		};
		const began = Date.now();
		const call = this.lua(SETUP_LUA, this.opts.start.text.replace(/\r\n?/g, "\n"));
		let failed;
		call.catch((e) => {
			failed = e;
		});
		let blockedSince = 0;
		while (!done) {
			if (failed) throw failed;
			if (Date.now() - began > SETUP_TIMEOUT_MS) throw new NvimError("timeout", "nvim did not finish starting");
			await sleep(5);
			if (done || Date.now() - began < 200) continue;
			if (!stuck(await this.nvim.requestWithin(SETUP_TIMEOUT_MS, "nvim_get_mode"))) blockedSince = 0;
			else if (!blockedSince) blockedSince = Date.now();
			else if (Date.now() - blockedSince > START_PROMPT_MS) {
				blockedSince = 0;
				await this.nvim.request("nvim_input", "<CR>");
			}
		}
		if (error) throw new NvimError("rpc", error);
		await call;
	}
	lua(code, ...args) {
		return this.nvim.request("nvim_exec_lua", code, args);
	}
	call(name, ...args) {
		return this.lua(`return __mdp.${name}(...)`, ...args);
	}
	note(method, args) {
		switch (method) {
			case "redraw": {
				for (const e of args) {
					if (e[0] === "win_pos") for (const [grid, win] of e.slice(1)) this.grids.set(win.id, grid);
					if (e[0] !== "flush" && e[0] !== "grid_cursor_goto") this.dirty = true;
				}
				const before = this.screen.flushed;
				this.screen.apply(args);
				if (this.screen.flushed > before && this.dirty) this.later();
				break;
			}
			case "mdp_mark":
				this.dirty = false;
				this.splices = [];
				break;
			case "mdp_pre": {
				const { splice, ...place } = args[0];
				if (splice) this.splices.push(splice);
				Object.assign(this.told, {
					vrow: void 0,
					vcol: void 0,
					selected: void 0
				}, place);
				break;
			}
			case "mdp_ready":
				this.ready?.(args[0] ?? void 0);
				break;
			case "mdp_leave":
				this.leave = true;
				this.later();
				break;
			case "mdp_write":
				this.write = true;
				this.later();
				break;
			case "mdp_bye": {
				const bye = args[0];
				if (bye.info) {
					this.splices = [];
					Object.assign(this.told, {
						vrow: void 0,
						vcol: void 0
					}, bye.info);
				}
				this.quit = !bye.dying;
				break;
			}
		}
	}
	/** A look at what changed with no input running, after a short wait so that a burst makes one. */
	later() {
		if (!this.live || this.inputs || this.timer || this.closing || this.exit) return;
		this.timer = setTimeout(() => {
			this.timer = void 0;
			this.run(async () => {
				if (this.closing || this.exit || this.inputs) return;
				const before = this.last;
				const state = await this.look();
				if (this.last !== before || this.leave || this.write) this.opts.onEvent({
					type: "state",
					state,
					...this.flags()
				});
			}).catch(() => {});
		}, COALESCE_MS);
		this.timer.unref();
	}
	flags() {
		const out = {
			...this.leave && { leave: true },
			...this.write && { write: true }
		};
		this.leave = this.write = false;
		return out;
	}
	run(job) {
		const next = this.queue.then(job);
		this.queue = next.catch(() => {});
		return next;
	}
	async getMode() {
		return this.mode = await this.nvim.request("nvim_get_mode");
	}
	/** The barrier, then the state: a snapshot, or what is known while nvim waits for a key. */
	async look() {
		if (!stuck(await this.getMode())) await this.snapshot();
		return this.compose();
	}
	async snapshot() {
		let resized = false;
		for (let round = 0; round < 3; round++) {
			const s = await this.call("snap", this.sized?.rows ?? 0, resized);
			s.win = typeof s.win === "number" ? s.win : s.win.id;
			this.told = s;
			const win = s.win, grid = this.grids.get(win);
			this.screen.setPrompt(win);
			const rows = Math.max(1, Math.min(s.total, this.maxRows));
			if (grid === void 0 || this.sized?.win === win && this.sized.cols === this.cols && this.sized.rows === rows) return;
			await this.nvim.request("nvim_ui_try_resize_grid", grid, this.cols, rows);
			this.sized = {
				win,
				cols: this.cols,
				rows
			};
			resized = true;
		}
	}
	compose() {
		if (this.splices.length) {
			const lines = this.told.text.split("\n");
			for (const [at, gone, now] of this.splices) lines.splice(at, gone, ...now);
			this.told.text = lines.join("\n");
			this.splices = [];
		}
		const t = this.told, { mode, blocking } = this.mode;
		const view = this.screen.view({
			mode,
			recording: t.rec,
			scroll: {
				top: t.above,
				total: t.total
			}
		});
		const selected = modeOf(mode) === "visual-block" ? t.selected : void 0;
		const state = {
			rev: 0,
			text: t.text,
			...offsets(t, modeOf(mode)),
			...selected !== void 0 && { selected },
			...view,
			blocking,
			alt: t.alt
		};
		this.last = JSON.stringify(state);
		state.rev = ++this.rev;
		return this.lastState = state;
	}
	input(input) {
		const kept = this.answers.get(input.seq);
		if (kept) return kept;
		if (input.seq <= Math.max(0, ...this.answers.keys())) return this.state().then((state) => ({
			seq: input.seq,
			state
		}));
		this.inputs++;
		const answer = this.run(async () => {
			try {
				if (input.seq > 1 && this.mode.mode === "n" && !this.mode.blocking && input.items.some((i) => i.t === "key")) this.screen.clearMessages();
				await this.apply(input.items);
				const state = await this.look();
				return {
					seq: input.seq,
					state,
					...this.flags()
				};
			} catch (e) {
				if (!(e instanceof NvimError && e.code === "exited")) throw e;
				await new Promise((r) => this.nvim.onExit(() => r()));
				if (!this.left) throw e;
				this.leave = true;
				return {
					seq: input.seq,
					state: this.compose(),
					...this.flags()
				};
			} finally {
				this.inputs--;
				if (this.dirty || this.leave || this.write) this.later();
			}
		});
		this.answers.set(input.seq, answer);
		if (this.answers.size > KEPT) this.answers.delete(this.answers.keys().next().value);
		return answer;
	}
	state() {
		return this.run(async () => this.exit ? {
			...this.lastState,
			rev: ++this.rev
		} : this.look());
	}
	async keys(keys) {
		for (const piece of keyPieces(keys, INPUT_CHUNK)) {
			let rest = Buffer.from(piece), refused = 0;
			while (rest.length) {
				const taken = await this.nvim.request("nvim_input", rest.toString());
				rest = rest.subarray(taken);
				refused = taken ? 0 : refused + 1;
				if (refused > 500) throw new NvimError("timeout", "nvim takes no more input");
				if (rest.length) {
					await this.getMode();
					if (!taken) await sleep(2);
				}
			}
			if (keys.length > INPUT_CHUNK) await this.getMode();
		}
	}
	/** The mode once nvim can take a call: a mapping's wait is given its time, a key wait is dropped when `drop`. */
	async free(drop) {
		let m = await this.getMode();
		const until = Date.now() + Math.min(this.told.timeout, 3e3) + 50;
		while (stuck(m) && m.mode[0] !== "r" && Date.now() < until) {
			await sleep(10);
			m = await this.getMode();
		}
		for (let i = 0; drop && stuck(m) && i < 3; i++) {
			await this.keys("<Esc>");
			m = await this.getMode();
		}
		return m;
	}
	async apply(items) {
		let pending = "";
		const flush = async () => {
			const k = pending;
			pending = "";
			if (k) await this.keys(k);
		};
		for (const item of items) {
			if (item.t === "key") {
				pending += item.keys;
				this.fresh = false;
				continue;
			}
			await flush();
			switch (item.t) {
				case "text": {
					this.fresh = false;
					const m = await this.getMode();
					if (stuck(m)) await this.keys(asKeys(item.text));
					else if (/^[iRcsS\x13t]/.test(m.mode)) await this.call("type", item.text);
					break;
				}
				case "paste": {
					this.fresh = false;
					if (!item.text) break;
					await this.free(true);
					const parts = chunksOf(item.text.replace(/\r\n?/g, "\n"), PASTE_CHUNK);
					for (const [i, part] of parts.entries()) {
						const phase = parts.length === 1 ? -1 : i === 0 ? 1 : i === parts.length - 1 ? 3 : 2;
						if (!await this.nvim.request("nvim_paste", part, false, phase)) break;
					}
					break;
				}
				case "replace": {
					const m = await this.free(false);
					if (!stuck(m) && /^[iR]/.test(m.mode)) await this.call("replace", item.from, item.to, item.text);
					break;
				}
				case "set": {
					let m = await this.free(true);
					if (m.mode.startsWith("no")) {
						await this.keys("<Esc>");
						m = await this.getMode();
					}
					if (!stuck(m)) await this.call("set", item.text.replace(/\r\n?/g, "\n"));
					break;
				}
				case "mouse": {
					this.fresh = false;
					const grid = this.grids.get(this.told.win);
					if (grid !== void 0) await this.nvim.request("nvim_input_mouse", item.button, item.action, item.mods, grid, item.row, item.cell);
					await this.getMode();
					break;
				}
				case "resize":
					this.cols = item.cols;
					this.maxRows = item.maxRows;
					this.sized = null;
					if (stuck(await this.getMode())) this.nvim.notify("nvim_ui_try_resize", this.cols, this.uiRows);
					else await this.nvim.request("nvim_ui_try_resize", this.cols, this.uiRows);
					break;
				case "enter": if (!stuck(await this.getMode())) await this.call("enter", this.fresh);
			}
		}
		await flush();
	}
	get left() {
		return !this.closing && !!this.exit && (this.quit || this.exit.code === 0);
	}
	exited(info) {
		this.exit = info;
		clearTimeout(this.timer);
		if (this.closing || !this.live) return;
		const how = info.signal ?? `code ${info.code}`;
		this.run(async () => {
			this.opts.onEvent({
				type: "exit",
				left: this.left,
				message: this.left ? "nvim was quit" : `nvim exited (${how})${info.stderr ? `: ${info.stderr.trim().slice(-500)}` : ""}`
			});
		});
	}
	close() {
		this.closing = true;
		clearTimeout(this.timer);
		return this.nvim.close();
	}
};
// src/daemon/nvim-routes.ts
var PAGE_GONE_MS = 3e4;
var IDLE_MS = 18e5;
/** how long an input waits for the ones before it */
var HOLD_MS = 1e3;
/** the draft route's body limit */
var BODY_LIMIT = 2e6;
var MAX_ITEMS = 2e3;
/** ended ids remembered, and saves kept for a repeated seq */
var KEPT_ENDED = 64;
var KEPT_SAVES = 16;
var PAGE_ID = /^[A-Za-z0-9_-]{8,64}$/;
/** unref'd: an idle nvim does not hold the daemon */
var CLOCK = {
	now: Date.now,
	setTimeout: (fn, ms) => setTimeout(fn, ms).unref(),
	clearTimeout: (t) => clearTimeout(t)
};
var vimOn = (options) => options?.vimMode === true || options?.vimMode === "on";
var int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
var str = (v) => typeof v === "string";
var WHEEL = [
	"up",
	"down",
	"left",
	"right"
];
/** The item with its own fields only, or undefined. */
function parseItem(v) {
	if (!v || typeof v !== "object") return;
	const i = v;
	switch (i.t) {
		case "key": return str(i.keys) ? {
			t: "key",
			keys: i.keys
		} : void 0;
		case "text":
		case "paste":
		case "set": return str(i.text) ? {
			t: i.t,
			text: i.text
		} : void 0;
		case "replace": return str(i.text) && int(i.from, 0, BODY_LIMIT) && int(i.to, i.from, BODY_LIMIT) ? {
			t: "replace",
			from: i.from,
			to: i.to,
			text: i.text
		} : void 0;
		case "resize": return int(i.cols, 1, 500) && int(i.maxRows, 1, 200) ? {
			t: "resize",
			cols: i.cols,
			maxRows: i.maxRows
		} : void 0;
		case "enter": return { t: "enter" };
		case "mouse": {
			const { button, action, mods, row, cell } = i;
			return (button === "wheel" ? WHEEL : [
				"press",
				"drag",
				"release"
			]).includes(action) && [
				"left",
				"middle",
				"right",
				"wheel"
			].includes(button) && str(mods) && /^[SCAMD-]{0,8}$/.test(mods) && int(row, 0, 199) && int(cell, 0, 499) ? {
				t: "mouse",
				button,
				action,
				mods,
				row,
				cell
			} : void 0;
		}
	}
}
function registerNvim(d, o) {
	const SID = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
	const NID = "([0-9a-f]{32})";
	const clock = o.clock ?? CLOCK;
	const start = o.start ?? startSession;
	const live = /* @__PURE__ */ new Map();
	const ended = /* @__PURE__ */ new Map();
	/** open event streams per session and page */
	const streams = /* @__PURE__ */ new Map();
	const closing = /* @__PURE__ */ new Set();
	const lost = /* @__PURE__ */ new Set();
	let closed = false;
	sweepLeftovers(d.runDir, o.log);
	const keyOf = (session, page) => `${session}\0${page}`;
	/** To its own page only: another tab has no use for it, and a proxy must not see it. */
	const tell = (e, ev) => {
		for (const res of streams.get(keyOf(e.session, e.page)) ?? []) res.write(frame("nvim", ev));
	};
	/** for an nvim that is over: its timers, and the inputs still waiting for their turn */
	const settle = (e) => {
		clock.clearTimeout(e.idle);
		clock.clearTimeout(e.gone);
		for (const h of e.held.splice(0)) {
			clock.clearTimeout(h.timer);
			h.drop();
		}
	};
	const shut = (nvim) => {
		const p = nvim.close().catch(() => {});
		closing.add(p);
		p.then(() => closing.delete(p));
	};
	/** Out of the list, remembered for a 410, and the page told. */
	const retire = (e, left, message) => {
		if (live.get(e.id) !== e) return false;
		live.delete(e.id);
		settle(e);
		const how = {
			session: e.session,
			left,
			message
		};
		ended.set(e.id, how);
		if (ended.size > KEPT_ENDED) ended.delete(ended.keys().next().value);
		e.resolveExited(how);
		tell(e, {
			id: e.id,
			type: "exit",
			left,
			message
		});
		return true;
	};
	const end = (e, why, message) => {
		if (!retire(e, false, message)) return;
		o.log(`nvim end session=${e.session}: ${why}`);
		if (e.nvim) shut(e.nvim);
	};
	/** Hands the waiting inputs whose turn has come to the session, lowest seq first; `upTo` gives up on what is missing below it. */
	const drain = (e, upTo = 0) => {
		for (let h; (h = e.held[0]) && (h.seq <= e.next || h.seq <= upTo);) {
			e.held.shift();
			clock.clearTimeout(h.timer);
			h.apply();
		}
	};
	/**
	* The session gets inputs by seq, not by arrival: a page that is closing sends its last one while the one before may
	* still be on its way, and the session takes nothing older than what it has. Undefined: the nvim ended first.
	*/
	const inOrder = (e, seq, items) => new Promise((resolve) => {
		const apply = () => {
			resolve(e.nvim.input({
				seq,
				items
			}));
			e.next = Math.max(e.next, seq + 1);
		};
		if (seq <= e.next) {
			apply();
			return drain(e);
		}
		const timer = clock.setTimeout(() => {
			o.log(`nvim input session=${e.session}: an earlier input never arrived`);
			drain(e, seq);
		}, HOLD_MS);
		const at = e.held.findIndex((h) => h.seq > seq);
		e.held.splice(at < 0 ? e.held.length : at, 0, {
			seq,
			timer,
			apply,
			drop: () => resolve(void 0)
		});
	});
	const use = (e) => {
		e.used = clock.now();
		clock.clearTimeout(e.idle);
		e.idle = clock.setTimeout(() => end(e, "idle", "nvim was closed after 30 minutes without input"), IDLE_MS);
	};
	const awayTimer = (e) => {
		clock.clearTimeout(e.gone);
		e.gone = clock.setTimeout(() => end(e, "page gone", "nvim was closed because the page went away"), PAGE_GONE_MS);
	};
	const ofPage = (session, page) => [...live.values()].filter((e) => e.session === session && e.page === page);
	const stream = (session, page, res) => {
		if (!page || !PAGE_ID.test(page) || res.closed) return;
		const key = keyOf(session, page);
		const open = streams.get(key) ?? /* @__PURE__ */ new Set();
		streams.set(key, open.add(res));
		for (const e of ofPage(session, page)) clock.clearTimeout(e.gone);
		res.once("close", () => {
			open.delete(res);
			if (open.size) return;
			streams.delete(key);
			for (const e of ofPage(session, page)) awayTimer(e);
		});
	};
	const fail = (res, what, session, status, error, message, more) => {
		o.log(`page ${what} session=${session}: ${status} ${error}`);
		send(res, status, {
			error,
			message,
			...more
		});
	};
	/** guard() without the Bearer path: a proxy does not reach nvim, for reads too. */
	const guardPage = (ctx, write) => {
		if (!hasBearer(ctx.req, d.token)) return o.guard(ctx, write);
		fail(ctx.res, "nvim", ctx.match[1], 403, "bearer_refused", "vim mode is for the viewer's own page");
		return false;
	};
	/** Read before anything is awaited, so a client that has gone still has its request handled. */
	const readBody = async (ctx) => {
		const chunks = [];
		let n = 0;
		for await (const c of ctx.req) {
			n += c.length;
			if (n <= BODY_LIMIT) chunks.push(c);
		}
		return {
			n,
			raw: Buffer.concat(chunks).toString("utf8")
		};
	};
	/** The session's options while vim mode is on; else answers 404. */
	const vimSession = async (ctx, what) => {
		const session = ctx.match[1];
		const s = await o.store.config(session);
		if (s && vimOn(s.options)) return s;
		fail(ctx.res, what, session, 404, "not_found", s ? "vim mode is off" : "unknown session");
	};
	const parsed = (ctx, what, body) => {
		const session = ctx.match[1];
		if (body.n > BODY_LIMIT) return void fail(ctx.res, what, session, 413, "too_large", "the text is too large");
		try {
			const v = JSON.parse(body.raw);
			if (v && typeof v === "object" && !Array.isArray(v)) return v;
		} catch {}
		fail(ctx.res, what, session, 400, "bad_request", "bad json");
	};
	const gone = (res, what, e) => fail(res, what, e.session, 410, "exited", e.message, { left: e.left });
	/** The session's own running nvim, else 404 or 410. */
	const entryOf = (ctx, what) => {
		const session = ctx.match[1], id = ctx.match[2];
		const e = live.get(id);
		if (e?.session === session && e.nvim) return e;
		const x = ended.get(id);
		if (x?.session === session) return void gone(ctx.res, what, x);
		fail(ctx.res, what, session, 404, "not_found", "no such nvim");
	};
	/** nvim's failure after the start: an exit is a 410 with what the exit event says. */
	const nvimFailed = async (res, what, e, err) => {
		const code = err instanceof NvimError ? err.code : "internal";
		const message = err instanceof NvimError ? err.message : "the request failed";
		if (code === "exited" || code === "closed") {
			const x = await Promise.race([e.exited, setTimeout$1(1e3, void 0, { ref: false })]);
			return gone(res, what, x ?? {
				session: e.session,
				left: false,
				message
			});
		}
		fail(res, what, e.session, code === "timeout" ? 504 : 500, code === "timeout" ? "timeout" : code === "internal" ? "internal" : "nvim_error", message);
	};
	/** Room for one more, at the cost of the longest unused one that has had no input for a minute. */
	const makeRoom = () => {
		if (live.size < 8) return true;
		const spare = [...live.values()].filter((e) => e.nvim && clock.now() - e.used >= 6e4).sort((a, b) => a.used - b.used)[0];
		if (spare) end(spare, "evicted", "nvim was closed to make room for another composer");
		return !!spare;
	};
	d.tcp.post(new RegExp(`^/api/s/${SID}/nvim$`), async (ctx) => {
		if (!guardPage(ctx, true)) return;
		const t0 = Date.now(), what = "nvim.start", session = ctx.match[1];
		const body = await readBody(ctx);
		const conf = await vimSession(ctx, what);
		if (!conf) return;
		const b = parsed(ctx, what, body);
		if (!b) return;
		const { cols, maxRows, text, page } = b;
		if (!int(cols, 1, 500) || !int(maxRows, 1, 200) || !str(text) || !str(page) || !PAGE_ID.test(page)) return fail(ctx.res, what, session, 400, "bad_request", `cols (1-500), maxRows (1-200), text and page are required`);
		if (closed) return fail(ctx.res, what, session, 503, "unavailable", "the viewer is shutting down");
		const set = conf.options.nvimCommand;
		const command = str(set) && set.trim() ? set : "nvim";
		const dir = o.cwdOf(session) ?? conf.workspace?.replace(/^~(?=\/|$)/, os.homedir());
		let cwd = os.homedir();
		try {
			if (dir && path.isAbsolute(dir) && fs.statSync(dir).isDirectory()) cwd = dir;
		} catch {}
		if (!makeRoom()) return fail(ctx.res, what, session, 429, "too_many", `8 composers are already using vim mode; close one and try again`);
		let resolveExited;
		const e = {
			id: crypto.randomBytes(16).toString("hex"),
			session,
			page,
			used: clock.now(),
			saves: /* @__PURE__ */ new Map(),
			next: 1,
			held: [],
			exited: new Promise((r) => {
				resolveExited = r;
			}),
			resolveExited: (x) => resolveExited(x)
		};
		live.set(e.id, e);
		const onEvent = (ev) => {
			if (live.get(e.id) !== e) return;
			if (ev.type === "state") return tell(e, {
				id: e.id,
				...ev
			});
			o.log(`nvim end session=${session}: ${ev.left ? "quit" : "exited"}`);
			retire(e, ev.left, ev.message);
		};
		let nvim;
		try {
			nvim = await start({
				command,
				cwd,
				runDir: d.runDir,
				start: {
					cols,
					maxRows,
					text
				},
				onEvent,
				log: o.log
			});
			const state = await nvim.state();
			const was = ended.get(e.id);
			if (closed || was) {
				shut(nvim);
				return was ? gone(ctx.res, what, was) : fail(ctx.res, what, session, 503, "unavailable", "the viewer is shutting down");
			}
			e.nvim = nvim;
			use(e);
			if (!streams.has(keyOf(session, page))) awayTimer(e);
			o.log(`page ${what} session=${session}: 201 in ${Date.now() - t0} ms`);
			send(ctx.res, 201, {
				id: e.id,
				state
			});
		} catch (err) {
			live.delete(e.id);
			if (nvim) shut(nvim);
			const code = err instanceof NvimError ? err.code : "internal";
			const message = err instanceof NvimError ? err.message : "nvim could not be started";
			if (code === "not-found") return fail(ctx.res, what, session, 422, "command_not_found", message);
			if (code === "command") return fail(ctx.res, what, session, 422, "bad_command", message);
			fail(ctx.res, what, session, code === "timeout" ? 504 : 502, "start_failed", message);
		}
	});
	/** As POST draft does, logged the same way. */
	const save = async (session, text, base, force) => {
		const t0 = Date.now();
		const line = `page draft.put base=${base}${force ? " force" : ""} len=${text.length} (nvim) session=${session}`;
		try {
			if (!o.draftPut) throw new BridgeError("unavailable", "no prompt bridge");
			const r = await o.draftPut(session, text, base, force);
			o.log(`${line}: ok rev=${r.rev} in ${Date.now() - t0} ms`);
			return { rev: r.rev };
		} catch (err) {
			const code = err instanceof BridgeError ? err.code : "internal";
			o.log(`${line}: ${code} in ${Date.now() - t0} ms`);
			const data = err.data;
			return {
				error: code,
				...code === "conflict" ? {
					text: data?.text,
					rev: data?.rev
				} : {}
			};
		}
	};
	d.tcp.post(new RegExp(`^/api/s/${SID}/nvim/${NID}/input$`), async (ctx) => {
		if (!guardPage(ctx, true)) return;
		const what = "nvim.input", session = ctx.match[1];
		const body = await readBody(ctx);
		if (!await vimSession(ctx, what)) return;
		const b = parsed(ctx, what, body);
		if (!b) return;
		const bad = (message) => fail(ctx.res, what, session, 400, "bad_request", message);
		if (!int(b.seq, 1, Number.MAX_SAFE_INTEGER) || !Array.isArray(b.items)) return bad("seq and items are required");
		if (b.items.length > MAX_ITEMS) return bad(`at most ${MAX_ITEMS} items`);
		const items = b.items.map(parseItem);
		if (items.includes(void 0)) return bad("bad item");
		const s = b.save;
		if (s !== void 0 && (!s || !Number.isInteger(s.base) || s.force !== void 0 && typeof s.force !== "boolean")) return bad("save needs base, and force is a boolean");
		const e = entryOf(ctx, what);
		if (!e) return;
		use(e);
		let answer;
		try {
			answer = await inOrder(e, b.seq, items);
		} catch (err) {
			return nvimFailed(ctx.res, what, e, err);
		}
		if (!answer) {
			const x = ended.get(e.id);
			if (x) return gone(ctx.res, what, x);
			return closed ? fail(ctx.res, what, session, 503, "unavailable", "the viewer is shutting down") : fail(ctx.res, what, session, 404, "not_found", "no such nvim");
		}
		if (s) {
			let saved = e.saves.get(b.seq);
			if (!saved) {
				e.saves.set(b.seq, saved = save(session, answer.state.text, s.base, s.force === true));
				if (e.saves.size > KEPT_SAVES) e.saves.delete(e.saves.keys().next().value);
			}
			answer = {
				...answer,
				saved: await saved
			};
		}
		send(ctx.res, 200, answer);
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/nvim/${NID}$`), async (ctx) => {
		if (!guardPage(ctx, false) || !await vimSession(ctx, "nvim.state")) return;
		const e = entryOf(ctx, "nvim.state");
		if (!e) return;
		try {
			send(ctx.res, 200, await e.nvim.state());
		} catch (err) {
			await nvimFailed(ctx.res, "nvim.state", e, err);
		}
	});
	d.tcp.delete(new RegExp(`^/api/s/${SID}/nvim/${NID}$`), async (ctx) => {
		if (!guardPage(ctx, true) || !await vimSession(ctx, "nvim.delete")) return;
		const e = entryOf(ctx, "nvim.delete");
		if (!e) return;
		live.delete(e.id);
		settle(e);
		e.resolveExited({
			session: e.session,
			left: false,
			message: "nvim was closed"
		});
		o.log(`nvim end session=${e.session}: deleted`);
		shut(e.nvim);
		send(ctx.res, 200, { ok: true });
	});
	const close = async () => {
		if (!closed) {
			closed = true;
			for (const t of lost) clock.clearTimeout(t);
			for (const e of live.values()) {
				settle(e);
				if (e.nvim) shut(e.nvim);
			}
			live.clear();
		}
		await Promise.all(closing);
	};
	d.closed.then(close);
	return {
		stream,
		sessionLost(session, back) {
			if (closed || ![...live.values()].some((e) => e.session === session)) return;
			const t = clock.setTimeout(() => {
				lost.delete(t);
				if (back()) return;
				for (const e of [...live.values()]) if (e.session === session) end(e, "session ended", "nvim was closed because the session ended");
			}, PAGE_GONE_MS);
			lost.add(t);
		},
		close
	};
}
// src/daemon/search.ts
var KINDS = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function parseKinds(s) {
	if (!s) return KINDS;
	const k = s.split(",").map((x) => x.trim()).filter((x) => KINDS.includes(x));
	return k.length ? [...new Set(k)] : KINDS;
}
/** Non-overlapping occurrences of `needle` (already lower-cased) in the lower-cased text. */
function countIn(hay, needle) {
	if (!needle || hay.length < needle.length) return 0;
	const h = hay.toLowerCase();
	let n = 0;
	for (let i = h.indexOf(needle); i >= 0; i = h.indexOf(needle, i + needle.length)) n++;
	return n;
}
var countParts = (ps, q) => ps.reduce((a, p) => a + countIn(p.text, q), 0);
async function toolCount(store, id, calls, q) {
	let n = 0;
	for (const c of calls) {
		n += countIn(`${c.name} ${c.label}`, q);
		for (const ref of [c.inRef, c.outRef]) {
			if (!ref) continue;
			const b = await store.blob(id, ref);
			if (b) n += countIn(b.toString("utf8"), q);
		}
	}
	return n;
}
async function search(store, id, query, kinds) {
	const idx = await store.index(id);
	if (!idx) return void 0;
	const q = query.slice(0, 200).toLowerCase();
	if (!q) return {
		total: 0,
		hits: []
	};
	const want = new Set(kinds);
	const turns = idx.turns.map((t) => t.n);
	const hits = [];
	let next = 0;
	const results = /* @__PURE__ */ new Map();
	const one = async (n) => {
		const k = {};
		const text = want.has("prompts") || want.has("responses") || want.has("code") || want.has("diagrams") ? await store.turnText(id, n) : void 0;
		if (text) {
			if (want.has("prompts")) k.prompts = countIn(text.prompts, q);
			if (want.has("responses")) k.responses = countParts(text.responses, q);
			if (want.has("code")) k.code = countParts(text.code, q);
			if (want.has("diagrams")) k.diagrams = countParts(text.diagrams, q);
		}
		if (want.has("tools")) {
			const turn = await store.turn(id, n);
			if (turn) k.tools = await toolCount(store, id, turn.items.flatMap((it) => it.kind === "tools" ? it.calls : []), q);
		}
		let count = 0;
		for (const key of Object.keys(k)) if (!k[key]) delete k[key];
		else count += k[key];
		if (count) results.set(n, {
			turn: n,
			count,
			kinds: k
		});
	};
	await Promise.all(Array.from({ length: 8 }, async () => {
		while (next < turns.length) await one(turns[next++]);
	}));
	for (const n of turns) {
		const h = results.get(n);
		if (h) hits.push(h);
	}
	return {
		total: hits.reduce((a, h) => a + h.count, 0),
		hits
	};
}
var WORD_MIN = 4;
var WORD_MAX = 80;
/** A run of word characters (D1's word); what surrounds and trails it is trimmed below. */
var RUN = /[\p{L}\p{N}_$./-]+/gu;
var LETTER = /\p{L}/u;
var INNER_CAPITAL = /(?!^)\p{Lu}/u;
var DIGIT_BY_LETTER = /\p{L}\p{N}|\p{N}\p{L}/u;
var HASH = /^(?:0x)?(?=[a-f]*\d)[0-9a-f]{7,}$/i;
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var bounded = (w) => w.length >= WORD_MIN && w.length <= WORD_MAX && !HASH.test(w) && !UUID.test(w);
/** Whether a trimmed run has an identifier's shape. A hyphenated word that is not a path or a name with `_ $ . /` counts only in code. */
function identifier(w, inCode) {
	if (!bounded(w) || !LETTER.test(w)) return false;
	if (/[_$./]/.test(w)) return true;
	if (w.includes("-")) return inCode;
	return INNER_CAPITAL.test(w) || DIGIT_BY_LETTER.test(w);
}
var punct = (c) => c === "." || c === "/" || c === "-";
function trim(run, inCode) {
	let a = 0, b = run.length;
	for (;;) {
		while (a < b && punct(run[a])) a++;
		while (b > a && punct(run[b - 1])) b--;
		if (inCode || b - a < 2 || run[a] !== "_" || run[b - 1] !== "_") return run.slice(a, b);
		a++;
		b--;
	}
}
function scan(text, inCode, out) {
	for (const m of text.matchAll(RUN)) {
		if (out.size >= 5e3) return;
		const w = trim(m[0], inCode);
		if (identifier(w, inCode)) out.add(w);
	}
}
/**
* Prose with its inline code spans: a run of backticks closes at the next run of the same length in the same paragraph. Each
* run's partner is found in one backward pass, so unmatched backticks cost nothing extra.
*/
function prose(md, out) {
	for (const paragraph of md.split(/\n[ \t]*\n/)) {
		const bits = paragraph.split(/(`+)/);
		const close = [];
		const next = /* @__PURE__ */ new Map();
		for (let i = bits.length - 2; i > 0; i -= 2) {
			close[i] = next.get(bits[i].length) ?? 0;
			next.set(bits[i].length, i);
		}
		for (let i = 0; i < bits.length;) {
			scan(bits[i], false, out);
			const end = close[i + 1];
			if (end) {
				scan(bits.slice(i + 2, end).join(""), true, out);
				i = end + 1;
			} else i += 2;
		}
	}
}
function markdown(md, out) {
	const { fences, outside } = scanFences(md);
	prose(outside, out);
	for (const f of fences) scan(f.body, true, out);
}
/** Blocks in a prompt that the person did not write. */
var NOT_WRITTEN = [
	["<task-notification>", "</task-notification>"],
	["<teammate-message", "</teammate-message>"],
	["<bash-stdout>", "</bash-stdout>"],
	["<bash-stderr>", "</bash-stderr>"]
];
/** `s` without its `open … close` blocks. */
function without(s, open, close) {
	let out = "", at = 0;
	for (;;) {
		const a = s.indexOf(open, at);
		const b = a < 0 ? -1 : s.indexOf(close, a + open.length);
		if (b < 0) return out + s.slice(at);
		out += `${s.slice(at, a)} `;
		at = b + close.length;
	}
}
/**
* The distinct identifiers of one turn, in order of appearance, at most `WORDS_MAX`. A notice turn's prompt is left out (it names
* the agent by its call's input), and so are the blocks that carry a subagent's text into a prompt: a task notification that was
* not recognized as a notice, and a teammate's message. What a command printed is tool output in all but name: the output blocks of
* a `!` command, and a turn whose prompt is a local slash command's output, are left out too.
*/
function wordsOf(turn) {
	const out = /* @__PURE__ */ new Set();
	if (!turn.notice && !turn.localOutput) {
		let prompt = turn.prompt;
		for (const [open, close] of NOT_WRITTEN) prompt = without(prompt, open, close);
		markdown(prompt, out);
		for (const a of turn.attachments ?? []) scan(a.name, false, out);
	}
	for (const it of turn.items) if (it.kind === "text") markdown(it.md, out);
	return [...out];
}
var WordCatalog = class {
	sealed = /* @__PURE__ */ new Map();
	size = 0;
	max;
	store;
	constructor(store, o = {}) {
		this.store = store;
		this.max = o.held ?? 2e5;
	}
	/** The session's catalogue; undefined for an unknown session. `rev` is a hash of the words, so a change that adds none keeps it. */
	async get(id) {
		const idx = await this.store.index(id);
		if (!idx) return void 0;
		const names = /* @__PURE__ */ new Map();
		for (const f of idx.files) {
			const name = f.path.slice(f.path.lastIndexOf("/") + 1);
			if (!bounded(name)) continue;
			const n = f.turns.reduce((a, b) => Math.max(a, b), 0);
			const at = names.get(n);
			if (at) at.push(name);
			else names.set(n, [name]);
		}
		const words = /* @__PURE__ */ new Set();
		const add = (list) => {
			for (const w of list) {
				if (words.size >= 5e3) return;
				words.add(w);
			}
		};
		for (let i = idx.turns.length - 1; i >= 0 && words.size < 5e3; i--) {
			const { n, rev, sealed } = idx.turns[i];
			add(names.get(n) ?? []);
			if (words.size < 5e3) add(await this.turnWords(id, n, rev, sealed));
		}
		const list = [...words];
		return {
			rev: sha1(JSON.stringify(list)),
			words: list
		};
	}
	/** A sealed turn's words from the LRU or its file; the live turn's computed now. */
	async turnWords(id, n, rev, sealed) {
		const key = `${id}/${n}.${rev}`;
		const hit = sealed ? this.sealed.get(key) : void 0;
		if (hit) {
			this.sealed.delete(key);
			this.sealed.set(key, hit);
			return hit;
		}
		const turn = sealed ? await this.store.peekTurn(id, n, rev) : await this.store.turn(id, n);
		if (!turn) return [];
		const words = wordsOf(turn);
		if (sealed && !this.sealed.has(key)) {
			this.sealed.set(key, words);
			this.size += words.length + 1;
			for (const [k, v] of this.sealed) {
				if (this.size <= this.max) break;
				this.sealed.delete(k);
				this.size -= v.length + 1;
			}
		}
		return words;
	}
};
// src/daemon/image-lookup.ts
/** waits before each try after a push: at once, then 250 ms, 1 s, 3 s and 10 s */
var LOOKUP_DELAYS = [
	0,
	250,
	1e3,
	3e3,
	1e4
];
/** reads at a time across sessions (one per session) */
var READS = 2;
var MARKER = /\[Image #\d+\]/;
/** Store the images of one prompt row as attachments, sent now (D7); one that the attachment rules refuse is left out. */
async function storeImages(attachments, sid, file, images, log) {
	const out = [];
	for (const ref of images) {
		const bytes = await readImage(file, ref);
		if (!bytes) continue;
		const s = sniff(bytes);
		if (!s.ok || s.kind !== "image") {
			log(`terminal-images session=${sid}: image left out: not an image`);
			continue;
		}
		const name = ref.mark === void 0 ? "Image" : `Image #${ref.mark}`;
		try {
			const r = await attachments.put(sid, `${name}.${s.ext}`, Readable.from([bytes]));
			out.push({
				id: r.id,
				name,
				kind: r.kind,
				mediaType: r.mediaType,
				size: r.size,
				...ref.mark === void 0 ? {} : { mark: ref.mark }
			});
		} catch (e) {
			log(`terminal-images session=${sid}: image left out: ${e instanceof AttachmentError ? e.reason ?? e.code : e.code ?? "error"}`);
		}
	}
	if (out.length) await attachments.markSent(sid, out.map((a) => a.id));
	return out;
}
function createImageLookup(d) {
	const delays = d.delays ?? LOOKUP_DELAYS;
	const read = d.read ?? readPrompts;
	const jobs = /* @__PURE__ */ new Map();
	let closed = false;
	let reading = 0;
	const waiting = [];
	const jobOf = (sid) => {
		let j = jobs.get(sid);
		if (!j) jobs.set(sid, j = {
			want: /* @__PURE__ */ new Map(),
			settled: /* @__PURE__ */ new Set(),
			gaveUp: /* @__PURE__ */ new Set(),
			swept: false,
			sweep: false,
			running: false
		});
		return j;
	};
	const fail = (sid) => (e) => d.log(`terminal-images session=${sid}: lookup failed: ${e.code ?? e.name}`);
	const promptOf = async (sid, r) => (r.sealed ? await d.store.peekTurn(sid, r.n, r.rev) : await d.store.turn(sid, r.n))?.prompt ?? "";
	function pump(sid) {
		const j = jobOf(sid);
		if (closed || j.running) return;
		clearTimeout(j.timer);
		j.timer = void 0;
		const next = j.sweep ? 0 : Math.min(...[...j.want.values()].map((w) => w.due));
		if (next === 1e400) return;
		const wait = next - Date.now();
		if (wait > 0) {
			j.timer = setTimeout(() => pump(sid), wait);
			j.timer.unref();
			return;
		}
		j.running = true;
		(async () => {
			while (reading >= READS) await new Promise((r) => waiting.push(r));
			reading++;
			try {
				if (!closed) await pass(sid, j);
			} finally {
				reading--;
				waiting.shift()?.();
			}
		})().catch((e) => {
			fail(sid)(e);
			j.want.clear();
			j.sweep = false;
		}).finally(() => {
			j.running = false;
			pump(sid);
		});
	}
	/** One read of the transcript, for everything wanted now. */
	async function pass(sid, j) {
		const sweep = j.sweep;
		j.sweep = false;
		const now = Date.now();
		const due = new Map([...j.want].filter(([, w]) => w.due <= now));
		const file = await locateTranscript(sid, await d.store.transcriptOf(sid), d.projectsDir);
		const rows = file ? await read(file, d.log) : [];
		const records = await d.store.records(sid);
		const targets = new Set(due.keys());
		if (sweep) {
			for (const r of records) if (!r.images) targets.add(r.n);
		}
		const inFile = new Set(rows.flatMap((r) => [indexLine(r.text), ...r.alt ? [indexLine(r.alt)] : []]));
		const lines = new Set([...targets].map((n) => records[n - 1]?.line).filter((l) => l !== void 0 && inFile.has(l)));
		const turns = [];
		for (const r of records) if (lines.has(r.line)) turns.push({
			n: r.n,
			prompt: await promptOf(sid, r)
		});
		const matched = matchRows(turns, rows);
		const updates = [];
		const done = /* @__PURE__ */ new Set();
		for (const n of targets) {
			const row = matched.get(n);
			if (!row || records[n - 1]?.images !== false || !(row.images.length || row.settled)) continue;
			const key = promptKey(turns.find((t) => t.n === n).prompt);
			if (due.has(n) && due.get(n).key !== key) continue;
			const list = row.images.length ? await storeImages(d.attachments, sid, file, row.images, d.log) : [];
			if (list.length) updates.push({
				n,
				key,
				list
			});
			else j.settled.add(`${n}:${key}`);
			done.add(n);
		}
		for (const [n, w] of due) {
			if (j.want.get(n) !== w) continue;
			if (done.has(n) || records[n - 1]?.images !== false) j.want.delete(n);
			else if (++w.attempt >= delays.length) {
				j.want.delete(n);
				j.gaveUp.add(`${n}:${w.key}`);
			} else w.due = Date.now() + delays[w.attempt];
		}
		if (updates.length && !closed) await d.apply(sid, updates);
	}
	async function changedTurns(sid, changed) {
		const ns = /* @__PURE__ */ new Set([...changed.turns, ...changed.live ? [changed.live.n] : []]);
		if (!ns.size) return;
		const records = await d.store.records(sid);
		const j = jobOf(sid);
		for (const n of ns) {
			const r = records[n - 1];
			if (!r || r.images) continue;
			const prompt = await promptOf(sid, r);
			if (!MARKER.test(prompt)) continue;
			const key = promptKey(prompt), id = `${n}:${key}`;
			if (j.settled.has(id)) continue;
			const sealing = changed.turns.includes(n);
			const w = j.want.get(n);
			if (w?.key === key) {
				if (sealing) j.want.set(n, {
					key,
					attempt: Math.max(0, w.attempt - 1),
					due: Date.now()
				});
				continue;
			}
			const gaveUp = j.gaveUp.has(id);
			if (gaveUp && !sealing) continue;
			j.want.set(n, {
				key,
				attempt: gaveUp ? delays.length - 1 : 0,
				due: Date.now()
			});
		}
		pump(sid);
	}
	return {
		/** after a push: look for the images of the turns it changed */
		afterPush(sid, changed) {
			changedTurns(sid, changed).catch(fail(sid));
		},
		/** a page asked for the session: once per daemon run, look for every turn without images */
		open(sid) {
			const j = jobOf(sid);
			if (j.swept) return;
			j.swept = j.sweep = true;
			pump(sid);
		},
		close() {
			closed = true;
			for (const j of jobs.values()) clearTimeout(j.timer);
		}
	};
}
// src/daemon/routes.ts
var BLOB_LIMIT = 1e6;
var here$1 = path.dirname(fileURLToPath(import.meta.url));
/** dist/web next to the bundled dist/mdp.mjs, or ../../dist/web when run from src/daemon. */
function defaultWebRoot() {
	for (const p of [path.join(here$1, "web"), path.resolve(here$1, "../../dist/web")]) if (fs.existsSync(path.join(p, "conversation.html"))) return p;
	return path.join(here$1, "web");
}
var MIME = {
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".html": "text/html; charset=utf-8",
	".json": "application/json",
	".map": "application/json",
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
	".woff": "font/woff",
	".wasm": "application/wasm",
	".png": "image/png",
	".ico": "image/x-icon",
	".txt": "text/plain; charset=utf-8"
};
var NO_COMPRESS = /* @__PURE__ */ new Set([
	".woff2",
	".woff",
	".png"
]);
var NO_OPS = {
	read: null,
	fill: null,
	submit: null,
	steer: null
};
var SID = "([A-Za-z0-9][A-Za-z0-9._-]{0,127})";
var home = os.homedir();
function customCssPath(options) {
	const set = typeof options?.customCss === "string" ? options.customCss.trim() : "";
	return set ? set.replace(/^~(?=\/)/, home) : path.join(home, ".claude", "markdown-preview", "custom.css");
}
async function readBody(req) {
	const chunks = [];
	for await (const c of req) chunks.push(c);
	return Buffer.concat(chunks);
}
var num = (s) => s !== null && /^\d+$/.test(s) ? Number(s) : void 0;
function registerRoutes(d, o) {
	const { store } = o;
	const webRoot = o.webRoot ?? defaultWebRoot();
	const assetsVersion = () => {
		const h = crypto.createHash("sha1");
		try {
			for (const f of ["conversation.html", "document.html"]) h.update(fs.readFileSync(path.join(webRoot, f)));
			for (const f of fs.readdirSync(path.join(webRoot, "assets")).sort()) h.update(f);
		} catch {}
		return h.digest("hex").slice(0, 16);
	};
	d.health.sessionsRoot = store.root;
	const hub = new SseHub({
		heartbeatMs: o.heartbeatMs,
		ring: o.ring,
		version: assetsVersion,
		onOpen: () => d.sseClientOpened(),
		onClose: () => d.sseClientClosed()
	});
	const chains = /* @__PURE__ */ new Map();
	const optionsSeen = /* @__PURE__ */ new Map();
	const pushed = /* @__PURE__ */ new Set();
	const withLive = async (id, idx) => {
		const last = idx.turns[idx.turns.length - 1];
		return {
			...idx,
			...vimOn(idx.options) ? { vim: true } : {},
			working: !!last && !last.sealed && pushed.has(id),
			controls: controls.view(id),
			agents: await store.agentCounts(id)
		};
	};
	const lastWorking = /* @__PURE__ */ new Map();
	const lastCounts = /* @__PURE__ */ new Map();
	const hintAt = /* @__PURE__ */ new Map();
	const hintMs = o.worktreeMs ?? 1e3;
	function worktreeHint(id, seq) {
		const st = hintAt.get(id) ?? { last: -1e400 };
		hintAt.set(id, st);
		const fire = () => {
			st.last = Date.now();
			st.timer = void 0;
			hub.broadcast(id, "worktree", {}, seq);
		};
		if (st.timer) return;
		const wait = st.last + hintMs - Date.now();
		if (wait <= 0) fire();
		else {
			st.timer = setTimeout(fire, wait);
			st.timer.unref?.();
		}
	}
	async function emitChanges(id, seq, ch) {
		const idx = await store.index(id);
		if (!idx) return;
		const opts = JSON.stringify(idx.options);
		const styleChanged = optionsSeen.has(id) && optionsSeen.get(id) !== opts;
		optionsSeen.set(id, opts);
		const live = await withLive(id, idx);
		const flipped = live.working !== (lastWorking.get(id) ?? false);
		lastWorking.set(id, !!live.working);
		const counts = JSON.stringify(live.agents);
		const countsMoved = counts !== (lastCounts.get(id) ?? JSON.stringify({
			total: 0,
			running: 0
		}));
		lastCounts.set(id, counts);
		if (ch.index || flipped || countsMoved) hub.emit(id, seq, "index", live);
		for (const n of ch.turns) {
			const t = idx.turns[n - 1];
			if (t) hub.emit(id, seq, "turn", {
				n,
				rev: t.rev
			});
		}
		if (ch.live) {
			const turn = await store.turn(id, ch.live.n);
			if (turn && !turn.sealed) hub.emit(id, seq, "live", {
				n: turn.n,
				rev: turn.rev,
				fromItem: ch.live.fromItem,
				items: turn.items.slice(ch.live.fromItem)
			});
		}
		if (styleChanged) hub.emit(id, seq, "style", {});
		if (ch.touched) worktreeHint(id, seq);
	}
	d.sock.post("/ingest", async ({ req, res }) => {
		let body;
		try {
			body = JSON.parse((await readBody(req)).toString("utf8"));
		} catch {
			return send(res, 400, {
				status: 400,
				error: "bad json"
			});
		}
		d.touch();
		const id = body?.session;
		if (!isSessionId(id)) return send(res, 400, {
			status: 400,
			error: "bad session id"
		});
		const first = !store.isLive(id);
		pushed.add(id);
		if (typeof body.agent === "string" && bridge?.noteAgent?.(id, body.agent) && hub.clients(id)) hub.broadcast(id, "prompt", promptInfo(id));
		const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
			const r = await store.ingest(body);
			if (r.status === 200) await emitChanges(id, r.seq, r.changed);
			if (first) await livened(id);
			return r;
		});
		chains.set(id, run.catch(() => {}));
		const r = await run;
		send(res, r.status, r);
		if (r.status === 200) lookup.afterPush(id, r.changed);
	});
	async function livened(id) {
		if (!hub.clients(id)) return;
		for (const a of await store.agents(id)) if (a.status === "running" || a.status === "waiting" || a.status === "idle") hub.broadcast(id, "agent", a);
	}
	d.sock.post("/ingest/agent", async ({ req, res }) => {
		let body;
		try {
			body = JSON.parse((await readBody(req)).toString("utf8"));
		} catch {
			return send(res, 400, {
				status: 400,
				error: "bad json"
			});
		}
		d.touch();
		const id = body?.session;
		if (!isSessionId(id)) return send(res, 400, {
			status: 400,
			error: "bad session id"
		});
		const first = !store.isLive(id);
		const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
			const r = await store.ingestAgent(body);
			if (r.result.status !== 200) return r;
			pushed.add(id);
			if (first) await livened(id);
			if (r.summary && (r.summaryChanged || r.filesChanged)) hub.broadcast(id, "agent", r.summary);
			if (r.filesChanged || r.countsChanged) {
				const idx = await store.index(id);
				if (idx) {
					const live = await withLive(id, idx);
					lastCounts.set(id, JSON.stringify(live.agents));
					hub.broadcast(id, "index", live, idx.seq);
				}
			}
			if (r.touched) worktreeHint(id, (await store.index(id))?.seq ?? 0);
			return r;
		});
		chains.set(id, run.catch(() => {}));
		const r = await run;
		send(res, r.result.status, r.result);
	});
	const shell = (file) => async ({ req, res }) => {
		let html;
		try {
			html = fs.readFileSync(path.join(webRoot, file));
		} catch {
			return send(res, 503, "page not built: run npm run build");
		}
		await reply(req, res, {
			type: MIME[".html"],
			body: html,
			cache: "no-cache",
			etag: etagOf(html)
		});
	};
	d.tcp.get(new RegExp(`^/s/${SID}$`), shell("conversation.html"));
	d.tcp.get(/^\/f\/[0-9a-f]{8,64}$/, shell("document.html"));
	const assetRoot = path.join(webRoot, "assets");
	d.tcp.get(/^\/assets\/(.+)$/, async ({ req, res, match }) => {
		let rel;
		try {
			rel = decodeURIComponent(match[1]);
		} catch {
			return send(res, 400, "bad request");
		}
		const file = path.resolve(assetRoot, rel);
		if (rel.includes("\0") || !file.startsWith(assetRoot + path.sep)) return send(res, 404, "not found");
		let data;
		try {
			data = fs.readFileSync(file);
		} catch {
			return send(res, 404, "not found");
		}
		const ext = path.extname(file).toLowerCase();
		await reply(req, res, {
			type: MIME[ext] ?? "application/octet-stream",
			body: data,
			cache: IMMUTABLE,
			compress: !NO_COMPRESS.has(ext)
		});
	});
	const bridge = o.prompt;
	const promptInfo = (id) => {
		if (!bridge) return void 0;
		const ops = bridge.connected() ? bridge.ops(id) : void 0;
		return ops ? {
			reachable: Object.values(ops).some(Boolean),
			ops
		} : {
			reachable: false,
			ops: NO_OPS
		};
	};
	if (bridge) {
		const off = bridge.subscribe((e) => {
			const dc = e.data;
			hub.broadcast(e.session, "draft", {
				text: dc.text,
				rev: dc.rev,
				ops: dc.ops,
				...dc.by ? { changedBy: dc.by } : {}
			});
		});
		const offState = bridge.onState?.((connected) => {
			for (const id of hub.sessionsWithClients()) {
				if (!connected) {
					hub.broadcast(id, "prompt", {
						reachable: false,
						ops: NO_OPS
					});
					continue;
				}
				bridge.draftGet(id).then((r) => hub.broadcast(id, "draft", {
					text: r.text,
					rev: r.rev,
					ops: r.ops
				}), () => {});
			}
		});
		d.closed.then(() => {
			off();
			offState?.();
		});
	}
	const HTTP_OF = {
		conflict: 409,
		bad_request: 400,
		unsupported: 400,
		not_applied: 422,
		unavailable: 503,
		expired: 503,
		no_driver: 503,
		unauthorized: 503,
		version: 503
	};
	const plog = (line) => {
		try {
			o.log?.(line);
		} catch {}
	};
	/** one line per page draft/send request: what, for which session, the outcome and the time; no text */
	const timed = async (what, session, res, run) => {
		const t0 = Date.now();
		try {
			const out = await run();
			plog(`page ${what} session=${session}: ok${typeof out?.rev === "number" ? ` rev=${out.rev}` : ""} in ${Date.now() - t0} ms`);
			send(res, 200, out);
		} catch (e) {
			const code = e instanceof BridgeError ? e.code : "internal";
			plog(`page ${what} session=${session}: ${HTTP_OF[code] ?? 500} ${code}${e instanceof Error ? `: ${e.message}` : ""} in ${Date.now() - t0} ms`);
			bridgeFail(res, e);
		}
	};
	const bridgeFail = (res, e) => {
		if (!(e instanceof BridgeError)) throw e;
		const data = e.data;
		send(res, HTTP_OF[e.code] ?? 500, {
			error: e.code,
			message: e.message,
			...e.code === "conflict" ? {
				text: data?.text,
				rev: data?.rev
			} : data ? { data } : {}
		});
	};
	/**
	* The checks for the page's draft routes: the cookie (the `?k=` token is not enough), the
	* `X-MDP: 1` header, and for writes an Origin equal to the address the page was reached on
	* (the Host check already limited that to 127.0.0.1 / localhost on our port).
	* A proxy (mobile-viewer D7) passes with the Bearer token instead, with no header or Origin: the server
	* already refused a Bearer request that carries an Origin, so only a non-browser caller gets here.
	*/
	const guard = ({ req, res }, write) => {
		const refuse = (status, why) => {
			plog(`page ${req.method} ${req.url?.split("?")[0]}: ${status} ${why}`);
			send(res, status, { error: status === 401 ? "unauthorized" : why });
			return false;
		};
		if (hasBearer(req, d.token)) return req.headers.origin === void 0 || refuse(403, "bearer with origin");
		if (!hasCookie(req, d.token, d.port)) return refuse(401, cookieTrouble(req, d.token, d.port));
		if (req.headers["x-mdp"] !== "1") return refuse(403, "missing X-MDP header");
		if (write && req.headers.origin !== `http://${req.headers.host}`) return refuse(403, `bad origin ${String(req.headers.origin)}`);
		return true;
	};
	const jsonBody = async (ctx) => {
		const chunks = [];
		let n = 0;
		for await (const c of ctx.req) {
			n += c.length;
			if (n > 2e6) break;
			chunks.push(c);
		}
		try {
			const v = JSON.parse(Buffer.concat(chunks).toString("utf8"));
			if (v && typeof v === "object" && !Array.isArray(v) && n <= 2e6) return v;
		} catch {}
		send(ctx.res, 400, {
			error: "bad_request",
			message: "bad json"
		});
	};
	const asks = registerAsks(d, {
		hub,
		store,
		guard,
		jsonBody,
		log: plog,
		heartbeatMs: o.heartbeatMs
	});
	const queue = registerQueue(d, {
		hub,
		store,
		jsonBody,
		log: plog
	});
	const status = registerStatus(d, {
		hub,
		store,
		jsonBody,
		log: plog,
		ledgerPath: o.statusLedgerPath
	});
	const paths = registerPaths(d, {
		store,
		guard
	});
	const controls = registerControls(d, {
		hub,
		store,
		guard,
		jsonBody,
		log: plog,
		paths,
		timeoutMs: o.controlsTimeoutMs,
		home: o.controlsHome,
		onStreamClosed: (s) => nvim.sessionLost(s, () => controls.available(s))
	});
	const nvim = registerNvim(d, {
		store,
		guard,
		log: plog,
		...o.nvim,
		cwdOf: (s) => controls.state(s)?.cwd,
		draftPut: bridge && ((s, text, base, force) => bridge.draftPut(s, text, base, force))
	});
	const words = new WordCatalog(store);
	d.tcp.get(new RegExp(`^/api/s/${SID}/words$`), async (ctx) => {
		if (!guard(ctx, false)) return;
		const body = await words.get(ctx.match[1]);
		if (!body) return send(ctx.res, 404, "not found");
		await reply(ctx.req, ctx.res, {
			type: "application/json",
			body: JSON.stringify(body),
			cache: "no-cache",
			etag: `"${body.rev}"`
		});
	});
	const attachments = new Attachments(store, o.attachments);
	const sweep = () => attachments.sweep().catch((e) => plog(`attachments sweep failed: ${e instanceof Error ? e.message : String(e)}`));
	sweep();
	const sweepTimer = setInterval(sweep, o.attachments?.sweepMs ?? 216e5);
	sweepTimer.unref();
	const lookup = createImageLookup({
		...o.imageLookup,
		store,
		attachments,
		projectsDir: o.projectsDir,
		log: plog,
		apply(id, updates) {
			const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
				const r = await store.setImages(id, updates);
				if (r) await emitChanges(id, r.seq, {
					index: true,
					turns: r.turns
				});
			});
			chains.set(id, run.catch(() => {}));
			return run;
		}
	});
	d.tcp.post(new RegExp(`^/api/s/${SID}/attachments$`), async (ctx) => {
		if (!guard(ctx, true)) return;
		const id = ctx.match[1];
		const t0 = Date.now();
		try {
			const r = await attachments.put(id, ctx.url.searchParams.get("name") ?? "file", ctx.req);
			plog(`page attachment.upload session=${id}: 201 kind=${r.kind} size=${r.size} in ${Date.now() - t0} ms`);
			send(ctx.res, 201, r);
		} catch (e) {
			if (!(e instanceof AttachmentError)) throw e;
			plog(`page attachment.upload session=${id}: ${e.status} ${e.code}${e.reason ? ` ${e.reason}` : ""} in ${Date.now() - t0} ms`);
			send(ctx.res, e.status, e.body());
		}
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/attachments/([0-9a-f]{32})$`), async ({ req, res, match }) => {
		const id = match[1];
		const got = await attachments.get(id, match[2]);
		if (!got) return send(res, 404, {
			error: "not_found",
			message: "That attachment is not stored (it may have been removed)."
		});
		const { entry, file } = got;
		let body;
		try {
			body = await fs.promises.readFile(file);
		} catch {
			return send(res, 404, {
				error: "not_found",
				message: "That attachment is not stored (it may have been removed)."
			});
		}
		const image = entry.kind === "image";
		await reply(req, res, {
			type: image ? entry.mediaType : entry.kind === "pdf" ? "application/pdf" : "text/plain; charset=utf-8",
			body,
			compress: false,
			cache: "private, max-age=31536000, immutable",
			headers: {
				"x-content-type-options": "nosniff",
				"content-security-policy": "default-src 'none'; sandbox",
				"content-disposition": image ? "inline" : `attachment; filename*=UTF-8''${encodeURIComponent(entry.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`
			}
		});
	});
	if (bridge) {
		d.tcp.get(new RegExp(`^/api/s/${SID}/draft$`), async (ctx) => {
			if (!guard(ctx, false)) return;
			const id = ctx.match[1];
			await timed("draft.get", id, ctx.res, () => bridge.draftGet(id));
		});
		d.tcp.post(new RegExp(`^/api/s/${SID}/draft$`), async (ctx) => {
			if (!guard(ctx, true)) return;
			const b = await jsonBody(ctx);
			if (!b) return;
			if (typeof b.text !== "string" || !Number.isInteger(b.base)) return send(ctx.res, 400, {
				error: "bad_request",
				message: "text and base are required"
			});
			const id = ctx.match[1], text = b.text;
			await timed(`draft.put base=${b.base}${b.force === true ? " force" : ""} len=${text.length}`, id, ctx.res, () => bridge.draftPut(id, text, b.base, b.force === true));
		});
		d.tcp.post(new RegExp(`^/api/s/${SID}/submit$`), async (ctx) => {
			if (!guard(ctx, true)) return;
			const b = await jsonBody(ctx);
			if (!b) return;
			const mode = b.mode ?? "submit";
			if (mode !== "submit" && mode !== "steer" || b.text !== void 0 && typeof b.text !== "string") return send(ctx.res, 400, {
				error: "bad_request",
				message: "mode must be submit or steer; text a string"
			});
			const id = ctx.match[1], text = b.text;
			let ids = [];
			if (b.attachments !== void 0) {
				if (!Array.isArray(b.attachments) || b.attachments.some((x) => typeof x !== "string" || !ATTACHMENT_ID.test(x))) return send(ctx.res, 400, {
					error: "bad_request",
					message: "attachments must be an array of attachment ids",
					reason: "bad_attachments"
				});
				ids = [...new Set(b.attachments)];
				if (b.attachments.length > attachments.limits.perSend) return send(ctx.res, 400, {
					error: "bad_request",
					message: `A message can carry at most ${attachments.limits.perSend} attachments.`,
					reason: "too_many_attachments"
				});
			}
			let items = [];
			if (ids.length) try {
				items = await attachments.resolve(id, ids);
			} catch (e) {
				if (!(e instanceof AttachmentError)) throw e;
				plog(`page ${mode} session=${id}: ${e.status} ${e.code} ${e.reason ?? ""}`.trimEnd());
				return send(ctx.res, e.status, e.body());
			}
			let typed = text;
			if (items.length && typed === void 0) try {
				typed = (await bridge.draftGet(id)).text;
			} catch (e) {
				return bridgeFail(ctx.res, e);
			}
			if (items.length && typed.trimStart().startsWith("/")) {
				plog(`page ${mode} session=${id}: 400 bad_request command_with_attachments`);
				return send(ctx.res, 400, {
					error: "bad_request",
					message: "Commands can't take attachments.",
					reason: "command_with_attachments"
				});
			}
			const label = `${mode}${text === void 0 ? "" : ` len=${text.length}`}${items.length ? ` attachments=${items.length}` : ""}`;
			await timed(label, id, ctx.res, async () => {
				const send_ = items.length ? compose(typed, items) : text;
				const out = await (mode === "steer" ? bridge.steer(id, send_) : bridge.submit(id, send_));
				if (items.length) await attachments.markSent(id, items.map((i) => i.id)).catch((e) => plog(`attachments markSent failed: ${e instanceof Error ? e.message : String(e)}`));
				return out;
			});
		});
	}
	const notFound = (res) => send(res, 404, "not found");
	d.tcp.get(new RegExp(`^/api/s/${SID}/index$`), async ({ req, res, match }) => {
		const idx = await store.index(match[1]);
		if (!idx) return notFound(res);
		await bridge?.warm?.(match[1]);
		const prompt = promptInfo(match[1]);
		const open = asks.open(match[1]);
		const queued = queue.pending(match[1]);
		const served = await withLive(match[1], idx);
		const ctl = served.controls?.available ? [
			true,
			served.controls.state?.rev ?? 0,
			served.controls.epoch ?? 0
		] : void 0;
		const st = await status.view(match[1]);
		const ag = served.agents && (served.agents.total || served.agents.running) ? [served.agents.total, served.agents.running] : void 0;
		const extra = prompt || open.length || queued.length || served.working || ctl || st || ag ? JSON.stringify([
			prompt,
			open.map((a) => [a.id, a.state]),
			queued.map((q) => q.id),
			served.working,
			ctl,
			st?.hash,
			ag
		]) : "";
		const tag = extra ? `${idx.seq}.${crypto.createHash("sha1").update(extra).digest("hex").slice(0, 8)}` : String(idx.seq);
		await reply(req, res, {
			type: "application/json",
			body: JSON.stringify({
				...served,
				...prompt ? { prompt } : {},
				asks: open,
				queued,
				...st ? { status: st.status } : {},
				protocol: PROTOCOL$1
			}),
			cache: "no-cache",
			etag: `"${tag}"`
		});
		lookup.open(match[1]);
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/status$`), async ({ res, match }) => {
		const id = match[1];
		const idx = await store.index(id);
		const live = !!idx && (pushed.has(id) || asks.hasOpen(id) || (promptInfo(id)?.reachable ?? false));
		send(res, 200, {
			known: !!idx,
			live,
			title: idx?.title ?? null
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/t/(\\d+)$`), async ({ req, res, url, match }) => {
		const id = match[1], n = Number(match[2]);
		const revParam = url.searchParams.get("rev");
		const rev = num(revParam);
		if (revParam !== null && rev === void 0) return send(res, 400, "bad rev");
		const t = await store.turn(id, n, rev);
		if (!t) return notFound(res);
		const body = JSON.stringify(t);
		if (!t.sealed) return reply(req, res, {
			type: "application/json",
			body,
			cache: "no-store"
		});
		await reply(req, res, {
			type: "application/json",
			body,
			cache: rev === void 0 ? "no-cache" : IMMUTABLE,
			etag: `"${t.rev}"`
		});
	});
	registerChanges(d, { store });
	registerAgents(d, { store });
	registerGit(d, {
		store,
		rootOf: paths.rootOf,
		git: o.git
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/blob/([0-9a-f]{40})$`), async ({ req, res, url, match }) => {
		const blob = await store.blob(match[1], match[2]);
		if (!blob) return notFound(res);
		const full = url.searchParams.get("full") === "1";
		const headers = {};
		let body = blob;
		if (!full && blob.length > 1e6) {
			let end = BLOB_LIMIT;
			while (end > 0 && (blob[end] & 192) === 128) end--;
			body = blob.subarray(0, end);
			headers["x-mdp-truncated"] = String(blob.length);
		}
		await reply(req, res, {
			type: "text/plain; charset=utf-8",
			body,
			cache: IMMUTABLE,
			headers
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/file$`), async ({ req, res, url, match }) => {
		const p = url.searchParams.get("path");
		const text = p ? await store.readEditedMarkdown(match[1], p) : void 0;
		if (text === void 0) return notFound(res);
		await reply(req, res, {
			type: "text/markdown; charset=utf-8",
			body: text,
			cache: "no-cache",
			etag: etagOf(text)
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/search$`), async ({ req, res, url, match }) => {
		const r = await search(store, match[1], url.searchParams.get("q") ?? "", parseKinds(url.searchParams.get("in")));
		if (!r) return notFound(res);
		await reply(req, res, {
			type: "application/json",
			body: JSON.stringify(r),
			cache: "no-store"
		});
	});
	const optionsOf = async (id) => (await store.index(id))?.options ?? {};
	d.tcp.get(new RegExp(`^/s/${SID}/theme\\.css$`), async ({ req, res, match }) => {
		const css = themeCss(await optionsOf(match[1]));
		await reply(req, res, {
			type: MIME[".css"],
			body: css,
			cache: "no-cache",
			etag: etagOf(css)
		});
	});
	d.tcp.get(new RegExp(`^/s/${SID}/custom\\.css$`), async ({ req, res, match }) => {
		const p = customCssPath(await optionsOf(match[1]));
		let css = "";
		try {
			css = await fs.promises.readFile(p, "utf8");
		} catch {}
		await reply(req, res, {
			type: MIME[".css"],
			body: css,
			cache: "no-cache",
			etag: etagOf(css)
		});
	});
	d.tcp.get(new RegExp(`^/api/s/${SID}/events$`), async ({ req, res, url, match }) => {
		const id = match[1];
		const idx = await store.index(id);
		if (!idx) return notFound(res);
		const since = num(url.searchParams.get("since")) ?? num(req.headers["last-event-id"] ?? null);
		nvim.stream(id, url.searchParams.get("page"), res);
		const head = async () => frame("agents", await store.agentList(id) ?? { agents: [] });
		await hub.subscribe(id, since, idx.seq, req, res, async (s) => {
			const cur = await store.index(id);
			const out = [frame("index", await withLive(id, cur), cur.seq)];
			const st = await status.view(id);
			if (st) out.push(frame("status", st.status, cur.seq));
			for (const t of cur.turns) if (t.sealed && t.rev > s) out.push(frame("turn", {
				n: t.n,
				rev: t.rev
			}, cur.seq));
			else if (!t.sealed) {
				const live = await store.turn(id, t.n);
				if (live) out.push(frame("live", {
					n: live.n,
					rev: live.rev,
					fromItem: 0,
					items: live.items
				}, cur.seq));
			}
			return out;
		}, head);
	});
	const docs = registerDocs(d, {
		hub,
		mime: MIME,
		customCssPath,
		docsFile: o.docsFile ?? path.join(path.dirname(d.runDir), "docs.json"),
		async latestOptions() {
			let best;
			for (const id of await store.list()) {
				const t = await fs.promises.stat(store.dir(id)).then((s) => s.mtimeMs, () => 0);
				if (!best || t > best.t) best = {
					t,
					id
				};
			}
			return best ? await optionsOf(best.id) : {};
		}
	});
	const mtimes = /* @__PURE__ */ new Map();
	const timer = setInterval(async () => {
		for (const id of hub.sessionsWithClients()) {
			const p = customCssPath(await optionsOf(id));
			const m = await fs.promises.stat(p).then((s) => s.mtimeMs, () => 0);
			const key = `${id}\0${p}`;
			if (mtimes.has(key) && mtimes.get(key) !== m) hub.broadcast(id, "style", {});
			mtimes.set(key, m);
		}
	}, o.styleMs ?? 2e3);
	timer.unref();
	const fstat = /* @__PURE__ */ new Map();
	let polling = false;
	const fileTimer = setInterval(async () => {
		if (polling) return;
		polling = true;
		try {
			for (const id of hub.sessionsWithClients()) {
				const files = (await store.files(id)).filter((f) => f.isMarkdown).slice(0, 200);
				await Promise.all(files.map(async (f) => {
					const key = `${id}\0${f.path}`;
					const st = await fs.promises.stat(f.path).then((s) => `${s.mtimeMs}:${s.size}`, () => "");
					const had = fstat.get(key);
					fstat.set(key, st);
					if (had === void 0 || had === st || !st) return;
					const text = await store.readEditedMarkdown(id, f.path);
					if (text !== void 0) hub.broadcast(id, "file", {
						path: f.path,
						hash: crypto.createHash("sha1").update(text).digest("hex")
					});
				}));
			}
		} catch {} finally {
			polling = false;
		}
	}, o.fileMs ?? 400);
	fileTimer.unref();
	return {
		paths,
		controls,
		attachments,
		nvim,
		hub,
		docs,
		emitFile(session, p, content) {
			const hash = crypto.createHash("sha1").update(content).digest("hex");
			hub.broadcast(session, "file", {
				path: p,
				hash
			});
		},
		close() {
			lookup.close();
			for (const h of hintAt.values()) clearTimeout(h.timer);
			clearInterval(timer);
			clearInterval(fileTimer);
			clearInterval(sweepTimer);
			docs.close();
			hub.close();
			nvim.close();
		}
	};
}
var BACKOFF_MS = [
	500,
	1e3,
	2e3,
	5e3
];
var HELLO_TIMEOUT_MS = 3e3;
var BridgeClient = class {
	opts;
	socket;
	up = false;
	closed = true;
	connecting = false;
	retry;
	failures = 0;
	nextId = 1;
	pending = /* @__PURE__ */ new Map();
	changeFns = /* @__PURE__ */ new Set();
	eventFns = /* @__PURE__ */ new Set();
	watcher;
	debounce;
	warned = /* @__PURE__ */ new Set();
	lastPort;
	constructor(opts = {}) {
		this.opts = opts;
	}
	/** Is the session open (hello done, subscribed)? */
	get connected() {
		return this.up;
	}
	/** Called when `connected` changes. Returns the unsubscribe. */
	onChange(fn) {
		this.changeFns.add(fn);
		return () => {
			this.changeFns.delete(fn);
		};
	}
	/** Called with every event the bridge sends (all agents). Returns the unsubscribe. */
	onEvent(fn) {
		this.eventFns.add(fn);
		return () => {
			this.eventFns.delete(fn);
		};
	}
	/** Begin connecting, and keep at it until `close`. */
	start() {
		if (!this.closed) return;
		this.closed = false;
		this.failures = 0;
		if (this.opts.watch !== false) this.watch();
		this.attempt();
	}
	close() {
		this.closed = true;
		clearTimeout(this.retry);
		this.retry = void 0;
		clearTimeout(this.debounce);
		this.watcher?.close();
		this.watcher = void 0;
		this.drop(this.socket, "client closed");
	}
	/** One request. Rejects with BridgeError: the bridge's code, or `unavailable` when disconnected, on timeout or when the session drops. */
	request(op, args = {}) {
		const s = this.socket;
		if (!this.up || !s) return Promise.reject(new BridgeError("unavailable", "not connected to agents-bridge"));
		const began = Date.now();
		return this.send(s, op, args, op.startsWith("agent.") ? this.opts.agentRequestTimeoutMs ?? 3e4 : this.opts.requestTimeoutMs ?? 1e4).catch((e) => {
			this.log(`request ${op} failed after ${Date.now() - began} ms: ${e instanceof BridgeError ? e.code : "error"}`);
			throw e;
		});
	}
	draftGet(agent) {
		return this.request(REQ.draftGet, { agent });
	}
	draftPut(agent, text, base, force) {
		return this.request(REQ.draftPut, {
			agent,
			text,
			base,
			...force ? { force: true } : {}
		});
	}
	/** `text` omitted: the bridge sends its current draft. */
	submit(agent, text) {
		return this.request(REQ.agentSubmit, {
			agent,
			...text !== void 0 ? { text } : {}
		});
	}
	steer(agent, text) {
		return this.request(REQ.agentSteer, {
			agent,
			...text !== void 0 ? { text } : {}
		});
	}
	/** The alias for a session id. */
	sessionAgent(id) {
		return sessionKey(id);
	}
	log(line) {
		this.opts.log?.(`mdp bridge: ${line}`);
	}
	warnOnce(key, line) {
		if (!this.warned.has(key)) {
			this.warned.add(key);
			this.log(line);
		}
	}
	send(s, op, args, timeoutMs) {
		return new Promise((resolve, reject) => {
			const id = this.nextId++;
			const timer = setTimeout(() => {
				this.pending.delete(id);
				reject(new BridgeError("unavailable", `${op} timed out`));
			}, timeoutMs);
			this.pending.set(id, {
				resolve,
				reject,
				timer
			});
			s.write(JSON.stringify({
				t: "req",
				id,
				op,
				args
			}) + "\n", (e) => {
				if (!e) return;
				clearTimeout(timer);
				this.pending.delete(id);
				reject(new BridgeError("unavailable", `write failed: ${e.message}`));
			});
		});
	}
	setUp(v) {
		if (this.up === v) return;
		this.up = v;
		for (const f of [...this.changeFns]) try {
			f(v);
		} catch (e) {
			this.log(`change listener failed: ${e.message}`);
		}
	}
	/** Forget a socket: fail its requests, report the drop, and (unless closed) schedule the next attempt. */
	drop(s, why) {
		if (!s) return;
		s.destroy();
		if (s !== this.socket) return;
		this.socket = void 0;
		if (this.up) this.log(`disconnected: ${why}`);
		for (const [id, p] of this.pending) {
			clearTimeout(p.timer);
			this.pending.delete(id);
			p.reject(new BridgeError("unavailable", "connection to agents-bridge lost"));
		}
		const wasUp = this.up;
		this.setUp(false);
		if (!this.closed) this.schedule(wasUp ? 0 : this.failures);
	}
	schedule(failures) {
		if (this.closed) return;
		const b = this.opts.backoffMs ?? BACKOFF_MS;
		clearTimeout(this.retry);
		const wait = b[Math.min(failures, b.length - 1)] ?? 5e3;
		if (failures <= b.length) this.log(`reconnect in ${wait} ms (failure ${failures})`);
		this.retry = setTimeout(() => {
			this.retry = void 0;
			this.attempt();
		}, wait);
		this.retry.unref?.();
	}
	fail() {
		this.failures++;
		this.schedule(this.failures);
	}
	async attempt() {
		if (this.closed || this.connecting || this.up) return;
		this.connecting = true;
		clearTimeout(this.retry);
		this.retry = void 0;
		try {
			this.watch();
			const f = readBridgeFile(this.opts);
			if (!f) {
				this.warnOnce("nofile", `no usable ${BRIDGE_FILE} in ${stateDir(this.opts)}`);
				return this.fail();
			}
			if (this.lastPort !== f.port) {
				this.log(`${BRIDGE_FILE} port=${f.port}${this.lastPort ? ` (was ${this.lastPort})` : ""}`);
				this.lastPort = f.port;
			}
			this.warned.delete("nofile");
			const s = await this.open(f.port);
			if (!s) {
				this.warnOnce(`refused${f.port}`, `connect to 127.0.0.1:${f.port} failed`);
				return this.fail();
			}
			this.log(`connected to 127.0.0.1:${f.port}`);
			if (this.closed) {
				s.destroy();
				return;
			}
			this.socket = s;
			this.read(s);
			try {
				const name = this.opts.name ?? `mdp-viewer pid=${process.pid}`;
				const h = await this.send(s, REQ.hello, {
					version: PROTOCOL,
					role: "ui",
					name,
					token: f.token
				}, HELLO_TIMEOUT_MS);
				if (!versionOk(h.version)) throw new BridgeError("version", "protocol major mismatch", { speaks: [h.version?.major] });
				this.log(`hello ok as ${JSON.stringify(name)} session=${h.session ?? "?"}`);
				await this.send(s, REQ.subscribe, {}, HELLO_TIMEOUT_MS);
			} catch (e) {
				if (!(e instanceof BridgeError && (e.code === "version" || e.code === "unauthorized"))) this.log(`handshake failed: ${e instanceof BridgeError ? e.code : e.message}`);
				if (e instanceof BridgeError && e.code === "version") this.warnOnce("version", `agents-bridge speaks protocol major ${JSON.stringify(e.data?.speaks)}, this viewer speaks ${PROTOCOL.major}: treating the bridge as missing`);
				else if (e instanceof BridgeError && e.code === "unauthorized") this.log("agents-bridge refused the token (a stale bridge.json?)");
				if (this.socket === s) {
					this.socket = void 0;
					s.destroy();
				}
				return this.fail();
			}
			if (this.socket !== s || this.closed) return;
			this.failures = 0;
			this.warned.clear();
			this.log("subscribed; connection up");
			this.setUp(true);
		} finally {
			this.connecting = false;
		}
	}
	open(port) {
		return new Promise((resolve) => {
			const s = net$1.connect({
				host: "127.0.0.1",
				port
			});
			const t = setTimeout(() => {
				s.destroy();
				resolve(void 0);
			}, HELLO_TIMEOUT_MS);
			s.once("connect", () => {
				clearTimeout(t);
				s.removeAllListeners("error");
				resolve(s);
			});
			s.once("error", () => {
				clearTimeout(t);
				resolve(void 0);
			});
		});
	}
	read(s) {
		let buf = "";
		s.setEncoding("utf8");
		s.on("data", (chunk) => {
			buf += chunk;
			for (let nl = buf.indexOf("\n"); nl >= 0; nl = buf.indexOf("\n")) {
				const line = buf.slice(0, nl).trim();
				buf = buf.slice(nl + 1);
				if (line) this.onMessage(s, line);
			}
			if (buf.length > 4194304) this.drop(s, "message too large");
		});
		s.on("error", (e) => this.drop(s, `socket error: ${e.message}`));
		s.on("close", () => this.drop(s, "socket closed by the bridge"));
	}
	onMessage(s, line) {
		let m;
		try {
			m = JSON.parse(line);
		} catch {
			return;
		}
		if (m.t === "res") {
			const p = typeof m.id === "number" ? this.pending.get(m.id) : void 0;
			if (!p) return;
			this.pending.delete(m.id);
			clearTimeout(p.timer);
			if (m.ok) p.resolve(m.result);
			else p.reject(BridgeError.from(m.error));
		} else if (m.t === "evt" && s === this.socket && this.up) for (const f of [...this.eventFns]) try {
			f(m);
		} catch (e) {
			this.log(`event listener failed: ${e.message}`);
		}
	}
	watch() {
		if (this.opts.watch === false || this.watcher || this.closed) return;
		try {
			this.watcher = fs.watch(stateDir(this.opts), (_ev, name) => {
				if (name && name !== "bridge.json" && !String(name).startsWith(`bridge.json.`)) return;
				this.log(`state dir change: ${String(name ?? "?")}`);
				clearTimeout(this.debounce);
				this.debounce = setTimeout(() => {
					if (!this.up && !this.connecting && !this.closed) this.attempt();
				}, 30);
			});
			this.watcher.on("error", () => {
				this.watcher?.close();
				this.watcher = void 0;
			});
		} catch {}
	}
};
// src/daemon/bridge-backend.ts
var BridgeBackend = class {
	client;
	agents = /* @__PURE__ */ new Map();
	opsBy = /* @__PURE__ */ new Map();
	warmed = /* @__PURE__ */ new Set();
	subs = /* @__PURE__ */ new Set();
	stateFns = /* @__PURE__ */ new Set();
	offs = [];
	constructor(client) {
		this.client = client;
		this.offs.push(client.onEvent((e) => {
			if (e.ev === "draft.changed") this.changed(e.agent, e.data);
		}), client.onChange((up) => {
			if (!up) {
				this.opsBy.clear();
				this.warmed.clear();
			}
			for (const f of [...this.stateFns]) try {
				f(up);
			} catch {}
		}));
	}
	dispose() {
		for (const o of this.offs) o();
		this.offs = [];
	}
	connected() {
		return this.client.connected;
	}
	subscribe(fn) {
		this.subs.add(fn);
		return () => {
			this.subs.delete(fn);
		};
	}
	onState(fn) {
		this.stateFns.add(fn);
		return () => {
			this.stateFns.delete(fn);
		};
	}
	/** The agent a session's events come under: what a push or draft.get said, else the alias itself. */
	agentOf(session) {
		return this.agents.get(session) ?? sessionKey(session);
	}
	noteAgent(session, agent) {
		if (!parseAgentKey(agent) || this.agents.get(session) === agent) return false;
		this.agents.set(session, agent);
		return true;
	}
	ops(session) {
		if (!this.client.connected) return void 0;
		return this.opsBy.get(this.agentOf(session)) ?? this.opsBy.get(sessionKey(session));
	}
	async warm(session) {
		if (!this.client.connected || this.warmed.has(session)) return;
		this.warmed.add(session);
		await this.draftGet(session).catch(() => {});
	}
	async draftGet(session) {
		const r = await this.client.draftGet(sessionKey(session));
		this.learn(session, r.agent, r.ops);
		return r;
	}
	draftPut(session, text, base, force) {
		return this.client.draftPut(sessionKey(session), text, base, force);
	}
	submit(session, text) {
		return this.client.submit(sessionKey(session), text);
	}
	steer(session, text) {
		return this.client.steer(sessionKey(session), text);
	}
	learn(session, agent, ops) {
		this.warmed.add(session);
		if (agent !== sessionKey(session)) this.agents.set(session, agent);
		this.opsBy.set(agent, ops);
	}
	/** Fan a draft.changed out to every session of that agent. */
	changed(agent, data) {
		if (data.ops) this.opsBy.set(agent, data.ops);
		const sessions = /* @__PURE__ */ new Set();
		for (const [s, a] of this.agents) if (a === agent) sessions.add(s);
		const p = parseAgentKey(agent);
		if (p?.host === "session" && !p.scope) sessions.add(p.id);
		const ops = data.ops ?? this.opsBy.get(agent);
		for (const session of sessions) {
			const e = {
				session,
				data: {
					...data,
					...ops ? { ops } : {}
				}
			};
			for (const f of [...this.subs]) try {
				f(e);
			} catch {}
		}
	}
};
// src/daemon/main.ts
var self = fileURLToPath(import.meta.url);
var here = path.dirname(self);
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
	if (argv[0] !== "daemon") return cli(argv, {
		version: opt(argv, "--version") ?? process.env.MDP_VERSION ?? pluginVersion(),
		script: self
	});
	const runDir = opt(argv, "--run-dir") ?? defaultRunDir();
	const version = opt(argv, "--version") ?? process.env.MDP_VERSION ?? pluginVersion();
	const idle = Number(opt(argv, "--idle-ms") ?? process.env.MDP_IDLE_MS);
	const idleMs = idle > 0 ? idle : DEFAULT_IDLE_MS;
	if (argv.includes("--ensure")) try {
		const r = await ensure({
			runDir,
			version,
			script: self,
			idleMs: idle > 0 ? idle : void 0
		});
		console.log(JSON.stringify({
			port: r.port,
			token: r.token,
			version: r.version,
			protocol: r.protocol
		}));
		return 0;
	} catch (e) {
		console.error(`mdp: ${e.message}`);
		return 1;
	}
	try {
		const fileLog = createDaemonLog(runDir, "mdp-viewer");
		const d = await createDaemon({
			runDir,
			idleMs,
			version,
			log: fileLog
		});
		const store = new SessionStore({ root: opt(argv, "--sessions-dir") ?? process.env.MDP_SESSIONS_DIR });
		const client = new BridgeClient({ log: (line) => {
			console.error(line);
			fileLog(line);
		} });
		const backend = new BridgeBackend(client);
		client.start();
		const routes = registerRoutes(d, {
			store,
			prompt: backend,
			log: fileLog,
			webRoot: opt(argv, "--web-root") ?? process.env.MDP_WEB_ROOT,
			docsFile: opt(argv, "--docs-file") ?? process.env.MDP_DOCS_FILE,
			projectsDir: process.env.MDP_PROJECTS_DIR || defaultProjectsDir()
		});
		d.closed.then(() => {
			routes.close();
			backend.dispose();
			client.close();
		});
		console.error(`mdp daemon ${version} on 127.0.0.1:${d.port}`);
		for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => void d.close());
		await d.closed;
		await routes.nvim.close();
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
