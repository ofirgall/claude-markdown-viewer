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
function Re(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var ze = /*#__PURE__*/ new Set([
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
]), Be = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), Ve = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), He = /*#__PURE__*/ Object.assign(Object.create(null), {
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
function Ue(e, t) {
	let n = He[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var We = /*#__PURE__*/ new Set([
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
]), Ge = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, I = (e) => E(() => e());
function Ke(e, t, n) {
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
var qe = "_$DX_DELEGATE";
function Je(e, t, n, r = {}) {
	let i;
	return b((r) => {
		i = r, t === document ? e() : H(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function L(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => O(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function R(e, t = window.document) {
	let n = t[qe] || (t[qe] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, st));
	}
}
function z(e, t, n) {
	rt(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Ye(e, t, n, r) {
	rt(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function Xe(e, t, n) {
	rt(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function Ze(e, t) {
	rt(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function B(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function Qe(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (at(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (at(e, i, !0), n[i] = o);
	}
	return n;
}
function $e(e, t, n) {
	if (!t) return n ? z(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function et(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function tt(e, t = {}, n, r) {
	let i = {};
	return r || w(() => i.children = ct(e, t.children, i.children)), w(() => typeof t.ref == "function" && V(t.ref, e)), w(() => nt(e, t, n, !0, i, !0)), i;
}
function V(e, t, n) {
	return O(() => e(t, n));
}
function H(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return ct(e, t, r, n);
	w((r) => ct(e, t(), r, n), r);
}
function nt(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = ot(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || ct(e, t.children) : i[o] = ot(e, o, t[o], i[o], n, a, t);
}
function rt(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function it(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function at(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function ot(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return $e(e, n, r);
	if (t === "classList") return Qe(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = We.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (B(e, i, n, a), a && R([i]));
	} else if (t.slice(0, 5) === "attr:") z(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") Xe(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = Be.has(t)) || !i && ((u = Ue(t, e.tagName)) || (c = ze.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (rt(e)) return n;
		t === "class" || t === "className" ? Ze(e, n) : s && !c && !l ? e[it(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && Ge[t.split(":")[0]];
		r ? Ye(e, r, t, n) : z(e, Ve[t] || t, n);
	}
	return n;
}
function st(e) {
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
function ct(e, t, n, r, i) {
	let a = rt(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = dt(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = dt(e, n, r);
	} else if (o === "function") return w(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = ct(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (lt(o, t, n, i)) return w(() => n = ct(e, o, n, r, !0)), () => n;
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
			if (n = dt(e, n, r), s) return n;
		} else c ? n.length === 0 ? ut(e, o, r) : Ke(e, n, o) : (n && dt(e), ut(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = dt(e, n, r, t);
			dt(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function lt(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = lt(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = lt(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function ut(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function dt(e, t, n, r) {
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
var ft = "http://www.w3.org/2000/svg";
function pt(e, t = !1, n = void 0) {
	return t ? document.createElementNS(ft, e) : document.createElement(e, { is: n });
}
function mt(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = re(), o, s = !!t.context;
	return T(() => {
		s && (re().user = s = !1), o ||= ie(a, () => E(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = S(!1);
			b((n) => H(t, () => e() ? n() : o(), null)), j(() => n(!0));
		} else {
			let i = pt(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), H(a, o), t.appendChild(i), e.ref && e.ref(i), j(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
// src/shared/ask-protocol.ts
var ht = {
	major: 1,
	minor: 1
}, gt = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], _t = [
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
], vt = se(), yt = vt.Provider;
function bt() {
	let e = ce(vt);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
function xt(e, t = {}) {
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
			for (let e of _t) a.addEventListener(e, (t) => {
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
var St = Symbol("store-raw"), Ct = Symbol("store-node"), wt = Symbol("store-has"), Tt = Symbol("store-self");
function Et(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, Pt) }), !Array.isArray(e))) {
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
function Dt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function Ot(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[St]) return n;
	if (!Dt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = Ot(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = Ot(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function kt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function At(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = S(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function jt(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Ct || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Mt(e) {
	ne() && At(kt(e, Ct), Tt)();
}
function Nt(e) {
	return Mt(e), Reflect.ownKeys(e);
}
var Pt = {
	get(e, t, n) {
		if (t === St) return e;
		if (t === a) return n;
		if (t === o) return Mt(e), n;
		let r = kt(e, Ct), i = r[t], s = i ? i() : e[t];
		if (t === Ct || t === wt || t === "__proto__") return s;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			ne() && (typeof s != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (s = At(r, t, s)());
		}
		return Dt(s) ? Et(s) : s;
	},
	has(e, t) {
		return t === St || t === a || t === o || t === Ct || t === wt || t === "__proto__" || (ne() && At(kt(e, wt), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Nt,
	getOwnPropertyDescriptor: jt
};
function U(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[wt] && e[wt][t] && i !== void 0 && e[wt][t].$()) : (e[t] = n, e[wt] && e[wt][t] && i === void 0 && e[wt][t].$());
	let o = kt(e, Ct), s;
	if ((s = At(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = At(o, "length", a)) && s.$(e.length);
	}
	(s = o[Tt]) && s.$();
}
function Ft(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		It(i) || U(e, i, t[i]);
	}
}
function It(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Lt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = Ot(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && U(e, n, r);
		}
		U(e, "length", r);
	} else Ft(e, t);
}
function Rt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && It(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Rt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Rt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Rt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Rt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = Ot(a), r === void 0 || Dt(i) && Dt(a) && !Array.isArray(a) ? Ft(i, a) : U(e, r, a));
}
function zt(...[e, t]) {
	let n = Ot(e || {}), r = Array.isArray(n), i = Et(n);
	function a(...e) {
		D(() => {
			r && e.length === 1 ? Lt(n, e[0]) : Rt(n, e);
		});
	}
	return [i, a];
}
var Bt = Symbol("store-root");
function Vt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Ht(e, t, n, r, i) {
	if (Vt(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Bt && (!Dt(e) || !Dt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		U(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) Ht(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) U(a, n, e[n]);
				for (; n < e.length; n++) U(a, n, f[n]), Ht(e[n], a, n, r, i);
				a.length !== e.length && U(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (U(a, n, f[n]), Ht(e[n], a, n, r, i)) : U(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) Ht(e[t], a, t, r, i);
		a.length !== e.length && U(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) Vt(s[t]) || Ht(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && U(a, c[t], void 0);
}
function Ut(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = Ot(e);
	return (e) => {
		if (!Dt(e) || !Dt(i)) return i;
		let t = Ht(i, { [Bt]: e }, Bt, n, r);
		return t === void 0 ? e : t;
	};
}
var Wt = /* @__PURE__ */ new WeakMap(), Gt = {
	get(e, t) {
		if (t === St) return e;
		let n = e[t];
		if (t === a || t === o || t === Ct || t === wt || t === "__proto__") return n;
		let r;
		return Dt(n) ? Wt.get(n) || (Wt.set(n, r = new Proxy(n, Gt)), r) : n;
	},
	set(e, t, n) {
		return U(e, t, Ot(n)), !0;
	},
	deleteProperty(e, t) {
		return U(e, t, void 0, !0), !0;
	}
};
function Kt(e) {
	return (t) => {
		if (Dt(t)) {
			let n;
			(n = Wt.get(t)) || Wt.set(t, n = new Proxy(t, Gt)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [qt, Jt] = S(!1), [Yt, Xt] = S(!1), [Zt, Qt] = zt({}), $t = (e) => Zt[e] ?? Yt();
function en(e, t) {
	$t(e) !== t && Qt(e, t);
}
function tn(e) {
	D(() => {
		Xt(e), Qt(Ut({}));
	});
}
var nn = () => tn(!Yt()), [rn, an] = S(!1), [on, sn] = S(!1), cn = () => {
	sn(!on());
}, [ln, un] = S(!1), [W, dn] = S(!0), [G, fn] = S(0), [pn, mn] = S(0), [hn, gn] = S(0), [K, _n] = S(null), vn = { backAt: -1e9 }, yn, q = () => yn ?? document.body, bn = !1, xn = () => bn, Sn = (e) => {
	bn = e;
}, Cn = (e) => {
	yn = e;
};
function wn() {
	D(() => {
		Jt(!1), Xt(!1), an(!1), sn(!1), un(!1), dn(!0), fn(0), mn(0), gn(0), _n(null), Qt(Ut({}));
	});
}
// src/web/conversation/nav.ts
var Tn, En = (e) => {
	Tn = e;
};
function Dn(e, t) {
	Tn && Tn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, Tn.count())), t);
}
var On = (e) => Tn?.scrollToEnd(e);
function kn(e) {
	e ? On() : Tn ? Tn.stopFollow() : dn(!1);
}
var An = () => kn(!W()), jn = () => Tn?.userScroll(), Mn = () => Tn?.count() ?? 0, [Nn, Pn] = S([]), Fn = se(() => "desktop"), In = () => ce(Fn), [Ln, Rn] = S("desktop"), zn = () => Ln() === "phone";
function Bn(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return T(() => {
		let e = t();
		Rn(e), q().classList.toggle("layout-phone", e === "phone");
	}), j(() => {
		Rn("desktop"), q().classList.remove("layout-phone");
	}), N(Fn.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [Vn, Hn] = S(!1), Un, Wn = () => {
	clearTimeout(Un), Hn(!0);
}, Gn = () => {
	clearTimeout(Un), Un = setTimeout(() => Hn(!1), 250);
}, Kn = () => on() || !zn() && Vn(), [qn, Jn] = S(!1);
function Yn(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function Xn(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var Zn = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function Qn(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function $n(e) {
	xn() || (K() === null ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href)), _n(e);
}
function er() {
	K() !== null && (!xn() && history.state?.mdpFile ? history.back() : (vn.backAt = performance.now(), _n(null)));
}
function tr() {
	if (xn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (vn.backAt = performance.now()), _n(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var nr = 200, rr = 4, ir = /* @__PURE__ */ new Map(), ar = /* @__PURE__ */ new Map(), or = [], sr = 0;
function cr() {
	for (; sr < rr && or.length;) sr++, or.shift()();
}
function lr(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = ir.get(i);
	if (a) return Promise.resolve(a);
	let o = ar.get(i);
	return o || (o = new Promise((t, a) => {
		or.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				ir.set(i, e), ir.size > nr && ir.delete(ir.keys().next().value), t(e);
			}, a).finally(() => {
				sr--, ar.delete(i), cr();
			});
		}), cr();
	}), ar.set(i, o), o);
}
// src/web/conversation/prefs.ts
var ur = {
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
}, dr = document.documentElement, fr = (e) => {
	dr = e ?? document.documentElement;
}, [pr, mr] = S(dr.dataset.theme || "dark"), hr = "cp-theme:default";
function gr() {
	let e = getComputedStyle(dr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function _r(e) {
	dr.dataset.theme = e, mr(e);
}
function vr() {
	let e = gr();
	hr = `cp-theme:${e.name}`;
	let t = ur.get(hr);
	_r(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function yr() {
	let e = pr() === "dark" ? "light" : "dark";
	ur.set(hr, e), _r(e);
}
var br = [
	50,
	70,
	95
], [xr, Sr] = S(70);
function Cr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	dr.style.setProperty("--w", String(t / 100)), Sr(t), ur.set("cp-width", String(t));
}
var wr = () => Cr(br.find((e) => e > xr()) ?? br[0]), Tr = () => Cr(Number(ur.get("cp-width")) || 70), [Er, Dr] = S(ur.get("cp-header") === "pinned");
function Or() {
	let e = !Er();
	ur.set("cp-header", e ? "pinned" : "collapsed"), Dr(e);
}
var kr = ur, Ar = (e) => _r(e), jr = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, Mr = (e) => Math.round(e / 60) * 60;
function Nr(e, t, n = Pr()) {
	let r = `mdp:h:${e}`, i = Mr(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return jr.base + n * jr.promptLine + e.items * jr.perItem + e.counts.code * jr.perCode + e.counts.diagrams * jr.perDiagram;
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
			let t = Mr(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function Pr() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
var Fr = 44, Ir = (e, t, n) => Math.min(n, Math.max(t, e));
function Lr(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = Nr(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		W() && dn(!1);
	}, C = () => {
		D(() => {
			dn(!0), gn(0);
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
		fn(e), P();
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
		}, e(a + Fr));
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
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), mn(s.size), ee.observe(e.el), te.observe(e.el), ne.observe(e.sentinel), re.observe(e.sentinel), G() || A(), () => {
				if (ee.unobserve(e.el), te.unobserve(e.el), ne.unobserve(e.sentinel), re.unobserve(e.sentinel), M.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), O.delete(e.n) && e.n === k) {
					k = 0;
					for (let e of O) e > k && (k = e);
				}
				mn(s.size), A();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(se), ce.observe(se), ve.observe(e));
			let t = i();
			t && ye.observe(t);
			let n = xn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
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
			window.removeEventListener("scroll", Se), window.removeEventListener("scrollend", Me), window.removeEventListener("wheel", Oe), window.removeEventListener("keydown", ke), window.removeEventListener("touchmove", De), window.removeEventListener("pointerdown", Ae), window.removeEventListener("pointerup", je), window.removeEventListener("pointercancel", je), window.removeEventListener("hashchange", Ie), window.removeEventListener("resize", oe), En(void 0);
		}
	}, Fe;
	function P() {
		xn() || !v || Fe || (Fe = setTimeout(() => {
			if (Fe = void 0, d || K()) return;
			let e = W() || !G() ? "" : `#turn-${G()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Ie = () => {
		if (performance.now() - vn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== G() && Pe(Ir(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return xn() || window.addEventListener("hashchange", Ie), En(N), N;
}
// src/web/conversation/viewport.ts
var Rr = 8, zr = () => document.querySelector("header")?.getBoundingClientRect().height || 49, Br = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), Vr = () => zr() + Rr + Br(), Hr = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function Ur(e, t = 5e3, n = () => !1) {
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
var Wr = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function Gr(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return Ur(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var Kr = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", qr = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel";
function Jr(e) {
	return e.closest("details.tool-group") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var Yr = 10;
async function Xr(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(qr) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > Yr) {
			if (await Wr(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && Jr(e.parentElement);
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
		i.sort((e, t) => Qr(e).compareBoundaryPoints(Range.START_TO_START, Qr(t)));
	}
	return i;
}
var Zr = /* @__PURE__ */ new WeakMap();
function Qr(e) {
	if (e.range) return e.range;
	let t = Zr.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), Zr.set(e, t)), t;
}
var $r = (e) => (e.block ?? e.range).getBoundingClientRect(), ei = [];
function ti() {
	for (let e of ei) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	ei.length = 0;
}
function ni() {
	Kr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), ti();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function ri(e, t) {
	Kr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), Kr()) {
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
		ei.push(i);
	}
}
// src/web/conversation/search/state.ts
var ii = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function ai() {
	let e = Object.fromEntries(ii.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(kr.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [oi, si] = S(""), [ci, li] = S(kr.get("cp-search-all") === "1" ? "all" : "turn"), [ui, di] = S(ai()), [fi, pi] = S({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [mi, hi] = S(0);
function gi(e) {
	kr.set("cp-search-all", e === "all" ? "1" : "0"), li(e);
}
function _i(e) {
	let t = {
		...ui(),
		[e]: !ui()[e]
	};
	kr.set("cp-search-in", JSON.stringify(t)), di(t);
}
function vi() {
	K() || (un(!0), hi((e) => e + 1));
}
function yi() {
	un(!1);
}
var bi = () => ln() ? yi() : vi(), xi, Si, Ci = 0, J = 0, wi = 0, Ti = [], Ei = 0, Y = null, Di = /* @__PURE__ */ new Map(), Oi = Promise.resolve(), ki, Ai, ji = () => oi().toLowerCase(), Mi = () => new Set(ii.filter((e) => ui()[e])), Ni = () => ln() && !!oi().trim() && Mi().size > 0, Pi = () => Ti.map((e) => e.turn);
function Fi(e = !1, t = !1) {
	if (!Ni()) {
		pi({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => ci() === "turn" ? Di.get(e.turn)?.length ?? 0 : Y?.turn === e.turn && Di.has(e.turn) ? Di.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Ti) Y && e.turn < Y.turn && (i += n(e)), r += n(e);
	pi({
		cur: Y ? i + Y.i + 1 : 0,
		total: r,
		turns: Ti.length,
		busy: e,
		error: t
	});
}
var Ii = () => Y ? Di.get(Y.turn)?.[Y.i] : void 0, Li = Promise.resolve();
function Ri() {
	let e = ++wi;
	return Li = zi(e), Li.then(() => e === wi ? void 0 : Li);
}
async function zi(e) {
	if (!Ni()) return;
	let t = ji(), n = Mi();
	Kr() || ti();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => ci() === "all" || Number(e.dataset.n) === Ei);
	for (let a of i) {
		let i = await Xr(a, t, n, () => e !== wi);
		if (e !== wi) return;
		r.set(Number(a.dataset.n), i);
	}
	Di = r;
	let a = Y ? Di.get(Y.turn)?.length : void 0;
	Y && a !== void 0 && Y.i >= a && (Y.i = Math.max(0, a - 1)), ri([...Di.values()].flat(), Ii()), Ai?.takeRecords(), Fi();
}
var Bi, Vi = () => {
	clearTimeout(Bi), Bi = setTimeout(() => void Ri(), 150);
};
async function Hi(e, t, n) {
	if (!ui().tools || !xi) return;
	xi.ensureLoaded(e);
	let r = await Ur(() => {
		let t = xi.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== J);
	if (!r || n !== J) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await lr(Si, xi.id, e)).text.toLowerCase().includes(t);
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
			en(`g:${e.calls[0].id}`, !0);
			for (let e of o) en(`c:${e.id}`, !0);
			a = !0;
		}
	}
	a && await Ur(() => {
		let t = Hr(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== J);
}
async function Ui(e, t) {
	let n = Hr(e);
	return n && n.dataset.mounted === "true" || Dn(e, { align: "start" }), n = await Ur(() => {
		let t = Hr(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== J), !n || t !== J || (await Hi(e, ji(), t), t !== J) || (await Gr(n, () => t !== J), t !== J) ? [] : (await Ri(), Di.get(e) ?? []);
}
function Wi(e, t) {
	let n = (e) => {
		let t = Ii();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = $r(t), a = Vr(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - zr() - 6)), Math.abs(s) < 2 ? !1 : (jn(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === J && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function Gi(e, t = !1) {
	Kr() ? ri([...Di.values()].flat(), Ii()) : await Ri(), e === J && (Fi(), Wi(e, t));
}
async function Ki(e, t, n, r = Pi().length) {
	let i = await Ui(e, n);
	if (n === J) {
		if (i.length) Y = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await Gi(n, !0);
		else {
			let i = Pi(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return Ki(a, t, n, r - 1);
			Y = null, Fi();
		}
	}
}
function qi() {
	let e = Pi();
	return e.find((e) => e >= G()) ?? e[0];
}
async function Ji(e) {
	if (!Ni()) return;
	if (Zi) {
		clearTimeout(Xi), Zi = !1, Oi = Yi(!0), await Oi;
		return;
	}
	if (await Oi, Zi) return;
	let t = ++J, n = Pi();
	if (!n.length) return;
	if (!Y) {
		let n = qi();
		n !== void 0 && await Ki(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Di.get(Y.turn) ?? [], i = Y.i + e;
	if (i >= 0 && i < r.length) {
		Y = {
			turn: Y.turn,
			i
		}, await Gi(t);
		return;
	}
	let a = n.indexOf(Y.turn);
	await Ki(a < 0 ? qi() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function Yi(e) {
	let t = ++Ci;
	if (++J, ++wi, ki?.abort(), Y = null, Di = /* @__PURE__ */ new Map(), Ti = [], !Ni()) ni(), Fi();
	else {
		if (Ei = G(), Fi(!0), ci() === "turn") Ti = [{
			turn: Ei,
			count: 0,
			kinds: {}
		}];
		else {
			ki = new AbortController();
			let e = ii.filter((e) => ui()[e]).join(",");
			try {
				let n = await Si.fetch(`search?q=${encodeURIComponent(oi().slice(0, 200))}&in=${e}`, { signal: ki.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Ci) return;
				Ti = r.hits;
			} catch (e) {
				t === Ci && e.name !== "AbortError" && (ni(), Fi(!1, !0));
				return;
			}
		}
		if (t === Ci) {
			if (await Ri(), e) {
				let e = ci() === "turn" ? Ei : qi(), t = ++J;
				e !== void 0 && Ti.length ? await Ki(e, "first", t) : Fi();
			}
			Fi();
		}
	}
}
var Xi, Zi = !1;
function Qi(e, t = 180) {
	clearTimeout(Xi), Zi = e, Xi = setTimeout(() => {
		Zi = !1, Oi = Yi(e);
	}, t);
}
function $i() {
	clearTimeout(Xi), Ci++, J++, wi++, ki?.abort(), Y = null, Di = /* @__PURE__ */ new Map(), Ti = [], ni(), si(""), Fi();
}
function ea(e, t) {
	xi = e, Si = t, T(k([
		oi,
		ci,
		ui
	], () => {
		ln() && Qi(!0);
	}, { defer: !0 })), T(k(G, () => {
		ln() && ci() === "turn" && oi().trim() && Qi(!1, 250);
	}, { defer: !0 })), T(k(ln, (e) => {
		if (!e) {
			Ai?.disconnect(), Ai = void 0, $i();
			return;
		}
		let t = document.getElementById("content");
		t && !Ai && (Ai = new MutationObserver(() => {
			Ni() && Vi();
		}), Ai.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), j(() => {
		Ai?.disconnect(), clearTimeout(Xi), clearTimeout(Bi);
	});
}
// src/web/conversation/icons.tsx
var ta = /*#__PURE__*/ L("<svg viewBox=\"0 0 24 24\"fill=none>"), na = /*#__PURE__*/ L("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), ra = /*#__PURE__*/ L("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), ia = /*#__PURE__*/ L("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), aa = /*#__PURE__*/ L("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), oa = /*#__PURE__*/ L("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), sa = /*#__PURE__*/ L("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), ca = /*#__PURE__*/ L("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), la = /*#__PURE__*/ L("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), ua = /*#__PURE__*/ L("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), da = /*#__PURE__*/ L("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), fa = /*#__PURE__*/ L("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), pa = /*#__PURE__*/ L("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), ma = /*#__PURE__*/ L("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), ha = /*#__PURE__*/ L("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), ga = /*#__PURE__*/ L("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), _a = /*#__PURE__*/ L("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), va = /*#__PURE__*/ L("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), ya = /*#__PURE__*/ L("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), ba = /*#__PURE__*/ L("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), xa = /*#__PURE__*/ L("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), Sa = /*#__PURE__*/ L("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), Ca = /*#__PURE__*/ L("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), wa = /*#__PURE__*/ L("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Ta = /*#__PURE__*/ L("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Ea = /*#__PURE__*/ L("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), Da = /*#__PURE__*/ L("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), Oa = /*#__PURE__*/ L("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), ka = /*#__PURE__*/ L("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Aa = /*#__PURE__*/ L("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), ja = /*#__PURE__*/ L("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Ma = /*#__PURE__*/ L("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Na = /*#__PURE__*/ L("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), Pa = /*#__PURE__*/ L("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Fa = /*#__PURE__*/ L("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), Ia = /*#__PURE__*/ L("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), La = (e, t, n = {}) => (() => {
	var r = ta();
	return z(r, "width", e), z(r, "height", e), tt(r, n, !0, !0), H(r, t), r;
})(), Ra = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, za = (e) => La(e.size ?? 16, na()), Ba = (e) => La(e.size ?? 14, (() => {
	var e = ra();
	return tt(e, Ra, !0, !1), e;
})()), Va = (e) => La(e.size ?? 15, (() => {
	var e = ia();
	return tt(e, Ra, !0, !1), e;
})()), Ha = (e) => La(e.size ?? 14, [aa(), (() => {
	var e = oa();
	return tt(e, Ra, !0, !1), e;
})()]), Ua = (e) => La(e.size ?? 15, [sa(), ca()]), Wa = (e) => La(e.size ?? 16, la()), Ga = (e) => La(e.size ?? 16, [ua(), da()]), Ka = (e) => (() => {
	var t = fa();
	return H(t, e), t;
})(), qa = () => Ka(pa()), Ja = () => Ka([
	ma(),
	ha(),
	ga(),
	_a()
]), Ya = () => Ka([
	ma(),
	ha(),
	va(),
	ya()
]), Xa = () => Ka(ba()), Za = (e) => La(e.size ?? 15, [xa(), Sa()]), Qa = (e, t, n = !1) => (() => {
	var r = Ca();
	return z(r, "width", e), z(r, "height", e), z(r, "fill", n ? "currentColor" : "none"), z(r, "stroke", n ? "none" : "currentColor"), H(r, t), r;
})(), $a = (e) => Qa(e.size ?? 12, wa(), !0), eo = (e) => Qa(e.size ?? 12, Ta()), to = (e) => Qa(e.size ?? 12, Ea()), no = (e) => Qa(e.size ?? 12, Da()), ro = (e) => Qa(e.size ?? 12, [Oa(), ka()]), io = (e) => Qa(e.size ?? 12, [Aa(), ja()]), ao = (e) => Qa(e.size ?? 10, Ma()), oo = (e) => Qa(e.size ?? 11, [Na(), Pa()]), so = (e) => Qa(e.size ?? 12, Fa()), co = (e) => Qa(e.size ?? 11, Ia()), lo = /*#__PURE__*/ L("<span>"), uo = /*#__PURE__*/ L("<a target=_blank rel=\"noopener noreferrer\">"), fo = /*#__PURE__*/ L("<button>"), po = /*#__PURE__*/ L("<span class=updated data-testid=conn>"), mo = /*#__PURE__*/ L("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), ho = /*#__PURE__*/ L("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), go = /*#__PURE__*/ L("<button class=\"btn btn-text\">");
function _o(e) {
	let t = [I(() => e.icon), (() => {
		var t = lo();
		return H(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = uo();
		return H(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && Ze(n, t.e = r), i !== t.t && z(n, "href", t.t = i), a !== t.a && z(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = fo();
		return B(n, "click", e.onClick, !0), H(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && Ze(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && z(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = lo();
		return H(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && Ze(n, t.e = r), i !== t.t && z(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var vo = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function yo(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = S(!1);
	T(() => {
		xn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = ho(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => Jt(!qt()), H(l, N(za, {})), H(u, i), H(d, N(F, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => N(_o, {
				cls: "meta-ws",
				get icon() {
					return N(qa, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), H(d, N(F, {
			get when() {
				return n()?.branch;
			},
			children: (e) => N(_o, {
				cls: "meta-branch",
				get icon() {
					return N(Ja, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return I(() => !!n().repoUrl)() ? vo(n().repoUrl, e()) : void 0;
				}
			})
		}), null), H(d, N(F, {
			get when() {
				return I(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return N(_o, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return N(Ya, {});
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
		}), null), H(d, N(_o, {
			cls: "meta-id",
			get icon() {
				return N(Xa, {});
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
		}), null), H(c, N(F, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = po();
				return H(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), B(f, "click", nn, !0), B(m, "click", wr, !0), H(m, N(Ba, {}), h), H(h, xr, g), _.$$input = (e) => Cr(Number(e.currentTarget.value)), B(v, "click", An, !0), H(v, N(Va, {})), H(c, N(F, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = mo(), n = e.firstChild, r = n.firstChild;
				return B(e, "mouseleave", Gn), B(e, "mouseenter", Wn), B(n, "click", cn, !0), H(n, N(Ha, {}), r), H(r, () => t().files.length), w(() => n.classList.toggle("active", !!on())), e;
			}
		}), y), B(y, "click", bi, !0), H(y, N(Ua, {})), B(b, "click", yr, !0), H(b, N(F, {
			get when() {
				return pr() === "dark";
			},
			get fallback() {
				return N(Ga, {});
			},
			get children() {
				return N(Wa, {});
			}
		})), H(c, N(P, {
			get each() {
				return Nn();
			},
			children: (e) => (() => {
				var t = go();
				return B(t, "click", e.onClick, !0), H(t, () => e.label), w((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && z(t, "title", n.e = r), i !== n.t && z(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), B(x, "click", Or, !0), H(x, N(Za, {})), w((e) => {
			var t = !!Er(), n = !!qt(), r = !!Yt(), i = xr() > 50, a = !!W(), s = !!ln(), c = !!Er(), u = Er() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && z(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), w(() => _.value = xr()), o;
	})();
}
R(["click", "input"]);
// src/web/render/enhance.ts
var bo = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", xo = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", So = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function Co(e, t = document) {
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
function wo(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = bo, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = xo, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = bo, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function To(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function Eo(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = So(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function Do(e) {
	Co(e, e.ownerDocument), wo(e, e.ownerDocument), To(e);
}
// src/web/diagrams/contrast.ts
var Oo;
function ko(e) {
	if (!e || e === "none" || (Oo === void 0 && (Oo = document.createElement("canvas").getContext("2d")), !Oo)) return null;
	Oo.fillStyle = "#010203", Oo.fillStyle = e;
	let t = Oo.fillStyle;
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
function Ao(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(ko(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && ko(getComputedStyle(t).fill);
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
var jo = .2, Mo = 8, No = 1.25, Po = /* @__PURE__ */ new Map(), Fo = /* @__PURE__ */ new WeakMap();
function Io(e) {
	Fo.get(e)?.(), Fo.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function Lo(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		Ro(e, t, "Mermaid produced no SVG");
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
	}, u = Po.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? Po.delete(s) : Po.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(Mo, Math.max(jo, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = zn();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / No, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(No, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", Ko) : l("⛶", "Full screen (or double-click)", () => Go(e));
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
	let S = !i && zn(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, ee = !1, te = (t) => {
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
				let { a: e, b: t } = D(), n = Math.min(Mo, Math.max(jo, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = te({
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
			}, d(), Jo(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", O, b), e.addEventListener("pointercancel", O, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || Go(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? Ko() : Go(e));
	}, b), Fo.set(e, () => y.abort());
}
function Ro(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = bo, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = xo, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = bo, s.classList.remove("copied");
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
var zo = null, Bo = null, Vo = "", Ho = 0, Uo = 0;
function Wo(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function Go(e) {
	let t = e.dataset.source ?? "", n = ds(t);
	if (!n) return;
	let r = !zo;
	qo(!0), Bo = e, Vo = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, Po.delete(`full:${t}`), Lo(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && Ko();
	}), r && (Uo = window.scrollY, addEventListener("keydown", Yo, !0)), q().append(i), q().classList.add("mmd-locked"), zo = i, an(!0);
	let o = Wo(e), s = o.indexOf(e);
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
				e.stopPropagation(), Jo(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var Ko = () => qo(!1);
function qo(e) {
	zo && (zo.remove(), zo = null, Bo = null, e || (removeEventListener("keydown", Yo, !0), q().classList.remove("mmd-locked"), an(!1), Math.abs(window.scrollY - Uo) > 1 && window.scrollTo({
		top: Uo,
		behavior: "instant"
	})));
}
async function Jo(e) {
	if (!zo || !Bo) return;
	let t = ++Ho, n = Wo(Bo.isConnected ? Bo : document.body), r = n.indexOf(Bo);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === Vo)), r += e; n[r]; r += e) {
		let e = await us(n[r]);
		if (t !== Ho || !zo) return;
		if (e) {
			Go(n[r]);
			return;
		}
	}
}
function Yo(e) {
	if (!(!zo || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") Ko();
		else if (e.key === "ArrowLeft") Jo(-1);
		else if (e.key === "ArrowRight") Jo(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var Xo = /* @__PURE__ */ new Map(), Zo = /* @__PURE__ */ new WeakMap(), Qo = (e, t) => `${e ? "d" : "l"}\n${t}`, $o = () => pr() === "dark", es, ts = () => es ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), ns = Promise.resolve(), rs = () => new Promise((e) => requestAnimationFrame(() => e()));
function is(e) {
	let t = ns.then(e);
	return ns = t.then(rs, rs), t;
}
var as;
function os(e, t) {
	as || (as = document.createElement("div"), as.setAttribute("aria-hidden", "true"), as.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(as), as.innerHTML = e;
	let n = as.querySelector("svg");
	n && Ao(n, t);
	let r = as.innerHTML;
	return as.replaceChildren(), as.remove(), r;
}
var ss = /* @__PURE__ */ new Map();
function cs(e, t) {
	let n = Qo(t, e), r = Xo.get(n);
	if (r) return Promise.resolve(r);
	let i = ss.get(n);
	return i || (i = is(async () => {
		let r = Xo.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await ts();
			i = { svg: os(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return Xo.set(n, i), i;
	}).finally(() => ss.delete(n)), ss.set(n, i)), i;
}
function ls(e, t, n, r) {
	return t.shown = Qo(r, t.source), Io(e), n.error === void 0 ? Lo(e, t.source, n.svg) : Ro(e, t.source, n.error), n.error === void 0;
}
function us(e) {
	let t = Zo.get(e);
	if (!t) return Promise.resolve(!1);
	let n = $o(), r = Qo(n, t.source), i = Xo.get(r);
	if (i) return t.shown !== r && ls(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = cs(t.source, n).then((r) => (t.pending = null, !e.isConnected || $o() !== n ? r.error === void 0 : ls(e, t, r, n)));
	return t.pending = a, a;
}
var ds = (e) => Xo.get(Qo($o(), e))?.svg, fs;
function ps() {
	return fs || typeof IntersectionObserver > "u" ? fs : fs = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = Zo.get(e);
			!n || !e.isConnected ? fs.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== Qo($o(), n.source) && us(e));
		}
	}, { rootMargin: "200% 0px" });
}
function ms(e) {
	let t = e.dataset.source ?? "", n = Zo.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, Zo.set(e, n);
		let r = Xo.get(Qo($o(), t));
		r && ls(e, n, r, $o()), ps()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : Xo.get(n.shown);
		t && ls(e, n, t, n.shown.startsWith("d"));
	}
}
b(() => {
	T(k(pr, () => {
		Ko(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = Zo.get(e);
			t?.near && t.shown !== Qo($o(), t.source) && us(e);
		});
	}, { defer: !0 }));
});
function hs() {
	fs?.disconnect(), fs = void 0, Ko();
}
// src/web/render/md.ts
var gs, _s = 1, vs = /* @__PURE__ */ new Map();
function ys() {
	if (gs) return gs;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-BvQVQRdT.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = vs.get(e.data.id);
		t && (vs.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of vs.values()) t.reject(Error(e.message || "markdown worker failed"));
		vs.clear(), gs = void 0;
	}, gs = e, e;
}
function bs() {
	gs?.terminate(), gs = void 0;
	for (let e of vs.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	vs.clear();
}
function xs(e, t = { demote: !1 }) {
	let n = _s++;
	return new Promise((r, i) => {
		vs.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		ys().postMessage(a);
	});
}
var Ss = "data-key", Cs = /* @__PURE__ */ new Set(["heading"]);
function ws(t) {
	return e.sanitize(t);
}
function Ts(e) {
	return e.querySelector("pre > code");
}
function Es(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(Ss, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), Do(r), r;
}
function Ds(e, t, n, r) {
	let i = Ts(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", ws(t[e]));
}
async function Os(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(Ss);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await ks(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= Es(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await ks(), c = performance.now()), Ds(t, a.more, e, e + 1), e++;
		}
	}
	return js(e, o, t), o;
}
function ks() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function As(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function js(e, t, n) {
	Eo(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (Cs.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? As(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, ms(t));
		}
	});
}
// src/web/conversation/Md.tsx
var Ms = /*#__PURE__*/ L("<div>"), Ns = 300, Ps = /* @__PURE__ */ new Map();
function Fs(e) {
	let t = Ps.get(e);
	return t ? (Ps.delete(e), Ps.set(e, t), Promise.resolve(t)) : xs(e, { demote: !0 }).then((t) => (Ps.set(e, t), Ps.size > Ns && Ps.delete(Ps.keys().next().value), t));
}
function Is(e) {
	let t, n = 0;
	return T(() => {
		let r = e.text, i = ++n;
		Fs(r).then(async (r) => {
			i === n && (await Os(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), j(() => {
		n++;
	}), (() => {
		var n = Ms(), r = t;
		return typeof r == "function" ? V(r, n) : t = n, w(() => Ze(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/ToolCalls.tsx
var Ls = /*#__PURE__*/ L("<div class=call-part><div class=call-part-title>"), Rs = /*#__PURE__*/ L("<div class=call-loading>Loading…"), zs = /*#__PURE__*/ L("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), Bs = /*#__PURE__*/ L("<div class=call-loading>(empty)"), Vs = /*#__PURE__*/ L("<span class=call-status>"), Hs = /*#__PURE__*/ L("<div class=call-loading data-testid=call-running>Running…"), Us = /*#__PURE__*/ L("<div class=call-body>"), Ws = /*#__PURE__*/ L("<details data-testid=tool-call><summary><b></b> <span class=call-label>"), Gs = /*#__PURE__*/ L("<span class=tg-failed data-testid=tg-failed> · <!> failed"), Ks = /*#__PURE__*/ L("<div class=tool-calls>"), qs = /*#__PURE__*/ L("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), Js = /*#__PURE__*/ L("<span class=tg-running data-testid=tg-running> · running: "), Ys = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function Xs(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var Zs = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Qs(e) {
	let t = bt(), [n, r] = S(!1), [i] = te(() => ({
		h: e.hash,
		f: n()
	}), (n) => lr(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = Ls();
		return H(t.firstChild, () => e.title), H(t, N(F, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return Rs();
			},
			children: (t) => [N(F, {
				get when() {
					return t().text;
				},
				get fallback() {
					return Bs();
				},
				get children() {
					return N(Is, { get text() {
						return Xs(t().text, e.lang);
					} });
				}
			}), N(F, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = zs(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return H(e, () => Ys(new Blob([t().text]).size), n), H(e, () => Ys(t().truncated), a), o.$$click = () => r(!0), H(o, () => i.loading ? "Loading…" : "Load full"), w(() => o.disabled = i.loading), e;
				}
			})]
		}), null), w(() => z(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
function $s(e) {
	let t = () => `c:${e.call.id}`, n = () => $t(t()), r;
	return (() => {
		var i = Ws(), a = i.firstChild, o = a.firstChild, s = o.nextSibling.nextSibling;
		i.addEventListener("toggle", () => en(t(), r.open));
		var c = r;
		return typeof c == "function" ? V(c, i) : r = i, H(o, () => e.call.name), H(s, (() => {
			var t = I(() => !!e.call.label.startsWith(e.call.name));
			return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
		})()), H(a, N(F, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = Vs();
				return H(t, () => e.call.status), t;
			}
		}), null), H(i, N(F, {
			get when() {
				return n();
			},
			get children() {
				var t = Us();
				return H(t, N(Qs, {
					get session() {
						return e.session;
					},
					title: "Input",
					get hash() {
						return e.call.inRef;
					},
					lang: "json"
				}), null), H(t, N(Le, { get children() {
					return [N(Re, {
						get when() {
							return e.call.outRef;
						},
						children: (t) => N(Qs, {
							get session() {
								return e.session;
							},
							title: "Output",
							get hash() {
								return t();
							},
							lang: "text"
						})
					}), N(Re, {
						get when() {
							return e.call.status === "running";
						},
						get children() {
							return Hs();
						}
					})];
				} }), null), t;
			}
		}), null), w((t) => {
			var r = `tool-call call-${e.call.status}`, a = n();
			return r !== t.e && Ze(i, t.e = r), a !== t.t && (i.open = t.t = a), t;
		}, {
			e: void 0,
			t: void 0
		}), i;
	})();
}
function ec(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => $t(t()), r = () => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.calls) t.set(n.name, (t.get(n.name) ?? 0) + 1);
		return [...t].map(([e, t]) => t > 1 ? `${e} ×${t}` : e).join(", ");
	}, i = () => e.calls.filter((e) => e.status === "failed").length, a = () => e.calls.findLast((e) => e.status === "running"), o;
	return (() => {
		var s = qs(), c = s.firstChild, l = c.firstChild, u = l.firstChild;
		l.nextSibling, s.addEventListener("toggle", () => en(t(), o.open));
		var d = o;
		return typeof d == "function" ? V(d, s) : o = s, H(l, () => e.calls.length, u), H(l, () => e.calls.length === 1 ? "" : "s", null), H(c, r, null), H(c, N(F, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = Gs(), t = e.firstChild.nextSibling;
				return t.nextSibling, H(e, i, t), e;
			}
		}), null), H(c, N(F, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = Js();
				return t.firstChild, H(t, () => Zs(e()), null), t;
			})()
		}), null), H(s, N(F, {
			get when() {
				return n();
			},
			get children() {
				var t = Ks();
				return H(t, N(P, {
					get each() {
						return e.calls;
					},
					children: (t) => N($s, {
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
R(["click"]);
// src/web/conversation/TurnView.tsx
var tc = /*#__PURE__*/ L("<button type=button class=prompt-more data-testid=prompt-more>"), nc = /*#__PURE__*/ L("<div class=user-prompt data-testid=user-prompt><div class=prompt-body>"), rc = /*#__PURE__*/ L("<div class=prompt-text>"), ic = /*#__PURE__*/ L("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), ac = /*#__PURE__*/ L("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), oc = /*#__PURE__*/ L("<div class=turn-items>"), sc = /*#__PURE__*/ L("<div class=assistant-msg>"), cc = /* @__PURE__ */ new Set();
function lc(e) {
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
function uc(e) {
	let [t, n] = S(null), [r, i] = S(cc.has(e.n)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(lc(a));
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
		t ? cc.add(e.n) : cc.delete(e.n), i(t);
	};
	return (() => {
		var n = nc(), i = n.firstChild, o = a;
		return typeof o == "function" ? V(o, i) : a = i, H(i, N(F, {
			get when() {
				return e.turn;
			},
			get fallback() {
				return (() => {
					var t = rc();
					return H(t, () => e.entry.prompt), t;
				})();
			},
			children: (e) => N(Is, {
				class: "prompt-text",
				get text() {
					return e().prompt;
				},
				onSettled: l
			})
		})), H(n, N(F, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = tc();
				return e.$$click = u, H(e, () => r() ? "Show less" : "Read more"), w(() => z(e, "aria-expanded", r())), e;
			}
		}), null), w((e) => {
			var a = !(t() === null || r()), o = t() !== null, s = t() === null ? void 0 : `${t()}px`;
			return a !== e.e && n.classList.toggle("collapsed", e.e = a), o !== e.t && n.classList.toggle("expandable", e.t = o), s !== e.a && et(i, "--prompt-cut", e.a = s), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function dc(e) {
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
			var t = ic(), n = t.firstChild, r = n.nextSibling;
			return B(t, "click", e.onBar, !0), H(n, () => e.entry.n), H(r, () => e.entry.prompt), t;
		})(),
		N(uc, {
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
			var t = oc();
			return H(t, N(F, {
				get when() {
					return !n();
				},
				get children() {
					var e = ac();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), H(t, N(Ie, {
				get each() {
					return n()?.items ?? [];
				},
				children: (t) => N(Le, { get children() {
					return [N(Re, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var e = sc();
							return H(e, N(Is, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return c();
								}
							})), e;
						}
					}), N(Re, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return N(ec, {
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
R(["click"]);
// src/web/conversation/ConversationList.tsx
var fc = /*#__PURE__*/ L("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), pc = /*#__PURE__*/ L("<button type=button class=new-pill data-testid=new-pill>"), mc = /*#__PURE__*/ L("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), hc = /*#__PURE__*/ L("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), gc = /*#__PURE__*/ L("<div class=status-msg>No messages yet."), _c = /*#__PURE__*/ L("<main id=content data-testid=conversation>"), vc = /*#__PURE__*/ L("<div class=status-msg>");
function yc(e) {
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
		var n = fc(), o = n.firstChild, d = s;
		typeof d == "function" ? V(d, n) : s = n, z(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? V(f, o) : c = o, H(n, N(F, {
			get when() {
				return t();
			},
			get children() {
				return N(dc, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => Dn(l, { align: "start" })
				});
			}
		}), null), w((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && z(n, "data-mounted", i.e = o), s !== i.t && z(n, "data-state", i.t = s), c !== i.a && z(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && et(n, "height", i.i = d), f !== i.n && et(n, "min-height", i.n = f), p !== i.s && et(n, "--ih", i.s = p), i;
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
function bc() {
	let e = In(), t = () => !W() && (hn() > 0 || e() === "phone");
	return (() => {
		var e = pc();
		return e.$$click = () => On(), H(e, N(F, {
			get when() {
				return hn() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					I(() => hn()),
					" new"
				];
			}
		})), w((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && z(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function xc() {
	return (() => {
		var e = mc(), t = e.firstChild.nextSibling;
		return t.nextSibling, H(e, G, t), H(e, pn, null), w(() => e.classList.toggle("shown", pn() > 0)), e;
	})();
}
function Sc(e) {
	return N(F, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return hc();
		}
	});
}
function Cc(e) {
	let t = Lr(e.session);
	return j(() => t.dispose()), A(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!W() && e.added > 0 && gn((t) => t + e.added);
	}), T(k(W, () => t.scheduleHash(), { defer: !0 })), T(() => {
		document.documentElement.dataset.currentTurn = String(G());
	}), window.__list = { ctrl: t }, [
		N(P, {
			get each() {
				return e.turns;
			},
			children: (n) => N(yc, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		N(Sc, { get session() {
			return e.session;
		} }),
		N(F, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return gc();
			}
		})
	];
}
function wc(e) {
	return [
		(() => {
			var t = _c();
			return H(t, N(F, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = vc();
						return H(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => N(Tc, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		N(bc, {}),
		N(xc, {})
	];
}
function Tc(e) {
	return N(F, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return gc();
		},
		get children() {
			return N(Cc, {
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
R(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Ec = /*#__PURE__*/ L("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Dc = /*#__PURE__*/ L("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Oc(e) {
	let t;
	return T(k([G, qt], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), N(F, {
		get when() {
			return qt();
		},
		get children() {
			var n = Ec(), r = n.firstChild, i = t;
			return typeof i == "function" ? V(i, r) : t = r, H(r, N(P, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Dc(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Dn(e.n, { align: "start" }), zn() && Jt(!1);
					}, H(r, () => e.n), H(i, () => e.prompt), w((r) => {
						var i = e.n, a = G() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && z(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && z(n, "title", r.o = s), r;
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
R(["click"]);
// src/web/conversation/search/SearchBar.tsx
var kc = /*#__PURE__*/ L("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Ac = /*#__PURE__*/ L("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), jc = /*#__PURE__*/ L("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), Mc = /*#__PURE__*/ L("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), Nc = /*#__PURE__*/ L("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), Pc = /*#__PURE__*/ L("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), Fc = /*#__PURE__*/ L("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), Ic = /*#__PURE__*/ L("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), Lc = /*#__PURE__*/ L("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), Rc = /*#__PURE__*/ L("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), zc = /*#__PURE__*/ L("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), Bc = /*#__PURE__*/ L("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), Vc = /*#__PURE__*/ L("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), Hc = /*#__PURE__*/ L("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), Uc = (e) => (() => {
	var t = kc();
	return H(t, e), t;
})(), Wc = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => Uc([Ac(), jc()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => Uc(Mc())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => Uc(Nc())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => Uc([
			Pc(),
			Fc(),
			Ic()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => Uc([
			Lc(),
			Rc(),
			zc()
		])
	}
], Gc = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function Kc() {
	let e, [t, n] = S(null);
	T(k(mi, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), T(k(ln, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: ci() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: Gc,
		focus: ci() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), yi();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), gi(ci() === "all" ? "turn" : "all");
				return;
			}
			let t = Wc.find((t) => t.code === e.code);
			t && (e.preventDefault(), _i(t.kind));
		}
	}, o = () => {
		let e = fi();
		return oi().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return N(F, {
		get when() {
			return ln();
		},
		get children() {
			var s = Bc(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, H(l, N(Ua, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), Ji(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => si(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? V(y, u) : e = u, H(d, o), f.$$click = () => void Ji(-1), p.$$click = () => void Ji(1), B(m, "click", yi, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				gi(e.currentTarget.checked ? "all" : "turn"), i();
			}), H(v, N(P, {
				each: Wc,
				children: (e) => (() => {
					var t = Vc(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						_i(e.kind), r(e);
					}), H(t, () => e.icon(), i), H(i, () => e.label), H(a, () => e.key, null), w(() => z(n, "data-testid", `search-kind-${e.kind}`)), w(() => n.checked = ui()[e.kind]), t;
				})()
			})), H(s, N(F, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = Hc(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return H(r, () => e().title), H(n, () => e().text, null), w(() => z(i, "data-focus", e().focus)), t;
				})()
			}), null), w((e) => {
				var t = ci() === "all" ? "Search all turns…" : "Search this turn…", n = fi().turns ? `${fi().turns} turn${fi().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && z(u, "placeholder", e.e = t), n !== e.t && z(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), w(() => u.value = oi()), w(() => _.checked = ci() === "all"), s;
		}
	});
}
R([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/draft.ts
var [qc, Jc] = S(""), [Yc, Xc] = S(!1), [Zc, Qc] = S(!1), [$c, el] = S(null), [tl, nl] = S(null), [rl, il] = S(!1), [al, ol] = S([]), sl = (e) => {
	ol((t) => t.filter((t) => t.id !== e));
}, cl, ll, ul = 0, dl = "", fl = null, pl, ml = (e) => {
	pl = e;
}, hl = (e, t = {}) => ll.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), gl = () => !bl() && !!cl?.state.prompt?.reachable, _l = () => !!cl?.state.prompt?.ops.steer, vl;
function yl(e, t) {
	cl = e, ll = t, vl?.(), vl = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
		D(() => {
			ol((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped")
			}].slice(-5)), e.text && !qc().trim() && (Jc(e.text), Qc(!1));
		});
	}), e.onDraft((e) => {
		xl(!1), $c() || fl !== null || (Yc() ? e.rev <= ul || (e.text === qc() ? (ul = e.rev, dl = e.text, Qc(!1)) : Qc(!0)) : e.rev >= ul && D(() => {
			ul = e.rev, dl = e.text, Jc(e.text), Qc(!1);
		}));
	});
}
var [bl, xl] = S(!1);
function Sl(e) {
	return e === 404 && (xl(!0), !0);
}
async function Cl() {
	if (!cl) return;
	let e;
	try {
		e = await hl("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		Sl(e.status);
		return;
	}
	let t = await e.json();
	$c() || D(() => {
		qc() === dl ? (ul = t.rev, dl = t.text, Jc(t.text), Qc(!1)) : t.text === dl ? ul = t.rev : Qc(!0);
	});
}
async function wl(e = !1) {
	if (!cl || rl() || $c() && !e) return;
	let t = e ? $c().mine : qc();
	if (e || t !== dl && fl !== t) {
		fl = t;
		try {
			let n = await hl("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? $c().rev : ul,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				ul = r.rev, dl = t, Jc(t), el(null), Qc(!1), nl(null);
			}) : n.status === 409 ? D(() => {
				Jc(t), el({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), Qc(!1);
			}) : Sl(n.status) || nl(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			nl("Could not save the draft: the viewer is not reachable.");
		} finally {
			fl = null;
		}
	}
}
var Tl = () => wl(!0);
function El() {
	let e = $c();
	e && D(() => {
		ul = e.rev, dl = e.theirs, Jc(e.theirs), el(null), Qc(!1);
	});
}
var Dl = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
};
async function Ol(e) {
	if (!cl || rl() || e === "steer" && !_l()) return;
	let t = qc();
	if (t.trim()) {
		il(!0), nl(null);
		try {
			let n = await hl("submit", {
				method: "POST",
				body: JSON.stringify({
					text: t,
					mode: e
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				ul = r.rev ?? ul, dl = r.text ?? "", Jc(dl), el(null), Qc(!1);
			}) : nl(`${Dl[r.error] ?? `Failed (${n.status})`}${r.message ? `: ${r.message}` : ""}`);
		} catch {
			nl("Could not send: the viewer is not reachable.");
		} finally {
			il(!1);
		}
	}
}
function kl() {
	pl?.focus();
}
function Al(e, t) {
	Jc(e), pl && (pl.value !== e && (pl.value = e), pl.setSelectionRange(t, t));
}
function jl() {
	let e = () => !!pl && document.activeElement === pl, t = () => {
		e() && (document.hidden ? wl() : Cl());
	}, n = () => {
		e() && wl();
	}, r = () => {
		e() && Cl();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function Ml() {
	D(() => {
		Jc(""), Xc(!1), Qc(!1), el(null), nl(null), il(!1), xl(!1), ol([]);
	}), vl?.(), vl = void 0, cl = void 0, ll = void 0, pl = void 0, ul = 0, dl = "", fl = null;
}
// src/web/conversation/asks/state.ts
var [Nl, Pl] = S(!1), [Fl, Il] = S(null), [Ll, Rl] = S(!1), [zl, Bl] = S(null), [Vl, Hl] = S(null), [Ul, Wl] = S(/* @__PURE__ */ new Set()), [Gl, Kl] = S(), ql, Jl = "desktop", Yl = /* @__PURE__ */ new Map(), Xl = 1500, Zl = () => (Gl()?.state.asks ?? []).filter((e) => !Ul().has(e.id)), Ql = () => {
	let e = Zl();
	return e.find((e) => e.id === Vl()) ?? e[0];
}, $l = () => ({
	i: Math.max(0, Zl().findIndex((e) => e.id === Ql()?.id)),
	n: Zl().length
});
function eu() {
	Zl().length && (Bl(null), Pl(!0));
}
function tu(e) {
	return Zl().some((t) => t.id === e) ? (Hl(e), eu(), !0) : !1;
}
function nu() {
	Pl(!1), Il(null), Bl(null);
}
function ru(e) {
	let t = Zl(), n = t[(t.findIndex((e) => e.id === Ql()?.id) + e + t.length) % t.length];
	n && (Hl(n.id), Bl(null));
}
var iu = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function au(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${iu[e.by]}`;
}
function ou(e, t, n = "desktop") {
	Kl(e), Jl = n, ql = t, T(() => {
		for (let t of e.state.asks) Yl.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = Nl() && Ql()?.id === e.id ? Yl.get(e.id) : void 0;
		Yl.delete(e.id), t && e.by !== Jl ? (Il({
			ask: t,
			note: au(e)
		}), setTimeout(() => {
			Fl()?.ask.id === e.id && (Il(null), Zl().length || Pl(!1));
		}, Xl)) : Zl().length || Pl(!1);
	});
	return () => {
		r(), Kl(void 0), ql = void 0, Yl.clear(), Pl(!1), Il(null), Wl(/* @__PURE__ */ new Set()), Hl(null);
	};
}
var su = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function cu(e, t) {
	if (ql && !Ll()) {
		Rl(!0), Bl(null);
		try {
			let n = await ql.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: Jl
				})
			});
			n.ok ? (Wl(/* @__PURE__ */ new Set([...Ul(), e.id])), Zl().length === 0 ? nu() : Bl(null)) : Bl(su[n.status] ?? `Failed (${n.status}).`);
		} catch {
			Bl("Could not send: the viewer is not reachable.");
		} finally {
			Rl(!1);
		}
	}
}
// src/web/conversation/steps.ts
var lu = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, uu = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, du = 0, fu = null;
function pu() {
	du++, fu = null;
}
var mu = (e, t) => [...e.querySelectorAll(lu[t])], hu = (e) => !!e && e.dataset.ready === "true";
function gu(e, t, n) {
	fu = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (jn(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== du || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function _u(e, t, n) {
	let r = ++du, i = Vr() + 6, a = Mn();
	if (!a) return;
	let o = Math.min(Math.max(1, G() || 1), a), s = (e) => Hr(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = Hr(o);
	if (c && c.dataset.mounted === "true" && !hu(c) && await Ur(() => hu(c), 3e3, () => r !== du), r === du) {
		if (hu(c)) {
			let e = mu(c, t), a = n > 0 ? e.find((e) => e !== fu && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== fu && e.getBoundingClientRect().top < i - 2);
			if (a) return gu(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = uu(e[s - 1], t);
			if (a === 0) continue;
			Dn(s, { align: "start" });
			let o = await Ur(() => {
				let e = Hr(s);
				return hu(e) && mu(e, t).length >= a ? e : null;
			}, 6e3, () => r !== du);
			if (r !== du) return;
			let c = o ?? Hr(s), l = c ? mu(c, t) : [];
			if (l.length) return gu(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/shared/controls-protocol.ts
var vu = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], yu = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], bu = (e) => yu.indexOf(e), xu = (e) => e === "bypassPermissions" || e === "auto";
function Su(e, t, n, r) {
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
	let i = vu.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(bu(e), bu(t));
	return o.every((e) => bu(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var Cu = {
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
}, wu = yu, Tu = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function Eu(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: Tu.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: Tu.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: Tu.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: Tu.planOnly
	};
	let o = Su(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? Tu.waiting : Tu.busy
	};
}
var Du = (e) => e == null ? "" : String(e);
function Ou(e) {
	let t = Du(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var ku = "Model and effort are saved as your default for new sessions, as in the terminal.";
function Au(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return Tu.busy;
		case "confirm_required": return `${t.target ? Cu[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? Cu[t.target].name : "that mode"}.${t.reported ? ` The mode is ${Cu[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return Tu.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [ju, Mu] = S(), Nu, Pu = "desktop", [X, Fu] = zt({}), [Iu, Lu] = S(null), Ru, zu = 8e3;
function Bu(e) {
	clearTimeout(Ru), Lu(e), e && (Ru = setTimeout(() => Lu(null), zu));
}
var Vu = () => Bu(null), [Hu, Uu] = S(!1), [Wu, Gu] = S(null), [Ku, qu] = S(null), Ju = () => !!Wu() || !!Ku();
function Yu(e, t, n) {
	Mu(e), Nu = t, Pu = n;
}
var Xu = () => ju()?.state.controls ?? null, Zu = () => {
	let e = Xu();
	return e?.available ? e.state : void 0;
}, Z = () => !!Zu(), Qu = () => !!Zu()?.turn || !!ju()?.state.index?.working, $u = () => !!Xu()?.available && Qu(), ed = 0, td = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++ed).toString(36)}`;
async function nd(e, t) {
	if (!Nu) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await Nu.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": td()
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
var rd = (e) => {
	e && ju()?.applyControlsState(e);
};
async function id() {
	if (X.stop || !$u()) return null;
	D(() => {
		Fu("stop", !0), Uu(!0);
	});
	let e = await nd("stop", { from: Pu });
	return D(() => {
		Fu("stop", void 0), e.ok ? (Bu(null), e.body.result === "idle" && Uu(!1)) : (Uu(!1), Bu({
			key: "stop",
			text: `Could not stop: ${Au(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function ad(e, t, n) {
	let r = e.key;
	if (X[r] !== void 0) return !1;
	t();
	let i = await nd("controls", {
		...e,
		from: Pu
	});
	return D(() => {
		i.ok ? rd(i.body.state) : rd(i.state), Fu(r, void 0), i.ok ? Bu(null) : Bu({
			key: r,
			text: Au(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function od(e, t = !1) {
	let n = Zu()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : ad({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => Fu("mode", {
		from: n,
		to: e
	}), e);
}
var sd = (e) => ad({
	key: "model",
	value: e
}, () => Fu("model", e)), cd = (e) => ad({
	key: "effort",
	value: e
}, () => Fu("effort", e)), ld = (e) => ad({
	key: "thinking",
	value: e
}, () => Fu("thinking", e));
function ud(e, t) {
	return !Z() || e === "mode" && Zu().mode.switchable === "no" ? !1 : (qu(null), Gu({
		kind: e,
		anchor: t
	}), !0);
}
var dd = () => {
	Gu(null);
}, fd = [], pd = (e) => {
	fd.push(e);
};
function md() {
	for (let e of fd) e();
	D(() => {
		Fu(Ut({})), Bu(null), Uu(!1), Gu(null), qu(null), Mu(void 0);
	}), Nu = void 0, Pu = "desktop";
}
// src/web/conversation/keys.ts
var hd = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, gd = 1700, _d = 2400, vd = 84, yd = 0, bd = !1, xd = 0, Sd = 0, Cd = null, wd = 0, Td = 0, Ed = 0, Dd = [], Od = () => document.documentElement.scrollHeight - window.innerHeight;
function kd(e) {
	let t = e + wd, n = Math.round(t);
	wd = t - n, n !== 0 && (jn(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function Ad(e) {
	Td = 0;
	let t = Math.min(.05, Math.max(.001, (e - Ed) / 1e3));
	if (Ed = e, yd) {
		xd = Math.min(gd, xd + _d * t);
		let e = xd * t;
		bd || (e = Math.min(e, Sd)), Sd = Math.max(0, Sd - e), kd(yd * e), !bd && Sd <= 0 && (yd = 0, xd = 0);
	}
	if (Cd !== null) {
		let e = Cd - window.scrollY;
		kd(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(Cd - window.scrollY) < 1 && (Cd = null);
	}
	(yd || Cd !== null) && (Td = requestAnimationFrame(Ad));
}
function jd() {
	Td ||= (Ed = performance.now(), requestAnimationFrame(Ad));
}
function Md() {
	yd = 0, bd = !1, xd = 0, Sd = 0, Cd = null, wd = 0, Dd.length = 0, cancelAnimationFrame(Td), Td = 0;
}
function Nd(e, t) {
	Dd.includes(e) || Dd.push(e), yd === t && bd || (xd = 0, wd = 0), yd = t, bd = !0, Sd = vd, Cd = null, jd();
}
function Pd(e) {
	let t = Dd.indexOf(e);
	if (t < 0) return;
	Dd.splice(t, 1);
	let n = Dd.at(-1);
	n ? yd = n === "j" ? 1 : -1 : bd = !1;
}
function Fd(e) {
	yd = 0, bd = !1, Cd = Math.min(Math.max(0, (Cd ?? window.scrollY) + e), Math.max(0, Od())), jd();
}
function Id() {
	let e = G();
	e && ((Hr(e)?.getBoundingClientRect().top ?? 0) < zr() + 6 - 4 ? Dn(e, { align: "start" }) : e > 1 && Dn(e - 1, { align: "start" }));
}
function Ld() {
	let e = G();
	e && (e >= Mn() ? On() : Dn(e + 1, { align: "start" }));
}
var Rd = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, zd = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function Bd(e) {
	let t = (t) => {
		if (t.isComposing || rn() || Nl() || Ju()) return;
		if (hd(t)) {
			t.preventDefault(), $u() && id();
			return;
		}
		if (K()) {
			if (t.ctrlKey || t.metaKey || t.altKey || Rd(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), wr()) : t.key === "F" && !t.repeat && (t.preventDefault(), cn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), vi();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || Rd(t.target) || t.key === " " && zd(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || pu(), i) {
			case "h":
			case "ArrowLeft":
				r(), Md(), Id();
				break;
			case "l":
			case "ArrowRight":
				r(), Md(), Ld();
				break;
			case "j":
				r(), Nd("j", 1);
				break;
			case "k":
				r(), Nd("k", -1);
				break;
			case "d":
				r(), Fd(window.innerHeight / 2);
				break;
			case "u":
				r(), Fd(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - Vr() - 24);
				Fd(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), Md(), Dn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), Md(), On());
				break;
			case "t":
				n && (r(), Jt(!qt()));
				break;
			case "f":
				n && (r(), Md(), An());
				break;
			case "e":
				n && (r(), nn());
				break;
			case "w":
				n && (r(), wr());
				break;
			case "F":
				n && (r(), cn());
				break;
			case "H":
				n && (r(), Or());
				break;
			case "a":
				n && Zl().length && (r(), eu());
				break;
			case "i":
				n && (r(), kl());
				break;
			case "m":
				n && Z() && (r(), ud("mode", q().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && Z() && (r(), ud("model", q().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), vi());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && _u(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && _u(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && _u(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && _u(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "Escape": ln() && (r(), yi());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && Pd(e.key);
	}, r = () => {
		Cd = null, pu();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", Md), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", Md), () => {
		Md(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", Md), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", Md);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var Vd = /*#__PURE__*/ L("<span class=ctl-spin aria-hidden=true>"), Hd = /*#__PURE__*/ L("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), Ud = /*#__PURE__*/ L("<span data-testid=mode-chip><span class=ctl-chip-text>"), Wd = /*#__PURE__*/ L("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), Gd = /*#__PURE__*/ L("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), Kd = /*#__PURE__*/ L("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), qd = /*#__PURE__*/ L("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function Jd(e) {
	return I(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return N(eo, { size: t });
			case "acceptEdits": return N(no, { size: t });
			case "auto": return N(ro, { size: t });
			case "bypassPermissions": return N(io, { size: t });
			default: return N(to, { size: t });
		}
	});
}
var Yd = () => X.mode?.from ?? Zu().mode.value, Xd = (e) => e.preventDefault(), Zd = (e, t) => {
	Wu()?.kind === e ? Gu(null) : ud(e, t);
};
function Qd(e) {
	let t = () => Cu[Yd()], n = (t) => e.short ? Cu[t].short : Cu[t].name, r = () => X.mode ? `${n(X.mode.from)} → ${n(X.mode.to)}` : n(Yd()), i = () => Zu().mode.switchable === "no";
	return N(F, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = Ud(), n = e.firstChild;
				return H(e, N(Jd, { get mode() {
					return Yd();
				} }), n), H(n, r), w((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = Yd(), a = Tu.no;
					return r !== n.e && Ze(e, n.e = r), i !== n.t && z(e, "data-mode", n.t = i), a !== n.a && z(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = Hd(), n = e.firstChild;
			return e.$$click = (e) => Zd("mode", e.currentTarget), e.$$mousedown = Xd, e.$$pointerdown = Xd, H(e, N(Jd, { get mode() {
				return Yd();
			} }), n), H(n, r), H(e, N(F, {
				get when() {
					return X.mode;
				},
				get fallback() {
					return N(ao, {});
				},
				get children() {
					return Vd();
				}
			}), null), w((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!X.mode, a = Yd(), o = Wu()?.kind === "mode", s = X.mode ? "true" : void 0, c = `Permission mode: ${X.mode ? `switching from ${Cu[X.mode.from].name} to ${Cu[X.mode.to].name}` : t().name}`;
				return r !== n.e && Ze(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && z(e, "data-mode", n.a = a), o !== n.o && z(e, "aria-expanded", n.o = o), s !== n.i && z(e, "aria-busy", n.i = s), c !== n.n && z(e, "aria-label", n.n = c), n;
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
function $d() {
	let e = () => Zu(), t = () => !!e().effort.pending && e().effort.pending !== Du(e().effort.value), n = () => X.model !== void 0 || X.effort !== void 0 || X.thinking !== void 0;
	return (() => {
		var r = Kd(), i = r.firstChild;
		return r.$$click = (e) => Zd("model", e.currentTarget), r.$$mousedown = Xd, r.$$pointerdown = Xd, H(i, () => Ou(e())), H(r, N(F, {
			get when() {
				return t();
			},
			get children() {
				var e = Wd();
				return H(e, N(oo, {})), e;
			}
		}), null), H(r, N(F, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = Gd();
				return H(e, N(co, {})), e;
			}
		}), null), H(r, N(F, {
			get when() {
				return n();
			},
			get fallback() {
				return N(ao, {});
			},
			get children() {
				return Vd();
			}
		}), null), w((i) => {
			var a = !!n(), o = Wu()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${Ou(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && z(r, "aria-expanded", i.t = o), s !== i.a && z(r, "aria-busy", i.a = s), c !== i.o && z(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function ef() {
	let e = () => Cu[Yd()];
	return (() => {
		var t = qd(), n = t.firstChild;
		return t.$$click = (e) => Zd("mode", e.currentTarget), t.$$mousedown = Xd, t.$$pointerdown = Xd, H(n, N(Jd, {
			get mode() {
				return Yd();
			},
			size: 14
		})), w((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!X.mode, a = Yd(), o = Zu().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && Ze(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && z(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && z(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
R([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var tf = /*#__PURE__*/ L("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), nf = /*#__PURE__*/ L("<kbd>"), rf = /*#__PURE__*/ L("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span>"), af = (e) => e ? "⌘." : "Ctrl+.";
function of(e) {
	let t = (e) => e.preventDefault();
	return N(F, {
		get when() {
			return $u();
		},
		get children() {
			return N(F, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = rf(), r = n.firstChild;
						return n.$$click = () => void id(), n.$$mousedown = t, H(n, N($a, {}), r), H(r, () => Hu() ? "Stopping…" : "Stop"), H(n, N(F, {
							get when() {
								return !Hu();
							},
							get children() {
								var t = nf();
								return H(t, () => af(e.isMac)), t;
							}
						}), null), w((t) => {
							var r = Hu(), i = Hu() ? "true" : void 0, a = `Stop Claude's turn (${af(e.isMac)})`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && z(n, "aria-busy", t.t = i), a !== t.a && z(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = tf(), n = e.firstChild;
					return e.$$click = () => void id(), e.$$mousedown = t, e.$$pointerdown = t, H(n, N($a, { size: 14 })), w((t) => {
						var n = Hu(), r = Hu() ? "true" : void 0, i = Hu() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && z(e, "aria-busy", t.t = r), i !== t.a && z(e, "aria-label", t.a = i), t;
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
R([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var sf = /*#__PURE__*/ L("<div class=ctl-backdrop data-testid=ctl-backdrop>"), cf = /*#__PURE__*/ L("<div role=menu tabindex=-1>"), lf = !1, uf = () => q().querySelector(".composer textarea");
function df(e, t) {
	lf ? (lf = !1, kl()) : pf(e, t)?.focus();
}
var ff = (e) => [...e.querySelectorAll("[data-item]")];
function pf(e, t) {
	return t?.isConnected ? t : q().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function mf(e) {
	let t, n = Wu()?.anchor, r = (t) => {
		dd(), (t || lf) && df(e.kind, n);
	}, i = () => {
		if (zn() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - i.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(i.left - r.left, window.innerWidth - 8 - a - r.left)))}px`;
	};
	if (zn()) {
		let e = uf();
		lf = !!e && document.activeElement === e, lf && e.blur();
	} else lf = !1;
	A(() => {
		i();
		let e = ff(t);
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
		let n = ff(t), i = n.indexOf(document.activeElement), a = (t) => {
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
			return zn();
		},
		get children() {
			var e = sf();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = cf();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? V(r, n) : t = n, H(n, () => e.children), w((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && Ze(n, t.e = r), i !== t.t && z(n, "aria-label", t.t = i), a !== t.a && z(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
R(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var hf = /*#__PURE__*/ L("<span class=ctl-opt-check>"), gf = /*#__PURE__*/ L("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), _f = /*#__PURE__*/ L("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), vf = /*#__PURE__*/ L("<div class=ctl-group-title>Permission mode"), yf = /*#__PURE__*/ L("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), bf = /*#__PURE__*/ L("<span class=ctl-confirm-session>"), xf = /*#__PURE__*/ L("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function Sf(e) {
	let t = () => Zu(), n = () => Eu(t(), e.mode, !!X.mode), r = () => Cu[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = gf(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, z(t, "aria-describedby", a), H(o, N(Jd, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), z(s, "id", a), H(c, () => r().name), H(l, () => r().desc), H(s, N(F, {
			get when() {
				return n().reason ?? (e.unseen ? Tu.unseen : void 0);
			},
			children: (e) => (() => {
				var t = _f();
				return H(t, e), t;
			})()
		}), null), H(t, N(F, {
			get when() {
				return i();
			},
			get children() {
				var e = hf();
				return H(e, N(so, {})), e;
			}
		}), null), w((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && Ze(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && z(t, "data-testid", a.o = l), u !== a.i && z(t, "aria-checked", a.i = u), d !== a.n && z(t, "aria-disabled", a.n = d), a;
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
function Cf() {
	let e = () => Zu(), t = () => wu.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => wu.filter((e) => !t().includes(e)), r = Wu()?.anchor, i = (t) => {
		t === e().mode.value ? (dd(), df("mode", r)) : xu(t) ? (dd(), qu(t)) : (dd(), df("mode", r), od(t));
	};
	return [
		vf(),
		N(P, {
			get each() {
				return t();
			},
			children: (e) => N(Sf, {
				mode: e,
				pick: i
			})
		}),
		N(F, {
			get when() {
				return n().length;
			},
			get children() {
				return [yf(), N(P, {
					get each() {
						return n();
					},
					children: (e) => N(Sf, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var wf = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function Tf(e) {
	let t = Ku(), n = Cu[t], r, i, a = (e) => {
		qu(null), df("mode"), e && od(t, !0);
	};
	A(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return j(() => {
		Ku() === t && qu(null);
	}), N(mt, {
		get mount() {
			return q();
		},
		get children() {
			var s = xf(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), H(l, N(Jd, {
				mode: t,
				size: 16
			}), u), H(l, () => n.name.toLowerCase(), d), H(f, N(F, {
				get when() {
					return e.title;
				},
				get children() {
					var t = bf();
					return H(t, () => e.title), t;
				}
			}), null), H(f, () => wf[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? V(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? V(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), H(m, () => n.short, null), w(() => Ze(l, n.cls)), s;
		}
	});
}
R([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var Ef = /*#__PURE__*/ L("<span class=ctl-opt-desc>"), Df = /*#__PURE__*/ L("<span class=ctl-opt-reason>"), Of = /*#__PURE__*/ L("<span class=ctl-spin aria-hidden=true>"), kf = /*#__PURE__*/ L("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), Af = /*#__PURE__*/ L("<span class=ctl-opt-check>"), jf = /*#__PURE__*/ L("<div class=ctl-group-title id=ctl-g-model>Model"), Mf = /*#__PURE__*/ L("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), Nf = /*#__PURE__*/ L("<span class=ctl-group-note> · now "), Pf = /*#__PURE__*/ L("<div class=ctl-group-title id=ctl-g-effort>Effort"), Ff = /*#__PURE__*/ L("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), If = /*#__PURE__*/ L("<div class=ctl-foot data-testid=model-default-note>"), Lf = /*#__PURE__*/ L("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), Rf = /*#__PURE__*/ L("<div class=ctl-group-title>Thinking"), zf = /*#__PURE__*/ L("<span class=ctl-opt-reason data-testid=thinking-locked>"), Bf = /*#__PURE__*/ L("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), Vf = /*#__PURE__*/ L("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function Hf(e) {
	return (() => {
		var t = kf(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, H(r, () => e.label), H(n, N(F, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = Ef();
				return H(t, () => e.sub), t;
			}
		}), null), H(n, N(F, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = Df();
				return H(t, () => e.reason), t;
			}
		}), null), H(t, N(F, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return N(F, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = Af();
						return H(e, N(so, {})), e;
					}
				});
			},
			get children() {
				return Of();
			}
		}), null), w((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && z(t, "data-testid", n.a = a), o !== n.o && z(t, "aria-checked", n.o = o), s !== n.i && z(t, "aria-disabled", n.i = s), c !== n.n && z(t, "aria-busy", n.n = c), n;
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
function Uf() {
	let e = () => Zu(), t = () => e().effort.pending && e().effort.pending !== Du(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		jf(),
		(() => {
			var t = Mf();
			return H(t, N(P, {
				get each() {
					return e().model.options;
				},
				children: (t) => N(Hf, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return I(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || X.model !== void 0;
					},
					get reason() {
						return I(() => !!e().model.locked)() ? Tu.locked : void 0;
					},
					get busy() {
						return X.model === t;
					},
					onPick: () => {
						t !== e().model.value && sd(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = Pf();
			return r.firstChild, H(r, N(F, {
				get when() {
					return n();
				},
				get children() {
					var t = Nf();
					return t.firstChild, H(t, () => String(e().effort.value), null), t;
				}
			}), null), H(r, N(F, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = Lf(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, H(n, () => Du(e().effort.value) || "—", r), H(n, t, i), H(n, N(oo, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = Ff();
			return H(n, N(P, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => N(Hf, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return X.effort !== void 0;
					},
					get busy() {
						return X.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && cd(n);
					}
				})
			})), n;
		})(),
		N(F, {
			get when() {
				return e().thinking;
			},
			children: (e) => [Rf(), (() => {
				var t = Bf(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && X.thinking === void 0 && ld(!e().value);
				}, H(r, () => e().value ? "on" : "off", null), H(n, N(F, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = zf();
						return H(e, () => Tu.locked), e;
					}
				}), null), H(t, N(F, {
					get when() {
						return X.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = Vf();
							return w(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return Of();
					}
				}), null), w((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || X.thinking !== void 0 ? "true" : void 0, o = X.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && z(t, "aria-checked", n.t = i), a !== n.a && z(t, "aria-disabled", n.a = a), o !== n.o && z(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = If();
			return H(e, ku), e;
		})()
	];
}
R(["click"]);
function Wf(e, t, n = 50) {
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
function Gf(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function Kf(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function qf(e, t = Date.now) {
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
function Jf(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function Yf(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function Xf(e, t, n = !1) {
	let { name: r, dir: i } = Yf(e, n), a = t.replace(/^"/, ""), o = Jf(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = Jf(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function Zf(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function Qf(e, t, n, r, i = !0) {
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
var $f = (e, t, n) => Qf(e, 0, t, `/${n}`);
function ep(e, t, n, r, i) {
	return i ? Qf(e, t, n, Zf(r, !0, !0), !1) : Qf(e, t, n, Zf(r));
}
var tp = 3e4;
function np(e) {
	let t = e.now ?? Date.now, [n, r] = S(null), [i, a] = S(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < tp;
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
var rp = /\s/;
function ip(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !rp.test(e[r]);) r++;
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
		if (r > 0 && !rp.test(e[r - 1])) continue;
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
	for (; r > 0 && !rp.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !rp.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
var ap = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from, op, sp = qf(() => op), cp = np({ transport: () => op }), [lp, up] = S(null), [dp, fp] = S(null), [pp, mp] = S(0);
function hp(e) {
	op = e;
}
var gp = () => Z(), { rows: _p, open: vp, fileResult: yp } = b(() => {
	let e = E(() => lp()?.kind === "file" ? cp.result() : null), t = E(() => {
		let t = lp();
		return !t || !gp() ? [] : t.kind === "command" ? Wf(sp.list(), t.query).map((e) => ({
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
			let n = lp();
			return !n || !gp() || ap(n, dp()) ? !1 : n.kind === "command" ? t().length > 0 : !!e() && !cp.unavailable();
		}),
		fileResult: e
	};
}), bp = vp, xp = () => lp()?.kind ?? null, Sp = () => !!yp()?.truncated, Cp = () => lp()?.kind === "file" ? lp().query : "";
function wp(e, t) {
	let n = t === null || !gp() ? null : ip(e, t), r = lp();
	n ? (D(() => {
		ap(n, dp()) || fp(null), r && r.kind === n.kind && r.query === n.query || mp(0), up(n);
	}), n.kind === "command" ? sp.ensure(!r || r.kind !== "command") : ap(r, n) || cp.clear(), n.kind !== "command" && (ap(n, dp()) || r && r.kind === "file" && r.query === n.query && r.from === n.from || cp.query(n.query))) : (D(() => {
		up(null), fp(null);
	}), cp.cancel());
}
function Tp(e) {
	if (!gp()) return null;
	let t = Kf(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (sp.ensure(), sp.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	sp.ensure();
	let n = sp.find(t);
	return n ? {
		name: t,
		entry: n
	} : sp.loaded() ? { name: t } : null;
}
function Ep(e) {
	let t = _p().length;
	t && mp((n) => (n + e + t) % t);
}
function Dp() {
	fp(lp()), cp.cancel();
}
function Op(e, t = pp()) {
	let n = lp(), r = _p()[t];
	if (n && r) return r.kind === "command" ? $f(e, n.to, r.c.name) : ep(e, n.from, n.to, r.item.path, r.item.dir);
}
function kp() {
	if (!vp()) return "";
	let e = _p().length;
	return xp() === "command" ? `${e} command${e === 1 ? "" : "s"}` : e ? `${e} file${e === 1 ? "" : "s"}` : "No files match";
}
function Ap() {
	D(() => {
		up(null), fp(null), mp(0);
	}), cp.reset(), sp.reset(), op = void 0;
}
pd(Ap);
// src/web/conversation/complete/CompleteList.tsx
var jp = /*#__PURE__*/ L("<b class=cl-mark>"), Mp = /*#__PURE__*/ L("<span class=cl-name data-testid=cl-name>"), Np = /*#__PURE__*/ L("<span class=cl-dir data-testid=cl-dir><bdi>"), Pp = /*#__PURE__*/ L("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), Fp = /*#__PURE__*/ L("<div class=cl-empty data-testid=complete-empty>No files match"), Ip = /*#__PURE__*/ L("<div class=cl-foot data-testid=complete-truncated>Not every file is indexed in this workspace"), Lp = /*#__PURE__*/ L("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), Rp = /*#__PURE__*/ L("<div role=option class=cl-row data-testid=complete-row>"), zp = /*#__PURE__*/ L("<span class=cl-name data-testid=cl-name>/"), Bp = /*#__PURE__*/ L("<span class=cl-desc data-testid=cl-desc>"), Vp = /*#__PURE__*/ L("<span class=cl-tag data-testid=cl-source>"), Hp = /*#__PURE__*/ L("<div class=sr-only aria-live=polite data-testid=complete-live>"), Up = "cl-list", Wp = (e) => `cl-opt-${e}`, Gp = {
	desktop: 32,
	phone: 44
}, Kp = {
	desktop: 8,
	phone: 4.5
}, qp = 640;
function Jp(e) {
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
			var t = jp();
			return H(t, () => e.t), t;
		})() : I(() => e.t)
	});
}
function Yp(e) {
	let t = () => Xf(e.item.path, Cp(), e.item.dir);
	return [
		(() => {
			var e = Mp();
			return H(e, N(Jp, {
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
				var e = Np();
				return H(e.firstChild, N(Jp, {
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
				return Pp();
			}
		})
	];
}
function Xp(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, qp))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - zr() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(Gp[s], Math.min(Gp[s] * Kp[s] + 8, o))}px`;
	};
	A(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), j(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), T(() => {
		let e = pp();
		bp() && queueMicrotask(() => t?.querySelector(`#${Wp(e)}`)?.scrollIntoView({ block: "nearest" }));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = Lp();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? V(r, n) : t = n, H(n, N(P, {
			get each() {
				return _p();
			},
			children: (t, n) => (() => {
				var r = Rp();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => mp(n())), r.$$mousedown = i, r.$$pointerdown = i, H(r, N(F, {
					get when() {
						return I(() => t.kind === "command")() && t.c;
					},
					get fallback() {
						return N(Yp, { get item() {
							return t.item;
						} });
					},
					children: (e) => [
						(() => {
							var t = zp();
							return t.firstChild, H(t, () => e().name, null), t;
						})(),
						(() => {
							var t = Bp();
							return H(t, () => e().description), t;
						})(),
						N(F, {
							get when() {
								return Gf(e());
							},
							get children() {
								var t = Vp();
								return H(t, () => Gf(e())), t;
							}
						})
					]
				})), w((e) => {
					var i = Wp(n()), a = pp() === n(), o = !!(t.kind === "file" && t.item.dir), s = pp() === n() ? "true" : "false", c = t.kind === "command" ? t.c.name : t.item.path, l = t.kind === "command" ? `/${t.c.name}, ${t.c.description}${Gf(t.c) ? `, ${Gf(t.c)}` : ""}` : `${t.item.path}${t.item.dir ? "/" : ""}${t.item.dir ? ", folder" : ""}${t.item.edited ? ", edited" : ""}`;
					return i !== e.e && z(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && z(r, "aria-selected", e.o = s), c !== e.i && z(r, "data-value", e.i = c), l !== e.n && z(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), H(n, N(F, {
			get when() {
				return I(() => xp() === "file")() && !_p().length;
			},
			get children() {
				return Fp();
			}
		}), null), H(n, N(F, {
			get when() {
				return I(() => xp() === "file")() && Sp();
			},
			get children() {
				return Ip();
			}
		}), null), w((e) => {
			var t = xp() === "file", r = xp() === "command" ? "Commands" : "Files";
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && z(n, "aria-label", e.t = r), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
function Zp() {
	return (() => {
		var e = Hp();
		return H(e, kp), e;
	})();
}
R([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/Composer.tsx
var Qp = /*#__PURE__*/ L("<div class=composer-queue data-testid=composer-queued>"), $p = /*#__PURE__*/ L("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), em = /*#__PURE__*/ L("<div class=composer-queue data-testid=composer-unsent>"), tm = /*#__PURE__*/ L("<span class=queue-more data-testid=queued-more>+"), nm = /*#__PURE__*/ L("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), rm = /*#__PURE__*/ L("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), im = /*#__PURE__*/ L("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), am = /*#__PURE__*/ L("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), om = /*#__PURE__*/ L("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), sm = /*#__PURE__*/ L("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), cm = /*#__PURE__*/ L("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), lm = /*#__PURE__*/ L("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), um = /*#__PURE__*/ L("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), dm = /*#__PURE__*/ L("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), fm = /*#__PURE__*/ L("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), pm = /*#__PURE__*/ L("<div class=composer data-testid=composer><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), mm = /*#__PURE__*/ L("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), hm = /Mac|iPhone|iPad/.test(navigator.platform);
function gm(e) {
	let t = bt(), n = In();
	return yl(e.session, t), Yu(e.session, t, n() === "phone" ? "phone" : "desktop"), hp(t), N(F, {
		get when() {
			return gl() || Z() || $u();
		},
		get children() {
			return N(Sm, {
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
var _m = 400, vm = 2;
function ym(e) {
	let [t, n] = S(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	T(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, _m));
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
			var e = Qp();
			return H(e, N(P, {
				get each() {
					return i().slice(0, vm);
				},
				children: (e, t) => (() => {
					var n = nm(), r = n.firstChild;
					return r.firstChild, H(r, () => e.preview, null), H(n, N(F, {
						get when() {
							return I(() => t() === 1)() && i().length > vm;
						},
						get children() {
							var e = tm();
							return e.firstChild, H(e, () => i().length - vm, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), N(F, {
		get when() {
			return al().length;
		},
		get children() {
			var e = em();
			return H(e, N(P, {
				get each() {
					return al().slice(-2);
				},
				children: (e) => (() => {
					var t = rm(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return H(n, () => e.reason, null), H(n, (() => {
						var t = I(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), r.$$click = () => sl(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), H(e, N(F, {
				get when() {
					return al().length > vm;
				},
				get children() {
					var e = $p(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, H(t, () => al().length - vm, n), e;
				}
			}), null), e;
		}
	})];
}
function bm() {
	return [
		N(F, {
			get when() {
				return $c();
			},
			children: (e) => (() => {
				var t = om(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return H(i, () => e().mine), H(a, () => e().theirs), o.$$click = () => void Tl(), B(s, "click", El, !0), t;
			})()
		}),
		N(F, {
			get when() {
				return I(() => !!Zc())() && !$c();
			},
			get children() {
				return im();
			}
		}),
		N(F, {
			get when() {
				return tl();
			},
			get children() {
				var e = am();
				return H(e, tl), e;
			}
		}),
		N(F, {
			get when() {
				return Iu();
			},
			children: (e) => (() => {
				var t = sm(), n = t.firstChild, r = n.nextSibling;
				return H(n, () => e().text), B(r, "click", Vu, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function xm(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function Sm(e) {
	let [t, n] = S(0), r, i, a = () => gl(), o = () => {
		if (!i) return;
		i.style.height = "auto";
		let t = e.phone ? (window.visualViewport?.height ?? window.innerHeight) * .4 : window.innerHeight / 3;
		i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	T(() => {
		e.phone && j(xm(() => queueMicrotask(o)));
	}), T(() => {
		qc(), Yc(), queueMicrotask(o);
	}), T(() => {
		$u() || Uu(!1);
	}), T(() => {
		Z() || (Gu(null), qu(null));
	});
	let s = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), W() && On();
	});
	A(() => s.observe(r)), j(() => {
		s.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let c = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		wp(i.value, e);
	}, l = (e) => {
		if (!i) return;
		let t = Op(i.value, e);
		t && (Al(t.text, t.caret), o(), c());
	}, u = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), d = (e) => {
		if (!e.isComposing) {
			if (hd(e)) e.preventDefault(), e.stopPropagation(), id();
			else {
				if (bp() && !e.altKey && !e.metaKey && !e.ctrlKey) {
					if (e.key === "ArrowDown" || e.key === "ArrowUp") {
						e.preventDefault(), Ep(e.key === "ArrowDown" ? 1 : -1);
						return;
					}
					if (e.key === "Enter" && !e.shiftKey || e.key === "Tab" && !e.shiftKey) {
						e.preventDefault(), l();
						return;
					}
					if (e.key === "Escape") {
						e.preventDefault(), e.stopPropagation(), Dp();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), wl(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), Ol("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), _l() && Ol("steer"));
			}
		}
	}, f = async (t) => {
		await Ol(t), e.phone && !tl() && !qc() && (i?.blur(), On());
	}, p = hm ? "⌘" : "Ctrl", m = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", h = () => a() ? Tp(qc()) : null, g = () => !!h()?.entry;
	return (() => {
		var s = pm(), _ = s.firstChild, v = _.firstChild, y = v.nextSibling, b = r;
		return typeof b == "function" ? V(b, s) : r = s, H(s, N(bm, {}), _), H(s, N(F, {
			get when() {
				return I(() => !(!h() || h().entry))() && !bp();
			},
			get children() {
				var e = cm(), t = e.firstChild;
				return t.firstChild, H(t, () => h().name, null), e;
			}
		}), _), H(s, N(F, {
			get when() {
				return I(() => !!(e.phone && Yc() && g()))() && !bp();
			},
			get children() {
				var e = lm();
				return H(e, () => h().entry.description), e;
			}
		}), _), H(s, N(ym, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), _), H(s, N(F, {
			get when() {
				return a();
			},
			get children() {
				return [
					N(Cm, {
						get phone() {
							return e.phone;
						},
						grow: o,
						onKey: d,
						sync: c,
						nav: u,
						setRef: (e) => {
							i = e;
						}
					}),
					N(F, {
						get when() {
							return bp();
						},
						get children() {
							return N(Xp, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: l
							});
						}
					}),
					N(Zp, {})
				];
			}
		}), _), H(v, N(F, {
			get when() {
				return Z();
			},
			get children() {
				return [N(Qd, { get short() {
					return e.phone;
				} }), N($d, {})];
			}
		})), H(y, N(F, {
			get when() {
				return I(() => !!a())() && Yc();
			},
			get children() {
				return N(F, {
					get when() {
						return g();
					},
					get fallback() {
						return [
							p,
							"+Enter send",
							I(() => _l() ? " · Alt+Enter steer" : ""),
							" · Esc leave"
						];
					},
					get children() {
						var e = um(), t = e.firstChild;
						return t.firstChild, t.nextSibling, H(t, () => h().name, null), H(e, () => h().entry.description, null), e;
					}
				});
			}
		})), H(_, N(F, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return N(of, {
					isMac: hm,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), H(_, N(F, {
			get when() {
				return a();
			},
			get children() {
				return [N(F, {
					get when() {
						return _l();
					},
					get children() {
						var e = dm();
						return e.$$click = () => void f("steer"), e.$$mousedown = (e) => e.preventDefault(), w(() => e.disabled = rl() || !qc().trim()), e;
					}
				}), (() => {
					var e = fm();
					return e.$$click = () => void f("submit"), e.$$mousedown = (e) => e.preventDefault(), H(e, (() => {
						var e = I(() => !!g());
						return () => e() ? "Run" : t() ? "Queue" : "Send";
					})()), w((n) => {
						var r = g() ? `Run /${h().name} (${p}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${p}+Enter)` : `Send (${p}+Enter)`, i = g() ? `Run /${h().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = rl() || !qc().trim();
						return r !== n.e && z(e, "title", n.e = r), i !== n.t && z(e, "aria-label", n.t = i), a !== n.a && z(e, "data-waiting", n.a = a), o !== n.o && (e.disabled = n.o = o), n;
					}, {
						e: void 0,
						t: void 0,
						a: void 0,
						o: void 0
					}), e;
				})()];
			}
		}), null), H(s, N(F, {
			get when() {
				return I(() => !!Z())() && Wu();
			},
			keyed: !0,
			children: (e) => N(mf, {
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
							return N(Uf, {});
						},
						get children() {
							return N(Cf, {});
						}
					});
				}
			})
		}), null), H(s, N(F, {
			get when() {
				return I(() => !!Z())() && Ku();
			},
			keyed: !0,
			children: (e) => N(Tf, { get title() {
				return m();
			} })
		}), null), w((t) => {
			var n = !!Yc(), r = !!rl(), i = !!e.phone, o = !a(), c = !!(Ju() || bp()), l = !!Z();
			return n !== t.e && s.classList.toggle("focused", t.e = n), r !== t.t && s.classList.toggle("sending", t.t = r), i !== t.a && s.classList.toggle("phone", t.a = i), o !== t.o && s.classList.toggle("no-field", t.o = o), c !== t.i && s.classList.toggle("pop-open", t.i = c), l !== t.n && _.classList.toggle("has-tools", t.n = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0
		}), s;
	})();
}
function Cm(e) {
	let t;
	return A(() => {
		e.setRef(t), ml(t), j(jl()), j(() => {
			ml(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = mm(), r = n.firstChild.nextSibling, i = r.nextSibling;
		B(r, "click", e.sync, !0), r.$$keyup = (t) => {
			e.nav.has(t.key) || e.sync();
		}, B(r, "keydown", e.onKey, !0), r.addEventListener("blur", () => {
			Xc(!1), e.sync(), wl();
		}), r.addEventListener("focus", () => {
			Xc(!0), Cl(), e.sync();
		}), r.$$input = (t) => {
			Jc(t.currentTarget.value), e.grow(), e.sync();
		};
		var a = t;
		return typeof a == "function" ? V(a, r) : t = r, z(r, "spellcheck", !1), H(i, N(F, {
			get when() {
				return e.phone;
			},
			get children() {
				return [N(F, {
					get when() {
						return I(() => !!Z())() && !Yc();
					},
					get children() {
						return N(ef, {});
					}
				}), N(of, {
					isMac: hm,
					phone: !0
				})];
			}
		})), w((t) => {
			var n = e.phone ? "Write the next prompt" : "Write the next prompt (i)", i = Z() ? "combobox" : void 0, a = Z() ? "true" : void 0, o = Z() ? "list" : void 0, s = Z() ? bp() ? "true" : "false" : void 0, c = Z() ? Up : void 0, l = bp() ? Wp(pp()) : void 0;
			return n !== t.e && z(r, "placeholder", t.e = n), i !== t.t && z(r, "role", t.t = i), a !== t.a && z(r, "aria-multiline", t.a = a), o !== t.o && z(r, "aria-autocomplete", t.o = o), s !== t.i && z(r, "aria-expanded", t.i = s), c !== t.n && z(r, "aria-controls", t.n = c), l !== t.s && z(r, "aria-activedescendant", t.s = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), w(() => r.value = qc()), n;
	})();
}
R([
	"mousedown",
	"click",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var wm = /*#__PURE__*/ L("<div class=files-edge data-testid=files-edge>"), Tm = /*#__PURE__*/ L("<ul>"), Em = /*#__PURE__*/ L("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), Dm = /*#__PURE__*/ L("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), Om = /*#__PURE__*/ L("<span class=fp-nomd>not Markdown"), km = /*#__PURE__*/ L("<li><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function Am(e, t) {
	let n = bt(), r = e.useTurn(t), [i] = te(() => {
		let e = r();
		return e.state === "data" ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => Zn.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = Qn((await lr(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function jm(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = E(() => Xn(t(), G(), qn())), i = Am(e.session, G), a = () => t()?.files.length ?? 0;
	return T(() => {
		q().classList.toggle("files-visible", Kn());
	}), N(F, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = wm();
				return B(e, "mouseleave", Gn), B(e, "mouseenter", Wn), e;
			})(), (() => {
				var e = Em(), t = e.firstChild.firstChild, a = t.nextSibling, o = a.nextSibling;
				return B(e, "mouseleave", Gn), B(e, "mouseenter", Wn), H(t, (() => {
					var e = I(() => !!qn());
					return () => e() ? "All edited files" : `Edited in turn ${G()}`;
				})()), a.$$click = () => Jn(!qn()), B(o, "click", cn, !0), H(e, N(F, {
					get when() {
						return r().length;
					},
					get fallback() {
						return Dm();
					},
					get children() {
						var e = Tm();
						return H(e, N(P, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = km(), r = t.firstChild, a = r.firstChild, o = a.nextSibling;
								return r.$$click = () => $n(e.path), H(a, () => Yn(n(), e.path)), H(o, N(F, {
									get when() {
										return !qn();
									},
									get fallback() {
										return [
											I(() => e.edits),
											"x, turn",
											I(() => e.turns.length > 1 ? "s" : ""),
											" ",
											I(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), H(o, N(F, {
									get when() {
										return !e.isMarkdown;
									},
									get children() {
										return Om();
									}
								}), null), w((t) => {
									var n = K() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && z(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), w((t) => {
					var n = !!Kn(), r = !!on(), i = !Kn(), s = !!qn(), c = !!on();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && z(e, "aria-hidden", t.a = i), s !== t.o && a.classList.toggle("active", t.o = s), c !== t.i && o.classList.toggle("active", t.i = c), t;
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
R(["click"]);
// src/web/conversation/FileView.tsx
var Mm = /*#__PURE__*/ L("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), Nm = /*#__PURE__*/ L("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function Pm(e) {
	let t = bt(), n, r, [i, a] = S(null), [o, s] = S(null), c = 0, l = 0;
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
		})), j(tr());
	});
	let d = e.session.state.status;
	T(() => {
		let t = e.session.state.status, n = K();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), T(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		xs(e, { demote: !1 }).then(async (e) => {
			t === c && (await Os(r, e), t === c && (Eo(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), A(() => {
		let e = (e) => {
			if (!K() || rn() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), er();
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
		var e = Mm(), t = e.firstChild, i = t.firstChild, a = i.nextSibling, s = t.nextSibling, c = s.firstChild;
		e.addEventListener("wheel", (e) => e.stopPropagation());
		var l = n;
		typeof l == "function" ? V(l, e) : n = e, B(i, "click", er, !0), H(a, (() => {
			var e = I(() => !!K());
			return () => e() ? Yn(f(), K()) : "";
		})()), H(e, N(F, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = Nm(), n = t.firstChild;
				return H(t, e, n), H(n, K), t;
			})()
		}), s);
		var u = r;
		return typeof u == "function" ? V(u, c) : r = c, w((t) => {
			var n = !!K(), r = !K(), i = K() ?? "";
			return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && (e.hidden = t.t = r), i !== t.a && z(a, "title", t.a = i), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
R(["click"]);
// src/web/conversation/asks/forms.tsx
var Fm = /*#__PURE__*/ L("<div class=ask-tool>"), Im = /*#__PURE__*/ L("<pre class=ask-input>"), Lm = /*#__PURE__*/ L("<div class=ask-qtext>"), Rm = /*#__PURE__*/ L("<ul class=ask-opts-ro>"), zm = /*#__PURE__*/ L("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), Bm = /*#__PURE__*/ L("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), Vm = /*#__PURE__*/ L("<span class=ask-desc> "), Hm = /*#__PURE__*/ L("<li>"), Um = /*#__PURE__*/ L("<li> <span class=ask-desc>"), Wm = /*#__PURE__*/ L("<div class=ask-err role=alert>"), Gm = /*#__PURE__*/ L("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), Km = /*#__PURE__*/ L("<div class=ask-qhead>"), qm = /*#__PURE__*/ L("<span class=ask-desc> (pick any)"), Jm = /*#__PURE__*/ L("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), Ym = /*#__PURE__*/ L("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), Xm = /*#__PURE__*/ L("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), Zm = /*#__PURE__*/ L("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), Qm = /*#__PURE__*/ L("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), $m = /*#__PURE__*/ L("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), eh = /*#__PURE__*/ L("<span class=ask-req title=required> *"), th = /*#__PURE__*/ L("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), nh = /*#__PURE__*/ L("<input type=checkbox data-nav data-testid=ask-field>"), rh = /*#__PURE__*/ L("<select data-nav data-testid=ask-field><option value>—"), ih = /*#__PURE__*/ L("<option>"), ah = /*#__PURE__*/ L("<input data-nav data-testid=ask-field>"), Q = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), oh = (e) => typeof e == "string" ? { label: e } : {
	label: $(Q(e).label),
	description: $(Q(e).description) || void 0
}, sh = (e) => {
	let t = Q(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(Q(e).question),
		header: $(Q(e).header) || void 0,
		multiSelect: !!Q(e).multiSelect,
		options: (Array.isArray(Q(e).options) ? Q(e).options : []).map(oh)
	}));
}, ch = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(Q(e).id) || $(Q(e).label),
		label: $(Q(e).label) || $(Q(e).id),
		description: $(Q(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, lh = (e) => {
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
function uh(e) {
	let t = Q(e.payload);
	if (e.kind === "question") {
		let t = sh(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var dh = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], fh = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function ph(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (fh(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var mh = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function hh(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function gh(e) {
	return N(F, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return N(_h, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return I(() => e.ask.kind === "question")() ? N(vh, e) : I(() => e.ask.kind === "plan")() ? N(yh, e) : I(() => e.ask.kind === "permission")() ? N(bh, e) : N(xh, e);
		}
	});
}
function _h(e) {
	let t = Q(e.ask.payload);
	return (() => {
		var n = zm(), r = n.firstChild;
		return H(n, N(F, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return N(P, {
					get each() {
						return sh(e.ask.payload);
					},
					children: (e) => (() => {
						var t = Bm(), n = t.firstChild, r = n.nextSibling;
						return H(n, () => e.question), H(r, N(P, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = Hm();
								return H(t, () => e.label, null), H(t, N(F, {
									get when() {
										return e.description;
									},
									get children() {
										var t = Vm();
										return t.firstChild, H(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), H(n, N(F, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return N(Is, {
					get text() {
						return $(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), H(n, N(F, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = Fm();
					return H(e, () => $(t.tool)), e;
				})(), (() => {
					var e = Im();
					return H(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), H(n, N(F, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = Lm();
					return H(e, () => $(t.message)), e;
				})(), (() => {
					var t = Rm();
					return H(t, N(P, {
						get each() {
							return lh(e.ask.payload);
						},
						children: (e) => (() => {
							var t = Um(), n = t.firstChild, r = n.nextSibling;
							return H(t, () => e.label ?? e.name, n), H(t, () => e.required ? " *" : "", n), H(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function vh(e) {
	let t, n = sh(e.ask.payload), [r, i] = S(n.map(() => [])), [a, o] = S(n.map(() => "")), [s, c] = S(n.map(() => !1)), [l, u] = S("");
	A(() => hh(t));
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
		if (e.isComposing || ph(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (fh(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = mh(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = Gm(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !fh(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? V(g, i) : t = i, H(i, N(P, {
			each: n,
			children: (t, n) => (() => {
				var i = Jm(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return H(i, N(F, {
					get when() {
						return t.header;
					},
					get children() {
						var e = Km();
						return H(e, () => t.header), e;
					}
				}), c), H(c, () => t.question, null), H(c, N(F, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return qm();
					}
				}), null), H(i, N(P, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = Ym(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), H(s, () => a() + 1), H(c, () => t.multiSelect ? "☐" : "○"), H(l, () => i.label, null), H(l, N(F, {
							get when() {
								return i.description;
							},
							get children() {
								var e = Vm();
								return e.firstChild, H(e, () => i.description, null), e;
							}
						}), null), w((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && z(o, "data-q", i.e = s), c !== i.t && z(o, "data-o", i.t = c), l !== i.a && z(o, "role", i.a = l), u !== i.o && z(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), H(u, () => t.options.length + 1), H(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, w((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && z(i, "data-q", r.e = a), o !== r.t && z(i, "role", r.t = o), c !== r.a && z(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && z(l, "data-q", r.i = d), f !== r.n && z(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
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
		}), c), H(i, N(F, {
			get when() {
				return l();
			},
			get children() {
				var e = Wm();
				return H(e, l), e;
			}
		}), c), u.$$click = m, w(() => u.disabled = e.busy), i;
	})();
}
function yh(e) {
	let t, n = Q(e.ask.payload), r = ch(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = S("");
	A(() => hh(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || ph(e, t) || fh(e.target)) return;
		let n = mh(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = Xm(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? V(_, l) : t = l, H(u, N(Is, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), H(d, N(P, {
			each: r,
			children: (t, n) => (() => {
				var r = Zm(), i = r.firstChild;
				return r.$$click = () => o(t), H(i, () => n() + 1), H(r, () => t.label, null), w((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, H(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), H(h, () => r.length + 1, g), w((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), w(() => m.value = i()), l;
	})();
}
function bh(e) {
	let t, n = Q(e.ask.payload), r = ch(n.choices, gt);
	A(() => hh(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || ph(e, t)) return;
		let n = mh(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = Qm(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? V(f, o) : t = o, H(s, () => $(n.tool)), H(c, () => $(n.summary) || $(n.input)), H(l, N(P, {
			each: r,
			children: (t, n) => (() => {
				var r = Zm(), a = r.firstChild;
				return r.$$click = () => i(t), H(a, () => n() + 1), H(r, () => t.label, null), w((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), H(u, () => r.length, d), o;
	})();
}
function xh(e) {
	let t, n = lh(e.ask.payload), [r, i] = S(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = S("");
	A(() => hh(t));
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
		e.isComposing || ph(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = $m(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? V(m, i) : t = i, H(o, () => $(Q(e.ask.payload).message)), H(i, N(P, {
			each: n,
			children: (t) => (() => {
				var n = th(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, H(i, () => t.label ?? t.name, a), H(i, N(F, {
					get when() {
						return t.required;
					},
					get children() {
						return eh();
					}
				}), a), H(a, () => t.description, null), H(n, (() => {
					var n = I(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = nh();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && z(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.checked = r()[t.name]), n;
					})() : I(() => t.type === "enum")() ? (() => {
						var n = rh();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), H(n, N(P, {
							get each() {
								return (t.options ?? []).map(oh);
							},
							children: (e) => (() => {
								var t = ih();
								return H(t, () => e.label), w(() => t.value = e.label), t;
							})()
						}), null), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && z(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = ah();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), w((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && z(n, "type", r.e = i), a !== r.t && z(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), w(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), H(i, N(F, {
			get when() {
				return a();
			},
			get children() {
				var e = Wm();
				return H(e, a), e;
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
R([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var Sh = /*#__PURE__*/ L("<span class=ask-count data-testid=ask-count> asks"), Ch = /*#__PURE__*/ L("<span class=ask-count>answer on the computer"), wh = /*#__PURE__*/ L("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), Th = /*#__PURE__*/ L("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), Eh = /*#__PURE__*/ L("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), Dh = /*#__PURE__*/ L("<div class=ask-err role=alert data-testid=ask-error>"), Oh = /*#__PURE__*/ L("<div class=ask-ended role=status data-testid=ask-ended>");
function kh(e) {
	let t = In();
	return A(() => j(ou(e.session, bt(), t() === "phone" ? "phone" : "desktop"))), [N(F, {
		get when() {
			return Zl().length;
		},
		get children() {
			return N(Ah, {});
		}
	}), N(F, {
		get when() {
			return I(() => !!Nl())() && (Ql() || Fl());
		},
		get children() {
			return N(jh, {});
		}
	})];
}
function Ah() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), W() && On();
	});
	A(() => t.observe(e)), j(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => Zl()[0];
	return (() => {
		var t = wh(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		B(t, "click", eu, !0);
		var c = e;
		return typeof c == "function" ? V(c, t) : e = t, H(r, () => dh(n()), i), H(a, () => uh(n())), H(t, N(F, {
			get when() {
				return Zl().length > 1;
			},
			get children() {
				var e = Sh();
				return H(e, () => Zl().length, e.firstChild), e;
			}
		}), o), H(t, N(F, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return Ch();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), eu();
		}, H(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function jh() {
	let e = In(), t, n = () => Fl()?.ask ?? Ql(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), nu());
	};
	return A(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), j(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = Eh(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && nu();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? V(l, a) : t = a, H(s, () => dh(n())), H(o, N(F, {
			get when() {
				return I(() => $l().n > 1)() && !Fl();
			},
			get children() {
				var e = Th(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => ru(-1), H(n, () => $l().i + 1, r), H(n, () => $l().n, null), i.$$click = () => ru(1), e;
			}
		}), c), B(c, "click", nu, !0), H(a, N(F, {
			get when() {
				return Fl();
			},
			get fallback() {
				return [N(F, {
					get when() {
						return Ql();
					},
					keyed: !0,
					children: (e) => N(gh, {
						ask: e,
						get busy() {
							return Ll();
						},
						onSubmit: (t) => void cu(e, t)
					})
				}), N(F, {
					get when() {
						return zl();
					},
					get children() {
						var e = Dh();
						return H(e, zl), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = Oh();
				return H(t, () => e().note), t;
			})()
		}), null), w(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
R([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/phone/PhoneHeader.tsx
var Mh = /*#__PURE__*/ L("<button type=button class=\"btn btn-text ph-action\">"), Nh = /*#__PURE__*/ L("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), Ph = /*#__PURE__*/ L("<span class=updated data-testid=conn>offline, reconnecting…"), Fh = /*#__PURE__*/ L("<div class=ph-meta data-testid=meta>"), Ih = /*#__PURE__*/ L("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), Lh = /*#__PURE__*/ L("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function Rh(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = S(!1);
	T(() => {
		xn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => Nn().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = Mh();
		return B(t, "click", e.onClick, !0), H(t, () => e.label), w((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && z(t, "title", n.e = r), i !== n.t && z(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var e = Lh(), l = e.firstChild, u = l.firstChild, d = u.firstChild, f = d.nextSibling, p = f.nextSibling, m = p.nextSibling;
		return H(u, N(P, {
			get each() {
				return o("start");
			},
			children: s
		}), d), d.$$click = () => Jt(!qt()), H(d, N(za, {})), H(f, r), B(p, "click", bi, !0), H(p, N(Ua, {})), H(u, N(F, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Nh(), n = e.firstChild;
				return B(e, "click", cn, !0), H(e, N(Ha, {}), n), H(n, () => t().files.length), w(() => e.classList.toggle("active", !!on())), e;
			}
		}), m), H(u, N(P, {
			get each() {
				return o("end");
			},
			children: s
		}), m), m.$$click = () => a(!i()), H(l, N(F, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = Fh();
				return H(e, N(F, {
					get when() {
						return n()?.branch;
					},
					children: (e) => N(_o, {
						cls: "meta-branch",
						get icon() {
							return N(Ja, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return I(() => !!n().repoUrl)() ? vo(n().repoUrl, e()) : void 0;
						}
					})
				}), null), H(e, N(F, {
					get when() {
						return I(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => N(_o, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return N(Ya, {});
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
				}), null), H(e, N(F, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return Ph();
					}
				}), null), e;
			}
		}), null), H(l, N(F, {
			get when() {
				return i();
			},
			get children() {
				var e = Ih(), t = e.firstChild, n = t.nextSibling, r = n.firstChild;
				return t.$$click = () => {
					nn(), a(!1);
				}, H(t, () => Yt() ? "Collapse tool calls" : "Expand tool calls"), n.$$click = () => {
					yr(), a(!1);
				}, H(n, N(F, {
					get when() {
						return pr() === "dark";
					},
					get fallback() {
						return N(Ga, {});
					},
					get children() {
						return N(Wa, {});
					}
				}), r), H(r, () => pr() === "dark" ? "Light theme" : "Dark theme"), w(() => t.classList.toggle("active", !!Yt())), e;
			}
		}), null), w((e) => {
			var t = !!qt(), n = !!ln(), r = !!i(), a = i();
			return t !== e.e && d.classList.toggle("active", e.e = t), n !== e.t && p.classList.toggle("active", e.t = n), r !== e.a && m.classList.toggle("active", e.a = r), a !== e.o && z(m, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), e;
	})();
}
R(["click"]);
// src/web/conversation/phone/swipe.ts
var zh = 60, Bh = 700;
function Vh(e, t = null) {
	for (let n = e; n && n !== t && n !== document.body; n = n.parentElement) {
		if (n.matches(".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer")) return !0;
		if (n.scrollWidth > n.clientWidth + 1) {
			let e = getComputedStyle(n).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function Hh() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		n && r && r.contains(n) && !Vh(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || rn() || K() || Nl() || qt() || Ju() || bp()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x, a = r.clientY - n.y;
		t.timeStamp - n.t > Bh || Math.abs(i) < zh || Math.abs(i) < 1.6 * Math.abs(a) || (i > 0 ? Id() : Ld());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/App.tsx
var Uh = /*#__PURE__*/ L("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function Wh(e) {
	let t = In(), n = () => t() === "phone";
	return T(() => {
		q().classList.toggle("turns-open", qt());
	}), T(() => {
		q().classList.toggle("files-pinned", on());
	}), T(() => {
		q().classList.toggle("file-open", !!K()), K() && yi();
	}), j(() => q().classList.remove("turns-open", "files-pinned", "file-open")), ea(e.session, bt()), A(() => j(n() ? Hh() : Bd(e.session))), T(() => {
		n() && K() && (sn(!1), Jt(!1));
	}), [
		N(F, {
			get when() {
				return n();
			},
			get fallback() {
				return N(yo, { get session() {
					return e.session;
				} });
			},
			get children() {
				return N(Rh, { get session() {
					return e.session;
				} });
			}
		}),
		N(Oc, { get session() {
			return e.session;
		} }),
		N(F, {
			get when() {
				return I(() => !!n())() && (qt() || on());
			},
			get children() {
				var e = Uh();
				return e.$$click = () => {
					Jt(!1), sn(!1);
				}, e;
			}
		}),
		N(Kc, {}),
		N(jm, { get session() {
			return e.session;
		} }),
		N(Pm, { get session() {
			return e.session;
		} }),
		N(wc, { get session() {
			return e.session;
		} }),
		N(gm, { get session() {
			return e.session;
		} }),
		N(kh, { get session() {
			return e.session;
		} })
	];
}
R(["click"]);
// src/web/conversation/data/controls.ts
function Gh(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = Kh(e), r = Kh(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var Kh = (e) => e.epoch ?? e.state?.epoch;
function qh(e, t) {
	return e?.available ? Gh(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function Jh(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !_t.includes(e)) return;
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
var Yh = { state: "unloaded" }, Xh = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function Zh(e, t = {}) {
	let n = t.transport ?? xt(e), r = t.maxConcurrent ?? 6, [i, a] = zt({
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
					h || g.get(e) !== r || (i.turns[e]?.state === "data" ? S(e, !1) : a("turns", e, Yh));
				}, 2e3);
			} finally {
				v--, y();
			}
		}), y();
	}
	let S = (e, t) => a("turns", e, Kt((e) => {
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
		if (a("queued", Ut(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, k = (e) => {
		let t = Gh(i.controls, e);
		t !== i.controls && a("controls", Ut(t));
	}, A = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, ...s } = e;
		if (o && k(o), r && a("queued", Ut(r, { key: "id" })), n) for (let e of n) ee(e);
		t && a("prompt", t);
		let c = i.index?.turns.length;
		D(() => {
			a("index", Ut(s, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = s.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (g.set(t, (g.get(t) ?? 0) + 1), a("turns", t, Yh)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && w(t);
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
		let t = i.turns[e.n], n = Xh(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - Xh(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? w(e.n) : D(() => {
				a("turns", e.n, Kt((t) => {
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
			m = Jh(n, {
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
			}), () => i.turns[t()] ?? Yh;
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
			let t = qh(i.controls, e);
			t && t !== i.controls && a("controls", Ut(t));
		},
		close() {
			h = !0, clearTimeout(re), m?.close();
		}
	};
}
function Qh(e, t) {
	return b((n) => {
		let r = Zh(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function $h(e) {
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
function eg(e) {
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
				let c = new TextDecoder(), l = $h((e, t, r) => {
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
var tg = /*#__PURE__*/ L("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), ng = ht.major, rg;
function ig() {
	return tg();
}
var ag = (e) => !e || e.major === ng;
function og(e) {
	let [t, n] = S("pending");
	T(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (ag(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: ng
		});
	});
	let r = e.options.on ?? {};
	return T(k([G, pn], ([e, t]) => r.turn?.(e, t))), T(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: uh(e)
		}));
		r.ask?.(t);
	}), T(k(() => bl() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), T(k(() => e.session.state.status, (e) => r.status?.(e))), N(Le, { get children() {
		return [N(Re, {
			get when() {
				return t() === "update";
			},
			get children() {
				return N(ig, {});
			}
		}), N(Re, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return N(yt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return N(Bn, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return N(Wh, { get session() {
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
function sg(e, t) {
	if (rg) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Sn(!0), Cn(e), fr(e), wn(), Pn(t.actions ?? []), Tr(), t.theme ? Ar(t.theme) : vr();
	let r = Qh(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Je(() => N(og, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, rg = void 0, i(), r.close(), hs(), bs(), En(void 0), Ml(), md(), wn(), Pn([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--header-h",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "mmd-locked"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		Cn(void 0), Sn(!1), fr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return rg = o, Object.assign(o, {
		unmount: o,
		openAsk: tu
	});
}
export { _t as SSE_NAMES, ng as SUPPORTED_PROTOCOL_MAJOR, eg as fetchEvents, sg as mountConversation };
