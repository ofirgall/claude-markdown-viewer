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
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = Symbol("solid-track"), s = { equals: i }, c = null, l = ye, u = 1, d = 2, f = {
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
		return M(s, !0);
	} finally {
		g = n, m = r;
	}
}
function x(e) {
	return () => O(() => we(e));
}
function S(e, t) {
	t = t ? Object.assign({}, s, t) : s;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [fe.bind(n), (e) => (typeof e == "function" && (e = h && h.running && h.sources.has(n) ? e(n.tValue) : e(n.value)), pe(n, e))];
}
function C(e, t, n) {
	me(ge(e, t, !0, u));
}
function w(e, t, n) {
	me(ge(e, t, !1, u));
}
function T(e, t, n) {
	l = be;
	let r = ge(e, t, !1, u), i = ue && ce(ue);
	i && (r.suspense = i), n && n.render || (r.user = !0), v ? v.push(r) : me(r);
}
function E(e, t, n) {
	n = n ? Object.assign({}, s, n) : s;
	let r = ge(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, me(r), fe.bind(r);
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
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = p, h && e && u ? (h.promises.delete(e), u = !1, M(() => {
			h.running = !0, ne(t, n);
		}, !1)) : ne(t, n)), t;
	}
	function ne(e, t) {
		M(() => {
			t === void 0 && b(() => e), k(t === void 0 ? f ? "ready" : "unresolved" : "errored"), w(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function re() {
		let e = ue && ce(ue), t = y(), n = x();
		if (n !== void 0 && !s) throw n;
		return g && !g.user && e && C(() => {
			T(), s && (e.resolved && h && u ? h.promises.add(s) : v.has(e) || (e.increment(), v.add(e)));
		}), t;
	}
	function ae(e = !0) {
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
		if (n !== void 0) A(s, void 0, Ee(n), t);
		else return ee(r) ? (s = r, "v" in r ? (r.s === 1 ? A(s, r.v, void 0, t) : A(s, void 0, Ee(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), M(() => {
			k(f ? "refreshing" : "pending"), te();
		}, !1), r.then((e) => A(r, e, void 0, t), (e) => A(r, void 0, Ee(e), t)))) : (A(s, r, void 0, t), r);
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
	let oe = m;
	return _ ? C(() => (oe = m, ae(!1))) : ae(!1), [re, {
		refetch: (e) => ie(oe, () => ae(e)),
		mutate: b
	}];
}
function D(e) {
	return M(e, !1);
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
function ne() {
	return g;
}
function re() {
	return m;
}
function ie(e, t) {
	let n = m, r = g;
	m = e, g = null;
	try {
		return M(t, !0);
	} catch (e) {
		Oe(e);
	} finally {
		m = n, g = r;
	}
}
var [ae, oe] = /*@__PURE__*/ S(!1);
function se(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: Ae(n),
		defaultValue: e
	};
}
function ce(e) {
	let t;
	return m && m.context && (t = m.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function le(e) {
	let t = E(e), n = E(() => ke(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var ue;
function de(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function fe() {
	let e = h && h.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === u) me(this);
		else {
			let e = _;
			_ = null, M(() => xe(this), !1), _ = e;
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
			if (e) this.observerSlots && this.observerSlots.length === e.length || de(this), e.push(g), this.observerSlots.push(g.sources.length - 1);
			else {
				let e = [g], t = [g.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && h.sources.has(this) ? this.tValue : this.value;
}
function pe(e, t, n) {
	let r = h && h.running && h.sources.has(e) ? e.tValue : e.value;
	if (!e.comparator || !e.comparator(r, t)) {
		if (h) {
			let r = h.running;
			(r || !n && h.sources.has(e)) && (h.sources.add(e), e.tValue = t), r || (e.value = t);
		} else e.value = t;
		e.observers && e.observers.length && M(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = h && h.running;
				r && h.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? _.push(n) : v.push(n), n.observers && Se(n)), r ? n.tState = u : n.state = u);
			}
			if (_.length > 1e6) throw _ = [], Error();
		}, !1);
	}
	return t;
}
function me(e) {
	if (!e.fn) return;
	we(e, !0);
	let t = y;
	he(e, h && h.running && h.sources.has(e) ? e.tValue : e.value, t), h && !h.running && h.sources.has(e) && queueMicrotask(() => {
		M(() => {
			h && (h.running = !0), g = m = e, he(e, e.tValue, t), g = m = null;
		}, !1);
	});
}
function he(e, t, n) {
	let r, i = m, a = g;
	g = m = e;
	try {
		r = e.fn(t);
	} catch (t) {
		return e.pure && (h && h.running ? (e.tState = u, e.tOwned && e.tOwned.forEach((e) => we(e)), e.tOwned = void 0) : (e.state = u, e.owned && e.owned.forEach((e) => we(e)), e.owned = null)), e.updatedAt = n + 1, Oe(t);
	} finally {
		g = a, m = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? pe(e, r, !0) : h && h.running && e.pure ? (h.sources.has(e) || (e.value = r), h.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
}
function ge(e, t, n, r = u, i) {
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
function _e(e) {
	let t = h && h.running;
	if ((t ? e.tState : e.state) === 0) return;
	if ((t ? e.tState : e.state) === d) return xe(e);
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
		if ((t ? e.tState : e.state) === u) me(e);
		else if ((t ? e.tState : e.state) === d) {
			let t = _;
			_ = null, M(() => xe(e, n[0]), !1), _ = t;
		}
	}
}
function M(e, t) {
	if (_) return e();
	let n = !1;
	t || (_ = []), v ? n = !0 : v = [], y++;
	try {
		let t = e();
		return ve(n), t;
	} catch (e) {
		n || (v = null), _ = null, Oe(e);
	}
}
function ve(e) {
	if (_ &&= (ye(_), null), e) return;
	let t;
	if (h) {
		if (!h.promises.size && !h.queue.size) {
			let e = h.sources, n = h.disposed;
			v.push.apply(v, h.effects), t = h.resolve;
			for (let e of v) "tState" in e && (e.state = e.tState), delete e.tState;
			h = null, M(() => {
				for (let e of n) we(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) we(t.owned[e]);
					t.tOwned && (t.owned = t.tOwned), delete t.tValue, delete t.tOwned, t.tState = 0;
				}
				oe(!1);
			}, !1);
		} else if (h.running) {
			h.running = !1, h.effects.push.apply(h.effects, v), v = null, oe(!0);
			return;
		}
	}
	let n = v;
	v = null, n.length && M(() => l(n), !1), t && t();
}
function ye(e) {
	for (let t = 0; t < e.length; t++) _e(e[t]);
}
function be(e) {
	let n, i = 0;
	for (n = 0; n < e.length; n++) {
		let t = e[n];
		t.user ? e[i++] = t : _e(t);
	}
	if (t.context) {
		if (t.count) {
			t.effects ||= [], t.effects.push(...e.slice(0, i));
			return;
		}
		r();
	}
	for (t.effects && (t.done || !t.count) && (e = [...t.effects, ...e], i += t.effects.length, delete t.effects), n = 0; n < i; n++) _e(e[n]);
}
function xe(e, t) {
	let n = h && h.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === u ? i !== t && (!i.updatedAt || i.updatedAt < y) && _e(i) : e === d && xe(i, t);
		}
	}
}
function Se(e) {
	let t = h && h.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = d : r.state = d, r.pure ? _.push(r) : v.push(r), r.observers && Se(r));
	}
}
function Ce(e) {
	h && h.sources.has(e) && (h.sources.delete(e), delete e.tValue);
}
function we(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || de(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !h || Ce(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) we(e.tOwned[n]);
		delete e.tOwned;
	}
	if (h && h.running && e.pure) Te(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) we(e.owned[n]);
		e.owned = null;
	}
	if (t || Ce(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	h && h.running ? e.tState = 0 : e.state = 0;
}
function Te(e, t) {
	if (t || (e.tState = 0, h.disposed.add(e), Ce(e)), e.owned) for (let t = 0; t < e.owned.length; t++) Te(e.owned[t]);
}
function Ee(e) {
	return e instanceof Error ? e : Error(typeof e == "string" ? e : "Unknown error", { cause: e });
}
function De(e, t, n) {
	try {
		for (let n of t) n(e);
	} catch (e) {
		Oe(e, n && n.owner || null);
	}
}
function Oe(e, t = m) {
	let n = c && t && t.context && t.context[c], r = Ee(e);
	if (!n) throw r;
	v ? v.push({
		fn() {
			De(r, n, t);
		},
		state: u
	}) : De(r, n, t);
}
function ke(e) {
	if (typeof e == "function" && !e.length) return ke(e());
	if (Array.isArray(e)) {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = ke(e[n]);
			if (Array.isArray(r)) {
				if (r.length < 32768) t.push.apply(t, r);
				else for (let e = 0; e < r.length; e++) t.push(r[e]);
			} else t.push(r);
		}
		return t;
	}
	return e;
}
function Ae(e, t) {
	return function(t) {
		let n;
		return w(() => n = O(() => (m.context = {
			...m.context,
			[e]: t.value
		}, le(() => t.children))), void 0), n;
	};
}
var je = Symbol("fallback");
function Me(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function Ne(e, t, n = {}) {
	let r = [], i = [], a = [], s = 0, c = t.length > 1 ? [] : null;
	return j(() => Me(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[o], O(() => {
			let e, t, o, m, h, g, _, v, y;
			if (u === 0) s !== 0 && (Me(a), a = [], r = [], i = [], s = 0, c &&= []), n.fallback && (r = [je], i[0] = b((e) => (a[0] = e, n.fallback())), s = 1);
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
function Pe(e, t, n = {}) {
	let r = [], i = [], a = [], s = [], c = 0, l;
	return j(() => Me(a)), () => {
		let u = e() || [], d = u.length;
		return u[o], O(() => {
			if (d === 0) return c !== 0 && (Me(a), a = [], r = [], i = [], c = 0, s = []), n.fallback && (r = [je], i[0] = b((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === je && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? s[l](() => u[l]) : l >= r.length && (i[l] = b(f));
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
function N(e, t) {
	return O(() => e(t || {}));
}
var Fe = (e) => `Stale read from <${e}>.`;
function P(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return E(Ne(() => e.each, e.children, t || void 0));
}
function Ie(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return E(Pe(() => e.each, e.children, t || void 0));
}
function F(e) {
	let t = e.keyed, n = E(() => e.when, void 0, void 0), r = t ? n : E(n, void 0, { equals: (e, t) => !e == !t });
	return E(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? O(() => a(t ? i : () => {
				if (!O(r)) throw Fe("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function Le(e) {
	let t = le(() => e.children), n = E(() => {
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
			if (O(n)()?.[0] !== r) throw Fe("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function I(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var Re = /*#__PURE__*/ new Set([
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
]), ze = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), Be = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), Ve = /*#__PURE__*/ Object.assign(Object.create(null), {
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
function He(e, t) {
	let n = Ve[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var Ue = /*#__PURE__*/ new Set([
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
]), We = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, L = (e) => E(() => e());
function Ge(e, t, n) {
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
var Ke = "_$DX_DELEGATE";
function qe(e, t, n, r = {}) {
	let i;
	return b((r) => {
		i = r, t === document ? e() : U(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function R(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => O(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function z(e, t = window.document) {
	let n = t[Ke] || (t[Ke] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, ot));
	}
}
function B(e, t, n) {
	nt(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Je(e, t, n, r) {
	nt(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function Ye(e, t, n) {
	nt(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function Xe(e, t) {
	nt(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function V(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function Ze(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (it(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (it(e, i, !0), n[i] = o);
	}
	return n;
}
function Qe(e, t, n) {
	if (!t) return n ? B(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function $e(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function et(e, t = {}, n, r) {
	let i = {};
	return r || w(() => i.children = st(e, t.children, i.children)), w(() => typeof t.ref == "function" && H(t.ref, e)), w(() => tt(e, t, n, !0, i, !0)), i;
}
function H(e, t, n) {
	return O(() => e(t, n));
}
function U(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return st(e, t, r, n);
	w((r) => st(e, t(), r, n), r);
}
function tt(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = at(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || st(e, t.children) : i[o] = at(e, o, t[o], i[o], n, a, t);
}
function nt(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function rt(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function it(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function at(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return Qe(e, n, r);
	if (t === "classList") return Ze(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = Ue.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (V(e, i, n, a), a && z([i]));
	} else if (t.slice(0, 5) === "attr:") B(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") Ye(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = ze.has(t)) || !i && ((u = He(t, e.tagName)) || (c = Re.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (nt(e)) return n;
		t === "class" || t === "className" ? Xe(e, n) : s && !c && !l ? e[rt(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && We[t.split(":")[0]];
		r ? Je(e, r, t, n) : B(e, Be[t] || t, n);
	}
	return n;
}
function ot(e) {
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
function st(e, t, n, r, i) {
	let a = nt(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = ut(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = ut(e, n, r);
	} else if (o === "function") return w(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = st(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (ct(o, t, n, i)) return w(() => n = st(e, o, n, r, !0)), () => n;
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
			if (n = ut(e, n, r), s) return n;
		} else c ? n.length === 0 ? lt(e, o, r) : Ge(e, n, o) : (n && ut(e), lt(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = ut(e, n, r, t);
			ut(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function ct(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = ct(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = ct(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function lt(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function ut(e, t, n, r) {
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
var dt = "http://www.w3.org/2000/svg";
function ft(e, t = !1, n = void 0) {
	return t ? document.createElementNS(dt, e) : document.createElement(e, { is: n });
}
function pt(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = re(), o, s = !!t.context;
	return T(() => {
		s && (re().user = s = !1), o ||= ie(a, () => E(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = S(!1);
			b((n) => U(t, () => e() ? n() : o(), null)), j(() => n(!0));
		} else {
			let i = ft(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), U(a, o), t.appendChild(i), e.ref && e.ref(i), j(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
// src/shared/ask-protocol.ts
var mt = {
	major: 1,
	minor: 2
}, ht = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], gt = [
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
	"queue",
	"controls"
], _t = se(), vt = _t.Provider;
function yt() {
	let e = ce(_t);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
var bt = () => new DOMException("The upload was aborted.", "AbortError");
function xt(e) {
	let t = new Headers();
	for (let n of e.trim().split(/[\r\n]+/)) {
		let e = n.indexOf(":");
		if (e > 0) try {
			t.append(n.slice(0, e).trim(), n.slice(e + 1).trim());
		} catch {}
	}
	return t;
}
function St(e, t, n, r = {}, i = {}) {
	return new Promise((a, o) => {
		if (r.signal?.aborted) return o(bt());
		let s = new e(), c = () => s.abort(), l = () => r.signal?.removeEventListener("abort", c);
		s.open("POST", t), s.withCredentials = !1;
		for (let [e, t] of Object.entries(i)) s.setRequestHeader(e, t);
		n.type && s.setRequestHeader("content-type", n.type), s.responseType = "text", s.upload.onprogress = (e) => r.onProgress?.(e.loaded, e.lengthComputable ? e.total : n.size), s.onload = () => {
			l();
			let e = s.status >= 200 && s.status <= 599 ? s.status : 500;
			a(new Response(e === 204 || e === 205 || e === 304 ? null : s.responseText, {
				status: e,
				statusText: s.statusText,
				headers: xt(s.getAllResponseHeaders())
			}));
		}, s.onerror = () => {
			l(), o(/* @__PURE__ */ TypeError("The upload failed: the viewer is not reachable."));
		}, s.ontimeout = s.onerror, s.onabort = () => {
			l(), o(bt());
		}, r.signal?.addEventListener("abort", c, { once: !0 }), s.send(n);
	});
}
function Ct(e, t = {}) {
	let n = `/api/s/${encodeURIComponent(e)}/`, r = (e) => n + e.replace(/^\/+/, "");
	return {
		fetch(e, n = {}) {
			let i = t.fetch ?? ((...e) => fetch(...e)), a = new Headers(n.headers);
			return a.has("x-mdp") || a.set("x-mdp", "1"), i(r(e), {
				...n,
				credentials: "same-origin",
				headers: a
			});
		},
		events(e, n, i) {
			let a = new (t.EventSource ?? EventSource)(r(e)), o = !1, s = () => {
				o = !0, a.close();
			};
			a.onopen = () => {
				o || i("live");
			};
			for (let e of gt) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		},
		upload(e, n, i) {
			return St(t.XMLHttpRequest ?? XMLHttpRequest, r(e), n, i, { "x-mdp": "1" });
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var wt = Symbol("store-raw"), Tt = Symbol("store-node"), Et = Symbol("store-has"), Dt = Symbol("store-self");
function Ot(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, It) }), !Array.isArray(e))) {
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
function kt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function At(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[wt]) return n;
	if (!kt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = At(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = At(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function jt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function Mt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = S(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Nt(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Tt || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Pt(e) {
	ne() && Mt(jt(e, Tt), Dt)();
}
function Ft(e) {
	return Pt(e), Reflect.ownKeys(e);
}
var It = {
	get(e, t, n) {
		if (t === wt) return e;
		if (t === a) return n;
		if (t === o) return Pt(e), n;
		let r = jt(e, Tt), i = r[t], s = i ? i() : e[t];
		if (t === Tt || t === Et || t === "__proto__") return s;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			ne() && (typeof s != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (s = Mt(r, t, s)());
		}
		return kt(s) ? Ot(s) : s;
	},
	has(e, t) {
		return t === wt || t === a || t === o || t === Tt || t === Et || t === "__proto__" || (ne() && Mt(jt(e, Et), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Ft,
	getOwnPropertyDescriptor: Nt
};
function Lt(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[Et] && e[Et][t] && i !== void 0 && e[Et][t].$()) : (e[t] = n, e[Et] && e[Et][t] && i === void 0 && e[Et][t].$());
	let o = jt(e, Tt), s;
	if ((s = Mt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = Mt(o, "length", a)) && s.$(e.length);
	}
	(s = o[Dt]) && s.$();
}
function Rt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		zt(i) || Lt(e, i, t[i]);
	}
}
function zt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Bt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = At(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && Lt(e, n, r);
		}
		Lt(e, "length", r);
	} else Rt(e, t);
}
function Vt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && zt(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Vt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Vt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Vt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Vt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = At(a), r === void 0 || kt(i) && kt(a) && !Array.isArray(a) ? Rt(i, a) : Lt(e, r, a));
}
function Ht(...[e, t]) {
	let n = At(e || {}), r = Array.isArray(n), i = Ot(n);
	function a(...e) {
		D(() => {
			r && e.length === 1 ? Bt(n, e[0]) : Vt(n, e);
		});
	}
	return [i, a];
}
var Ut = Symbol("store-root");
function Wt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Gt(e, t, n, r, i) {
	if (Wt(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Ut && (!kt(e) || !kt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		Lt(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) Gt(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) Lt(a, n, e[n]);
				for (; n < e.length; n++) Lt(a, n, f[n]), Gt(e[n], a, n, r, i);
				a.length !== e.length && Lt(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (Lt(a, n, f[n]), Gt(e[n], a, n, r, i)) : Lt(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) Gt(e[t], a, t, r, i);
		a.length !== e.length && Lt(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) Wt(s[t]) || Gt(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && Lt(a, c[t], void 0);
}
function Kt(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = At(e);
	return (e) => {
		if (!kt(e) || !kt(i)) return i;
		let t = Gt(i, { [Ut]: e }, Ut, n, r);
		return t === void 0 ? e : t;
	};
}
var qt = /* @__PURE__ */ new WeakMap(), Jt = {
	get(e, t) {
		if (t === wt) return e;
		let n = e[t];
		if (t === a || t === o || t === Tt || t === Et || t === "__proto__") return n;
		let r;
		return kt(n) ? qt.get(n) || (qt.set(n, r = new Proxy(n, Jt)), r) : n;
	},
	set(e, t, n) {
		return Lt(e, t, At(n)), !0;
	},
	deleteProperty(e, t) {
		return Lt(e, t, void 0, !0), !0;
	}
};
function Yt(e) {
	return (t) => {
		if (kt(t)) {
			let n;
			(n = qt.get(t)) || qt.set(t, n = new Proxy(t, Jt)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [Xt, Zt] = S(!1), [Qt, $t] = S(!1), [en, tn] = Ht({}), nn = (e) => en[e] ?? Qt();
function rn(e, t) {
	nn(e) !== t && tn(e, t);
}
function an(e) {
	D(() => {
		$t(e), tn(Kt({}));
	});
}
var on = () => an(!Qt()), [sn, cn] = S(!1), [ln, un] = S(!1), dn = () => {
	un(!ln());
}, [fn, pn] = S(!1), [W, mn] = S(!0), [G, hn] = S(0), [gn, _n] = S(0), [vn, yn] = S(0), [K, bn] = S(null), xn = { backAt: -1e9 }, Sn, q = () => Sn ?? document.body, Cn = !1, wn = () => Cn, Tn = (e) => {
	Cn = e;
}, En = (e) => {
	Sn = e;
};
function Dn() {
	D(() => {
		Zt(!1), $t(!1), cn(!1), un(!1), pn(!1), mn(!0), hn(0), _n(0), yn(0), bn(null), tn(Kt({}));
	});
}
// src/web/conversation/nav.ts
var On, kn = (e) => {
	On = e;
};
function An(e, t) {
	On && On.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, On.count())), t);
}
var jn = (e) => On?.scrollToEnd(e);
function Mn(e) {
	e ? jn() : On ? On.stopFollow() : mn(!1);
}
var Nn = () => Mn(!W()), Pn = () => On?.userScroll(), Fn = () => On?.count() ?? 0, [In, Ln] = S([]), Rn = se(() => "desktop"), zn = () => ce(Rn), [Bn, Vn] = S("desktop"), Hn = () => Bn() === "phone";
function Un(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return T(() => {
		let e = t();
		Vn(e), q().classList.toggle("layout-phone", e === "phone");
	}), j(() => {
		Vn("desktop"), q().classList.remove("layout-phone");
	}), N(Rn.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [Wn, Gn] = S(!1), Kn, qn = () => {
	clearTimeout(Kn), Gn(!0);
}, Jn = () => {
	clearTimeout(Kn), Kn = setTimeout(() => Gn(!1), 250);
}, Yn = () => ln() || !Hn() && Wn(), [Xn, Zn] = S(!1);
function Qn(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function $n(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var er = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function tr(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function nr(e) {
	wn() || (K() === null ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href)), bn(e);
}
function rr() {
	K() !== null && (!wn() && history.state?.mdpFile ? history.back() : (xn.backAt = performance.now(), bn(null)));
}
function ir() {
	if (wn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (xn.backAt = performance.now()), bn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var ar = 200, or = 4, sr = /* @__PURE__ */ new Map(), cr = /* @__PURE__ */ new Map(), lr = [], ur = 0;
function dr() {
	for (; ur < or && lr.length;) ur++, lr.shift()();
}
function fr(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = sr.get(i);
	if (a) return Promise.resolve(a);
	let o = cr.get(i);
	return o || (o = new Promise((t, a) => {
		lr.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				sr.set(i, e), sr.size > ar && sr.delete(sr.keys().next().value), t(e);
			}, a).finally(() => {
				ur--, cr.delete(i), dr();
			});
		}), dr();
	}), cr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var pr = {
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
}, mr = document.documentElement, hr = (e) => {
	mr = e ?? document.documentElement;
}, [gr, _r] = S(mr.dataset.theme || "dark"), vr = "cp-theme:default";
function yr() {
	let e = getComputedStyle(mr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function br(e) {
	mr.dataset.theme = e, _r(e);
}
function xr() {
	let e = yr();
	vr = `cp-theme:${e.name}`;
	let t = pr.get(vr);
	br(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function Sr() {
	let e = gr() === "dark" ? "light" : "dark";
	pr.set(vr, e), br(e);
}
var Cr = [
	50,
	70,
	95
], [wr, Tr] = S(70);
function Er(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	mr.style.setProperty("--w", String(t / 100)), Tr(t), pr.set("cp-width", String(t));
}
var Dr = () => Er(Cr.find((e) => e > wr()) ?? Cr[0]), Or = () => Er(Number(pr.get("cp-width")) || 70), [kr, Ar] = S(pr.get("cp-header") === "pinned");
function jr() {
	let e = !kr();
	pr.set("cp-header", e ? "pinned" : "collapsed"), Ar(e);
}
var Mr = pr, Nr = (e) => br(e), Pr = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, Fr = (e) => Math.round(e / 60) * 60;
function Ir(e, t, n = Lr()) {
	let r = `mdp:h:${e}`, i = Fr(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return Pr.base + n * Pr.promptLine + e.items * Pr.perItem + e.counts.code * Pr.perCode + e.counts.diagrams * Pr.perDiagram;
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
			let t = Fr(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function Lr() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
var Rr = 44, zr = (e, t, n) => Math.min(n, Math.max(t, e));
function Br(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = Ir(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		W() && mn(!1);
	}, C = () => {
		D(() => {
			mn(!0), yn(0);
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
		u.set(e.n, e.height()), e.mount(), M.observe(e.el);
	}
	function E(e, t) {
		M.unobserve(e.el), o.set(e.entry(), t), u.set(e.n, t), e.unmount(t);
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
		e !== G() && j(e);
	}, j = (e) => {
		hn(e), P();
	}, ne, re;
	function ie() {
		ne?.disconnect(), re?.disconnect();
		let e = (e) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - e))}px 0px` });
		ne = new IntersectionObserver((e) => {
			for (let t of e) l.get(t.target)?.el.classList.toggle("stuck", t.isIntersecting);
		}, e(a + -1)), re = new IntersectionObserver((e) => {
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
		}, e(a + Rr));
		for (let e of s.values()) ne.observe(e.sentinel), re.observe(e.sentinel);
	}
	let ae, oe = () => {
		clearTimeout(ae), ae = setTimeout(ie, 150);
	};
	window.addEventListener("resize", oe), ie();
	let se = document.createElement("div");
	se.className = "end-sentinel", se.setAttribute("aria-hidden", "true");
	let ce = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && se.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !W() && C();
	}), le = null, ue = null;
	function de() {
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
		t ??= n, pe && (t = pe.el);
		let r = window.scrollY;
		le = t ? {
			el: t,
			top: t.getBoundingClientRect().top,
			y: r
		} : null;
		let i = t?.closest("section.turn");
		ue = i ? {
			el: i,
			top: i.getBoundingClientRect().top,
			y: r
		} : null;
	}
	function fe() {
		let e = le?.el.isConnected ? le : ue;
		if (!e) return;
		let t = e.el.getBoundingClientRect().top - (e.top - (window.scrollY - e.y));
		Math.abs(t) < .5 || (x(!1), window.scrollBy({
			top: t,
			behavior: "auto"
		}), f = window.scrollY);
	}
	let pe = null, me, he = [], ge = !1, _e = () => {
		ge || (ge = !0, requestAnimationFrame(() => {
			ge = !1, W() || de();
		}));
	}, M = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		W() || fe(), t && g && Ne(g.n, g.align, !1), W() || de();
		for (let e of he) e();
	}), ve = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < be - .5 && (xe = b()), be = r, W() && w();
	}), ye = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, ie());
	}), be = n().scrollHeight, xe = -1e9, Se = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		_e();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && W() && !Te && b() >= Ce && (r < be - .5 || b() - xe < 500 || i);
		if (be = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), pe = null, t < 0) {
				if (a) return;
				if (W() && b() < we && b() >= Ce) {
					w();
					return;
				}
				S(), m = !1;
			} else !W() && (Te || b() < Ce) && (m = !0, h && C());
		}
	}, Ce = 0, we = 0, Te = !1, Ee = () => {
		p = 0, Ce = b() + 800;
	}, De = Ee, Oe = (e) => {
		K() || (Ee(), pe = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
	}, ke = (e) => {
		if (K() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (Ee(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (S(), m = !1, g = null));
	};
	window.addEventListener("wheel", Oe, { passive: !0 }), window.addEventListener("keydown", ke, { passive: !0 }), window.addEventListener("touchmove", De, { passive: !0 });
	let Ae = (e) => {
		e.target === t && (Ee(), Te = !0);
	}, je = () => {
		Te = !1;
	};
	window.addEventListener("pointerdown", Ae, { passive: !0 }), window.addEventListener("pointerup", je, { passive: !0 }), window.addEventListener("pointercancel", je, { passive: !0 });
	let Me = () => {
		p = Math.min(p, b() + 60);
	};
	window.addEventListener("scroll", Se, { passive: !0 }), window.addEventListener("scrollend", Me, { passive: !0 });
	function Ne(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(de)), _e();
	}
	function Pe(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(me), pe = s.get(e) ?? null, me = setTimeout(() => {
			pe = null;
		}, 2e3), Ne(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !W() && se.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let N = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), _n(s.size), ee.observe(e.el), te.observe(e.el), ne.observe(e.sentinel), re.observe(e.sentinel), G() || A(), () => {
				if (ee.unobserve(e.el), te.unobserve(e.el), ne.unobserve(e.sentinel), re.unobserve(e.sentinel), M.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), O.delete(e.n) && e.n === k) {
					k = 0;
					for (let e of O) e > k && (k = e);
				}
				_n(s.size), A();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(se), ce.observe(se), ve.observe(e));
			let t = i();
			t && ye.observe(t);
			let n = wn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? Pe(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, P();
			}));
		},
		scrollToTurn: (e, t = {}) => Pe(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, Ce = 0, we = b() + 600, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: P,
		count: () => s.size,
		userScroll: Ee,
		stopFollow() {
			S(), m = !1, g = null, Ce = 0;
		},
		onLayout: (e) => void he.push(e),
		started: () => y,
		mountedTurns: () => [...s.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			d = !0;
			for (let e of [
				ee,
				te,
				ne,
				re,
				ce,
				M,
				ve,
				ye
			]) e.disconnect();
			window.removeEventListener("scroll", Se), window.removeEventListener("scrollend", Me), window.removeEventListener("wheel", Oe), window.removeEventListener("keydown", ke), window.removeEventListener("touchmove", De), window.removeEventListener("pointerdown", Ae), window.removeEventListener("pointerup", je), window.removeEventListener("pointercancel", je), window.removeEventListener("hashchange", Ie), window.removeEventListener("resize", oe), kn(void 0);
		}
	}, Fe;
	function P() {
		wn() || !v || Fe || (Fe = setTimeout(() => {
			if (Fe = void 0, d || K()) return;
			let e = W() || !G() ? "" : `#turn-${G()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Ie = () => {
		if (performance.now() - xn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== G() && Pe(zr(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return wn() || window.addEventListener("hashchange", Ie), kn(N), N;
}
// src/web/conversation/viewport.ts
var Vr = 8, Hr = () => document.querySelector("header")?.getBoundingClientRect().height || 49, Ur = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), Wr = () => Hr() + Vr + Ur(), Gr = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function Kr(e, t = 5e3, n = () => !1) {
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
var qr = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function Jr(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return Kr(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var Yr = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", Xr = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel";
function Zr(e) {
	return e.closest("details.tool-group") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var Qr = 10;
async function $r(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(Xr) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > Qr) {
			if (await qr(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && Zr(e.parentElement);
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
		i.sort((e, t) => ti(e).compareBoundaryPoints(Range.START_TO_START, ti(t)));
	}
	return i;
}
var ei = /* @__PURE__ */ new WeakMap();
function ti(e) {
	if (e.range) return e.range;
	let t = ei.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), ei.set(e, t)), t;
}
var ni = (e) => (e.block ?? e.range).getBoundingClientRect(), ri = [];
function ii() {
	for (let e of ri) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	ri.length = 0;
}
function ai() {
	Yr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), ii();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function oi(e, t) {
	Yr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), Yr()) {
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
		ri.push(i);
	}
}
// src/web/conversation/search/state.ts
var si = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function ci() {
	let e = Object.fromEntries(si.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(Mr.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [li, ui] = S(""), [di, fi] = S(Mr.get("cp-search-all") === "1" ? "all" : "turn"), [pi, mi] = S(ci()), [hi, gi] = S({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [_i, vi] = S(0);
function yi(e) {
	Mr.set("cp-search-all", e === "all" ? "1" : "0"), fi(e);
}
function bi(e) {
	let t = {
		...pi(),
		[e]: !pi()[e]
	};
	Mr.set("cp-search-in", JSON.stringify(t)), mi(t);
}
function xi() {
	K() || (pn(!0), vi((e) => e + 1));
}
function Si() {
	pn(!1);
}
var Ci = () => fn() ? Si() : xi(), wi, Ti, Ei = 0, J = 0, Di = 0, Oi = [], ki = 0, Y = null, Ai = /* @__PURE__ */ new Map(), ji = Promise.resolve(), Mi, Ni, Pi = () => li().toLowerCase(), Fi = () => new Set(si.filter((e) => pi()[e])), Ii = () => fn() && !!li().trim() && Fi().size > 0, Li = () => Oi.map((e) => e.turn);
function Ri(e = !1, t = !1) {
	if (!Ii()) {
		gi({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => di() === "turn" ? Ai.get(e.turn)?.length ?? 0 : Y?.turn === e.turn && Ai.has(e.turn) ? Ai.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Oi) Y && e.turn < Y.turn && (i += n(e)), r += n(e);
	gi({
		cur: Y ? i + Y.i + 1 : 0,
		total: r,
		turns: Oi.length,
		busy: e,
		error: t
	});
}
var zi = () => Y ? Ai.get(Y.turn)?.[Y.i] : void 0, Bi = Promise.resolve();
function Vi() {
	let e = ++Di;
	return Bi = Hi(e), Bi.then(() => e === Di ? void 0 : Bi);
}
async function Hi(e) {
	if (!Ii()) return;
	let t = Pi(), n = Fi();
	Yr() || ii();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => di() === "all" || Number(e.dataset.n) === ki);
	for (let a of i) {
		let i = await $r(a, t, n, () => e !== Di);
		if (e !== Di) return;
		r.set(Number(a.dataset.n), i);
	}
	Ai = r;
	let a = Y ? Ai.get(Y.turn)?.length : void 0;
	Y && a !== void 0 && Y.i >= a && (Y.i = Math.max(0, a - 1)), oi([...Ai.values()].flat(), zi()), Ni?.takeRecords(), Ri();
}
var Ui, Wi = () => {
	clearTimeout(Ui), Ui = setTimeout(() => void Vi(), 150);
};
async function Gi(e, t, n) {
	if (!pi().tools || !wi) return;
	wi.ensureLoaded(e);
	let r = await Kr(() => {
		let t = wi.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== J);
	if (!r || n !== J) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await fr(Ti, wi.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== J) return;
		let o = e.calls.filter((e, t) => r[t]);
		if (o.length) {
			rn(`g:${e.calls[0].id}`, !0);
			for (let e of o) rn(`c:${e.id}`, !0);
			a = !0;
		}
	}
	a && await Kr(() => {
		let t = Gr(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== J);
}
async function Ki(e, t) {
	let n = Gr(e);
	return n && n.dataset.mounted === "true" || An(e, { align: "start" }), n = await Kr(() => {
		let t = Gr(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== J), !n || t !== J || (await Gi(e, Pi(), t), t !== J) || (await Jr(n, () => t !== J), t !== J) ? [] : (await Vi(), Ai.get(e) ?? []);
}
function qi(e, t) {
	let n = (e) => {
		let t = zi();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = ni(t), a = Wr(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - Hr() - 6)), Math.abs(s) < 2 ? !1 : (Pn(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === J && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function Ji(e, t = !1) {
	Yr() ? oi([...Ai.values()].flat(), zi()) : await Vi(), e === J && (Ri(), qi(e, t));
}
async function Yi(e, t, n, r = Li().length) {
	let i = await Ki(e, n);
	if (n === J) {
		if (i.length) Y = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await Ji(n, !0);
		else {
			let i = Li(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return Yi(a, t, n, r - 1);
			Y = null, Ri();
		}
	}
}
function Xi() {
	let e = Li();
	return e.find((e) => e >= G()) ?? e[0];
}
async function Zi(e) {
	if (!Ii()) return;
	if (ea) {
		clearTimeout($i), ea = !1, ji = Qi(!0), await ji;
		return;
	}
	if (await ji, ea) return;
	let t = ++J, n = Li();
	if (!n.length) return;
	if (!Y) {
		let n = Xi();
		n !== void 0 && await Yi(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Ai.get(Y.turn) ?? [], i = Y.i + e;
	if (i >= 0 && i < r.length) {
		Y = {
			turn: Y.turn,
			i
		}, await Ji(t);
		return;
	}
	let a = n.indexOf(Y.turn);
	await Yi(a < 0 ? Xi() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function Qi(e) {
	let t = ++Ei;
	if (++J, ++Di, Mi?.abort(), Y = null, Ai = /* @__PURE__ */ new Map(), Oi = [], !Ii()) ai(), Ri();
	else {
		if (ki = G(), Ri(!0), di() === "turn") Oi = [{
			turn: ki,
			count: 0,
			kinds: {}
		}];
		else {
			Mi = new AbortController();
			let e = si.filter((e) => pi()[e]).join(",");
			try {
				let n = await Ti.fetch(`search?q=${encodeURIComponent(li().slice(0, 200))}&in=${e}`, { signal: Mi.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Ei) return;
				Oi = r.hits;
			} catch (e) {
				t === Ei && e.name !== "AbortError" && (ai(), Ri(!1, !0));
				return;
			}
		}
		if (t === Ei) {
			if (await Vi(), e) {
				let e = di() === "turn" ? ki : Xi(), t = ++J;
				e !== void 0 && Oi.length ? await Yi(e, "first", t) : Ri();
			}
			Ri();
		}
	}
}
var $i, ea = !1;
function ta(e, t = 180) {
	clearTimeout($i), ea = e, $i = setTimeout(() => {
		ea = !1, ji = Qi(e);
	}, t);
}
function na() {
	clearTimeout($i), Ei++, J++, Di++, Mi?.abort(), Y = null, Ai = /* @__PURE__ */ new Map(), Oi = [], ai(), ui(""), Ri();
}
function ra(e, t) {
	wi = e, Ti = t, T(k([
		li,
		di,
		pi
	], () => {
		fn() && ta(!0);
	}, { defer: !0 })), T(k(G, () => {
		fn() && di() === "turn" && li().trim() && ta(!1, 250);
	}, { defer: !0 })), T(k(fn, (e) => {
		if (!e) {
			Ni?.disconnect(), Ni = void 0, na();
			return;
		}
		let t = document.getElementById("content");
		t && !Ni && (Ni = new MutationObserver(() => {
			Ii() && Wi();
		}), Ni.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), j(() => {
		Ni?.disconnect(), clearTimeout($i), clearTimeout(Ui);
	});
}
// src/web/conversation/icons.tsx
var ia = /*#__PURE__*/ R("<svg viewBox=\"0 0 24 24\"fill=none>"), aa = /*#__PURE__*/ R("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), oa = /*#__PURE__*/ R("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), sa = /*#__PURE__*/ R("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), ca = /*#__PURE__*/ R("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), la = /*#__PURE__*/ R("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ua = /*#__PURE__*/ R("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), da = /*#__PURE__*/ R("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), fa = /*#__PURE__*/ R("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), pa = /*#__PURE__*/ R("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), ma = /*#__PURE__*/ R("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), ha = /*#__PURE__*/ R("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), ga = /*#__PURE__*/ R("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), _a = /*#__PURE__*/ R("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), va = /*#__PURE__*/ R("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), ya = /*#__PURE__*/ R("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), ba = /*#__PURE__*/ R("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), xa = /*#__PURE__*/ R("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), Sa = /*#__PURE__*/ R("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), Ca = /*#__PURE__*/ R("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), wa = /*#__PURE__*/ R("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), Ta = /*#__PURE__*/ R("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), Ea = /*#__PURE__*/ R("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Da = /*#__PURE__*/ R("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Oa = /*#__PURE__*/ R("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), ka = /*#__PURE__*/ R("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), Aa = /*#__PURE__*/ R("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), ja = /*#__PURE__*/ R("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), Ma = /*#__PURE__*/ R("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Na = /*#__PURE__*/ R("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), Pa = /*#__PURE__*/ R("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Fa = /*#__PURE__*/ R("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Ia = /*#__PURE__*/ R("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), La = /*#__PURE__*/ R("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Ra = /*#__PURE__*/ R("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), za = /*#__PURE__*/ R("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), Ba = /*#__PURE__*/ R("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Va = /*#__PURE__*/ R("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), Ha = /*#__PURE__*/ R("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), Ua = /*#__PURE__*/ R("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), Wa = /*#__PURE__*/ R("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), Ga = /*#__PURE__*/ R("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), Ka = /*#__PURE__*/ R("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), qa = /*#__PURE__*/ R("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), Ja = /*#__PURE__*/ R("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), Ya = /*#__PURE__*/ R("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), Xa = (e, t, n = {}) => (() => {
	var r = ia();
	return B(r, "width", e), B(r, "height", e), et(r, n, !0, !0), U(r, t), r;
})(), Za = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Qa = (e) => Xa(e.size ?? 16, aa()), $a = (e) => Xa(e.size ?? 14, (() => {
	var e = oa();
	return et(e, Za, !0, !1), e;
})()), eo = (e) => Xa(e.size ?? 15, (() => {
	var e = sa();
	return et(e, Za, !0, !1), e;
})()), to = (e) => Xa(e.size ?? 14, [ca(), (() => {
	var e = la();
	return et(e, Za, !0, !1), e;
})()]), no = (e) => Xa(e.size ?? 15, [ua(), da()]), ro = (e) => Xa(e.size ?? 16, fa()), io = (e) => Xa(e.size ?? 16, [pa(), ma()]), ao = (e) => (() => {
	var t = ha();
	return U(t, e), t;
})(), oo = () => ao(ga()), so = () => ao([
	_a(),
	va(),
	ya(),
	ba()
]), co = () => ao([
	_a(),
	va(),
	xa(),
	Sa()
]), lo = () => ao(Ca()), uo = (e) => Xa(e.size ?? 15, [wa(), Ta()]), fo = (e, t, n = !1) => (() => {
	var r = Ea();
	return B(r, "width", e), B(r, "height", e), B(r, "fill", n ? "currentColor" : "none"), B(r, "stroke", n ? "none" : "currentColor"), U(r, t), r;
})(), po = (e) => fo(e.size ?? 12, Da(), !0), mo = (e) => fo(e.size ?? 12, Oa()), ho = (e) => fo(e.size ?? 12, ka()), go = (e) => fo(e.size ?? 12, Aa()), _o = (e) => fo(e.size ?? 12, [ja(), Ma()]), vo = (e) => fo(e.size ?? 12, [Na(), Pa()]), yo = (e) => fo(e.size ?? 10, Fa()), bo = (e) => fo(e.size ?? 11, [Ia(), La()]), xo = (e) => fo(e.size ?? 12, Ra()), So = (e) => fo(e.size ?? 11, za()), Co = (e) => fo(e.size ?? 16, Ba()), wo = (e) => fo(e.size ?? 16, [Va(), Ha()]), To = (e) => fo(e.size ?? 10, Ua()), Eo = (e) => fo(e.size ?? 18, e.kind === "pdf" ? [
	Wa(),
	Ga(),
	Ka()
] : e.kind === "image" ? [
	qa(),
	Ja(),
	Ya()
] : [Wa(), la()]), Do = /*#__PURE__*/ R("<span>"), Oo = /*#__PURE__*/ R("<a target=_blank rel=\"noopener noreferrer\">"), ko = /*#__PURE__*/ R("<button>"), Ao = /*#__PURE__*/ R("<span class=updated data-testid=conn>"), jo = /*#__PURE__*/ R("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Mo = /*#__PURE__*/ R("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), No = /*#__PURE__*/ R("<button class=\"btn btn-text\">");
function Po(e) {
	let t = [L(() => e.icon), (() => {
		var t = Do();
		return U(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Oo();
		return U(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && Xe(n, t.e = r), i !== t.t && B(n, "href", t.t = i), a !== t.a && B(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = ko();
		return V(n, "click", e.onClick, !0), U(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && Xe(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && B(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Do();
		return U(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && Xe(n, t.e = r), i !== t.t && B(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Fo = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Io(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = S(!1);
	T(() => {
		wn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = Mo(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => Zt(!Xt()), U(l, N(Qa, {})), U(u, i), U(d, N(F, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => N(Po, {
				cls: "meta-ws",
				get icon() {
					return N(oo, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), U(d, N(F, {
			get when() {
				return n()?.branch;
			},
			children: (e) => N(Po, {
				cls: "meta-branch",
				get icon() {
					return N(so, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return L(() => !!n().repoUrl)() ? Fo(n().repoUrl, e()) : void 0;
				}
			})
		}), null), U(d, N(F, {
			get when() {
				return L(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return N(Po, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return N(co, {});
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
		}), null), U(d, N(Po, {
			cls: "meta-id",
			get icon() {
				return N(lo, {});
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
		}), null), U(c, N(F, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Ao();
				return U(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), V(f, "click", on, !0), V(m, "click", Dr, !0), U(m, N($a, {}), h), U(h, wr, g), _.$$input = (e) => Er(Number(e.currentTarget.value)), V(v, "click", Nn, !0), U(v, N(eo, {})), U(c, N(F, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = jo(), n = e.firstChild, r = n.firstChild;
				return V(e, "mouseleave", Jn), V(e, "mouseenter", qn), V(n, "click", dn, !0), U(n, N(to, {}), r), U(r, () => t().files.length), w(() => n.classList.toggle("active", !!ln())), e;
			}
		}), y), V(y, "click", Ci, !0), U(y, N(no, {})), V(b, "click", Sr, !0), U(b, N(F, {
			get when() {
				return gr() === "dark";
			},
			get fallback() {
				return N(io, {});
			},
			get children() {
				return N(ro, {});
			}
		})), U(c, N(P, {
			get each() {
				return In();
			},
			children: (e) => (() => {
				var t = No();
				return V(t, "click", e.onClick, !0), U(t, () => e.label), w((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && B(t, "title", n.e = r), i !== n.t && B(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), V(x, "click", jr, !0), U(x, N(uo, {})), w((e) => {
			var t = !!kr(), n = !!Xt(), r = !!Qt(), i = wr() > 50, a = !!W(), s = !!fn(), c = !!kr(), u = kr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && B(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), w(() => _.value = wr()), o;
	})();
}
z(["click", "input"]);
// src/web/render/enhance.ts
var Lo = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Ro = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", zo = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function Bo(e, t = document) {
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
function Vo(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = Lo, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Ro, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = Lo, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function Ho(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function Uo(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = zo(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function Wo(e) {
	Bo(e, e.ownerDocument), Vo(e, e.ownerDocument), Ho(e);
}
// src/web/diagrams/contrast.ts
var Go;
function Ko(e) {
	if (!e || e === "none" || (Go === void 0 && (Go = document.createElement("canvas").getContext("2d")), !Go)) return null;
	Go.fillStyle = "#010203", Go.fillStyle = e;
	let t = Go.fillStyle;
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
function qo(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(Ko(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && Ko(getComputedStyle(t).fill);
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
var Jo = .2, Yo = 8, Xo = 1.25, Zo = /* @__PURE__ */ new Map(), Qo = /* @__PURE__ */ new WeakMap();
function $o(e) {
	Qo.get(e)?.(), Qo.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function es(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		ts(e, t, "Mermaid produced no SVG");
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
	}, u = Zo.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? Zo.delete(s) : Zo.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(Yo, Math.max(Jo, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = Hn();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / Xo, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(Xo, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", ls) : l("⛶", "Full screen (or double-click)", () => cs(e));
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
	let S = !i && Hn(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, ee = !1, te = (t) => {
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
				let { a: e, b: t } = D(), n = Math.min(Yo, Math.max(Jo, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = te({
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
			}, d(), ds(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", O, b), e.addEventListener("pointercancel", O, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || cs(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? ls() : cs(e));
	}, b), Qo.set(e, () => y.abort());
}
function ts(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = Lo, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Ro, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = Lo, s.classList.remove("copied");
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
var ns = null, rs = null, is = "", as = 0, os = 0;
function ss(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function cs(e) {
	let t = e.dataset.source ?? "", n = Os(t);
	if (!n) return;
	let r = !ns;
	us(!0), rs = e, is = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, Zo.delete(`full:${t}`), es(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && ls();
	}), r && (os = window.scrollY, addEventListener("keydown", fs, !0)), q().append(i), q().classList.add("mmd-locked"), ns = i, cn(!0);
	let o = ss(e), s = o.indexOf(e);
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
				e.stopPropagation(), ds(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var ls = () => us(!1);
function us(e) {
	ns && (ns.remove(), ns = null, rs = null, e || (removeEventListener("keydown", fs, !0), q().classList.remove("mmd-locked"), cn(!1), Math.abs(window.scrollY - os) > 1 && window.scrollTo({
		top: os,
		behavior: "instant"
	})));
}
async function ds(e) {
	if (!ns || !rs) return;
	let t = ++as, n = ss(rs.isConnected ? rs : document.body), r = n.indexOf(rs);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === is)), r += e; n[r]; r += e) {
		let e = await Ds(n[r]);
		if (t !== as || !ns) return;
		if (e) {
			cs(n[r]);
			return;
		}
	}
}
function fs(e) {
	if (!(!ns || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") ls();
		else if (e.key === "ArrowLeft") ds(-1);
		else if (e.key === "ArrowRight") ds(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var ps = /* @__PURE__ */ new Map(), ms = /* @__PURE__ */ new WeakMap(), hs = (e, t) => `${e ? "d" : "l"}\n${t}`, gs = () => gr() === "dark", _s, vs = () => _s ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), ys = Promise.resolve(), bs = () => new Promise((e) => requestAnimationFrame(() => e()));
function xs(e) {
	let t = ys.then(e);
	return ys = t.then(bs, bs), t;
}
var Ss;
function Cs(e, t) {
	Ss || (Ss = document.createElement("div"), Ss.setAttribute("aria-hidden", "true"), Ss.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(Ss), Ss.innerHTML = e;
	let n = Ss.querySelector("svg");
	n && qo(n, t);
	let r = Ss.innerHTML;
	return Ss.replaceChildren(), Ss.remove(), r;
}
var ws = /* @__PURE__ */ new Map();
function Ts(e, t) {
	let n = hs(t, e), r = ps.get(n);
	if (r) return Promise.resolve(r);
	let i = ws.get(n);
	return i || (i = xs(async () => {
		let r = ps.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await vs();
			i = { svg: Cs(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return ps.set(n, i), i;
	}).finally(() => ws.delete(n)), ws.set(n, i)), i;
}
function Es(e, t, n, r) {
	return t.shown = hs(r, t.source), $o(e), n.error === void 0 ? es(e, t.source, n.svg) : ts(e, t.source, n.error), n.error === void 0;
}
function Ds(e) {
	let t = ms.get(e);
	if (!t) return Promise.resolve(!1);
	let n = gs(), r = hs(n, t.source), i = ps.get(r);
	if (i) return t.shown !== r && Es(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = Ts(t.source, n).then((r) => (t.pending = null, !e.isConnected || gs() !== n ? r.error === void 0 : Es(e, t, r, n)));
	return t.pending = a, a;
}
var Os = (e) => ps.get(hs(gs(), e))?.svg, ks;
function As() {
	return ks || typeof IntersectionObserver > "u" ? ks : ks = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = ms.get(e);
			!n || !e.isConnected ? ks.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== hs(gs(), n.source) && Ds(e));
		}
	}, { rootMargin: "200% 0px" });
}
function js(e) {
	let t = e.dataset.source ?? "", n = ms.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, ms.set(e, n);
		let r = ps.get(hs(gs(), t));
		r && Es(e, n, r, gs()), As()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : ps.get(n.shown);
		t && Es(e, n, t, n.shown.startsWith("d"));
	}
}
b(() => {
	T(k(gr, () => {
		ls(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = ms.get(e);
			t?.near && t.shown !== hs(gs(), t.source) && Ds(e);
		});
	}, { defer: !0 }));
});
function Ms() {
	ks?.disconnect(), ks = void 0, ls();
}
// src/web/render/md.ts
var Ns, Ps = 1, Fs = /* @__PURE__ */ new Map();
function Is() {
	if (Ns) return Ns;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-BvQVQRdT.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Fs.get(e.data.id);
		t && (Fs.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Fs.values()) t.reject(Error(e.message || "markdown worker failed"));
		Fs.clear(), Ns = void 0;
	}, Ns = e, e;
}
function Ls() {
	Ns?.terminate(), Ns = void 0;
	for (let e of Fs.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Fs.clear();
}
function Rs(e, t = { demote: !1 }) {
	let n = Ps++;
	return new Promise((r, i) => {
		Fs.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Is().postMessage(a);
	});
}
var zs = "data-key", Bs = /* @__PURE__ */ new Set(["heading"]);
function Vs(t) {
	return e.sanitize(t);
}
function Hs(e) {
	return e.querySelector("pre > code");
}
function Us(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(zs, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), Wo(r), r;
}
function Ws(e, t, n, r) {
	let i = Hs(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", Vs(t[e]));
}
async function Gs(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(zs);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await Ks(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= Us(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await Ks(), c = performance.now()), Ws(t, a.more, e, e + 1), e++;
		}
	}
	return Js(e, o, t), o;
}
function Ks() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function qs(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function Js(e, t, n) {
	Uo(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (Bs.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? qs(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, js(t));
		}
	});
}
// src/web/conversation/Md.tsx
var Ys = /*#__PURE__*/ R("<div>"), Xs = 300, Zs = /* @__PURE__ */ new Map();
function Qs(e) {
	let t = Zs.get(e);
	return t ? (Zs.delete(e), Zs.set(e, t), Promise.resolve(t)) : Rs(e, { demote: !0 }).then((t) => (Zs.set(e, t), Zs.size > Xs && Zs.delete(Zs.keys().next().value), t));
}
function $s(e) {
	let t, n = 0;
	return T(() => {
		let r = e.text, i = ++n;
		Qs(r).then(async (r) => {
			i === n && (await Gs(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), j(() => {
		n++;
	}), (() => {
		var n = Ys(), r = t;
		return typeof r == "function" ? H(r, n) : t = n, w(() => Xe(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/ToolCalls.tsx
var ec = /*#__PURE__*/ R("<div class=call-part><div class=call-part-title>"), tc = /*#__PURE__*/ R("<div class=call-loading>Loading…"), nc = /*#__PURE__*/ R("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), rc = /*#__PURE__*/ R("<div class=call-loading>(empty)"), ic = /*#__PURE__*/ R("<span class=call-status>"), ac = /*#__PURE__*/ R("<div class=call-loading data-testid=call-running>Running…"), oc = /*#__PURE__*/ R("<div class=call-body>"), sc = /*#__PURE__*/ R("<details data-testid=tool-call><summary><b></b> "), cc = /*#__PURE__*/ R("<span class=call-label>"), lc = /*#__PURE__*/ R("<span class=call-label data-testid=call-att-name>"), uc = /*#__PURE__*/ R("<span class=call-att data-testid=call-att>attachment"), dc = /*#__PURE__*/ R("<span class=tg-failed data-testid=tg-failed> · <!> failed"), fc = /*#__PURE__*/ R("<div class=tool-calls>"), pc = /*#__PURE__*/ R("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), mc = /*#__PURE__*/ R("<span class=tg-running data-testid=tg-running> · running: "), hc = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function gc(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var _c = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function vc(e) {
	let t = yt(), [n, r] = S(!1), [i] = te(() => ({
		h: e.hash,
		f: n()
	}), (n) => fr(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = ec();
		return U(t.firstChild, () => e.title), U(t, N(F, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return tc();
			},
			children: (t) => [N(F, {
				get when() {
					return t().text;
				},
				get fallback() {
					return rc();
				},
				get children() {
					return N($s, { get text() {
						return gc(t().text, e.lang);
					} });
				}
			}), N(F, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = nc(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return U(e, () => hc(new Blob([t().text]).size), n), U(e, () => hc(t().truncated), a), o.$$click = () => r(!0), U(o, () => i.loading ? "Loading…" : "Load full"), w(() => o.disabled = i.loading), e;
				}
			})]
		}), null), w(() => B(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var yc = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function bc(e) {
	let t = () => `c:${e.call.id}`, n = () => nn(t()), r;
	return (() => {
		var i = sc(), a = i.firstChild, o = a.firstChild;
		o.nextSibling, i.addEventListener("toggle", () => rn(t(), r.open));
		var s = r;
		return typeof s == "function" ? H(s, i) : r = i, U(o, () => e.call.name), U(a, N(F, {
			get when() {
				return yc(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = cc();
					return U(t, (() => {
						var t = L(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = lc();
				return U(t, () => e().name), t;
			})(), uc()]
		}), null), U(a, N(F, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = ic();
				return U(t, () => e.call.status), t;
			}
		}), null), U(i, N(F, {
			get when() {
				return n();
			},
			get children() {
				var t = oc();
				return U(t, N(vc, {
					get session() {
						return e.session;
					},
					title: "Input",
					get hash() {
						return e.call.inRef;
					},
					lang: "json"
				}), null), U(t, N(Le, { get children() {
					return [N(I, {
						get when() {
							return e.call.outRef;
						},
						children: (t) => N(vc, {
							get session() {
								return e.session;
							},
							title: "Output",
							get hash() {
								return t();
							},
							lang: "text"
						})
					}), N(I, {
						get when() {
							return e.call.status === "running";
						},
						get children() {
							return ac();
						}
					})];
				} }), null), t;
			}
		}), null), w((t) => {
			var r = `tool-call call-${e.call.status}`, a = n();
			return r !== t.e && Xe(i, t.e = r), a !== t.t && (i.open = t.t = a), t;
		}, {
			e: void 0,
			t: void 0
		}), i;
	})();
}
function xc(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => nn(t()), r = () => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.calls) t.set(n.name, (t.get(n.name) ?? 0) + 1);
		return [...t].map(([e, t]) => t > 1 ? `${e} ×${t}` : e).join(", ");
	}, i = () => e.calls.filter((e) => e.status === "failed").length, a = () => e.calls.findLast((e) => e.status === "running"), o;
	return (() => {
		var s = pc(), c = s.firstChild, l = c.firstChild, u = l.firstChild;
		l.nextSibling, s.addEventListener("toggle", () => rn(t(), o.open));
		var d = o;
		return typeof d == "function" ? H(d, s) : o = s, U(l, () => e.calls.length, u), U(l, () => e.calls.length === 1 ? "" : "s", null), U(c, r, null), U(c, N(F, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = dc(), t = e.firstChild.nextSibling;
				return t.nextSibling, U(e, i, t), e;
			}
		}), null), U(c, N(F, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = mc();
				return t.firstChild, U(t, () => _c(e()), null), t;
			})()
		}), null), U(s, N(F, {
			get when() {
				return n();
			},
			get children() {
				var t = fc();
				return U(t, N(P, {
					get each() {
						return e.calls;
					},
					children: (t) => N(bc, {
						get session() {
							return e.session;
						},
						call: t,
						get attachments() {
							return e.attachments;
						}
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
z(["click"]);
// src/web/conversation/attachments/glyphs.tsx
var Sc = /*#__PURE__*/ R("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Cc = /*#__PURE__*/ R("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), wc = /*#__PURE__*/ R("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), Tc = /*#__PURE__*/ R("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), Ec = /*#__PURE__*/ R("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), Dc = /*#__PURE__*/ R("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), Oc = /*#__PURE__*/ R("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), kc = /*#__PURE__*/ R("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), Ac = /*#__PURE__*/ R("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), jc = /*#__PURE__*/ R("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), Mc = /*#__PURE__*/ R("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), Nc = /*#__PURE__*/ R("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), Pc = (e, t) => (() => {
	var n = Sc();
	return B(n, "width", e), B(n, "height", e), U(n, t), n;
})(), Fc = (e) => Pc(e.size ?? 12, Cc()), Ic = (e) => Pc(e.size ?? 18, [wc(), Tc()]), Lc = (e) => Pc(e.size ?? 18, [
	wc(),
	Ec(),
	Dc()
]), Rc = (e) => Pc(e.size ?? 18, [Oc(), kc()]), zc = (e) => Pc(e.size ?? 16, Ac()), Bc = (e) => Pc(e.size ?? 16, jc()), Vc = (e) => Pc(e.size ?? 20, Mc()), Hc = (e) => Pc(e.size ?? 20, Nc()), Uc = /* @__PURE__ */ new Map(), Wc = /* @__PURE__ */ new Set(), Gc = /* @__PURE__ */ new Map(), Kc = 0;
function qc(e, t) {
	let n = URL.createObjectURL(t);
	for (Uc.set(e, {
		url: n,
		blob: t
	}); Uc.size > 24;) {
		let [e, t] = Uc.entries().next().value;
		Uc.delete(e), URL.revokeObjectURL(t.url);
	}
	return {
		state: "ready",
		url: n,
		blob: t
	};
}
function Jc(e) {
	if (Wc.has(e)) return { state: "missing" };
	let t = Uc.get(e);
	if (t) return Uc.delete(e), Uc.set(e, t), {
		state: "ready",
		...t
	};
}
function Yc(e, t) {
	let n = Jc(t);
	if (n) return Promise.resolve(n);
	let r = Gc.get(t);
	if (r) return r;
	let i = Kc, a = e.fetch(`attachments/${t}`).then(async (e) => {
		if (e.status === 404) return i === Kc && Wc.add(t), { state: "missing" };
		if (!e.ok) throw Error(`attachment ${e.status}`);
		let n = await e.blob();
		return i === Kc ? qc(t, n) : {
			state: "ready",
			url: URL.createObjectURL(n),
			blob: n
		};
	}).finally(() => {
		Gc.get(t) === a && Gc.delete(t);
	});
	return Gc.set(t, a), a;
}
function Xc() {
	Kc++;
	for (let e of Uc.values()) URL.revokeObjectURL(e.url);
	Uc.clear(), Wc.clear(), Gc.clear();
}
// src/web/conversation/attachments/names.ts
function Zc(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var Qc = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function $c(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var el = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${Zc(e.size)}`, tl = {
	k: 1,
	x: 0,
	y: 0
}, nl = 2.5, rl = 300, il = 30, al = 10, ol = 60, sl = 120, cl = .6, ll = 1.01;
function ul(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function dl(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function fl(e) {
	let t = { ...tl }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
		w: e.el.clientWidth,
		h: e.el.clientHeight
	}), u = (t, n) => {
		let r = e.el.getBoundingClientRect();
		return {
			x: t - r.left - r.width / 2,
			y: n - r.top - r.height / 2
		};
	}, d = (n, r = !1) => {
		let i = e.image();
		t = i ? ul(n, i, l()) : { ...tl }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > ll, m = (o) => {
		if (!o.target.closest("button, a") && (o.pointerType !== "mouse" || o.button === 0)) {
			n.set(o.pointerId, {
				x: o.clientX,
				y: o.clientY
			});
			try {
				e.el.setPointerCapture(o.pointerId);
			} catch {}
			if (n.size === 1) a = !1, r = {
				id: o.pointerId,
				sx: o.clientX,
				sy: o.clientY,
				t: o.timeStamp,
				v: { ...t },
				axis: p() ? "pan" : "",
				moved: 0
			};
			else if (n.size === 2) {
				a = !0, c && (c = 0, e.drag(0, { animate: !1 }));
				let { a: n, b: o } = f();
				i = {
					d: Math.hypot(n.x - o.x, n.y - o.y) || 1,
					v: { ...t },
					c: u((n.x + o.x) / 2, (n.y + o.y) / 2)
				}, r = null;
			}
		}
	}, h = (a) => {
		if (!n.has(a.pointerId)) return;
		if (n.set(a.pointerId, {
			x: a.clientX,
			y: a.clientY
		}), n.size >= 2 && i) {
			let { a: e, b: t } = f(), n = Math.min(5, Math.max(1, i.v.k * (Math.hypot(e.x - t.x, e.y - t.y) / i.d)));
			d(dl(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > al && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
	}, g = (o) => {
		if (!n.has(o.pointerId)) return;
		let s = n.size;
		if (n.delete(o.pointerId), s >= 2) {
			i = null;
			let e = [...n.entries()][0];
			r = e ? {
				id: e[0],
				sx: e[1].x,
				sy: e[1].y,
				t: o.timeStamp,
				v: { ...t },
				axis: "pan",
				moved: 11
			} : null, p() || d(tl, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= al && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > ol && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > cl;
			if (c = 0, f > sl || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < rl && Math.hypot(n.clientX - o.x, n.clientY - o.y) < il ? (clearTimeout(s), o = null, p() ? d(tl, !0) : d(dl(t, nl, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, rl));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(tl);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var pl = /*#__PURE__*/ R("<span class=att-v-count data-testid=att-viewer-count> / "), ml = /*#__PURE__*/ R("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), hl = /*#__PURE__*/ R("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), gl = /*#__PURE__*/ R("<div class=att-text-box>"), _l = /*#__PURE__*/ R("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), vl = /*#__PURE__*/ R("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), yl = /*#__PURE__*/ R("<div class=att-v-note>Loading…"), bl = /*#__PURE__*/ R("<img class=att-v-img data-testid=att-viewer-img>"), xl = /*#__PURE__*/ R("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), Sl = /*#__PURE__*/ R("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), Cl = /*#__PURE__*/ R("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), wl = /*#__PURE__*/ R("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), Tl = /*#__PURE__*/ R("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), El = /*#__PURE__*/ R("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), Dl = /*#__PURE__*/ R("<div class=att-stage data-testid=att-viewer-stage>"), Ol = 262144, [kl, Al] = S(null), jl, Ml = null, Nl = "", Pl = 0;
async function Fl(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !jl ? { state: "missing" } : Yc(jl, e.id);
}
var Il = 6e4;
async function Ll(e) {
	jl = e.transport;
	let { item: t } = e;
	if (t.kind === "pdf") return Hn() ? Hl(t, e.opener) : Rl(t);
	if (kl() || (Ml = e.opener ?? document.activeElement, Nl = t.id ?? "", Pl = window.scrollY), t.kind === "text") Al({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t];
		Al({
			mode: "image",
			items: n,
			index: Math.max(0, n.findIndex((e) => e === t || !!t.id && e.id === t.id))
		});
	}
	return cn(!0), "ok";
}
async function Rl(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), Il), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Jc(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await Fl(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var zl = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), Bl = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function Vl(e, t) {
	let n = zl(e, t);
	if (!Bl(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function Hl(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Jc(e.id)) : void 0);
	if (!n) {
		let t = await Fl(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await Vl(e, n) === "shared" || (kl() || (Ml = t ?? document.activeElement, Nl = e.id ?? "", Pl = window.scrollY), Al({
		mode: "pdf",
		item: e,
		blob: n
	}), cn(!0)), "ok";
}
function Ul() {
	if (!kl()) return;
	Al(null), cn(!1), Math.abs(window.scrollY - Pl) > 1 && window.scrollTo({
		top: Pl,
		behavior: "instant"
	});
	let e = Ml;
	!e?.isConnected && Nl && (e = q().querySelector(`[data-att-id="${Nl}"]`)), Ml = null, e?.focus({ preventScroll: !0 });
}
function Wl(e) {
	let t = kl();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && Al({
		...t,
		index: n
	});
}
var Gl = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), Kl = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), ql = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function Jl() {
	let e, t = (t) => {
		if (kl() && !t.isComposing) {
			if (t.key === "Escape") Ul();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) Wl(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) Wl(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(ql)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (Kl.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		Gl(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	T(() => {
		kl() && (addEventListener("keydown", t, !0), j(() => removeEventListener("keydown", t, !0)));
	}), T(() => {
		if (!kl()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), j(() => document.removeEventListener("focusin", t));
	}), j(() => Ul());
	let r = () => {
		let e = kl();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = te(r, (e) => {
		let t = kl();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : Fl(e).catch(() => ({ state: "missing" }));
	}), [a, o] = S("");
	T(() => {
		let e = i();
		if (e?.state !== "ready" || e.url) {
			o("");
			return;
		}
		let t = URL.createObjectURL(e.blob);
		o(t), j(() => URL.revokeObjectURL(t));
	});
	let s = () => {
		let e = i();
		return e?.state === "ready" ? e.url || a() : "";
	}, [c] = te(() => {
		let e = kl(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, Ol).text(),
		more: e.size > Ol
	})), l = () => Hn(), [u, d] = S(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	j(() => clearTimeout(f)), T(k(kl, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && Ul();
	};
	return N(F, {
		get when() {
			return kl();
		},
		children: (t) => N(pt, {
			get mount() {
				return q();
			},
			get children() {
				var a = _l(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, H((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), U(f, () => r()?.name), U(o, N(F, {
					get when() {
						return L(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = pl();
						return U(e, () => t().index + 1, e.firstChild), U(e, () => t().items.length, null), e;
					}
				}), p), U(p, () => Zc(r()?.size ?? 0)), U(o, N(F, {
					get when() {
						return s();
					},
					get children() {
						var e = ml(), t = e.firstChild;
						return U(e, N(Bc, {}), t), w((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && B(e, "href", t.e = n), i !== t.t && B(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = Ul, U(g, N(zc, {})), U(a, N(Le, { get children() {
					return [
						N(I, {
							get when() {
								return L(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => N(Yl, {
								get phone() {
									return l();
								},
								get index() {
									return t().index;
								},
								dialog: () => e,
								onZoom: m,
								onTap: () => d((e) => !e),
								get children() {
									return [
										N(F, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = vl();
												return e.$$click = () => Wl(-1), U(e, N(Vc, {})), w(() => e.disabled = t().index === 0), e;
											}
										}),
										N(Le, { get children() {
											return [
												N(I, {
													get when() {
														return L(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return yl();
													}
												}),
												N(I, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return hl();
													}
												}),
												N(I, {
													get when() {
														return s();
													},
													get children() {
														var e = bl();
														return B(e, "draggable", !1), w((t) => {
															var n = s(), i = r()?.name ?? "";
															return n !== t.e && B(e, "src", t.e = n), i !== t.t && B(e, "alt", t.t = i), t;
														}, {
															e: void 0,
															t: void 0
														}), e;
													}
												})
											];
										} }),
										N(F, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = xl();
												return e.$$click = () => Wl(1), U(e, N(Hc, {})), w(() => e.disabled = t().index === t().items.length - 1), e;
											}
										})
									];
								}
							})
						}),
						N(I, {
							get when() {
								return L(() => t().mode === "pdf")() ? t() : void 0;
							},
							children: (e) => (() => {
								var t = wl(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return U(t, N(Lc, { size: 48 }), n), U(n, () => e().item.name), U(r, () => Zc(e().blob.size), null), U(i, N(F, {
									get when() {
										return Bl(zl(e().item, e().blob));
									},
									get children() {
										var t = Sl();
										return t.$$click = () => void Vl(e().item, e().blob).then((e) => {
											e === "shared" && Ul();
										}), t;
									}
								}), null), U(i, N(F, {
									get when() {
										return s();
									},
									get children() {
										var t = Cl(), n = t.firstChild;
										return U(t, N(Bc, {}), n), w((n) => {
											var r = s(), i = e().item.name;
											return r !== n.e && B(t, "href", n.e = r), i !== n.t && B(t, "download", n.t = i), n;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})()
						}),
						N(I, {
							get when() {
								return t().mode === "text";
							},
							get children() {
								var e = gl();
								return U(e, N(Le, {
									get fallback() {
										return yl();
									},
									get children() {
										return [N(I, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return hl();
											}
										}), N(I, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = Tl();
												return U(t, () => e().text), t;
											})(), N(F, {
												get when() {
													return e().more;
												},
												get children() {
													var e = El(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return U(e, () => Zc(Ol), t), w((e) => {
														var t = s(), i = r()?.name;
														return t !== e.e && B(n, "href", e.e = t), i !== e.t && B(n, "download", e.t = i), e;
													}, {
														e: void 0,
														t: void 0
													}), e;
												}
											})]
										})];
									}
								})), e;
							}
						})
					];
				} }), null), w((e) => {
					var n = `att-viewer att-${t().mode}-view ${l() ? "layout-phone" : "layout-desktop"}`, i = !(!l() || u()), o = r()?.name, s = r()?.name;
					return n !== e.e && Xe(a, e.e = n), i !== e.t && a.classList.toggle("chrome-off", e.t = i), o !== e.a && B(a, "aria-label", e.a = o), s !== e.o && B(f, "title", e.o = s), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), a;
			}
		})
	});
}
function Yl(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return A(() => {
		if (!e.phone) return;
		let a = fl({
			el: t,
			image: () => {
				let e = n();
				return e ? {
					w: e.offsetWidth,
					h: e.offsetHeight
				} : null;
			},
			view(r, a) {
				i(a.animate);
				let o = n();
				o && (o.style.transform = r.k === 1 && !r.x && !r.y ? "" : `translate(${r.x}px, ${r.y}px) scale(${r.k})`), t.dataset.zoom = r.k.toFixed(2), e.onZoom(r);
			},
			drag(r, a) {
				i(a.animate);
				let o = n();
				o && (o.style.transform = r ? `translate(0, ${r}px) scale(${Math.max(.8, 1 - r / 1500)})` : "");
				let s = e.dialog();
				s && (s.style.backgroundColor = r ? `rgba(0,0,0,${Math.max(.25, 1 - r / 400)})` : ""), t.dataset.drag = String(Math.round(r));
			},
			step: Wl,
			dismiss: Ul,
			tap: e.onTap,
			reducedMotion: r
		});
		T(k(() => e.index, () => a.reset(), { defer: !0 })), j(() => a.dispose());
	}), (() => {
		var n = Dl(), r = t;
		return typeof r == "function" ? H(r, n) : t = n, U(n, () => e.children), w(() => B(n, "data-zoom", tl.k.toFixed(2))), n;
	})();
}
z(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var Xl = /*#__PURE__*/ R("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), Zl = /*#__PURE__*/ R("<img alt>"), Ql = /*#__PURE__*/ R("<button type=button role=listitem class=att-tile>"), $l = /*#__PURE__*/ R("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), eu = /*#__PURE__*/ R("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function tu(e) {
	let [t, n] = S(Jc(e.a.id) ?? "loading");
	A(() => {
		t() === "loading" && Yc(e.transport, e.a.id).then(n, () => n("error"));
	});
	let r = () => {
		let e = t();
		return typeof e == "object" && e.state === "missing";
	}, i = () => {
		let e = t();
		return typeof e == "object" && e.state === "ready" ? e.url : "";
	}, a, o = () => {
		r() || Ll({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	};
	return (() => {
		var n = Ql();
		n.$$click = o;
		var s = a;
		return typeof s == "function" ? H(s, n) : a = n, U(n, N(Le, { get children() {
			return [N(I, {
				get when() {
					return r();
				},
				get children() {
					var t = Xl(), n = t.firstChild;
					return U(t, N(Rc, {}), n), U(n, () => e.a.name), t;
				}
			}), N(I, {
				get when() {
					return i();
				},
				get children() {
					var e = Zl();
					return B(e, "draggable", !1), w(() => B(e, "src", i())), e;
				}
			})];
		} })), w((i) => {
			var a = !!r(), o = t() === "loading", s = r() ? "att-missing" : "att-tile", c = e.a.id, l = r() || void 0, u = r() ? `${e.a.name}, no longer available` : el(e.a), d = r() ? `${e.a.name} is no longer available` : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), s !== i.a && B(n, "data-testid", i.a = s), c !== i.o && B(n, "data-att-id", i.o = c), l !== i.i && B(n, "aria-disabled", i.i = l), u !== i.n && B(n, "aria-label", i.n = u), d !== i.s && B(n, "title", i.s = d), i;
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
function nu(e) {
	let [t, n] = S(!1), [r, i] = S(!1), a, o = () => {
		t() || r() || (i(!0), Ll({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => $c(e.a.name);
	return (() => {
		var n = $l(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? H(d, n) : a = n, U(r, (() => {
			var t = L(() => e.a.kind === "pdf");
			return () => t() ? N(Lc, {}) : N(Ic, {});
		})()), U(c, () => s().head), U(l, () => s().tail), U(u, (() => {
			var n = L(() => !!t());
			return () => n() ? "No longer available" : `${Qc(e.a)} · ${Zc(e.a.size)}`;
		})()), w((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${el(e.a)}${e.a.kind === "pdf" ? Hn() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
			return i !== r.e && Xe(n, r.e = i), a !== r.t && n.classList.toggle("missing", r.t = a), o !== r.a && B(n, "data-testid", r.a = o), s !== r.o && B(n, "data-att-id", r.o = s), c !== r.i && B(n, "aria-disabled", r.i = c), l !== r.n && B(n, "aria-label", r.n = l), u !== r.s && B(n, "title", r.s = u), r;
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
function ru(e) {
	let t = yt(), n = () => e.attachments.filter((e) => e.kind === "image");
	return N(F, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = eu();
			return U(r, N(P, {
				get each() {
					return e.attachments;
				},
				children: (e) => e.kind === "image" ? N(tu, {
					a: e,
					images: n,
					transport: t
				}) : N(nu, {
					a: e,
					transport: t
				})
			})), r;
		}
	});
}
z(["click"]);
// src/web/conversation/TurnView.tsx
var iu = /*#__PURE__*/ R("<button type=button class=prompt-more data-testid=prompt-more>"), au = /*#__PURE__*/ R("<div class=user-prompt data-testid=user-prompt><div class=prompt-body>"), ou = /*#__PURE__*/ R("<div class=prompt-text>"), su = /*#__PURE__*/ R("<span class=att-count data-testid=att-count role=img>"), cu = /*#__PURE__*/ R("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), lu = /*#__PURE__*/ R("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), uu = /*#__PURE__*/ R("<div class=turn-items>"), du = /*#__PURE__*/ R("<div class=assistant-msg>"), fu = /* @__PURE__ */ new Set();
function pu(e) {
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
function mu(e) {
	let [t, n] = S(null), [r, i] = S(fu.has(e.n)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(pu(a));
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
		t ? fu.add(e.n) : fu.delete(e.n), i(t);
	};
	return (() => {
		var n = au(), i = n.firstChild, o = a;
		return typeof o == "function" ? H(o, i) : a = i, U(i, N(F, {
			get when() {
				return e.turn;
			},
			get fallback() {
				return (() => {
					var t = ou();
					return U(t, () => e.entry.prompt), t;
				})();
			},
			children: (e) => N($s, {
				class: "prompt-text",
				get text() {
					return e().prompt;
				},
				onSettled: l
			})
		})), U(n, N(F, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = iu();
				return e.$$click = u, U(e, () => r() ? "Show less" : "Read more"), w(() => B(e, "aria-expanded", r())), e;
			}
		}), null), U(n, N(F, {
			get when() {
				return e.turn?.attachments;
			},
			children: (e) => N(ru, { get attachments() {
				return e();
			} })
		}), null), w((a) => {
			var o = !(t() === null || r()), s = t() !== null, c = !(!e.turn?.attachments || e.turn.prompt), l = t() === null ? void 0 : `${t()}px`;
			return o !== a.e && n.classList.toggle("collapsed", a.e = o), s !== a.t && n.classList.toggle("expandable", a.t = s), c !== a.a && n.classList.toggle("no-text", a.a = c), l !== a.o && $e(i, "--prompt-cut", a.o = l), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function hu(e) {
	return N(F, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = su();
			return U(t, N(Fc, {}), null), U(t, (() => {
				var t = L(() => e() > 1);
				return () => t() ? e() : "";
			})(), null), w((n) => {
				var r = `${e()} attachment${e() === 1 ? "" : "s"}`, i = `${e()} attachment${e() === 1 ? "" : "s"}`;
				return r !== n.e && B(t, "aria-label", n.e = r), i !== n.t && B(t, "title", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		})()
	});
}
function gu(e) {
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
			var t = cu(), n = t.firstChild, r = n.nextSibling;
			return V(t, "click", e.onBar, !0), U(n, () => e.entry.n), U(r, () => e.entry.prompt), U(t, N(hu, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		N(mu, {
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
			var t = uu();
			return U(t, N(F, {
				get when() {
					return !n();
				},
				get children() {
					var e = lu();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), U(t, N(Ie, {
				get each() {
					return n()?.items ?? [];
				},
				children: (t) => N(Le, { get children() {
					return [N(I, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var e = du();
							return U(e, N($s, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return c();
								}
							})), e;
						}
					}), N(I, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return N(xc, {
								get session() {
									return e.session.id;
								},
								get calls() {
									return t().calls;
								},
								get attachments() {
									return n()?.attachments;
								}
							});
						}
					})];
				} })
			}), null), t;
		})()
	];
}
z(["click"]);
// src/web/conversation/ConversationList.tsx
var _u = /*#__PURE__*/ R("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), vu = /*#__PURE__*/ R("<button type=button class=new-pill data-testid=new-pill>"), yu = /*#__PURE__*/ R("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), bu = /*#__PURE__*/ R("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), xu = /*#__PURE__*/ R("<div class=status-msg>No messages yet."), Su = /*#__PURE__*/ R("<main id=content data-testid=conversation>"), Cu = /*#__PURE__*/ R("<div class=status-msg>");
function wu(e) {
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
		var n = _u(), o = n.firstChild, d = s;
		typeof d == "function" ? H(d, n) : s = n, B(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? H(f, o) : c = o, U(n, N(F, {
			get when() {
				return t();
			},
			get children() {
				return N(gu, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => An(l, { align: "start" })
				});
			}
		}), null), w((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && B(n, "data-mounted", i.e = o), s !== i.t && B(n, "data-state", i.t = s), c !== i.a && B(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && $e(n, "height", i.i = d), f !== i.n && $e(n, "min-height", i.n = f), p !== i.s && $e(n, "--ih", i.s = p), i;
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
function Tu() {
	let e = zn(), t = () => !W() && (vn() > 0 || e() === "phone");
	return (() => {
		var e = vu();
		return e.$$click = () => jn(), U(e, N(F, {
			get when() {
				return vn() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					L(() => vn()),
					" new"
				];
			}
		})), w((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && B(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function Eu() {
	return (() => {
		var e = yu(), t = e.firstChild.nextSibling;
		return t.nextSibling, U(e, G, t), U(e, gn, null), w(() => e.classList.toggle("shown", gn() > 0)), e;
	})();
}
function Du(e) {
	return N(F, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return bu();
		}
	});
}
function Ou(e) {
	let t = Br(e.session);
	return j(() => t.dispose()), A(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!W() && e.added > 0 && yn((t) => t + e.added);
	}), T(k(W, () => t.scheduleHash(), { defer: !0 })), T(() => {
		document.documentElement.dataset.currentTurn = String(G());
	}), window.__list = { ctrl: t }, [
		N(P, {
			get each() {
				return e.turns;
			},
			children: (n) => N(wu, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		N(Du, { get session() {
			return e.session;
		} }),
		N(F, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return xu();
			}
		})
	];
}
function ku(e) {
	return [
		(() => {
			var t = Su();
			return U(t, N(F, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Cu();
						return U(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => N(Au, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		N(Tu, {}),
		N(Eu, {})
	];
}
function Au(e) {
	return N(F, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return xu();
		},
		get children() {
			return N(Ou, {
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
z(["click"]);
// src/web/conversation/TurnsPanel.tsx
var ju = /*#__PURE__*/ R("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Mu = /*#__PURE__*/ R("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Nu(e) {
	let t;
	return T(k([G, Xt], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), N(F, {
		get when() {
			return Xt();
		},
		get children() {
			var n = ju(), r = n.firstChild, i = t;
			return typeof i == "function" ? H(i, r) : t = r, U(r, N(P, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Mu(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						An(e.n, { align: "start" }), Hn() && Zt(!1);
					}, U(r, () => e.n), U(i, () => e.prompt), U(n, N(hu, { get n() {
						return e.attachments;
					} }), null), w((r) => {
						var i = e.n, a = G() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && B(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && B(n, "title", r.o = s), r;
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
z(["click"]);
// src/web/conversation/search/SearchBar.tsx
var Pu = /*#__PURE__*/ R("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Fu = /*#__PURE__*/ R("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), Iu = /*#__PURE__*/ R("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), Lu = /*#__PURE__*/ R("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), Ru = /*#__PURE__*/ R("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), zu = /*#__PURE__*/ R("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), Bu = /*#__PURE__*/ R("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), Vu = /*#__PURE__*/ R("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), Hu = /*#__PURE__*/ R("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), Uu = /*#__PURE__*/ R("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), Wu = /*#__PURE__*/ R("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), Gu = /*#__PURE__*/ R("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), Ku = /*#__PURE__*/ R("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), qu = /*#__PURE__*/ R("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), Ju = (e) => (() => {
	var t = Pu();
	return U(t, e), t;
})(), Yu = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => Ju([Fu(), Iu()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => Ju(Lu())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => Ju(Ru())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => Ju([
			zu(),
			Bu(),
			Vu()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => Ju([
			Hu(),
			Uu(),
			Wu()
		])
	}
], Xu = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function Zu() {
	let e, [t, n] = S(null);
	T(k(_i, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), T(k(fn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: di() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: Xu,
		focus: di() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), Si();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), yi(di() === "all" ? "turn" : "all");
				return;
			}
			let t = Yu.find((t) => t.code === e.code);
			t && (e.preventDefault(), bi(t.kind));
		}
	}, o = () => {
		let e = hi();
		return li().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return N(F, {
		get when() {
			return fn();
		},
		get children() {
			var s = Gu(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, U(l, N(no, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), Zi(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => ui(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? H(y, u) : e = u, U(d, o), f.$$click = () => void Zi(-1), p.$$click = () => void Zi(1), V(m, "click", Si, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				yi(e.currentTarget.checked ? "all" : "turn"), i();
			}), U(v, N(P, {
				each: Yu,
				children: (e) => (() => {
					var t = Ku(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						bi(e.kind), r(e);
					}), U(t, () => e.icon(), i), U(i, () => e.label), U(a, () => e.key, null), w(() => B(n, "data-testid", `search-kind-${e.kind}`)), w(() => n.checked = pi()[e.kind]), t;
				})()
			})), U(s, N(F, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = qu(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return U(r, () => e().title), U(n, () => e().text, null), w(() => B(i, "data-focus", e().focus)), t;
				})()
			}), null), w((e) => {
				var t = di() === "all" ? "Search all turns…" : "Search this turn…", n = hi().turns ? `${hi().turns} turn${hi().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && B(u, "placeholder", e.e = t), n !== e.t && B(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), w(() => u.value = li()), w(() => _.checked = di() === "all"), s;
		}
	});
}
z([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/attachments/process.ts
var Qu = 2048, $u = .85;
function ed(e, t, n = Qu) {
	let r = Math.max(e, t);
	if (r <= n) return {
		width: Math.max(1, Math.round(e)),
		height: Math.max(1, Math.round(t))
	};
	let i = n / r;
	return {
		width: Math.max(1, Math.round(e * i)),
		height: Math.max(1, Math.round(t * i))
	};
}
var td = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, nd = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(td(e.name)), rd = (e) => !nd(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(td(e.name))), id = (e) => e.type === "image/png" || !e.type && td(e.name) === "png";
function ad(e, t) {
	return id(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function od(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var sd = (e) => String(e).padStart(2, "0"), cd = (e, t) => `Pasted image ${sd(e.getHours())}.${sd(e.getMinutes())}.${sd(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function ld(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function ud(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function dd(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var fd = (e) => {
	e.width = 0, e.height = 0;
};
async function pd(e, t = e.name) {
	if (nd(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || td(t) === "gif" ? { thumb: e } : {}
	};
	if (!rd(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await ld(e);
		let { img: i } = n, { width: a, height: o } = ed(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = ad(e);
		if (l === "image/png") {
			let t = dd(s, a, o, !1), n = await ud(t, "image/png");
			fd(t), l = ad(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = dd(s, a, o, !0);
			c = await ud(e, "image/jpeg", $u), fd(e);
		}
		let u = ed(a, o, 192), d = dd(s, u.width, u.height, !0), f = await ud(d, "image/jpeg", .8).catch(() => void 0);
		return fd(d), {
			blob: c,
			name: od(t, l),
			encoded: !0,
			...f ? { thumb: f } : {}
		};
	} catch {
		return {
			blob: e,
			name: t,
			encoded: !1
		};
	} finally {
		r?.close(), n && (n.img.src = "", URL.revokeObjectURL(n.url));
	}
}
// src/web/conversation/attachments/upload.ts
var md = [1e3, 3e3], hd = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, gd = "the viewer couldn't be reached", _d = "attaching isn't available here";
function vd(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: _d,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && hd[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var yd = (e) => e instanceof DOMException && e.name === "AbortError", bd = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function xd(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: _d,
		retryable: !1,
		unavailable: !0
	};
	for (let i = 0;; i++) {
		let a;
		try {
			let i = await e.upload(`attachments?name=${encodeURIComponent(n)}`, t, {
				signal: r.signal,
				onProgress: r.onProgress
			}), o = await i.json().catch(() => ({}));
			if (i.status === 201 || i.ok && typeof o.id == "string") return {
				ok: !0,
				att: o
			};
			a = vd(i.status, o);
		} catch (e) {
			if (yd(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: gd,
				retryable: !0
			};
		}
		if (!a.retryable || i >= md.length) return a;
		try {
			await bd(md[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var Sd = 8e3, Cd = {
	prepare: pd,
	upload: xd,
	storage: () => {
		try {
			return sessionStorage;
		} catch {
			return;
		}
	},
	objectUrl: (e) => URL.createObjectURL(e),
	revoke: (e) => URL.revokeObjectURL(e),
	now: () => /* @__PURE__ */ new Date()
}, [wd, Td] = Ht({ chips: [] }), Ed = () => wd.chips, [Dd, Od] = S([]), [kd, Ad] = S(""), [jd, Md] = S(!1), [Nd, Pd] = S(null), [Fd, Id] = S(!1), X = /* @__PURE__ */ new Map(), Ld, Rd, zd = 0, Bd = !1, Vd;
function Hd(e) {
	e && !Nd() && Pd(e);
}
var Ud = () => {
	let e = Nd();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, Wd = () => Fd() && Ud() && !jd(), Gd = () => wd.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), Kd = () => wd.chips.length, qd = () => wd.chips.some((e) => e.state === "preparing" || e.state === "uploading"), Jd = () => wd.chips.some((e) => e.state === "failed"), Yd = !1;
function Xd(e) {
	Yd = !Yd, Ad(Yd ? e : `${e}\u00a0`);
}
var Zd = (e, t) => Td("chips", (t) => t.key === e, t), Qd = (e) => wd.chips.find((t) => t.key === e), $d = () => Rd ? `mdp:att:${Rd}` : void 0;
function ef() {
	let e = $d(), t = Cd.storage();
	if (!e || !t) return;
	let n = wd.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function tf(e) {
	clearTimeout(Vd), Od(e), e.length && (Vd = setTimeout(() => Od([]), Sd));
}
var nf = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, rf = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), af = /* @__PURE__ */ new Set([
	"doc",
	"docx",
	"xls",
	"xlsx",
	"ppt",
	"pptx",
	"odt",
	"ods",
	"odp",
	"key",
	"numbers",
	"pages",
	"rtf"
]), of = /* @__PURE__ */ new Set([
	"dmg",
	"iso",
	"img",
	"exe",
	"msi",
	"pkg",
	"deb",
	"rpm",
	"apk",
	"ipa",
	"app",
	"dll",
	"so",
	"dylib",
	"bin",
	"class",
	"jar"
]), sf = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), cf = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function lf(e) {
	let t = nf(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || sf.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || cf.has(t)) return "audio can't be attached";
	if (rf.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (af.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (of.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !rd(e)) return "larger than the 20 MB limit";
}
var uf = (e) => rd(e) || e.type === "image/gif" || nf(e.name) === "gif" ? "image" : e.type === "application/pdf" || nf(e.name) === "pdf" ? "pdf" : "text";
function df(e, t = {}) {
	if (!Wd()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - wd.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = lf(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++zd}`, l = t.pasted && (s.type.startsWith("image/") || rd(s)) ? cd(Cd.now(), s.type) : s.name || "file";
		X.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: uf(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), D(() => {
		o.length && Td("chips", (e) => [...e, ...o]), (n.length || a) && tf(n);
	}), o.length && Xd(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), ff(), a;
}
function ff() {
	if (!Ld) return;
	if (!Bd) {
		let e = wd.chips.find((e) => e.state === "preparing" && X.get(e.key)?.file);
		e && pf(e.key);
	}
	let e = [...X.values()].filter((e) => e.running).length;
	for (let t of wd.chips) {
		if (e >= 3) break;
		let n = X.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (mf(t.key), e++);
	}
}
async function pf(e) {
	let t = X.get(e), n = Qd(e);
	if (!t?.file || !n) return;
	Bd = !0;
	let r = t.file, i;
	try {
		i = await Cd.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (Bd = !1, X.get(e) !== t) ff();
	else {
		if (t.file = void 0, i.blob.size > 20971520) gf(e), tf([...Dd(), `${n.name} — larger than the 20 MB limit`]), Xd(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			Zd(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: Cd.objectUrl(i.thumb) } : {}
			});
		}
		ff();
	}
}
async function mf(e) {
	let t = X.get(e), n = Qd(e);
	if (!t?.prep || !n || !Ld) return;
	t.running = !0, t.ctrl = new AbortController(), Zd(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await Cd.upload(Ld, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			X.get(e) === t && Zd(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			X.get(e) === t && Zd(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, X.get(e) !== t || "aborted" in r) {
		ff();
		return;
	}
	let i = Qd(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, Zd(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), ef(), Xd(`${n.name} uploaded`), n.kind === "image" && !Qd(e)?.thumb && vf(e, n.id);
	} else r.unavailable && Md(!0), r.retryable || (t.prep = void 0), Zd(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), Xd(`${i} failed: ${r.reason}`);
	ff();
}
function hf(e) {
	let t = Qd(e), n = X.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !jd() && (Zd(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), Xd(`${t.name} retrying`), ff());
}
function gf(e) {
	let t = Qd(e);
	return X.get(e)?.ctrl?.abort(), X.delete(e), t?.thumb && Cd.revoke(t.thumb), Td("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function _f(e) {
	let t = gf(e);
	t && (ef(), Xd(`${t.name} removed`), ff());
}
async function vf(e, t, n = !1) {
	if (Ld) try {
		let r = await Ld.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && Qd(e) && (gf(e), ef());
			return;
		}
		if (!r.ok) return;
		let i = Qd(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		Qd(e) && !Qd(e).thumb && Zd(e, { thumb: Cd.objectUrl(a) });
	} catch {}
}
function yf(e, t = !1) {
	let n = 10 - wd.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !wd.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++zd}`;
		return X.set(t, {}), {
			key: t,
			name: e.name,
			kind: e.kind,
			size: e.size,
			state: "ready",
			sent: e.size,
			total: e.size,
			att: { ...e }
		};
	});
	if (r.length) {
		Td("chips", (e) => [...e, ...r]), ef();
		for (let e of r) (t || e.kind === "image") && vf(e.key, e.att.id, t);
	}
}
function bf() {
	let e = $d(), t = Cd.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && yf(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function xf(e, t) {
	Id(typeof t.upload == "function"), (Rd !== e || Ld !== t) && (Rd !== void 0 && Cf(), Rd = e, Ld = t, bf());
}
function Sf() {
	D(() => {
		for (let e of [...wd.chips]) gf(e.key);
	}), ef();
}
function Cf() {
	for (let e of X.values()) e.ctrl?.abort();
	for (let e of wd.chips) e.thumb && Cd.revoke(e.thumb);
	X.clear(), clearTimeout(Vd), D(() => {
		Td("chips", []), Od([]), Ad(""), Md(!1), Pd(null), Id(!1);
	}), Ld = void 0, Rd = void 0, Bd = !1;
}
function wf(e) {
	return e.state === "uploading" ? `uploading ${Tf(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var Tf = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, [Ef, Df] = S(""), [Of, kf] = S(!1), [Af, jf] = S(!1), [Mf, Nf] = S(null), [Pf, Ff] = S(null), [If, Lf] = S(!1), [Rf, zf] = S([]), Bf = (e) => {
	zf((t) => t.filter((t) => t.id !== e));
}, Vf, Hf, Uf = 0, Wf = "", Gf = null, Kf, qf = (e) => {
	Kf = e;
}, Jf = (e, t = {}) => Hf.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), Yf = () => !$f() && !!Vf?.state.prompt?.reachable, Xf = () => !!Vf?.state.prompt?.ops.steer, Zf;
function Qf(e, t) {
	Vf = e, Hf = t, Zf?.(), Zf = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && Kd() ? n.length : 0;
		D(() => {
			zf((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !Ef().trim() && (Df(e.text), jf(!1)), n.length && !r && yf(n);
		});
	}), e.onDraft((e) => {
		ep(!1), Mf() || Gf !== null || (Of() ? e.rev <= Uf || (e.text === Ef() ? (Uf = e.rev, Wf = e.text, jf(!1)) : jf(!0)) : e.rev >= Uf && D(() => {
			Uf = e.rev, Wf = e.text, Df(e.text), jf(!1);
		}));
	});
}
var [$f, ep] = S(!1);
function tp(e) {
	return e === 404 && (ep(!0), !0);
}
async function np() {
	if (!Vf) return;
	let e;
	try {
		e = await Jf("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		tp(e.status);
		return;
	}
	let t = await e.json();
	Mf() || D(() => {
		Ef() === Wf ? (Uf = t.rev, Wf = t.text, Df(t.text), jf(!1)) : t.text === Wf ? Uf = t.rev : jf(!0);
	});
}
async function rp(e = !1) {
	if (!Vf || If() || Mf() && !e) return;
	let t = e ? Mf().mine : Ef();
	if (e || t !== Wf && Gf !== t) {
		Gf = t;
		try {
			let n = await Jf("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? Mf().rev : Uf,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				Uf = r.rev, Wf = t, Df(t), Nf(null), jf(!1), Ff(null);
			}) : n.status === 409 ? D(() => {
				Df(t), Nf({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), jf(!1);
			}) : tp(n.status) || Ff(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			Ff("Could not save the draft: the viewer is not reachable.");
		} finally {
			Gf = null;
		}
	}
}
var ip = () => rp(!0);
function ap() {
	let e = Mf();
	e && D(() => {
		Uf = e.rev, Wf = e.theirs, Df(e.theirs), Nf(null), jf(!1);
	});
}
var op = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, sp = (e) => e.trimStart().startsWith("/");
function cp() {
	return Kd() ? Jd() ? "Remove or retry the failed attachment to send" : sp(Ef()) ? "Commands can't take attachments" : null : null;
}
var lp = () => !!Ef().trim() || Kd() > 0, [up, dp] = S(null);
async function fp(e) {
	if (!Vf || If() || e === "steer" && !Xf()) return;
	let t = Ef(), n = Kd();
	if (!t.trim() && !n || cp()) return;
	if (n && qd()) {
		dp(e);
		return;
	}
	dp(null);
	let r = Gd();
	Lf(!0), Ff(null);
	try {
		let n = await Jf("submit", {
			method: "POST",
			body: JSON.stringify(r.length ? {
				text: t,
				mode: e,
				attachments: r
			} : {
				text: t,
				mode: e
			})
		}), i = await n.json().catch(() => ({}));
		n.ok ? D(() => {
			Uf = i.rev ?? Uf, Wf = i.text ?? "", Df(Wf), Nf(null), jf(!1), r.length && Sf();
		}) : i.reason && i.message ? Ff(String(i.message)) : Ff(`${op[i.error] ?? `Failed (${n.status})`}${i.message ? `: ${i.message}` : ""}`);
	} catch {
		Ff("Could not send: the viewer is not reachable.");
	} finally {
		Lf(!1);
	}
}
function pp() {
	Kf?.focus();
}
function mp(e, t) {
	Df(e), Kf && (Kf.value !== e && (Kf.value = e), Kf.setSelectionRange(t, t));
}
function hp() {
	let e = () => !!Kf && document.activeElement === Kf, t = () => {
		e() && (document.hidden ? rp() : np());
	}, n = () => {
		e() && rp();
	}, r = () => {
		e() && np();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function gp() {
	D(() => {
		Df(""), kf(!1), jf(!1), Nf(null), Ff(null), Lf(!1), ep(!1), zf([]), dp(null);
	}), Cf(), Zf?.(), Zf = void 0, Vf = void 0, Hf = void 0, Kf = void 0, Uf = 0, Wf = "", Gf = null;
}
// src/web/conversation/asks/state.ts
var [_p, vp] = S(!1), [yp, bp] = S(null), [xp, Sp] = S(!1), [Cp, wp] = S(null), [Tp, Ep] = S(null), [Dp, Op] = S(/* @__PURE__ */ new Set()), [kp, Ap] = S(), jp, Mp = "desktop", Np = /* @__PURE__ */ new Map(), Pp = 1500, Fp = () => (kp()?.state.asks ?? []).filter((e) => !Dp().has(e.id)), Ip = () => {
	let e = Fp();
	return e.find((e) => e.id === Tp()) ?? e[0];
}, Lp = () => ({
	i: Math.max(0, Fp().findIndex((e) => e.id === Ip()?.id)),
	n: Fp().length
});
function Rp() {
	Fp().length && (wp(null), vp(!0));
}
function zp(e) {
	return Fp().some((t) => t.id === e) ? (Ep(e), Rp(), !0) : !1;
}
function Bp() {
	vp(!1), bp(null), wp(null);
}
function Vp(e) {
	let t = Fp(), n = t[(t.findIndex((e) => e.id === Ip()?.id) + e + t.length) % t.length];
	n && (Ep(n.id), wp(null));
}
var Hp = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function Up(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${Hp[e.by]}`;
}
function Wp(e, t, n = "desktop") {
	Ap(e), Mp = n, jp = t, T(() => {
		for (let t of e.state.asks) Np.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = _p() && Ip()?.id === e.id ? Np.get(e.id) : void 0;
		Np.delete(e.id), t && e.by !== Mp ? (bp({
			ask: t,
			note: Up(e)
		}), setTimeout(() => {
			yp()?.ask.id === e.id && (bp(null), Fp().length || vp(!1));
		}, Pp)) : Fp().length || vp(!1);
	});
	return () => {
		r(), Ap(void 0), jp = void 0, Np.clear(), vp(!1), bp(null), Op(/* @__PURE__ */ new Set()), Ep(null);
	};
}
var Gp = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function Kp(e, t) {
	if (jp && !xp()) {
		Sp(!0), wp(null);
		try {
			let n = await jp.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: Mp
				})
			});
			n.ok ? (Op(/* @__PURE__ */ new Set([...Dp(), e.id])), Fp().length === 0 ? Bp() : wp(null)) : wp(Gp[n.status] ?? `Failed (${n.status}).`);
		} catch {
			wp("Could not send: the viewer is not reachable.");
		} finally {
			Sp(!1);
		}
	}
}
// src/web/conversation/steps.ts
var qp = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, Jp = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, Yp = 0, Xp = null;
function Zp() {
	Yp++, Xp = null;
}
var Qp = (e, t) => [...e.querySelectorAll(qp[t])], $p = (e) => !!e && e.dataset.ready === "true";
function em(e, t, n) {
	Xp = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (Pn(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== Yp || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function tm(e, t, n) {
	let r = ++Yp, i = Wr() + 6, a = Fn();
	if (!a) return;
	let o = Math.min(Math.max(1, G() || 1), a), s = (e) => Gr(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = Gr(o);
	if (c && c.dataset.mounted === "true" && !$p(c) && await Kr(() => $p(c), 3e3, () => r !== Yp), r === Yp) {
		if ($p(c)) {
			let e = Qp(c, t), a = n > 0 ? e.find((e) => e !== Xp && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== Xp && e.getBoundingClientRect().top < i - 2);
			if (a) return em(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = Jp(e[s - 1], t);
			if (a === 0) continue;
			An(s, { align: "start" });
			let o = await Kr(() => {
				let e = Gr(s);
				return $p(e) && Qp(e, t).length >= a ? e : null;
			}, 6e3, () => r !== Yp);
			if (r !== Yp) return;
			let c = o ?? Gr(s), l = c ? Qp(c, t) : [];
			if (l.length) return em(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/shared/controls-protocol.ts
var nm = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], rm = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], im = (e) => rm.indexOf(e), am = (e) => e === "bypassPermissions" || e === "auto";
function om(e, t, n, r) {
	if (n === "waiting") return {
		ok: !1,
		reason: "waiting"
	};
	if (e === t) return {
		ok: !0,
		via: []
	};
	if (!r.includes(t) && n !== "idle") return {
		ok: !1,
		reason: "mode_unavailable"
	};
	let i = nm.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(im(e), im(t));
	return o.every((e) => im(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var sm = {
	plan: {
		name: "Plan",
		short: "Plan",
		desc: "Claude explores and proposes; it changes nothing.",
		cls: "mode-plan"
	},
	default: {
		name: "Default",
		short: "Default",
		desc: "Claude asks before edits and commands.",
		cls: "mode-default"
	},
	acceptEdits: {
		name: "Accept edits",
		short: "Edits",
		desc: "File edits go through without asking.",
		cls: "mode-edits"
	},
	auto: {
		name: "Auto",
		short: "Auto",
		desc: "Claude decides what is safe to run without asking.",
		cls: "mode-auto"
	},
	bypassPermissions: {
		name: "Bypass permissions",
		short: "Bypass",
		desc: "Claude runs every tool without asking.",
		cls: "mode-bypass"
	}
}, cm = rm, lm = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function um(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: lm.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: lm.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: lm.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: lm.planOnly
	};
	let o = om(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? lm.waiting : lm.busy
	};
}
var dm = (e) => e == null ? "" : String(e);
function fm(e) {
	let t = dm(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var pm = "Model and effort are saved as your default for new sessions, as in the terminal.";
function mm(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return lm.busy;
		case "confirm_required": return `${t.target ? sm[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? sm[t.target].name : "that mode"}.${t.reported ? ` The mode is ${sm[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return lm.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [hm, gm] = S(), _m, vm = "desktop", [Z, ym] = Ht({}), [bm, xm] = S(null), Sm, Cm = 8e3;
function wm(e) {
	clearTimeout(Sm), xm(e), e && (Sm = setTimeout(() => xm(null), Cm));
}
var Tm = () => wm(null), [Em, Dm] = S(!1), [Om, km] = S(null), [Am, jm] = S(null), Mm = () => !!Om() || !!Am();
function Nm(e, t, n) {
	gm(e), _m = t, vm = n;
}
var Pm = () => hm()?.state.controls ?? null, Fm = () => {
	let e = Pm();
	return e?.available ? e.state : void 0;
}, Im = () => !!Fm(), Lm = () => !!Fm()?.turn || !!hm()?.state.index?.working, Rm = () => !!Pm()?.available && Lm(), zm = 0, Bm = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++zm).toString(36)}`;
async function Vm(e, t) {
	if (!_m) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await _m.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": Bm()
			}
		});
	} catch {
		return {
			ok: !1,
			code: "network"
		};
	}
	let r = await n.json().catch(() => ({}));
	return n.ok ? {
		ok: !0,
		body: r
	} : n.status === 404 ? {
		ok: !1,
		code: "unavailable",
		status: 404
	} : {
		ok: !1,
		code: typeof r.error == "string" ? r.error : "http",
		status: n.status,
		message: typeof r.message == "string" ? r.message : void 0,
		state: r.state
	};
}
var Hm = (e) => {
	e && hm()?.applyControlsState(e);
};
async function Um() {
	if (Z.stop || !Rm()) return null;
	D(() => {
		ym("stop", !0), Dm(!0);
	});
	let e = await Vm("stop", { from: vm });
	return D(() => {
		ym("stop", void 0), e.ok ? (wm(null), e.body.result === "idle" && Dm(!1)) : (Dm(!1), wm({
			key: "stop",
			text: `Could not stop: ${mm(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function Wm(e, t, n) {
	let r = e.key;
	if (Z[r] !== void 0) return !1;
	t();
	let i = await Vm("controls", {
		...e,
		from: vm
	});
	return D(() => {
		i.ok ? Hm(i.body.state) : Hm(i.state), ym(r, void 0), i.ok ? wm(null) : wm({
			key: r,
			text: mm(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function Gm(e, t = !1) {
	let n = Fm()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : Wm({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => ym("mode", {
		from: n,
		to: e
	}), e);
}
var Km = (e) => Wm({
	key: "model",
	value: e
}, () => ym("model", e)), qm = (e) => Wm({
	key: "effort",
	value: e
}, () => ym("effort", e)), Jm = (e) => Wm({
	key: "thinking",
	value: e
}, () => ym("thinking", e));
function Ym(e, t) {
	return !Im() || e === "mode" && Fm().mode.switchable === "no" ? !1 : (jm(null), km({
		kind: e,
		anchor: t
	}), !0);
}
var Xm = () => {
	km(null);
}, Zm = [], Qm = (e) => {
	Zm.push(e);
};
function $m() {
	for (let e of Zm) e();
	D(() => {
		ym(Kt({})), wm(null), Dm(!1), km(null), jm(null), gm(void 0);
	}), _m = void 0, vm = "desktop";
}
// src/web/conversation/keys.ts
var eh = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, th = 1700, nh = 2400, rh = 84, ih = 0, ah = !1, oh = 0, sh = 0, ch = null, lh = 0, uh = 0, dh = 0, fh = [], ph = () => document.documentElement.scrollHeight - window.innerHeight;
function mh(e) {
	let t = e + lh, n = Math.round(t);
	lh = t - n, n !== 0 && (Pn(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function hh(e) {
	uh = 0;
	let t = Math.min(.05, Math.max(.001, (e - dh) / 1e3));
	if (dh = e, ih) {
		oh = Math.min(th, oh + nh * t);
		let e = oh * t;
		ah || (e = Math.min(e, sh)), sh = Math.max(0, sh - e), mh(ih * e), !ah && sh <= 0 && (ih = 0, oh = 0);
	}
	if (ch !== null) {
		let e = ch - window.scrollY;
		mh(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(ch - window.scrollY) < 1 && (ch = null);
	}
	(ih || ch !== null) && (uh = requestAnimationFrame(hh));
}
function gh() {
	uh ||= (dh = performance.now(), requestAnimationFrame(hh));
}
function _h() {
	ih = 0, ah = !1, oh = 0, sh = 0, ch = null, lh = 0, fh.length = 0, cancelAnimationFrame(uh), uh = 0;
}
function vh(e, t) {
	fh.includes(e) || fh.push(e), ih === t && ah || (oh = 0, lh = 0), ih = t, ah = !0, sh = rh, ch = null, gh();
}
function yh(e) {
	let t = fh.indexOf(e);
	if (t < 0) return;
	fh.splice(t, 1);
	let n = fh.at(-1);
	n ? ih = n === "j" ? 1 : -1 : ah = !1;
}
function bh(e) {
	ih = 0, ah = !1, ch = Math.min(Math.max(0, (ch ?? window.scrollY) + e), Math.max(0, ph())), gh();
}
function xh() {
	let e = G();
	e && ((Gr(e)?.getBoundingClientRect().top ?? 0) < Hr() + 6 - 4 ? An(e, { align: "start" }) : e > 1 && An(e - 1, { align: "start" }));
}
function Sh() {
	let e = G();
	e && (e >= Fn() ? jn() : An(e + 1, { align: "start" }));
}
var Ch = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, wh = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function Th(e) {
	let t = (t) => {
		if (t.isComposing || sn() || _p() || Mm()) return;
		if (eh(t)) {
			t.preventDefault(), Rm() && Um();
			return;
		}
		if (K()) {
			if (t.ctrlKey || t.metaKey || t.altKey || Ch(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Dr()) : t.key === "F" && !t.repeat && (t.preventDefault(), dn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), xi();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || Ch(t.target) || t.key === " " && wh(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || Zp(), i) {
			case "h":
			case "ArrowLeft":
				r(), _h(), xh();
				break;
			case "l":
			case "ArrowRight":
				r(), _h(), Sh();
				break;
			case "j":
				r(), vh("j", 1);
				break;
			case "k":
				r(), vh("k", -1);
				break;
			case "d":
				r(), bh(window.innerHeight / 2);
				break;
			case "u":
				r(), bh(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - Wr() - 24);
				bh(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), _h(), An(1, { align: "start" }));
				break;
			case "G":
				n && (r(), _h(), jn());
				break;
			case "t":
				n && (r(), Zt(!Xt()));
				break;
			case "f":
				n && (r(), _h(), Nn());
				break;
			case "e":
				n && (r(), on());
				break;
			case "w":
				n && (r(), Dr());
				break;
			case "F":
				n && (r(), dn());
				break;
			case "H":
				n && (r(), jr());
				break;
			case "a":
				n && Fp().length && (r(), Rp());
				break;
			case "i":
				n && (r(), pp());
				break;
			case "m":
				n && Im() && (r(), Ym("mode", q().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && Im() && (r(), Ym("model", q().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), xi());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && tm(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && tm(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && tm(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && tm(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "Escape": fn() && (r(), Si());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && yh(e.key);
	}, r = () => {
		ch = null, Zp();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", _h), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", _h), () => {
		_h(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", _h), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", _h);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var Eh = /*#__PURE__*/ R("<span class=ctl-spin aria-hidden=true>"), Dh = /*#__PURE__*/ R("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), Oh = /*#__PURE__*/ R("<span data-testid=mode-chip><span class=ctl-chip-text>"), kh = /*#__PURE__*/ R("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), Ah = /*#__PURE__*/ R("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), jh = /*#__PURE__*/ R("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), Mh = /*#__PURE__*/ R("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function Nh(e) {
	return L(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return N(mo, { size: t });
			case "acceptEdits": return N(go, { size: t });
			case "auto": return N(_o, { size: t });
			case "bypassPermissions": return N(vo, { size: t });
			default: return N(ho, { size: t });
		}
	});
}
var Ph = () => Z.mode?.from ?? Fm().mode.value, Fh = (e) => e.preventDefault(), Ih = (e, t) => {
	Om()?.kind === e ? km(null) : Ym(e, t);
};
function Lh(e) {
	let t = () => sm[Ph()], n = (t) => e.short ? sm[t].short : sm[t].name, r = () => Z.mode ? `${n(Z.mode.from)} → ${n(Z.mode.to)}` : n(Ph()), i = () => Fm().mode.switchable === "no";
	return N(F, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = Oh(), n = e.firstChild;
				return U(e, N(Nh, { get mode() {
					return Ph();
				} }), n), U(n, r), w((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = Ph(), a = lm.no;
					return r !== n.e && Xe(e, n.e = r), i !== n.t && B(e, "data-mode", n.t = i), a !== n.a && B(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = Dh(), n = e.firstChild;
			return e.$$click = (e) => Ih("mode", e.currentTarget), e.$$mousedown = Fh, e.$$pointerdown = Fh, U(e, N(Nh, { get mode() {
				return Ph();
			} }), n), U(n, r), U(e, N(F, {
				get when() {
					return Z.mode;
				},
				get fallback() {
					return N(yo, {});
				},
				get children() {
					return Eh();
				}
			}), null), w((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!Z.mode, a = Ph(), o = Om()?.kind === "mode", s = Z.mode ? "true" : void 0, c = `Permission mode: ${Z.mode ? `switching from ${sm[Z.mode.from].name} to ${sm[Z.mode.to].name}` : t().name}`;
				return r !== n.e && Xe(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && B(e, "data-mode", n.a = a), o !== n.o && B(e, "aria-expanded", n.o = o), s !== n.i && B(e, "aria-busy", n.i = s), c !== n.n && B(e, "aria-label", n.n = c), n;
			}, {
				e: void 0,
				t: void 0,
				a: void 0,
				o: void 0,
				i: void 0,
				n: void 0
			}), e;
		}
	});
}
function Rh() {
	let e = () => Fm(), t = () => !!e().effort.pending && e().effort.pending !== dm(e().effort.value), n = () => Z.model !== void 0 || Z.effort !== void 0 || Z.thinking !== void 0;
	return (() => {
		var r = jh(), i = r.firstChild;
		return r.$$click = (e) => Ih("model", e.currentTarget), r.$$mousedown = Fh, r.$$pointerdown = Fh, U(i, () => fm(e())), U(r, N(F, {
			get when() {
				return t();
			},
			get children() {
				var e = kh();
				return U(e, N(bo, {})), e;
			}
		}), null), U(r, N(F, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = Ah();
				return U(e, N(So, {})), e;
			}
		}), null), U(r, N(F, {
			get when() {
				return n();
			},
			get fallback() {
				return N(yo, {});
			},
			get children() {
				return Eh();
			}
		}), null), w((i) => {
			var a = !!n(), o = Om()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${fm(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && B(r, "aria-expanded", i.t = o), s !== i.a && B(r, "aria-busy", i.a = s), c !== i.o && B(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function zh() {
	let e = () => sm[Ph()];
	return (() => {
		var t = Mh(), n = t.firstChild;
		return t.$$click = (e) => Ih("mode", e.currentTarget), t.$$mousedown = Fh, t.$$pointerdown = Fh, U(n, N(Nh, {
			get mode() {
				return Ph();
			},
			size: 14
		})), w((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!Z.mode, a = Ph(), o = Fm().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && Xe(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && B(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && B(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
z([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var Bh = /*#__PURE__*/ R("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), Vh = /*#__PURE__*/ R("<kbd>"), Hh = /*#__PURE__*/ R("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span>"), Uh = (e) => e ? "⌘." : "Ctrl+.";
function Wh(e) {
	let t = (e) => e.preventDefault();
	return N(F, {
		get when() {
			return Rm();
		},
		get children() {
			return N(F, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = Hh(), r = n.firstChild;
						return n.$$click = () => void Um(), n.$$mousedown = t, U(n, N(po, {}), r), U(r, () => Em() ? "Stopping…" : "Stop"), U(n, N(F, {
							get when() {
								return !Em();
							},
							get children() {
								var t = Vh();
								return U(t, () => Uh(e.isMac)), t;
							}
						}), null), w((t) => {
							var r = Em(), i = Em() ? "true" : void 0, a = `Stop Claude's turn (${Uh(e.isMac)})`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && B(n, "aria-busy", t.t = i), a !== t.a && B(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = Bh(), n = e.firstChild;
					return e.$$click = () => void Um(), e.$$mousedown = t, e.$$pointerdown = t, U(n, N(po, { size: 14 })), w((t) => {
						var n = Em(), r = Em() ? "true" : void 0, i = Em() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && B(e, "aria-busy", t.t = r), i !== t.a && B(e, "aria-label", t.a = i), t;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), e;
				}
			});
		}
	});
}
z([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var Gh = /*#__PURE__*/ R("<div class=ctl-backdrop data-testid=ctl-backdrop>"), Kh = /*#__PURE__*/ R("<div role=menu tabindex=-1>"), qh = !1, Jh = () => q().querySelector(".composer textarea");
function Yh(e, t) {
	qh ? (qh = !1, pp()) : Zh(e, t)?.focus();
}
var Xh = (e) => [...e.querySelectorAll("[data-item]")];
function Zh(e, t) {
	return t?.isConnected ? t : q().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function Qh(e) {
	let t, n = Om()?.anchor, r = (t) => {
		Xm(), (t || qh) && Yh(e.kind, n);
	}, i = () => {
		if (Hn() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - i.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(i.left - r.left, window.innerWidth - 8 - a - r.left)))}px`;
	};
	if (Hn()) {
		let e = Jh();
		qh = !!e && document.activeElement === e, qh && e.blur();
	} else qh = !1;
	A(() => {
		i();
		let e = Xh(t);
		(e.find((e) => e.getAttribute("aria-checked") === "true") ?? e[0] ?? t).focus();
		let a = (e) => {
			let i = e.target;
			t.contains(i) || n?.contains(i) || i.classList?.contains("ctl-backdrop") || r(!1);
		};
		document.addEventListener("pointerdown", a, !0), window.addEventListener("resize", i), j(() => {
			document.removeEventListener("pointerdown", a, !0), window.removeEventListener("resize", i);
		});
	});
	let a = (e) => {
		e.stopPropagation();
		let n = Xh(t), i = n.indexOf(document.activeElement), a = (t) => {
			e.preventDefault(), n[(t + n.length) % n.length]?.focus();
		};
		switch (e.key) {
			case "ArrowDown": return a(i + 1);
			case "ArrowUp": return a(i < 0 ? n.length - 1 : i - 1);
			case "Home": return a(0);
			case "End": return a(n.length - 1);
			case "Escape": return e.preventDefault(), r(!0);
			case "Tab": return r(!1);
		}
	};
	return [N(F, {
		get when() {
			return Hn();
		},
		get children() {
			var e = Gh();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = Kh();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? H(r, n) : t = n, U(n, () => e.children), w((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && Xe(n, t.e = r), i !== t.t && B(n, "aria-label", t.t = i), a !== t.a && B(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
z(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var $h = /*#__PURE__*/ R("<span class=ctl-opt-check>"), eg = /*#__PURE__*/ R("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), tg = /*#__PURE__*/ R("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), ng = /*#__PURE__*/ R("<div class=ctl-group-title>Permission mode"), rg = /*#__PURE__*/ R("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), ig = /*#__PURE__*/ R("<span class=ctl-confirm-session>"), ag = /*#__PURE__*/ R("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function og(e) {
	let t = () => Fm(), n = () => um(t(), e.mode, !!Z.mode), r = () => sm[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = eg(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, B(t, "aria-describedby", a), U(o, N(Nh, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), B(s, "id", a), U(c, () => r().name), U(l, () => r().desc), U(s, N(F, {
			get when() {
				return n().reason ?? (e.unseen ? lm.unseen : void 0);
			},
			children: (e) => (() => {
				var t = tg();
				return U(t, e), t;
			})()
		}), null), U(t, N(F, {
			get when() {
				return i();
			},
			get children() {
				var e = $h();
				return U(e, N(xo, {})), e;
			}
		}), null), w((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && Xe(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && B(t, "data-testid", a.o = l), u !== a.i && B(t, "aria-checked", a.i = u), d !== a.n && B(t, "aria-disabled", a.n = d), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0
		}), t;
	})();
}
function sg() {
	let e = () => Fm(), t = () => cm.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => cm.filter((e) => !t().includes(e)), r = Om()?.anchor, i = (t) => {
		t === e().mode.value ? (Xm(), Yh("mode", r)) : am(t) ? (Xm(), jm(t)) : (Xm(), Yh("mode", r), Gm(t));
	};
	return [
		ng(),
		N(P, {
			get each() {
				return t();
			},
			children: (e) => N(og, {
				mode: e,
				pick: i
			})
		}),
		N(F, {
			get when() {
				return n().length;
			},
			get children() {
				return [rg(), N(P, {
					get each() {
						return n();
					},
					children: (e) => N(og, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var cg = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function lg(e) {
	let t = Am(), n = sm[t], r, i, a = (e) => {
		jm(null), Yh("mode"), e && Gm(t, !0);
	};
	A(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return j(() => {
		Am() === t && jm(null);
	}), N(pt, {
		get mount() {
			return q();
		},
		get children() {
			var s = ag(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), U(l, N(Nh, {
				mode: t,
				size: 16
			}), u), U(l, () => n.name.toLowerCase(), d), U(f, N(F, {
				get when() {
					return e.title;
				},
				get children() {
					var t = ig();
					return U(t, () => e.title), t;
				}
			}), null), U(f, () => cg[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? H(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? H(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), U(m, () => n.short, null), w(() => Xe(l, n.cls)), s;
		}
	});
}
z([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var ug = /*#__PURE__*/ R("<span class=ctl-opt-desc>"), dg = /*#__PURE__*/ R("<span class=ctl-opt-reason>"), fg = /*#__PURE__*/ R("<span class=ctl-spin aria-hidden=true>"), pg = /*#__PURE__*/ R("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), mg = /*#__PURE__*/ R("<span class=ctl-opt-check>"), hg = /*#__PURE__*/ R("<div class=ctl-group-title id=ctl-g-model>Model"), gg = /*#__PURE__*/ R("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), _g = /*#__PURE__*/ R("<span class=ctl-group-note> · now "), vg = /*#__PURE__*/ R("<div class=ctl-group-title id=ctl-g-effort>Effort"), yg = /*#__PURE__*/ R("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), bg = /*#__PURE__*/ R("<div class=ctl-foot data-testid=model-default-note>"), xg = /*#__PURE__*/ R("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), Sg = /*#__PURE__*/ R("<div class=ctl-group-title>Thinking"), Cg = /*#__PURE__*/ R("<span class=ctl-opt-reason data-testid=thinking-locked>"), wg = /*#__PURE__*/ R("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), Tg = /*#__PURE__*/ R("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function Eg(e) {
	return (() => {
		var t = pg(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, U(r, () => e.label), U(n, N(F, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = ug();
				return U(t, () => e.sub), t;
			}
		}), null), U(n, N(F, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = dg();
				return U(t, () => e.reason), t;
			}
		}), null), U(t, N(F, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return N(F, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = mg();
						return U(e, N(xo, {})), e;
					}
				});
			},
			get children() {
				return fg();
			}
		}), null), w((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && B(t, "data-testid", n.a = a), o !== n.o && B(t, "aria-checked", n.o = o), s !== n.i && B(t, "aria-disabled", n.i = s), c !== n.n && B(t, "aria-busy", n.n = c), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0
		}), t;
	})();
}
function Dg() {
	let e = () => Fm(), t = () => e().effort.pending && e().effort.pending !== dm(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		hg(),
		(() => {
			var t = gg();
			return U(t, N(P, {
				get each() {
					return e().model.options;
				},
				children: (t) => N(Eg, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return L(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || Z.model !== void 0;
					},
					get reason() {
						return L(() => !!e().model.locked)() ? lm.locked : void 0;
					},
					get busy() {
						return Z.model === t;
					},
					onPick: () => {
						t !== e().model.value && Km(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = vg();
			return r.firstChild, U(r, N(F, {
				get when() {
					return n();
				},
				get children() {
					var t = _g();
					return t.firstChild, U(t, () => String(e().effort.value), null), t;
				}
			}), null), U(r, N(F, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = xg(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, U(n, () => dm(e().effort.value) || "—", r), U(n, t, i), U(n, N(bo, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = yg();
			return U(n, N(P, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => N(Eg, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return Z.effort !== void 0;
					},
					get busy() {
						return Z.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && qm(n);
					}
				})
			})), n;
		})(),
		N(F, {
			get when() {
				return e().thinking;
			},
			children: (e) => [Sg(), (() => {
				var t = wg(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && Z.thinking === void 0 && Jm(!e().value);
				}, U(r, () => e().value ? "on" : "off", null), U(n, N(F, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = Cg();
						return U(e, () => lm.locked), e;
					}
				}), null), U(t, N(F, {
					get when() {
						return Z.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = Tg();
							return w(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return fg();
					}
				}), null), w((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || Z.thinking !== void 0 ? "true" : void 0, o = Z.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && B(t, "aria-checked", n.t = i), a !== n.a && B(t, "aria-disabled", n.a = a), o !== n.o && B(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = bg();
			return U(e, pm), e;
		})()
	];
}
z(["click"]);
function Og(e, t, n = 50) {
	let r = t.toLowerCase();
	if (!r) return e.slice(0, n);
	let i = [
		[],
		[],
		[],
		[]
	];
	for (let t of e) {
		let e = t.name.toLowerCase();
		e.startsWith(r) ? i[0].push(t) : e.split(/[:-]/).slice(1).some((e) => e.startsWith(r)) ? i[1].push(t) : e.includes(r) ? i[2].push(t) : t.description.toLowerCase().includes(r) && i[3].push(t);
	}
	return i.flat().slice(0, n);
}
function kg(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function Ag(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function jg(e, t = Date.now) {
	let [n, r] = S([]), [i, a] = S(!1), o = "", s = -1e400, c = -1e400, l, u = 0, d = async () => {
		let n = e();
		if (!n) return;
		let i = u;
		try {
			let e = await n.fetch("commands", { headers: o ? {
				"x-mdp": "1",
				"if-none-match": o
			} : { "x-mdp": "1" } });
			if (i !== u) return;
			if (e.status === 304) {
				s = t();
				return;
			}
			if (!e.ok) {
				c = t();
				return;
			}
			let l = await e.json();
			if (i !== u) return;
			o = e.headers.get("etag") ?? (l.rev ? `"${l.rev}"` : ""), s = t(), r(Array.isArray(l.commands) ? l.commands : []), a(!0);
		} catch {
			i === u && (c = t());
		}
	};
	return {
		list: n,
		loaded: i,
		ensure(e = !1) {
			if (l) return l;
			let n = t();
			return n - c < 3e4 || i() && !(e && n - s > 3e4) ? Promise.resolve() : l = d().finally(() => {
				l = void 0;
			});
		},
		find: (e) => n().find((t) => t.name === e),
		reset() {
			u++, o = "", s = -1e400, c = -1e400, l = void 0, r([]), a(!1);
		}
	};
}
// src/web/conversation/complete/marks.ts
function Mg(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function Ng(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function Pg(e, t, n = !1) {
	let { name: r, dir: i } = Ng(e, n), a = t.replace(/^"/, ""), o = Mg(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = Mg(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function Fg(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function Ig(e, t, n, r, i = !0) {
	let a = e.slice(n);
	return i ? /^\s/.test(a) ? {
		text: e.slice(0, t) + r + a,
		caret: t + r.length + 1
	} : {
		text: e.slice(0, t) + r + " " + a,
		caret: t + r.length + 1
	} : {
		text: e.slice(0, t) + r + a,
		caret: t + r.length
	};
}
var Lg = (e, t, n) => Ig(e, 0, t, `/${n}`);
function Rg(e, t, n, r, i) {
	return i ? Ig(e, t, n, Fg(r, !0, !0), !1) : Ig(e, t, n, Fg(r));
}
var zg = 3e4;
function Bg(e) {
	let t = e.now ?? Date.now, [n, r] = S(null), [i, a] = S(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < zg;
	async function d(n, i) {
		let o = e.transport();
		if (!o) return;
		s?.abort();
		let c = s = new AbortController();
		try {
			let e = await o.fetch(`paths?q=${encodeURIComponent(n)}&limit=50`, {
				signal: c.signal,
				headers: { "x-mdp": "1" }
			});
			if (e.status === 503 || e.status === 404) {
				a(t()), r(null);
				return;
			}
			if (!e.ok) return;
			let s = await e.json();
			if (c.signal.aborted || i < l) return;
			l = i, r({
				q: n,
				items: Array.isArray(s.items) ? s.items : [],
				truncated: !!s.truncated
			});
		} catch {} finally {
			s === c && (s = void 0);
		}
	}
	return {
		result: n,
		unavailable: u,
		query(t) {
			if (u()) return;
			clearTimeout(o);
			let n = ++c;
			o = setTimeout(() => {
				o = void 0, d(t, n);
			}, e.debounceMs ?? 80);
		},
		cancel() {
			clearTimeout(o), o = void 0, s?.abort(), s = void 0;
		},
		clear() {
			l = c + 1, r(null);
		},
		reset() {
			clearTimeout(o), o = void 0, s?.abort(), s = void 0, c = 0, l = 0, r(null), a(-1e400);
		}
	};
}
// src/web/conversation/complete/trigger.ts
var Vg = /\s/;
function Hg(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !Vg.test(e[r]);) r++;
			return {
				kind: "command",
				query: n.slice(1),
				from: 0,
				to: r
			};
		}
	}
	let n = e.lastIndexOf("\n", t - 1) + 1;
	for (let r = e.lastIndexOf("@\"", t - 2); r >= n; r = e.lastIndexOf("@\"", r - 1)) {
		if (r > 0 && !Vg.test(e[r - 1])) continue;
		let n = e.slice(r + 2, t);
		if (n.includes("\"")) break;
		let i = e.indexOf("\"", t), a = e.indexOf("\n", t), o = i >= 0 && (a < 0 || i < a) ? i + 1 : t;
		return {
			kind: "file",
			query: n,
			from: r,
			to: o,
			quoted: !0
		};
	}
	let r = t;
	for (; r > 0 && !Vg.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !Vg.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
var Ug = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from, Wg, Gg = jg(() => Wg), Kg = Bg({ transport: () => Wg }), [qg, Jg] = S(null), [Yg, Xg] = S(null), [Zg, Qg] = S(0);
function $g(e) {
	Wg = e;
}
var e_ = () => Im(), { rows: t_, open: n_, fileResult: r_ } = b(() => {
	let e = E(() => qg()?.kind === "file" ? Kg.result() : null), t = E(() => {
		let t = qg();
		return !t || !e_() ? [] : t.kind === "command" ? Og(Gg.list(), t.query).map((e) => ({
			kind: "command",
			c: e
		})) : (e()?.items ?? []).map((e) => ({
			kind: "file",
			item: e
		}));
	});
	return {
		rows: t,
		open: E(() => {
			let n = qg();
			return !n || !e_() || Ug(n, Yg()) ? !1 : n.kind === "command" ? t().length > 0 : !!e() && !Kg.unavailable();
		}),
		fileResult: e
	};
}), i_ = n_, a_ = () => qg()?.kind ?? null, o_ = () => !!r_()?.truncated, s_ = () => qg()?.kind === "file" ? qg().query : "";
function c_(e, t) {
	let n = t === null || !e_() ? null : Hg(e, t), r = qg();
	n ? (D(() => {
		Ug(n, Yg()) || Xg(null), r && r.kind === n.kind && r.query === n.query || Qg(0), Jg(n);
	}), n.kind === "command" ? Gg.ensure(!r || r.kind !== "command") : Ug(r, n) || Kg.clear(), n.kind !== "command" && (Ug(n, Yg()) || r && r.kind === "file" && r.query === n.query && r.from === n.from || Kg.query(n.query))) : (D(() => {
		Jg(null), Xg(null);
	}), Kg.cancel());
}
function l_(e) {
	if (!e_()) return null;
	let t = Ag(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (Gg.ensure(), Gg.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	Gg.ensure();
	let n = Gg.find(t);
	return n ? {
		name: t,
		entry: n
	} : Gg.loaded() ? { name: t } : null;
}
function u_(e) {
	let t = t_().length;
	t && Qg((n) => (n + e + t) % t);
}
function d_() {
	Xg(qg()), Kg.cancel();
}
function f_(e, t = Zg()) {
	let n = qg(), r = t_()[t];
	if (n && r) return r.kind === "command" ? Lg(e, n.to, r.c.name) : Rg(e, n.from, n.to, r.item.path, r.item.dir);
}
function p_() {
	if (!n_()) return "";
	let e = t_().length;
	return a_() === "command" ? `${e} command${e === 1 ? "" : "s"}` : e ? `${e} file${e === 1 ? "" : "s"}` : "No files match";
}
function m_() {
	D(() => {
		Jg(null), Xg(null), Qg(0);
	}), Kg.reset(), Gg.reset(), Wg = void 0;
}
Qm(m_);
// src/web/conversation/complete/CompleteList.tsx
var h_ = /*#__PURE__*/ R("<b class=cl-mark>"), g_ = /*#__PURE__*/ R("<span class=cl-name data-testid=cl-name>"), __ = /*#__PURE__*/ R("<span class=cl-dir data-testid=cl-dir><bdi>"), v_ = /*#__PURE__*/ R("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), y_ = /*#__PURE__*/ R("<div class=cl-empty data-testid=complete-empty>No files match"), b_ = /*#__PURE__*/ R("<div class=cl-foot data-testid=complete-truncated>Not every file is indexed in this workspace"), x_ = /*#__PURE__*/ R("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), S_ = /*#__PURE__*/ R("<div role=option class=cl-row data-testid=complete-row>"), C_ = /*#__PURE__*/ R("<span class=cl-name data-testid=cl-name>/"), w_ = /*#__PURE__*/ R("<span class=cl-desc data-testid=cl-desc>"), T_ = /*#__PURE__*/ R("<span class=cl-tag data-testid=cl-source>"), E_ = /*#__PURE__*/ R("<div class=sr-only aria-live=polite data-testid=complete-live>"), D_ = "cl-list", O_ = (e) => `cl-opt-${e}`, k_ = {
	desktop: 32,
	phone: 44
}, A_ = {
	desktop: 8,
	phone: 4.5
}, j_ = 640;
function M_(e) {
	let t = () => {
		let t = new Set(e.at), n = [];
		for (let r = 0; r < e.text.length; r++) {
			let i = t.has(r), a = n.at(-1);
			a && a.m === i ? a.t += e.text[r] : n.push({
				t: e.text[r],
				m: i
			});
		}
		return n;
	};
	return N(P, {
		get each() {
			return t();
		},
		children: (e) => e.m ? (() => {
			var t = h_();
			return U(t, () => e.t), t;
		})() : L(() => e.t)
	});
}
function N_(e) {
	let t = () => Pg(e.item.path, s_(), e.item.dir);
	return [
		(() => {
			var e = g_();
			return U(e, N(M_, {
				get text() {
					return t().name;
				},
				get at() {
					return t().nameMarks;
				}
			})), e;
		})(),
		N(F, {
			get when() {
				return t().dir;
			},
			get children() {
				var e = __();
				return U(e.firstChild, N(M_, {
					get text() {
						return t().dir;
					},
					get at() {
						return t().dirMarks;
					}
				})), e;
			}
		}),
		N(F, {
			get when() {
				return e.item.edited;
			},
			get children() {
				return v_();
			}
		})
	];
}
function P_(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, j_))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - Hr() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(k_[s], Math.min(k_[s] * A_[s] + 8, o))}px`;
	};
	A(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), j(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), T(() => {
		let e = Zg();
		i_() && queueMicrotask(() => t?.querySelector(`#${O_(e)}`)?.scrollIntoView({ block: "nearest" }));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = x_();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? H(r, n) : t = n, U(n, N(P, {
			get each() {
				return t_();
			},
			children: (t, n) => (() => {
				var r = S_();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => Qg(n())), r.$$mousedown = i, r.$$pointerdown = i, U(r, N(F, {
					get when() {
						return L(() => t.kind === "command")() && t.c;
					},
					get fallback() {
						return N(N_, { get item() {
							return t.item;
						} });
					},
					children: (e) => [
						(() => {
							var t = C_();
							return t.firstChild, U(t, () => e().name, null), t;
						})(),
						(() => {
							var t = w_();
							return U(t, () => e().description), t;
						})(),
						N(F, {
							get when() {
								return kg(e());
							},
							get children() {
								var t = T_();
								return U(t, () => kg(e())), t;
							}
						})
					]
				})), w((e) => {
					var i = O_(n()), a = Zg() === n(), o = !!(t.kind === "file" && t.item.dir), s = Zg() === n() ? "true" : "false", c = t.kind === "command" ? t.c.name : t.item.path, l = t.kind === "command" ? `/${t.c.name}, ${t.c.description}${kg(t.c) ? `, ${kg(t.c)}` : ""}` : `${t.item.path}${t.item.dir ? "/" : ""}${t.item.dir ? ", folder" : ""}${t.item.edited ? ", edited" : ""}`;
					return i !== e.e && B(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && B(r, "aria-selected", e.o = s), c !== e.i && B(r, "data-value", e.i = c), l !== e.n && B(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), U(n, N(F, {
			get when() {
				return L(() => a_() === "file")() && !t_().length;
			},
			get children() {
				return y_();
			}
		}), null), U(n, N(F, {
			get when() {
				return L(() => a_() === "file")() && o_();
			},
			get children() {
				return b_();
			}
		}), null), w((e) => {
			var t = a_() === "file", r = a_() === "command" ? "Commands" : "Files";
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && B(n, "aria-label", e.t = r), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
function F_() {
	return (() => {
		var e = E_();
		return U(e, p_), e;
	})();
}
z([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachmentTray.tsx
var I_ = /*#__PURE__*/ R("<span class=atc-pct>%"), L_ = /*#__PURE__*/ R("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), R_ = /*#__PURE__*/ R("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), z_ = /*#__PURE__*/ R("<img class=atc-img alt>"), B_ = /*#__PURE__*/ R("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), V_ = /*#__PURE__*/ R("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), H_ = /*#__PURE__*/ R("<span class=atc-bar><span>"), U_ = /*#__PURE__*/ R("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), W_ = /*#__PURE__*/ R("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), G_ = /*#__PURE__*/ R("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), K_ = (e) => e.preventDefault();
function q_(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = L_(), r = n.firstChild.firstChild.nextSibling;
		return U(n, N(F, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = I_();
				return U(t, () => Tf(e.c), t.firstChild), t;
			}
		}), null), w((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - Tf(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && B(r, "stroke-dasharray", i.t = o), s !== i.a && B(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function J_(e) {
	let t = yt(), [n, r] = S(0), i, a = E(() => Math.max(0, Math.min(n(), Ed().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = Ed()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		_f(n.key), r && queueMicrotask(() => {
			Ed().length ? s(t < Ed().length ? t : Ed().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : Ed().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => Ed().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		Ll({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = R_();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? H(t, e) : i = e, U(e, N(P, {
			get each() {
				return Ed();
			},
			children: (e, t) => {
				let n = () => $c(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = V_(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = K_, U(s, N(F, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = U_(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return U(t, N(Eo, { get kind() {
									return e.kind;
								} }), r), U(a, () => n().head), U(s, () => n().tail), U(c, () => Qc(e), l), U(c, () => Zc(e.size), null), U(t, N(F, {
									get when() {
										return o();
									},
									get children() {
										var t = H_(), n = t.firstChild;
										return w((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? Tf(e) : 30}%`;
											return i !== r.e && t.classList.toggle("spin", r.e = i), a !== r.t && $e(n, "width", r.t = a), r;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})();
						},
						get children() {
							return [(() => {
								var t = z_();
								return B(t, "draggable", !1), w(() => B(t, "src", e.thumb)), t;
							})(), N(F, {
								get when() {
									return o();
								},
								get children() {
									return N(q_, { c: e });
								}
							})];
						}
					})), U(a, N(F, {
						get when() {
							return L(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = B_();
							return t.$$click = () => hf(e.key), t.$$mousedown = K_, U(t, N(wo, { get size() {
								return e.thumb ? 18 : 14;
							} })), w((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && B(t, "tabindex", n.e = r), a !== n.t && B(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = K_, U(l, N(To, {})), w((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${el(e)}, ${wf(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
						return t.e = Ze(a, n, t.e), r !== t.t && B(a, "data-state", t.t = r), o !== t.a && B(a, "data-name", t.a = o), c !== t.o && B(s, "tabindex", t.o = c), u !== t.i && B(s, "aria-label", t.i = u), d !== t.n && B(s, "title", t.n = d), f !== t.s && B(l, "tabindex", t.s = f), p !== t.h && B(l, "aria-label", t.h = p), t;
					}, {
						e: void 0,
						t: void 0,
						a: void 0,
						o: void 0,
						i: void 0,
						n: void 0,
						s: void 0,
						h: void 0
					}), a;
				})();
			}
		})), e;
	})();
}
function Y_() {
	let e = () => Ed().filter((e) => e.state === "failed");
	return [N(P, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = W_();
			return U(t, () => e.name, t.firstChild), U(t, () => e.reason, null), t;
		})()
	}), N(P, {
		get each() {
			return Dd();
		},
		children: (e) => (() => {
			var t = G_();
			return U(t, e), t;
		})()
	})];
}
z([
	"keydown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachButton.tsx
var X_ = /*#__PURE__*/ R("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), Z_ = (e) => e.preventDefault(), Q_ = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function $_(e) {
	let t;
	return (() => {
		var n = X_(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = Z_, U(r, N(Co, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && df(t);
		});
		var a = t;
		return typeof a == "function" ? H(a, i) : t = i, w(() => B(i, "accept", e.phone ? Q_ : void 0)), n;
	})();
}
z(["mousedown", "click"]);
// src/web/conversation/attachments/intake.ts
var e1 = (e) => !!e && [...e.types].includes("Files");
function t1(e) {
	if (!e) return null;
	let t = [...e.types];
	if (t.includes("text/html") || t.includes("text/rtf")) return null;
	let n = [...e.files];
	if (!n.length) {
		for (let t of [...e.items]) if (t.kind === "file") {
			let e = t.getAsFile();
			e && n.push(e);
		}
	}
	return n.length ? n : null;
}
function n1(e) {
	if (!e) return {
		files: [],
		folders: []
	};
	let t = [], n = [], r = [...e.items].filter((e) => e.kind === "file");
	if (r.length) {
		for (let e of r) {
			let r = e.webkitGetAsEntry?.(), i = e.getAsFile();
			r?.isDirectory ? n.push(r.name || i?.name || "folder") : i && t.push(i);
		}
		return {
			files: t,
			folders: n
		};
	}
	return {
		files: [...e.files],
		folders: n
	};
}
// src/web/conversation/Composer.tsx
var r1 = /*#__PURE__*/ R("<div class=composer-queue data-testid=composer-queued>"), i1 = /*#__PURE__*/ R("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), a1 = /*#__PURE__*/ R("<div class=composer-queue data-testid=composer-unsent>"), o1 = /*#__PURE__*/ R("<span class=queue-more data-testid=queued-more>+"), s1 = /*#__PURE__*/ R("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), c1 = /*#__PURE__*/ R("<span class=queue-att role=img data-testid=queued-attachments>"), l1 = /*#__PURE__*/ R("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), u1 = /*#__PURE__*/ R("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), d1 = /*#__PURE__*/ R("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), f1 = /*#__PURE__*/ R("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), p1 = /*#__PURE__*/ R("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), m1 = /*#__PURE__*/ R("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), h1 = /*#__PURE__*/ R("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), g1 = /*#__PURE__*/ R("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), _1 = /*#__PURE__*/ R("<div class=sr-only aria-live=polite data-testid=attach-live>"), v1 = /*#__PURE__*/ R("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), y1 = /*#__PURE__*/ R("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), b1 = /*#__PURE__*/ R("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), x1 = /*#__PURE__*/ R("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), S1 = /*#__PURE__*/ R("<div class=composer data-testid=composer><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), C1 = /*#__PURE__*/ R("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), w1 = /Mac|iPhone|iPad/.test(navigator.platform);
function T1(e) {
	let t = yt(), n = zn();
	return Qf(e.session, t), Nm(e.session, t, n() === "phone" ? "phone" : "desktop"), $g(t), xf(e.session.id, t), T(() => Hd(e.session.state.index?.protocol)), N(F, {
		get when() {
			return Yf() || Im() || Rm();
		},
		get children() {
			return N(j1, {
				get phone() {
					return n() === "phone";
				},
				get session() {
					return e.session;
				}
			});
		}
	});
}
var E1 = 400, D1 = 2;
function O1(e) {
	let [t, n] = S(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	T(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, E1));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), j(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return T(() => e.onWaiting(i().length)), [N(F, {
		get when() {
			return i().length;
		},
		get children() {
			var e = r1();
			return U(e, N(P, {
				get each() {
					return i().slice(0, D1);
				},
				children: (e, t) => (() => {
					var n = s1(), r = n.firstChild;
					return r.firstChild, U(r, N(F, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = c1();
							return U(t, N(Co, { size: 11 }), null), U(t, e, null), w(() => B(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), U(r, () => e.preview, null), U(n, N(F, {
						get when() {
							return L(() => t() === 1)() && i().length > D1;
						},
						get children() {
							var e = o1();
							return e.firstChild, U(e, () => i().length - D1, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), N(F, {
		get when() {
			return Rf().length;
		},
		get children() {
			var e = a1();
			return U(e, N(P, {
				get each() {
					return Rf().slice(-2);
				},
				children: (e) => (() => {
					var t = l1(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return U(n, () => e.reason, null), U(n, (() => {
						var t = L(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), U(n, (() => {
						var t = L(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => Bf(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), U(e, N(F, {
				get when() {
					return Rf().length > D1;
				},
				get children() {
					var e = i1(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, U(t, () => Rf().length - D1, n), e;
				}
			}), null), e;
		}
	})];
}
function k1() {
	return [
		N(F, {
			get when() {
				return Mf();
			},
			children: (e) => (() => {
				var t = f1(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return U(i, () => e().mine), U(a, () => e().theirs), o.$$click = () => void ip(), V(s, "click", ap, !0), t;
			})()
		}),
		N(F, {
			get when() {
				return L(() => !!Af())() && !Mf();
			},
			get children() {
				return u1();
			}
		}),
		N(F, {
			get when() {
				return Pf();
			},
			get children() {
				var e = d1();
				return U(e, Pf), e;
			}
		}),
		N(F, {
			get when() {
				return bm();
			},
			children: (e) => (() => {
				var t = p1(), n = t.firstChild, r = n.nextSibling;
				return U(n, () => e().text), V(r, "click", Tm, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function A1(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function j1(e) {
	let [t, n] = S(0), r, i, a = () => Yf(), o = () => {
		if (!i) return;
		let t;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, n = r?.querySelector(".composer-tray")?.offsetHeight ?? 0, a = r ? r.offsetHeight - i.offsetHeight : 0;
			t = Math.max(36, Math.min(e * .4 - n, e * 2 / 3 - a));
		} else t = window.innerHeight / 3;
		i.style.height = "auto", i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	T(() => {
		e.phone && j(A1(() => queueMicrotask(o)));
	}), T(() => {
		Ef(), Of(), Kd(), queueMicrotask(o);
	}), T(() => {
		Rm() || Dm(!1);
	}), T(() => {
		Im() || (km(null), jm(null));
	});
	let s = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), W() && jn();
	});
	A(() => s.observe(r)), j(() => {
		s.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let c = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		c_(i.value, e);
	}, l = (e) => {
		if (!i) return;
		let t = f_(i.value, e);
		t && (mp(t.text, t.caret), o(), c());
	}, u = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), d = (e) => {
		if (!e.isComposing) {
			if (eh(e)) e.preventDefault(), e.stopPropagation(), Um();
			else {
				if (i_() && !e.altKey && !e.metaKey && !e.ctrlKey) {
					if (e.key === "ArrowDown" || e.key === "ArrowUp") {
						e.preventDefault(), u_(e.key === "ArrowDown" ? 1 : -1);
						return;
					}
					if (e.key === "Enter" && !e.shiftKey || e.key === "Tab" && !e.shiftKey) {
						e.preventDefault(), l();
						return;
					}
					if (e.key === "Escape") {
						e.preventDefault(), e.stopPropagation(), d_();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), rp(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), fp("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), Xf() && fp("steer"));
			}
		}
	}, f = async (t) => {
		await fp(t), !e.phone || Pf() || Ef() || Kd() || up() || (i?.blur(), jn());
	};
	T(() => {
		let e = up();
		e && (Jd() || !lp() || !a() ? dp(null) : qd() || (dp(null), queueMicrotask(() => void f(e))));
	});
	let p = () => a() ? cp() : null, m = (t) => {
		if (e.phone || !Wd()) return;
		let n = t1(t.clipboardData);
		n && (t.preventDefault(), df(n, { pasted: !0 }));
	}, h = w1 ? "⌘" : "Ctrl", g = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", _ = () => a() ? l_(Ef()) : null, v = () => !!_()?.entry;
	return (() => {
		var s = S1(), y = s.firstChild, b = y.firstChild, x = b.nextSibling, S = r;
		return typeof S == "function" ? H(S, s) : r = s, U(s, N(k1, {}), y), U(s, N(F, {
			get when() {
				return L(() => !(!_() || _().entry))() && !i_();
			},
			get children() {
				var e = m1(), t = e.firstChild;
				return t.firstChild, U(t, () => _().name, null), e;
			}
		}), y), U(s, N(F, {
			get when() {
				return L(() => !!(e.phone && Of() && v()))() && !i_();
			},
			get children() {
				var e = h1();
				return U(e, () => _().entry.description), e;
			}
		}), y), U(s, N(O1, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), y), U(s, N(F, {
			get when() {
				return a();
			},
			get children() {
				return [
					N(Y_, {}),
					N(F, {
						get when() {
							return p();
						},
						get children() {
							var e = g1();
							return U(e, p), e;
						}
					}),
					N(F, {
						get when() {
							return Kd();
						},
						get children() {
							return N(J_, { onEmpty: () => i?.focus() });
						}
					}),
					N(M1, {
						get phone() {
							return e.phone;
						},
						grow: o,
						onKey: d,
						sync: c,
						nav: u,
						onPaste: m,
						setRef: (e) => {
							i = e;
						}
					}),
					N(F, {
						get when() {
							return i_();
						},
						get children() {
							return N(P_, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: l
							});
						}
					}),
					N(F_, {}),
					(() => {
						var e = _1();
						return U(e, kd), e;
					})()
				];
			}
		}), y), U(b, N(F, {
			get when() {
				return L(() => !(e.phone || !a()))() && Wd();
			},
			get children() {
				return N($_, { phone: !1 });
			}
		}), null), U(b, N(F, {
			get when() {
				return Im();
			},
			get children() {
				return [N(Lh, { get short() {
					return e.phone;
				} }), N(Rh, {})];
			}
		}), null), U(x, N(F, {
			get when() {
				return L(() => !!a())() && Of();
			},
			get children() {
				return N(F, {
					get when() {
						return v();
					},
					get fallback() {
						return [
							h,
							"+Enter send",
							L(() => Xf() ? " · Alt+Enter steer" : ""),
							" · Esc leave"
						];
					},
					get children() {
						var e = v1(), t = e.firstChild;
						return t.firstChild, t.nextSibling, U(t, () => _().name, null), U(e, () => _().entry.description, null), e;
					}
				});
			}
		})), U(y, N(F, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return N(Wh, {
					isMac: w1,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), U(y, N(F, {
			get when() {
				return a();
			},
			get children() {
				return [
					N(F, {
						get when() {
							return Xf();
						},
						get children() {
							var e = y1();
							return e.$$click = () => void f("steer"), e.$$mousedown = (e) => e.preventDefault(), w((t) => {
								var n = If() || !lp() || !!p(), r = p() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && B(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var n = b1();
						return n.$$click = () => void f("submit"), n.$$mousedown = (e) => e.preventDefault(), U(n, (() => {
							var n = L(() => !!up());
							return () => n() ? e.phone ? "Waiting…" : "Sending when uploaded…" : L(() => !!v())() ? "Run" : t() ? "Queue" : "Send";
						})()), w((e) => {
							var r = p() ?? (up() ? "Sends once the attachments are uploaded" : v() ? `Run /${_().name} (${h}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${h}+Enter)` : `Send (${h}+Enter)`), i = up() ? "Sending when uploaded" : v() ? `Run /${_().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = up() ? "" : void 0, s = p() ? "composer-blocked" : void 0, c = If() || !lp() || !!p();
							return r !== e.e && B(n, "title", e.e = r), i !== e.t && B(n, "aria-label", e.t = i), a !== e.a && B(n, "data-waiting", e.a = a), o !== e.o && B(n, "data-armed", e.o = o), s !== e.i && B(n, "aria-describedby", e.i = s), c !== e.n && (n.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), n;
					})(),
					N(F, {
						get when() {
							return up();
						},
						get children() {
							var e = x1();
							return e.$$click = () => dp(null), e.$$mousedown = (e) => e.preventDefault(), U(e, N(To, { size: 12 })), e;
						}
					})
				];
			}
		}), null), U(s, N(F, {
			get when() {
				return L(() => !!Im())() && Om();
			},
			keyed: !0,
			children: (e) => N(Qh, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: r,
				get children() {
					return N(F, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return N(Dg, {});
						},
						get children() {
							return N(sg, {});
						}
					});
				}
			})
		}), null), U(s, N(F, {
			get when() {
				return L(() => !!Im())() && Am();
			},
			keyed: !0,
			children: (e) => N(lg, { get title() {
				return g();
			} })
		}), null), w((t) => {
			var n = !!Of(), r = !!If(), i = !!e.phone, o = !a(), c = !!(Mm() || i_()), l = !!(a() && Kd() > 0), u = !!(Im() || !e.phone && a() && Wd());
			return n !== t.e && s.classList.toggle("focused", t.e = n), r !== t.t && s.classList.toggle("sending", t.t = r), i !== t.a && s.classList.toggle("phone", t.a = i), o !== t.o && s.classList.toggle("no-field", t.o = o), c !== t.i && s.classList.toggle("pop-open", t.i = c), l !== t.n && s.classList.toggle("has-att", t.n = l), u !== t.s && y.classList.toggle("has-tools", t.s = u), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), s;
	})();
}
function M1(e) {
	let t;
	return A(() => {
		e.setRef(t), qf(t), j(hp()), j(() => {
			qf(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = C1(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		U(r, N(F, {
			get when() {
				return L(() => !!e.phone)() && Wd();
			},
			get children() {
				return N($_, { phone: !0 });
			}
		})), V(i, "click", e.sync, !0), i.$$keyup = (t) => {
			e.nav.has(t.key) || e.sync();
		}, V(i, "paste", e.onPaste), V(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			kf(!1), e.sync(), rp();
		}), i.addEventListener("focus", () => {
			kf(!0), np(), e.sync();
		}), i.$$input = (t) => {
			Df(t.currentTarget.value), e.grow(), e.sync();
		};
		var o = t;
		return typeof o == "function" ? H(o, i) : t = i, B(i, "spellcheck", !1), U(a, N(F, {
			get when() {
				return e.phone;
			},
			get children() {
				return [N(F, {
					get when() {
						return L(() => !!Im())() && !Of();
					},
					get children() {
						return N(zh, {});
					}
				}), N(Wh, {
					isMac: w1,
					phone: !0
				})];
			}
		})), w((t) => {
			var n = e.phone ? "Write the next prompt" : "Write the next prompt (i)", r = Im() ? "combobox" : void 0, a = Im() ? "true" : void 0, o = Im() ? "list" : void 0, s = Im() ? i_() ? "true" : "false" : void 0, c = Im() ? D_ : void 0, l = i_() ? O_(Zg()) : void 0;
			return n !== t.e && B(i, "placeholder", t.e = n), r !== t.t && B(i, "role", t.t = r), a !== t.a && B(i, "aria-multiline", t.a = a), o !== t.o && B(i, "aria-autocomplete", t.o = o), s !== t.i && B(i, "aria-expanded", t.i = s), c !== t.n && B(i, "aria-controls", t.n = c), l !== t.s && B(i, "aria-activedescendant", t.s = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), w(() => i.value = Ef()), n;
	})();
}
z([
	"mousedown",
	"click",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var N1 = /*#__PURE__*/ R("<div class=files-edge data-testid=files-edge>"), P1 = /*#__PURE__*/ R("<ul>"), F1 = /*#__PURE__*/ R("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), I1 = /*#__PURE__*/ R("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), L1 = /*#__PURE__*/ R("<span class=fp-nomd>not Markdown"), R1 = /*#__PURE__*/ R("<li><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function z1(e, t) {
	let n = yt(), r = e.useTurn(t), [i] = te(() => {
		let e = r();
		return e.state === "data" ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => er.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = tr((await fr(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function B1(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = E(() => $n(t(), G(), Xn())), i = z1(e.session, G), a = () => t()?.files.length ?? 0;
	return T(() => {
		q().classList.toggle("files-visible", Yn());
	}), N(F, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = N1();
				return V(e, "mouseleave", Jn), V(e, "mouseenter", qn), e;
			})(), (() => {
				var e = F1(), t = e.firstChild.firstChild, a = t.nextSibling, o = a.nextSibling;
				return V(e, "mouseleave", Jn), V(e, "mouseenter", qn), U(t, (() => {
					var e = L(() => !!Xn());
					return () => e() ? "All edited files" : `Edited in turn ${G()}`;
				})()), a.$$click = () => Zn(!Xn()), V(o, "click", dn, !0), U(e, N(F, {
					get when() {
						return r().length;
					},
					get fallback() {
						return I1();
					},
					get children() {
						var e = P1();
						return U(e, N(P, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = R1(), r = t.firstChild, a = r.firstChild, o = a.nextSibling;
								return r.$$click = () => nr(e.path), U(a, () => Qn(n(), e.path)), U(o, N(F, {
									get when() {
										return !Xn();
									},
									get fallback() {
										return [
											L(() => e.edits),
											"x, turn",
											L(() => e.turns.length > 1 ? "s" : ""),
											" ",
											L(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), U(o, N(F, {
									get when() {
										return !e.isMarkdown;
									},
									get children() {
										return L1();
									}
								}), null), w((t) => {
									var n = K() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && B(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), w((t) => {
					var n = !!Yn(), r = !!ln(), i = !Yn(), s = !!Xn(), c = !!ln();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && B(e, "aria-hidden", t.a = i), s !== t.o && a.classList.toggle("active", t.o = s), c !== t.i && o.classList.toggle("active", t.i = c), t;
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
z(["click"]);
// src/web/conversation/FileView.tsx
var V1 = /*#__PURE__*/ R("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), H1 = /*#__PURE__*/ R("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function U1(e) {
	let t = yt(), n, r, [i, a] = S(null), [o, s] = S(null), c = 0, l = 0;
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
		let e = K();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), A(() => {
		j(e.session.onFile((e) => {
			let t = K();
			t && e.path === t && u(t);
		})), j(ir());
	});
	let d = e.session.state.status;
	T(() => {
		let t = e.session.state.status, n = K();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), T(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Rs(e, { demote: !1 }).then(async (e) => {
			t === c && (await Gs(r, e), t === c && (Uo(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), A(() => {
		let e = (e) => {
			if (!K() || sn() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), rr();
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
		var e = V1(), t = e.firstChild, i = t.firstChild, a = i.nextSibling, s = t.nextSibling, c = s.firstChild;
		e.addEventListener("wheel", (e) => e.stopPropagation());
		var l = n;
		typeof l == "function" ? H(l, e) : n = e, V(i, "click", rr, !0), U(a, (() => {
			var e = L(() => !!K());
			return () => e() ? Qn(f(), K()) : "";
		})()), U(e, N(F, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = H1(), n = t.firstChild;
				return U(t, e, n), U(n, K), t;
			})()
		}), s);
		var u = r;
		return typeof u == "function" ? H(u, c) : r = c, w((t) => {
			var n = !!K(), r = !K(), i = K() ?? "";
			return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && (e.hidden = t.t = r), i !== t.a && B(a, "title", t.a = i), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
z(["click"]);
// src/web/conversation/asks/forms.tsx
var W1 = /*#__PURE__*/ R("<div class=ask-tool>"), G1 = /*#__PURE__*/ R("<pre class=ask-input>"), K1 = /*#__PURE__*/ R("<div class=ask-qtext>"), q1 = /*#__PURE__*/ R("<ul class=ask-opts-ro>"), J1 = /*#__PURE__*/ R("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), Y1 = /*#__PURE__*/ R("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), X1 = /*#__PURE__*/ R("<span class=ask-desc> "), Z1 = /*#__PURE__*/ R("<li>"), Q1 = /*#__PURE__*/ R("<li> <span class=ask-desc>"), $1 = /*#__PURE__*/ R("<div class=ask-err role=alert>"), e0 = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), t0 = /*#__PURE__*/ R("<div class=ask-qhead>"), n0 = /*#__PURE__*/ R("<span class=ask-desc> (pick any)"), r0 = /*#__PURE__*/ R("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), i0 = /*#__PURE__*/ R("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), a0 = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), o0 = /*#__PURE__*/ R("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), s0 = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), c0 = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), l0 = /*#__PURE__*/ R("<span class=ask-req title=required> *"), u0 = /*#__PURE__*/ R("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), d0 = /*#__PURE__*/ R("<input type=checkbox data-nav data-testid=ask-field>"), f0 = /*#__PURE__*/ R("<select data-nav data-testid=ask-field><option value>—"), p0 = /*#__PURE__*/ R("<option>"), m0 = /*#__PURE__*/ R("<input data-nav data-testid=ask-field>"), Q = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), h0 = (e) => typeof e == "string" ? { label: e } : {
	label: $(Q(e).label),
	description: $(Q(e).description) || void 0
}, g0 = (e) => {
	let t = Q(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(Q(e).question),
		header: $(Q(e).header) || void 0,
		multiSelect: !!Q(e).multiSelect,
		options: (Array.isArray(Q(e).options) ? Q(e).options : []).map(h0)
	}));
}, _0 = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(Q(e).id) || $(Q(e).label),
		label: $(Q(e).label) || $(Q(e).id),
		description: $(Q(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, v0 = (e) => {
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
function y0(e) {
	let t = Q(e.payload);
	if (e.kind === "question") {
		let t = g0(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var b0 = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], x0 = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function S0(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (x0(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var C0 = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function w0(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function T0(e) {
	return N(F, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return N(E0, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return L(() => e.ask.kind === "question")() ? N(D0, e) : L(() => e.ask.kind === "plan")() ? N(O0, e) : L(() => e.ask.kind === "permission")() ? N(k0, e) : N(A0, e);
		}
	});
}
function E0(e) {
	let t = Q(e.ask.payload);
	return (() => {
		var n = J1(), r = n.firstChild;
		return U(n, N(F, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return N(P, {
					get each() {
						return g0(e.ask.payload);
					},
					children: (e) => (() => {
						var t = Y1(), n = t.firstChild, r = n.nextSibling;
						return U(n, () => e.question), U(r, N(P, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = Z1();
								return U(t, () => e.label, null), U(t, N(F, {
									get when() {
										return e.description;
									},
									get children() {
										var t = X1();
										return t.firstChild, U(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), U(n, N(F, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return N($s, {
					get text() {
						return $(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), U(n, N(F, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = W1();
					return U(e, () => $(t.tool)), e;
				})(), (() => {
					var e = G1();
					return U(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), U(n, N(F, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = K1();
					return U(e, () => $(t.message)), e;
				})(), (() => {
					var t = q1();
					return U(t, N(P, {
						get each() {
							return v0(e.ask.payload);
						},
						children: (e) => (() => {
							var t = Q1(), n = t.firstChild, r = n.nextSibling;
							return U(t, () => e.label ?? e.name, n), U(t, () => e.required ? " *" : "", n), U(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function D0(e) {
	let t, n = g0(e.ask.payload), [r, i] = S(n.map(() => [])), [a, o] = S(n.map(() => "")), [s, c] = S(n.map(() => !1)), [l, u] = S("");
	A(() => w0(t));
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
		if (e.isComposing || S0(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (x0(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = C0(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = e0(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !x0(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? H(g, i) : t = i, U(i, N(P, {
			each: n,
			children: (t, n) => (() => {
				var i = r0(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return U(i, N(F, {
					get when() {
						return t.header;
					},
					get children() {
						var e = t0();
						return U(e, () => t.header), e;
					}
				}), c), U(c, () => t.question, null), U(c, N(F, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return n0();
					}
				}), null), U(i, N(P, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = i0(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), U(s, () => a() + 1), U(c, () => t.multiSelect ? "☐" : "○"), U(l, () => i.label, null), U(l, N(F, {
							get when() {
								return i.description;
							},
							get children() {
								var e = X1();
								return e.firstChild, U(e, () => i.description, null), e;
							}
						}), null), w((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && B(o, "data-q", i.e = s), c !== i.t && B(o, "data-o", i.t = c), l !== i.a && B(o, "role", i.a = l), u !== i.o && B(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), U(u, () => t.options.length + 1), U(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, w((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && B(i, "data-q", r.e = a), o !== r.t && B(i, "role", r.t = o), c !== r.a && B(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && B(l, "data-q", r.i = d), f !== r.n && B(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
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
		}), c), U(i, N(F, {
			get when() {
				return l();
			},
			get children() {
				var e = $1();
				return U(e, l), e;
			}
		}), c), u.$$click = m, w(() => u.disabled = e.busy), i;
	})();
}
function O0(e) {
	let t, n = Q(e.ask.payload), r = _0(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = S("");
	A(() => w0(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || S0(e, t) || x0(e.target)) return;
		let n = C0(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = a0(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? H(_, l) : t = l, U(u, N($s, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), U(d, N(P, {
			each: r,
			children: (t, n) => (() => {
				var r = o0(), i = r.firstChild;
				return r.$$click = () => o(t), U(i, () => n() + 1), U(r, () => t.label, null), w((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, U(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), U(h, () => r.length + 1, g), w((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), w(() => m.value = i()), l;
	})();
}
function k0(e) {
	let t, n = Q(e.ask.payload), r = _0(n.choices, ht);
	A(() => w0(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || S0(e, t)) return;
		let n = C0(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = s0(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? H(f, o) : t = o, U(s, () => $(n.tool)), U(c, () => $(n.summary) || $(n.input)), U(l, N(P, {
			each: r,
			children: (t, n) => (() => {
				var r = o0(), a = r.firstChild;
				return r.$$click = () => i(t), U(a, () => n() + 1), U(r, () => t.label, null), w((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), U(u, () => r.length, d), o;
	})();
}
function A0(e) {
	let t, n = v0(e.ask.payload), [r, i] = S(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = S("");
	A(() => w0(t));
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
		e.isComposing || S0(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = c0(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? H(m, i) : t = i, U(o, () => $(Q(e.ask.payload).message)), U(i, N(P, {
			each: n,
			children: (t) => (() => {
				var n = u0(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, U(i, () => t.label ?? t.name, a), U(i, N(F, {
					get when() {
						return t.required;
					},
					get children() {
						return l0();
					}
				}), a), U(a, () => t.description, null), U(n, (() => {
					var n = L(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = d0();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && B(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.checked = r()[t.name]), n;
					})() : L(() => t.type === "enum")() ? (() => {
						var n = f0();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), U(n, N(P, {
							get each() {
								return (t.options ?? []).map(h0);
							},
							children: (e) => (() => {
								var t = p0();
								return U(t, () => e.label), w(() => t.value = e.label), t;
							})()
						}), null), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && B(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = m0();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), w((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && B(n, "type", r.e = i), a !== r.t && B(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), w(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), U(i, N(F, {
			get when() {
				return a();
			},
			get children() {
				var e = $1();
				return U(e, a), e;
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
z([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var j0 = /*#__PURE__*/ R("<span class=ask-count data-testid=ask-count> asks"), M0 = /*#__PURE__*/ R("<span class=ask-count>answer on the computer"), N0 = /*#__PURE__*/ R("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), P0 = /*#__PURE__*/ R("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), F0 = /*#__PURE__*/ R("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), I0 = /*#__PURE__*/ R("<div class=ask-err role=alert data-testid=ask-error>"), L0 = /*#__PURE__*/ R("<div class=ask-ended role=status data-testid=ask-ended>");
function R0(e) {
	let t = zn();
	return A(() => j(Wp(e.session, yt(), t() === "phone" ? "phone" : "desktop"))), [N(F, {
		get when() {
			return Fp().length;
		},
		get children() {
			return N(z0, {});
		}
	}), N(F, {
		get when() {
			return L(() => !!_p())() && (Ip() || yp());
		},
		get children() {
			return N(B0, {});
		}
	})];
}
function z0() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), W() && jn();
	});
	A(() => t.observe(e)), j(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => Fp()[0];
	return (() => {
		var t = N0(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		V(t, "click", Rp, !0);
		var c = e;
		return typeof c == "function" ? H(c, t) : e = t, U(r, () => b0(n()), i), U(a, () => y0(n())), U(t, N(F, {
			get when() {
				return Fp().length > 1;
			},
			get children() {
				var e = j0();
				return U(e, () => Fp().length, e.firstChild), e;
			}
		}), o), U(t, N(F, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return M0();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), Rp();
		}, U(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function B0() {
	let e = zn(), t, n = () => yp()?.ask ?? Ip(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), Bp());
	};
	return A(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), j(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = F0(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && Bp();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? H(l, a) : t = a, U(s, () => b0(n())), U(o, N(F, {
			get when() {
				return L(() => Lp().n > 1)() && !yp();
			},
			get children() {
				var e = P0(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => Vp(-1), U(n, () => Lp().i + 1, r), U(n, () => Lp().n, null), i.$$click = () => Vp(1), e;
			}
		}), c), V(c, "click", Bp, !0), U(a, N(F, {
			get when() {
				return yp();
			},
			get fallback() {
				return [N(F, {
					get when() {
						return Ip();
					},
					keyed: !0,
					children: (e) => N(T0, {
						ask: e,
						get busy() {
							return xp();
						},
						onSubmit: (t) => void Kp(e, t)
					})
				}), N(F, {
					get when() {
						return Cp();
					},
					get children() {
						var e = I0();
						return U(e, Cp), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = L0();
				return U(t, () => e().note), t;
			})()
		}), null), w(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
z([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/attachments/DropTarget.tsx
var V0 = /*#__PURE__*/ R("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function H0() {
	let [e, t] = S(!1), n = () => Yf() && Wd();
	return A(() => {
		let e = 0, r = (r) => {
			e1(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			e1(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			e1(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!e1(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = n1(r.dataTransfer);
			(i.length || a.length) && (df(i, { folders: a }), pp());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), j(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), N(F, {
		get when() {
			return L(() => !!e())() && n();
		},
		get children() {
			return V0();
		}
	});
}
// src/web/conversation/phone/PhoneHeader.tsx
var U0 = /*#__PURE__*/ R("<button type=button class=\"btn btn-text ph-action\">"), W0 = /*#__PURE__*/ R("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), G0 = /*#__PURE__*/ R("<span class=updated data-testid=conn>offline, reconnecting…"), K0 = /*#__PURE__*/ R("<div class=ph-meta data-testid=meta>"), q0 = /*#__PURE__*/ R("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), J0 = /*#__PURE__*/ R("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function Y0(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = S(!1);
	T(() => {
		wn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => In().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = U0();
		return V(t, "click", e.onClick, !0), U(t, () => e.label), w((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && B(t, "title", n.e = r), i !== n.t && B(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var e = J0(), l = e.firstChild, u = l.firstChild, d = u.firstChild, f = d.nextSibling, p = f.nextSibling, m = p.nextSibling;
		return U(u, N(P, {
			get each() {
				return o("start");
			},
			children: s
		}), d), d.$$click = () => Zt(!Xt()), U(d, N(Qa, {})), U(f, r), V(p, "click", Ci, !0), U(p, N(no, {})), U(u, N(F, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = W0(), n = e.firstChild;
				return V(e, "click", dn, !0), U(e, N(to, {}), n), U(n, () => t().files.length), w(() => e.classList.toggle("active", !!ln())), e;
			}
		}), m), U(u, N(P, {
			get each() {
				return o("end");
			},
			children: s
		}), m), m.$$click = () => a(!i()), U(l, N(F, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = K0();
				return U(e, N(F, {
					get when() {
						return n()?.branch;
					},
					children: (e) => N(Po, {
						cls: "meta-branch",
						get icon() {
							return N(so, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return L(() => !!n().repoUrl)() ? Fo(n().repoUrl, e()) : void 0;
						}
					})
				}), null), U(e, N(F, {
					get when() {
						return L(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => N(Po, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return N(co, {});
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
				}), null), U(e, N(F, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return G0();
					}
				}), null), e;
			}
		}), null), U(l, N(F, {
			get when() {
				return i();
			},
			get children() {
				var e = q0(), t = e.firstChild, n = t.nextSibling, r = n.firstChild;
				return t.$$click = () => {
					on(), a(!1);
				}, U(t, () => Qt() ? "Collapse tool calls" : "Expand tool calls"), n.$$click = () => {
					Sr(), a(!1);
				}, U(n, N(F, {
					get when() {
						return gr() === "dark";
					},
					get fallback() {
						return N(io, {});
					},
					get children() {
						return N(ro, {});
					}
				}), r), U(r, () => gr() === "dark" ? "Light theme" : "Dark theme"), w(() => t.classList.toggle("active", !!Qt())), e;
			}
		}), null), w((e) => {
			var t = !!Xt(), n = !!fn(), r = !!i(), a = i();
			return t !== e.e && d.classList.toggle("active", e.e = t), n !== e.t && p.classList.toggle("active", e.t = n), r !== e.a && m.classList.toggle("active", e.a = r), a !== e.o && B(m, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), e;
	})();
}
z(["click"]);
// src/web/conversation/phone/swipe.ts
var X0 = 60, Z0 = 700;
function Q0(e, t = null) {
	for (let n = e; n && n !== t && n !== document.body; n = n.parentElement) {
		if (n.matches(".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer")) return !0;
		if (n.scrollWidth > n.clientWidth + 1) {
			let e = getComputedStyle(n).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function $0() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		n && r && r.contains(n) && !Q0(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || sn() || K() || _p() || Xt() || Mm() || i_()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x, a = r.clientY - n.y;
		t.timeStamp - n.t > Z0 || Math.abs(i) < X0 || Math.abs(i) < 1.6 * Math.abs(a) || (i > 0 ? xh() : Sh());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/App.tsx
var ev = /*#__PURE__*/ R("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function tv(e) {
	let t = zn(), n = () => t() === "phone";
	return T(() => {
		q().classList.toggle("turns-open", Xt());
	}), T(() => {
		q().classList.toggle("files-pinned", ln());
	}), T(() => {
		q().classList.toggle("file-open", !!K()), K() && Si();
	}), j(() => q().classList.remove("turns-open", "files-pinned", "file-open")), j(Xc), ra(e.session, yt()), A(() => j(n() ? $0() : Th(e.session))), T(() => {
		n() && K() && (un(!1), Zt(!1));
	}), [
		N(F, {
			get when() {
				return n();
			},
			get fallback() {
				return N(Io, { get session() {
					return e.session;
				} });
			},
			get children() {
				return N(Y0, { get session() {
					return e.session;
				} });
			}
		}),
		N(Nu, { get session() {
			return e.session;
		} }),
		N(F, {
			get when() {
				return L(() => !!n())() && (Xt() || ln());
			},
			get children() {
				var e = ev();
				return e.$$click = () => {
					Zt(!1), un(!1);
				}, e;
			}
		}),
		N(Zu, {}),
		N(B1, { get session() {
			return e.session;
		} }),
		N(U1, { get session() {
			return e.session;
		} }),
		N(ku, { get session() {
			return e.session;
		} }),
		N(T1, { get session() {
			return e.session;
		} }),
		N(R0, { get session() {
			return e.session;
		} }),
		N(Jl, {}),
		N(F, {
			get when() {
				return !n();
			},
			get children() {
				return N(H0, {});
			}
		})
	];
}
z(["click"]);
// src/web/conversation/data/controls.ts
function nv(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = rv(e), r = rv(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var rv = (e) => e.epoch ?? e.state?.epoch;
function iv(e, t) {
	return e?.available ? nv(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function av(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !gt.includes(e)) return;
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
var ov = { state: "unloaded" }, sv = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function cv(e, t = {}) {
	let n = t.transport ?? Ct(e), r = t.maxConcurrent ?? 6, [i, a] = Ht({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: [],
		controls: null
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
					h || g.get(e) !== r || (i.turns[e]?.state === "data" ? S(e, !1) : a("turns", e, ov));
				}, 2e3);
			} finally {
				v--, y();
			}
		}), y();
	}
	let S = (e, t) => a("turns", e, Yt((e) => {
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
		if (a("queued", Kt(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, k = (e) => {
		let t = nv(i.controls, e);
		t !== i.controls && a("controls", Kt(t));
	}, A = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, ...s } = e;
		if (o && k(o), r && a("queued", Kt(r, { key: "id" })), n) for (let e of n) ee(e);
		t && a("prompt", t);
		let c = i.index?.turns.length;
		D(() => {
			a("index", Kt(s, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = s.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (g.set(t, (g.get(t) ?? 0) + 1), a("turns", t, ov)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && w(t);
			}
		});
		let l = s.turns.at(-1);
		if (l && !l.sealed && (i.turns[l.n]?.state ?? "unloaded") === "unloaded" && C(l.n), c !== void 0 && s.turns.length > c) for (let e of p) e({
			n: s.turns.length,
			live: !1,
			added: s.turns.length - c
		});
	}, j = ({ n: e }) => {
		w(e);
		for (let t of p) t({
			n: e,
			live: !1,
			added: 0
		});
	}, ne = (e) => {
		let t = i.turns[e.n], n = sv(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - sv(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? w(e.n) : D(() => {
				a("turns", e.n, Yt((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && x(e.n, void 0);
		for (let t of p) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, re;
	async function ie(e = 0) {
		if (!h) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (h || (A(r), h)) return;
			m = av(n, {
				since: r.seq,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => a("status", e),
				handlers: {
					index: A,
					turn: j,
					live: ne,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: E,
					prompt: (e) => a("prompt", e),
					ask: ee,
					"ask-done": te,
					queue: O,
					controls: k
				}
			});
		} catch (t) {
			if (h) return;
			a("status", t.message === "missing" ? "missing" : "offline"), re = setTimeout(() => void ie(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return ie(), {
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
			}), () => i.turns[t()] ?? ov;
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
		applyControlsState(e) {
			let t = iv(i.controls, e);
			t && t !== i.controls && a("controls", Kt(t));
		},
		close() {
			h = !0, clearTimeout(re), m?.close();
		}
	};
}
function lv(e, t) {
	return b((n) => {
		let r = cv(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function uv(e) {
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
function dv(e) {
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
				let c = new TextDecoder(), l = uv((e, t, r) => {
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
var fv = /*#__PURE__*/ R("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), pv = mt.major, mv;
function hv() {
	return fv();
}
var gv = (e) => !e || e.major === pv;
function _v(e) {
	let [t, n] = S("pending");
	T(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (gv(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: pv
		});
	});
	let r = e.options.on ?? {};
	return T(k([G, gn], ([e, t]) => r.turn?.(e, t))), T(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: y0(e)
		}));
		r.ask?.(t);
	}), T(k(() => $f() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), T(k(() => e.session.state.status, (e) => r.status?.(e))), N(Le, { get children() {
		return [N(I, {
			get when() {
				return t() === "update";
			},
			get children() {
				return N(hv, {});
			}
		}), N(I, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return N(vt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return N(Un, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return N(tv, { get session() {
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
function vv(e, t) {
	if (mv) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Tn(!0), En(e), hr(e), Dn(), Ln(t.actions ?? []), Or(), t.theme ? Nr(t.theme) : xr();
	let r = lv(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = qe(() => N(_v, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, mv = void 0, i(), r.close(), Ms(), Ls(), kn(void 0), gp(), $m(), Dn(), Ln([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--header-h",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "mmd-locked"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		En(void 0), Tn(!1), hr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return mv = o, Object.assign(o, {
		unmount: o,
		openAsk: zp
	});
}
export { gt as SSE_NAMES, pv as SUPPORTED_PROTOCOL_MAJOR, dv as fetchEvents, vv as mountConversation };
