import { An as e, Dn as t, Rt as n, Yt as r } from "./mermaid-engine-B3wUiEwb.js";
import { n as i } from "./mermaid-parser.core-Bgk41i1a.js";
// node_modules/mermaid/dist/chunks/mermaid.core/infoDiagram-ATMJ4U3S.mjs
var a = { parse: /* @__PURE__ */ e(async (e) => {
	let n = await i("info", e);
	t.debug(n);
}, "parse") }, o = { version: "12.4.1" }, s = {
	parser: a,
	db: { getVersion: /* @__PURE__ */ e(() => o.version, "getVersion") },
	renderer: { draw: /* @__PURE__ */ e((e, i, a) => {
		t.debug("rendering info diagram\n" + e);
		let o = n(i);
		r(o, 100, 400, !0), o.append("g").append("text").attr("x", 100).attr("y", 40).attr("class", "version").attr("font-size", 32).style("text-anchor", "middle").text(`v${a}`);
	}, "draw") }
};
export { s as diagram };
