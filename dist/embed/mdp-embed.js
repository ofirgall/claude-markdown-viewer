import { t as e } from "./assets/purify.es-BBC_mNS0.js";
// node_modules/solid-js/dist/solid.js
var t = {
	context: void 0,
	registry: void 0,
	effects: void 0,
	done: !1,
	getContextId() {
		return n(this.context.count);
	},
	getNextContextId() {
		return n(this.context.count++);
	}
};
function n(e) {
	let n = String(e), r = n.length - 1;
	return t.context.id + (r ? String.fromCharCode(96 + r) : "") + n;
}
function r(e) {
	t.context = e;
}
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = Symbol("solid-track"), s = { equals: i }, c = null, l = _e, u = 1, d = 2, f = {
	owned: null,
	cleanups: null,
	context: null,
	owner: null
}, p = {}, m = null, h = null, g = null, _ = null, v = null, y = 0;
function b(e, t) {
	let n = g, r = m, i = e.length === 0, a = t === void 0 ? r : t, o = i ? f : {
		owned: null,
		cleanups: null,
		context: a ? a.context : null,
		owner: a
	}, s = i ? e : () => e(x(o));
	m = o, g = null;
	try {
		return N(s, !0);
	} finally {
		g = n, m = r;
	}
}
function x(e) {
	return () => O(() => P(e));
}
function S(e, t) {
	t = t ? Object.assign({}, s, t) : s;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [ue.bind(n), (e) => (typeof e == "function" && (e = h && h.running && h.sources.has(n) ? e(n.tValue) : e(n.value)), de(n, e))];
}
function C(e, t, n) {
	fe(me(e, t, !0, u));
}
function w(e, t, n) {
	fe(me(e, t, !1, u));
}
function T(e, t, n) {
	l = ve;
	let r = me(e, t, !1, u), i = ce && oe(ce);
	i && (r.suspense = i), n && n.render || (r.user = !0), v ? v.push(r) : fe(r);
}
function E(e, t, n) {
	n = n ? Object.assign({}, s, n) : s;
	let r = me(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, fe(r), ue.bind(r);
}
function ee(e) {
	return e && typeof e == "object" && "then" in e;
}
function te(e, n, r) {
	let i, a, o;
	typeof n == "function" ? (i = e, a = n, o = r || {}) : (i = !0, a = e, o = n || {});
	let s = null, c = p, l = null, u = !1, d = !1, f = "initialValue" in o, _ = typeof i == "function" && E(i), v = /* @__PURE__ */ new Set(), [y, b] = (o.storage || S)(o.initialValue), [x, w] = S(void 0), [T, te] = S(void 0, { equals: !1 }), [D, k] = S(f ? "ready" : "unresolved");
	m && j(() => {
		for (let e of v.keys()) e.decrement();
		v.clear(), h && s && h.promises.delete(s), s = null;
	}), t.context && (l = t.getNextContextId(), o.ssrLoadFrom === "initial" ? c = o.initialValue : t.load && t.has(l) && (c = t.load(l)));
	function A(e, t, n, r) {
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = p, h && e && u ? (h.promises.delete(e), u = !1, N(() => {
			h.running = !0, M(t, n);
		}, !1)) : M(t, n)), t;
	}
	function M(e, t) {
		N(() => {
			t === void 0 && b(() => e), k(t === void 0 ? f ? "ready" : "unresolved" : "errored"), w(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function re() {
		let e = ce && oe(ce), t = y(), n = x();
		if (n !== void 0 && !s) throw n;
		return g && !g.user && e && C(() => {
			T(), s && (e.resolved && h && u ? h.promises.add(s) : v.has(e) || (e.increment(), v.add(e)));
		}), t;
	}
	function ie(e = !0) {
		if (e !== !1 && d) return;
		d = !1;
		let t = _ ? _() : i;
		if (u = h && h.running, t == null || t === !1) {
			A(s, O(y));
			return;
		}
		h && s && h.promises.delete(s);
		let n, r = c === p ? O(() => {
			try {
				return a(t, {
					value: y(),
					refetching: e
				});
			} catch (e) {
				n = e;
			}
		}) : c;
		if (n !== void 0) A(s, void 0, Ce(n), t);
		else return ee(r) ? (s = r, "v" in r ? (r.s === 1 ? A(s, r.v, void 0, t) : A(s, void 0, Ce(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), N(() => {
			k(f ? "refreshing" : "pending"), te();
		}, !1), r.then((e) => A(r, e, void 0, t), (e) => A(r, void 0, Ce(e), t)))) : (A(s, r, void 0, t), r);
	}
	Object.defineProperties(re, {
		state: { get: () => D() },
		error: { get: () => x() },
		loading: { get() {
			let e = D();
			return e === "pending" || e === "refreshing";
		} },
		latest: { get() {
			if (!f) return re();
			let e = x();
			if (e && !s) throw e;
			return y();
		} }
	});
	let ae = m;
	return _ ? C(() => (ae = m, ie(!1))) : ie(!1), [re, {
		refetch: (e) => ne(ae, () => ie(e)),
		mutate: b
	}];
}
function D(e) {
	return N(e, !1);
}
function O(e) {
	if (g === null) return e();
	let t = g;
	g = null;
	try {
		return e();
	} finally {
		g = t;
	}
}
function k(e, t, n) {
	let r = Array.isArray(e), i, a = n && n.defer;
	return (n) => {
		let o;
		if (r) {
			o = Array(e.length);
			for (let t = 0; t < e.length; t++) o[t] = e[t]();
		} else o = e();
		if (a) return a = !1, n;
		let s = O(() => t(o, i, n));
		return i = o, s;
	};
}
function A(e) {
	T(() => O(e));
}
function j(e) {
	return m === null || (m.cleanups === null ? m.cleanups = [e] : m.cleanups.push(e)), e;
}
function M() {
	return g;
}
function ne(e, t) {
	let n = m, r = g;
	m = e, g = null;
	try {
		return N(t, !0);
	} catch (e) {
		Te(e);
	} finally {
		m = n, g = r;
	}
}
var [re, ie] = /*@__PURE__*/ S(!1);
function ae(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: De(n),
		defaultValue: e
	};
}
function oe(e) {
	let t;
	return m && m.context && (t = m.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function se(e) {
	let t = E(e), n = E(() => Ee(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var ce;
function le(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function ue() {
	let e = h && h.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === u) fe(this);
		else {
			let e = _;
			_ = null, N(() => ye(this), !1), _ = e;
		}
	}
	if (g) {
		let e = this.observers;
		if (!e || e[e.length - 1] !== g) {
			let t = e ? e.length : 0;
			if (g.sources) g.sources.push(this), g.sourceSlots.push(t);
			else {
				let e = [this], n = [t];
				g.sources = e, g.sourceSlots = n;
			}
			if (e) this.observerSlots && this.observerSlots.length === e.length || le(this), e.push(g), this.observerSlots.push(g.sources.length - 1);
			else {
				let e = [g], t = [g.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && h.sources.has(this) ? this.tValue : this.value;
}
function de(e, t, n) {
	let r = h && h.running && h.sources.has(e) ? e.tValue : e.value;
	if (!e.comparator || !e.comparator(r, t)) {
		if (h) {
			let r = h.running;
			(r || !n && h.sources.has(e)) && (h.sources.add(e), e.tValue = t), r || (e.value = t);
		} else e.value = t;
		e.observers && e.observers.length && N(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = h && h.running;
				r && h.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? _.push(n) : v.push(n), n.observers && be(n)), r ? n.tState = u : n.state = u);
			}
			if (_.length > 1e6) throw _ = [], Error();
		}, !1);
	}
	return t;
}
function fe(e) {
	if (!e.fn) return;
	P(e, !0);
	let t = y;
	pe(e, h && h.running && h.sources.has(e) ? e.tValue : e.value, t), h && !h.running && h.sources.has(e) && queueMicrotask(() => {
		N(() => {
			h && (h.running = !0), g = m = e, pe(e, e.tValue, t), g = m = null;
		}, !1);
	});
}
function pe(e, t, n) {
	let r, i = m, a = g;
	g = m = e;
	try {
		r = e.fn(t);
	} catch (t) {
		return e.pure && (h && h.running ? (e.tState = u, e.tOwned && e.tOwned.forEach((e) => P(e)), e.tOwned = void 0) : (e.state = u, e.owned && e.owned.forEach((e) => P(e)), e.owned = null)), e.updatedAt = n + 1, Te(t);
	} finally {
		g = a, m = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? de(e, r, !0) : h && h.running && e.pure ? (h.sources.has(e) || (e.value = r), h.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
}
function me(e, t, n, r = u, i) {
	let a = {
		fn: e,
		state: r,
		updatedAt: null,
		owned: null,
		sources: null,
		sourceSlots: null,
		cleanups: null,
		value: t,
		owner: m,
		context: m ? m.context : null,
		pure: n
	};
	return h && h.running && (a.state = 0, a.tState = r), m === null || m !== f && (h && h.running && m.pure ? m.tOwned ? m.tOwned.push(a) : m.tOwned = [a] : m.owned ? m.owned.push(a) : m.owned = [a]), a;
}
function he(e) {
	let t = h && h.running;
	if ((t ? e.tState : e.state) === 0) return;
	if ((t ? e.tState : e.state) === d) return ye(e);
	if (e.suspense && O(e.suspense.inFallback)) return e.suspense.effects.push(e);
	let n = [e];
	for (; (e = e.owner) && (!e.updatedAt || e.updatedAt < y);) {
		if (t && h.disposed.has(e)) return;
		(t ? e.tState : e.state) && n.push(e);
	}
	for (let r = n.length - 1; r >= 0; r--) {
		if (e = n[r], t) {
			let t = e, i = n[r + 1];
			for (; (t = t.owner) && t !== i;) if (h.disposed.has(t)) return;
		}
		if ((t ? e.tState : e.state) === u) fe(e);
		else if ((t ? e.tState : e.state) === d) {
			let t = _;
			_ = null, N(() => ye(e, n[0]), !1), _ = t;
		}
	}
}
function N(e, t) {
	if (_) return e();
	let n = !1;
	t || (_ = []), v ? n = !0 : v = [], y++;
	try {
		let t = e();
		return ge(n), t;
	} catch (e) {
		n || (v = null), _ = null, Te(e);
	}
}
function ge(e) {
	if (_ &&= (_e(_), null), e) return;
	let t;
	if (h) {
		if (!h.promises.size && !h.queue.size) {
			let e = h.sources, n = h.disposed;
			v.push.apply(v, h.effects), t = h.resolve;
			for (let e of v) "tState" in e && (e.state = e.tState), delete e.tState;
			h = null, N(() => {
				for (let e of n) P(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) P(t.owned[e]);
					t.tOwned && (t.owned = t.tOwned), delete t.tValue, delete t.tOwned, t.tState = 0;
				}
				ie(!1);
			}, !1);
		} else if (h.running) {
			h.running = !1, h.effects.push.apply(h.effects, v), v = null, ie(!0);
			return;
		}
	}
	let n = v;
	v = null, n.length && N(() => l(n), !1), t && t();
}
function _e(e) {
	for (let t = 0; t < e.length; t++) he(e[t]);
}
function ve(e) {
	let n, i = 0;
	for (n = 0; n < e.length; n++) {
		let t = e[n];
		t.user ? e[i++] = t : he(t);
	}
	if (t.context) {
		if (t.count) {
			t.effects ||= [], t.effects.push(...e.slice(0, i));
			return;
		}
		r();
	}
	for (t.effects && (t.done || !t.count) && (e = [...t.effects, ...e], i += t.effects.length, delete t.effects), n = 0; n < i; n++) he(e[n]);
}
function ye(e, t) {
	let n = h && h.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === u ? i !== t && (!i.updatedAt || i.updatedAt < y) && he(i) : e === d && ye(i, t);
		}
	}
}
function be(e) {
	let t = h && h.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = d : r.state = d, r.pure ? _.push(r) : v.push(r), r.observers && be(r));
	}
}
function xe(e) {
	h && h.sources.has(e) && (h.sources.delete(e), delete e.tValue);
}
function P(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || le(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !h || xe(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) P(e.tOwned[n]);
		delete e.tOwned;
	}
	if (h && h.running && e.pure) Se(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) P(e.owned[n]);
		e.owned = null;
	}
	if (t || xe(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	h && h.running ? e.tState = 0 : e.state = 0;
}
function Se(e, t) {
	if (t || (e.tState = 0, h.disposed.add(e), xe(e)), e.owned) for (let t = 0; t < e.owned.length; t++) Se(e.owned[t]);
}
function Ce(e) {
	return e instanceof Error ? e : Error(typeof e == "string" ? e : "Unknown error", { cause: e });
}
function we(e, t, n) {
	try {
		for (let n of t) n(e);
	} catch (e) {
		Te(e, n && n.owner || null);
	}
}
function Te(e, t = m) {
	let n = c && t && t.context && t.context[c], r = Ce(e);
	if (!n) throw r;
	v ? v.push({
		fn() {
			we(r, n, t);
		},
		state: u
	}) : we(r, n, t);
}
function Ee(e) {
	if (typeof e == "function" && !e.length) return Ee(e());
	if (Array.isArray(e)) {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = Ee(e[n]);
			if (Array.isArray(r)) {
				if (r.length < 32768) t.push.apply(t, r);
				else for (let e = 0; e < r.length; e++) t.push(r[e]);
			} else t.push(r);
		}
		return t;
	}
	return e;
}
function De(e, t) {
	return function(t) {
		let n;
		return w(() => n = O(() => (m.context = {
			...m.context,
			[e]: t.value
		}, se(() => t.children))), void 0), n;
	};
}
var Oe = Symbol("fallback");
function ke(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function Ae(e, t, n = {}) {
	let r = [], i = [], a = [], s = 0, c = t.length > 1 ? [] : null;
	return j(() => ke(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[o], O(() => {
			let e, t, o, m, h, g, _, v, y;
			if (u === 0) s !== 0 && (ke(a), a = [], r = [], i = [], s = 0, c &&= []), n.fallback && (r = [Oe], i[0] = b((e) => (a[0] = e, n.fallback())), s = 1);
			else if (s === 0) {
				for (i = Array(u), f = 0; f < u; f++) r[f] = l[f], i[f] = b(p);
				s = u;
			} else {
				for (o = Array(u), m = Array(u), c && (h = Array(u)), g = 0, _ = Math.min(s, u); g < _ && r[g] === l[g]; g++);
				for (_ = s - 1, v = u - 1; _ >= g && v >= g && r[_] === l[v]; _--, v--) o[v] = i[_], m[v] = a[_], c && (h[v] = c[_]);
				for (e = /* @__PURE__ */ new Map(), t = Array(v + 1), f = v; f >= g; f--) y = l[f], d = e.get(y), t[f] = d === void 0 ? -1 : d, e.set(y, f);
				for (d = g; d <= _; d++) y = r[d], f = e.get(y), f !== void 0 && f !== -1 ? (o[f] = i[d], m[f] = a[d], c && (h[f] = c[d]), f = t[f], e.set(y, f)) : a[d]();
				for (f = g; f < u; f++) f in o ? (i[f] = o[f], a[f] = m[f], c && (c[f] = h[f], c[f](f))) : i[f] = b(p);
				i = i.slice(0, s = u), r = l.slice(0);
			}
			return i;
		});
		function p(e) {
			if (a[f] = e, c) {
				let [e, n] = S(f);
				return c[f] = n, t(l[f], e);
			}
			return t(l[f]);
		}
	};
}
function je(e, t, n = {}) {
	let r = [], i = [], a = [], s = [], c = 0, l;
	return j(() => ke(a)), () => {
		let u = e() || [], d = u.length;
		return u[o], O(() => {
			if (d === 0) return c !== 0 && (ke(a), a = [], r = [], i = [], c = 0, s = []), n.fallback && (r = [Oe], i[0] = b((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === Oe && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? s[l](() => u[l]) : l >= r.length && (i[l] = b(f));
			for (; l < r.length; l++) a[l]();
			return c = s.length = a.length = d, r = u.slice(0), i = i.slice(0, c);
		});
		function f(e) {
			a[l] = e;
			let [n, r] = S(u[l]);
			return s[l] = r, t(n, l);
		}
	};
}
function F(e, t) {
	return O(() => e(t || {}));
}
var Me = (e) => `Stale read from <${e}>.`;
function I(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return E(Ae(() => e.each, e.children, t || void 0));
}
function Ne(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return E(je(() => e.each, e.children, t || void 0));
}
function L(e) {
	let t = e.keyed, n = E(() => e.when, void 0, void 0), r = t ? n : E(n, void 0, { equals: (e, t) => !e == !t });
	return E(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? O(() => a(t ? i : () => {
				if (!O(r)) throw Me("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function Pe(e) {
	let t = se(() => e.children), n = E(() => {
		let e = t(), n = Array.isArray(e) ? e : [e], r = () => void 0;
		for (let e = 0; e < n.length; e++) {
			let t = e, i = n[e], a = r, o = E(() => a() ? void 0 : i.when, void 0, void 0), s = i.keyed ? o : E(o, void 0, { equals: (e, t) => !e == !t });
			r = () => a() || (s() ? [
				t,
				o,
				i
			] : void 0);
		}
		return r;
	});
	return E(() => {
		let t = n()();
		if (!t) return e.fallback;
		let [r, i, a] = t, o = a.children;
		return typeof o == "function" && o.length > 0 ? O(() => o(a.keyed ? i() : () => {
			if (O(n)()?.[0] !== r) throw Me("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function Fe(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var Ie = /*#__PURE__*/ new Set([
	"className",
	"value",
	"readOnly",
	"noValidate",
	"formNoValidate",
	"isMap",
	"noModule",
	"playsInline",
	"adAuctionHeaders",
	"allowFullscreen",
	"browsingTopics",
	"defaultChecked",
	"defaultMuted",
	"defaultSelected",
	"disablePictureInPicture",
	"disableRemotePlayback",
	"preservesPitch",
	"shadowRootClonable",
	"shadowRootCustomElementRegistry",
	"shadowRootDelegatesFocus",
	"shadowRootSerializable",
	"sharedStorageWritable",
	.../* @__PURE__ */ "allowfullscreen.async.alpha.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.hidden.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.adauctionheaders.browsingtopics.credentialless.defaultchecked.defaultmuted.defaultselected.defer.disablepictureinpicture.disableremoteplayback.preservespitch.shadowrootclonable.shadowrootcustomelementregistry.shadowrootdelegatesfocus.shadowrootserializable.sharedstoragewritable".split(".")
]), Le = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), Re = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), ze = /*#__PURE__*/ Object.assign(Object.create(null), {
	class: "className",
	novalidate: {
		$: "noValidate",
		FORM: 1
	},
	formnovalidate: {
		$: "formNoValidate",
		BUTTON: 1,
		INPUT: 1
	},
	ismap: {
		$: "isMap",
		IMG: 1
	},
	nomodule: {
		$: "noModule",
		SCRIPT: 1
	},
	playsinline: {
		$: "playsInline",
		VIDEO: 1
	},
	readonly: {
		$: "readOnly",
		INPUT: 1,
		TEXTAREA: 1
	},
	adauctionheaders: {
		$: "adAuctionHeaders",
		IFRAME: 1
	},
	allowfullscreen: {
		$: "allowFullscreen",
		IFRAME: 1
	},
	browsingtopics: {
		$: "browsingTopics",
		IMG: 1
	},
	defaultchecked: {
		$: "defaultChecked",
		INPUT: 1
	},
	defaultmuted: {
		$: "defaultMuted",
		AUDIO: 1,
		VIDEO: 1
	},
	defaultselected: {
		$: "defaultSelected",
		OPTION: 1
	},
	disablepictureinpicture: {
		$: "disablePictureInPicture",
		VIDEO: 1
	},
	disableremoteplayback: {
		$: "disableRemotePlayback",
		AUDIO: 1,
		VIDEO: 1
	},
	preservespitch: {
		$: "preservesPitch",
		AUDIO: 1,
		VIDEO: 1
	},
	shadowrootclonable: {
		$: "shadowRootClonable",
		TEMPLATE: 1
	},
	shadowrootdelegatesfocus: {
		$: "shadowRootDelegatesFocus",
		TEMPLATE: 1
	},
	shadowrootserializable: {
		$: "shadowRootSerializable",
		TEMPLATE: 1
	},
	sharedstoragewritable: {
		$: "sharedStorageWritable",
		IFRAME: 1,
		IMG: 1
	}
});
function Be(e, t) {
	let n = ze[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var Ve = /*#__PURE__*/ new Set([
	"beforeinput",
	"click",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
]), He = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, R = (e) => E(() => e());
function Ue(e, t, n) {
	let r = n.length, i = t.length, a = r, o = 0, s = 0, c = t[i - 1].nextSibling, l = null;
	for (; o < i || s < a;) if (t[o] === n[s]) o++, s++;
	else {
		for (; t[i - 1] === n[a - 1];) i--, a--;
		if (i === o) {
			let t = a < r ? s ? n[s - 1].nextSibling : n[a - s] : c;
			for (; s < a;) e.insertBefore(n[s++], t);
		} else if (a === s) for (; o < i;) l && l.has(t[o]) || t[o].remove(), o++;
		else if (t[o] === n[a - 1] && n[s] === t[i - 1]) {
			let r = t[--i].nextSibling;
			e.insertBefore(n[s++], t[o++].nextSibling), e.insertBefore(n[--a], r), t[i] = n[a];
		} else {
			if (!l) {
				l = /* @__PURE__ */ new Map();
				let e = s;
				for (; e < a;) l.set(n[e], e++);
			}
			let r = l.get(t[o]);
			if (r != null) {
				if (s < r && r < a) {
					let c = o, u = 1, d;
					for (; ++c < i && c < a && (d = l.get(t[c])) != null && d === r + u;) u++;
					if (u > r - s) {
						let i = t[o];
						for (; s < r;) e.insertBefore(n[s++], i);
					} else e.replaceChild(n[s++], t[o++]);
				} else o++;
			} else t[o++].remove();
		}
	}
}
var We = "_$DX_DELEGATE";
function Ge(e, t, n, r = {}) {
	let i;
	return b((r) => {
		i = r, t === document ? e() : W(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function z(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => O(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function B(e, t = window.document) {
	let n = t[We] || (t[We] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, it));
	}
}
function V(e, t, n) {
	et(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Ke(e, t, n, r) {
	et(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function qe(e, t, n) {
	et(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function Je(e, t) {
	et(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function H(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function Ye(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (nt(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (nt(e, i, !0), n[i] = o);
	}
	return n;
}
function Xe(e, t, n) {
	if (!t) return n ? V(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function Ze(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function Qe(e, t = {}, n, r) {
	let i = {};
	return r || w(() => i.children = at(e, t.children, i.children)), w(() => typeof t.ref == "function" && U(t.ref, e)), w(() => $e(e, t, n, !0, i, !0)), i;
}
function U(e, t, n) {
	return O(() => e(t, n));
}
function W(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return at(e, t, r, n);
	w((r) => at(e, t(), r, n), r);
}
function $e(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = rt(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || at(e, t.children) : i[o] = rt(e, o, t[o], i[o], n, a, t);
}
function et(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function tt(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function nt(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function rt(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return Xe(e, n, r);
	if (t === "classList") return Ye(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = Ve.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (H(e, i, n, a), a && B([i]));
	} else if (t.slice(0, 5) === "attr:") V(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") qe(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = Le.has(t)) || !i && ((u = Be(t, e.tagName)) || (c = Ie.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (et(e)) return n;
		t === "class" || t === "className" ? Je(e, n) : s && !c && !l ? e[tt(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && He[t.split(":")[0]];
		r ? Ke(e, r, t, n) : V(e, Re[t] || t, n);
	}
	return n;
}
function it(e) {
	if (t.registry && t.events && t.events.find(([t, n]) => n === e)) return;
	let n = e.target, r = `$$${e.type}`, i = e.target, a = e.currentTarget, o = (t) => Object.defineProperty(e, "target", {
		configurable: !0,
		value: t
	}), s = () => {
		let t = n[r];
		if (t && !n.disabled) {
			let i = n[`${r}Data`];
			if (i === void 0 ? t.call(n, e) : t.call(n, i, e), e.cancelBubble) return;
		}
		return n.host && typeof n.host != "string" && !n.host._$host && n.contains(e.target) && o(n.host), !0;
	}, c = () => {
		for (; s() && (n = n._$host || n.parentNode || n.host););
	};
	Object.defineProperty(e, "currentTarget", {
		configurable: !0,
		get() {
			return n || document;
		}
	}), t.registry && !t.done && (t.done = _$HY.done = !0);
	try {
		if (e.composedPath) {
			let t = e.composedPath();
			o(t[0]);
			for (let e = 0; e < t.length - 2 && (n = t[e], s()); e++) {
				if (n._$host) {
					n = n._$host, c();
					break;
				}
				if (n.parentNode === a) break;
			}
		} else c();
		o(i);
	} finally {
		e = n = null;
	}
}
function at(e, t, n, r, i) {
	let a = et(e);
	if (a) {
		!n && (n = [...e.childNodes]);
		let t = [];
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			r.nodeType === 8 && r.data.slice(0, 2) === "!$" ? r.remove() : t.push(r);
		}
		n = t;
	}
	for (; typeof n == "function";) n = n();
	if (t === n) return n;
	let o = typeof t, s = r !== void 0;
	if (e = s && n[0] && n[0].parentNode || e, o === "string" || o === "number") {
		if (a || o === "number" && (t = t.toString(), t === n)) return n;
		if (s) {
			let i = n[0];
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = ct(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = ct(e, n, r);
	} else if (o === "function") return w(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = at(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (ot(o, t, n, i)) return w(() => n = at(e, o, n, r, !0)), () => n;
		if (a) {
			if (!o.length) return n;
			if (r === void 0) return n = [...e.childNodes];
			let t = o[0];
			if (t.parentNode !== e) return n;
			let i = [t];
			for (; (t = t.nextSibling) !== r;) i.push(t);
			return n = i;
		}
		if (o.length === 0) {
			if (n = ct(e, n, r), s) return n;
		} else c ? n.length === 0 ? st(e, o, r) : Ue(e, n, o) : (n && ct(e), st(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = ct(e, n, r, t);
			ct(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function ot(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = ot(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = ot(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function st(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function ct(e, t, n, r) {
	if (n === void 0) return e.textContent = "";
	let i = r || document.createTextNode("");
	if (t.length) {
		let r = !1;
		for (let a = t.length - 1; a >= 0; a--) {
			let o = t[a];
			if (i !== o) {
				let t = o.parentNode === e;
				!r && !a ? t ? e.replaceChild(i, o) : e.insertBefore(i, n) : t && o.remove();
			} else r = !0;
		}
	} else e.insertBefore(i, n);
	return [i];
}
// src/shared/ask-protocol.ts
var lt = {
	major: 1,
	minor: 0
}, ut = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], dt = [
	"version",
	"index",
	"turn",
	"live",
	"file",
	"style",
	"draft",
	"prompt",
	"ask",
	"ask-done",
	"queue"
], ft = ae(), pt = ft.Provider;
function mt() {
	let e = oe(ft);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
function ht(e, t = {}) {
	let n = `/api/s/${encodeURIComponent(e)}/`, r = (e) => n + e.replace(/^\/+/, "");
	return {
		fetch(e, n = {}) {
			let i = t.fetch ?? ((...e) => fetch(...e)), a = (n.method ?? "GET").toUpperCase();
			if (a === "GET" || a === "HEAD") return i(r(e), n);
			let o = new Headers(n.headers);
			return o.has("x-mdp") || o.set("x-mdp", "1"), i(r(e), {
				...n,
				credentials: "same-origin",
				headers: o
			});
		},
		events(e, n, i) {
			let a = new (t.EventSource ?? EventSource)(r(e)), o = !1, s = () => {
				o = !0, a.close();
			};
			a.onopen = () => {
				o || i("live");
			};
			for (let e of dt) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var gt = Symbol("store-raw"), _t = Symbol("store-node"), vt = Symbol("store-has"), yt = Symbol("store-self");
function bt(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, Ot) }), !Array.isArray(e))) {
		let n = Object.keys(e), r = Object.getOwnPropertyDescriptors(e), i = Object.getPrototypeOf(e), a = i !== null && typeof e == "object" && !!e && !Array.isArray(e) && i !== Object.prototype;
		if (a) {
			let e = Object.getOwnPropertyDescriptors(i);
			n.push(...Object.keys(e)), Object.assign(r, e);
		}
		for (let i = 0, o = n.length; i < o; i++) {
			let o = n[i];
			a && o === "constructor" || r[o].get && Object.defineProperty(e, o, {
				configurable: !0,
				enumerable: r[o].enumerable,
				get: r[o].get.bind(t)
			});
		}
	}
	return t;
}
function xt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function St(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[gt]) return n;
	if (!xt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = St(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = St(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function Ct(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function wt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = S(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Tt(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === _t || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Et(e) {
	M() && wt(Ct(e, _t), yt)();
}
function Dt(e) {
	return Et(e), Reflect.ownKeys(e);
}
var Ot = {
	get(e, t, n) {
		if (t === gt) return e;
		if (t === a) return n;
		if (t === o) return Et(e), n;
		let r = Ct(e, _t), i = r[t], s = i ? i() : e[t];
		if (t === _t || t === vt || t === "__proto__") return s;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			M() && (typeof s != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (s = wt(r, t, s)());
		}
		return xt(s) ? bt(s) : s;
	},
	has(e, t) {
		return t === gt || t === a || t === o || t === _t || t === vt || t === "__proto__" || (M() && wt(Ct(e, vt), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Dt,
	getOwnPropertyDescriptor: Tt
};
function G(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[vt] && e[vt][t] && i !== void 0 && e[vt][t].$()) : (e[t] = n, e[vt] && e[vt][t] && i === void 0 && e[vt][t].$());
	let o = Ct(e, _t), s;
	if ((s = wt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = wt(o, "length", a)) && s.$(e.length);
	}
	(s = o[yt]) && s.$();
}
function kt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		At(i) || G(e, i, t[i]);
	}
}
function At(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function jt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = St(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && G(e, n, r);
		}
		G(e, "length", r);
	} else kt(e, t);
}
function Mt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && At(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Mt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Mt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Mt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Mt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = St(a), r === void 0 || xt(i) && xt(a) && !Array.isArray(a) ? kt(i, a) : G(e, r, a));
}
function Nt(...[e, t]) {
	let n = St(e || {}), r = Array.isArray(n), i = bt(n);
	function a(...e) {
		D(() => {
			r && e.length === 1 ? jt(n, e[0]) : Mt(n, e);
		});
	}
	return [i, a];
}
var Pt = Symbol("store-root");
function Ft(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function It(e, t, n, r, i) {
	if (Ft(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Pt && (!xt(e) || !xt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		G(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) It(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) G(a, n, e[n]);
				for (; n < e.length; n++) G(a, n, f[n]), It(e[n], a, n, r, i);
				a.length !== e.length && G(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (G(a, n, f[n]), It(e[n], a, n, r, i)) : G(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) It(e[t], a, t, r, i);
		a.length !== e.length && G(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) Ft(s[t]) || It(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && G(a, c[t], void 0);
}
function Lt(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = St(e);
	return (e) => {
		if (!xt(e) || !xt(i)) return i;
		let t = It(i, { [Pt]: e }, Pt, n, r);
		return t === void 0 ? e : t;
	};
}
var Rt = /* @__PURE__ */ new WeakMap(), zt = {
	get(e, t) {
		if (t === gt) return e;
		let n = e[t];
		if (t === a || t === o || t === _t || t === vt || t === "__proto__") return n;
		let r;
		return xt(n) ? Rt.get(n) || (Rt.set(n, r = new Proxy(n, zt)), r) : n;
	},
	set(e, t, n) {
		return G(e, t, St(n)), !0;
	},
	deleteProperty(e, t) {
		return G(e, t, void 0, !0), !0;
	}
};
function Bt(e) {
	return (t) => {
		if (xt(t)) {
			let n;
			(n = Rt.get(t)) || Rt.set(t, n = new Proxy(t, zt)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [Vt, Ht] = S(!1), [Ut, Wt] = S(!1), [Gt, Kt] = Nt({}), qt = (e) => Gt[e] ?? Ut();
function Jt(e, t) {
	qt(e) !== t && Kt(e, t);
}
function Yt(e) {
	D(() => {
		Wt(e), Kt(Lt({}));
	});
}
var Xt = () => Yt(!Ut()), [Zt, Qt] = S(!1), [$t, en] = S(!1), tn = () => {
	en(!$t());
}, [nn, rn] = S(!1), [K, an] = S(!0), [q, on] = S(0), [sn, cn] = S(0), [ln, un] = S(0), [J, dn] = S(null), fn = { backAt: -1e9 }, pn, mn = () => pn ?? document.body, hn = !1, gn = () => hn, _n = (e) => {
	hn = e;
}, vn = (e) => {
	pn = e;
};
function yn() {
	D(() => {
		Ht(!1), Wt(!1), Qt(!1), en(!1), rn(!1), an(!0), on(0), cn(0), un(0), dn(null), Kt(Lt({}));
	});
}
// src/web/conversation/nav.ts
var bn, xn = (e) => {
	bn = e;
};
function Sn(e, t) {
	bn && bn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, bn.count())), t);
}
var Cn = (e) => bn?.scrollToEnd(e);
function wn(e) {
	e ? Cn() : bn ? bn.stopFollow() : an(!1);
}
var Tn = () => wn(!K()), En = () => bn?.userScroll(), Dn = () => bn?.count() ?? 0, [On, kn] = S([]), An = ae(() => "desktop"), jn = () => oe(An), [Mn, Nn] = S("desktop"), Pn = () => Mn() === "phone";
function Fn(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return T(() => {
		let e = t();
		Nn(e), mn().classList.toggle("layout-phone", e === "phone");
	}), j(() => {
		Nn("desktop"), mn().classList.remove("layout-phone");
	}), F(An.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [In, Ln] = S(!1), Rn, zn = () => {
	clearTimeout(Rn), Ln(!0);
}, Bn = () => {
	clearTimeout(Rn), Rn = setTimeout(() => Ln(!1), 250);
}, Vn = () => $t() || !Pn() && In(), [Hn, Un] = S(!1);
function Wn(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function Gn(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var Kn = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function qn(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function Jn(e) {
	gn() || (J() === null ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href)), dn(e);
}
function Yn() {
	J() !== null && (!gn() && history.state?.mdpFile ? history.back() : (fn.backAt = performance.now(), dn(null)));
}
function Xn() {
	if (gn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (fn.backAt = performance.now()), dn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var Zn = 200, Qn = 4, $n = /* @__PURE__ */ new Map(), er = /* @__PURE__ */ new Map(), tr = [], nr = 0;
function rr() {
	for (; nr < Qn && tr.length;) nr++, tr.shift()();
}
function ir(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = $n.get(i);
	if (a) return Promise.resolve(a);
	let o = er.get(i);
	return o || (o = new Promise((t, a) => {
		tr.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				$n.set(i, e), $n.size > Zn && $n.delete($n.keys().next().value), t(e);
			}, a).finally(() => {
				nr--, er.delete(i), rr();
			});
		}), rr();
	}), er.set(i, o), o);
}
// src/web/conversation/prefs.ts
var ar = {
	get: (e) => {
		try {
			return localStorage.getItem(e);
		} catch {
			return null;
		}
	},
	set: (e, t) => {
		try {
			localStorage.setItem(e, t);
		} catch {}
	}
}, or = document.documentElement, sr = (e) => {
	or = e ?? document.documentElement;
}, [cr, lr] = S(or.dataset.theme || "dark"), ur = "cp-theme:default";
function dr() {
	let e = getComputedStyle(or), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function fr(e) {
	or.dataset.theme = e, lr(e);
}
function pr() {
	let e = dr();
	ur = `cp-theme:${e.name}`;
	let t = ar.get(ur);
	fr(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function mr() {
	let e = cr() === "dark" ? "light" : "dark";
	ar.set(ur, e), fr(e);
}
var hr = [
	50,
	70,
	95
], [gr, _r] = S(70);
function vr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	or.style.setProperty("--w", String(t / 100)), _r(t), ar.set("cp-width", String(t));
}
var yr = () => vr(hr.find((e) => e > gr()) ?? hr[0]), br = () => vr(Number(ar.get("cp-width")) || 70), [xr, Sr] = S(ar.get("cp-header") === "pinned");
function Cr() {
	let e = !xr();
	ar.set("cp-header", e ? "pinned" : "collapsed"), Sr(e);
}
var wr = ar, Tr = (e) => fr(e), Er = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, Dr = (e) => Math.round(e / 60) * 60;
function Or(e, t, n = kr()) {
	let r = `mdp:h:${e}`, i = Dr(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return Er.base + n * Er.promptLine + e.items * Er.perItem + e.counts.code * Er.perCode + e.counts.diagrams * Er.perDiagram;
	}, f = () => u > 0 ? Math.min(3, Math.max(.35, l / u)) : 1, p = (e) => Math.round(d(e) * f()), m, h = () => {
		clearTimeout(m), m = void 0;
		try {
			n?.setItem(r, JSON.stringify(o));
		} catch {}
	};
	return {
		estimate: p,
		has: (e) => o[s(e)] !== void 0,
		get: (e) => o[s(e)] ?? p(e),
		set(e, t) {
			if (!(t > 0)) return;
			o[s(e)] = Math.round(t * 10) / 10;
			let n = c.get(e.n);
			n && (l -= n.m, u -= n.e);
			let r = {
				m: t,
				e: d(e)
			};
			c.set(e.n, r), l += r.m, u += r.e, m ??= setTimeout(h, 600);
		},
		setWidth(e) {
			if (Math.abs(e - a) < 1) return;
			a = e;
			let t = Dr(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function kr() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
var Ar = 44, jr = (e, t, n) => Math.min(n, Math.max(t, e));
function Mr(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = Or(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		K() && an(!1);
	}, C = () => {
		D(() => {
			an(!0), un(0);
		});
	};
	function w(e = !1) {
		let t = n(), r = t.scrollHeight - t.clientHeight;
		r - t.scrollTop <= .5 && !e || (x(e), window.scrollTo({
			top: r,
			behavior: e ? "smooth" : "auto"
		}), e || (f = window.scrollY));
	}
	function T(e) {
		u.set(e.n, e.height()), e.mount(), ge.observe(e.el);
	}
	function E(e, t) {
		ge.unobserve(e.el), o.set(e.entry(), t), u.set(e.n, t), e.unmount(t);
	}
	let ee = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && t.isIntersecting && !e.mounted() && T(e);
		}
	}, { rootMargin: "200% 0px" }), te = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && !t.isIntersecting && e.mounted() && E(e, t.boundingClientRect.height);
		}
	}, { rootMargin: "400% 0px" }), O = /* @__PURE__ */ new Set(), k = 0, A = () => {
		let e = k || +!!s.size;
		e !== q() && j(e);
	}, j = (e) => {
		on(e), I();
	}, M, ne;
	function re() {
		M?.disconnect(), ne?.disconnect();
		let e = (e) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - e))}px 0px` });
		M = new IntersectionObserver((e) => {
			for (let t of e) l.get(t.target)?.el.classList.toggle("stuck", t.isIntersecting);
		}, e(a + -1)), ne = new IntersectionObserver((e) => {
			let t = !1;
			for (let n of e) {
				let e = l.get(n.target);
				if (e) {
					if (n.isIntersecting) O.has(e.n) || (O.add(e.n), t = !0, e.n > k && (k = e.n));
					else if (O.delete(e.n) && (t = !0, e.n === k)) {
						k = 0;
						for (let e of O) e > k && (k = e);
					}
				}
			}
			t && A();
		}, e(a + Ar));
		for (let e of s.values()) M.observe(e.sentinel), ne.observe(e.sentinel);
	}
	let ie, ae = () => {
		clearTimeout(ie), ie = setTimeout(re, 150);
	};
	window.addEventListener("resize", ae), re();
	let oe = document.createElement("div");
	oe.className = "end-sentinel", oe.setAttribute("aria-hidden", "true");
	let se = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && oe.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !K() && C();
	}), ce = null, le = null;
	function ue() {
		let e = Math.round(window.innerWidth / 2), t = null, n = null;
		for (let r of [
			3,
			18,
			40,
			72,
			120,
			180
		]) {
			let i = document.elementFromPoint(e, a + r);
			if (i && i.closest("#content") && !i.closest(".sticky-prompt") && i.id !== "content") {
				if (i.classList.contains("turn")) n = i;
				else if (i.closest(".md") || (i = i.closest(".user-prompt, .assistant-msg, details.tool-group, .turn-items")), i && (t ||= i, i.getBoundingClientRect().height < 500)) {
					t = i;
					break;
				}
			}
		}
		t ??= n, fe && (t = fe.el);
		let r = window.scrollY;
		ce = t ? {
			el: t,
			top: t.getBoundingClientRect().top,
			y: r
		} : null;
		let i = t?.closest("section.turn");
		le = i ? {
			el: i,
			top: i.getBoundingClientRect().top,
			y: r
		} : null;
	}
	function de() {
		let e = ce?.el.isConnected ? ce : le;
		if (!e) return;
		let t = e.el.getBoundingClientRect().top - (e.top - (window.scrollY - e.y));
		Math.abs(t) < .5 || (x(!1), window.scrollBy({
			top: t,
			behavior: "auto"
		}), f = window.scrollY);
	}
	let fe = null, pe, me = [], he = !1, N = () => {
		he || (he = !0, requestAnimationFrame(() => {
			he = !1, K() || ue();
		}));
	}, ge = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		K() || de(), t && g && Ae(g.n, g.align, !1), K() || ue();
		for (let e of me) e();
	}), _e = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < ye - .5 && (be = b()), ye = r, K() && w();
	}), ve = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, re());
	}), ye = n().scrollHeight, be = -1e9, xe = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		N();
		let r = n().scrollHeight, i = t < 0 && K() && !Se && b() >= P && (r < ye - .5 || b() - be < 500);
		if (ye = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), fe = null, t < 0) {
				if (i) return;
				S(), m = !1;
			} else !K() && (Se || b() < P) && (m = !0, h && C());
		}
	}, P = 0, Se = !1, Ce = () => {
		p = 0, P = b() + 800;
	}, we = Ce, Te = (e) => {
		J() || (Ce(), fe = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
	}, Ee = (e) => {
		if (J() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (Ce(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (S(), m = !1, g = null));
	};
	window.addEventListener("wheel", Te, { passive: !0 }), window.addEventListener("keydown", Ee, { passive: !0 }), window.addEventListener("touchmove", we, { passive: !0 });
	let De = (e) => {
		e.target === t && (Ce(), Se = !0);
	}, Oe = () => {
		Se = !1;
	};
	window.addEventListener("pointerdown", De, { passive: !0 }), window.addEventListener("pointerup", Oe, { passive: !0 }), window.addEventListener("pointercancel", Oe, { passive: !0 });
	let ke = () => {
		p = Math.min(p, b() + 60);
	};
	window.addEventListener("scroll", xe, { passive: !0 }), window.addEventListener("scrollend", ke, { passive: !0 });
	function Ae(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(ue)), N();
	}
	function je(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(pe), fe = s.get(e) ?? null, pe = setTimeout(() => {
			fe = null;
		}, 2e3), Ae(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !K() && oe.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let F = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), cn(s.size), ee.observe(e.el), te.observe(e.el), M.observe(e.sentinel), ne.observe(e.sentinel), q() || A(), () => {
				if (ee.unobserve(e.el), te.unobserve(e.el), M.unobserve(e.sentinel), ne.unobserve(e.sentinel), ge.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), O.delete(e.n) && e.n === k) {
					k = 0;
					for (let e of O) e > k && (k = e);
				}
				cn(s.size), A();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(oe), se.observe(oe), _e.observe(e));
			let t = i();
			t && ve.observe(t);
			let n = gn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? je(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, I();
			}));
		},
		scrollToTurn: (e, t = {}) => je(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, P = 0, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: I,
		count: () => s.size,
		userScroll: Ce,
		stopFollow() {
			S(), m = !1, g = null, P = 0;
		},
		onLayout: (e) => void me.push(e),
		started: () => y,
		mountedTurns: () => [...s.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			d = !0;
			for (let e of [
				ee,
				te,
				M,
				ne,
				se,
				ge,
				_e,
				ve
			]) e.disconnect();
			window.removeEventListener("scroll", xe), window.removeEventListener("scrollend", ke), window.removeEventListener("wheel", Te), window.removeEventListener("keydown", Ee), window.removeEventListener("touchmove", we), window.removeEventListener("pointerdown", De), window.removeEventListener("pointerup", Oe), window.removeEventListener("pointercancel", Oe), window.removeEventListener("hashchange", Ne), window.removeEventListener("resize", ae), xn(void 0);
		}
	}, Me;
	function I() {
		gn() || !v || Me || (Me = setTimeout(() => {
			if (Me = void 0, d || J()) return;
			let e = K() || !q() ? "" : `#turn-${q()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Ne = () => {
		if (performance.now() - fn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== q() && je(jr(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return gn() || window.addEventListener("hashchange", Ne), xn(F), F;
}
// src/web/conversation/viewport.ts
var Nr = 8, Pr = () => document.querySelector("header")?.getBoundingClientRect().height || 49, Fr = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), Ir = () => Pr() + Nr + Fr(), Lr = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function Rr(e, t = 5e3, n = () => !1) {
	return new Promise((r) => {
		let i = performance.now(), a = () => {
			if (n()) return r(null);
			let o = e();
			if (o) return r(o);
			if (performance.now() - i > t) return r(null);
			let s = !1, c = () => {
				s || (s = !0, a());
			};
			requestAnimationFrame(c), setTimeout(c, 100);
		};
		a();
	});
}
var zr = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function Br(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return Rr(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var Vr = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", Hr = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel";
function Ur(e) {
	return e.closest("details.tool-group") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var Wr = 10;
async function Gr(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(Hr) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > Wr) {
			if (await zr(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && Ur(e.parentElement);
		if (l && n.has(l)) for (; c >= 0; c = s.indexOf(t, c + t.length)) {
			let n = document.createRange();
			n.setStart(e, c), n.setEnd(e, c + t.length), i.push({
				kind: l,
				range: n
			});
		}
	}
	if (n.has("diagrams")) {
		for (let n of e.querySelectorAll(".mermaid-block[data-source]")) n.closest("details.tool-group") || (n.dataset.source ?? "").toLowerCase().includes(t) && i.push({
			kind: "diagrams",
			block: n
		});
		i.sort((e, t) => qr(e).compareBoundaryPoints(Range.START_TO_START, qr(t)));
	}
	return i;
}
var Kr = /* @__PURE__ */ new WeakMap();
function qr(e) {
	if (e.range) return e.range;
	let t = Kr.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), Kr.set(e, t)), t;
}
var Jr = (e) => (e.block ?? e.range).getBoundingClientRect(), Yr = [];
function Xr() {
	for (let e of Yr) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	Yr.length = 0;
}
function Zr() {
	Vr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), Xr();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function Qr(e, t) {
	Vr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), Vr()) {
		if (n.length && CSS.highlights.set("search-hit", new Highlight(...n)), t?.range) {
			let e = new Highlight(t.range);
			e.priority = 1, CSS.highlights.set("search-current", e);
		}
		return;
	}
	let r = e.filter((e) => e.range);
	for (let e = r.length - 1; e >= 0; e--) {
		let n = r[e], i = document.createElement("mark");
		i.className = n === t ? "search-hit current" : "search-hit";
		try {
			n.range.surroundContents(i);
		} catch {
			continue;
		}
		Yr.push(i);
	}
}
// src/web/conversation/search/state.ts
var $r = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function ei() {
	let e = Object.fromEntries($r.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(wr.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [ti, ni] = S(""), [ri, ii] = S(wr.get("cp-search-all") === "1" ? "all" : "turn"), [ai, oi] = S(ei()), [si, ci] = S({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [li, ui] = S(0);
function di(e) {
	wr.set("cp-search-all", e === "all" ? "1" : "0"), ii(e);
}
function fi(e) {
	let t = {
		...ai(),
		[e]: !ai()[e]
	};
	wr.set("cp-search-in", JSON.stringify(t)), oi(t);
}
function pi() {
	J() || (rn(!0), ui((e) => e + 1));
}
function mi() {
	rn(!1);
}
var hi = () => nn() ? mi() : pi(), gi, _i, vi = 0, Y = 0, yi = 0, bi = [], xi = 0, X = null, Si = /* @__PURE__ */ new Map(), Ci = Promise.resolve(), wi, Ti, Ei = () => ti().toLowerCase(), Di = () => new Set($r.filter((e) => ai()[e])), Oi = () => nn() && !!ti().trim() && Di().size > 0, ki = () => bi.map((e) => e.turn);
function Ai(e = !1, t = !1) {
	if (!Oi()) {
		ci({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => ri() === "turn" ? Si.get(e.turn)?.length ?? 0 : X?.turn === e.turn && Si.has(e.turn) ? Si.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of bi) X && e.turn < X.turn && (i += n(e)), r += n(e);
	ci({
		cur: X ? i + X.i + 1 : 0,
		total: r,
		turns: bi.length,
		busy: e,
		error: t
	});
}
var ji = () => X ? Si.get(X.turn)?.[X.i] : void 0, Mi = Promise.resolve();
function Ni() {
	let e = ++yi;
	return Mi = Pi(e), Mi.then(() => e === yi ? void 0 : Mi);
}
async function Pi(e) {
	if (!Oi()) return;
	let t = Ei(), n = Di();
	Vr() || Xr();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => ri() === "all" || Number(e.dataset.n) === xi);
	for (let a of i) {
		let i = await Gr(a, t, n, () => e !== yi);
		if (e !== yi) return;
		r.set(Number(a.dataset.n), i);
	}
	Si = r;
	let a = X ? Si.get(X.turn)?.length : void 0;
	X && a !== void 0 && X.i >= a && (X.i = Math.max(0, a - 1)), Qr([...Si.values()].flat(), ji()), Ti?.takeRecords(), Ai();
}
var Fi, Ii = () => {
	clearTimeout(Fi), Fi = setTimeout(() => void Ni(), 150);
};
async function Li(e, t, n) {
	if (!ai().tools || !gi) return;
	gi.ensureLoaded(e);
	let r = await Rr(() => {
		let t = gi.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== Y);
	if (!r || n !== Y) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await ir(_i, gi.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== Y) return;
		let o = e.calls.filter((e, t) => r[t]);
		if (o.length) {
			Jt(`g:${e.calls[0].id}`, !0);
			for (let e of o) Jt(`c:${e.id}`, !0);
			a = !0;
		}
	}
	a && await Rr(() => {
		let t = Lr(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== Y);
}
async function Ri(e, t) {
	let n = Lr(e);
	return n && n.dataset.mounted === "true" || Sn(e, { align: "start" }), n = await Rr(() => {
		let t = Lr(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== Y), !n || t !== Y || (await Li(e, Ei(), t), t !== Y) || (await Br(n, () => t !== Y), t !== Y) ? [] : (await Ni(), Si.get(e) ?? []);
}
function zi(e, t) {
	let n = (e) => {
		let t = ji();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = Jr(t), a = Ir(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - Pr() - 6)), Math.abs(s) < 2 ? !1 : (En(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === Y && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function Bi(e, t = !1) {
	Vr() ? Qr([...Si.values()].flat(), ji()) : await Ni(), e === Y && (Ai(), zi(e, t));
}
async function Vi(e, t, n, r = ki().length) {
	let i = await Ri(e, n);
	if (n === Y) {
		if (i.length) X = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await Bi(n, !0);
		else {
			let i = ki(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return Vi(a, t, n, r - 1);
			X = null, Ai();
		}
	}
}
function Hi() {
	let e = ki();
	return e.find((e) => e >= q()) ?? e[0];
}
async function Ui(e) {
	if (!Oi()) return;
	if (Ki) {
		clearTimeout(Gi), Ki = !1, Ci = Wi(!0), await Ci;
		return;
	}
	if (await Ci, Ki) return;
	let t = ++Y, n = ki();
	if (!n.length) return;
	if (!X) {
		let n = Hi();
		n !== void 0 && await Vi(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Si.get(X.turn) ?? [], i = X.i + e;
	if (i >= 0 && i < r.length) {
		X = {
			turn: X.turn,
			i
		}, await Bi(t);
		return;
	}
	let a = n.indexOf(X.turn);
	await Vi(a < 0 ? Hi() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function Wi(e) {
	let t = ++vi;
	if (++Y, ++yi, wi?.abort(), X = null, Si = /* @__PURE__ */ new Map(), bi = [], !Oi()) Zr(), Ai();
	else {
		if (xi = q(), Ai(!0), ri() === "turn") bi = [{
			turn: xi,
			count: 0,
			kinds: {}
		}];
		else {
			wi = new AbortController();
			let e = $r.filter((e) => ai()[e]).join(",");
			try {
				let n = await _i.fetch(`search?q=${encodeURIComponent(ti().slice(0, 200))}&in=${e}`, { signal: wi.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== vi) return;
				bi = r.hits;
			} catch (e) {
				t === vi && e.name !== "AbortError" && (Zr(), Ai(!1, !0));
				return;
			}
		}
		if (t === vi) {
			if (await Ni(), e) {
				let e = ri() === "turn" ? xi : Hi(), t = ++Y;
				e !== void 0 && bi.length ? await Vi(e, "first", t) : Ai();
			}
			Ai();
		}
	}
}
var Gi, Ki = !1;
function qi(e, t = 180) {
	clearTimeout(Gi), Ki = e, Gi = setTimeout(() => {
		Ki = !1, Ci = Wi(e);
	}, t);
}
function Ji() {
	clearTimeout(Gi), vi++, Y++, yi++, wi?.abort(), X = null, Si = /* @__PURE__ */ new Map(), bi = [], Zr(), ni(""), Ai();
}
function Yi(e, t) {
	gi = e, _i = t, T(k([
		ti,
		ri,
		ai
	], () => {
		nn() && qi(!0);
	}, { defer: !0 })), T(k(q, () => {
		nn() && ri() === "turn" && ti().trim() && qi(!1, 250);
	}, { defer: !0 })), T(k(nn, (e) => {
		if (!e) {
			Ti?.disconnect(), Ti = void 0, Ji();
			return;
		}
		let t = document.getElementById("content");
		t && !Ti && (Ti = new MutationObserver(() => {
			Oi() && Ii();
		}), Ti.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), j(() => {
		Ti?.disconnect(), clearTimeout(Gi), clearTimeout(Fi);
	});
}
// src/web/conversation/icons.tsx
var Xi = /*#__PURE__*/ z("<svg viewBox=\"0 0 24 24\"fill=none>"), Zi = /*#__PURE__*/ z("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), Qi = /*#__PURE__*/ z("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), $i = /*#__PURE__*/ z("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), ea = /*#__PURE__*/ z("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), ta = /*#__PURE__*/ z("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), na = /*#__PURE__*/ z("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), ra = /*#__PURE__*/ z("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), ia = /*#__PURE__*/ z("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), aa = /*#__PURE__*/ z("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), oa = /*#__PURE__*/ z("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), sa = /*#__PURE__*/ z("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), ca = /*#__PURE__*/ z("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), la = /*#__PURE__*/ z("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), ua = /*#__PURE__*/ z("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), da = /*#__PURE__*/ z("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), fa = /*#__PURE__*/ z("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), pa = /*#__PURE__*/ z("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), ma = /*#__PURE__*/ z("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), ha = /*#__PURE__*/ z("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), ga = /*#__PURE__*/ z("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), _a = /*#__PURE__*/ z("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), va = (e, t, n = {}) => (() => {
	var r = Xi();
	return V(r, "width", e), V(r, "height", e), Qe(r, n, !0, !0), W(r, t), r;
})(), ya = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, ba = (e) => va(e.size ?? 16, Zi()), xa = (e) => va(e.size ?? 14, (() => {
	var e = Qi();
	return Qe(e, ya, !0, !1), e;
})()), Sa = (e) => va(e.size ?? 15, (() => {
	var e = $i();
	return Qe(e, ya, !0, !1), e;
})()), Ca = (e) => va(e.size ?? 14, [ea(), (() => {
	var e = ta();
	return Qe(e, ya, !0, !1), e;
})()]), wa = (e) => va(e.size ?? 15, [na(), ra()]), Ta = (e) => va(e.size ?? 16, ia()), Ea = (e) => va(e.size ?? 16, [aa(), oa()]), Da = (e) => (() => {
	var t = sa();
	return W(t, e), t;
})(), Oa = () => Da(ca()), ka = () => Da([
	la(),
	ua(),
	da(),
	fa()
]), Aa = () => Da([
	la(),
	ua(),
	pa(),
	ma()
]), ja = () => Da(ha()), Ma = (e) => va(e.size ?? 15, [ga(), _a()]), Na = /*#__PURE__*/ z("<span>"), Pa = /*#__PURE__*/ z("<a target=_blank rel=\"noopener noreferrer\">"), Fa = /*#__PURE__*/ z("<button>"), Ia = /*#__PURE__*/ z("<span class=updated data-testid=conn>"), La = /*#__PURE__*/ z("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Ra = /*#__PURE__*/ z("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), za = /*#__PURE__*/ z("<button class=\"btn btn-text\">");
function Ba(e) {
	let t = [R(() => e.icon), (() => {
		var t = Na();
		return W(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Pa();
		return W(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && Je(n, t.e = r), i !== t.t && V(n, "href", t.t = i), a !== t.a && V(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Fa();
		return H(n, "click", e.onClick, !0), W(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && Je(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && V(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Na();
		return W(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && Je(n, t.e = r), i !== t.t && V(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Va = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Ha(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = S(!1);
	T(() => {
		gn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = Ra(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => Ht(!Vt()), W(l, F(ba, {})), W(u, i), W(d, F(L, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => F(Ba, {
				cls: "meta-ws",
				get icon() {
					return F(Oa, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), W(d, F(L, {
			get when() {
				return n()?.branch;
			},
			children: (e) => F(Ba, {
				cls: "meta-branch",
				get icon() {
					return F(ka, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return R(() => !!n().repoUrl)() ? Va(n().repoUrl, e()) : void 0;
				}
			})
		}), null), W(d, F(L, {
			get when() {
				return R(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return F(Ba, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return F(Aa, {});
					},
					get text() {
						return `#${e().number}`;
					},
					get title() {
						return `PR #${e().number} (${t()}): ${e().title}`;
					},
					get href() {
						return e().url;
					}
				});
			}
		}), null), W(d, F(Ba, {
			cls: "meta-id",
			get icon() {
				return F(ja, {});
			},
			get text() {
				return r().slice(0, 8);
			},
			get title() {
				return `Conversation ${r()}: click to copy`;
			},
			onClick: s,
			get copied() {
				return a();
			}
		}), null), W(c, F(L, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Ia();
				return W(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), H(f, "click", Xt, !0), H(m, "click", yr, !0), W(m, F(xa, {}), h), W(h, gr, g), _.$$input = (e) => vr(Number(e.currentTarget.value)), H(v, "click", Tn, !0), W(v, F(Sa, {})), W(c, F(L, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = La(), n = e.firstChild, r = n.firstChild;
				return H(e, "mouseleave", Bn), H(e, "mouseenter", zn), H(n, "click", tn, !0), W(n, F(Ca, {}), r), W(r, () => t().files.length), w(() => n.classList.toggle("active", !!$t())), e;
			}
		}), y), H(y, "click", hi, !0), W(y, F(wa, {})), H(b, "click", mr, !0), W(b, F(L, {
			get when() {
				return cr() === "dark";
			},
			get fallback() {
				return F(Ea, {});
			},
			get children() {
				return F(Ta, {});
			}
		})), W(c, F(I, {
			get each() {
				return On();
			},
			children: (e) => (() => {
				var t = za();
				return H(t, "click", e.onClick, !0), W(t, () => e.label), w((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && V(t, "title", n.e = r), i !== n.t && V(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), H(x, "click", Cr, !0), W(x, F(Ma, {})), w((e) => {
			var t = !!xr(), n = !!Vt(), r = !!Ut(), i = gr() > 50, a = !!K(), s = !!nn(), c = !!xr(), u = xr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && V(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), w(() => _.value = gr()), o;
	})();
}
B(["click", "input"]);
// src/web/render/enhance.ts
var Ua = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Wa = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", Ga = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function Ka(e, t = document) {
	e.querySelectorAll("blockquote").forEach((e) => {
		let n = e.firstElementChild, r = n && n.tagName === "P" && /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(n.innerHTML);
		if (!r || !n) return;
		let i = r[1].toLowerCase();
		n.innerHTML = n.innerHTML.slice(r[0].length), n.innerHTML.trim() || n.remove();
		let a = t.createElement("div");
		for (a.className = `markdown-alert markdown-alert-${i}`, a.innerHTML = `<p class="markdown-alert-title">${i[0].toUpperCase() + i.slice(1)}</p>`; e.firstChild;) a.appendChild(e.firstChild);
		e.replaceWith(a);
	});
}
function qa(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = Ua, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Wa, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = Ua, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function Ja(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function Ya(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = Ga(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function Xa(e) {
	Ka(e, e.ownerDocument), qa(e, e.ownerDocument), Ja(e);
}
// src/web/diagrams/contrast.ts
var Za;
function Qa(e) {
	if (!e || e === "none" || (Za === void 0 && (Za = document.createElement("canvas").getContext("2d")), !Za)) return null;
	Za.fillStyle = "#010203", Za.fillStyle = e;
	let t = Za.fillStyle;
	if (t === "#010203" && !/^#010203$/i.test(e.trim())) return null;
	let n, r, i, a = 1;
	t[0] === "#" ? [n, r, i] = [
		1,
		3,
		5
	].map((e) => parseInt(t.slice(e, e + 2), 16)) : [n, r, i, a = 1] = (t.match(/[\d.]+/g) ?? []).map(Number);
	let o = (e) => (e /= 255, e <= .03928 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4);
	return {
		lum: .2126 * o(n) + .7152 * o(r) + .0722 * o(i),
		a
	};
}
function $a(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(Qa(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && Qa(getComputedStyle(t).fill);
		if (!r || !n(r)) return;
		let i = r.lum > .4 ? "#1f2328" : "#e6edf3";
		e.querySelectorAll(".nodeLabel, .label foreignObject span, .label foreignObject div").forEach((e) => {
			/(^|;)\s*color\s*:/.test(e.getAttribute("style") || "") || (e.style.color = i);
		}), e.querySelectorAll("text, tspan").forEach((e) => {
			/(^|;)\s*fill\s*:/.test(e.getAttribute("style") || "") || (e.style.fill = i);
		});
	});
}
// src/web/diagrams/view.ts
var eo = .2, to = 8, no = 1.25, ro = /* @__PURE__ */ new Map(), io = /* @__PURE__ */ new WeakMap();
function ao(e) {
	io.get(e)?.(), io.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function oo(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		so(e, t, "Mermaid produced no SVG");
		return;
	}
	i && (o.removeAttribute("height"), o.setAttribute("width", "100%"), o.style.maxWidth = "none");
	let s = i ? `full:${t}` : t, c = document.createElement("div");
	c.className = "mmd-tools";
	let l = (e, t, n) => {
		let r = document.createElement("button");
		return r.type = "button", r.textContent = e, r.title = t, r.onclick = (e) => {
			e.stopPropagation(), n();
		}, c.append(r), r;
	}, u = ro.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? ro.delete(s) : ro.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(to, Math.max(eo, u.k * e)), i = r / u.k;
		u = {
			k: r,
			x: t - (t - u.x) * i,
			y: n - (n - u.y) * i
		}, d();
	}, p = () => ({
		px: a.offsetWidth / 2,
		py: a.offsetHeight / 2
	}), m = () => {
		u = {
			x: 0,
			y: 0,
			k: 1
		}, d();
	}, h = i ? "scroll" : "Ctrl + scroll", g = Pn();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / no, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(no, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", go) : l("⛶", "Full screen (or double-click)", () => ho(e));
	let v = !i && e.dataset.title;
	if (v) {
		let t = document.createElement("div");
		t.className = "mmd-title", t.textContent = t.title = v, e.replaceChildren(t, a, c), e.classList.add("has-title");
	} else e.replaceChildren(a, c);
	e.classList.add("mmd-pz"), g || (e.title = `Drag to pan · ${h} to zoom · double-click to ${i ? "close" : "open full screen"}`), d();
	let y = new AbortController(), b = { signal: y.signal }, x = (t) => {
		let n = e.getBoundingClientRect();
		return {
			px: t.clientX - n.left - a.offsetLeft,
			py: t.clientY - n.top - a.offsetTop
		};
	};
	e.addEventListener("wheel", (e) => {
		if (!i && !e.ctrlKey && !e.metaKey) return;
		e.preventDefault();
		let { px: t, py: n } = x(e), r = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
		f(Math.exp(-r * (Math.abs(r) < 40 ? .01 : .002)), t, n);
	}, {
		passive: !1,
		signal: y.signal
	});
	let S = !i && Pn(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, ee = !1, te = (t) => {
		let n = e.getBoundingClientRect();
		return {
			px: t.x - n.left - a.offsetLeft,
			py: t.y - n.top - a.offsetTop
		};
	}, D = () => {
		let [e, t] = [...C.values()];
		return {
			a: e,
			b: t
		};
	};
	e.addEventListener("pointerdown", (t) => {
		if (!(t.button !== 0 || t.target.closest(".mmd-tools, .mmd-nav, a"))) {
			if (S) E = 0, w = {
				sx: t.clientX,
				sy: t.clientY,
				x: u.x,
				y: u.y,
				t: t.timeStamp,
				k: u.k
			};
			else if (C.set(t.pointerId, {
				x: t.clientX,
				y: t.clientY
			}), e.setPointerCapture(t.pointerId), e.classList.add("mmd-dragging"), C.size === 1) E = 0, ee = !1, w = {
				sx: t.clientX,
				sy: t.clientY,
				x: u.x,
				y: u.y,
				t: t.timeStamp,
				k: u.k
			};
			else if (C.size === 2) {
				ee = !0;
				let { a: e, b: t } = D(), n = te({
					x: (e.x + t.x) / 2,
					y: (e.y + t.y) / 2
				});
				T = {
					d: Math.hypot(e.x - t.x, e.y - t.y) || 1,
					k: u.k,
					ax: (n.px - u.x) / u.k,
					ay: (n.py - u.y) / u.k
				};
			}
		}
	}, b), e.addEventListener("pointermove", (e) => {
		if (S) w && (E = Math.max(E, Math.hypot(e.clientX - w.sx, e.clientY - w.sy)));
		else if (C.has(e.pointerId)) {
			if (C.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			}), C.size >= 2 && T) {
				let { a: e, b: t } = D(), n = Math.min(to, Math.max(eo, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = te({
					x: (e.x + t.x) / 2,
					y: (e.y + t.y) / 2
				});
				u = {
					k: n,
					x: r.px - T.ax * n,
					y: r.py - T.ay * n
				}, d();
			} else w && C.size === 1 && (E = Math.max(E, Math.hypot(e.clientX - w.sx, e.clientY - w.sy)), u = {
				...u,
				x: w.x + e.clientX - w.sx,
				y: w.y + e.clientY - w.sy
			}, d());
		}
	}, b);
	let O = (t) => {
		if (S) {
			w = null;
			return;
		}
		if (!C.has(t.pointerId)) return;
		let n = C.size;
		if (C.delete(t.pointerId), n >= 2) {
			T = null;
			let e = [...C.values()][0];
			w = e ? {
				sx: e.x,
				sy: e.y,
				x: u.x,
				y: u.y,
				t: t.timeStamp,
				k: u.k
			} : null;
			return;
		}
		e.classList.remove("mmd-dragging");
		let r = w;
		if (w = null, i && r && t.type === "pointerup" && !ee && r.k <= 1.05 && u.k <= 1.05) {
			let e = t.clientX - r.sx, n = t.clientY - r.sy;
			Math.abs(e) > 60 && Math.abs(e) > 1.5 * Math.abs(n) && (u = {
				x: r.x,
				y: r.y,
				k: r.k
			}, d(), vo(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", O, b), e.addEventListener("pointercancel", O, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || ho(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? go() : ho(e));
	}, b), io.set(e, () => y.abort());
}
function so(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = Ua, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Wa, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = Ua, s.classList.remove("copied");
		}, 1500);
	}, a.append(o, s);
	let c = document.createElement("pre");
	c.className = "mmd-err-msg", c.textContent = n;
	let l = document.createElement("pre");
	l.className = "mmd-err-src", t.replace(/\n$/, "").split("\n").forEach((e, t) => {
		let n = document.createElement("div");
		t + 1 === r && (n.className = "bad");
		let i = document.createElement("span");
		i.className = "ln", i.textContent = String(t + 1), n.append(i, e), l.appendChild(n);
	}), i.append(a, c, l), e.replaceChildren(i);
}
var co = null, lo = null, uo = "", fo = 0, po = 0;
function mo(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function ho(e) {
	let t = e.dataset.source ?? "", n = Fo(t);
	if (!n) return;
	let r = !co;
	_o(!0), lo = e, uo = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, ro.delete(`full:${t}`), oo(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && go();
	}), r && (po = window.scrollY, addEventListener("keydown", yo, !0)), mn().append(i), mn().classList.add("mmd-locked"), co = i, Qt(!0);
	let o = mo(e), s = o.indexOf(e);
	if (o.length > 1 || e.dataset.title) {
		let t = document.createElement("div");
		if (t.className = "mmd-count", t.dataset.testid = "mmd-count", e.dataset.title) {
			let n = document.createElement("b");
			n.textContent = e.dataset.title, t.append(n);
		}
		o.length > 1 && t.append(`Diagram ${s + 1} / ${o.length}`), a.append(t);
	}
	if (o.length > 1) {
		let e = (e, t, n, r) => {
			let i = document.createElement("button");
			i.type = "button", i.className = `mmd-nav ${e}`, i.textContent = t, i.title = n, i.disabled = !o[s + r], i.onclick = (e) => {
				e.stopPropagation(), vo(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var go = () => _o(!1);
function _o(e) {
	co && (co.remove(), co = null, lo = null, e || (removeEventListener("keydown", yo, !0), mn().classList.remove("mmd-locked"), Qt(!1), Math.abs(window.scrollY - po) > 1 && window.scrollTo({
		top: po,
		behavior: "instant"
	})));
}
async function vo(e) {
	if (!co || !lo) return;
	let t = ++fo, n = mo(lo.isConnected ? lo : document.body), r = n.indexOf(lo);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === uo)), r += e; n[r]; r += e) {
		let e = await Po(n[r]);
		if (t !== fo || !co) return;
		if (e) {
			ho(n[r]);
			return;
		}
	}
}
function yo(e) {
	if (!(!co || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") go();
		else if (e.key === "ArrowLeft") vo(-1);
		else if (e.key === "ArrowRight") vo(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var bo = /* @__PURE__ */ new Map(), xo = /* @__PURE__ */ new WeakMap(), So = (e, t) => `${e ? "d" : "l"}\n${t}`, Co = () => cr() === "dark", wo, To = () => wo ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), Eo = Promise.resolve(), Do = () => new Promise((e) => requestAnimationFrame(() => e()));
function Oo(e) {
	let t = Eo.then(e);
	return Eo = t.then(Do, Do), t;
}
var ko;
function Ao(e, t) {
	ko || (ko = document.createElement("div"), ko.setAttribute("aria-hidden", "true"), ko.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(ko), ko.innerHTML = e;
	let n = ko.querySelector("svg");
	n && $a(n, t);
	let r = ko.innerHTML;
	return ko.replaceChildren(), ko.remove(), r;
}
var jo = /* @__PURE__ */ new Map();
function Mo(e, t) {
	let n = So(t, e), r = bo.get(n);
	if (r) return Promise.resolve(r);
	let i = jo.get(n);
	return i || (i = Oo(async () => {
		let r = bo.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await To();
			i = { svg: Ao(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return bo.set(n, i), i;
	}).finally(() => jo.delete(n)), jo.set(n, i)), i;
}
function No(e, t, n, r) {
	return t.shown = So(r, t.source), ao(e), n.error === void 0 ? oo(e, t.source, n.svg) : so(e, t.source, n.error), n.error === void 0;
}
function Po(e) {
	let t = xo.get(e);
	if (!t) return Promise.resolve(!1);
	let n = Co(), r = So(n, t.source), i = bo.get(r);
	if (i) return t.shown !== r && No(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = Mo(t.source, n).then((r) => (t.pending = null, !e.isConnected || Co() !== n ? r.error === void 0 : No(e, t, r, n)));
	return t.pending = a, a;
}
var Fo = (e) => bo.get(So(Co(), e))?.svg, Io;
function Lo() {
	return Io || typeof IntersectionObserver > "u" ? Io : Io = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = xo.get(e);
			!n || !e.isConnected ? Io.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== So(Co(), n.source) && Po(e));
		}
	}, { rootMargin: "200% 0px" });
}
function Ro(e) {
	let t = e.dataset.source ?? "", n = xo.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, xo.set(e, n);
		let r = bo.get(So(Co(), t));
		r && No(e, n, r, Co()), Lo()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : bo.get(n.shown);
		t && No(e, n, t, n.shown.startsWith("d"));
	}
}
b(() => {
	T(k(cr, () => {
		go(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = xo.get(e);
			t?.near && t.shown !== So(Co(), t.source) && Po(e);
		});
	}, { defer: !0 }));
});
function zo() {
	Io?.disconnect(), Io = void 0, go();
}
// src/web/render/md.ts
var Bo, Vo = 1, Ho = /* @__PURE__ */ new Map();
function Uo() {
	if (Bo) return Bo;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-BvQVQRdT.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Ho.get(e.data.id);
		t && (Ho.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Ho.values()) t.reject(Error(e.message || "markdown worker failed"));
		Ho.clear(), Bo = void 0;
	}, Bo = e, e;
}
function Wo() {
	Bo?.terminate(), Bo = void 0;
	for (let e of Ho.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Ho.clear();
}
function Go(e, t = { demote: !1 }) {
	let n = Vo++;
	return new Promise((r, i) => {
		Ho.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Uo().postMessage(a);
	});
}
var Ko = "data-key", qo = /* @__PURE__ */ new Set(["heading"]);
function Jo(t) {
	return e.sanitize(t);
}
function Yo(e) {
	return e.querySelector("pre > code");
}
function Xo(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(Ko, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), Xa(r), r;
}
function Zo(e, t, n, r) {
	let i = Yo(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", Jo(t[e]));
}
async function Qo(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(Ko);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await $o(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= Xo(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await $o(), c = performance.now()), Zo(t, a.more, e, e + 1), e++;
		}
	}
	return ts(e, o, t), o;
}
function $o() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function es(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function ts(e, t, n) {
	Ya(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (qo.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? es(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, Ro(t));
		}
	});
}
// src/web/conversation/Md.tsx
var ns = /*#__PURE__*/ z("<div>"), rs = 300, is = /* @__PURE__ */ new Map();
function as(e) {
	let t = is.get(e);
	return t ? (is.delete(e), is.set(e, t), Promise.resolve(t)) : Go(e, { demote: !0 }).then((t) => (is.set(e, t), is.size > rs && is.delete(is.keys().next().value), t));
}
function os(e) {
	let t, n = 0;
	return T(() => {
		let r = e.text, i = ++n;
		as(r).then(async (r) => {
			i === n && (await Qo(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), j(() => {
		n++;
	}), (() => {
		var n = ns(), r = t;
		return typeof r == "function" ? U(r, n) : t = n, w(() => Je(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/ToolCalls.tsx
var ss = /*#__PURE__*/ z("<div class=call-part><div class=call-part-title>"), cs = /*#__PURE__*/ z("<div class=call-loading>Loading…"), ls = /*#__PURE__*/ z("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), us = /*#__PURE__*/ z("<div class=call-loading>(empty)"), ds = /*#__PURE__*/ z("<span class=call-status>"), fs = /*#__PURE__*/ z("<div class=call-loading data-testid=call-running>Running…"), ps = /*#__PURE__*/ z("<div class=call-body>"), ms = /*#__PURE__*/ z("<details data-testid=tool-call><summary><b></b> <span class=call-label>"), hs = /*#__PURE__*/ z("<span class=tg-failed data-testid=tg-failed> · <!> failed"), gs = /*#__PURE__*/ z("<div class=tool-calls>"), _s = /*#__PURE__*/ z("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), vs = /*#__PURE__*/ z("<span class=tg-running data-testid=tg-running> · running: "), ys = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function bs(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var xs = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Ss(e) {
	let t = mt(), [n, r] = S(!1), [i] = te(() => ({
		h: e.hash,
		f: n()
	}), (n) => ir(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = ss();
		return W(t.firstChild, () => e.title), W(t, F(L, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return cs();
			},
			children: (t) => [F(L, {
				get when() {
					return t().text;
				},
				get fallback() {
					return us();
				},
				get children() {
					return F(os, { get text() {
						return bs(t().text, e.lang);
					} });
				}
			}), F(L, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = ls(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return W(e, () => ys(new Blob([t().text]).size), n), W(e, () => ys(t().truncated), a), o.$$click = () => r(!0), W(o, () => i.loading ? "Loading…" : "Load full"), w(() => o.disabled = i.loading), e;
				}
			})]
		}), null), w(() => V(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
function Cs(e) {
	let t = () => `c:${e.call.id}`, n = () => qt(t()), r;
	return (() => {
		var i = ms(), a = i.firstChild, o = a.firstChild, s = o.nextSibling.nextSibling;
		i.addEventListener("toggle", () => Jt(t(), r.open));
		var c = r;
		return typeof c == "function" ? U(c, i) : r = i, W(o, () => e.call.name), W(s, (() => {
			var t = R(() => !!e.call.label.startsWith(e.call.name));
			return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
		})()), W(a, F(L, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = ds();
				return W(t, () => e.call.status), t;
			}
		}), null), W(i, F(L, {
			get when() {
				return n();
			},
			get children() {
				var t = ps();
				return W(t, F(Ss, {
					get session() {
						return e.session;
					},
					title: "Input",
					get hash() {
						return e.call.inRef;
					},
					lang: "json"
				}), null), W(t, F(Pe, { get children() {
					return [F(Fe, {
						get when() {
							return e.call.outRef;
						},
						children: (t) => F(Ss, {
							get session() {
								return e.session;
							},
							title: "Output",
							get hash() {
								return t();
							},
							lang: "text"
						})
					}), F(Fe, {
						get when() {
							return e.call.status === "running";
						},
						get children() {
							return fs();
						}
					})];
				} }), null), t;
			}
		}), null), w((t) => {
			var r = `tool-call call-${e.call.status}`, a = n();
			return r !== t.e && Je(i, t.e = r), a !== t.t && (i.open = t.t = a), t;
		}, {
			e: void 0,
			t: void 0
		}), i;
	})();
}
function ws(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => qt(t()), r = () => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.calls) t.set(n.name, (t.get(n.name) ?? 0) + 1);
		return [...t].map(([e, t]) => t > 1 ? `${e} ×${t}` : e).join(", ");
	}, i = () => e.calls.filter((e) => e.status === "failed").length, a = () => e.calls.findLast((e) => e.status === "running"), o;
	return (() => {
		var s = _s(), c = s.firstChild, l = c.firstChild, u = l.firstChild;
		l.nextSibling, s.addEventListener("toggle", () => Jt(t(), o.open));
		var d = o;
		return typeof d == "function" ? U(d, s) : o = s, W(l, () => e.calls.length, u), W(l, () => e.calls.length === 1 ? "" : "s", null), W(c, r, null), W(c, F(L, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = hs(), t = e.firstChild.nextSibling;
				return t.nextSibling, W(e, i, t), e;
			}
		}), null), W(c, F(L, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = vs();
				return t.firstChild, W(t, () => xs(e()), null), t;
			})()
		}), null), W(s, F(L, {
			get when() {
				return n();
			},
			get children() {
				var t = gs();
				return W(t, F(I, {
					get each() {
						return e.calls;
					},
					children: (t) => F(Cs, {
						get session() {
							return e.session;
						},
						call: t
					})
				})), t;
			}
		}), null), w((e) => {
			var t = i() > 0, r = !!a(), o = n();
			return t !== e.e && s.classList.toggle("has-failed", e.e = t), r !== e.t && s.classList.toggle("has-running", e.t = r), o !== e.a && (s.open = e.a = o), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), s;
	})();
}
B(["click"]);
// src/web/conversation/TurnView.tsx
var Ts = /*#__PURE__*/ z("<button type=button class=prompt-more data-testid=prompt-more>"), Es = /*#__PURE__*/ z("<div class=user-prompt data-testid=user-prompt><div class=prompt-body>"), Ds = /*#__PURE__*/ z("<div class=prompt-text>"), Os = /*#__PURE__*/ z("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), ks = /*#__PURE__*/ z("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), As = /*#__PURE__*/ z("<div class=turn-items>"), js = /*#__PURE__*/ z("<div class=assistant-msg>"), Ms = /* @__PURE__ */ new Set();
function Ns(e) {
	let t = e.getBoundingClientRect().top, n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), i = document.createRange();
	for (let e = r.nextNode(); e; e = r.nextNode()) if (e.data.trim()) {
		i.selectNodeContents(e);
		for (let e of i.getClientRects()) e.height && !n.some((t) => Math.abs(t.top - e.top) < e.height / 2) && n.push({
			top: e.top,
			bottom: e.bottom
		});
	}
	return n.length <= 4 ? null : (n.sort((e, t) => e.top - t.top), Math.ceil(n[3].bottom - t));
}
function Ps(e) {
	let [t, n] = S(null), [r, i] = S(Ms.has(e.n)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(Ns(a));
		});
	}, l = () => {
		c(), e.onSettled();
	};
	A(() => {
		let e = 0, t = new ResizeObserver((t) => {
			let n = t[t.length - 1].contentRect.width;
			s && Math.abs(n - e) > 1 && c(), e = n;
		});
		t.observe(a), j(() => {
			t.disconnect(), cancelAnimationFrame(o);
		});
	});
	let u = () => {
		let t = !r();
		t ? Ms.add(e.n) : Ms.delete(e.n), i(t);
	};
	return (() => {
		var n = Es(), i = n.firstChild, o = a;
		return typeof o == "function" ? U(o, i) : a = i, W(i, F(L, {
			get when() {
				return e.turn;
			},
			get fallback() {
				return (() => {
					var t = Ds();
					return W(t, () => e.entry.prompt), t;
				})();
			},
			children: (e) => F(os, {
				class: "prompt-text",
				get text() {
					return e().prompt;
				},
				onSettled: l
			})
		})), W(n, F(L, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = Ts();
				return e.$$click = u, W(e, () => r() ? "Show less" : "Read more"), w(() => V(e, "aria-expanded", r())), e;
			}
		}), null), w((e) => {
			var a = !(t() === null || r()), o = t() !== null, s = t() === null ? void 0 : `${t()}px`;
			return a !== e.e && n.classList.toggle("collapsed", e.e = a), o !== e.t && n.classList.toggle("expandable", e.t = o), s !== e.a && Ze(i, "--prompt-cut", e.a = s), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function Fs(e) {
	let t = e.session.useTurn(() => e.entry.n), n = () => {
		let e = t();
		return e.state === "data" ? e.turn : void 0;
	}, r = 0, i = 1e400, a = !1, o = () => {
		a || (a = !0, e.onReady());
	}, s = () => {
		r >= i && o();
	}, c = () => {
		let e = !1;
		return () => {
			e || (e = !0, r++, s());
		};
	}, l = setTimeout(o, 4e3);
	return j(() => clearTimeout(l)), T(() => {
		let e = n();
		e && i === 1e400 && (i = 1 + e.items.filter((e) => e.kind === "text").length, s());
	}), [
		(() => {
			var t = Os(), n = t.firstChild, r = n.nextSibling;
			return H(t, "click", e.onBar, !0), W(n, () => e.entry.n), W(r, () => e.entry.prompt), t;
		})(),
		F(Ps, {
			get n() {
				return e.entry.n;
			},
			get entry() {
				return e.entry;
			},
			get turn() {
				return n();
			},
			get onSettled() {
				return c();
			}
		}),
		(() => {
			var t = As();
			return W(t, F(L, {
				get when() {
					return !n();
				},
				get children() {
					var e = ks();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), W(t, F(Ne, {
				get each() {
					return n()?.items ?? [];
				},
				children: (t) => F(Pe, { get children() {
					return [F(Fe, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var e = js();
							return W(e, F(os, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return c();
								}
							})), e;
						}
					}), F(Fe, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return F(ws, {
								get session() {
									return e.session.id;
								},
								get calls() {
									return t().calls;
								}
							});
						}
					})];
				} })
			}), null), t;
		})()
	];
}
B(["click"]);
// src/web/conversation/ConversationList.tsx
var Is = /*#__PURE__*/ z("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), Ls = /*#__PURE__*/ z("<button type=button class=new-pill data-testid=new-pill>"), Rs = /*#__PURE__*/ z("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), zs = /*#__PURE__*/ z("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), Bs = /*#__PURE__*/ z("<div class=status-msg>No messages yet."), Vs = /*#__PURE__*/ z("<main id=content data-testid=conversation>"), Hs = /*#__PURE__*/ z("<div class=status-msg>");
function Us(e) {
	let [t, n] = S(!1), [r, i] = S(!1), [a, o] = S(e.ctrl.heights.get(e.entry)), s, c, l = e.entry.n;
	A(() => {
		let r = {
			n: l,
			el: s,
			sentinel: c,
			entry: () => e.entry,
			mounted: t,
			mount: () => n(!0),
			unmount(e) {
				o(e), i(!1), n(!1);
			},
			height: a
		};
		j(e.ctrl.register(r));
	});
	let u = () => e.ctrl.heights.perItem(e.entry);
	return (() => {
		var n = Is(), o = n.firstChild, d = s;
		typeof d == "function" ? U(d, n) : s = n, V(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? U(f, o) : c = o, W(n, F(L, {
			get when() {
				return t();
			},
			get children() {
				return F(Fs, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => Sn(l, { align: "start" })
				});
			}
		}), null), w((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && V(n, "data-mounted", i.e = o), s !== i.t && V(n, "data-state", i.t = s), c !== i.a && V(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && Ze(n, "height", i.i = d), f !== i.n && Ze(n, "min-height", i.n = f), p !== i.s && Ze(n, "--ih", i.s = p), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), n;
	})();
}
function Ws() {
	let e = jn(), t = () => !K() && (ln() > 0 || e() === "phone");
	return (() => {
		var e = Ls();
		return e.$$click = () => Cn(), W(e, F(L, {
			get when() {
				return ln() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					R(() => ln()),
					" new"
				];
			}
		})), w((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && V(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function Gs() {
	return (() => {
		var e = Rs(), t = e.firstChild.nextSibling;
		return t.nextSibling, W(e, q, t), W(e, sn, null), w(() => e.classList.toggle("shown", sn() > 0)), e;
	})();
}
function Ks(e) {
	return F(L, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return zs();
		}
	});
}
function qs(e) {
	let t = Mr(e.session);
	return j(() => t.dispose()), A(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!K() && e.added > 0 && un((t) => t + e.added);
	}), T(k(K, () => t.scheduleHash(), { defer: !0 })), T(() => {
		document.documentElement.dataset.currentTurn = String(q());
	}), window.__list = { ctrl: t }, [
		F(I, {
			get each() {
				return e.turns;
			},
			children: (n) => F(Us, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		F(Ks, { get session() {
			return e.session;
		} }),
		F(L, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return Bs();
			}
		})
	];
}
function Js(e) {
	return [
		(() => {
			var t = Vs();
			return W(t, F(L, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Hs();
						return W(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => F(Ys, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		F(Ws, {}),
		F(Gs, {})
	];
}
function Ys(e) {
	return F(L, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return Bs();
		},
		get children() {
			return F(qs, {
				get session() {
					return e.session;
				},
				get turns() {
					return e.turns();
				}
			});
		}
	});
}
B(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Xs = /*#__PURE__*/ z("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Zs = /*#__PURE__*/ z("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Qs(e) {
	let t;
	return T(k([q, Vt], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), F(L, {
		get when() {
			return Vt();
		},
		get children() {
			var n = Xs(), r = n.firstChild, i = t;
			return typeof i == "function" ? U(i, r) : t = r, W(r, F(I, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Zs(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Sn(e.n, { align: "start" }), Pn() && Ht(!1);
					}, W(r, () => e.n), W(i, () => e.prompt), w((r) => {
						var i = e.n, a = q() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && V(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && V(n, "title", r.o = s), r;
					}, {
						e: void 0,
						t: void 0,
						a: void 0,
						o: void 0
					}), t;
				})()
			})), n;
		}
	});
}
B(["click"]);
// src/web/conversation/search/SearchBar.tsx
var $s = /*#__PURE__*/ z("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), ec = /*#__PURE__*/ z("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), tc = /*#__PURE__*/ z("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), nc = /*#__PURE__*/ z("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), rc = /*#__PURE__*/ z("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), ic = /*#__PURE__*/ z("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), ac = /*#__PURE__*/ z("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), oc = /*#__PURE__*/ z("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), sc = /*#__PURE__*/ z("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), cc = /*#__PURE__*/ z("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), lc = /*#__PURE__*/ z("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), uc = /*#__PURE__*/ z("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), dc = /*#__PURE__*/ z("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), fc = /*#__PURE__*/ z("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), pc = (e) => (() => {
	var t = $s();
	return W(t, e), t;
})(), mc = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => pc([ec(), tc()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => pc(nc())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => pc(rc())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => pc([
			ic(),
			ac(),
			oc()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => pc([
			sc(),
			cc(),
			lc()
		])
	}
], hc = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function gc() {
	let e, [t, n] = S(null);
	T(k(li, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), T(k(nn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: ri() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: hc,
		focus: ri() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), mi();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), di(ri() === "all" ? "turn" : "all");
				return;
			}
			let t = mc.find((t) => t.code === e.code);
			t && (e.preventDefault(), fi(t.kind));
		}
	}, o = () => {
		let e = si();
		return ti().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return F(L, {
		get when() {
			return nn();
		},
		get children() {
			var s = uc(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, W(l, F(wa, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), Ui(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => ni(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? U(y, u) : e = u, W(d, o), f.$$click = () => void Ui(-1), p.$$click = () => void Ui(1), H(m, "click", mi, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				di(e.currentTarget.checked ? "all" : "turn"), i();
			}), W(v, F(I, {
				each: mc,
				children: (e) => (() => {
					var t = dc(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						fi(e.kind), r(e);
					}), W(t, () => e.icon(), i), W(i, () => e.label), W(a, () => e.key, null), w(() => V(n, "data-testid", `search-kind-${e.kind}`)), w(() => n.checked = ai()[e.kind]), t;
				})()
			})), W(s, F(L, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = fc(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return W(r, () => e().title), W(n, () => e().text, null), w(() => V(i, "data-focus", e().focus)), t;
				})()
			}), null), w((e) => {
				var t = ri() === "all" ? "Search all turns…" : "Search this turn…", n = si().turns ? `${si().turns} turn${si().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && V(u, "placeholder", e.e = t), n !== e.t && V(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), w(() => u.value = ti()), w(() => _.checked = ri() === "all"), s;
		}
	});
}
B([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/draft.ts
var [_c, vc] = S(""), [yc, bc] = S(!1), [xc, Sc] = S(!1), [Cc, wc] = S(null), [Tc, Ec] = S(null), [Dc, Oc] = S(!1), [kc, Ac] = S([]), jc = (e) => {
	Ac((t) => t.filter((t) => t.id !== e));
}, Mc, Nc, Pc = 0, Fc = "", Ic = null, Lc, Rc = (e) => {
	Lc = e;
}, zc = (e, t = {}) => Nc.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), Bc = () => !Wc() && !!Mc?.state.prompt?.reachable, Vc = () => !!Mc?.state.prompt?.ops.steer, Hc;
function Uc(e, t) {
	Mc = e, Nc = t, Hc?.(), Hc = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
		D(() => {
			Ac((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped")
			}].slice(-5)), e.text && !_c().trim() && (vc(e.text), Sc(!1));
		});
	}), e.onDraft((e) => {
		Gc(!1), Cc() || Ic !== null || (yc() ? e.rev <= Pc || (e.text === _c() ? (Pc = e.rev, Fc = e.text, Sc(!1)) : Sc(!0)) : e.rev >= Pc && D(() => {
			Pc = e.rev, Fc = e.text, vc(e.text), Sc(!1);
		}));
	});
}
var [Wc, Gc] = S(!1);
function Kc(e) {
	return e === 404 && (Gc(!0), !0);
}
async function qc() {
	if (!Mc) return;
	let e;
	try {
		e = await zc("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		Kc(e.status);
		return;
	}
	let t = await e.json();
	Cc() || D(() => {
		_c() === Fc ? (Pc = t.rev, Fc = t.text, vc(t.text), Sc(!1)) : t.text === Fc ? Pc = t.rev : Sc(!0);
	});
}
async function Jc(e = !1) {
	if (!Mc || Dc() || Cc() && !e) return;
	let t = e ? Cc().mine : _c();
	if (e || t !== Fc && Ic !== t) {
		Ic = t;
		try {
			let n = await zc("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? Cc().rev : Pc,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				Pc = r.rev, Fc = t, vc(t), wc(null), Sc(!1), Ec(null);
			}) : n.status === 409 ? D(() => {
				vc(t), wc({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), Sc(!1);
			}) : Kc(n.status) || Ec(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			Ec("Could not save the draft: the viewer is not reachable.");
		} finally {
			Ic = null;
		}
	}
}
var Yc = () => Jc(!0);
function Xc() {
	let e = Cc();
	e && D(() => {
		Pc = e.rev, Fc = e.theirs, vc(e.theirs), wc(null), Sc(!1);
	});
}
var Zc = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
};
async function Qc(e) {
	if (!Mc || Dc() || e === "steer" && !Vc()) return;
	let t = _c();
	if (t.trim()) {
		Oc(!0), Ec(null);
		try {
			let n = await zc("submit", {
				method: "POST",
				body: JSON.stringify({
					text: t,
					mode: e
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				Pc = r.rev ?? Pc, Fc = r.text ?? "", vc(Fc), wc(null), Sc(!1);
			}) : Ec(`${Zc[r.error] ?? `Failed (${n.status})`}${r.message ? `: ${r.message}` : ""}`);
		} catch {
			Ec("Could not send: the viewer is not reachable.");
		} finally {
			Oc(!1);
		}
	}
}
function $c() {
	Lc?.focus();
}
function el() {
	let e = () => !!Lc && document.activeElement === Lc, t = () => {
		e() && (document.hidden ? Jc() : qc());
	}, n = () => {
		e() && Jc();
	}, r = () => {
		e() && qc();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function tl() {
	D(() => {
		vc(""), bc(!1), Sc(!1), wc(null), Ec(null), Oc(!1), Gc(!1), Ac([]);
	}), Hc?.(), Hc = void 0, Mc = void 0, Nc = void 0, Lc = void 0, Pc = 0, Fc = "", Ic = null;
}
// src/web/conversation/asks/state.ts
var [nl, rl] = S(!1), [il, al] = S(null), [ol, sl] = S(!1), [cl, ll] = S(null), [ul, dl] = S(null), [fl, pl] = S(/* @__PURE__ */ new Set()), [ml, hl] = S(), gl, _l = "desktop", vl = /* @__PURE__ */ new Map(), yl = 1500, Z = () => (ml()?.state.asks ?? []).filter((e) => !fl().has(e.id)), bl = () => {
	let e = Z();
	return e.find((e) => e.id === ul()) ?? e[0];
}, xl = () => ({
	i: Math.max(0, Z().findIndex((e) => e.id === bl()?.id)),
	n: Z().length
});
function Sl() {
	Z().length && (ll(null), rl(!0));
}
function Cl(e) {
	return Z().some((t) => t.id === e) ? (dl(e), Sl(), !0) : !1;
}
function wl() {
	rl(!1), al(null), ll(null);
}
function Tl(e) {
	let t = Z(), n = t[(t.findIndex((e) => e.id === bl()?.id) + e + t.length) % t.length];
	n && (dl(n.id), ll(null));
}
var El = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function Dl(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${El[e.by]}`;
}
function Ol(e, t, n = "desktop") {
	hl(e), _l = n, gl = t, T(() => {
		for (let t of e.state.asks) vl.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = nl() && bl()?.id === e.id ? vl.get(e.id) : void 0;
		vl.delete(e.id), t && e.by !== _l ? (al({
			ask: t,
			note: Dl(e)
		}), setTimeout(() => {
			il()?.ask.id === e.id && (al(null), Z().length || rl(!1));
		}, yl)) : Z().length || rl(!1);
	});
	return () => {
		r(), hl(void 0), gl = void 0, vl.clear(), rl(!1), al(null), pl(/* @__PURE__ */ new Set()), dl(null);
	};
}
var kl = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function Al(e, t) {
	if (gl && !ol()) {
		sl(!0), ll(null);
		try {
			let n = await gl.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: _l
				})
			});
			n.ok ? (pl(/* @__PURE__ */ new Set([...fl(), e.id])), Z().length === 0 ? wl() : ll(null)) : ll(kl[n.status] ?? `Failed (${n.status}).`);
		} catch {
			ll("Could not send: the viewer is not reachable.");
		} finally {
			sl(!1);
		}
	}
}
// src/web/conversation/steps.ts
var jl = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, Ml = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, Nl = 0, Pl = null;
function Fl() {
	Nl++, Pl = null;
}
var Il = (e, t) => [...e.querySelectorAll(jl[t])], Ll = (e) => !!e && e.dataset.ready === "true";
function Rl(e, t, n) {
	Pl = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (En(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== Nl || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function zl(e, t, n) {
	let r = ++Nl, i = Ir() + 6, a = Dn();
	if (!a) return;
	let o = Math.min(Math.max(1, q() || 1), a), s = (e) => Lr(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = Lr(o);
	if (c && c.dataset.mounted === "true" && !Ll(c) && await Rr(() => Ll(c), 3e3, () => r !== Nl), r === Nl) {
		if (Ll(c)) {
			let e = Il(c, t), a = n > 0 ? e.find((e) => e !== Pl && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== Pl && e.getBoundingClientRect().top < i - 2);
			if (a) return Rl(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = Ml(e[s - 1], t);
			if (a === 0) continue;
			Sn(s, { align: "start" });
			let o = await Rr(() => {
				let e = Lr(s);
				return Ll(e) && Il(e, t).length >= a ? e : null;
			}, 6e3, () => r !== Nl);
			if (r !== Nl) return;
			let c = o ?? Lr(s), l = c ? Il(c, t) : [];
			if (l.length) return Rl(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/web/conversation/keys.ts
var Bl = 1700, Vl = 2400, Hl = 84, Ul = 0, Wl = !1, Gl = 0, Kl = 0, ql = null, Jl = 0, Yl = 0, Xl = 0, Zl = [], Ql = () => document.documentElement.scrollHeight - window.innerHeight;
function $l(e) {
	let t = e + Jl, n = Math.round(t);
	Jl = t - n, n !== 0 && (En(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function eu(e) {
	Yl = 0;
	let t = Math.min(.05, Math.max(.001, (e - Xl) / 1e3));
	if (Xl = e, Ul) {
		Gl = Math.min(Bl, Gl + Vl * t);
		let e = Gl * t;
		Wl || (e = Math.min(e, Kl)), Kl = Math.max(0, Kl - e), $l(Ul * e), !Wl && Kl <= 0 && (Ul = 0, Gl = 0);
	}
	if (ql !== null) {
		let e = ql - window.scrollY;
		$l(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(ql - window.scrollY) < 1 && (ql = null);
	}
	(Ul || ql !== null) && (Yl = requestAnimationFrame(eu));
}
function tu() {
	Yl ||= (Xl = performance.now(), requestAnimationFrame(eu));
}
function nu() {
	Ul = 0, Wl = !1, Gl = 0, Kl = 0, ql = null, Jl = 0, Zl.length = 0, cancelAnimationFrame(Yl), Yl = 0;
}
function ru(e, t) {
	Zl.includes(e) || Zl.push(e), Ul === t && Wl || (Gl = 0, Jl = 0), Ul = t, Wl = !0, Kl = Hl, ql = null, tu();
}
function iu(e) {
	let t = Zl.indexOf(e);
	if (t < 0) return;
	Zl.splice(t, 1);
	let n = Zl.at(-1);
	n ? Ul = n === "j" ? 1 : -1 : Wl = !1;
}
function au(e) {
	Ul = 0, Wl = !1, ql = Math.min(Math.max(0, (ql ?? window.scrollY) + e), Math.max(0, Ql())), tu();
}
function ou() {
	let e = q();
	e && ((Lr(e)?.getBoundingClientRect().top ?? 0) < Pr() + 6 - 4 ? Sn(e, { align: "start" }) : e > 1 && Sn(e - 1, { align: "start" }));
}
function su() {
	let e = q();
	e && (e >= Dn() ? Cn() : Sn(e + 1, { align: "start" }));
}
var cu = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, lu = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function uu(e) {
	let t = (t) => {
		if (t.isComposing || Zt() || nl()) return;
		if (J()) {
			if (t.ctrlKey || t.metaKey || t.altKey || cu(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), yr()) : t.key === "F" && !t.repeat && (t.preventDefault(), tn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), pi();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || cu(t.target) || t.key === " " && lu(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || Fl(), i) {
			case "h":
			case "ArrowLeft":
				r(), nu(), ou();
				break;
			case "l":
			case "ArrowRight":
				r(), nu(), su();
				break;
			case "j":
				r(), ru("j", 1);
				break;
			case "k":
				r(), ru("k", -1);
				break;
			case "d":
				r(), au(window.innerHeight / 2);
				break;
			case "u":
				r(), au(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - Ir() - 24);
				au(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), nu(), Sn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), nu(), Cn());
				break;
			case "t":
				n && (r(), Ht(!Vt()));
				break;
			case "f":
				n && (r(), nu(), Tn());
				break;
			case "e":
				n && (r(), Xt());
				break;
			case "w":
				n && (r(), yr());
				break;
			case "F":
				n && (r(), tn());
				break;
			case "H":
				n && (r(), Cr());
				break;
			case "a":
				n && Z().length && (r(), Sl());
				break;
			case "i":
				n && (r(), $c());
				break;
			case "/":
				n && (r(), pi());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && zl(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && zl(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && zl(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && zl(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "Escape": nn() && (r(), mi());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && iu(e.key);
	}, r = () => {
		ql = null, Fl();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", nu), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", nu), () => {
		nu(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", nu), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", nu);
	};
}
// src/web/conversation/Composer.tsx
var du = /*#__PURE__*/ z("<div class=composer-queue data-testid=composer-queued>"), fu = /*#__PURE__*/ z("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), pu = /*#__PURE__*/ z("<div class=composer-queue data-testid=composer-unsent>"), mu = /*#__PURE__*/ z("<span class=queue-more data-testid=queued-more>+"), hu = /*#__PURE__*/ z("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), gu = /*#__PURE__*/ z("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), _u = /*#__PURE__*/ z("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), vu = /*#__PURE__*/ z("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), yu = /*#__PURE__*/ z("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), bu = /*#__PURE__*/ z("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), xu = /*#__PURE__*/ z("<div class=composer data-testid=composer><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-row><div class=composer-hint data-testid=composer-hint></div><button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), Su = /Mac|iPhone|iPad/.test(navigator.platform);
function Cu(e) {
	Uc(e.session, mt());
	let t = jn();
	return F(L, {
		get when() {
			return Bc();
		},
		get children() {
			return F(ku, {
				get phone() {
					return t() === "phone";
				},
				get session() {
					return e.session;
				}
			});
		}
	});
}
var wu = 400, Tu = 2;
function Eu(e) {
	let [t, n] = S(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	T(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, wu));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), j(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return T(() => e.onWaiting(i().length)), [F(L, {
		get when() {
			return i().length;
		},
		get children() {
			var e = du();
			return W(e, F(I, {
				get each() {
					return i().slice(0, Tu);
				},
				children: (e, t) => (() => {
					var n = hu(), r = n.firstChild;
					return r.firstChild, W(r, () => e.preview, null), W(n, F(L, {
						get when() {
							return R(() => t() === 1)() && i().length > Tu;
						},
						get children() {
							var e = mu();
							return e.firstChild, W(e, () => i().length - Tu, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), F(L, {
		get when() {
			return kc().length;
		},
		get children() {
			var e = pu();
			return W(e, F(I, {
				get each() {
					return kc().slice(-2);
				},
				children: (e) => (() => {
					var t = gu(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return W(n, () => e.reason, null), W(n, (() => {
						var t = R(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), r.$$click = () => jc(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), W(e, F(L, {
				get when() {
					return kc().length > Tu;
				},
				get children() {
					var e = fu(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, W(t, () => kc().length - Tu, n), e;
				}
			}), null), e;
		}
	})];
}
function Du() {
	return [
		F(L, {
			get when() {
				return Cc();
			},
			children: (e) => (() => {
				var t = yu(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return W(i, () => e().mine), W(a, () => e().theirs), o.$$click = () => void Yc(), H(s, "click", Xc, !0), t;
			})()
		}),
		F(L, {
			get when() {
				return R(() => !!xc())() && !Cc();
			},
			get children() {
				return _u();
			}
		}),
		F(L, {
			get when() {
				return Tc();
			},
			get children() {
				var e = vu();
				return W(e, Tc), e;
			}
		})
	];
}
function Ou(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function ku(e) {
	let [t, n] = S(0), r, i;
	A(() => {
		Rc(i), j(el()), j(() => Rc(void 0));
	});
	let a = () => {
		i.style.height = "auto";
		let t = e.phone ? (window.visualViewport?.height ?? window.innerHeight) * .4 : window.innerHeight / 3;
		i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	T(() => {
		e.phone && j(Ou(() => queueMicrotask(() => i && a())));
	}), T(() => {
		_c(), yc(), queueMicrotask(() => i && a());
	});
	let o = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), K() && Cn();
	});
	A(() => o.observe(r)), j(() => {
		o.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let s = (e) => {
		e.isComposing || (e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), Jc(), i.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), Qc("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), Vc() && Qc("steer")));
	}, c = async (t) => {
		await Qc(t), e.phone && !Tc() && !_c() && (i.blur(), Cn());
	}, l = Su ? "⌘" : "Ctrl";
	return (() => {
		var o = xu(), u = o.firstChild, d = u.nextSibling, f = d.firstChild, p = f.nextSibling, m = r;
		typeof m == "function" ? U(m, o) : r = o, W(o, F(Du, {}), u), W(o, F(Eu, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), u), u.$$keydown = s, u.addEventListener("blur", () => {
			bc(!1), Jc();
		}), u.addEventListener("focus", () => {
			bc(!0), qc();
		}), u.$$input = (e) => {
			vc(e.currentTarget.value), a();
		};
		var h = i;
		return typeof h == "function" ? U(h, u) : i = u, V(u, "spellcheck", !1), W(f, F(L, {
			get when() {
				return yc();
			},
			get children() {
				return [
					l,
					"+Enter send",
					R(() => Vc() ? " · Alt+Enter steer" : ""),
					" · Esc leave"
				];
			}
		})), W(d, F(L, {
			get when() {
				return Vc();
			},
			get children() {
				var e = bu();
				return e.$$click = () => void c("steer"), e.$$mousedown = (e) => e.preventDefault(), w(() => e.disabled = Dc() || !_c().trim()), e;
			}
		}), p), p.$$click = () => void c("submit"), p.$$mousedown = (e) => e.preventDefault(), W(p, () => t() ? "Queue" : "Send"), w((n) => {
			var r = !!yc(), i = !!Dc(), a = !!e.phone, s = e.phone ? "Write the next prompt" : "Write the next prompt (i)", c = t() ? `Claude is busy: this will wait for its turn (${l}+Enter)` : `Send (${l}+Enter)`, d = t() ? "Send: waits for Claude" : void 0, f = t() ? "" : void 0, m = Dc() || !_c().trim();
			return r !== n.e && o.classList.toggle("focused", n.e = r), i !== n.t && o.classList.toggle("sending", n.t = i), a !== n.a && o.classList.toggle("phone", n.a = a), s !== n.o && V(u, "placeholder", n.o = s), c !== n.i && V(p, "title", n.i = c), d !== n.n && V(p, "aria-label", n.n = d), f !== n.s && V(p, "data-waiting", n.s = f), m !== n.h && (p.disabled = n.h = m), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), w(() => u.value = _c()), o;
	})();
}
B([
	"mousedown",
	"click",
	"input",
	"keydown"
]);
// src/web/conversation/FilesPanel.tsx
var Au = /*#__PURE__*/ z("<div class=files-edge data-testid=files-edge>"), ju = /*#__PURE__*/ z("<ul>"), Mu = /*#__PURE__*/ z("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), Nu = /*#__PURE__*/ z("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), Pu = /*#__PURE__*/ z("<span class=fp-nomd>not Markdown"), Fu = /*#__PURE__*/ z("<li><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function Iu(e, t) {
	let n = mt(), r = e.useTurn(t), [i] = te(() => {
		let e = r();
		return e.state === "data" ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => Kn.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = qn((await ir(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function Lu(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = E(() => Gn(t(), q(), Hn())), i = Iu(e.session, q), a = () => t()?.files.length ?? 0;
	return T(() => {
		mn().classList.toggle("files-visible", Vn());
	}), F(L, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = Au();
				return H(e, "mouseleave", Bn), H(e, "mouseenter", zn), e;
			})(), (() => {
				var e = Mu(), t = e.firstChild.firstChild, a = t.nextSibling, o = a.nextSibling;
				return H(e, "mouseleave", Bn), H(e, "mouseenter", zn), W(t, (() => {
					var e = R(() => !!Hn());
					return () => e() ? "All edited files" : `Edited in turn ${q()}`;
				})()), a.$$click = () => Un(!Hn()), H(o, "click", tn, !0), W(e, F(L, {
					get when() {
						return r().length;
					},
					get fallback() {
						return Nu();
					},
					get children() {
						var e = ju();
						return W(e, F(I, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = Fu(), r = t.firstChild, a = r.firstChild, o = a.nextSibling;
								return r.$$click = () => Jn(e.path), W(a, () => Wn(n(), e.path)), W(o, F(L, {
									get when() {
										return !Hn();
									},
									get fallback() {
										return [
											R(() => e.edits),
											"x, turn",
											R(() => e.turns.length > 1 ? "s" : ""),
											" ",
											R(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), W(o, F(L, {
									get when() {
										return !e.isMarkdown;
									},
									get children() {
										return Pu();
									}
								}), null), w((t) => {
									var n = J() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && V(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), w((t) => {
					var n = !!Vn(), r = !!$t(), i = !Vn(), s = !!Hn(), c = !!$t();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && V(e, "aria-hidden", t.a = i), s !== t.o && a.classList.toggle("active", t.o = s), c !== t.i && o.classList.toggle("active", t.i = c), t;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0
				}), e;
			})()];
		}
	});
}
B(["click"]);
// src/web/conversation/FileView.tsx
var Ru = /*#__PURE__*/ z("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), zu = /*#__PURE__*/ z("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function Bu(e) {
	let t = mt(), n, r, [i, a] = S(null), [o, s] = S(null), c = 0, l = 0;
	async function u(e) {
		let n = ++l;
		try {
			let r = await t.fetch(`file?path=${encodeURIComponent(e)}`, { cache: "no-cache" });
			if (n !== l) return;
			if (r.status === 404) {
				a(null), s("This file is not Markdown, or is no longer available, so it is not shown here.");
				return;
			}
			if (!r.ok) {
				s(`Could not load the file (${r.status}).`);
				return;
			}
			let i = await r.text();
			if (n !== l) return;
			s(null), a(i);
		} catch {}
	}
	T(() => {
		let e = J();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), A(() => {
		j(e.session.onFile((e) => {
			let t = J();
			t && e.path === t && u(t);
		})), j(Xn());
	});
	let d = e.session.state.status;
	T(() => {
		let t = e.session.state.status, n = J();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), T(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Go(e, { demote: !1 }).then(async (e) => {
			t === c && (await Qo(r, e), t === c && (Ya(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), A(() => {
		let e = (e) => {
			if (!J() || Zt() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), Yn();
				return;
			}
			if (e.ctrlKey || e.metaKey || e.altKey || e.key === " " && t && /^(BUTTON|SUMMARY|A)$/.test(t.tagName)) return;
			let r = n.clientHeight - 56, i = (t) => {
				e.preventDefault(), n.scrollBy({
					top: t,
					behavior: "instant"
				});
			};
			switch (e.key) {
				case "j":
					i(84);
					break;
				case "k":
					i(-84);
					break;
				case "d":
					i(n.clientHeight / 2);
					break;
				case "u":
					i(-n.clientHeight / 2);
					break;
				case " ":
					i(e.shiftKey ? -r : r);
					break;
				case "g":
					e.preventDefault(), n.scrollTo({
						top: 0,
						behavior: "instant"
					});
					break;
				case "G": e.preventDefault(), n.scrollTo({
					top: n.scrollHeight,
					behavior: "instant"
				});
			}
		};
		addEventListener("keydown", e), j(() => removeEventListener("keydown", e));
	});
	let f = () => e.session.state.index?.meta?.workspace;
	return (() => {
		var e = Ru(), t = e.firstChild, i = t.firstChild, a = i.nextSibling, s = t.nextSibling, c = s.firstChild;
		e.addEventListener("wheel", (e) => e.stopPropagation());
		var l = n;
		typeof l == "function" ? U(l, e) : n = e, H(i, "click", Yn, !0), W(a, (() => {
			var e = R(() => !!J());
			return () => e() ? Wn(f(), J()) : "";
		})()), W(e, F(L, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = zu(), n = t.firstChild;
				return W(t, e, n), W(n, J), t;
			})()
		}), s);
		var u = r;
		return typeof u == "function" ? U(u, c) : r = c, w((t) => {
			var n = !!J(), r = !J(), i = J() ?? "";
			return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && (e.hidden = t.t = r), i !== t.a && V(a, "title", t.a = i), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
B(["click"]);
// src/web/conversation/asks/forms.tsx
var Vu = /*#__PURE__*/ z("<div class=ask-tool>"), Hu = /*#__PURE__*/ z("<pre class=ask-input>"), Uu = /*#__PURE__*/ z("<div class=ask-qtext>"), Wu = /*#__PURE__*/ z("<ul class=ask-opts-ro>"), Gu = /*#__PURE__*/ z("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), Ku = /*#__PURE__*/ z("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), qu = /*#__PURE__*/ z("<span class=ask-desc> "), Ju = /*#__PURE__*/ z("<li>"), Yu = /*#__PURE__*/ z("<li> <span class=ask-desc>"), Xu = /*#__PURE__*/ z("<div class=ask-err role=alert>"), Zu = /*#__PURE__*/ z("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), Qu = /*#__PURE__*/ z("<div class=ask-qhead>"), $u = /*#__PURE__*/ z("<span class=ask-desc> (pick any)"), ed = /*#__PURE__*/ z("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), td = /*#__PURE__*/ z("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), nd = /*#__PURE__*/ z("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), rd = /*#__PURE__*/ z("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), id = /*#__PURE__*/ z("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), ad = /*#__PURE__*/ z("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), od = /*#__PURE__*/ z("<span class=ask-req title=required> *"), sd = /*#__PURE__*/ z("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), cd = /*#__PURE__*/ z("<input type=checkbox data-nav data-testid=ask-field>"), ld = /*#__PURE__*/ z("<select data-nav data-testid=ask-field><option value>—"), ud = /*#__PURE__*/ z("<option>"), dd = /*#__PURE__*/ z("<input data-nav data-testid=ask-field>"), Q = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), fd = (e) => typeof e == "string" ? { label: e } : {
	label: $(Q(e).label),
	description: $(Q(e).description) || void 0
}, pd = (e) => {
	let t = Q(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(Q(e).question),
		header: $(Q(e).header) || void 0,
		multiSelect: !!Q(e).multiSelect,
		options: (Array.isArray(Q(e).options) ? Q(e).options : []).map(fd)
	}));
}, md = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(Q(e).id) || $(Q(e).label),
		label: $(Q(e).label) || $(Q(e).id),
		description: $(Q(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, hd = (e) => {
	let t = Q(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = Q(e);
		return {
			name: $(t.name),
			label: $(t.label) || void 0,
			description: $(t.description) || void 0,
			type: [
				"string",
				"number",
				"boolean",
				"enum"
			].includes($(t.type)) ? t.type : "string",
			required: !!t.required,
			options: Array.isArray(t.options) ? t.options : void 0,
			default: t.default
		};
	}).filter((e) => e.name);
};
function gd(e) {
	let t = Q(e.payload);
	if (e.kind === "question") {
		let t = pd(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var _d = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], vd = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function yd(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (vd(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var bd = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function xd(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function Sd(e) {
	return F(L, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return F(Cd, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return R(() => e.ask.kind === "question")() ? F(wd, e) : R(() => e.ask.kind === "plan")() ? F(Td, e) : R(() => e.ask.kind === "permission")() ? F(Ed, e) : F(Dd, e);
		}
	});
}
function Cd(e) {
	let t = Q(e.ask.payload);
	return (() => {
		var n = Gu(), r = n.firstChild;
		return W(n, F(L, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return F(I, {
					get each() {
						return pd(e.ask.payload);
					},
					children: (e) => (() => {
						var t = Ku(), n = t.firstChild, r = n.nextSibling;
						return W(n, () => e.question), W(r, F(I, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = Ju();
								return W(t, () => e.label, null), W(t, F(L, {
									get when() {
										return e.description;
									},
									get children() {
										var t = qu();
										return t.firstChild, W(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), W(n, F(L, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return F(os, {
					get text() {
						return $(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), W(n, F(L, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = Vu();
					return W(e, () => $(t.tool)), e;
				})(), (() => {
					var e = Hu();
					return W(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), W(n, F(L, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = Uu();
					return W(e, () => $(t.message)), e;
				})(), (() => {
					var t = Wu();
					return W(t, F(I, {
						get each() {
							return hd(e.ask.payload);
						},
						children: (e) => (() => {
							var t = Yu(), n = t.firstChild, r = n.nextSibling;
							return W(t, () => e.label ?? e.name, n), W(t, () => e.required ? " *" : "", n), W(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function wd(e) {
	let t, n = pd(e.ask.payload), [r, i] = S(n.map(() => [])), [a, o] = S(n.map(() => "")), [s, c] = S(n.map(() => !1)), [l, u] = S("");
	A(() => xd(t));
	let d = (e, t, n, r) => {
		let i = [...e()];
		i[n] = r, t(i);
	}, f = (e, t) => {
		u("");
		let a = r()[e];
		n[e].multiSelect ? d(r, i, e, a.includes(t) ? a.filter((e) => e !== t) : [...a, t]) : (d(r, i, e, [t]), d(s, c, e, !1));
	}, p = (e) => {
		u(""), n[e].multiSelect ? d(s, c, e, !s()[e]) : (d(s, c, e, !0), d(r, i, e, []));
	}, m = () => {
		let t = n.map((e, t) => {
			let n = s()[t] ? a()[t].trim() : "";
			return {
				question: e.question,
				labels: r()[t].slice().sort((e, t) => e - t).map((t) => e.options[t].label),
				...n ? { other: n } : {}
			};
		});
		if (t.some((e) => !e.labels.length && !e.other)) return u("Answer every question first.");
		e.onSubmit({ answers: t });
	}, h = (e) => {
		if (e.isComposing || yd(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (vd(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = bd(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = Zu(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !vd(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? U(g, i) : t = i, W(i, F(I, {
			each: n,
			children: (t, n) => (() => {
				var i = ed(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return W(i, F(L, {
					get when() {
						return t.header;
					},
					get children() {
						var e = Qu();
						return W(e, () => t.header), e;
					}
				}), c), W(c, () => t.question, null), W(c, F(L, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return $u();
					}
				}), null), W(i, F(I, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = td(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), W(s, () => a() + 1), W(c, () => t.multiSelect ? "☐" : "○"), W(l, () => i.label, null), W(l, F(L, {
							get when() {
								return i.description;
							},
							get children() {
								var e = qu();
								return e.firstChild, W(e, () => i.description, null), e;
							}
						}), null), w((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && V(o, "data-q", i.e = s), c !== i.t && V(o, "data-o", i.t = c), l !== i.a && V(o, "role", i.a = l), u !== i.o && V(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), W(u, () => t.options.length + 1), W(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, w((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && V(i, "data-q", r.e = a), o !== r.t && V(i, "role", r.t = o), c !== r.a && V(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && V(l, "data-q", r.i = d), f !== r.n && V(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0,
					s: void 0
				}), w(() => h.value = a()[n()]), i;
			})()
		}), c), W(i, F(L, {
			get when() {
				return l();
			},
			get children() {
				var e = Xu();
				return W(e, l), e;
			}
		}), c), u.$$click = m, w(() => u.disabled = e.busy), i;
	})();
}
function Td(e) {
	let t, n = Q(e.ask.payload), r = md(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = S("");
	A(() => xd(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || yd(e, t) || vd(e.target)) return;
		let n = bd(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = nd(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? U(_, l) : t = l, W(u, F(os, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), W(d, F(I, {
			each: r,
			children: (t, n) => (() => {
				var r = rd(), i = r.firstChild;
				return r.$$click = () => o(t), W(i, () => n() + 1), W(r, () => t.label, null), w((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, W(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), W(h, () => r.length + 1, g), w((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), w(() => m.value = i()), l;
	})();
}
function Ed(e) {
	let t, n = Q(e.ask.payload), r = md(n.choices, ut);
	A(() => xd(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || yd(e, t)) return;
		let n = bd(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = id(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? U(f, o) : t = o, W(s, () => $(n.tool)), W(c, () => $(n.summary) || $(n.input)), W(l, F(I, {
			each: r,
			children: (t, n) => (() => {
				var r = rd(), a = r.firstChild;
				return r.$$click = () => i(t), W(a, () => n() + 1), W(r, () => t.label, null), w((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), W(u, () => r.length, d), o;
	})();
}
function Dd(e) {
	let t, n = hd(e.ask.payload), [r, i] = S(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = S("");
	A(() => xd(t));
	let s = (e, t) => {
		o(""), i({
			...r(),
			[e]: t
		});
	}, c = () => {
		let t = {};
		for (let e of n) {
			let n = r()[e.name];
			if (e.type === "boolean") t[e.name] = n;
			else if (n === "") {
				if (e.required) return o(`${e.label ?? e.name} is required.`);
			} else if (e.type === "number") {
				let r = Number(n);
				if (!Number.isFinite(r)) return o(`${e.label ?? e.name} must be a number.`);
				t[e.name] = r;
			} else t[e.name] = n;
		}
		e.onSubmit({
			action: "accept",
			values: t
		});
	}, l = (e) => {
		e.isComposing || yd(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = ad(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? U(m, i) : t = i, W(o, () => $(Q(e.ask.payload).message)), W(i, F(I, {
			each: n,
			children: (t) => (() => {
				var n = sd(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, W(i, () => t.label ?? t.name, a), W(i, F(L, {
					get when() {
						return t.required;
					},
					get children() {
						return od();
					}
				}), a), W(a, () => t.description, null), W(n, (() => {
					var n = R(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = cd();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && V(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.checked = r()[t.name]), n;
					})() : R(() => t.type === "enum")() ? (() => {
						var n = ld();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), W(n, F(I, {
							get each() {
								return (t.options ?? []).map(fd);
							},
							children: (e) => (() => {
								var t = ud();
								return W(t, () => e.label), w(() => t.value = e.label), t;
							})()
						}), null), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && V(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = dd();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), w((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && V(n, "type", r.e = i), a !== r.t && V(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), w(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), W(i, F(L, {
			get when() {
				return a();
			},
			get children() {
				var e = Xu();
				return W(e, a), e;
			}
		}), u), d.$$click = c, f.$$click = () => e.onSubmit({ action: "decline" }), p.$$click = () => e.onSubmit({ action: "cancel" }), w((t) => {
			var n = e.busy, r = e.busy, i = e.busy;
			return n !== t.e && (d.disabled = t.e = n), r !== t.t && (f.disabled = t.t = r), i !== t.a && (p.disabled = t.a = i), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), i;
	})();
}
B([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var Od = /*#__PURE__*/ z("<span class=ask-count data-testid=ask-count> asks"), kd = /*#__PURE__*/ z("<span class=ask-count>answer on the computer"), Ad = /*#__PURE__*/ z("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), jd = /*#__PURE__*/ z("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), Md = /*#__PURE__*/ z("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), Nd = /*#__PURE__*/ z("<div class=ask-err role=alert data-testid=ask-error>"), Pd = /*#__PURE__*/ z("<div class=ask-ended role=status data-testid=ask-ended>");
function Fd(e) {
	let t = jn();
	return A(() => j(Ol(e.session, mt(), t() === "phone" ? "phone" : "desktop"))), [F(L, {
		get when() {
			return Z().length;
		},
		get children() {
			return F(Id, {});
		}
	}), F(L, {
		get when() {
			return R(() => !!nl())() && (bl() || il());
		},
		get children() {
			return F(Ld, {});
		}
	})];
}
function Id() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), K() && Cn();
	});
	A(() => t.observe(e)), j(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => Z()[0];
	return (() => {
		var t = Ad(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		H(t, "click", Sl, !0);
		var c = e;
		return typeof c == "function" ? U(c, t) : e = t, W(r, () => _d(n()), i), W(a, () => gd(n())), W(t, F(L, {
			get when() {
				return Z().length > 1;
			},
			get children() {
				var e = Od();
				return W(e, () => Z().length, e.firstChild), e;
			}
		}), o), W(t, F(L, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return kd();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), Sl();
		}, W(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function Ld() {
	let e = jn(), t, n = () => il()?.ask ?? bl(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), wl());
	};
	return A(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), j(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = Md(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && wl();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? U(l, a) : t = a, W(s, () => _d(n())), W(o, F(L, {
			get when() {
				return R(() => xl().n > 1)() && !il();
			},
			get children() {
				var e = jd(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => Tl(-1), W(n, () => xl().i + 1, r), W(n, () => xl().n, null), i.$$click = () => Tl(1), e;
			}
		}), c), H(c, "click", wl, !0), W(a, F(L, {
			get when() {
				return il();
			},
			get fallback() {
				return [F(L, {
					get when() {
						return bl();
					},
					keyed: !0,
					children: (e) => F(Sd, {
						ask: e,
						get busy() {
							return ol();
						},
						onSubmit: (t) => void Al(e, t)
					})
				}), F(L, {
					get when() {
						return cl();
					},
					get children() {
						var e = Nd();
						return W(e, cl), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = Pd();
				return W(t, () => e().note), t;
			})()
		}), null), w(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
B([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/phone/PhoneHeader.tsx
var Rd = /*#__PURE__*/ z("<button type=button class=\"btn btn-text ph-action\">"), zd = /*#__PURE__*/ z("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), Bd = /*#__PURE__*/ z("<span class=updated data-testid=conn>offline, reconnecting…"), Vd = /*#__PURE__*/ z("<div class=ph-meta data-testid=meta>"), Hd = /*#__PURE__*/ z("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), Ud = /*#__PURE__*/ z("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function Wd(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = S(!1);
	T(() => {
		gn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => On().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = Rd();
		return H(t, "click", e.onClick, !0), W(t, () => e.label), w((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && V(t, "title", n.e = r), i !== n.t && V(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var e = Ud(), l = e.firstChild, u = l.firstChild, d = u.firstChild, f = d.nextSibling, p = f.nextSibling, m = p.nextSibling;
		return W(u, F(I, {
			get each() {
				return o("start");
			},
			children: s
		}), d), d.$$click = () => Ht(!Vt()), W(d, F(ba, {})), W(f, r), H(p, "click", hi, !0), W(p, F(wa, {})), W(u, F(L, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = zd(), n = e.firstChild;
				return H(e, "click", tn, !0), W(e, F(Ca, {}), n), W(n, () => t().files.length), w(() => e.classList.toggle("active", !!$t())), e;
			}
		}), m), W(u, F(I, {
			get each() {
				return o("end");
			},
			children: s
		}), m), m.$$click = () => a(!i()), W(l, F(L, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = Vd();
				return W(e, F(L, {
					get when() {
						return n()?.branch;
					},
					children: (e) => F(Ba, {
						cls: "meta-branch",
						get icon() {
							return F(ka, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return R(() => !!n().repoUrl)() ? Va(n().repoUrl, e()) : void 0;
						}
					})
				}), null), W(e, F(L, {
					get when() {
						return R(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => F(Ba, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return F(Aa, {});
						},
						get text() {
							return `#${e().number}`;
						},
						get title() {
							return `PR #${e().number}: ${e().title}`;
						},
						get href() {
							return e().url;
						}
					})
				}), null), W(e, F(L, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return Bd();
					}
				}), null), e;
			}
		}), null), W(l, F(L, {
			get when() {
				return i();
			},
			get children() {
				var e = Hd(), t = e.firstChild, n = t.nextSibling, r = n.firstChild;
				return t.$$click = () => {
					Xt(), a(!1);
				}, W(t, () => Ut() ? "Collapse tool calls" : "Expand tool calls"), n.$$click = () => {
					mr(), a(!1);
				}, W(n, F(L, {
					get when() {
						return cr() === "dark";
					},
					get fallback() {
						return F(Ea, {});
					},
					get children() {
						return F(Ta, {});
					}
				}), r), W(r, () => cr() === "dark" ? "Light theme" : "Dark theme"), w(() => t.classList.toggle("active", !!Ut())), e;
			}
		}), null), w((e) => {
			var t = !!Vt(), n = !!nn(), r = !!i(), a = i();
			return t !== e.e && d.classList.toggle("active", e.e = t), n !== e.t && p.classList.toggle("active", e.t = n), r !== e.a && m.classList.toggle("active", e.a = r), a !== e.o && V(m, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), e;
	})();
}
B(["click"]);
// src/web/conversation/phone/swipe.ts
var Gd = 60, Kd = 700;
function qd(e, t = null) {
	for (let n = e; n && n !== t && n !== document.body; n = n.parentElement) {
		if (n.matches(".mermaid-block, .code-wrap, pre, table, input, textarea, select")) return !0;
		if (n.scrollWidth > n.clientWidth + 1) {
			let e = getComputedStyle(n).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function Jd() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		n && r && r.contains(n) && !qd(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || Zt() || J() || nl() || Vt()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x, a = r.clientY - n.y;
		t.timeStamp - n.t > Kd || Math.abs(i) < Gd || Math.abs(i) < 1.6 * Math.abs(a) || (i > 0 ? ou() : su());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/App.tsx
var Yd = /*#__PURE__*/ z("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function Xd(e) {
	let t = jn(), n = () => t() === "phone";
	return T(() => {
		mn().classList.toggle("turns-open", Vt());
	}), T(() => {
		mn().classList.toggle("files-pinned", $t());
	}), T(() => {
		mn().classList.toggle("file-open", !!J()), J() && mi();
	}), j(() => mn().classList.remove("turns-open", "files-pinned", "file-open")), Yi(e.session, mt()), A(() => j(n() ? Jd() : uu(e.session))), T(() => {
		n() && J() && (en(!1), Ht(!1));
	}), [
		F(L, {
			get when() {
				return n();
			},
			get fallback() {
				return F(Ha, { get session() {
					return e.session;
				} });
			},
			get children() {
				return F(Wd, { get session() {
					return e.session;
				} });
			}
		}),
		F(Qs, { get session() {
			return e.session;
		} }),
		F(L, {
			get when() {
				return R(() => !!n())() && (Vt() || $t());
			},
			get children() {
				var e = Yd();
				return e.$$click = () => {
					Ht(!1), en(!1);
				}, e;
			}
		}),
		F(gc, {}),
		F(Lu, { get session() {
			return e.session;
		} }),
		F(Bu, { get session() {
			return e.session;
		} }),
		F(Js, { get session() {
			return e.session;
		} }),
		F(Cu, { get session() {
			return e.session;
		} }),
		F(Fd, { get session() {
			return e.session;
		} })
	];
}
B(["click"]);
// src/web/conversation/data/sse.ts
function Zd(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !dt.includes(e)) return;
			let i = e, o = Number(r), c;
			try {
				c = JSON.parse(n);
			} catch {
				return;
			}
			if (i === "version") {
				let e = c.assets;
				if (s === void 0) s = e;
				else if (s !== e) return void (t.reload ?? (() => location.reload()))();
			}
			try {
				t.handlers[i]?.(c);
			} finally {
				Number.isFinite(o) && r !== void 0 && r !== "" && (a = o);
			}
		}, (e) => {
			d && (e === "live" ? (o = 0, t.onStatus?.("live")) : e === "offline" && (f(), i || (t.onStatus?.("offline"), r = setTimeout(u, Math.min(l, c * 2 ** o++)))));
		});
	};
	return u(), {
		lastSeq: () => a,
		close() {
			i = !0, clearTimeout(r), n?.();
		}
	};
}
// src/web/conversation/data/session.ts
var Qd = { state: "unloaded" }, $d = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function ef(e, t = {}) {
	let n = t.transport ?? ht(e), r = t.maxConcurrent ?? 6, [i, a] = Nt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: []
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = [], m, h = !1, g = /* @__PURE__ */ new Map(), _ = [], v = 0, y = () => {
		for (; v < r && _.length;) v++, _.shift()();
	}, b = (e) => {
		let t = i.index?.turns[e - 1];
		return t && t.n === e && t.sealed ? t.rev : void 0;
	};
	function x(e, t) {
		let r = (g.get(e) ?? 0) + 1;
		g.set(e, r), _.push(async () => {
			try {
				let o = await n.fetch(`t/${e}${t === void 0 ? "" : `?rev=${t}`}`);
				if (!o.ok) throw Error(`turn ${e}: ${o.status}`);
				let s = await o.json();
				if (h || g.get(e) !== r) return;
				let c = i.turns[e];
				if (c?.state === "data" && c.rev > s.rev) return;
				a("turns", e, {
					state: "data",
					rev: s.rev,
					turn: s,
					stale: !1
				});
			} catch {
				setTimeout(() => {
					h || g.get(e) !== r || (i.turns[e]?.state === "data" ? S(e, !1) : a("turns", e, Qd));
				}, 2e3);
			} finally {
				v--, y();
			}
		}), y();
	}
	let S = (e, t) => a("turns", e, Bt((e) => {
		e.state === "data" && (e.stale = t);
	}));
	function C(e) {
		a("turns", e, {
			state: "loading",
			rev: b(e) ?? 0
		}), x(e, b(e));
	}
	function w(e) {
		let t = i.turns[e];
		t && t.state !== "unloaded" && (t.state === "data" && S(e, !0), x(e, b(e)));
	}
	let E = (e) => {
		e.ops && a("prompt", {
			reachable: Object.values(e.ops).some(Boolean),
			ops: e.ops
		});
		for (let t of c) t(e);
	}, ee = (e) => {
		f.has(e.id) || e.state === "closed" || i.asks.findIndex((t) => t.id === e.id) < 0 && a("asks", i.asks.length, e);
	}, te = (e) => {
		let t = !f.has(e.id);
		if (f.add(e.id), t) for (let t of l) t(e);
		a("asks", i.asks.filter((t) => t.id !== e.id));
	}, O = (e) => {
		if (a("queued", Lt(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, k = (e) => {
		let { prompt: t, asks: n, queued: r, ...o } = e;
		if (r && a("queued", Lt(r, { key: "id" })), n) for (let e of n) ee(e);
		t && a("prompt", t);
		let s = i.index?.turns.length;
		D(() => {
			a("index", Lt(o, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = o.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (g.set(t, (g.get(t) ?? 0) + 1), a("turns", t, Qd)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && w(t);
			}
		});
		let c = o.turns.at(-1);
		if (c && !c.sealed && (i.turns[c.n]?.state ?? "unloaded") === "unloaded" && C(c.n), s !== void 0 && o.turns.length > s) for (let e of p) e({
			n: o.turns.length,
			live: !1,
			added: o.turns.length - s
		});
	}, A = ({ n: e }) => {
		w(e);
		for (let t of p) t({
			n: e,
			live: !1,
			added: 0
		});
	}, j = (e) => {
		let t = i.turns[e.n], n = $d(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - $d(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? w(e.n) : D(() => {
				a("turns", e.n, Bt((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && x(e.n, void 0);
		for (let t of p) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, M;
	async function ne(e = 0) {
		if (!h) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (h || (k(r), h)) return;
			m = Zd(n, {
				since: r.seq,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => a("status", e),
				handlers: {
					index: k,
					turn: A,
					live: j,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: E,
					prompt: (e) => a("prompt", e),
					ask: ee,
					"ask-done": te,
					queue: O
				}
			});
		} catch (t) {
			if (h) return;
			a("status", t.message === "missing" ? "missing" : "offline"), M = setTimeout(() => void ne(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return ne(), {
		id: e,
		state: i,
		ensureLoaded(e) {
			(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && C(e);
		},
		useTurn(e) {
			let t = typeof e == "function" ? e : () => e;
			return T(() => {
				let e = t();
				(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && C(e);
			}), () => i.turns[t()] ?? Qd;
		},
		onStyle: (e) => void o.push(e),
		onFile(e) {
			return s.add(e), () => void s.delete(e);
		},
		onDraft: (e) => void c.push(e),
		onAskDone(e) {
			return l.add(e), () => void l.delete(e);
		},
		onQueueEnded(e) {
			return u.add(e), () => void u.delete(e);
		},
		onActivity: (e) => void p.push(e),
		close() {
			h = !0, clearTimeout(M), m?.close();
		}
	};
}
function tf(e, t) {
	return b((n) => {
		let r = ef(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function nf(e) {
	let t = "", n = !0, r = [], i = "", a, o = (t) => {
		if (t === "") {
			r.length && e(i || "message", r.join("\n"), a), r = [], i = "";
			return;
		}
		if (t[0] === ":") return;
		let n = t.indexOf(":"), o = n < 0 ? t : t.slice(0, n), s = n < 0 ? "" : t.slice(n + 1);
		s[0] === " " && (s = s.slice(1)), o === "data" ? r.push(s) : o === "event" ? i = s : o === "id" && !s.includes("\0") && (a = s);
	};
	return { push(e) {
		for (t += e, n && t.length && (n = !1, t[0] === "﻿" && (t = t.slice(1)));;) {
			let e = /\r\n|\r|\n/.exec(t);
			if (!e || e[0] === "\r" && e.index + 1 === t.length) return;
			o(t.slice(0, e.index)), t = t.slice(e.index + e[0].length);
		}
	} };
}
function rf(e) {
	return (t, n, r) => {
		let i = new AbortController(), a = !1, o = () => {
			a || (a = !0, i.abort(), r("offline"));
		};
		return (async () => {
			try {
				let s = await e(t, {
					headers: { accept: "text/event-stream" },
					cache: "no-store",
					signal: i.signal
				});
				if (a) return;
				if (!s.ok || !s.body) return o();
				r("live");
				let c = new TextDecoder(), l = nf((e, t, r) => {
					if (!a) try {
						n(e, t, r);
					} catch (e) {
						console.error(e);
					}
				}), u = s.body.getReader();
				for (;;) {
					let { value: e, done: t } = await u.read();
					if (a) return;
					if (t) break;
					l.push(c.decode(e, { stream: !0 }));
				}
				o();
			} catch {
				o();
			}
		})(), () => {
			a || (a = !0, i.abort());
		};
	};
}
// src/web/embed/index.tsx
var af = /*#__PURE__*/ z("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), of = lt.major, sf;
function cf() {
	return af();
}
var lf = (e) => !e || e.major === of;
function uf(e) {
	let [t, n] = S("pending");
	T(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (lf(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: of
		});
	});
	let r = e.options.on ?? {};
	return T(k([q, sn], ([e, t]) => r.turn?.(e, t))), T(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: gd(e)
		}));
		r.ask?.(t);
	}), T(k(() => Wc() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), T(k(() => e.session.state.status, (e) => r.status?.(e))), F(Pe, { get children() {
		return [F(Fe, {
			get when() {
				return t() === "update";
			},
			get children() {
				return F(cf, {});
			}
		}), F(Fe, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return F(pt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return F(Fn, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return F(Xd, { get session() {
									return e.session;
								} });
							}
						});
					}
				});
			}
		})];
	} });
}
function df(e, t) {
	if (sf) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), _n(!0), vn(e), sr(e), yn(), kn(t.actions ?? []), br(), t.theme ? Tr(t.theme) : pr();
	let r = tf(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Ge(() => F(uf, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, sf = void 0, i(), r.close(), zo(), Wo(), xn(void 0), tl(), yn(), kn([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--header-h",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "mmd-locked"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		vn(void 0), _n(!1), sr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return sf = o, Object.assign(o, {
		unmount: o,
		openAsk: Cl
	});
}
export { dt as SSE_NAMES, of as SUPPORTED_PROTOCOL_MAJOR, rf as fetchEvents, df as mountConversation };
