import { An as e, D as t, Dn as n, E as r, N as i, O as a, T as o, c as s, en as c, f as l, g as u, h as d, k as f, l as p, m, o as ee, ot as te, tn as h, w as g, x as _ } from "./mermaid-engine-B3wUiEwb.js";
import { t as v } from "./graphlib-BfNfUc7L.js";
// node_modules/mermaid/dist/chunks/mermaid.core/chunk-EBZ3SEQC.mjs
function y(e, { edgePathsClass: t = "edges edgePaths" } = {}) {
	let n = e.insert("g").attr("class", "root");
	return {
		clusters: n.insert("g").attr("class", "clusters"),
		edgePaths: n.insert("g").attr("class", t),
		edgeLabels: n.insert("g").attr("class", "edgeLabels"),
		nodes: n.insert("g").attr("class", "nodes"),
		rootGroups: n
	};
}
e(y, "createLayoutElementGroups");
async function b(e, t, n) {
	if (t.label) {
		let { shapeSvg: r, bbox: a } = await i(e, n === void 0 ? t : {
			...t,
			width: n
		});
		t.labelBBox = {
			width: a.width,
			height: a.height
		}, r.remove();
	} else t.labelBBox = {
		width: 0,
		height: 0
	};
}
e(b, "measureGroupLabel");
async function x(e, t, n) {
	let r = await a(e, t, n), i = r.node()?.getBBox() ?? {
		width: 0,
		height: 0
	};
	return t.width = i.width, t.height = i.height, r;
}
e(x, "insertMeasuredNode");
function S(e, t, n) {
	let r = e, i = /* @__PURE__ */ new Set();
	for (; r;) {
		if (r.dir) return r.dir;
		if (!r.parentId || i.has(r.parentId)) break;
		i.add(r.parentId), r = t.get(r.parentId);
	}
	return n;
}
e(S, "resolveNodeDir");
async function C(e, t, n = {}) {
	let r = new v({
		multigraph: !0,
		compound: !0
	}), i = [...t.edges], a = h(), o = y(e), { edgeLabels: s, nodes: c } = o, l = /* @__PURE__ */ new Map(), d = new Map(t.nodes.map((e) => [e.id, e])), f = t.direction, p = e.node() != null;
	await Promise.all(t.nodes.map(async (e) => {
		if (e.isGroup) {
			if (p) {
				let t = n.unwrapGroupLabels && e.labelType !== "markdown";
				await b(c, e, t ? 1e400 : void 0);
			}
			r.setNode(e.id, { ...e });
		} else {
			if (p) {
				let t = await x(c, e, {
					config: a,
					dir: S(e, d, f)
				});
				l.set(e.id, t);
			}
			r.setNode(e.id, { ...e });
		}
	}));
	for (let e of i) p && m(e) && await u(s, e), r.setEdge(e.start, e.end, { ...e }, e.id), t.edges.some((t) => t.id === e.id) || t.edges.push(e);
	if (globalThis.mermaidCaptureSizes) {
		let { captureNodeSizes: n } = await import("./sizeCapture-2Q2CQKSF-BBLHUv09.js");
		n(e, t);
	}
	return {
		graph: r,
		groups: o,
		nodeElements: l
	};
}
e(C, "createGraphWithElements");
var w = /* @__PURE__ */ new Map(), T = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ e(() => {
	T.clear(), E.clear(), w.clear();
}, "clear"), O = /* @__PURE__ */ e((e, t) => {
	let r = T.get(t) || [];
	return n.trace("In isDescendant", t, " ", e, " = ", r.includes(e)), r.includes(e);
}, "isDescendant"), k = /* @__PURE__ */ e((e, t) => {
	let r = T.get(t) || [];
	return n.info("Descendants of ", t, " is ", r), n.info("Edge is ", e), e.v === t || e.w === t ? !1 : r ? r.includes(e.v) || O(e.v, t) || O(e.w, t) || r.includes(e.w) : (n.debug("Tilt, ", t, ",not in descendants"), !1);
}, "edgeInCluster"), A = /* @__PURE__ */ e((e, t, r, i) => {
	n.debug("Copying children of ", e, "root", i, "data", t.node(e), i);
	let a = t.children(e) || [];
	e !== i && a.push(e), n.debug("Copying (nodes) clusterId", e, "nodes", a), a.forEach((a) => {
		if (t.children(a).length > 0) A(a, t, r, i);
		else {
			let o = t.node(a);
			n.info("cp ", a, " to ", i, " with parent ", e), r.setNode(a, o), i !== t.parent(a) && (n.debug("Setting parent", a, t.parent(a)), r.setParent(a, t.parent(a))), e !== i && a !== e ? (n.debug("Setting parent", a, e), r.setParent(a, e)) : (n.info("In copy ", e, "root", i, "data", t.node(e), i), n.debug("Not Setting parent for node=", a, "cluster!==rootId", e !== i, "node!==clusterId", a !== e));
			let s = t.edges(a);
			n.debug("Copying Edges", s), s.forEach((a) => {
				n.info("Edge", a);
				let o = t.edge(a.v, a.w, a.name);
				n.info("Edge data", o, i);
				try {
					k(a, i) ? (n.info("Copying as ", a.v, a.w, o, a.name), r.setEdge(a.v, a.w, o, a.name), n.info("newGraph edges ", r.edges(), r.edge(r.edges()[0]))) : n.info("Skipping copy of edge ", a.v, "-->", a.w, " rootId: ", i, " clusterId:", e);
				} catch (e) {
					n.error(e);
				}
			});
		}
		n.debug("Removing node", a), t.removeNode(a);
	});
}, "copy"), j = /* @__PURE__ */ e((e, t) => {
	let n = t.children(e), r = [...n];
	for (let i of n) E.set(i, e), r = [...r, ...j(i, t)];
	return r;
}, "extractDescendants"), M = /* @__PURE__ */ e((e, t, n) => {
	let r = e.edges().filter((e) => e.v === t || e.w === t), i = e.edges().filter((e) => e.v === n || e.w === n), a = r.map((e) => ({
		v: e.v === t ? n : e.v,
		w: e.w === t ? t : e.w
	})), o = i.map((e) => ({
		v: e.v,
		w: e.w
	}));
	return a.filter((e) => o.some((t) => e.v === t.v && e.w === t.w));
}, "findCommonEdges"), N = /* @__PURE__ */ e((e, t, r) => {
	let i = t.children(e);
	if (n.trace("Searching children of id ", e, i), i.length < 1) return e;
	let a;
	for (let e of i) {
		let n = N(e, t, r), i = M(t, r, n);
		if (n) {
			if (i.length > 0) a = n;
			else return n;
		}
	}
	return a;
}, "findNonClusterChild"), P = /* @__PURE__ */ e((e) => !w.has(e) || !w.get(e).externalConnections ? e : w.has(e) ? w.get(e).id : e, "getAnchorId"), F = /* @__PURE__ */ e((e, t) => {
	if (!e || t > 10) n.debug("Opting out, no graph ");
	else {
		n.debug("Opting in, graph "), e.nodes().forEach(function(t) {
			e.children(t).length > 0 && (n.debug("Cluster identified", t, " Replacement id in edges: ", N(t, e, t)), T.set(t, j(t, e)), w.set(t, {
				id: N(t, e, t),
				clusterData: e.node(t)
			}));
		}), e.nodes().forEach(function(t) {
			let r = e.children(t), i = e.edges();
			r.length > 0 ? (n.debug("Cluster identified", t, T), i.forEach((e) => {
				O(e.v, t) ^ O(e.w, t) && (n.debug("Edge: ", e, " leaves cluster ", t), n.debug("Descendants of XXX ", t, ": ", T.get(t)), w.get(t).externalConnections = !0);
			})) : n.debug("Not a cluster ", t, T);
		});
		for (let t of w.keys()) {
			let n = w.get(t).id, r = e.parent(n);
			r !== t && w.has(r) && !w.get(r).externalConnections && (w.get(t).id = r);
			let i = e.edges().some((e) => e.v === t);
			if (n && w.get(t)?.externalConnections && i && z(e, n, t)) {
				let r = B(e, t, e.parent(n));
				r && (w.get(t).id = r);
			}
		}
		e.edges().forEach(function(t) {
			let r = e.edge(t);
			n.debug("Edge " + t.v + " -> " + t.w + ": " + JSON.stringify(t)), n.debug("Edge " + t.v + " -> " + t.w + ": " + JSON.stringify(e.edge(t)));
			let i = t.v, a = t.w;
			if (n.debug("Fix XXX", w, "ids:", t.v, t.w, "Translating: ", w.get(t.v), " --- ", w.get(t.w)), w.get(t.v) || w.get(t.w)) {
				if (n.debug("Fixing and trying - removing XXX", t.v, t.w, t.name), i = P(t.v), a = P(t.w), e.removeEdge(t.v, t.w, t.name), i !== t.v) {
					let n = e.parent(i);
					w.get(n).externalConnections = !0, r.fromCluster = t.v;
				}
				if (a !== t.w) {
					let n = e.parent(a);
					w.get(n).externalConnections = !0, r.toCluster = t.w;
				}
				n.debug("Fix Replacing with XXX", i, a, t.name), e.setEdge(i, a, r, t.name);
			}
		}), I(e, 0), n.trace(w);
	}
}, "adjustClustersAndEdges"), I = /* @__PURE__ */ e((e, t) => {
	if (t > 10) {
		n.error("Bailing out");
		return;
	}
	let r = e.nodes(), i = !1;
	for (let t of r) {
		let n = e.children(t);
		i ||= n.length > 0;
	}
	if (!i) n.debug("Done, no node has children", e.nodes());
	else {
		n.debug("Nodes = ", r, t);
		for (let i of r) if (n.debug("Extracting node", i, w, w.has(i) && !w.get(i).externalConnections, !e.parent(i), e.node(i), e.children("D"), " Depth ", t), !w.has(i)) n.debug("Not a cluster", i, t);
		else if (!w.get(i).externalConnections && e.children(i) && e.children(i).length > 0) {
			n.debug("Cluster without external connections, without a parent and with children", i, t);
			let r = e.graph().rankdir === "TB" ? "LR" : "TB";
			w.get(i)?.clusterData?.dir && (r = w.get(i).clusterData.dir, n.debug("Fixing dir", w.get(i).clusterData.dir, r));
			let a = new v({
				multigraph: !0,
				compound: !0
			}).setGraph({
				rankdir: r,
				nodesep: 50,
				ranksep: 50,
				marginx: 8,
				marginy: 8
			}).setDefaultEdgeLabel(function() {
				return {};
			});
			A(i, e, a, i), e.setNode(i, {
				clusterNode: !0,
				id: i,
				clusterData: w.get(i).clusterData,
				label: w.get(i).label,
				graph: a
			});
		} else n.debug("Cluster ** ", i, " **not meeting the criteria !externalConnections:", !w.get(i).externalConnections, " no parent: ", !e.parent(i), " children ", e.children(i) && e.children(i).length > 0, e.children("D"), t), n.debug(w);
		r = e.nodes(), n.debug("New list of nodes", r);
		for (let i of r) {
			let r = e.node(i);
			n.debug(" Now next level", i, r), r?.clusterNode && I(r.graph, t + 1);
		}
	}
}, "extractor"), L = /* @__PURE__ */ e((e, t) => {
	if (t.length === 0) return [];
	let n = Object.assign([], t);
	return t.forEach((t) => {
		let r = L(e, e.children(t));
		n = [...n, ...r];
	}), n;
}, "sorter"), R = /* @__PURE__ */ e((e) => L(e, e.children()), "sortNodesByHierarchy"), z = /* @__PURE__ */ e((e, t, n) => {
	let r = e.parent(t);
	for (; r && r !== n;) {
		let t = w.get(r);
		if (t && !t.externalConnections) return !0;
		r = e.parent(r);
	}
	return !1;
}, "isNodeInExtractableCluster"), B = /* @__PURE__ */ e((e, t, n) => {
	let r = e.children(t) ?? [];
	for (let i of r) {
		if (i === n || O(i, n)) continue;
		let r = N(i, e, t);
		if (r && !z(e, r, t)) return r;
	}
	return null;
}, "findSafeAnchorNode");
function V({ prepareLayout: t, measureLayout: n, runLayoutCore: r, paintLayout: i, afterPaint: a, paintOptions: o }) {
	let s = n ?? U;
	return /* @__PURE__ */ e(async function(e, n, c, l) {
		let u = n.select("g");
		(c?.insertMarkers ?? _)(u, e.markers, e.type, e.diagramId), H();
		let d = {
			element: u,
			helpers: c,
			options: l
		};
		d.preparedLayout = await t?.(e, d);
		let f = await s(e, d), p = await r(e, d), m = {
			...d,
			measure: f
		};
		i ? await i(e, m, p) : await W(e, m, o), await a?.(e, m, p);
	}, "render");
}
e(V, "createCommonLayoutRenderer");
function H() {
	r(), p(), ee(), D();
}
e(H, "clearLayoutRenderState");
async function U(e, { element: t }, n) {
	return await C(t, e, n);
}
e(U, "defaultMeasureLayout");
async function W(e, t, n = {}) {
	let { measure: r } = t, { groups: i } = r;
	for (let r of n.getNodes?.(e, t) ?? e.nodes) n.skipNode?.(r, t) || await G(i, r, t, n);
	let a = q(e.nodes);
	for (let r of e.edges) J(r, n) || await Y(i, r, a, e, n, t);
}
e(W, "paintLayoutData");
async function G(e, t, n, r) {
	t.clusterNode ? f(t) : K(t, n, r) ? await s(e.clusters, t) : f(t);
}
e(G, "paintLayoutNode");
function K(e, t, n) {
	return e.isGroup === !0 && (n.isCluster?.(e, t) ?? !0);
}
e(K, "shouldPaintAsCluster");
function q(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) n?.id && t.set(n.id, n);
	return t;
}
e(q, "buildNodeLookup");
function J(e, t) {
	return e.isLayoutOnly || !!t.skipEdge?.(e);
}
e(J, "shouldSkipPaintEdge");
async function Y(e, t, n, r, i, a) {
	let o = d(e.edgePaths, { ...t }, i.clusterDb ?? /* @__PURE__ */ new Map(), r.type, X(t.start, t, n, a, i), X(t.end, t, n, a, i), r.diagramId, Z(t, i), r.layoutAlgorithm);
	m(t) && (l.has(t.id) || await u(e.edgeLabels, t), Q(t, o));
}
e(Y, "paintLayoutEdge");
function X(e, t, n, r, i) {
	return i.getEdgeNode?.(e, t, r) ?? (e ? n.get(e) ?? {} : {});
}
e(X, "getRenderedNode");
function Z(e, t) {
	return typeof t.skipIntersect == "function" ? t.skipIntersect(e) : t.skipIntersect ?? !1;
}
e(Z, "shouldSkipIntersect");
function Q(e, n) {
	let r = n?.updatedPath ?? n?.originalPath, i = c(), { subGraphTitleTotalMargin: a } = t({ flowchart: i.flowchart ?? {} });
	if (e.label) {
		let t = l.get(e.id), { x: r, y: i } = g(e, n);
		t.attr("transform", `translate(${r}, ${i + a / 2})`);
	}
	for (let [t, n] of [
		["startLeft", e.startLabelLeft],
		["startRight", e.startLabelRight],
		["endLeft", e.endLabelLeft],
		["endRight", e.endLabelRight]
	]) if (n) {
		let { x: n, y: i } = $(e, t, r);
		o.get(e.id)[t].attr("transform", `translate(${n}, ${i})`);
	}
}
e(Q, "positionRenderedEdgeLabel");
var ne = {
	startLeft: "start_left",
	startRight: "start_right",
	endLeft: "end_left",
	endRight: "end_right"
};
function $(e, t, n) {
	let r = e.terminalLabelCenters?.[t];
	if (r) return { ...r };
	if (!n) return {
		x: e.x,
		y: e.y
	};
	let i = t.startsWith("start") ? e.arrowTypeStart : e.arrowTypeEnd;
	return te.calcTerminalLabelPosition(i ? 10 : 0, ne[t], n);
}
e($, "terminalLabelTranslate");
export { y as a, x as c, V as i, R as l, H as n, U as o, w as r, N as s, F as t };
