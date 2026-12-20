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
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = typeof Proxy == "function", s = Symbol("solid-track"), c = { equals: i }, l = null, u = ge, d = 1, f = 2, p = {
	owned: null,
	cleanups: null,
	context: null,
	owner: null
}, m = {}, h = null, g = null, _ = null, v = null, y = null, b = 0;
function x(e, t) {
	let n = _, r = h, i = e.length === 0, a = t === void 0 ? r : t, o = i ? p : {
		owned: null,
		cleanups: null,
		context: a ? a.context : null,
		owner: a
	}, s = i ? e : () => e(S(o));
	h = o, _ = null;
	try {
		return I(s, !0);
	} finally {
		_ = n, h = r;
	}
}
function S(e) {
	return () => A(() => xe(e));
}
function C(e, t) {
	t = t ? Object.assign({}, c, t) : c;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [le.bind(n), (e) => (typeof e == "function" && (e = g && g.running && g.sources.has(n) ? e(n.tValue) : e(n.value)), ue(n, e))];
}
function w(e, t, n) {
	de(pe(e, t, !0, d));
}
function T(e, t, n) {
	de(pe(e, t, !1, d));
}
function E(e, t, n) {
	u = _e;
	let r = pe(e, t, !1, d), i = se && ae(se);
	i && (r.suspense = i), n && n.render || (r.user = !0), y ? y.push(r) : de(r);
}
function D(e, t, n) {
	n = n ? Object.assign({}, c, n) : c;
	let r = pe(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, de(r), le.bind(r);
}
function ee(e) {
	return e && typeof e == "object" && "then" in e;
}
function O(e, n, r) {
	let i, a, o;
	typeof n == "function" ? (i = e, a = n, o = r || {}) : (i = !0, a = e, o = n || {});
	let s = null, c = m, l = null, u = !1, d = !1, f = "initialValue" in o, p = typeof i == "function" && D(i), v = /* @__PURE__ */ new Set(), [y, b] = (o.storage || C)(o.initialValue), [x, S] = C(void 0), [T, E] = C(void 0, { equals: !1 }), [O, k] = C(f ? "ready" : "unresolved");
	h && N(() => {
		for (let e of v.keys()) e.decrement();
		v.clear(), g && s && g.promises.delete(s), s = null;
	}), t.context && (l = t.getNextContextId(), o.ssrLoadFrom === "initial" ? c = o.initialValue : t.load && t.has(l) && (c = t.load(l)));
	function j(e, t, n, r) {
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = m, g && e && u ? (g.promises.delete(e), u = !1, I(() => {
			g.running = !0, M(t, n);
		}, !1)) : M(t, n)), t;
	}
	function M(e, t) {
		I(() => {
			t === void 0 && b(() => e), k(t === void 0 ? f ? "ready" : "unresolved" : "errored"), S(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function P() {
		let e = se && ae(se), t = y(), n = x();
		if (n !== void 0 && !s) throw n;
		return _ && !_.user && e && w(() => {
			T(), s && (e.resolved && g && u ? g.promises.add(s) : v.has(e) || (e.increment(), v.add(e)));
		}), t;
	}
	function F(e = !0) {
		if (e !== !1 && d) return;
		d = !1;
		let t = p ? p() : i;
		if (u = g && g.running, t == null || t === !1) {
			j(s, A(y));
			return;
		}
		g && s && g.promises.delete(s);
		let n, r = c === m ? A(() => {
			try {
				return a(t, {
					value: y(),
					refetching: e
				});
			} catch (e) {
				n = e;
			}
		}) : c;
		if (n !== void 0) j(s, void 0, Ce(n), t);
		else return ee(r) ? (s = r, "v" in r ? (r.s === 1 ? j(s, r.v, void 0, t) : j(s, void 0, Ce(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), I(() => {
			k(f ? "refreshing" : "pending"), E();
		}, !1), r.then((e) => j(r, e, void 0, t), (e) => j(r, void 0, Ce(e), t)))) : (j(s, r, void 0, t), r);
	}
	Object.defineProperties(P, {
		state: { get: () => O() },
		error: { get: () => x() },
		loading: { get() {
			let e = O();
			return e === "pending" || e === "refreshing";
		} },
		latest: { get() {
			if (!f) return P();
			let e = x();
			if (e && !s) throw e;
			return y();
		} }
	});
	let ne = h;
	return p ? w(() => (ne = h, F(!1))) : F(!1), [P, {
		refetch: (e) => te(ne, () => F(e)),
		mutate: b
	}];
}
function k(e) {
	return I(e, !1);
}
function A(e) {
	if (_ === null) return e();
	let t = _;
	_ = null;
	try {
		return e();
	} finally {
		_ = t;
	}
}
function j(e, t, n) {
	let r = Array.isArray(e), i, a = n && n.defer;
	return (n) => {
		let o;
		if (r) {
			o = Array(e.length);
			for (let t = 0; t < e.length; t++) o[t] = e[t]();
		} else o = e();
		if (a) return a = !1, n;
		let s = A(() => t(o, i, n));
		return i = o, s;
	};
}
function M(e) {
	E(() => A(e));
}
function N(e) {
	return h === null || (h.cleanups === null ? h.cleanups = [e] : h.cleanups.push(e)), e;
}
function P() {
	return _;
}
function F() {
	return h;
}
function te(e, t) {
	let n = h, r = _;
	h = e, _ = null;
	try {
		return I(t, !0);
	} catch (e) {
		Te(e);
	} finally {
		h = n, _ = r;
	}
}
var [ne, re] = /*@__PURE__*/ C(!1);
function ie(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: De(n),
		defaultValue: e
	};
}
function ae(e) {
	let t;
	return h && h.context && (t = h.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function oe(e) {
	let t = D(e), n = D(() => Ee(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var se;
function ce(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function le() {
	let e = g && g.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === d) de(this);
		else {
			let e = v;
			v = null, I(() => ve(this), !1), v = e;
		}
	}
	if (_) {
		let e = this.observers;
		if (!e || e[e.length - 1] !== _) {
			let t = e ? e.length : 0;
			if (_.sources) _.sources.push(this), _.sourceSlots.push(t);
			else {
				let e = [this], n = [t];
				_.sources = e, _.sourceSlots = n;
			}
			if (e) this.observerSlots && this.observerSlots.length === e.length || ce(this), e.push(_), this.observerSlots.push(_.sources.length - 1);
			else {
				let e = [_], t = [_.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && g.sources.has(this) ? this.tValue : this.value;
}
function ue(e, t, n) {
	let r = g && g.running && g.sources.has(e) ? e.tValue : e.value;
	if (!e.comparator || !e.comparator(r, t)) {
		if (g) {
			let r = g.running;
			(r || !n && g.sources.has(e)) && (g.sources.add(e), e.tValue = t), r || (e.value = t);
		} else e.value = t;
		e.observers && e.observers.length && I(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = g && g.running;
				r && g.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? v.push(n) : y.push(n), n.observers && ye(n)), r ? n.tState = d : n.state = d);
			}
			if (v.length > 1e6) throw v = [], Error();
		}, !1);
	}
	return t;
}
function de(e) {
	if (!e.fn) return;
	xe(e, !0);
	let t = b;
	fe(e, g && g.running && g.sources.has(e) ? e.tValue : e.value, t), g && !g.running && g.sources.has(e) && queueMicrotask(() => {
		I(() => {
			g && (g.running = !0), _ = h = e, fe(e, e.tValue, t), _ = h = null;
		}, !1);
	});
}
function fe(e, t, n) {
	let r, i = h, a = _;
	_ = h = e;
	try {
		r = e.fn(t);
	} catch (t) {
		return e.pure && (g && g.running ? (e.tState = d, e.tOwned && e.tOwned.forEach((e) => xe(e)), e.tOwned = void 0) : (e.state = d, e.owned && e.owned.forEach((e) => xe(e)), e.owned = null)), e.updatedAt = n + 1, Te(t);
	} finally {
		_ = a, h = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? ue(e, r, !0) : g && g.running && e.pure ? (g.sources.has(e) || (e.value = r), g.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
}
function pe(e, t, n, r = d, i) {
	let a = {
		fn: e,
		state: r,
		updatedAt: null,
		owned: null,
		sources: null,
		sourceSlots: null,
		cleanups: null,
		value: t,
		owner: h,
		context: h ? h.context : null,
		pure: n
	};
	return g && g.running && (a.state = 0, a.tState = r), h === null || h !== p && (g && g.running && h.pure ? h.tOwned ? h.tOwned.push(a) : h.tOwned = [a] : h.owned ? h.owned.push(a) : h.owned = [a]), a;
}
function me(e) {
	let t = g && g.running;
	if ((t ? e.tState : e.state) === 0) return;
	if ((t ? e.tState : e.state) === f) return ve(e);
	if (e.suspense && A(e.suspense.inFallback)) return e.suspense.effects.push(e);
	let n = [e];
	for (; (e = e.owner) && (!e.updatedAt || e.updatedAt < b);) {
		if (t && g.disposed.has(e)) return;
		(t ? e.tState : e.state) && n.push(e);
	}
	for (let r = n.length - 1; r >= 0; r--) {
		if (e = n[r], t) {
			let t = e, i = n[r + 1];
			for (; (t = t.owner) && t !== i;) if (g.disposed.has(t)) return;
		}
		if ((t ? e.tState : e.state) === d) de(e);
		else if ((t ? e.tState : e.state) === f) {
			let t = v;
			v = null, I(() => ve(e, n[0]), !1), v = t;
		}
	}
}
function I(e, t) {
	if (v) return e();
	let n = !1;
	t || (v = []), y ? n = !0 : y = [], b++;
	try {
		let t = e();
		return he(n), t;
	} catch (e) {
		n || (y = null), v = null, Te(e);
	}
}
function he(e) {
	if (v &&= (ge(v), null), e) return;
	let t;
	if (g) {
		if (!g.promises.size && !g.queue.size) {
			let e = g.sources, n = g.disposed;
			y.push.apply(y, g.effects), t = g.resolve;
			for (let e of y) "tState" in e && (e.state = e.tState), delete e.tState;
			g = null, I(() => {
				for (let e of n) xe(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) xe(t.owned[e]);
					t.tOwned && (t.owned = t.tOwned), delete t.tValue, delete t.tOwned, t.tState = 0;
				}
				re(!1);
			}, !1);
		} else if (g.running) {
			g.running = !1, g.effects.push.apply(g.effects, y), y = null, re(!0);
			return;
		}
	}
	let n = y;
	y = null, n.length && I(() => u(n), !1), t && t();
}
function ge(e) {
	for (let t = 0; t < e.length; t++) me(e[t]);
}
function _e(e) {
	let n, i = 0;
	for (n = 0; n < e.length; n++) {
		let t = e[n];
		t.user ? e[i++] = t : me(t);
	}
	if (t.context) {
		if (t.count) {
			t.effects ||= [], t.effects.push(...e.slice(0, i));
			return;
		}
		r();
	}
	for (t.effects && (t.done || !t.count) && (e = [...t.effects, ...e], i += t.effects.length, delete t.effects), n = 0; n < i; n++) me(e[n]);
}
function ve(e, t) {
	let n = g && g.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === d ? i !== t && (!i.updatedAt || i.updatedAt < b) && me(i) : e === f && ve(i, t);
		}
	}
}
function ye(e) {
	let t = g && g.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = f : r.state = f, r.pure ? v.push(r) : y.push(r), r.observers && ye(r));
	}
}
function be(e) {
	g && g.sources.has(e) && (g.sources.delete(e), delete e.tValue);
}
function xe(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || ce(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !g || be(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) xe(e.tOwned[n]);
		delete e.tOwned;
	}
	if (g && g.running && e.pure) Se(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) xe(e.owned[n]);
		e.owned = null;
	}
	if (t || be(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	g && g.running ? e.tState = 0 : e.state = 0;
}
function Se(e, t) {
	if (t || (e.tState = 0, g.disposed.add(e), be(e)), e.owned) for (let t = 0; t < e.owned.length; t++) Se(e.owned[t]);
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
function Te(e, t = h) {
	let n = l && t && t.context && t.context[l], r = Ce(e);
	if (!n) throw r;
	y ? y.push({
		fn() {
			we(r, n, t);
		},
		state: d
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
		return T(() => n = A(() => (h.context = {
			...h.context,
			[e]: t.value
		}, oe(() => t.children))), void 0), n;
	};
}
var Oe = Symbol("fallback");
function ke(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function Ae(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0, c = t.length > 1 ? [] : null;
	return N(() => ke(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[s], A(() => {
			let e, t, s, m, h, g, _, v, y;
			if (u === 0) o !== 0 && (ke(a), a = [], r = [], i = [], o = 0, c &&= []), n.fallback && (r = [Oe], i[0] = x((e) => (a[0] = e, n.fallback())), o = 1);
			else if (o === 0) {
				for (i = Array(u), f = 0; f < u; f++) r[f] = l[f], i[f] = x(p);
				o = u;
			} else {
				for (s = Array(u), m = Array(u), c && (h = Array(u)), g = 0, _ = Math.min(o, u); g < _ && r[g] === l[g]; g++);
				for (_ = o - 1, v = u - 1; _ >= g && v >= g && r[_] === l[v]; _--, v--) s[v] = i[_], m[v] = a[_], c && (h[v] = c[_]);
				for (e = /* @__PURE__ */ new Map(), t = Array(v + 1), f = v; f >= g; f--) y = l[f], d = e.get(y), t[f] = d === void 0 ? -1 : d, e.set(y, f);
				for (d = g; d <= _; d++) y = r[d], f = e.get(y), f !== void 0 && f !== -1 ? (s[f] = i[d], m[f] = a[d], c && (h[f] = c[d]), f = t[f], e.set(y, f)) : a[d]();
				for (f = g; f < u; f++) f in s ? (i[f] = s[f], a[f] = m[f], c && (c[f] = h[f], c[f](f))) : i[f] = x(p);
				i = i.slice(0, o = u), r = l.slice(0);
			}
			return i;
		});
		function p(e) {
			if (a[f] = e, c) {
				let [e, n] = C(f);
				return c[f] = n, t(l[f], e);
			}
			return t(l[f]);
		}
	};
}
function je(e, t, n = {}) {
	let r = [], i = [], a = [], o = [], c = 0, l;
	return N(() => ke(a)), () => {
		let u = e() || [], d = u.length;
		return u[s], A(() => {
			if (d === 0) return c !== 0 && (ke(a), a = [], r = [], i = [], c = 0, o = []), n.fallback && (r = [Oe], i[0] = x((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === Oe && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? o[l](() => u[l]) : l >= r.length && (i[l] = x(f));
			for (; l < r.length; l++) a[l]();
			return c = o.length = a.length = d, r = u.slice(0), i = i.slice(0, c);
		});
		function f(e) {
			a[l] = e;
			let [n, r] = C(u[l]);
			return o[l] = r, t(n, l);
		}
	};
}
function L(e, t) {
	return A(() => e(t || {}));
}
function Me() {
	return !0;
}
var Ne = {
	get(e, t, n) {
		return t === a ? n : e.get(t);
	},
	has(e, t) {
		return t === a || e.has(t);
	},
	set: Me,
	deleteProperty: Me,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: Me,
			deleteProperty: Me
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function Pe(e) {
	return (e = typeof e == "function" ? e() : e) ? e : {};
}
function Fe() {
	for (let e = 0, t = this.length; e < t; ++e) {
		let t = this[e]();
		if (t !== void 0) return t;
	}
}
function Ie(...e) {
	let t = !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t ||= !!r && a in r, e[n] = typeof r == "function" ? (t = !0, D(r)) : r;
	}
	if (o && t) return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = Pe(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in Pe(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(Pe(e[n])));
			return [...new Set(t)];
		}
	}, Ne);
	let n = {}, r = Object.create(null);
	for (let t = e.length - 1; t >= 0; t--) {
		let i = e[t];
		if (!i) continue;
		let a = Object.getOwnPropertyNames(i);
		for (let e = a.length - 1; e >= 0; e--) {
			let t = a[e];
			if (t === "__proto__" || t === "constructor") continue;
			let o = Object.getOwnPropertyDescriptor(i, t);
			if (!r[t]) r[t] = o.get ? {
				enumerable: !0,
				configurable: !0,
				get: Fe.bind(n[t] = [o.get.bind(i)])
			} : o.value === void 0 ? void 0 : o;
			else {
				let e = n[t];
				e && (o.get ? e.push(o.get.bind(i)) : o.value !== void 0 && e.push(() => o.value));
			}
		}
	}
	let i = {}, s = Object.keys(r);
	for (let e = s.length - 1; e >= 0; e--) {
		let t = s[e], n = r[t];
		n && n.get ? Object.defineProperty(i, t, n) : i[t] = n ? n.value : void 0;
	}
	return i;
}
var Le = (e) => `Stale read from <${e}>.`;
function R(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(Ae(() => e.each, e.children, t || void 0));
}
function Re(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(je(() => e.each, e.children, t || void 0));
}
function z(e) {
	let t = e.keyed, n = D(() => e.when, void 0, void 0), r = t ? n : D(n, void 0, { equals: (e, t) => !e == !t });
	return D(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? A(() => a(t ? i : () => {
				if (!A(r)) throw Le("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function ze(e) {
	let t = oe(() => e.children), n = D(() => {
		let e = t(), n = Array.isArray(e) ? e : [e], r = () => void 0;
		for (let e = 0; e < n.length; e++) {
			let t = e, i = n[e], a = r, o = D(() => a() ? void 0 : i.when, void 0, void 0), s = i.keyed ? o : D(o, void 0, { equals: (e, t) => !e == !t });
			r = () => a() || (s() ? [
				t,
				o,
				i
			] : void 0);
		}
		return r;
	});
	return D(() => {
		let t = n()();
		if (!t) return e.fallback;
		let [r, i, a] = t, o = a.children;
		return typeof o == "function" && o.length > 0 ? A(() => o(a.keyed ? i() : () => {
			if (A(n)()?.[0] !== r) throw Le("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function B(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var Be = /*#__PURE__*/ new Set([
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
]), Ve = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), He = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), Ue = /*#__PURE__*/ Object.assign(Object.create(null), {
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
function We(e, t) {
	let n = Ue[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var Ge = /*#__PURE__*/ new Set([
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
]), Ke = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, V = (e) => D(() => e());
function qe(e, t, n) {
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
var Je = "_$DX_DELEGATE";
function Ye(e, t, n, r = {}) {
	let i;
	return x((r) => {
		i = r, t === document ? e() : q(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function H(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => A(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function U(e, t = window.document) {
	let n = t[Je] || (t[Je] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, ct));
	}
}
function W(e, t, n) {
	it(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Xe(e, t, n, r) {
	it(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function Ze(e, t, n) {
	it(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function Qe(e, t) {
	it(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function G(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function $e(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (ot(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (ot(e, i, !0), n[i] = o);
	}
	return n;
}
function et(e, t, n) {
	if (!t) return n ? W(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function tt(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function nt(e, t = {}, n, r) {
	let i = {};
	return r || T(() => i.children = lt(e, t.children, i.children)), T(() => typeof t.ref == "function" && K(t.ref, e)), T(() => rt(e, t, n, !0, i, !0)), i;
}
function K(e, t, n) {
	return A(() => e(t, n));
}
function q(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return lt(e, t, r, n);
	T((r) => lt(e, t(), r, n), r);
}
function rt(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = st(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || lt(e, t.children) : i[o] = st(e, o, t[o], i[o], n, a, t);
}
function it(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function at(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function ot(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function st(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return et(e, n, r);
	if (t === "classList") return $e(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = Ge.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (G(e, i, n, a), a && U([i]));
	} else if (t.slice(0, 5) === "attr:") W(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") Ze(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = Ve.has(t)) || !i && ((u = We(t, e.tagName)) || (c = Be.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (it(e)) return n;
		t === "class" || t === "className" ? Qe(e, n) : s && !c && !l ? e[at(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && Ke[t.split(":")[0]];
		r ? Xe(e, r, t, n) : W(e, He[t] || t, n);
	}
	return n;
}
function ct(e) {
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
function lt(e, t, n, r, i) {
	let a = it(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = ft(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = ft(e, n, r);
	} else if (o === "function") return T(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = lt(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (ut(o, t, n, i)) return T(() => n = lt(e, o, n, r, !0)), () => n;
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
			if (n = ft(e, n, r), s) return n;
		} else c ? n.length === 0 ? dt(e, o, r) : qe(e, n, o) : (n && ft(e), dt(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = ft(e, n, r, t);
			ft(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function ut(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = ut(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = ut(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function dt(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function ft(e, t, n, r) {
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
var pt = "http://www.w3.org/2000/svg";
function mt(e, t = !1, n = void 0) {
	return t ? document.createElementNS(pt, e) : document.createElement(e, { is: n });
}
function ht(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = F(), o, s = !!t.context;
	return E(() => {
		s && (F().user = s = !1), o ||= te(a, () => D(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = C(!1);
			x((n) => q(t, () => e() ? n() : o(), null)), N(() => n(!0));
		} else {
			let i = mt(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), q(a, o), t.appendChild(i), e.ref && e.ref(i), N(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
// src/shared/ask-protocol.ts
var gt = {
	major: 1,
	minor: 3
}, _t = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], vt = [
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
	"controls",
	"worktree"
], yt = ie(), bt = yt.Provider;
function xt() {
	let e = ae(yt);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
var St = () => new DOMException("The upload was aborted.", "AbortError");
function Ct(e) {
	let t = new Headers();
	for (let n of e.trim().split(/[\r\n]+/)) {
		let e = n.indexOf(":");
		if (e > 0) try {
			t.append(n.slice(0, e).trim(), n.slice(e + 1).trim());
		} catch {}
	}
	return t;
}
function wt(e, t, n, r = {}, i = {}) {
	return new Promise((a, o) => {
		if (r.signal?.aborted) return o(St());
		let s = new e(), c = () => s.abort(), l = () => r.signal?.removeEventListener("abort", c);
		s.open("POST", t), s.withCredentials = !1;
		for (let [e, t] of Object.entries(i)) s.setRequestHeader(e, t);
		n.type && s.setRequestHeader("content-type", n.type), s.responseType = "text", s.upload.onprogress = (e) => r.onProgress?.(e.loaded, e.lengthComputable ? e.total : n.size), s.onload = () => {
			l();
			let e = s.status >= 200 && s.status <= 599 ? s.status : 500;
			a(new Response(e === 204 || e === 205 || e === 304 ? null : s.responseText, {
				status: e,
				statusText: s.statusText,
				headers: Ct(s.getAllResponseHeaders())
			}));
		}, s.onerror = () => {
			l(), o(/* @__PURE__ */ TypeError("The upload failed: the viewer is not reachable."));
		}, s.ontimeout = s.onerror, s.onabort = () => {
			l(), o(St());
		}, r.signal?.addEventListener("abort", c, { once: !0 }), s.send(n);
	});
}
function Tt(e, t = {}) {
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
			for (let e of vt) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		},
		upload(e, n, i) {
			return wt(t.XMLHttpRequest ?? XMLHttpRequest, r(e), n, i, { "x-mdp": "1" });
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var Et = Symbol("store-raw"), Dt = Symbol("store-node"), Ot = Symbol("store-has"), kt = Symbol("store-self");
function At(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, Rt) }), !Array.isArray(e))) {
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
function jt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function Mt(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[Et]) return n;
	if (!jt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = Mt(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = Mt(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function Nt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function Pt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = C(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Ft(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Dt || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function It(e) {
	P() && Pt(Nt(e, Dt), kt)();
}
function Lt(e) {
	return It(e), Reflect.ownKeys(e);
}
var Rt = {
	get(e, t, n) {
		if (t === Et) return e;
		if (t === a) return n;
		if (t === s) return It(e), n;
		let r = Nt(e, Dt), i = r[t], o = i ? i() : e[t];
		if (t === Dt || t === Ot || t === "__proto__") return o;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			P() && (typeof o != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (o = Pt(r, t, o)());
		}
		return jt(o) ? At(o) : o;
	},
	has(e, t) {
		return t === Et || t === a || t === s || t === Dt || t === Ot || t === "__proto__" || (P() && Pt(Nt(e, Ot), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Lt,
	getOwnPropertyDescriptor: Ft
};
function zt(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[Ot] && e[Ot][t] && i !== void 0 && e[Ot][t].$()) : (e[t] = n, e[Ot] && e[Ot][t] && i === void 0 && e[Ot][t].$());
	let o = Nt(e, Dt), s;
	if ((s = Pt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = Pt(o, "length", a)) && s.$(e.length);
	}
	(s = o[kt]) && s.$();
}
function Bt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		Vt(i) || zt(e, i, t[i]);
	}
}
function Vt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Ht(e, t) {
	if (typeof t == "function" && (t = t(e)), t = Mt(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && zt(e, n, r);
		}
		zt(e, "length", r);
	} else Bt(e, t);
}
function Ut(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && Vt(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Ut(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Ut(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Ut(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Ut(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = Mt(a), r === void 0 || jt(i) && jt(a) && !Array.isArray(a) ? Bt(i, a) : zt(e, r, a));
}
function Wt(...[e, t]) {
	let n = Mt(e || {}), r = Array.isArray(n), i = At(n);
	function a(...e) {
		k(() => {
			r && e.length === 1 ? Ht(n, e[0]) : Ut(n, e);
		});
	}
	return [i, a];
}
var Gt = Symbol("store-root");
function Kt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function qt(e, t, n, r, i) {
	if (Kt(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Gt && (!jt(e) || !jt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		zt(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) qt(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) zt(a, n, e[n]);
				for (; n < e.length; n++) zt(a, n, f[n]), qt(e[n], a, n, r, i);
				a.length !== e.length && zt(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (zt(a, n, f[n]), qt(e[n], a, n, r, i)) : zt(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) qt(e[t], a, t, r, i);
		a.length !== e.length && zt(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) Kt(s[t]) || qt(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && zt(a, c[t], void 0);
}
function Jt(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = Mt(e);
	return (e) => {
		if (!jt(e) || !jt(i)) return i;
		let t = qt(i, { [Gt]: e }, Gt, n, r);
		return t === void 0 ? e : t;
	};
}
var Yt = /* @__PURE__ */ new WeakMap(), Xt = {
	get(e, t) {
		if (t === Et) return e;
		let n = e[t];
		if (t === a || t === s || t === Dt || t === Ot || t === "__proto__") return n;
		let r;
		return jt(n) ? Yt.get(n) || (Yt.set(n, r = new Proxy(n, Xt)), r) : n;
	},
	set(e, t, n) {
		return zt(e, t, Mt(n)), !0;
	},
	deleteProperty(e, t) {
		return zt(e, t, void 0, !0), !0;
	}
};
function Zt(e) {
	return (t) => {
		if (jt(t)) {
			let n;
			(n = Yt.get(t)) || Yt.set(t, n = new Proxy(t, Xt)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [Qt, $t] = C(!1), [en, tn] = C(!1), [nn, rn] = Wt({}), an = (e) => nn[e] ?? en();
function on(e, t) {
	an(e) !== t && rn(e, t);
}
function sn(e) {
	k(() => {
		tn(e), rn(Jt({}));
	});
}
var cn = () => sn(!en()), [ln, un] = C(!1), [dn, fn] = C(!1), pn = () => {
	fn(!dn());
}, [mn, hn] = C(!1), [gn, _n] = C(!0), [J, vn] = C(0), [yn, bn] = C(0), [xn, Sn] = C(0), [Y, Cn] = C(null), wn = { backAt: -1e9 }, Tn, En = () => Tn ?? document.body, Dn = !1, On = () => Dn, kn = (e) => {
	Dn = e;
}, An = (e) => {
	Tn = e;
}, jn = [], Mn = (e) => {
	jn.push(e);
};
function Nn() {
	k(() => {
		for (let e of jn) e();
		$t(!1), tn(!1), un(!1), fn(!1), hn(!1), _n(!0), vn(0), bn(0), Sn(0), Cn(null), rn(Jt({}));
	});
}
// src/web/conversation/nav.ts
var Pn, Fn = (e) => {
	Pn = e;
};
function In(e, t) {
	Pn && Pn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, Pn.count())), t);
}
var Ln = (e) => Pn?.scrollToEnd(e);
function Rn(e) {
	e ? Ln() : Pn ? Pn.stopFollow() : _n(!1);
}
var zn = () => Rn(!gn()), Bn = () => Pn?.userScroll(), Vn = () => Pn?.count() ?? 0, [Hn, Un] = C([]), Wn = ie(() => "desktop"), Gn = () => ae(Wn), [Kn, qn] = C("desktop"), Jn = () => Kn() === "phone";
function Yn(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return E(() => {
		let e = t();
		qn(e), En().classList.toggle("layout-phone", e === "phone");
	}), N(() => {
		qn("desktop"), En().classList.remove("layout-phone");
	}), L(Wn.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [Xn, Zn] = C(!1), Qn, $n = () => {
	clearTimeout(Qn), Zn(!0);
}, er = () => {
	clearTimeout(Qn), Qn = setTimeout(() => Zn(!1), 250);
}, tr = () => dn() || !Jn() && Xn(), [nr, rr] = C(!1), [ir, ar] = C("s");
function or(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function sr(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var cr = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function lr(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function ur(e) {
	On() || (Y() === null ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href)), Cn(e);
}
function dr() {
	Y() !== null && (!On() && history.state?.mdpFile ? history.back() : (wn.backAt = performance.now(), Cn(null)));
}
function fr() {
	if (On()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (wn.backAt = performance.now()), Cn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var pr = 200, mr = 4, hr = /* @__PURE__ */ new Map(), gr = /* @__PURE__ */ new Map(), _r = [], vr = 0;
function yr() {
	for (; vr < mr && _r.length;) vr++, _r.shift()();
}
function br(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = hr.get(i);
	if (a) return Promise.resolve(a);
	let o = gr.get(i);
	return o || (o = new Promise((t, a) => {
		_r.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				hr.set(i, e), hr.size > pr && hr.delete(hr.keys().next().value), t(e);
			}, a).finally(() => {
				vr--, gr.delete(i), yr();
			});
		}), yr();
	}), gr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var xr = {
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
}, Sr = document.documentElement, Cr = (e) => {
	Sr = e ?? document.documentElement;
}, [wr, Tr] = C(Sr.dataset.theme || "dark"), Er = "cp-theme:default";
function Dr() {
	let e = getComputedStyle(Sr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function Or(e) {
	Sr.dataset.theme = e, Tr(e);
}
function kr() {
	let e = Dr();
	Er = `cp-theme:${e.name}`;
	let t = xr.get(Er);
	Or(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function Ar() {
	let e = wr() === "dark" ? "light" : "dark";
	xr.set(Er, e), Or(e);
}
var jr = [
	50,
	70,
	95
], [Mr, Nr] = C(70);
function Pr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	Sr.style.setProperty("--w", String(t / 100)), Nr(t), xr.set("cp-width", String(t));
}
var Fr = () => Pr(jr.find((e) => e > Mr()) ?? jr[0]), Ir = () => Pr(Number(xr.get("cp-width")) || 70), [Lr, Rr] = C(xr.get("cp-header") === "pinned");
function zr() {
	let e = !Lr();
	xr.set("cp-header", e ? "pinned" : "collapsed"), Rr(e);
}
var Br = xr, Vr = (e) => Or(e), [Hr, Ur] = C(xr.get("cp-diff-view") === "split" ? "split" : "unified");
function Wr(e) {
	xr.set("cp-diff-view", e), Ur(e);
}
var Gr = () => Wr(Hr() === "split" ? "unified" : "split"), Kr = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, qr = (e) => Math.round(e / 60) * 60;
function Jr(e, t, n = Yr()) {
	let r = `mdp:h:${e}`, i = qr(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return Kr.base + n * Kr.promptLine + e.items * Kr.perItem + e.counts.code * Kr.perCode + e.counts.diagrams * Kr.perDiagram;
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
			let t = qr(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function Yr() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
var Xr = 44, Zr = (e, t, n) => Math.min(n, Math.max(t, e));
function Qr(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = Jr(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		gn() && _n(!1);
	}, C = () => {
		k(() => {
			_n(!0), Sn(0);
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
		u.set(e.n, e.height()), e.mount(), me.observe(e.el);
	}
	function E(e, t) {
		me.unobserve(e.el), o.set(e.entry(), t), u.set(e.n, t), e.unmount(t);
	}
	let D = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && t.isIntersecting && !e.mounted() && T(e);
		}
	}, { rootMargin: "200% 0px" }), ee = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && !t.isIntersecting && e.mounted() && E(e, t.boundingClientRect.height);
		}
	}, { rootMargin: "400% 0px" }), O = /* @__PURE__ */ new Set(), A = 0, j = () => {
		let e = A || +!!s.size;
		e !== J() && M(e);
	}, M = (e) => {
		vn(e), Me();
	}, N, P;
	function F() {
		N?.disconnect(), P?.disconnect();
		let e = (e) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - e))}px 0px` });
		N = new IntersectionObserver((e) => {
			for (let t of e) l.get(t.target)?.el.classList.toggle("stuck", t.isIntersecting);
		}, e(a + -1)), P = new IntersectionObserver((e) => {
			let t = !1;
			for (let n of e) {
				let e = l.get(n.target);
				if (e) {
					if (n.isIntersecting) O.has(e.n) || (O.add(e.n), t = !0, e.n > A && (A = e.n));
					else if (O.delete(e.n) && (t = !0, e.n === A)) {
						A = 0;
						for (let e of O) e > A && (A = e);
					}
				}
			}
			t && j();
		}, e(a + Xr));
		for (let e of s.values()) N.observe(e.sentinel), P.observe(e.sentinel);
	}
	let te, ne = () => {
		clearTimeout(te), te = setTimeout(F, 150);
	};
	window.addEventListener("resize", ne), F();
	let re = document.createElement("div");
	re.className = "end-sentinel", re.setAttribute("aria-hidden", "true");
	let ie = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && re.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !gn() && C();
	}), ae = null, oe = null;
	function se() {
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
		t ??= n, le && (t = le.el);
		let r = window.scrollY;
		ae = t ? {
			el: t,
			top: t.getBoundingClientRect().top,
			y: r
		} : null;
		let i = t?.closest("section.turn");
		oe = i ? {
			el: i,
			top: i.getBoundingClientRect().top,
			y: r
		} : null;
	}
	function ce() {
		let e = ae?.el.isConnected ? ae : oe;
		if (!e) return;
		let t = e.el.getBoundingClientRect().top - (e.top - (window.scrollY - e.y));
		Math.abs(t) < .5 || (x(!1), window.scrollBy({
			top: t,
			behavior: "auto"
		}), f = window.scrollY);
	}
	let le = null, ue, de = [], fe = !1, pe = () => {
		fe || (fe = !0, requestAnimationFrame(() => {
			fe = !1, gn() || se();
		}));
	}, me = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		gn() || ce(), t && g && ke(g.n, g.align, !1), gn() || se();
		for (let e of de) e();
	}), I = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < ge - .5 && (_e = b()), ge = r, gn() && w();
	}), he = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, F());
	}), ge = n().scrollHeight, _e = -1e9, ve = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		pe();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && gn() && !xe && b() >= ye && (r < ge - .5 || b() - _e < 500 || i);
		if (ge = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), le = null, t < 0) {
				if (a) return;
				if (gn() && b() < be && b() >= ye) {
					w();
					return;
				}
				S(), m = !1;
			} else !gn() && (xe || b() < ye) && (m = !0, h && C());
		}
	}, ye = 0, be = 0, xe = !1, Se = () => {
		p = 0, ye = b() + 800;
	}, Ce = Se, we = (e) => {
		Y() || (Se(), le = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
	}, Te = (e) => {
		if (Y() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (Se(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (S(), m = !1, g = null));
	};
	window.addEventListener("wheel", we, { passive: !0 }), window.addEventListener("keydown", Te, { passive: !0 }), window.addEventListener("touchmove", Ce, { passive: !0 });
	let Ee = (e) => {
		e.target === t && (Se(), xe = !0);
	}, De = () => {
		xe = !1;
	};
	window.addEventListener("pointerdown", Ee, { passive: !0 }), window.addEventListener("pointerup", De, { passive: !0 }), window.addEventListener("pointercancel", De, { passive: !0 });
	let Oe = () => {
		p = Math.min(p, b() + 60);
	};
	window.addEventListener("scroll", ve, { passive: !0 }), window.addEventListener("scrollend", Oe, { passive: !0 });
	function ke(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(se)), pe();
	}
	function Ae(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(ue), le = s.get(e) ?? null, ue = setTimeout(() => {
			le = null;
		}, 2e3), ke(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !gn() && re.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let je = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), bn(s.size), D.observe(e.el), ee.observe(e.el), N.observe(e.sentinel), P.observe(e.sentinel), J() || j(), () => {
				if (D.unobserve(e.el), ee.unobserve(e.el), N.unobserve(e.sentinel), P.unobserve(e.sentinel), me.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), O.delete(e.n) && e.n === A) {
					A = 0;
					for (let e of O) e > A && (A = e);
				}
				bn(s.size), j();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(re), ie.observe(re), I.observe(e));
			let t = i();
			t && he.observe(t);
			let n = On() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? Ae(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, Me();
			}));
		},
		scrollToTurn: (e, t = {}) => Ae(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, ye = 0, be = b() + 600, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: Me,
		count: () => s.size,
		userScroll: Se,
		stopFollow() {
			S(), m = !1, g = null, ye = 0;
		},
		onLayout: (e) => void de.push(e),
		started: () => y,
		mountedTurns: () => [...s.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			d = !0;
			for (let e of [
				D,
				ee,
				N,
				P,
				ie,
				me,
				I,
				he
			]) e.disconnect();
			window.removeEventListener("scroll", ve), window.removeEventListener("scrollend", Oe), window.removeEventListener("wheel", we), window.removeEventListener("keydown", Te), window.removeEventListener("touchmove", Ce), window.removeEventListener("pointerdown", Ee), window.removeEventListener("pointerup", De), window.removeEventListener("pointercancel", De), window.removeEventListener("hashchange", Ne), window.removeEventListener("resize", ne), Fn(void 0);
		}
	}, L;
	function Me() {
		On() || !v || L || (L = setTimeout(() => {
			if (L = void 0, d || Y()) return;
			let e = gn() || !J() ? "" : `#turn-${J()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Ne = () => {
		if (performance.now() - wn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== J() && Ae(Zr(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return On() || window.addEventListener("hashchange", Ne), Fn(je), je;
}
// src/web/conversation/viewport.ts
var $r = 8, ei = () => document.querySelector("header")?.getBoundingClientRect().height || 49, ti = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), ni = () => ei() + $r + ti(), ri = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function ii(e, t = 5e3, n = () => !1) {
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
var ai = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function oi(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return ii(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var si = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", ci = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel";
function li(e) {
	return e.closest("details.tool-group") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var ui = 10;
async function di(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(ci) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > ui) {
			if (await ai(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && li(e.parentElement);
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
		i.sort((e, t) => pi(e).compareBoundaryPoints(Range.START_TO_START, pi(t)));
	}
	return i;
}
var fi = /* @__PURE__ */ new WeakMap();
function pi(e) {
	if (e.range) return e.range;
	let t = fi.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), fi.set(e, t)), t;
}
var mi = (e) => (e.block ?? e.range).getBoundingClientRect(), hi = [];
function gi() {
	for (let e of hi) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	hi.length = 0;
}
function _i() {
	si() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), gi();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function vi(e, t) {
	si() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), si()) {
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
		hi.push(i);
	}
}
// src/web/conversation/search/state.ts
var yi = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function bi() {
	let e = Object.fromEntries(yi.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(Br.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [xi, Si] = C(""), [Ci, wi] = C(Br.get("cp-search-all") === "1" ? "all" : "turn"), [Ti, Ei] = C(bi()), [Di, Oi] = C({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [ki, Ai] = C(0);
function ji(e) {
	Br.set("cp-search-all", e === "all" ? "1" : "0"), wi(e);
}
function Mi(e) {
	let t = {
		...Ti(),
		[e]: !Ti()[e]
	};
	Br.set("cp-search-in", JSON.stringify(t)), Ei(t);
}
function Ni() {
	Y() || (hn(!0), Ai((e) => e + 1));
}
function Pi() {
	hn(!1);
}
var Fi = () => mn() ? Pi() : Ni(), Ii, Li, Ri = 0, zi = 0, Bi = 0, Vi = [], Hi = 0, X = null, Ui = /* @__PURE__ */ new Map(), Wi = Promise.resolve(), Gi, Ki, qi = () => xi().toLowerCase(), Ji = () => new Set(yi.filter((e) => Ti()[e])), Yi = () => mn() && !!xi().trim() && Ji().size > 0, Xi = () => Vi.map((e) => e.turn);
function Zi(e = !1, t = !1) {
	if (!Yi()) {
		Oi({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => Ci() === "turn" ? Ui.get(e.turn)?.length ?? 0 : X?.turn === e.turn && Ui.has(e.turn) ? Ui.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Vi) X && e.turn < X.turn && (i += n(e)), r += n(e);
	Oi({
		cur: X ? i + X.i + 1 : 0,
		total: r,
		turns: Vi.length,
		busy: e,
		error: t
	});
}
var Qi = () => X ? Ui.get(X.turn)?.[X.i] : void 0, $i = Promise.resolve();
function ea() {
	let e = ++Bi;
	return $i = ta(e), $i.then(() => e === Bi ? void 0 : $i);
}
async function ta(e) {
	if (!Yi()) return;
	let t = qi(), n = Ji();
	si() || gi();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => Ci() === "all" || Number(e.dataset.n) === Hi);
	for (let a of i) {
		let i = await di(a, t, n, () => e !== Bi);
		if (e !== Bi) return;
		r.set(Number(a.dataset.n), i);
	}
	Ui = r;
	let a = X ? Ui.get(X.turn)?.length : void 0;
	X && a !== void 0 && X.i >= a && (X.i = Math.max(0, a - 1)), vi([...Ui.values()].flat(), Qi()), Ki?.takeRecords(), Zi();
}
var na, ra = () => {
	clearTimeout(na), na = setTimeout(() => void ea(), 150);
};
async function ia(e, t, n) {
	if (!Ti().tools || !Ii) return;
	Ii.ensureLoaded(e);
	let r = await ii(() => {
		let t = Ii.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== zi);
	if (!r || n !== zi) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await br(Li, Ii.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== zi) return;
		let o = e.calls.filter((e, t) => r[t]);
		if (o.length) {
			on(`g:${e.calls[0].id}`, !0);
			for (let e of o) on(`c:${e.id}`, !0);
			a = !0;
		}
	}
	a && await ii(() => {
		let t = ri(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== zi);
}
async function aa(e, t) {
	let n = ri(e);
	return n && n.dataset.mounted === "true" || In(e, { align: "start" }), n = await ii(() => {
		let t = ri(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== zi), !n || t !== zi || (await ia(e, qi(), t), t !== zi) || (await oi(n, () => t !== zi), t !== zi) ? [] : (await ea(), Ui.get(e) ?? []);
}
function oa(e, t) {
	let n = (e) => {
		let t = Qi();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = mi(t), a = ni(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - ei() - 6)), Math.abs(s) < 2 ? !1 : (Bn(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === zi && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function sa(e, t = !1) {
	si() ? vi([...Ui.values()].flat(), Qi()) : await ea(), e === zi && (Zi(), oa(e, t));
}
async function ca(e, t, n, r = Xi().length) {
	let i = await aa(e, n);
	if (n === zi) {
		if (i.length) X = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await sa(n, !0);
		else {
			let i = Xi(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return ca(a, t, n, r - 1);
			X = null, Zi();
		}
	}
}
function la() {
	let e = Xi();
	return e.find((e) => e >= J()) ?? e[0];
}
async function ua(e) {
	if (!Yi()) return;
	if (pa) {
		clearTimeout(fa), pa = !1, Wi = da(!0), await Wi;
		return;
	}
	if (await Wi, pa) return;
	let t = ++zi, n = Xi();
	if (!n.length) return;
	if (!X) {
		let n = la();
		n !== void 0 && await ca(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Ui.get(X.turn) ?? [], i = X.i + e;
	if (i >= 0 && i < r.length) {
		X = {
			turn: X.turn,
			i
		}, await sa(t);
		return;
	}
	let a = n.indexOf(X.turn);
	await ca(a < 0 ? la() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function da(e) {
	let t = ++Ri;
	if (++zi, ++Bi, Gi?.abort(), X = null, Ui = /* @__PURE__ */ new Map(), Vi = [], !Yi()) _i(), Zi();
	else {
		if (Hi = J(), Zi(!0), Ci() === "turn") Vi = [{
			turn: Hi,
			count: 0,
			kinds: {}
		}];
		else {
			Gi = new AbortController();
			let e = yi.filter((e) => Ti()[e]).join(",");
			try {
				let n = await Li.fetch(`search?q=${encodeURIComponent(xi().slice(0, 200))}&in=${e}`, { signal: Gi.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Ri) return;
				Vi = r.hits;
			} catch (e) {
				t === Ri && e.name !== "AbortError" && (_i(), Zi(!1, !0));
				return;
			}
		}
		if (t === Ri) {
			if (await ea(), e) {
				let e = Ci() === "turn" ? Hi : la(), t = ++zi;
				e !== void 0 && Vi.length ? await ca(e, "first", t) : Zi();
			}
			Zi();
		}
	}
}
var fa, pa = !1;
function ma(e, t = 180) {
	clearTimeout(fa), pa = e, fa = setTimeout(() => {
		pa = !1, Wi = da(e);
	}, t);
}
function ha() {
	clearTimeout(fa), Ri++, zi++, Bi++, Gi?.abort(), X = null, Ui = /* @__PURE__ */ new Map(), Vi = [], _i(), Si(""), Zi();
}
function ga(e, t) {
	Ii = e, Li = t, E(j([
		xi,
		Ci,
		Ti
	], () => {
		mn() && ma(!0);
	}, { defer: !0 })), E(j(J, () => {
		mn() && Ci() === "turn" && xi().trim() && ma(!1, 250);
	}, { defer: !0 })), E(j(mn, (e) => {
		if (!e) {
			Ki?.disconnect(), Ki = void 0, ha();
			return;
		}
		let t = document.getElementById("content");
		t && !Ki && (Ki = new MutationObserver(() => {
			Yi() && ra();
		}), Ki.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), N(() => {
		Ki?.disconnect(), clearTimeout(fa), clearTimeout(na);
	});
}
// src/web/conversation/review/state.ts
var _a = (e) => e === "s" || e === "g:head" || e === "g:branch" || /^t:\d+$/.test(e), va = (e) => e.startsWith("t:") ? Number(e.slice(2)) : null, ya = (e) => e === "g:head" ? "head" : e === "g:branch" ? "branch" : null, [ba, xa] = C(null), Sa = "g:head", Ca = null, wa = (e) => !!e.protocol && e.protocol.major === gt.major && e.protocol.minor >= 3;
function Ta(e = {}) {
	let t = {
		scope: e.scope ?? Sa,
		...e.path ? { path: e.path } : {},
		...e.call ? { call: e.call } : {},
		...e.fromFile && e.path ? { fromFile: !0 } : {}
	};
	Sa = t.scope;
	let n = ba();
	if (!n) {
		let e = document.activeElement;
		Ca = e instanceof HTMLElement && e !== document.body ? e : null;
	}
	if (Pi(), !On()) {
		let e = { mdpReview: t };
		n || Y() !== null ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	k(() => {
		Y() !== null && Cn(null), xa(t);
	});
}
function Ea(e) {
	if (!ba()) return Ta(e);
	Sa = e.scope, On() || history.replaceState({ mdpReview: e }, "", location.href), xa(e);
}
function Da() {
	ba() && (!On() && history.state?.mdpReview ? history.back() : ka());
}
function Oa(e) {
	ba() && (On() || history.replaceState({ mdpFile: e }, "", location.href), Ca = null, k(() => {
		xa(null), Cn(e);
	}));
}
function ka() {
	xa(null);
	let e = Ca;
	Ca = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
function Aa() {
	if (On()) return () => {};
	let e = () => {
		let e = history.state?.mdpReview;
		e && _a(e.scope) ? (Sa = e.scope, xa(e)) : ba() && ka();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [ja, Ma] = Wt({}), [Na, Pa] = Wt({}), Fa = /* @__PURE__ */ new Map(), Ia = /* @__PURE__ */ new Map(), [La, Ra] = C(!0), [za, Ba] = C(!0), Va = (e, t) => `${e}|${t}`, Ha = (e) => ja[e] ?? {};
function Ua(e, t) {
	ja[e] ? Ma(e, t) : Ma(e, { ...t });
}
var Wa = (e) => {
	let t = Fa.get(e);
	return t || (t = { scroll: 0 }, Fa.set(e, t)), t;
}, Ga = (e, t) => !!t && Na[e] === t, Ka = (e) => Na[e];
function qa(e, t) {
	Pa(e, t ?? void 0);
}
var Ja = (e) => Ia.get(e), Ya = (e, t) => {
	Ia.set(e, t), Ia.size > 400 && Ia.delete(Ia.keys().next().value);
};
function Xa() {
	xa(null), Ca = null, Sa = "g:head", Ma(Jt({})), Pa(Jt({})), Fa.clear(), Ia.clear(), Ra(!0), Ba(!0);
}
Mn(Xa);
// src/web/conversation/icons.tsx
var Za = /*#__PURE__*/ H("<svg viewBox=\"0 0 24 24\"fill=none>"), Qa = /*#__PURE__*/ H("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), $a = /*#__PURE__*/ H("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), eo = /*#__PURE__*/ H("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), to = /*#__PURE__*/ H("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), no = /*#__PURE__*/ H("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ro = /*#__PURE__*/ H("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), io = /*#__PURE__*/ H("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), ao = /*#__PURE__*/ H("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), oo = /*#__PURE__*/ H("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), so = /*#__PURE__*/ H("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), co = /*#__PURE__*/ H("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), lo = /*#__PURE__*/ H("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), uo = /*#__PURE__*/ H("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), fo = /*#__PURE__*/ H("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), po = /*#__PURE__*/ H("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), mo = /*#__PURE__*/ H("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), ho = /*#__PURE__*/ H("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), go = /*#__PURE__*/ H("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), _o = /*#__PURE__*/ H("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), vo = /*#__PURE__*/ H("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), yo = /*#__PURE__*/ H("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), bo = /*#__PURE__*/ H("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), xo = /*#__PURE__*/ H("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), So = /*#__PURE__*/ H("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Co = /*#__PURE__*/ H("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), wo = /*#__PURE__*/ H("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), To = /*#__PURE__*/ H("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), Eo = /*#__PURE__*/ H("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Do = /*#__PURE__*/ H("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), Oo = /*#__PURE__*/ H("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), ko = /*#__PURE__*/ H("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Ao = /*#__PURE__*/ H("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), jo = /*#__PURE__*/ H("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Mo = /*#__PURE__*/ H("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), No = /*#__PURE__*/ H("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), Po = /*#__PURE__*/ H("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Fo = /*#__PURE__*/ H("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), Io = /*#__PURE__*/ H("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), Lo = /*#__PURE__*/ H("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), Ro = /*#__PURE__*/ H("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), zo = /*#__PURE__*/ H("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), Bo = /*#__PURE__*/ H("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), Vo = /*#__PURE__*/ H("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), Ho = /*#__PURE__*/ H("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), Uo = /*#__PURE__*/ H("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), Wo = (e, t, n = {}) => (() => {
	var r = Za();
	return W(r, "width", e), W(r, "height", e), nt(r, n, !0, !0), q(r, t), r;
})(), Go = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Ko = (e) => Wo(e.size ?? 16, Qa()), qo = (e) => Wo(e.size ?? 14, (() => {
	var e = $a();
	return nt(e, Go, !0, !1), e;
})()), Jo = (e) => Wo(e.size ?? 15, (() => {
	var e = eo();
	return nt(e, Go, !0, !1), e;
})()), Yo = (e) => Wo(e.size ?? 14, [to(), (() => {
	var e = no();
	return nt(e, Go, !0, !1), e;
})()]), Xo = (e) => Wo(e.size ?? 15, [ro(), io()]), Zo = (e) => Wo(e.size ?? 16, ao()), Qo = (e) => Wo(e.size ?? 16, [oo(), so()]), $o = (e) => (() => {
	var t = co();
	return q(t, e), t;
})(), es = () => $o(lo()), ts = () => $o([
	uo(),
	fo(),
	po(),
	mo()
]), ns = () => $o([
	uo(),
	fo(),
	ho(),
	go()
]), rs = () => $o(_o()), is = (e) => Wo(e.size ?? 15, [vo(), yo()]), as = (e, t, n = !1) => (() => {
	var r = bo();
	return W(r, "width", e), W(r, "height", e), W(r, "fill", n ? "currentColor" : "none"), W(r, "stroke", n ? "none" : "currentColor"), q(r, t), r;
})(), os = (e) => as(e.size ?? 12, xo(), !0), ss = (e) => as(e.size ?? 12, So()), cs = (e) => as(e.size ?? 12, Co()), ls = (e) => as(e.size ?? 12, wo()), us = (e) => as(e.size ?? 12, [To(), Eo()]), ds = (e) => as(e.size ?? 12, [Do(), Oo()]), fs = (e) => as(e.size ?? 10, ko()), ps = (e) => as(e.size ?? 11, [Ao(), jo()]), ms = (e) => as(e.size ?? 12, Mo()), hs = (e) => as(e.size ?? 11, No()), gs = (e) => as(e.size ?? 16, Po()), _s = (e) => as(e.size ?? 16, [Fo(), Io()]), vs = (e) => as(e.size ?? 10, Lo()), ys = (e) => as(e.size ?? 18, e.kind === "pdf" ? [
	Ro(),
	zo(),
	Bo()
] : e.kind === "image" ? [
	Vo(),
	Ho(),
	Uo()
] : [Ro(), no()]), bs = /*#__PURE__*/ H("<span>"), xs = /*#__PURE__*/ H("<a target=_blank rel=\"noopener noreferrer\">"), Ss = /*#__PURE__*/ H("<button>"), Cs = /*#__PURE__*/ H("<span class=updated data-testid=conn>"), ws = /*#__PURE__*/ H("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Ts = /*#__PURE__*/ H("<button class=\"btn btn-text review-btn\"title=\"Review changes (c)\"aria-label=\"Review changes\"data-testid=review-btn>±"), Es = /*#__PURE__*/ H("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Ds = /*#__PURE__*/ H("<button class=\"btn btn-text\">");
function Os(e) {
	let t = [V(() => e.icon), (() => {
		var t = bs();
		return q(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = xs();
		return q(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && Qe(n, t.e = r), i !== t.t && W(n, "href", t.t = i), a !== t.a && W(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Ss();
		return G(n, "click", e.onClick, !0), q(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && Qe(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && W(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = bs();
		return q(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && Qe(n, t.e = r), i !== t.t && W(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var ks = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function As(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = C(!1);
	E(() => {
		On() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = Es(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => $t(!Qt()), q(l, L(Ko, {})), q(u, i), q(d, L(z, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => L(Os, {
				cls: "meta-ws",
				get icon() {
					return L(es, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), q(d, L(z, {
			get when() {
				return n()?.branch;
			},
			children: (e) => L(Os, {
				cls: "meta-branch",
				get icon() {
					return L(ts, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return V(() => !!n().repoUrl)() ? ks(n().repoUrl, e()) : void 0;
				}
			})
		}), null), q(d, L(z, {
			get when() {
				return V(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return L(Os, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return L(ns, {});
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
		}), null), q(d, L(Os, {
			cls: "meta-id",
			get icon() {
				return L(rs, {});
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
		}), null), q(c, L(z, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Cs();
				return q(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), G(f, "click", cn, !0), G(m, "click", Fr, !0), q(m, L(qo, {}), h), q(h, Mr, g), _.$$input = (e) => Pr(Number(e.currentTarget.value)), G(v, "click", zn, !0), q(v, L(Jo, {})), q(c, L(z, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = ws(), n = e.firstChild, r = n.firstChild;
				return G(e, "mouseleave", er), G(e, "mouseenter", $n), G(n, "click", pn, !0), q(n, L(Yo, {}), r), q(r, () => t().files.length), T(() => n.classList.toggle("active", !!dn())), e;
			}
		}), y), q(c, L(z, {
			get when() {
				return wa(e.session.state);
			},
			get children() {
				var e = Ts();
				return e.$$click = () => Ta(), e;
			}
		}), y), G(y, "click", Fi, !0), q(y, L(Xo, {})), G(b, "click", Ar, !0), q(b, L(z, {
			get when() {
				return wr() === "dark";
			},
			get fallback() {
				return L(Qo, {});
			},
			get children() {
				return L(Zo, {});
			}
		})), q(c, L(R, {
			get each() {
				return Hn();
			},
			children: (e) => (() => {
				var t = Ds();
				return G(t, "click", e.onClick, !0), q(t, () => e.label), T((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && W(t, "title", n.e = r), i !== n.t && W(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), G(x, "click", zr, !0), q(x, L(is, {})), T((e) => {
			var t = !!Lr(), n = !!Qt(), r = !!en(), i = Mr() > 50, a = !!gn(), s = !!mn(), c = !!Lr(), u = Lr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && W(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), T(() => _.value = Mr()), o;
	})();
}
U(["click", "input"]);
// src/web/render/enhance.ts
var js = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Ms = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", Ns = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function Ps(e, t = document) {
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
function Fs(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = js, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Ms, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = js, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function Is(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function Ls(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = Ns(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function Rs(e) {
	Ps(e, e.ownerDocument), Fs(e, e.ownerDocument), Is(e);
}
// src/web/diagrams/contrast.ts
var zs;
function Bs(e) {
	if (!e || e === "none" || (zs === void 0 && (zs = document.createElement("canvas").getContext("2d")), !zs)) return null;
	zs.fillStyle = "#010203", zs.fillStyle = e;
	let t = zs.fillStyle;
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
function Vs(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(Bs(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && Bs(getComputedStyle(t).fill);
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
var Hs = .2, Us = 8, Ws = 1.25, Gs = /* @__PURE__ */ new Map(), Ks = /* @__PURE__ */ new WeakMap();
function qs(e) {
	Ks.get(e)?.(), Ks.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function Js(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		Ys(e, t, "Mermaid produced no SVG");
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
	}, u = Gs.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? Gs.delete(s) : Gs.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(Us, Math.max(Hs, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = Jn();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / Ws, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(Ws, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", rc) : l("⛶", "Full screen (or double-click)", () => nc(e));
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
	let S = !i && Jn(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, D = !1, ee = (t) => {
		let n = e.getBoundingClientRect();
		return {
			px: t.x - n.left - a.offsetLeft,
			py: t.y - n.top - a.offsetTop
		};
	}, O = () => {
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
			}), e.setPointerCapture(t.pointerId), e.classList.add("mmd-dragging"), C.size === 1) E = 0, D = !1, w = {
				sx: t.clientX,
				sy: t.clientY,
				x: u.x,
				y: u.y,
				t: t.timeStamp,
				k: u.k
			};
			else if (C.size === 2) {
				D = !0;
				let { a: e, b: t } = O(), n = ee({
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
				let { a: e, b: t } = O(), n = Math.min(Us, Math.max(Hs, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = ee({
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
	let k = (t) => {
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
		if (w = null, i && r && t.type === "pointerup" && !D && r.k <= 1.05 && u.k <= 1.05) {
			let e = t.clientX - r.sx, n = t.clientY - r.sy;
			Math.abs(e) > 60 && Math.abs(e) > 1.5 * Math.abs(n) && (u = {
				x: r.x,
				y: r.y,
				k: r.k
			}, d(), ac(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", k, b), e.addEventListener("pointercancel", k, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || nc(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? rc() : nc(e));
	}, b), Ks.set(e, () => y.abort());
}
function Ys(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = js, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Ms, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = js, s.classList.remove("copied");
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
var Xs = null, Zs = null, Qs = "", $s = 0, ec = 0;
function tc(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function nc(e) {
	let t = e.dataset.source ?? "", n = Sc(t);
	if (!n) return;
	let r = !Xs;
	ic(!0), Zs = e, Qs = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, Gs.delete(`full:${t}`), Js(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && rc();
	}), r && (ec = window.scrollY, addEventListener("keydown", oc, !0)), En().append(i), En().classList.add("mmd-locked"), Xs = i, un(!0);
	let o = tc(e), s = o.indexOf(e);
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
				e.stopPropagation(), ac(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var rc = () => ic(!1);
function ic(e) {
	Xs && (Xs.remove(), Xs = null, Zs = null, e || (removeEventListener("keydown", oc, !0), En().classList.remove("mmd-locked"), un(!1), Math.abs(window.scrollY - ec) > 1 && window.scrollTo({
		top: ec,
		behavior: "instant"
	})));
}
async function ac(e) {
	if (!Xs || !Zs) return;
	let t = ++$s, n = tc(Zs.isConnected ? Zs : document.body), r = n.indexOf(Zs);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === Qs)), r += e; n[r]; r += e) {
		let e = await xc(n[r]);
		if (t !== $s || !Xs) return;
		if (e) {
			nc(n[r]);
			return;
		}
	}
}
function oc(e) {
	if (!(!Xs || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") rc();
		else if (e.key === "ArrowLeft") ac(-1);
		else if (e.key === "ArrowRight") ac(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var sc = /* @__PURE__ */ new Map(), cc = /* @__PURE__ */ new WeakMap(), lc = (e, t) => `${e ? "d" : "l"}\n${t}`, uc = () => wr() === "dark", dc, fc = () => dc ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), pc = Promise.resolve(), mc = () => new Promise((e) => requestAnimationFrame(() => e()));
function hc(e) {
	let t = pc.then(e);
	return pc = t.then(mc, mc), t;
}
var gc;
function _c(e, t) {
	gc || (gc = document.createElement("div"), gc.setAttribute("aria-hidden", "true"), gc.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(gc), gc.innerHTML = e;
	let n = gc.querySelector("svg");
	n && Vs(n, t);
	let r = gc.innerHTML;
	return gc.replaceChildren(), gc.remove(), r;
}
var vc = /* @__PURE__ */ new Map();
function yc(e, t) {
	let n = lc(t, e), r = sc.get(n);
	if (r) return Promise.resolve(r);
	let i = vc.get(n);
	return i || (i = hc(async () => {
		let r = sc.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await fc();
			i = { svg: _c(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return sc.set(n, i), i;
	}).finally(() => vc.delete(n)), vc.set(n, i)), i;
}
function bc(e, t, n, r) {
	return t.shown = lc(r, t.source), qs(e), n.error === void 0 ? Js(e, t.source, n.svg) : Ys(e, t.source, n.error), n.error === void 0;
}
function xc(e) {
	let t = cc.get(e);
	if (!t) return Promise.resolve(!1);
	let n = uc(), r = lc(n, t.source), i = sc.get(r);
	if (i) return t.shown !== r && bc(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = yc(t.source, n).then((r) => (t.pending = null, !e.isConnected || uc() !== n ? r.error === void 0 : bc(e, t, r, n)));
	return t.pending = a, a;
}
var Sc = (e) => sc.get(lc(uc(), e))?.svg, Cc;
function wc() {
	return Cc || typeof IntersectionObserver > "u" ? Cc : Cc = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = cc.get(e);
			!n || !e.isConnected ? Cc.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== lc(uc(), n.source) && xc(e));
		}
	}, { rootMargin: "200% 0px" });
}
function Tc(e) {
	let t = e.dataset.source ?? "", n = cc.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, cc.set(e, n);
		let r = sc.get(lc(uc(), t));
		r && bc(e, n, r, uc()), wc()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : sc.get(n.shown);
		t && bc(e, n, t, n.shown.startsWith("d"));
	}
}
x(() => {
	E(j(wr, () => {
		rc(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = cc.get(e);
			t?.near && t.shown !== lc(uc(), t.source) && xc(e);
		});
	}, { defer: !0 }));
});
function Ec() {
	Cc?.disconnect(), Cc = void 0, rc();
}
// src/web/render/md.ts
var Dc, Oc = 1, kc = /* @__PURE__ */ new Map();
function Ac() {
	if (Dc) return Dc;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-bTmSATi3.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = kc.get(e.data.id);
		t && (kc.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.kind === "diff" ? e.data.rows : e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of kc.values()) t.reject(Error(e.message || "markdown worker failed"));
		kc.clear(), Dc = void 0;
	}, Dc = e, e;
}
function jc() {
	Dc?.terminate(), Dc = void 0;
	for (let e of kc.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	kc.clear();
}
function Mc(e, t = { demote: !1 }) {
	let n = Oc++;
	return new Promise((r, i) => {
		kc.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Ac().postMessage(a);
	});
}
function Nc(e, t, n) {
	let r = Oc++;
	return new Promise((i, a) => {
		kc.set(r, {
			resolve: i,
			reject: a
		});
		let o = e.map((e) => ({
			oldStart: e.oldStart,
			oldLines: e.oldLines,
			newStart: e.newStart,
			newLines: e.newLines,
			lines: [...e.lines]
		})), s = {
			kind: "diff",
			id: r,
			hunks: o,
			...t ? { lang: t } : {},
			...n === void 0 ? {} : { maxRows: n }
		};
		Ac().postMessage(s);
	});
}
var Pc = (t) => e.sanitize(t), Fc = "data-key", Ic = /* @__PURE__ */ new Set(["heading"]);
function Lc(t) {
	return e.sanitize(t);
}
function Rc(e) {
	return e.querySelector("pre > code");
}
function zc(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(Fc, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), Rs(r), r;
}
function Bc(e, t, n, r) {
	let i = Rc(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", Lc(t[e]));
}
async function Vc(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(Fc);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await Hc(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= zc(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await Hc(), c = performance.now()), Bc(t, a.more, e, e + 1), e++;
		}
	}
	return Wc(e, o, t), o;
}
function Hc() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function Uc(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function Wc(e, t, n) {
	Ls(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (Ic.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? Uc(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, Tc(t));
		}
	});
}
// src/web/conversation/Md.tsx
var Gc = /*#__PURE__*/ H("<div>"), Kc = 300, qc = /* @__PURE__ */ new Map();
function Jc(e) {
	let t = qc.get(e);
	return t ? (qc.delete(e), qc.set(e, t), Promise.resolve(t)) : Mc(e, { demote: !0 }).then((t) => (qc.set(e, t), qc.size > Kc && qc.delete(qc.keys().next().value), t));
}
function Yc(e) {
	let t, n = 0;
	return E(() => {
		let r = e.text, i = ++n;
		Jc(r).then(async (r) => {
			i === n && (await Vc(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), N(() => {
		n++;
	}), (() => {
		var n = Gc(), r = t;
		return typeof r == "function" ? K(r, n) : t = n, T(() => Qe(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/data/changes.ts
var Xc = encodeURIComponent, Zc = () => ({
	ok: !1,
	kind: "cancelled",
	message: "cancelled"
});
function Qc(e, t = {}) {
	let n = t.parallel ?? 4, r = t.lru ?? 30, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = [], s = 0, c = () => {
		for (; s < n && o.length;) {
			let e = o.shift();
			s++, e.started = !0, e.run();
		}
	};
	function l(t, n, l, u) {
		if (l?.aborted) return Promise.resolve(Zc());
		if (u && i.has(t)) {
			let e = i.get(t);
			return i.delete(t), i.set(t, e), Promise.resolve({
				ok: !0,
				data: e
			});
		}
		let d = a.get(t);
		if (!d) {
			let l = {
				path: t,
				init: n,
				waiters: 0,
				started: !1,
				ctl: new AbortController(),
				promise: void 0
			};
			l.promise = new Promise((o) => {
				l.run = () => {
					e.fetch(t, {
						...n,
						signal: l.ctl.signal
					}).then(async (e) => {
						if (e.status === 404) return {
							ok: !1,
							kind: "unavailable",
							status: 404,
							message: "not found"
						};
						if (!e.ok) return {
							ok: !1,
							kind: "error",
							status: e.status,
							message: `The daemon answered ${e.status}.`
						};
						let n = await e.json();
						return u && (i.set(t, n), i.size > r && i.delete(i.keys().next().value)), {
							ok: !0,
							data: n
						};
					}).catch((e) => e?.name === "AbortError" ? Zc() : {
						ok: !1,
						kind: "error",
						message: "The viewer could not be reached."
					}).then((e) => {
						s--, a.get(t) === l && a.delete(t), o(e), c();
					});
				};
			}), a.set(t, l), o.push(l), d = l;
		}
		let f = d;
		return f.waiters++, l ? new Promise((e) => {
			let t = !1, n = () => {
				if (!t && (t = !0, e(Zc()), !(--f.waiters > 0) && !f.started)) {
					let e = o.indexOf(f);
					e >= 0 && o.splice(e, 1), a.get(f.path) === f && a.delete(f.path);
				}
			};
			l.addEventListener("abort", n, { once: !0 }), f.promise.then((r) => {
				t || (t = !0, l.removeEventListener("abort", n), e(r));
			}), queueMicrotask(c);
		}) : (queueMicrotask(c), f.promise);
	}
	let u = { cache: "no-cache" };
	return {
		turnChanges(e, t, n = {}) {
			let r = [];
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${Xc(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/t/${e}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		fileChanges(e, t = {}) {
			return l(`changes/file?path=${Xc(e)}${t.full ? "&full=1" : ""}${t.ctx ? "&ctx=all" : ""}`, u, t.signal, !1);
		},
		gitSummary(e, t = {}) {
			return l(`git?base=${e}`, u, t.signal, !1);
		},
		gitFile(e, t, n = {}) {
			return l(`git/file?base=${e}&path=${Xc(t)}${n.full ? "&full=1" : ""}${n.ctx ? "&ctx=all" : ""}`, u, n.signal, !1);
		}
	};
}
var $c = /* @__PURE__ */ new WeakMap();
function el(e) {
	let t = $c.get(e);
	return t || (t = Qc(e), $c.set(e, t)), t;
}
// src/web/conversation/review/collapse.ts
var tl = [
	/(^|\/)package-lock\.json$/,
	/(^|\/)npm-shrinkwrap\.json$/,
	/\.lock$/,
	/(^|\/)pnpm-lock\.yaml$/,
	/\.min\.[^/]+$/,
	/\.map$/,
	/(^|\/)dist\//,
	/\.snap$/
];
// src/web/conversation/review/model.ts
function nl(e, t, n = !0) {
	let r = [], i = e.oldStart, a = e.newStart;
	return e.lines.forEach((e, o) => {
		let s = e[0];
		if (s === "\\") {
			let e = r.at(-1);
			e && (e.noNl = !0);
			return;
		}
		let c = s === "-" || s === "+" ? s : " ", l = {
			s: c,
			text: e.slice(1),
			h: t,
			i: o
		};
		n && (c !== "+" && (l.old = i++), c !== "-" && (l.new = a++)), r.push(l);
	}), r;
}
function rl(e) {
	let t = [], n = 0;
	for (; n < e.length;) {
		let r = e[n];
		if (r.s === " ") {
			t.push({
				l: r,
				r
			}), n++;
			continue;
		}
		let i = [], a = [];
		for (; n < e.length && e[n].s === "-";) i.push(e[n++]);
		for (; n < e.length && e[n].s === "+";) a.push(e[n++]);
		for (let e = 0; e < Math.max(i.length, a.length); e++) t.push({
			...i[e] ? { l: i[e] } : {},
			...a[e] ? { r: a[e] } : {}
		});
	}
	return t;
}
var il = (e) => `@@ -${e.oldStart},${e.oldLines} +${e.newStart},${e.newLines} @@`;
function al(e) {
	let t;
	for (let n of e.lines) if (n[0] === "\\") {
		if (t === " " || t === "+") return !0;
	} else t = n[0];
	return !1;
}
function ol(e) {
	let t = e.at(-1);
	return t ? t.newStart + t.newLines - 1 : 0;
}
function sl(e, t) {
	let n = [];
	e.forEach((t, r) => {
		let i = e[r - 1];
		if (!i) {
			let e = Math.max(0, Math.min(t.oldStart, t.newStart) - 1);
			e > 0 && n.push({
				key: `^>${il(t)}`,
				before: 0,
				oldFrom: t.oldStart - e,
				newFrom: t.newStart - e,
				count: e
			});
			return;
		}
		let a = i.oldStart + i.oldLines, o = i.newStart + i.newLines, s = Math.max(0, t.oldStart - a);
		s > 0 && n.push({
			key: `${il(i)}>${il(t)}`,
			before: r,
			oldFrom: a,
			newFrom: o,
			count: s
		});
	});
	let r = e.at(-1);
	if (t && r && !al(r)) {
		let i = r.oldStart + r.oldLines, a = r.newStart + r.newLines, o = t.end === void 0 ? 1e400 : Math.max(0, t.end - a + 1);
		o > 0 && n.push({
			key: `${il(r)}>$`,
			before: e.length,
			oldFrom: i,
			newFrom: a,
			count: o,
			trailing: !0
		});
	}
	return n;
}
function cl(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.newStart;
		for (let r of n.lines) {
			let n = r[0];
			n !== "\\" && n !== "-" && (n === " " && t.set(e, r.slice(1)), e++);
		}
	}
	return t;
}
function ll(e, t, n, r) {
	let i = [];
	for (let a = t; a < t + n; a++) {
		let t = r.get(e.newFrom + a);
		if (t === void 0) return null;
		i.push({
			s: " ",
			text: t,
			old: e.oldFrom + a,
			new: e.newFrom + a,
			h: -1,
			i: -1
		});
	}
	return i;
}
function ul(e, t) {
	let n = new Map(e.map((e) => [e.path, e])), r = [], i = (e, t) => e !== void 0 && t !== void 0 && e !== t;
	for (let e of t) {
		let t = n.get(e.path);
		n.delete(e.path), t ? (i(t.status, e.status) || i(t.add, e.add) || i(t.del, e.del) || i(t.edits, e.edits) || i(t.turns?.join(), e.turns?.join())) && r.push(e.path) : r.push(e.path);
	}
	return [...r, ...n.keys()];
}
function dl(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
function fl(e) {
	return [
		e.status ?? "",
		e.add,
		e.del,
		...(e.hunks ?? []).map((e) => `${il(e)}#${dl(e.lines.join("\n"))}`)
	].join("|");
}
var pl = (e) => e.lines.filter((e) => e[0] === " " || e[0] === "+").map((e) => e.slice(1)).join("\n") + "\n", ml = (e, t = !0) => `${t ? il(e) : "@@ @@"}\n${e.lines.join("\n")}\n`, hl = (e) => tl.some((t) => t.test(e));
function gl(e) {
	return e.status === "deleted" || Math.max(0, e.add) + Math.max(0, e.del) > 400 || hl(e.path);
}
var _l = (e) => e.reduce((e, t) => e + t.lines.filter((e) => e[0] !== "\\").length, 0);
function vl(e) {
	let t = e.lastIndexOf("/");
	return t < 0 ? ["", e] : [e.slice(0, t + 1), e.slice(t + 1)];
}
var yl = {
	added: "A",
	modified: "M",
	deleted: "D",
	renamed: "R",
	untracked: "U"
}, bl = {
	added: "added",
	modified: "modified",
	deleted: "deleted",
	renamed: "renamed",
	untracked: "untracked"
}, xl = {
	js: "javascript",
	mjs: "javascript",
	cjs: "javascript",
	jsx: "javascript",
	ts: "typescript",
	mts: "typescript",
	cts: "typescript",
	tsx: "typescript",
	json: "json",
	jsonc: "json",
	sh: "bash",
	bash: "bash",
	zsh: "bash",
	py: "python",
	go: "go",
	rs: "rust",
	java: "java",
	c: "c",
	h: "c",
	cc: "cpp",
	cpp: "cpp",
	cxx: "cpp",
	hpp: "cpp",
	css: "css",
	scss: "css",
	less: "css",
	html: "xml",
	htm: "xml",
	xml: "xml",
	svg: "xml",
	vue: "xml",
	yml: "yaml",
	yaml: "yaml",
	toml: "toml",
	ini: "toml",
	sql: "sql",
	diff: "diff",
	patch: "diff",
	md: "markdown",
	markdown: "markdown",
	rb: "ruby",
	php: "php",
	swift: "swift",
	kt: "kotlin",
	kts: "kotlin"
}, Sl = {
	dockerfile: "dockerfile",
	makefile: "bash",
	gemfile: "ruby",
	rakefile: "ruby"
};
function Cl(e) {
	let t = (e.split("/").pop() ?? "").toLowerCase();
	if (Sl[t]) return Sl[t];
	if (t.startsWith("dockerfile")) return "dockerfile";
	let n = t.lastIndexOf(".");
	return n > 0 ? xl[t.slice(n + 1)] : void 0;
}
// src/web/conversation/review/DiffBody.tsx
var wl = /*#__PURE__*/ H("<div data-testid=diff-body>"), Tl = () => new Promise((e) => {
	let t = !1, n = () => {
		t || (t = !0, e());
	};
	requestAnimationFrame(n), setTimeout(n, 50);
}), El = (e, t) => globalThis.__diffHook?.(e, t), Dl = 1500, Ol = 200, kl = 8, Al = 2e3, jl = 20, Ml = {
	"+": "added",
	"-": "removed",
	" ": "unchanged"
}, Nl = /* @__PURE__ */ new Map(), Pl = (e, t) => {
	Nl.set(e, t), Nl.size > 60 && Nl.delete(Nl.keys().next().value);
};
function Z(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
function Fl(e, t) {
	let n = Z("td", "dn");
	return e !== void 0 && (n.dataset.n = String(e)), t && (n.dataset.s = t), n;
}
function Il(e, t, n, r) {
	let i = Z("td", t);
	if (!e) return i.classList.add("empty"), i;
	i.dataset.s = e.s;
	let a = e.s === "-" ? e.old : e.new;
	i.appendChild(Z("span", "sr-only", `${Ml[e.s]}${r && a !== void 0 ? `, line ${a}` : ""}: `));
	let o = Z("span", "dt", e.text);
	if (e.h >= 0) {
		let t = `${e.h}:${e.i}`, r = n.get(t);
		r ? r.push(o) : n.set(t, [o]);
	} else e.new !== void 0 && (o.dataset.new = String(e.new));
	return i.appendChild(o), i;
}
function Ll(e) {
	let t = Z("tr", "dnote"), n = Z("td", void 0, "No newline at end of file");
	return n.colSpan = e, t.appendChild(n), t;
}
function Rl(e, t, n, r) {
	let i = [];
	if (t === "unified") {
		for (let t of e) {
			let e = Z("tr", "dl");
			e.dataset.s = t.s, t.old !== void 0 && (e.dataset.old = String(t.old)), t.new !== void 0 && (e.dataset.new = String(t.new)), e.append(Fl(t.old, t.s), Fl(t.new, t.s), Il(t, "dc", n, r)), i.push(e), t.noNl && i.push(Ll(3));
		}
		return i;
	}
	for (let t of rl(e)) {
		let e = Z("tr", "dl");
		t.l?.old !== void 0 && (e.dataset.old = String(t.l.old)), t.r?.new !== void 0 && (e.dataset.new = String(t.r.new)), e.dataset.s = t.l === t.r ? " " : t.l && t.r ? "~" : t.l ? "-" : "+", e.append(Fl(t.l?.old, t.l?.s), Il(t.l, "dc dl-l", n, r), Fl(t.r?.new, t.r?.s), Il(t.r, "dc dl-r", n, r)), i.push(e), (t.l?.noNl || t.r?.noNl && t.r !== t.l) && i.push(Ll(4));
	}
	return i;
}
function zl(e, t) {
	let n = Z("table", `diff-table ${e}`);
	n.appendChild(Z("caption", "sr-only", t));
	let r = Z("colgroup"), i = e === "unified" ? [
		"cn",
		"cn",
		"cc"
	] : [
		"cn",
		"cc",
		"cn",
		"cc"
	];
	for (let e of i) r.appendChild(Z("col", e));
	n.appendChild(r);
	let a = Z("tbody");
	return n.appendChild(a), {
		table: n,
		body: a
	};
}
async function Bl(e, t, n) {
	try {
		await navigator.clipboard.writeText(t);
	} catch {
		return;
	}
	e.textContent = "Copied", e.classList.add("copied"), setTimeout(() => {
		e.textContent = n, e.classList.remove("copied");
	}, 1500);
}
function Vl(e, t, n) {
	let r = Z("div", "diff-hunk-head"), i = Z("button", "diff-hunk-btn", t ? il(e) : "Position in file not known");
	i.type = "button", i.setAttribute("aria-haspopup", "menu"), i.setAttribute("aria-expanded", "false"), i.title = t ? "Copy this hunk" : "This edit was reconstructed from its input: its lines are right, their place in the file is not known", i.dataset.testid = "hunk-btn";
	let a = Z("div", "diff-hunk-menu");
	a.setAttribute("role", "menu"), a.hidden = !0;
	let o = (e, t, n) => {
		let r = Z("button", "diff-menu-item", e);
		r.type = "button", r.setAttribute("role", "menuitem"), r.dataset.testid = n, r.onclick = (n) => {
			n.stopPropagation(), Bl(r, t(), e);
		}, a.appendChild(r);
	};
	o("Copy new lines", () => pl(e), "copy-new"), o("Copy as patch", () => ml(e, t), "copy-patch");
	let s = () => {
		a.hidden = !0, i.setAttribute("aria-expanded", "false"), document.removeEventListener("pointerdown", c, !0);
	}, c = (e) => {
		r.contains(e.target) || s();
	};
	return i.onclick = () => {
		if (!a.hidden) return s();
		a.hidden = !1, i.setAttribute("aria-expanded", "true"), document.addEventListener("pointerdown", c, !0), a.firstElementChild?.focus();
	}, a.onkeydown = (e) => {
		e.key === "Escape" && (e.stopPropagation(), s(), i.focus());
	}, r.append(i, a), r.dataset.h = String(n), r;
}
function Hl(e, t) {
	let n = !0, r = /* @__PURE__ */ new Map();
	e.replaceChildren(), e.dataset.mode = t.mode, t.mode;
	let i = { ...t.gaps ?? {} }, a = null, o = null, s = t.expandable && t.located && !!t.loadFull, c = s && t.status !== "deleted", l = t.located && t.hunks.length ? sl(t.hunks, c ? {} : void 0) : [], u = new Map(l.map((e) => [e.before, e]));
	async function d() {
		if (a) return !0;
		let r = await t.loadFull?.();
		if (!n || !r) return !1;
		a = cl(r);
		let i = l.find((e) => e.trailing);
		if (i) {
			i.count = Math.max(0, ol(r) - i.newFrom + 1);
			let t = [...e.querySelectorAll(".diff-gap-wrap")].find((e) => e.dataset.gap === i.key);
			t && p(t, i);
		}
		let s = Cl(t.path);
		return s && a.size <= 5e3 && Nc(r, s, 6e3).then((t) => {
			n && (o = /* @__PURE__ */ new Map(), r.forEach((e, n) => {
				let r = e.newStart;
				e.lines.forEach((e, i) => {
					if (e[0] === "\\" || e[0] === "-") return;
					let a = t[n]?.[i];
					a && o.set(r, a), r++;
				});
			}), f(e));
		}, () => {}), !0;
	}
	let f = (e) => {
		if (o) for (let t of e.querySelectorAll(".dt[data-new]")) {
			let e = o.get(Number(t.dataset.new));
			e && !t.dataset.hl && (t.innerHTML = Pc(e), t.dataset.hl = "1");
		}
	};
	function p(e, n) {
		let o = i[n.key] ?? {
			top: 0,
			bottom: 0
		}, c = Math.min(o.top, n.count), l = Math.min(o.bottom, n.count - c), u = n.count - c - l;
		e.replaceChildren();
		let m = (n) => {
			if (!n?.length) return;
			let i = zl(t.mode, `${n.length} unchanged lines`);
			for (let e of Rl(n, t.mode, r, !0)) i.body.appendChild(e);
			let a = Z("div", "diff-scroll");
			a.appendChild(i.table), e.appendChild(a);
		};
		if (a && c && m(ll(n, 0, c, a)), u > 0) {
			let r = Z("div", "diff-gap");
			if (r.dataset.testid = "diff-gap", r.appendChild(Z("span", "diff-gap-text", u === 1e400 ? "More lines below" : `⋯ ${u} unchanged line${u === 1 ? "" : "s"}`)), n.trailing && (r.dataset.trailing = "1"), s) {
				let a = (a, o, s, c) => {
					let l = Z("button", "diff-gap-btn", a);
					l.type = "button", l.setAttribute("aria-label", o), l.dataset.testid = c, l.onclick = async () => {
						if (l.disabled = !0, !await d()) {
							l.disabled = !1, r.classList.add("failed");
							return;
						}
						let a = t.scroller?.(), o = (r.isConnected ? r : e.querySelector(".diff-gap") ?? e).getBoundingClientRect().top;
						i[n.key] = s(), p(e, n), f(e);
						let c = (e.querySelector(".diff-gap") ?? e).getBoundingClientRect().top - o;
						a && Math.abs(c) > .5 && (a.scrollTop += c), t.onGaps?.({ ...i }), t.onRendered?.(), (e.querySelector(".diff-gap-btn") ?? null)?.focus({ preventScroll: !0 });
					}, r.appendChild(l);
				}, o = Math.min(jl, u);
				n.before > 0 && a(`↓ ${o}`, `Show ${o} more lines below the hunk above`, () => ({
					top: c + o,
					bottom: l
				}), "gap-down"), n.trailing || a(`↑ ${o}`, `Show ${o} more lines above the hunk below`, () => ({
					top: c,
					bottom: l + o
				}), "gap-up"), a("All", u === 1e400 ? "Show all the lines below" : `Show all ${u} unchanged lines`, () => ({
					top: n.count,
					bottom: 0
				}), "gap-all");
			}
			e.appendChild(r);
		}
		a && l && m(ll(n, n.count - l, l, a));
	}
	let m = s && l.some((e) => (i[e.key]?.top ?? 0) + (i[e.key]?.bottom ?? 0) > 0);
	async function h() {
		if (m && await d(), !n) return;
		let i = 0, a = 0, o = performance.now(), s = !1;
		for (let c = 0; c < t.hunks.length; c++) {
			let l = t.hunks[c], d = u.get(c);
			if (d) {
				let t = Z("div", "diff-gap-wrap");
				t.dataset.gap = d.key, p(t, d), e.appendChild(t);
			}
			let f = Z("div", "diff-hunk");
			f.dataset.h = String(c), f.appendChild(Vl(l, t.located, c));
			let m = nl(l, c, t.located), h = zl(t.mode, `Hunk ${c + 1} of ${t.hunks.length}${t.located ? `, ${il(l)}` : ", position in file not known"}`), g = Z("div", "diff-scroll");
			g.appendChild(h.table), f.appendChild(g), e.appendChild(f);
			for (let e = 0; e < m.length; e += 50) {
				let c = m.slice(e, e + 50);
				i + c.length > t.rows && (c = c.slice(0, Math.max(0, t.rows - i)), s = !0);
				let l = document.createDocumentFragment();
				for (let e of Rl(c, t.mode, r, t.located)) l.appendChild(e);
				if (h.body.appendChild(l), i += c.length, a += c.length, s) break;
				if (a >= Ol || performance.now() - o > kl) {
					if (a = 0, await Tl(), !n) return;
					o = performance.now();
				}
			}
			if (s) break;
		}
		let c = u.get(t.hunks.length);
		if (c && !s) {
			let t = Z("div", "diff-gap-wrap");
			t.dataset.gap = c.key, p(t, c), e.appendChild(t);
		}
		if (s) {
			let n = t.hunks.reduce((e, t) => e + t.lines.length, 0), r = Z("button", "diff-more", `Show ${Math.min(Dl, n - i).toLocaleString("en-US")} more lines`);
			r.type = "button", r.dataset.testid = "diff-more", r.onclick = () => t.onMore?.(), e.appendChild(r);
		}
		t.onRendered?.(), El(e, "built"), g();
	}
	async function g() {
		let i = Cl(t.path), a = t.sig ? `${t.sig}|${i ?? ""}` : void 0, o = a ? Nl.get(a) : void 0;
		if (!o) {
			try {
				o = await Nc(t.hunks, i, Al);
			} catch {
				return;
			}
			a && Pl(a, o);
		}
		if (!n) return;
		let s = [];
		o.forEach((e, t) => e.forEach((e, n) => {
			if (e === null) return;
			let i = r.get(`${t}:${n}`);
			i && s.push([i, e]);
		}));
		let c = performance.now();
		for (let [e, t] of s) {
			let r = Pc(t);
			for (let t of e) t.innerHTML = r, t.dataset.hl = "1";
			if (performance.now() - c > kl) {
				if (await Tl(), !n) return;
				c = performance.now();
			}
		}
		e.dataset.hl = "1", t.onRendered?.(), El(e, "highlighted");
	}
	return h(), () => {
		n = !1;
	};
}
function Ul(e) {
	let t = getSelection();
	if (!t || t.rangeCount === 0 || t.isCollapsed) return null;
	let n = t.getRangeAt(0);
	if (!e.contains(n.commonAncestorContainer) && !n.intersectsNode(e)) return null;
	let r = e.dataset.sel, i = [];
	for (let t of e.querySelectorAll(".dt")) {
		if (!n.intersectsNode(t) || r && e.dataset.mode === "split" && !t.closest(r === "l" ? ".dl-l" : ".dl-r")) continue;
		let a = document.createRange();
		a.selectNodeContents(t), n.compareBoundaryPoints(Range.START_TO_START, a) > 0 && a.setStart(n.startContainer, n.startOffset), n.compareBoundaryPoints(Range.END_TO_END, a) < 0 && a.setEnd(n.endContainer, n.endOffset), i.push(a.toString());
	}
	return i.length ? i.join("\n") : null;
}
function Wl(e) {
	let t, n = () => {};
	E(() => {
		let r = e.input;
		n(), n = Hl(t, r);
	}), N(() => n());
	let r = (e) => {
		let n = Ul(t);
		n !== null && e.clipboardData && (e.clipboardData.setData("text/plain", n), e.preventDefault());
	}, i = (e) => {
		let n = e.target.closest?.(".dl-l, .dl-r");
		n ? t.dataset.sel = n.classList.contains("dl-l") ? "l" : "r" : delete t.dataset.sel;
	};
	return (() => {
		var n = wl();
		n.$$mousedown = i, n.addEventListener("copy", r);
		var a = t;
		return typeof a == "function" ? K(a, n) : t = n, T(() => Qe(n, `diff-body ${e.class ?? ""}`)), n;
	})();
}
U(["mousedown"]);
// src/web/conversation/review/scopes.ts
var Gl = (e) => !e.ok && e.kind === "unavailable", Kl = (e) => e.ok ? "" : e.kind === "unavailable" ? "The review is not available through this app version." : e.message, ql = {
	unknown: "the file’s content before or after was not recorded",
	"too-large": "the file is larger than the 1 MB the daemon keeps",
	"too-different": "the change is too large to compute"
}, Jl = (e) => ql[e ?? "unknown"], Yl = (e, t, n = {}) => ({
	key: e,
	status: t.status,
	add: t.add,
	del: t.del,
	hunks: t.hunks,
	located: !0,
	...t.truncated ? { truncated: t.truncated } : {},
	...t.omitted ? { omitted: !0 } : {},
	...t.expandable ? { expandable: !0 } : {},
	...t.binary ? { binary: !0 } : {},
	...n
}), Xl = (e, t, n) => ({
	key: `e:${e.call}`,
	label: e.tool,
	status: t,
	add: e.add,
	del: e.del,
	hunks: e.hunks ?? [],
	located: e.located,
	...e.truncated ? { truncated: e.truncated } : {},
	...e.omitted ? { omitted: !0 } : {},
	...e.expandable ? { expandable: !0 } : {},
	edit: e,
	call: e.call,
	...n === void 0 ? {} : { n }
}), Zl = (e) => [
	fl({
		status: e.status,
		add: e.add,
		del: e.del,
		hunks: e.net?.hunks ?? null
	}),
	e.netWhy ?? "",
	e.outside ? "o" : "",
	...e.edits.map((e) => `${e.key}:${e.omitted ? "x" : ""}${fl(e)}`)
].join("§");
function Ql(e, t) {
	let n = {
		path: e.path,
		status: e.status,
		add: e.add,
		del: e.del,
		net: e.net ? Yl("net", e.net) : null,
		...e.netWhy ? { netWhy: e.netWhy } : {},
		...e.outside ? { outside: !0 } : {},
		edits: e.edits.map((n) => Xl(n, e.status, t))
	};
	return {
		...n,
		beyondCap: !!e.net?.truncated,
		sig: Zl(n)
	};
}
function $l(e) {
	let t = e.turns[0], n = e.session?.status ?? t?.status ?? "modified", r = [];
	for (let t of e.turns) if (t.net) r.push(Yl(`t:${t.n}`, t.net, {
		label: `Turn ${t.n}`,
		n: t.n,
		...t.edits[0] ? { call: t.edits[0].call } : {}
	}));
	else for (let e of t.edits) r.push({
		...Xl(e, t.status, t.n),
		label: `Turn ${t.n} · ${e.tool}`
	});
	let i = e.session?.add ?? e.turns.reduce((e, t) => e + t.add, 0), a = e.session?.del ?? e.turns.reduce((e, t) => e + t.del, 0), o = {
		path: e.path,
		status: n,
		add: i,
		del: a,
		net: e.session ? Yl("net", e.session) : null,
		...e.sessionWhy ? { netWhy: e.sessionWhy } : {},
		...e.outside ? { outside: !0 } : {},
		edits: r,
		byTurn: e.turns.map((e) => ({
			n: e.n,
			add: e.add,
			del: e.del
		}))
	};
	return {
		...o,
		beyondCap: !!e.session?.truncated,
		sig: Zl(o)
	};
}
function eu(e, t) {
	let n = {
		path: e.path,
		...e.oldPath ? { oldPath: e.oldPath } : {},
		status: e.status,
		add: e.add,
		del: e.del,
		...e.binary ? { binary: !0 } : {},
		net: Yl("git", e),
		edits: []
	};
	return t && t.add === -1 && (n.add = -1), {
		...n,
		beyondCap: !!e.truncated,
		sig: Zl(n)
	};
}
function tu(e, t) {
	let { session: n, client: r } = t, i = va(e), a = ya(e), [o, s] = C(Ja(`list|${e}`) ?? {
		state: "loading",
		files: []
	}), [c, l] = Wt(Ja(`files|${e}`) ?? {}), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), p = 0, m = !1, h = () => {
		Ya(`list|${e}`, o()), Ya(`files|${e}`, { ...c });
	};
	function g(n, r) {
		let i = c[n];
		if (i?.state === "ready" && i.data.sig === r.sig) return;
		let a = Va(e, n), o = Ka(a);
		o && o !== r.sig && qa(a, null);
		for (let e of [...f.keys()]) e.startsWith(`${n}|`) && f.delete(e);
		i?.state === "ready" && t.onChange?.(n), l(n, Jt({
			state: "ready",
			data: r
		})), h();
	}
	let _ = (t, n) => {
		(n.ok || n.kind !== "cancelled") && (e === "s" && Gl(n) && !Object.values(c).some((e) => e?.state === "ready") && s((e) => ({
			...e,
			state: "unavailable",
			message: Kl(n),
			notServed: !0
		})), c[t]?.state !== "ready" && l(t, {
			state: "error",
			message: Kl(n) || "Could not load this file.",
			unavailable: Gl(n)
		}));
	}, v = (e) => {
		let t = n.state.index?.turns[e - 1];
		return t?.sealed ? t.rev : void 0;
	}, y = (e) => {
		let t = n.state.turns[e];
		return t?.state === "data" && t.turn.items.some((e) => e.kind === "tools" && e.calls.some((e) => e.name === "Task" || e.name === "Agent"));
	};
	async function b() {
		let e = ++p, t = i;
		n.ensureLoaded(t);
		let a = v(t), o = await r.turnChanges(t, a);
		if (m || e !== p) return;
		if (!o.ok) {
			if (o.kind === "cancelled") return;
			s((e) => ({
				...e,
				state: Gl(o) ? "unavailable" : "error",
				message: Kl(o),
				notServed: Gl(o)
			}));
			return;
		}
		let u = await Promise.all(o.data.files.filter((e) => d.has(e.path)).map((e) => r.turnChanges(t, a, {
			path: e.path,
			full: !0
		})));
		if (m || e !== p) return;
		let f = /* @__PURE__ */ new Map();
		for (let e of u) e.ok && e.data.files[0] && f.set(e.data.files[0].path, e.data.files[0]);
		k(() => {
			for (let e of o.data.files) g(e.path, Ql(f.get(e.path) ?? e, t));
			for (let e of Object.keys(c)) o.data.files.some((t) => t.path === e) || l(e, void 0);
			s({
				state: "ready",
				subagent: y(t),
				files: o.data.files.map((e) => ({
					path: e.path,
					status: e.status,
					add: e.add,
					del: e.del
				}))
			});
		}), h();
	}
	function x() {
		let e = n.state.index?.files ?? [], t = A(o).notServed && !Object.values(c).some((e) => e?.state === "ready");
		s({
			state: t ? "unavailable" : "ready",
			...t ? {
				notServed: !0,
				message: A(o).message
			} : {},
			files: e.map((e) => {
				let t = c[e.path];
				return t?.state === "ready" ? {
					path: e.path,
					status: t.data.status,
					add: t.data.add,
					del: t.data.del,
					edits: e.edits,
					turns: [...e.turns]
				} : {
					path: e.path,
					edits: e.edits,
					turns: [...e.turns]
				};
			})
		});
	}
	async function S(e, t) {
		let n = await r.fileChanges(e, {
			signal: t,
			...d.has(e) ? { full: !0 } : {}
		});
		if (!m) {
			if (!n.ok) return _(e, n);
			g(e, $l(n.data)), x();
		}
	}
	let w = "";
	async function T() {
		let e = ++p, t = await r.gitSummary(a);
		if (m || e !== p) return;
		if (!t.ok) {
			if (t.kind === "cancelled") return;
			s((e) => ({
				...e,
				state: e.files.length && !Gl(t) ? "ready" : Gl(t) ? "unavailable" : "error",
				message: Kl(t),
				notServed: Gl(t)
			}));
			return;
		}
		if ("unavailable" in t.data) {
			s({
				state: "unavailable",
				files: [],
				message: t.data.message || t.data.unavailable,
				fetchedAt: Date.now()
			});
			return;
		}
		let n = t.data, i = new Map(o().files.map((e) => [e.path, e]));
		w = n.base.sha;
		let d = [];
		for (let e of n.files) {
			let t = i.get(e.path);
			t && t.add === e.add && t.del === e.del && t.status === e.status && t.oldPath === e.oldPath || d.push(e.path);
		}
		k(() => {
			s({
				state: "ready",
				files: n.files.map((e) => ({ ...e })),
				base: {
					sha: n.base.sha,
					label: n.base.label
				},
				root: n.root,
				total: n.total,
				...n.truncated ? { truncated: !0 } : {},
				fetchedAt: Date.now()
			});
			for (let e of Object.keys(c)) n.files.some((t) => t.path === e) || l(e, void 0);
		}), h();
		for (let e of /* @__PURE__ */ new Set([...d.filter((e) => c[e]), ...u.keys()])) E(e);
	}
	async function E(e, t) {
		let n = await r.gitFile(a, e, {
			signal: t,
			...d.has(e) ? { full: !0 } : {}
		});
		if (!m) {
			if (!n.ok) return _(e, n);
			w && n.data.base?.sha && n.data.base.sha !== w && (w = n.data.base.sha, T()), g(e, eu(n.data, o().files.find((t) => t.path === e)));
		}
	}
	let D = (t, n) => e === "s" ? S(t, n) : a ? E(t, n) : b();
	return {
		key: e,
		list: o,
		file: (e) => c[e],
		want(e) {
			if (i !== null || u.has(e)) return;
			let t = new AbortController();
			u.set(e, t), c[e]?.state !== "ready" && (c[e] || l(e, { state: "loading" }), D(e, t.signal));
		},
		unwant(e) {
			let t = u.get(e);
			t && (u.delete(e), t.abort(), c[e]?.state === "loading" && l(e, void 0));
		},
		async showFull(e) {
			if (d.add(e), i !== null) {
				let t = await r.turnChanges(i, v(i), {
					path: e,
					full: !0
				});
				t.ok && t.data.files[0] && g(e, Ql(t.data.files[0], i));
			} else await D(e);
		},
		async loadOmitted(e) {
			if (i === null) return void await D(e);
			let t = await r.turnChanges(i, v(i), { path: e });
			t.ok && t.data.files[0] && g(e, Ql(t.data.files[0], i));
		},
		fullContext(t, n) {
			let o = `${t}|${n}`, s = f.get(o);
			return s || (s = (async () => {
				if (a) {
					let e = await r.gitFile(a, t, { ctx: "all" });
					return e.ok && !e.data.truncated ? e.data.hunks : null;
				}
				let o = (e, t) => {
					if (!e) return null;
					if (t === "net") return e.net && !e.net.truncated ? e.net.hunks : null;
					let n = e.edits.find((e) => `e:${e.call}` === t);
					return n?.hunks && !n.truncated ? n.hunks : null;
				};
				if (e === "s") {
					if (n === "net") {
						let e = await r.fileChanges(t, { ctx: "all" });
						return e.ok && e.data.session && !e.data.session.truncated ? e.data.session.hunks : null;
					}
					let e = c[t], i = e?.state === "ready" ? e.data.edits.find((e) => e.key === n) : void 0;
					if (!i?.n) return null;
					let a = await r.turnChanges(i.n, v(i.n), {
						path: t,
						ctx: "all"
					});
					return a.ok ? o(a.data.files[0], n.startsWith("t:") ? "net" : n) : null;
				}
				let s = await r.turnChanges(i, v(i), {
					path: t,
					ctx: "all"
				});
				return s.ok ? o(s.data.files[0], n) : null;
			})(), f.set(o, s), s.then((e) => {
				e === null && f.delete(o);
			}), s);
		},
		async refresh() {
			if (i !== null) return b();
			if (a) return T();
			x(), await Promise.all([...u.keys()].map((e) => S(e)));
		},
		refreshFiles(t) {
			e === "s" && x();
			for (let e of t) (u.has(e) || c[e]) && D(e);
		},
		dispose() {
			m = !0;
			for (let e of u.values()) e.abort();
			u.clear();
		}
	};
}
// src/web/conversation/review/FileDiff.tsx
var nu = /*#__PURE__*/ H("<span class=rv-marker tabindex=0><span class=sr-only>: "), ru = /*#__PURE__*/ H("<span data-testid=rv-status>"), iu = /*#__PURE__*/ H("<span class=add>+"), au = /*#__PURE__*/ H("<span class=del>−"), ou = /*#__PURE__*/ H("<div class=rv-seg role=group aria-label=\"Net change or individual edits\"><button type=button class=rv-seg-btn data-testid=rv-view-net>Net</button><button type=button class=rv-seg-btn data-testid=rv-view-edits>"), su = /*#__PURE__*/ H("<div class=rv-fbody>"), cu = /*#__PURE__*/ H("<section class=rv-file data-testid=rv-file><div class=rv-sentinel></div><div class=rv-fhead data-testid=rv-fhead><button type=button class=\"rv-icon rv-collapse\"data-testid=rv-collapse></button><span class=rv-fpath><span data-testid=rv-fpath></span></span><span class=rv-counts data-testid=rv-counts></span><span class=rv-markers></span><span class=rv-spacer></span><button type=button class=rv-btn data-testid=rv-copy-path></button><label class=rv-viewed title=\"Mark viewed (v)\"><input type=checkbox data-testid=rv-viewed><span aria-hidden=true>Viewed"), lu = /*#__PURE__*/ H("<span class=rv-old>"), uu = /*#__PURE__*/ H("<span class=rv-dim> edit"), du = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-loading>Loading…"), fu = /*#__PURE__*/ H("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), pu = /*#__PURE__*/ H("<div class=rv-byturn role=group aria-label=\"By turn\"data-testid=rv-byturn><span class=rv-dim>By turn"), mu = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-binary>Binary file"), hu = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-too-large>New file, too large to show."), gu = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-renamed>Renamed without changes: <!> → "), _u = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-net-why>Net change not available: <!>. The edits show in order."), vu = /*#__PURE__*/ H("<button type=button class=rv-chip data-testid=rv-byturn-btn>Turn <!> <span class=add>+</span> <span class=del>−"), yu = /*#__PURE__*/ H("<button type=button class=rv-btn data-testid=rv-show-in-conv>Show in conversation"), bu = /*#__PURE__*/ H("<div class=rv-edit data-testid=rv-edit><div class=rv-ehead><span class=rv-elabel></span><span class=rv-counts><span class=add>+</span> <span class=del>−</span></span><span class=rv-spacer>"), xu = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-omitted>This <!> was left out of the answer to keep it small (+<!> −<!>). <button type=button class=rv-btn data-testid=rv-load-omitted>"), Su = /*#__PURE__*/ H("<div class=\"rv-note rv-dim\"data-testid=rv-unlocated>Position in file not known: the lines show without line numbers."), Cu = /*#__PURE__*/ H("<button type=button class=rv-btn data-testid=rv-show-full>"), wu = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-truncated>Showing <!> of <!> lines. "), Tu = /*#__PURE__*/ H("<span data-testid=rv-beyond-cap>The rest is too large to show."), Eu = (e) => e.toLocaleString("en-US");
function Du(e) {
	return (() => {
		var t = nu(), n = t.firstChild;
		return n.firstChild, q(t, () => e.text, n), q(n, () => e.why, null), T((n) => {
			var r = e.why, i = e.testid ?? "rv-marker";
			return r !== n.e && W(t, "title", n.e = r), i !== n.t && W(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function Ou(e) {
	if (!e) return [];
	let t = [];
	return e.located || t.push({
		text: "position in file not known",
		why: "Reconstructed from the call’s input: the lines are right, their place in the file is not known."
	}), e.note === "previous-unknown" && t.push({
		text: "previous content unknown",
		why: "This Write replaced a file whose earlier content was not recorded: its whole content shows as added."
	}), e.userModified && t.push({
		text: "modified by the person",
		why: "The person changed Claude’s proposed edit before accepting it; this is what was written."
	}), e.replaceAll && t.push({
		text: "replace all",
		why: "The edit replaced every occurrence of a string."
	}), e.cell && t.push({
		text: `cell ${e.cell.id ?? ""} ${e.cell.mode}`.replace(/\s+/g, " "),
		why: "A notebook cell edit: line numbers count from the cell’s first line."
	}), t;
}
function ku(e) {
	let t = [];
	e?.outside && t.push({
		text: "also changed outside Claude’s edits",
		why: "The file changed between Claude’s edits (a command, a formatter or the person); the net change includes that."
	});
	let n = /* @__PURE__ */ new Set();
	for (let r of e?.edits ?? []) for (let e of Ou(r.edit)) n.has(e.text) || (n.add(e.text), t.push(e));
	return t;
}
function Au(e, t, n) {
	return !e || !e.edits.length || t.startsWith("g:") ? "net" : e.net ? n ?? "net" : "edits";
}
var ju = (e, t) => !!e && !!e.net && e.edits.length > 0 && !t.startsWith("g:") && (e.edits.length > 1 || t === "s"), Mu = [
	"added",
	"modified",
	"deleted",
	"renamed",
	"untracked"
];
function Nu(e) {
	let t = () => e.status && Mu.includes(e.status) ? e.status : void 0;
	return (() => {
		var e = ru();
		return q(e, (() => {
			var e = V(() => !!t());
			return () => e() ? yl[t()] : "•";
		})()), T((n) => {
			var r = `rv-status st-${t() ?? "unknown"}`, i = t() ? bl[t()] : "changed", a = t() ? bl[t()] : "changed";
			return r !== n.e && Qe(e, n.e = r), i !== n.t && W(e, "title", n.t = i), a !== n.a && W(e, "aria-label", n.a = a), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
function Pu(e) {
	let t, n = () => Va(e.scopeKey, e.file.path), r = () => Ha(n()), i = () => e.scope.file(e.file.path), a = () => {
		let e = i();
		return e?.state === "ready" ? e.data : void 0;
	}, o = () => a()?.sig, s = () => Ga(n(), o()), c = () => r().collapsed ?? (s() || gl({
		path: e.file.path,
		status: a()?.status ?? e.file.status,
		add: a()?.add ?? e.file.add ?? 0,
		del: a()?.del ?? e.file.del ?? 0
	})), [l, u] = C(!1), [d, f] = C(null), [p, m] = C(!1);
	M(() => {
		let n = e.scroller() ?? null, r = new IntersectionObserver((t) => {
			t.some((e) => e.isIntersecting) && (u(!0), e.scope.want(e.file.path));
		}, {
			root: n,
			rootMargin: "100% 0px"
		}), i = new IntersectionObserver((n) => {
			for (let r of n) !r.isIntersecting && l() && (f(t.getBoundingClientRect().height), u(!1), e.scope.unwant(e.file.path));
		}, {
			root: n,
			rootMargin: "300% 0px"
		});
		r.observe(t), i.observe(t), N(() => {
			r.disconnect(), i.disconnect(), e.scope.unwant(e.file.path);
		});
	}), E(() => {
		l() && queueMicrotask(() => f(null));
	});
	let h = () => Ua(n(), { collapsed: !c() }), g = (e) => {
		e && o() ? (qa(n(), o()), Ua(n(), { collapsed: !0 })) : (qa(n(), null), Ua(n(), { collapsed: !1 }));
	}, _ = async () => {
		try {
			await navigator.clipboard.writeText(e.shown);
		} catch {
			return;
		}
		m(!0), setTimeout(() => m(!1), 1500);
	}, v = () => Au(a(), e.scopeKey, r().view), y = () => ju(a(), e.scopeKey), b = D(() => ku(a())), x = () => a()?.add ?? e.file.add, S = () => a()?.del ?? e.file.del, w = () => a()?.status ?? e.file.status, ee = () => `${e.shown}, ${w() ? bl[w()] : "changed"}${x() !== void 0 && x() >= 0 ? `, ${x()} added, ${S() ?? 0} removed` : ""}`, O = () => {
		let t = a();
		if (!t) {
			let t = Math.max(0, e.file.add ?? 0) + Math.max(0, e.file.del ?? 0);
			return t ? 24 + Math.min(t + 6, Dl) * 20 : 64;
		}
		let n = _l(v() === "net" ? t.net?.hunks ?? [] : t.edits.flatMap((e) => e.hunks));
		return 40 + Math.min(n, r().rows ?? 1500) * 20;
	};
	return (() => {
		var r = cu(), u = r.firstChild, f = u.nextSibling, m = f.firstChild, C = m.nextSibling, E = C.firstChild, D = C.nextSibling, k = D.nextSibling, A = k.nextSibling.nextSibling, j = A.nextSibling.firstChild, M = t;
		return typeof M == "function" ? K(M, r) : t = r, m.$$click = h, q(m, () => c() ? "▸" : "▾"), q(f, L(Nu, { get status() {
			return w();
		} }), C), q(C, L(z, {
			get when() {
				return a()?.oldPath ?? e.file.oldPath;
			},
			children: (e) => [(() => {
				var t = lu();
				return q(t, e), t;
			})(), " → "]
		}), E), q(E, () => e.shown), q(D, L(z, {
			get when() {
				return V(() => x() !== void 0)() && x() >= 0;
			},
			get fallback() {
				return L(z, {
					get when() {
						return e.file.edits;
					},
					children: (e) => (() => {
						var t = uu();
						return q(t, e, t.firstChild), q(t, () => e() === 1 ? "" : "s", null), t;
					})()
				});
			},
			get children() {
				return [
					(() => {
						var e = iu();
						return e.firstChild, q(e, () => Eu(x()), null), e;
					})(),
					" ",
					(() => {
						var e = au();
						return e.firstChild, q(e, () => Eu(S() ?? 0), null), e;
					})()
				];
			}
		})), q(k, L(R, {
			get each() {
				return b();
			},
			children: (e) => L(Du, {
				get text() {
					return e.text;
				},
				get why() {
					return e.why;
				}
			})
		})), A.$$click = _, q(A, () => p() ? "Copied" : "Copy path"), j.addEventListener("change", (e) => g(e.currentTarget.checked)), q(f, L(z, {
			get when() {
				return y();
			},
			get children() {
				var t = ou(), r = t.firstChild, i = r.nextSibling;
				return r.$$click = () => Ua(n(), { view: "net" }), i.$$click = () => Ua(n(), { view: "edits" }), q(i, (() => {
					var t = V(() => e.scopeKey === "s");
					return () => t() ? `${a().byTurn?.length ?? 0} turns` : `${a().edits.length} edits`;
				})()), T((e) => {
					var t = v() === "net", n = v() === "edits";
					return t !== e.e && W(r, "aria-pressed", e.e = t), n !== e.t && W(i, "aria-pressed", e.t = n), e;
				}, {
					e: void 0,
					t: void 0
				}), t;
			}
		}), null), q(r, L(z, {
			get when() {
				return !c();
			},
			get children() {
				var t = su();
				return q(t, L(z, {
					get when() {
						return l();
					},
					get children() {
						return L(ze, {
							get fallback() {
								return (() => {
									var e = du();
									return T((t) => tt(e, "height", `${O()}px`)), e;
								})();
							},
							get children() {
								return [L(B, {
									get when() {
										return V(() => i()?.state === "error")() && i();
									},
									children: (t) => (() => {
										var n = fu(), r = n.firstChild, i = r.nextSibling;
										return q(n, () => t().message, r), i.$$click = () => e.scope.refreshFiles([e.file.path]), n;
									})()
								}), L(B, {
									get when() {
										return a();
									},
									children: (t) => L(Fu, Ie(e, {
										get data() {
											return t();
										},
										get view() {
											return v();
										}
									}))
								})];
							}
						});
					}
				})), T((e) => et(t, l() ? void 0 : { height: `${O()}px` }, e)), t;
			}
		}), null), T((t) => {
			var n = !!c(), i = !!s(), a = e.file.path, l = ee(), f = d() === null ? void 0 : { "min-height": `${d()}px` }, p = e.file.path, h = !c(), g = `${c() ? "Expand" : "Collapse"} ${e.shown}`, _ = c() ? "Expand (x)" : "Collapse (x)", v = e.absolute, y = `Copy the path ${e.shown}`, b = e.absolute, x = !o(), S = `Viewed ${e.shown}`;
			return n !== t.e && r.classList.toggle("collapsed", t.e = n), i !== t.t && r.classList.toggle("viewed", t.t = i), a !== t.a && W(r, "data-path", t.a = a), l !== t.o && W(r, "aria-label", t.o = l), t.i = et(r, f, t.i), p !== t.n && W(u, "data-path", t.n = p), h !== t.s && W(m, "aria-expanded", t.s = h), g !== t.h && W(m, "aria-label", t.h = g), _ !== t.r && W(m, "title", t.r = _), v !== t.d && W(C, "title", t.d = v), y !== t.l && W(A, "aria-label", t.l = y), b !== t.u && W(A, "title", t.u = b), x !== t.c && (j.disabled = t.c = x), S !== t.w && W(j, "aria-label", t.w = S), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0,
			r: void 0,
			d: void 0,
			l: void 0,
			u: void 0,
			c: void 0,
			w: void 0
		}), T(() => j.checked = s()), r;
	})();
}
function Fu(e) {
	let t = () => e.data;
	return [L(z, {
		get when() {
			return V(() => e.scopeKey === "s")() && t().byTurn?.length;
		},
		get children() {
			var n = pu();
			return n.firstChild, q(n, L(R, {
				get each() {
					return t().byTurn;
				},
				children: (t) => (() => {
					var n = vu(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling;
					i.firstChild;
					var a = i.nextSibling.nextSibling;
					return a.firstChild, n.$$click = () => e.onOpenTurn(t.n, e.file.path), q(n, () => t.n, r), q(i, () => t.add, null), q(a, () => t.del, null), n;
				})()
			}), null), n;
		}
	}), L(ze, { get children() {
		return [
			L(B, {
				get when() {
					return t().binary;
				},
				get children() {
					return mu();
				}
			}),
			L(B, {
				get when() {
					return t().add === -1;
				},
				get children() {
					return hu();
				}
			}),
			L(B, {
				get when() {
					return V(() => !(t().status !== "renamed" || t().net?.hunks.length))() && !t().edits.length;
				},
				get children() {
					var e = gu(), n = e.firstChild.nextSibling;
					return n.nextSibling, q(e, () => t().oldPath, n), q(e, () => t().path, null), e;
				}
			}),
			L(B, {
				get when() {
					return V(() => e.view === "net")() && t().net;
				},
				children: (t) => L(Iu, Ie(e, { get part() {
					return t();
				} }))
			}),
			L(B, {
				when: !0,
				get children() {
					return [L(z, {
						get when() {
							return V(() => !t().net)() && !e.scopeKey.startsWith("g:");
						},
						get children() {
							var e = _u(), n = e.firstChild.nextSibling;
							return n.nextSibling, q(e, () => Jl(t().netWhy), n), e;
						}
					}), L(R, {
						get each() {
							return t().edits;
						},
						children: (t) => (() => {
							var n = bu(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild;
							o.firstChild;
							var s = o.nextSibling.nextSibling;
							s.firstChild;
							var c = a.nextSibling;
							return q(i, () => t.label), q(o, () => t.add, null), q(s, () => t.del, null), q(r, L(R, {
								get each() {
									return Ou(t.edit);
								},
								children: (e) => L(Du, {
									get text() {
										return e.text;
									},
									get why() {
										return e.why;
									}
								})
							}), c), q(r, L(z, {
								get when() {
									return V(() => !!t.call)() && t.n !== void 0;
								},
								get children() {
									var n = yu();
									return n.$$click = () => e.onShowInConversation(t.n, t.call), n;
								}
							}), null), q(n, L(Iu, Ie(e, { part: t })), null), T(() => W(n, "data-call", t.edit?.call)), n;
						})()
					})];
				}
			})
		];
	} })];
}
function Iu(e) {
	let t = () => Va(e.scopeKey, e.file.path), n = () => Ha(t()), [r, i] = C(!1), a = () => e.part.key, o = D(() => ({
		hunks: e.part.hunks,
		located: e.part.located,
		path: e.file.path,
		mode: e.mode,
		expandable: !!e.part.expandable,
		status: e.part.status,
		loadFull: () => e.scope.fullContext(e.file.path, e.part.key),
		gaps: A(() => (n().gaps ?? {})[a()]),
		onGaps: (e) => Ua(t(), { gaps: {
			...A(() => n().gaps) ?? {},
			[a()]: e
		} }),
		rows: n().rows ?? 1500,
		onMore: () => Ua(t(), { rows: (n().rows ?? 1500) + Dl }),
		sig: `${e.data.sig}#${e.part.key}`,
		scroller: e.scroller,
		onRendered: e.onRendered
	}), void 0, { equals: (e, t) => e.hunks === t.hunks && e.located === t.located && e.path === t.path && e.mode === t.mode && e.expandable === t.expandable && e.status === t.status && e.rows === t.rows && e.sig === t.sig }), s = () => e.part.hunks.reduce((e, t) => e + t.lines.length, 0);
	return L(ze, { get children() {
		return [L(B, {
			get when() {
				return e.part.omitted;
			},
			get children() {
				var t = xu(), n = t.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling, s = o.nextSibling.nextSibling;
				return q(t, () => e.part.edit ? "edit" : "diff", n), q(t, () => e.part.add, a), q(t, () => e.part.del, o), s.$$click = () => {
					i(!0), e.scope.loadOmitted(e.file.path).finally(() => i(!1));
				}, q(s, () => r() ? "Loading…" : "Load"), T(() => s.disabled = r()), t;
			}
		}), L(B, {
			when: !0,
			get children() {
				return [
					L(z, {
						get when() {
							return V(() => !e.part.located)() && e.part.hunks.length;
						},
						get children() {
							return Su();
						}
					}),
					L(Wl, { get input() {
						return o();
					} }),
					L(z, {
						get when() {
							return e.part.truncated;
						},
						children: (a) => (() => {
							var o = wu(), c = o.firstChild.nextSibling, l = c.nextSibling.nextSibling;
							return l.nextSibling, q(o, () => Eu(s()), c), q(o, () => Eu(a().lines), l), q(o, L(z, {
								get when() {
									return !n().full;
								},
								get fallback() {
									return Tu();
								},
								get children() {
									var n = Cu();
									return n.$$click = () => {
										i(!0), Ua(t(), { full: !0 }), e.scope.showFull(e.file.path).finally(() => i(!1));
									}, q(n, () => r() ? "Loading…" : "Show full"), T(() => n.disabled = r()), n;
								}
							}), null), o;
						})()
					})
				];
			}
		})];
	} });
}
U(["click"]);
// src/web/conversation/review/InlineDiff.tsx
var Lu = /*#__PURE__*/ H("<button type=button class=call-review data-testid=call-open-review>"), Ru = /*#__PURE__*/ H("<div class=inline-diff data-testid=inline-diff>"), zu = /*#__PURE__*/ H("<div class=call-loading>Loading…"), Bu = /*#__PURE__*/ H("<div class=call-loading data-testid=inline-diff-failed> "), Vu = /*#__PURE__*/ H("<div class=inline-markers>"), Hu = /*#__PURE__*/ H("<span data-testid=inline-more> more line<!> · "), Uu = /*#__PURE__*/ H("<div class=inline-foot>"), Wu = /*#__PURE__*/ H("<span class=rv-marker data-testid=rv-marker>"), Gu = /*#__PURE__*/ H("<div class=call-loading>No lines changed.");
function Ku(e, t) {
	let n = [], r = t, i = 0;
	for (let t of e) {
		if (r <= 0) {
			i += t.lines.filter((e) => e[0] !== "\\").length;
			continue;
		}
		let e = [], a = !1;
		for (let n of t.lines) n[0] === "\\" ? a && e.push(n) : (a = r > 0, a ? (e.push(n), r--) : i++);
		n.push({
			...t,
			lines: e
		});
	}
	return {
		hunks: n,
		more: i
	};
}
var qu = (e) => {
	let t = e;
	return !!t && t.v === 1 && typeof t.path == "string" && Array.isArray(t.hunks) && t.hunks.every((e) => Array.isArray(e?.lines));
};
function Ju(e) {
	let t = xt(), n = async () => {
		let n = await el(t).turnChanges(e.ctx.n, e.ctx.rev);
		if (!n.ok) return {
			ok: !1,
			why: n.kind === "unavailable" ? "The diff is not available through this app version." : "The diff could not be loaded."
		};
		for (let t of n.data.files) {
			let n = t.edits.find((t) => t.call === e.call.id);
			if (n) return n.omitted || !n.hunks ? {
				ok: !1,
				why: "This edit is too large to show here.",
				path: t.path
			} : {
				ok: !0,
				v: {
					path: t.path,
					edit: n,
					hunks: n.hunks
				}
			};
		}
		return {
			ok: !1,
			why: "No change was recorded for this call."
		};
	}, [r] = O(() => e.call.change?.ref ?? `turn:${e.ctx.n}:${e.call.id}`, async () => {
		let r = e.call.change?.ref;
		if (!r) return n();
		try {
			let i = await br(t, e.session, r);
			if (i.truncated !== null) return {
				ok: !1,
				why: "This edit is too large to show here."
			};
			let a = JSON.parse(i.text);
			return qu(a) ? {
				ok: !0,
				v: {
					path: a.path,
					edit: {
						...a,
						hunks: a.hunks
					},
					hunks: a.hunks
				}
			} : n();
		} catch {
			return {
				ok: !1,
				why: "The diff could not be loaded."
			};
		}
	}), i = D(() => {
		let e = r();
		return e?.ok ? Ku(e.v.hunks, 120) : null;
	}), a = () => {
		let e = r();
		return e ? e.ok ? e.v.path : e.path : void 0;
	}, o = () => Ta({
		scope: `t:${e.ctx.n}`,
		...a() ? { path: a() } : {},
		call: e.call.id
	}), s = (t = "Open in review") => (() => {
		var n = Lu();
		return n.$$click = o, q(n, t), T(() => W(n, "title", a() ? `Review ${or(e.ctx.workspace, a())} in this turn's changes` : "Review this turn's changes")), n;
	})();
	return (() => {
		var t = Ru();
		return q(t, L(ze, {
			get fallback() {
				return zu();
			},
			get children() {
				return [L(B, {
					get when() {
						return V(() => !(!r() || r().ok))() && r();
					},
					children: (e) => (() => {
						var t = Bu();
						return q(t, () => e().why, t.firstChild), q(t, s, null), t;
					})()
				}), L(B, {
					get when() {
						return V(() => !!r()?.ok)() && r().v;
					},
					children: (t) => [
						L(z, {
							get when() {
								return Ou(t().edit).length;
							},
							get children() {
								var e = Vu();
								return q(e, L(R, {
									get each() {
										return Ou(t().edit);
									},
									children: (e) => (() => {
										var t = Wu();
										return q(t, () => e.text), T(() => W(t, "title", e.why)), t;
									})()
								})), e;
							}
						}),
						L(z, {
							get when() {
								return t().hunks.length;
							},
							get fallback() {
								return Gu();
							},
							get children() {
								return L(Wl, {
									class: "inline",
									get input() {
										return {
											hunks: i().hunks,
											located: t().edit.located,
											path: t().path,
											mode: "unified",
											expandable: !1,
											rows: 121,
											sig: `inline:${e.call.change?.ref ?? e.call.id}`
										};
									}
								});
							}
						}),
						(() => {
							var e = Uu();
							return q(e, L(z, {
								get when() {
									return i().more > 0;
								},
								get children() {
									var e = Hu(), t = e.firstChild, n = t.nextSibling;
									return n.nextSibling, q(e, () => i().more.toLocaleString("en-US"), t), q(e, () => i().more === 1 ? "" : "s", n), e;
								}
							}), null), q(e, s, null), e;
						})()
					]
				})];
			}
		})), t;
	})();
}
U(["click"]);
// src/web/conversation/ToolCalls.tsx
var Yu = /*#__PURE__*/ H("<div class=call-part><div class=call-part-title>"), Xu = /*#__PURE__*/ H("<div class=call-loading>Loading…"), Zu = /*#__PURE__*/ H("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), Qu = /*#__PURE__*/ H("<div class=call-loading>(empty)"), $u = /*#__PURE__*/ H("<span class=call-counts><span class=add>+</span> <span class=del>−"), ed = /*#__PURE__*/ H("<div class=call-loading data-testid=call-running>Running…"), td = /*#__PURE__*/ H("<span class=call-status>"), nd = /*#__PURE__*/ H("<div class=call-body><details class=call-raw data-testid=call-raw><summary>Raw input and output"), rd = /*#__PURE__*/ H("<details data-testid=tool-call><summary><b></b> "), id = /*#__PURE__*/ H("<span class=call-label>"), ad = /*#__PURE__*/ H("<span class=call-label data-testid=call-att-name>"), od = /*#__PURE__*/ H("<span class=call-att data-testid=call-att>attachment"), sd = /*#__PURE__*/ H("<div class=call-body>"), cd = /*#__PURE__*/ H("<span class=tg-failed data-testid=tg-failed> · <!> failed"), ld = /*#__PURE__*/ H("<div class=tool-calls>"), ud = /*#__PURE__*/ H("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), dd = /*#__PURE__*/ H("<span class=tg-running data-testid=tg-running> · running: "), fd = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function pd(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var md = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function hd(e) {
	let t = xt(), [n, r] = C(!1), [i] = O(() => ({
		h: e.hash,
		f: n()
	}), (n) => br(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = Yu();
		return q(t.firstChild, () => e.title), q(t, L(z, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return Xu();
			},
			children: (t) => [L(z, {
				get when() {
					return t().text;
				},
				get fallback() {
					return Qu();
				},
				get children() {
					return L(Yc, { get text() {
						return pd(t().text, e.lang);
					} });
				}
			}), L(z, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = Zu(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return q(e, () => fd(new Blob([t().text]).size), n), q(e, () => fd(t().truncated), a), o.$$click = () => r(!0), q(o, () => i.loading ? "Loading…" : "Load full"), T(() => o.disabled = i.loading), e;
				}
			})]
		}), null), T(() => W(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var gd = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function _d(e) {
	return (() => {
		var t = $u(), n = t.firstChild;
		n.firstChild;
		var r = n.nextSibling.nextSibling;
		return r.firstChild, q(n, () => e.add.toLocaleString("en-US"), null), q(r, () => e.del.toLocaleString("en-US"), null), T((n) => {
			var r = e.testid, i = `${e.add} added, ${e.del} removed`;
			return r !== n.e && W(t, "data-testid", n.e = r), i !== n.t && W(t, "aria-label", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
var vd = (e, t) => !!t && e.status === "done" && cr.has(e.name);
function yd(e) {
	let t = () => `c:${e.call.id}`, n = () => an(t()), [r, i] = C(!1), a, o, s = () => [L(hd, {
		get session() {
			return e.session;
		},
		title: "Input",
		get hash() {
			return e.call.inRef;
		},
		lang: "json"
	}), L(ze, { get children() {
		return [L(B, {
			get when() {
				return e.call.outRef;
			},
			children: (t) => L(hd, {
				get session() {
					return e.session;
				},
				title: "Output",
				get hash() {
					return t();
				},
				lang: "text"
			})
		}), L(B, {
			get when() {
				return e.call.status === "running";
			},
			get children() {
				return ed();
			}
		})];
	} })];
	return (() => {
		var c = rd(), l = c.firstChild, u = l.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => on(t(), a.open));
		var d = a;
		return typeof d == "function" ? K(d, c) : a = c, q(u, () => e.call.name), q(l, L(z, {
			get when() {
				return V(() => !!(e.review && e.call.status === "done"))() && e.call.change;
			},
			children: (e) => [L(_d, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "call-counts"
			}), " "]
		}), null), q(l, L(z, {
			get when() {
				return gd(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = id();
					return q(t, (() => {
						var t = V(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = ad();
				return q(t, () => e().name), t;
			})(), od()]
		}), null), q(l, L(z, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = td();
				return q(t, () => e.call.status), t;
			}
		}), null), q(c, L(z, {
			get when() {
				return n();
			},
			get children() {
				return L(z, {
					get when() {
						return vd(e.call, e.review);
					},
					get fallback() {
						return (() => {
							var e = sd();
							return q(e, s), e;
						})();
					},
					get children() {
						var t = nd(), n = t.firstChild;
						n.firstChild, q(t, L(Ju, {
							get session() {
								return e.session;
							},
							get call() {
								return e.call;
							},
							get ctx() {
								return e.review;
							}
						}), n), n.addEventListener("toggle", () => i(o.open));
						var a = o;
						return typeof a == "function" ? K(a, n) : o = n, q(n, L(z, {
							get when() {
								return r();
							},
							get children() {
								return s();
							}
						}), null), t;
					}
				});
			}
		}), null), T((t) => {
			var r = `tool-call call-${e.call.status}`, i = e.call.id, a = n();
			return r !== t.e && Qe(c, t.e = r), i !== t.t && W(c, "data-call", t.t = i), a !== t.a && (c.open = t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), c;
	})();
}
function bd(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => an(t()), r = () => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.calls) t.set(n.name, (t.get(n.name) ?? 0) + 1);
		return [...t].map(([e, t]) => t > 1 ? `${e} ×${t}` : e).join(", ");
	}, i = () => e.calls.filter((e) => e.status === "failed").length, a = () => e.calls.findLast((e) => e.status === "running"), o = () => {
		if (!e.review) return null;
		let t = 0, n = 0, r = !1;
		for (let i of e.calls) i.change && i.status === "done" && (t += i.change.add, n += i.change.del, r = !0);
		return r ? {
			add: t,
			del: n
		} : null;
	}, s;
	return (() => {
		var c = ud(), l = c.firstChild, u = l.firstChild, d = u.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => on(t(), s.open));
		var f = s;
		return typeof f == "function" ? K(f, c) : s = c, q(u, () => e.calls.length, d), q(u, () => e.calls.length === 1 ? "" : "s", null), q(l, r, null), q(l, L(z, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = cd(), t = e.firstChild.nextSibling;
				return t.nextSibling, q(e, i, t), e;
			}
		}), null), q(l, L(z, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = dd();
				return t.firstChild, q(t, () => md(e()), null), t;
			})()
		}), null), q(l, L(z, {
			get when() {
				return o();
			},
			children: (e) => L(_d, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "tg-counts"
			})
		}), null), q(c, L(z, {
			get when() {
				return n();
			},
			get children() {
				var t = ld();
				return q(t, L(R, {
					get each() {
						return e.calls;
					},
					children: (t) => L(yd, {
						get session() {
							return e.session;
						},
						call: t,
						get attachments() {
							return e.attachments;
						},
						get review() {
							return e.review;
						}
					})
				})), t;
			}
		}), null), T((e) => {
			var t = i() > 0, r = !!a(), o = n();
			return t !== e.e && c.classList.toggle("has-failed", e.e = t), r !== e.t && c.classList.toggle("has-running", e.t = r), o !== e.a && (c.open = e.a = o), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), c;
	})();
}
U(["click"]);
// src/web/conversation/attachments/glyphs.tsx
var xd = /*#__PURE__*/ H("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Sd = /*#__PURE__*/ H("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Cd = /*#__PURE__*/ H("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), wd = /*#__PURE__*/ H("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), Td = /*#__PURE__*/ H("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), Ed = /*#__PURE__*/ H("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), Dd = /*#__PURE__*/ H("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), Od = /*#__PURE__*/ H("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), kd = /*#__PURE__*/ H("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), Ad = /*#__PURE__*/ H("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), jd = /*#__PURE__*/ H("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), Md = /*#__PURE__*/ H("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), Nd = (e, t) => (() => {
	var n = xd();
	return W(n, "width", e), W(n, "height", e), q(n, t), n;
})(), Pd = (e) => Nd(e.size ?? 12, Sd()), Fd = (e) => Nd(e.size ?? 18, [Cd(), wd()]), Id = (e) => Nd(e.size ?? 18, [
	Cd(),
	Td(),
	Ed()
]), Ld = (e) => Nd(e.size ?? 18, [Dd(), Od()]), Rd = (e) => Nd(e.size ?? 16, kd()), zd = (e) => Nd(e.size ?? 16, Ad()), Bd = (e) => Nd(e.size ?? 20, jd()), Vd = (e) => Nd(e.size ?? 20, Md()), Hd = /* @__PURE__ */ new Map(), Ud = /* @__PURE__ */ new Set(), Wd = /* @__PURE__ */ new Map(), Gd = 0;
function Kd(e, t) {
	let n = URL.createObjectURL(t);
	for (Hd.set(e, {
		url: n,
		blob: t
	}); Hd.size > 24;) {
		let [e, t] = Hd.entries().next().value;
		Hd.delete(e), URL.revokeObjectURL(t.url);
	}
	return {
		state: "ready",
		url: n,
		blob: t
	};
}
function qd(e) {
	if (Ud.has(e)) return { state: "missing" };
	let t = Hd.get(e);
	if (t) return Hd.delete(e), Hd.set(e, t), {
		state: "ready",
		...t
	};
}
function Jd(e, t) {
	let n = qd(t);
	if (n) return Promise.resolve(n);
	let r = Wd.get(t);
	if (r) return r;
	let i = Gd, a = e.fetch(`attachments/${t}`).then(async (e) => {
		if (e.status === 404) return i === Gd && Ud.add(t), { state: "missing" };
		if (!e.ok) throw Error(`attachment ${e.status}`);
		let n = await e.blob();
		return i === Gd ? Kd(t, n) : {
			state: "ready",
			url: URL.createObjectURL(n),
			blob: n
		};
	}).finally(() => {
		Wd.get(t) === a && Wd.delete(t);
	});
	return Wd.set(t, a), a;
}
function Yd() {
	Gd++;
	for (let e of Hd.values()) URL.revokeObjectURL(e.url);
	Hd.clear(), Ud.clear(), Wd.clear();
}
// src/web/conversation/attachments/names.ts
function Xd(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var Zd = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function Qd(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var $d = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${Xd(e.size)}`, ef = {
	k: 1,
	x: 0,
	y: 0
}, tf = 2.5, nf = 300, rf = 30, af = 10, of = 60, sf = 120, cf = .6, lf = 1.01;
function uf(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function df(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function ff(e) {
	let t = { ...ef }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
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
		t = i ? uf(n, i, l()) : { ...ef }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > lf, m = (o) => {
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
			d(df(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > af && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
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
			} : null, p() || d(ef, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= af && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > of && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > cf;
			if (c = 0, f > sf || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < nf && Math.hypot(n.clientX - o.x, n.clientY - o.y) < rf ? (clearTimeout(s), o = null, p() ? d(ef, !0) : d(df(t, tf, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, nf));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(ef);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var pf = /*#__PURE__*/ H("<span class=att-v-count data-testid=att-viewer-count> / "), mf = /*#__PURE__*/ H("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), hf = /*#__PURE__*/ H("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), gf = /*#__PURE__*/ H("<div class=att-text-box>"), _f = /*#__PURE__*/ H("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), vf = /*#__PURE__*/ H("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), yf = /*#__PURE__*/ H("<div class=att-v-note>Loading…"), bf = /*#__PURE__*/ H("<img class=att-v-img data-testid=att-viewer-img>"), xf = /*#__PURE__*/ H("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), Sf = /*#__PURE__*/ H("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), Cf = /*#__PURE__*/ H("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), wf = /*#__PURE__*/ H("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), Tf = /*#__PURE__*/ H("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), Ef = /*#__PURE__*/ H("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), Df = /*#__PURE__*/ H("<div class=att-stage data-testid=att-viewer-stage>"), Of = 262144, [kf, Af] = C(null), jf, Mf = null, Nf = "", Pf = 0;
async function Ff(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !jf ? { state: "missing" } : Jd(jf, e.id);
}
var If = 6e4;
async function Lf(e) {
	jf = e.transport;
	let { item: t } = e;
	if (t.kind === "pdf") return Jn() ? Hf(t, e.opener) : Rf(t);
	if (kf() || (Mf = e.opener ?? document.activeElement, Nf = t.id ?? "", Pf = window.scrollY), t.kind === "text") Af({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t];
		Af({
			mode: "image",
			items: n,
			index: Math.max(0, n.findIndex((e) => e === t || !!t.id && e.id === t.id))
		});
	}
	return un(!0), "ok";
}
async function Rf(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), If), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(qd(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await Ff(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var zf = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), Bf = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function Vf(e, t) {
	let n = zf(e, t);
	if (!Bf(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function Hf(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(qd(e.id)) : void 0);
	if (!n) {
		let t = await Ff(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await Vf(e, n) === "shared" || (kf() || (Mf = t ?? document.activeElement, Nf = e.id ?? "", Pf = window.scrollY), Af({
		mode: "pdf",
		item: e,
		blob: n
	}), un(!0)), "ok";
}
function Uf() {
	if (!kf()) return;
	Af(null), un(!1), Math.abs(window.scrollY - Pf) > 1 && window.scrollTo({
		top: Pf,
		behavior: "instant"
	});
	let e = Mf;
	!e?.isConnected && Nf && (e = En().querySelector(`[data-att-id="${Nf}"]`)), Mf = null, e?.focus({ preventScroll: !0 });
}
function Wf(e) {
	let t = kf();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && Af({
		...t,
		index: n
	});
}
var Gf = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), Kf = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), qf = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function Jf() {
	let e, t = (t) => {
		if (kf() && !t.isComposing) {
			if (t.key === "Escape") Uf();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) Wf(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) Wf(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(qf)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (Kf.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		Gf(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	E(() => {
		kf() && (addEventListener("keydown", t, !0), N(() => removeEventListener("keydown", t, !0)));
	}), E(() => {
		if (!kf()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), N(() => document.removeEventListener("focusin", t));
	}), N(() => Uf());
	let r = () => {
		let e = kf();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = O(r, (e) => {
		let t = kf();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : Ff(e).catch(() => ({ state: "missing" }));
	}), [a, o] = C("");
	E(() => {
		let e = i();
		if (e?.state !== "ready" || e.url) {
			o("");
			return;
		}
		let t = URL.createObjectURL(e.blob);
		o(t), N(() => URL.revokeObjectURL(t));
	});
	let s = () => {
		let e = i();
		return e?.state === "ready" ? e.url || a() : "";
	}, [c] = O(() => {
		let e = kf(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, Of).text(),
		more: e.size > Of
	})), l = () => Jn(), [u, d] = C(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	N(() => clearTimeout(f)), E(j(kf, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && Uf();
	};
	return L(z, {
		get when() {
			return kf();
		},
		children: (t) => L(ht, {
			get mount() {
				return En();
			},
			get children() {
				var a = _f(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, K((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), q(f, () => r()?.name), q(o, L(z, {
					get when() {
						return V(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = pf();
						return q(e, () => t().index + 1, e.firstChild), q(e, () => t().items.length, null), e;
					}
				}), p), q(p, () => Xd(r()?.size ?? 0)), q(o, L(z, {
					get when() {
						return s();
					},
					get children() {
						var e = mf(), t = e.firstChild;
						return q(e, L(zd, {}), t), T((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && W(e, "href", t.e = n), i !== t.t && W(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = Uf, q(g, L(Rd, {})), q(a, L(ze, { get children() {
					return [
						L(B, {
							get when() {
								return V(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => L(Yf, {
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
										L(z, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = vf();
												return e.$$click = () => Wf(-1), q(e, L(Bd, {})), T(() => e.disabled = t().index === 0), e;
											}
										}),
										L(ze, { get children() {
											return [
												L(B, {
													get when() {
														return V(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return yf();
													}
												}),
												L(B, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return hf();
													}
												}),
												L(B, {
													get when() {
														return s();
													},
													get children() {
														var e = bf();
														return W(e, "draggable", !1), T((t) => {
															var n = s(), i = r()?.name ?? "";
															return n !== t.e && W(e, "src", t.e = n), i !== t.t && W(e, "alt", t.t = i), t;
														}, {
															e: void 0,
															t: void 0
														}), e;
													}
												})
											];
										} }),
										L(z, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = xf();
												return e.$$click = () => Wf(1), q(e, L(Vd, {})), T(() => e.disabled = t().index === t().items.length - 1), e;
											}
										})
									];
								}
							})
						}),
						L(B, {
							get when() {
								return V(() => t().mode === "pdf")() ? t() : void 0;
							},
							children: (e) => (() => {
								var t = wf(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return q(t, L(Id, { size: 48 }), n), q(n, () => e().item.name), q(r, () => Xd(e().blob.size), null), q(i, L(z, {
									get when() {
										return Bf(zf(e().item, e().blob));
									},
									get children() {
										var t = Sf();
										return t.$$click = () => void Vf(e().item, e().blob).then((e) => {
											e === "shared" && Uf();
										}), t;
									}
								}), null), q(i, L(z, {
									get when() {
										return s();
									},
									get children() {
										var t = Cf(), n = t.firstChild;
										return q(t, L(zd, {}), n), T((n) => {
											var r = s(), i = e().item.name;
											return r !== n.e && W(t, "href", n.e = r), i !== n.t && W(t, "download", n.t = i), n;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})()
						}),
						L(B, {
							get when() {
								return t().mode === "text";
							},
							get children() {
								var e = gf();
								return q(e, L(ze, {
									get fallback() {
										return yf();
									},
									get children() {
										return [L(B, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return hf();
											}
										}), L(B, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = Tf();
												return q(t, () => e().text), t;
											})(), L(z, {
												get when() {
													return e().more;
												},
												get children() {
													var e = Ef(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return q(e, () => Xd(Of), t), T((e) => {
														var t = s(), i = r()?.name;
														return t !== e.e && W(n, "href", e.e = t), i !== e.t && W(n, "download", e.t = i), e;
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
				} }), null), T((e) => {
					var n = `att-viewer att-${t().mode}-view ${l() ? "layout-phone" : "layout-desktop"}`, i = !(!l() || u()), o = r()?.name, s = r()?.name;
					return n !== e.e && Qe(a, e.e = n), i !== e.t && a.classList.toggle("chrome-off", e.t = i), o !== e.a && W(a, "aria-label", e.a = o), s !== e.o && W(f, "title", e.o = s), e;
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
function Yf(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return M(() => {
		if (!e.phone) return;
		let a = ff({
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
			step: Wf,
			dismiss: Uf,
			tap: e.onTap,
			reducedMotion: r
		});
		E(j(() => e.index, () => a.reset(), { defer: !0 })), N(() => a.dispose());
	}), (() => {
		var n = Df(), r = t;
		return typeof r == "function" ? K(r, n) : t = n, q(n, () => e.children), T(() => W(n, "data-zoom", ef.k.toFixed(2))), n;
	})();
}
U(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var Xf = /*#__PURE__*/ H("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), Zf = /*#__PURE__*/ H("<img alt>"), Qf = /*#__PURE__*/ H("<button type=button role=listitem class=att-tile>"), $f = /*#__PURE__*/ H("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), ep = /*#__PURE__*/ H("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function tp(e) {
	let [t, n] = C(qd(e.a.id) ?? "loading");
	M(() => {
		t() === "loading" && Jd(e.transport, e.a.id).then(n, () => n("error"));
	});
	let r = () => {
		let e = t();
		return typeof e == "object" && e.state === "missing";
	}, i = () => {
		let e = t();
		return typeof e == "object" && e.state === "ready" ? e.url : "";
	}, a, o = () => {
		r() || Lf({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	};
	return (() => {
		var n = Qf();
		n.$$click = o;
		var s = a;
		return typeof s == "function" ? K(s, n) : a = n, q(n, L(ze, { get children() {
			return [L(B, {
				get when() {
					return r();
				},
				get children() {
					var t = Xf(), n = t.firstChild;
					return q(t, L(Ld, {}), n), q(n, () => e.a.name), t;
				}
			}), L(B, {
				get when() {
					return i();
				},
				get children() {
					var e = Zf();
					return W(e, "draggable", !1), T(() => W(e, "src", i())), e;
				}
			})];
		} })), T((i) => {
			var a = !!r(), o = t() === "loading", s = r() ? "att-missing" : "att-tile", c = e.a.id, l = r() || void 0, u = r() ? `${e.a.name}, no longer available` : $d(e.a), d = r() ? `${e.a.name} is no longer available` : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), s !== i.a && W(n, "data-testid", i.a = s), c !== i.o && W(n, "data-att-id", i.o = c), l !== i.i && W(n, "aria-disabled", i.i = l), u !== i.n && W(n, "aria-label", i.n = u), d !== i.s && W(n, "title", i.s = d), i;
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
function np(e) {
	let [t, n] = C(!1), [r, i] = C(!1), a, o = () => {
		t() || r() || (i(!0), Lf({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => Qd(e.a.name);
	return (() => {
		var n = $f(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? K(d, n) : a = n, q(r, (() => {
			var t = V(() => e.a.kind === "pdf");
			return () => t() ? L(Id, {}) : L(Fd, {});
		})()), q(c, () => s().head), q(l, () => s().tail), q(u, (() => {
			var n = V(() => !!t());
			return () => n() ? "No longer available" : `${Zd(e.a)} · ${Xd(e.a.size)}`;
		})()), T((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${$d(e.a)}${e.a.kind === "pdf" ? Jn() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
			return i !== r.e && Qe(n, r.e = i), a !== r.t && n.classList.toggle("missing", r.t = a), o !== r.a && W(n, "data-testid", r.a = o), s !== r.o && W(n, "data-att-id", r.o = s), c !== r.i && W(n, "aria-disabled", r.i = c), l !== r.n && W(n, "aria-label", r.n = l), u !== r.s && W(n, "title", r.s = u), r;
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
function rp(e) {
	let t = xt(), n = () => e.attachments.filter((e) => e.kind === "image");
	return L(z, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = ep();
			return q(r, L(R, {
				get each() {
					return e.attachments;
				},
				children: (e) => e.kind === "image" ? L(tp, {
					a: e,
					images: n,
					transport: t
				}) : L(np, {
					a: e,
					transport: t
				})
			})), r;
		}
	});
}
U(["click"]);
// src/web/conversation/review/TurnChanges.tsx
var ip = /*#__PURE__*/ H("<li><button type=button class=\"tc-path tc-more\"data-testid=tc-more>+<!> more"), ap = /*#__PURE__*/ H("<div class=turn-changes data-testid=turn-changes><button type=button class=tc-open data-testid=tc-open title=\"Review this turn's changes\"><span class=tc-icon aria-hidden=true>±</span><span data-testid=tc-summary> file<!> changed</span></button><ul class=tc-files aria-label=\"Changed files\">"), op = /*#__PURE__*/ H("<span class=add>+"), sp = /*#__PURE__*/ H("<span class=del>−"), cp = /*#__PURE__*/ H("<span class=tc-edits aria-hidden=true>in <!> edit"), lp = /*#__PURE__*/ H("<li><button type=button class=tc-path data-testid=tc-path>"), up = 6, dp = (e) => e.toLocaleString("en-US");
function fp(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e.items) if (i.kind === "tools") for (let e of i.calls) e.change && (t += e.change.add, n += e.change.del, r++);
	return r ? {
		add: t,
		del: n,
		edits: r
	} : null;
}
function pp(e) {
	let t = () => e.session.state.index?.meta?.workspace, n = D(() => (e.session.state.index?.files ?? []).filter((t) => t.turns.includes(e.n)).map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), r = D(() => fp(e.turn), void 0, { equals: (e, t) => e?.add === t?.add && e?.del === t?.del && e?.edits === t?.edits }), i = () => `t:${e.n}`, a = () => {
		let e = n().length, t = r(), i = `${e} file${e === 1 ? "" : "s"} changed`;
		return t ? `${i}, ${t.add} line${t.add === 1 ? "" : "s"} added and ${t.del} removed in ${t.edits} edit${t.edits === 1 ? "" : "s"}: review the changes` : `${i}: review the changes`;
	};
	return L(z, {
		get when() {
			return V(() => !!wa(e.session.state))() && n().length;
		},
		get children() {
			var e = ap(), o = e.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling;
			l.nextSibling;
			var u = o.nextSibling;
			return o.$$click = () => Ta({ scope: i() }), q(s, () => n().length, c), q(s, () => n().length === 1 ? "" : "s", l), q(s, L(z, {
				get when() {
					return r();
				},
				children: (e) => [
					" ",
					(() => {
						var t = op();
						return t.firstChild, q(t, () => dp(e().add), null), t;
					})(),
					" ",
					(() => {
						var t = sp();
						return t.firstChild, q(t, () => dp(e().del), null), t;
					})()
				]
			}), null), q(o, L(z, {
				get when() {
					return r();
				},
				children: (e) => (() => {
					var t = cp(), n = t.firstChild.nextSibling;
					return n.nextSibling, q(t, () => e().edits, n), q(t, () => e().edits === 1 ? "" : "s", null), t;
				})()
			}), null), q(u, L(R, {
				get each() {
					return n().slice(0, up);
				},
				children: (e) => (() => {
					var n = lp(), r = n.firstChild;
					return r.$$click = () => Ta({
						scope: i(),
						path: e
					}), W(r, "title", e), q(r, () => or(t(), e)), T(() => W(r, "aria-label", `Review ${or(t(), e)}`)), n;
				})()
			}), null), q(u, L(z, {
				get when() {
					return n().length > up;
				},
				get children() {
					var e = ip(), t = e.firstChild, r = t.firstChild.nextSibling;
					return r.nextSibling, t.$$click = () => Ta({ scope: i() }), q(t, () => n().length - up, r), e;
				}
			}), null), T(() => W(o, "aria-label", a())), e;
		}
	});
}
U(["click"]);
// src/web/conversation/TurnView.tsx
var mp = /*#__PURE__*/ H("<button type=button class=prompt-more data-testid=prompt-more>"), hp = /*#__PURE__*/ H("<div class=user-prompt data-testid=user-prompt><div class=prompt-body>"), gp = /*#__PURE__*/ H("<div class=prompt-text>"), _p = /*#__PURE__*/ H("<span class=att-count data-testid=att-count role=img>"), vp = /*#__PURE__*/ H("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), yp = /*#__PURE__*/ H("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), bp = /*#__PURE__*/ H("<div class=turn-items>"), xp = /*#__PURE__*/ H("<div class=assistant-msg>"), Sp = /* @__PURE__ */ new Set();
function Cp(e) {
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
function wp(e) {
	let [t, n] = C(null), [r, i] = C(Sp.has(e.n)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(Cp(a));
		});
	}, l = () => {
		c(), e.onSettled();
	};
	M(() => {
		let e = 0, t = new ResizeObserver((t) => {
			let n = t[t.length - 1].contentRect.width;
			s && Math.abs(n - e) > 1 && c(), e = n;
		});
		t.observe(a), N(() => {
			t.disconnect(), cancelAnimationFrame(o);
		});
	});
	let u = () => {
		let t = !r();
		t ? Sp.add(e.n) : Sp.delete(e.n), i(t);
	};
	return (() => {
		var n = hp(), i = n.firstChild, o = a;
		return typeof o == "function" ? K(o, i) : a = i, q(i, L(z, {
			get when() {
				return e.turn;
			},
			get fallback() {
				return (() => {
					var t = gp();
					return q(t, () => e.entry.prompt), t;
				})();
			},
			children: (e) => L(Yc, {
				class: "prompt-text",
				get text() {
					return e().prompt;
				},
				onSettled: l
			})
		})), q(n, L(z, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = mp();
				return e.$$click = u, q(e, () => r() ? "Show less" : "Read more"), T(() => W(e, "aria-expanded", r())), e;
			}
		}), null), q(n, L(z, {
			get when() {
				return e.turn?.attachments;
			},
			children: (e) => L(rp, { get attachments() {
				return e();
			} })
		}), null), T((a) => {
			var o = !(t() === null || r()), s = t() !== null, c = !(!e.turn?.attachments || e.turn.prompt), l = t() === null ? void 0 : `${t()}px`;
			return o !== a.e && n.classList.toggle("collapsed", a.e = o), s !== a.t && n.classList.toggle("expandable", a.t = s), c !== a.a && n.classList.toggle("no-text", a.a = c), l !== a.o && tt(i, "--prompt-cut", a.o = l), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function Tp(e) {
	return L(z, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = _p();
			return q(t, L(Pd, {}), null), q(t, (() => {
				var t = V(() => e() > 1);
				return () => t() ? e() : "";
			})(), null), T((n) => {
				var r = `${e()} attachment${e() === 1 ? "" : "s"}`, i = `${e()} attachment${e() === 1 ? "" : "s"}`;
				return r !== n.e && W(t, "aria-label", n.e = r), i !== n.t && W(t, "title", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		})()
	});
}
function Ep(e) {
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
	N(() => clearTimeout(l)), E(() => {
		let e = n();
		e && i === 1e400 && (i = 1 + e.items.filter((e) => e.kind === "text").length, s());
	});
	let u = () => wa(e.session.state) ? {
		n: e.entry.n,
		rev: e.entry.sealed ? e.entry.rev : void 0,
		workspace: e.session.state.index?.meta?.workspace
	} : void 0;
	return [
		(() => {
			var t = vp(), n = t.firstChild, r = n.nextSibling;
			return G(t, "click", e.onBar, !0), q(n, () => e.entry.n), q(r, () => e.entry.prompt), q(t, L(Tp, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		L(wp, {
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
			var t = bp();
			return q(t, L(z, {
				get when() {
					return !n();
				},
				get children() {
					var e = yp();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), q(t, L(Re, {
				get each() {
					return n()?.items ?? [];
				},
				children: (t) => L(ze, { get children() {
					return [L(B, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var e = xp();
							return q(e, L(Yc, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return c();
								}
							})), e;
						}
					}), L(B, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return L(bd, {
								get session() {
									return e.session.id;
								},
								get calls() {
									return t().calls;
								},
								get attachments() {
									return n()?.attachments;
								},
								get review() {
									return u();
								}
							});
						}
					})];
				} })
			}), null), t;
		})(),
		L(z, {
			get when() {
				return n();
			},
			children: (t) => L(pp, {
				get session() {
					return e.session;
				},
				get n() {
					return e.entry.n;
				},
				get turn() {
					return t();
				}
			})
		})
	];
}
U(["click"]);
// src/web/conversation/ConversationList.tsx
var Dp = /*#__PURE__*/ H("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), Op = /*#__PURE__*/ H("<button type=button class=new-pill data-testid=new-pill>"), kp = /*#__PURE__*/ H("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), Ap = /*#__PURE__*/ H("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), jp = /*#__PURE__*/ H("<div class=status-msg>No messages yet."), Mp = /*#__PURE__*/ H("<main id=content data-testid=conversation>"), Np = /*#__PURE__*/ H("<div class=status-msg>");
function Pp(e) {
	let [t, n] = C(!1), [r, i] = C(!1), [a, o] = C(e.ctrl.heights.get(e.entry)), s, c, l = e.entry.n;
	M(() => {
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
		N(e.ctrl.register(r));
	});
	let u = () => e.ctrl.heights.perItem(e.entry);
	return (() => {
		var n = Dp(), o = n.firstChild, d = s;
		typeof d == "function" ? K(d, n) : s = n, W(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? K(f, o) : c = o, q(n, L(z, {
			get when() {
				return t();
			},
			get children() {
				return L(Ep, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => In(l, { align: "start" })
				});
			}
		}), null), T((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && W(n, "data-mounted", i.e = o), s !== i.t && W(n, "data-state", i.t = s), c !== i.a && W(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && tt(n, "height", i.i = d), f !== i.n && tt(n, "min-height", i.n = f), p !== i.s && tt(n, "--ih", i.s = p), i;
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
function Fp() {
	let e = Gn(), t = () => !gn() && (xn() > 0 || e() === "phone");
	return (() => {
		var e = Op();
		return e.$$click = () => Ln(), q(e, L(z, {
			get when() {
				return xn() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					V(() => xn()),
					" new"
				];
			}
		})), T((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && W(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function Ip() {
	return (() => {
		var e = kp(), t = e.firstChild.nextSibling;
		return t.nextSibling, q(e, J, t), q(e, yn, null), T(() => e.classList.toggle("shown", yn() > 0)), e;
	})();
}
function Lp(e) {
	return L(z, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return Ap();
		}
	});
}
function Rp(e) {
	let t = Qr(e.session);
	return N(() => t.dispose()), M(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!gn() && e.added > 0 && Sn((t) => t + e.added);
	}), E(j(gn, () => t.scheduleHash(), { defer: !0 })), E(() => {
		document.documentElement.dataset.currentTurn = String(J());
	}), window.__list = { ctrl: t }, [
		L(R, {
			get each() {
				return e.turns;
			},
			children: (n) => L(Pp, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		L(Lp, { get session() {
			return e.session;
		} }),
		L(z, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return jp();
			}
		})
	];
}
function zp(e) {
	return [
		(() => {
			var t = Mp();
			return q(t, L(z, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Np();
						return q(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => L(Bp, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		L(Fp, {}),
		L(Ip, {})
	];
}
function Bp(e) {
	return L(z, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return jp();
		},
		get children() {
			return L(Rp, {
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
U(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Vp = /*#__PURE__*/ H("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Hp = /*#__PURE__*/ H("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Up(e) {
	let t;
	return E(j([J, Qt], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), L(z, {
		get when() {
			return Qt();
		},
		get children() {
			var n = Vp(), r = n.firstChild, i = t;
			return typeof i == "function" ? K(i, r) : t = r, q(r, L(R, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Hp(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						In(e.n, { align: "start" }), Jn() && $t(!1);
					}, q(r, () => e.n), q(i, () => e.prompt), q(n, L(Tp, { get n() {
						return e.attachments;
					} }), null), T((r) => {
						var i = e.n, a = J() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && W(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && W(n, "title", r.o = s), r;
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
U(["click"]);
// src/web/conversation/search/SearchBar.tsx
var Wp = /*#__PURE__*/ H("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Gp = /*#__PURE__*/ H("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), Kp = /*#__PURE__*/ H("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), qp = /*#__PURE__*/ H("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), Jp = /*#__PURE__*/ H("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), Yp = /*#__PURE__*/ H("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), Xp = /*#__PURE__*/ H("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), Zp = /*#__PURE__*/ H("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), Qp = /*#__PURE__*/ H("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), $p = /*#__PURE__*/ H("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), em = /*#__PURE__*/ H("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), tm = /*#__PURE__*/ H("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), nm = /*#__PURE__*/ H("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), rm = /*#__PURE__*/ H("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), im = (e) => (() => {
	var t = Wp();
	return q(t, e), t;
})(), am = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => im([Gp(), Kp()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => im(qp())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => im(Jp())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => im([
			Yp(),
			Xp(),
			Zp()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => im([
			Qp(),
			$p(),
			em()
		])
	}
], om = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function sm() {
	let e, [t, n] = C(null);
	E(j(ki, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), E(j(mn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: Ci() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: om,
		focus: Ci() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), Pi();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), ji(Ci() === "all" ? "turn" : "all");
				return;
			}
			let t = am.find((t) => t.code === e.code);
			t && (e.preventDefault(), Mi(t.kind));
		}
	}, o = () => {
		let e = Di();
		return xi().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return L(z, {
		get when() {
			return mn();
		},
		get children() {
			var s = tm(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, q(l, L(Xo, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), ua(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => Si(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? K(y, u) : e = u, q(d, o), f.$$click = () => void ua(-1), p.$$click = () => void ua(1), G(m, "click", Pi, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				ji(e.currentTarget.checked ? "all" : "turn"), i();
			}), q(v, L(R, {
				each: am,
				children: (e) => (() => {
					var t = nm(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						Mi(e.kind), r(e);
					}), q(t, () => e.icon(), i), q(i, () => e.label), q(a, () => e.key, null), T(() => W(n, "data-testid", `search-kind-${e.kind}`)), T(() => n.checked = Ti()[e.kind]), t;
				})()
			})), q(s, L(z, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = rm(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return q(r, () => e().title), q(n, () => e().text, null), T(() => W(i, "data-focus", e().focus)), t;
				})()
			}), null), T((e) => {
				var t = Ci() === "all" ? "Search all turns…" : "Search this turn…", n = Di().turns ? `${Di().turns} turn${Di().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && W(u, "placeholder", e.e = t), n !== e.t && W(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), T(() => u.value = xi()), T(() => _.checked = Ci() === "all"), s;
		}
	});
}
U([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/attachments/process.ts
var cm = 2048, lm = .85;
function um(e, t, n = cm) {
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
var dm = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, fm = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(dm(e.name)), pm = (e) => !fm(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(dm(e.name))), mm = (e) => e.type === "image/png" || !e.type && dm(e.name) === "png";
function hm(e, t) {
	return mm(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function gm(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var _m = (e) => String(e).padStart(2, "0"), vm = (e, t) => `Pasted image ${_m(e.getHours())}.${_m(e.getMinutes())}.${_m(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function ym(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function bm(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function xm(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var Sm = (e) => {
	e.width = 0, e.height = 0;
};
async function Cm(e, t = e.name) {
	if (fm(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || dm(t) === "gif" ? { thumb: e } : {}
	};
	if (!pm(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await ym(e);
		let { img: i } = n, { width: a, height: o } = um(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = hm(e);
		if (l === "image/png") {
			let t = xm(s, a, o, !1), n = await bm(t, "image/png");
			Sm(t), l = hm(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = xm(s, a, o, !0);
			c = await bm(e, "image/jpeg", lm), Sm(e);
		}
		let u = um(a, o, 192), d = xm(s, u.width, u.height, !0), f = await bm(d, "image/jpeg", .8).catch(() => void 0);
		return Sm(d), {
			blob: c,
			name: gm(t, l),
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
var wm = [1e3, 3e3], Tm = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, Em = "the viewer couldn't be reached", Dm = "attaching isn't available here";
function Om(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: Dm,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && Tm[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var km = (e) => e instanceof DOMException && e.name === "AbortError", Am = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function jm(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: Dm,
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
			a = Om(i.status, o);
		} catch (e) {
			if (km(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: Em,
				retryable: !0
			};
		}
		if (!a.retryable || i >= wm.length) return a;
		try {
			await Am(wm[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var Mm = 8e3, Nm = {
	prepare: Cm,
	upload: jm,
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
}, [Pm, Fm] = Wt({ chips: [] }), Im = () => Pm.chips, [Lm, Rm] = C([]), [zm, Bm] = C(""), [Vm, Hm] = C(!1), [Um, Wm] = C(null), [Gm, Km] = C(!1), qm = /* @__PURE__ */ new Map(), Jm, Ym, Xm = 0, Zm = !1, Qm;
function $m(e) {
	e && !Um() && Wm(e);
}
var eh = () => {
	let e = Um();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, th = () => Gm() && eh() && !Vm(), nh = () => Pm.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), rh = () => Pm.chips.length, ih = () => Pm.chips.some((e) => e.state === "preparing" || e.state === "uploading"), ah = () => Pm.chips.some((e) => e.state === "failed"), oh = !1;
function sh(e) {
	oh = !oh, Bm(oh ? e : `${e}\u00a0`);
}
var ch = (e, t) => Fm("chips", (t) => t.key === e, t), lh = (e) => Pm.chips.find((t) => t.key === e), uh = () => Ym ? `mdp:att:${Ym}` : void 0;
function dh() {
	let e = uh(), t = Nm.storage();
	if (!e || !t) return;
	let n = Pm.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function fh(e) {
	clearTimeout(Qm), Rm(e), e.length && (Qm = setTimeout(() => Rm([]), Mm));
}
var ph = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, mh = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), hh = /* @__PURE__ */ new Set([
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
]), gh = /* @__PURE__ */ new Set([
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
]), _h = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), vh = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function yh(e) {
	let t = ph(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || _h.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || vh.has(t)) return "audio can't be attached";
	if (mh.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (hh.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (gh.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !pm(e)) return "larger than the 20 MB limit";
}
var bh = (e) => pm(e) || e.type === "image/gif" || ph(e.name) === "gif" ? "image" : e.type === "application/pdf" || ph(e.name) === "pdf" ? "pdf" : "text";
function xh(e, t = {}) {
	if (!th()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - Pm.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = yh(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++Xm}`, l = t.pasted && (s.type.startsWith("image/") || pm(s)) ? vm(Nm.now(), s.type) : s.name || "file";
		qm.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: bh(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), k(() => {
		o.length && Fm("chips", (e) => [...e, ...o]), (n.length || a) && fh(n);
	}), o.length && sh(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), Sh(), a;
}
function Sh() {
	if (!Jm) return;
	if (!Zm) {
		let e = Pm.chips.find((e) => e.state === "preparing" && qm.get(e.key)?.file);
		e && Ch(e.key);
	}
	let e = [...qm.values()].filter((e) => e.running).length;
	for (let t of Pm.chips) {
		if (e >= 3) break;
		let n = qm.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (wh(t.key), e++);
	}
}
async function Ch(e) {
	let t = qm.get(e), n = lh(e);
	if (!t?.file || !n) return;
	Zm = !0;
	let r = t.file, i;
	try {
		i = await Nm.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (Zm = !1, qm.get(e) !== t) Sh();
	else {
		if (t.file = void 0, i.blob.size > 20971520) Eh(e), fh([...Lm(), `${n.name} — larger than the 20 MB limit`]), sh(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			ch(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: Nm.objectUrl(i.thumb) } : {}
			});
		}
		Sh();
	}
}
async function wh(e) {
	let t = qm.get(e), n = lh(e);
	if (!t?.prep || !n || !Jm) return;
	t.running = !0, t.ctrl = new AbortController(), ch(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await Nm.upload(Jm, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			qm.get(e) === t && ch(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			qm.get(e) === t && ch(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, qm.get(e) !== t || "aborted" in r) {
		Sh();
		return;
	}
	let i = lh(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, ch(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), dh(), sh(`${n.name} uploaded`), n.kind === "image" && !lh(e)?.thumb && Oh(e, n.id);
	} else r.unavailable && Hm(!0), r.retryable || (t.prep = void 0), ch(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), sh(`${i} failed: ${r.reason}`);
	Sh();
}
function Th(e) {
	let t = lh(e), n = qm.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !Vm() && (ch(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), sh(`${t.name} retrying`), Sh());
}
function Eh(e) {
	let t = lh(e);
	return qm.get(e)?.ctrl?.abort(), qm.delete(e), t?.thumb && Nm.revoke(t.thumb), Fm("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function Dh(e) {
	let t = Eh(e);
	t && (dh(), sh(`${t.name} removed`), Sh());
}
async function Oh(e, t, n = !1) {
	if (Jm) try {
		let r = await Jm.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && lh(e) && (Eh(e), dh());
			return;
		}
		if (!r.ok) return;
		let i = lh(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		lh(e) && !lh(e).thumb && ch(e, { thumb: Nm.objectUrl(a) });
	} catch {}
}
function kh(e, t = !1) {
	let n = 10 - Pm.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !Pm.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++Xm}`;
		return qm.set(t, {}), {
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
		Fm("chips", (e) => [...e, ...r]), dh();
		for (let e of r) (t || e.kind === "image") && Oh(e.key, e.att.id, t);
	}
}
function Ah() {
	let e = uh(), t = Nm.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && kh(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function jh(e, t) {
	Km(typeof t.upload == "function"), (Ym !== e || Jm !== t) && (Ym !== void 0 && Nh(), Ym = e, Jm = t, Ah());
}
function Mh() {
	k(() => {
		for (let e of [...Pm.chips]) Eh(e.key);
	}), dh();
}
function Nh() {
	for (let e of qm.values()) e.ctrl?.abort();
	for (let e of Pm.chips) e.thumb && Nm.revoke(e.thumb);
	qm.clear(), clearTimeout(Qm), k(() => {
		Fm("chips", []), Rm([]), Bm(""), Hm(!1), Wm(null), Km(!1);
	}), Jm = void 0, Ym = void 0, Zm = !1;
}
function Ph(e) {
	return e.state === "uploading" ? `uploading ${Fh(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var Fh = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, [Ih, Lh] = C(""), [Rh, zh] = C(!1), [Bh, Vh] = C(!1), [Hh, Uh] = C(null), [Wh, Gh] = C(null), [Kh, qh] = C(!1), [Jh, Yh] = C([]), Xh = (e) => {
	Yh((t) => t.filter((t) => t.id !== e));
}, Zh, Qh, $h = 0, eg = "", tg = null, ng, rg = (e) => {
	ng = e;
}, ig = (e, t = {}) => Qh.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), ag = () => !lg() && !!Zh?.state.prompt?.reachable, og = () => !!Zh?.state.prompt?.ops.steer, sg;
function cg(e, t) {
	Zh = e, Qh = t, sg?.(), sg = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && rh() ? n.length : 0;
		k(() => {
			Yh((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !Ih().trim() && (Lh(e.text), Vh(!1)), n.length && !r && kh(n);
		});
	}), e.onDraft((e) => {
		ug(!1), Hh() || tg !== null || (Rh() ? e.rev <= $h || (e.text === Ih() ? ($h = e.rev, eg = e.text, Vh(!1)) : Vh(!0)) : e.rev >= $h && k(() => {
			$h = e.rev, eg = e.text, Lh(e.text), Vh(!1);
		}));
	});
}
var [lg, ug] = C(!1);
function dg(e) {
	return e === 404 && (ug(!0), !0);
}
async function fg() {
	if (!Zh) return;
	let e;
	try {
		e = await ig("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		dg(e.status);
		return;
	}
	let t = await e.json();
	Hh() || k(() => {
		Ih() === eg ? ($h = t.rev, eg = t.text, Lh(t.text), Vh(!1)) : t.text === eg ? $h = t.rev : Vh(!0);
	});
}
async function pg(e = !1) {
	if (!Zh || Kh() || Hh() && !e) return;
	let t = e ? Hh().mine : Ih();
	if (e || t !== eg && tg !== t) {
		tg = t;
		try {
			let n = await ig("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? Hh().rev : $h,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? k(() => {
				$h = r.rev, eg = t, Lh(t), Uh(null), Vh(!1), Gh(null);
			}) : n.status === 409 ? k(() => {
				Lh(t), Uh({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), Vh(!1);
			}) : dg(n.status) || Gh(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			Gh("Could not save the draft: the viewer is not reachable.");
		} finally {
			tg = null;
		}
	}
}
var mg = () => pg(!0);
function hg() {
	let e = Hh();
	e && k(() => {
		$h = e.rev, eg = e.theirs, Lh(e.theirs), Uh(null), Vh(!1);
	});
}
var gg = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, _g = (e) => e.trimStart().startsWith("/");
function vg() {
	return rh() ? ah() ? "Remove or retry the failed attachment to send" : _g(Ih()) ? "Commands can't take attachments" : null : null;
}
var yg = () => !!Ih().trim() || rh() > 0, [bg, xg] = C(null);
async function Sg(e) {
	if (!Zh || Kh() || e === "steer" && !og()) return;
	let t = Ih(), n = rh();
	if (!t.trim() && !n || vg()) return;
	if (n && ih()) {
		xg(e);
		return;
	}
	xg(null);
	let r = nh();
	qh(!0), Gh(null);
	try {
		let n = await ig("submit", {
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
		n.ok ? k(() => {
			$h = i.rev ?? $h, eg = i.text ?? "", Lh(eg), Uh(null), Vh(!1), r.length && Mh();
		}) : i.reason && i.message ? Gh(String(i.message)) : Gh(`${gg[i.error] ?? `Failed (${n.status})`}${i.message ? `: ${i.message}` : ""}`);
	} catch {
		Gh("Could not send: the viewer is not reachable.");
	} finally {
		qh(!1);
	}
}
function Cg() {
	ng?.focus();
}
function wg(e, t) {
	Lh(e), ng && (ng.value !== e && (ng.value = e), ng.setSelectionRange(t, t));
}
function Tg() {
	let e = () => !!ng && document.activeElement === ng, t = () => {
		e() && (document.hidden ? pg() : fg());
	}, n = () => {
		e() && pg();
	}, r = () => {
		e() && fg();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function Eg() {
	k(() => {
		Lh(""), zh(!1), Vh(!1), Uh(null), Gh(null), qh(!1), ug(!1), Yh([]), xg(null);
	}), Nh(), sg?.(), sg = void 0, Zh = void 0, Qh = void 0, ng = void 0, $h = 0, eg = "", tg = null;
}
// src/web/conversation/asks/state.ts
var [Dg, Og] = C(!1), [kg, Ag] = C(null), [jg, Mg] = C(!1), [Ng, Pg] = C(null), [Fg, Ig] = C(null), [Lg, Rg] = C(/* @__PURE__ */ new Set()), [zg, Bg] = C(), Vg, Hg = "desktop", Ug = /* @__PURE__ */ new Map(), Wg = 1500, Gg = () => (zg()?.state.asks ?? []).filter((e) => !Lg().has(e.id)), Kg = () => {
	let e = Gg();
	return e.find((e) => e.id === Fg()) ?? e[0];
}, qg = () => ({
	i: Math.max(0, Gg().findIndex((e) => e.id === Kg()?.id)),
	n: Gg().length
});
function Jg() {
	Gg().length && (Pg(null), Og(!0));
}
function Yg(e) {
	return Gg().some((t) => t.id === e) ? (Ig(e), Jg(), !0) : !1;
}
function Xg() {
	Og(!1), Ag(null), Pg(null);
}
function Zg(e) {
	let t = Gg(), n = t[(t.findIndex((e) => e.id === Kg()?.id) + e + t.length) % t.length];
	n && (Ig(n.id), Pg(null));
}
var Qg = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function $g(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${Qg[e.by]}`;
}
function e_(e, t, n = "desktop") {
	Bg(e), Hg = n, Vg = t, E(() => {
		for (let t of e.state.asks) Ug.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = Dg() && Kg()?.id === e.id ? Ug.get(e.id) : void 0;
		Ug.delete(e.id), t && e.by !== Hg ? (Ag({
			ask: t,
			note: $g(e)
		}), setTimeout(() => {
			kg()?.ask.id === e.id && (Ag(null), Gg().length || Og(!1));
		}, Wg)) : Gg().length || Og(!1);
	});
	return () => {
		r(), Bg(void 0), Vg = void 0, Ug.clear(), Og(!1), Ag(null), Rg(/* @__PURE__ */ new Set()), Ig(null);
	};
}
var t_ = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function n_(e, t) {
	if (Vg && !jg()) {
		Mg(!0), Pg(null);
		try {
			let n = await Vg.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: Hg
				})
			});
			n.ok ? (Rg(/* @__PURE__ */ new Set([...Lg(), e.id])), Gg().length === 0 ? Xg() : Pg(null)) : Pg(t_[n.status] ?? `Failed (${n.status}).`);
		} catch {
			Pg("Could not send: the viewer is not reachable.");
		} finally {
			Mg(!1);
		}
	}
}
// src/web/conversation/steps.ts
var r_ = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, i_ = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, a_ = 0, o_ = null;
function s_() {
	a_++, o_ = null;
}
var c_ = (e, t) => [...e.querySelectorAll(r_[t])], l_ = (e) => !!e && e.dataset.ready === "true";
function u_(e, t, n) {
	o_ = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (Bn(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== a_ || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function d_(e, t, n) {
	let r = ++a_, i = ni() + 6, a = Vn();
	if (!a) return;
	let o = Math.min(Math.max(1, J() || 1), a), s = (e) => ri(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = ri(o);
	if (c && c.dataset.mounted === "true" && !l_(c) && await ii(() => l_(c), 3e3, () => r !== a_), r === a_) {
		if (l_(c)) {
			let e = c_(c, t), a = n > 0 ? e.find((e) => e !== o_ && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== o_ && e.getBoundingClientRect().top < i - 2);
			if (a) return u_(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = i_(e[s - 1], t);
			if (a === 0) continue;
			In(s, { align: "start" });
			let o = await ii(() => {
				let e = ri(s);
				return l_(e) && c_(e, t).length >= a ? e : null;
			}, 6e3, () => r !== a_);
			if (r !== a_) return;
			let c = o ?? ri(s), l = c ? c_(c, t) : [];
			if (l.length) return u_(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/shared/controls-protocol.ts
var f_ = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], p_ = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], m_ = (e) => p_.indexOf(e), h_ = (e) => e === "bypassPermissions" || e === "auto";
function g_(e, t, n, r) {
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
	let i = f_.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(m_(e), m_(t));
	return o.every((e) => m_(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var __ = {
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
}, v_ = p_, y_ = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function b_(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: y_.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: y_.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: y_.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: y_.planOnly
	};
	let o = g_(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? y_.waiting : y_.busy
	};
}
var x_ = (e) => e == null ? "" : String(e);
function S_(e) {
	let t = x_(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var C_ = "Model and effort are saved as your default for new sessions, as in the terminal.";
function w_(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return y_.busy;
		case "confirm_required": return `${t.target ? __[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? __[t.target].name : "that mode"}.${t.reported ? ` The mode is ${__[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return y_.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [T_, E_] = C(), D_, O_ = "desktop", [Q, k_] = Wt({}), [A_, j_] = C(null), M_, N_ = 8e3;
function P_(e) {
	clearTimeout(M_), j_(e), e && (M_ = setTimeout(() => j_(null), N_));
}
var F_ = () => P_(null), [I_, L_] = C(!1), [R_, z_] = C(null), [B_, V_] = C(null), H_ = () => !!R_() || !!B_();
function U_(e, t, n) {
	E_(e), D_ = t, O_ = n;
}
var W_ = () => T_()?.state.controls ?? null, G_ = () => {
	let e = W_();
	return e?.available ? e.state : void 0;
}, K_ = () => !!G_(), q_ = () => !!G_()?.turn || !!T_()?.state.index?.working, J_ = () => !!W_()?.available && q_(), Y_ = 0, X_ = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++Y_).toString(36)}`;
async function Z_(e, t) {
	if (!D_) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await D_.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": X_()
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
var Q_ = (e) => {
	e && T_()?.applyControlsState(e);
};
async function $_() {
	if (Q.stop || !J_()) return null;
	k(() => {
		k_("stop", !0), L_(!0);
	});
	let e = await Z_("stop", { from: O_ });
	return k(() => {
		k_("stop", void 0), e.ok ? (P_(null), e.body.result === "idle" && L_(!1)) : (L_(!1), P_({
			key: "stop",
			text: `Could not stop: ${w_(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function e1(e, t, n) {
	let r = e.key;
	if (Q[r] !== void 0) return !1;
	t();
	let i = await Z_("controls", {
		...e,
		from: O_
	});
	return k(() => {
		i.ok ? Q_(i.body.state) : Q_(i.state), k_(r, void 0), i.ok ? P_(null) : P_({
			key: r,
			text: w_(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function t1(e, t = !1) {
	let n = G_()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : e1({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => k_("mode", {
		from: n,
		to: e
	}), e);
}
var n1 = (e) => e1({
	key: "model",
	value: e
}, () => k_("model", e)), r1 = (e) => e1({
	key: "effort",
	value: e
}, () => k_("effort", e)), i1 = (e) => e1({
	key: "thinking",
	value: e
}, () => k_("thinking", e));
function a1(e, t) {
	return !K_() || e === "mode" && G_().mode.switchable === "no" ? !1 : (V_(null), z_({
		kind: e,
		anchor: t
	}), !0);
}
var o1 = () => {
	z_(null);
}, s1 = [], c1 = (e) => {
	s1.push(e);
};
function l1() {
	for (let e of s1) e();
	k(() => {
		k_(Jt({})), P_(null), L_(!1), z_(null), V_(null), E_(void 0);
	}), D_ = void 0, O_ = "desktop";
}
// src/web/conversation/keys.ts
var u1 = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, d1 = 1700, f1 = 2400, p1 = 84, m1 = 0, h1 = !1, g1 = 0, _1 = 0, v1 = null, y1 = 0, b1 = 0, x1 = 0, S1 = [], C1 = () => document.documentElement.scrollHeight - window.innerHeight;
function w1(e) {
	let t = e + y1, n = Math.round(t);
	y1 = t - n, n !== 0 && (Bn(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function T1(e) {
	b1 = 0;
	let t = Math.min(.05, Math.max(.001, (e - x1) / 1e3));
	if (x1 = e, m1) {
		g1 = Math.min(d1, g1 + f1 * t);
		let e = g1 * t;
		h1 || (e = Math.min(e, _1)), _1 = Math.max(0, _1 - e), w1(m1 * e), !h1 && _1 <= 0 && (m1 = 0, g1 = 0);
	}
	if (v1 !== null) {
		let e = v1 - window.scrollY;
		w1(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(v1 - window.scrollY) < 1 && (v1 = null);
	}
	(m1 || v1 !== null) && (b1 = requestAnimationFrame(T1));
}
function E1() {
	b1 ||= (x1 = performance.now(), requestAnimationFrame(T1));
}
function D1() {
	m1 = 0, h1 = !1, g1 = 0, _1 = 0, v1 = null, y1 = 0, S1.length = 0, cancelAnimationFrame(b1), b1 = 0;
}
function O1(e, t) {
	S1.includes(e) || S1.push(e), m1 === t && h1 || (g1 = 0, y1 = 0), m1 = t, h1 = !0, _1 = p1, v1 = null, E1();
}
function k1(e) {
	let t = S1.indexOf(e);
	if (t < 0) return;
	S1.splice(t, 1);
	let n = S1.at(-1);
	n ? m1 = n === "j" ? 1 : -1 : h1 = !1;
}
function A1(e) {
	m1 = 0, h1 = !1, v1 = Math.min(Math.max(0, (v1 ?? window.scrollY) + e), Math.max(0, C1())), E1();
}
function j1() {
	let e = J();
	e && ((ri(e)?.getBoundingClientRect().top ?? 0) < ei() + 6 - 4 ? In(e, { align: "start" }) : e > 1 && In(e - 1, { align: "start" }));
}
function M1() {
	let e = J();
	e && (e >= Vn() ? Ln() : In(e + 1, { align: "start" }));
}
var N1 = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, P1 = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function F1(e) {
	let t = (t) => {
		if (t.isComposing || ln() || Dg() || H_()) return;
		if (u1(t)) {
			t.preventDefault(), J_() && $_();
			return;
		}
		if (ba()) {
			if (t.ctrlKey || t.metaKey || t.altKey || N1(t.target)) return;
			t.key === "w" && !t.repeat && (t.preventDefault(), Fr());
			return;
		}
		if (Y()) {
			if (t.ctrlKey || t.metaKey || t.altKey || N1(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Fr()) : t.key === "F" && !t.repeat && (t.preventDefault(), pn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), Ni();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || N1(t.target) || t.key === " " && P1(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || s_(), i) {
			case "h":
			case "ArrowLeft":
				r(), D1(), j1();
				break;
			case "l":
			case "ArrowRight":
				r(), D1(), M1();
				break;
			case "j":
				r(), O1("j", 1);
				break;
			case "k":
				r(), O1("k", -1);
				break;
			case "d":
				r(), A1(window.innerHeight / 2);
				break;
			case "u":
				r(), A1(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - ni() - 24);
				A1(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), D1(), In(1, { align: "start" }));
				break;
			case "G":
				n && (r(), D1(), Ln());
				break;
			case "t":
				n && (r(), $t(!Qt()));
				break;
			case "f":
				n && (r(), D1(), zn());
				break;
			case "e":
				n && (r(), cn());
				break;
			case "w":
				n && (r(), Fr());
				break;
			case "F":
				n && (r(), pn());
				break;
			case "H":
				n && (r(), zr());
				break;
			case "a":
				n && Gg().length && (r(), Jg());
				break;
			case "i":
				n && (r(), Cg());
				break;
			case "c":
				n && wa(e.state) && (r(), D1(), Ta());
				break;
			case "m":
				n && K_() && (r(), a1("mode", En().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && K_() && (r(), a1("model", En().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), Ni());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && d_(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && d_(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && d_(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && d_(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "Escape": mn() && (r(), Pi());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && k1(e.key);
	}, r = () => {
		v1 = null, s_();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", D1), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", D1), () => {
		D1(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", D1), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", D1);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var I1 = /*#__PURE__*/ H("<span class=ctl-spin aria-hidden=true>"), L1 = /*#__PURE__*/ H("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), R1 = /*#__PURE__*/ H("<span data-testid=mode-chip><span class=ctl-chip-text>"), z1 = /*#__PURE__*/ H("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), B1 = /*#__PURE__*/ H("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), V1 = /*#__PURE__*/ H("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), H1 = /*#__PURE__*/ H("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function U1(e) {
	return V(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return L(ss, { size: t });
			case "acceptEdits": return L(ls, { size: t });
			case "auto": return L(us, { size: t });
			case "bypassPermissions": return L(ds, { size: t });
			default: return L(cs, { size: t });
		}
	});
}
var W1 = () => Q.mode?.from ?? G_().mode.value, G1 = (e) => e.preventDefault(), K1 = (e, t) => {
	R_()?.kind === e ? z_(null) : a1(e, t);
};
function q1(e) {
	let t = () => __[W1()], n = (t) => e.short ? __[t].short : __[t].name, r = () => Q.mode ? `${n(Q.mode.from)} → ${n(Q.mode.to)}` : n(W1()), i = () => G_().mode.switchable === "no";
	return L(z, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = R1(), n = e.firstChild;
				return q(e, L(U1, { get mode() {
					return W1();
				} }), n), q(n, r), T((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = W1(), a = y_.no;
					return r !== n.e && Qe(e, n.e = r), i !== n.t && W(e, "data-mode", n.t = i), a !== n.a && W(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = L1(), n = e.firstChild;
			return e.$$click = (e) => K1("mode", e.currentTarget), e.$$mousedown = G1, e.$$pointerdown = G1, q(e, L(U1, { get mode() {
				return W1();
			} }), n), q(n, r), q(e, L(z, {
				get when() {
					return Q.mode;
				},
				get fallback() {
					return L(fs, {});
				},
				get children() {
					return I1();
				}
			}), null), T((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!Q.mode, a = W1(), o = R_()?.kind === "mode", s = Q.mode ? "true" : void 0, c = `Permission mode: ${Q.mode ? `switching from ${__[Q.mode.from].name} to ${__[Q.mode.to].name}` : t().name}`;
				return r !== n.e && Qe(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && W(e, "data-mode", n.a = a), o !== n.o && W(e, "aria-expanded", n.o = o), s !== n.i && W(e, "aria-busy", n.i = s), c !== n.n && W(e, "aria-label", n.n = c), n;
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
function J1() {
	let e = () => G_(), t = () => !!e().effort.pending && e().effort.pending !== x_(e().effort.value), n = () => Q.model !== void 0 || Q.effort !== void 0 || Q.thinking !== void 0;
	return (() => {
		var r = V1(), i = r.firstChild;
		return r.$$click = (e) => K1("model", e.currentTarget), r.$$mousedown = G1, r.$$pointerdown = G1, q(i, () => S_(e())), q(r, L(z, {
			get when() {
				return t();
			},
			get children() {
				var e = z1();
				return q(e, L(ps, {})), e;
			}
		}), null), q(r, L(z, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = B1();
				return q(e, L(hs, {})), e;
			}
		}), null), q(r, L(z, {
			get when() {
				return n();
			},
			get fallback() {
				return L(fs, {});
			},
			get children() {
				return I1();
			}
		}), null), T((i) => {
			var a = !!n(), o = R_()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${S_(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && W(r, "aria-expanded", i.t = o), s !== i.a && W(r, "aria-busy", i.a = s), c !== i.o && W(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function Y1() {
	let e = () => __[W1()];
	return (() => {
		var t = H1(), n = t.firstChild;
		return t.$$click = (e) => K1("mode", e.currentTarget), t.$$mousedown = G1, t.$$pointerdown = G1, q(n, L(U1, {
			get mode() {
				return W1();
			},
			size: 14
		})), T((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!Q.mode, a = W1(), o = G_().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && Qe(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && W(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && W(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
U([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var X1 = /*#__PURE__*/ H("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), Z1 = /*#__PURE__*/ H("<kbd>"), Q1 = /*#__PURE__*/ H("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span>"), $1 = (e) => e ? "⌘." : "Ctrl+.";
function e0(e) {
	let t = (e) => e.preventDefault();
	return L(z, {
		get when() {
			return J_();
		},
		get children() {
			return L(z, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = Q1(), r = n.firstChild;
						return n.$$click = () => void $_(), n.$$mousedown = t, q(n, L(os, {}), r), q(r, () => I_() ? "Stopping…" : "Stop"), q(n, L(z, {
							get when() {
								return !I_();
							},
							get children() {
								var t = Z1();
								return q(t, () => $1(e.isMac)), t;
							}
						}), null), T((t) => {
							var r = I_(), i = I_() ? "true" : void 0, a = `Stop Claude's turn (${$1(e.isMac)})`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && W(n, "aria-busy", t.t = i), a !== t.a && W(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = X1(), n = e.firstChild;
					return e.$$click = () => void $_(), e.$$mousedown = t, e.$$pointerdown = t, q(n, L(os, { size: 14 })), T((t) => {
						var n = I_(), r = I_() ? "true" : void 0, i = I_() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && W(e, "aria-busy", t.t = r), i !== t.a && W(e, "aria-label", t.a = i), t;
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
U([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var t0 = /*#__PURE__*/ H("<div class=ctl-backdrop data-testid=ctl-backdrop>"), n0 = /*#__PURE__*/ H("<div role=menu tabindex=-1>"), r0 = !1, i0 = () => En().querySelector(".composer textarea");
function a0(e, t) {
	r0 ? (r0 = !1, Cg()) : s0(e, t)?.focus();
}
var o0 = (e) => [...e.querySelectorAll("[data-item]")];
function s0(e, t) {
	return t?.isConnected ? t : En().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function c0(e) {
	let t, n = R_()?.anchor, r = (t) => {
		o1(), (t || r0) && a0(e.kind, n);
	}, i = () => {
		if (Jn() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - i.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(i.left - r.left, window.innerWidth - 8 - a - r.left)))}px`;
	};
	if (Jn()) {
		let e = i0();
		r0 = !!e && document.activeElement === e, r0 && e.blur();
	} else r0 = !1;
	M(() => {
		i();
		let e = o0(t);
		(e.find((e) => e.getAttribute("aria-checked") === "true") ?? e[0] ?? t).focus();
		let a = (e) => {
			let i = e.target;
			t.contains(i) || n?.contains(i) || i.classList?.contains("ctl-backdrop") || r(!1);
		};
		document.addEventListener("pointerdown", a, !0), window.addEventListener("resize", i), N(() => {
			document.removeEventListener("pointerdown", a, !0), window.removeEventListener("resize", i);
		});
	});
	let a = (e) => {
		e.stopPropagation();
		let n = o0(t), i = n.indexOf(document.activeElement), a = (t) => {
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
	return [L(z, {
		get when() {
			return Jn();
		},
		get children() {
			var e = t0();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = n0();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? K(r, n) : t = n, q(n, () => e.children), T((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && Qe(n, t.e = r), i !== t.t && W(n, "aria-label", t.t = i), a !== t.a && W(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
U(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var l0 = /*#__PURE__*/ H("<span class=ctl-opt-check>"), u0 = /*#__PURE__*/ H("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), d0 = /*#__PURE__*/ H("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), f0 = /*#__PURE__*/ H("<div class=ctl-group-title>Permission mode"), p0 = /*#__PURE__*/ H("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), m0 = /*#__PURE__*/ H("<span class=ctl-confirm-session>"), h0 = /*#__PURE__*/ H("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function g0(e) {
	let t = () => G_(), n = () => b_(t(), e.mode, !!Q.mode), r = () => __[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = u0(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, W(t, "aria-describedby", a), q(o, L(U1, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), W(s, "id", a), q(c, () => r().name), q(l, () => r().desc), q(s, L(z, {
			get when() {
				return n().reason ?? (e.unseen ? y_.unseen : void 0);
			},
			children: (e) => (() => {
				var t = d0();
				return q(t, e), t;
			})()
		}), null), q(t, L(z, {
			get when() {
				return i();
			},
			get children() {
				var e = l0();
				return q(e, L(ms, {})), e;
			}
		}), null), T((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && Qe(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && W(t, "data-testid", a.o = l), u !== a.i && W(t, "aria-checked", a.i = u), d !== a.n && W(t, "aria-disabled", a.n = d), a;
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
function _0() {
	let e = () => G_(), t = () => v_.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => v_.filter((e) => !t().includes(e)), r = R_()?.anchor, i = (t) => {
		t === e().mode.value ? (o1(), a0("mode", r)) : h_(t) ? (o1(), V_(t)) : (o1(), a0("mode", r), t1(t));
	};
	return [
		f0(),
		L(R, {
			get each() {
				return t();
			},
			children: (e) => L(g0, {
				mode: e,
				pick: i
			})
		}),
		L(z, {
			get when() {
				return n().length;
			},
			get children() {
				return [p0(), L(R, {
					get each() {
						return n();
					},
					children: (e) => L(g0, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var v0 = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function y0(e) {
	let t = B_(), n = __[t], r, i, a = (e) => {
		V_(null), a0("mode"), e && t1(t, !0);
	};
	M(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return N(() => {
		B_() === t && V_(null);
	}), L(ht, {
		get mount() {
			return En();
		},
		get children() {
			var s = h0(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), q(l, L(U1, {
				mode: t,
				size: 16
			}), u), q(l, () => n.name.toLowerCase(), d), q(f, L(z, {
				get when() {
					return e.title;
				},
				get children() {
					var t = m0();
					return q(t, () => e.title), t;
				}
			}), null), q(f, () => v0[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? K(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? K(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), q(m, () => n.short, null), T(() => Qe(l, n.cls)), s;
		}
	});
}
U([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var b0 = /*#__PURE__*/ H("<span class=ctl-opt-desc>"), x0 = /*#__PURE__*/ H("<span class=ctl-opt-reason>"), S0 = /*#__PURE__*/ H("<span class=ctl-spin aria-hidden=true>"), C0 = /*#__PURE__*/ H("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), w0 = /*#__PURE__*/ H("<span class=ctl-opt-check>"), T0 = /*#__PURE__*/ H("<div class=ctl-group-title id=ctl-g-model>Model"), E0 = /*#__PURE__*/ H("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), D0 = /*#__PURE__*/ H("<span class=ctl-group-note> · now "), O0 = /*#__PURE__*/ H("<div class=ctl-group-title id=ctl-g-effort>Effort"), k0 = /*#__PURE__*/ H("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), A0 = /*#__PURE__*/ H("<div class=ctl-foot data-testid=model-default-note>"), j0 = /*#__PURE__*/ H("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), M0 = /*#__PURE__*/ H("<div class=ctl-group-title>Thinking"), N0 = /*#__PURE__*/ H("<span class=ctl-opt-reason data-testid=thinking-locked>"), P0 = /*#__PURE__*/ H("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), F0 = /*#__PURE__*/ H("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function I0(e) {
	return (() => {
		var t = C0(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, q(r, () => e.label), q(n, L(z, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = b0();
				return q(t, () => e.sub), t;
			}
		}), null), q(n, L(z, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = x0();
				return q(t, () => e.reason), t;
			}
		}), null), q(t, L(z, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return L(z, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = w0();
						return q(e, L(ms, {})), e;
					}
				});
			},
			get children() {
				return S0();
			}
		}), null), T((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && W(t, "data-testid", n.a = a), o !== n.o && W(t, "aria-checked", n.o = o), s !== n.i && W(t, "aria-disabled", n.i = s), c !== n.n && W(t, "aria-busy", n.n = c), n;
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
function L0() {
	let e = () => G_(), t = () => e().effort.pending && e().effort.pending !== x_(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		T0(),
		(() => {
			var t = E0();
			return q(t, L(R, {
				get each() {
					return e().model.options;
				},
				children: (t) => L(I0, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return V(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || Q.model !== void 0;
					},
					get reason() {
						return V(() => !!e().model.locked)() ? y_.locked : void 0;
					},
					get busy() {
						return Q.model === t;
					},
					onPick: () => {
						t !== e().model.value && n1(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = O0();
			return r.firstChild, q(r, L(z, {
				get when() {
					return n();
				},
				get children() {
					var t = D0();
					return t.firstChild, q(t, () => String(e().effort.value), null), t;
				}
			}), null), q(r, L(z, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = j0(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, q(n, () => x_(e().effort.value) || "—", r), q(n, t, i), q(n, L(ps, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = k0();
			return q(n, L(R, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => L(I0, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return Q.effort !== void 0;
					},
					get busy() {
						return Q.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && r1(n);
					}
				})
			})), n;
		})(),
		L(z, {
			get when() {
				return e().thinking;
			},
			children: (e) => [M0(), (() => {
				var t = P0(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && Q.thinking === void 0 && i1(!e().value);
				}, q(r, () => e().value ? "on" : "off", null), q(n, L(z, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = N0();
						return q(e, () => y_.locked), e;
					}
				}), null), q(t, L(z, {
					get when() {
						return Q.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = F0();
							return T(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return S0();
					}
				}), null), T((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || Q.thinking !== void 0 ? "true" : void 0, o = Q.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && W(t, "aria-checked", n.t = i), a !== n.a && W(t, "aria-disabled", n.a = a), o !== n.o && W(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = A0();
			return q(e, C_), e;
		})()
	];
}
U(["click"]);
function R0(e, t, n = 50) {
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
function z0(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function B0(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function V0(e, t = Date.now) {
	let [n, r] = C([]), [i, a] = C(!1), o = "", s = -1e400, c = -1e400, l, u = 0, d = async () => {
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
function H0(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function U0(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function W0(e, t, n = !1) {
	let { name: r, dir: i } = U0(e, n), a = t.replace(/^"/, ""), o = H0(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = H0(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function G0(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function K0(e, t, n, r, i = !0) {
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
var q0 = (e, t, n) => K0(e, 0, t, `/${n}`);
function J0(e, t, n, r, i) {
	return i ? K0(e, t, n, G0(r, !0, !0), !1) : K0(e, t, n, G0(r));
}
var Y0 = 3e4;
function X0(e) {
	let t = e.now ?? Date.now, [n, r] = C(null), [i, a] = C(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < Y0;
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
var Z0 = /\s/;
function Q0(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !Z0.test(e[r]);) r++;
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
		if (r > 0 && !Z0.test(e[r - 1])) continue;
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
	for (; r > 0 && !Z0.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !Z0.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
var $0 = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from, ev, tv = V0(() => ev), nv = X0({ transport: () => ev }), [rv, iv] = C(null), [av, ov] = C(null), [sv, cv] = C(0);
function lv(e) {
	ev = e;
}
var uv = () => K_(), { rows: dv, open: fv, fileResult: pv } = x(() => {
	let e = D(() => rv()?.kind === "file" ? nv.result() : null), t = D(() => {
		let t = rv();
		return !t || !uv() ? [] : t.kind === "command" ? R0(tv.list(), t.query).map((e) => ({
			kind: "command",
			c: e
		})) : (e()?.items ?? []).map((e) => ({
			kind: "file",
			item: e
		}));
	});
	return {
		rows: t,
		open: D(() => {
			let n = rv();
			return !n || !uv() || $0(n, av()) ? !1 : n.kind === "command" ? t().length > 0 : !!e() && !nv.unavailable();
		}),
		fileResult: e
	};
}), mv = fv, hv = () => rv()?.kind ?? null, gv = () => !!pv()?.truncated, _v = () => rv()?.kind === "file" ? rv().query : "";
function vv(e, t) {
	let n = t === null || !uv() ? null : Q0(e, t), r = rv();
	n ? (k(() => {
		$0(n, av()) || ov(null), r && r.kind === n.kind && r.query === n.query || cv(0), iv(n);
	}), n.kind === "command" ? tv.ensure(!r || r.kind !== "command") : $0(r, n) || nv.clear(), n.kind !== "command" && ($0(n, av()) || r && r.kind === "file" && r.query === n.query && r.from === n.from || nv.query(n.query))) : (k(() => {
		iv(null), ov(null);
	}), nv.cancel());
}
function yv(e) {
	if (!uv()) return null;
	let t = B0(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (tv.ensure(), tv.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	tv.ensure();
	let n = tv.find(t);
	return n ? {
		name: t,
		entry: n
	} : tv.loaded() ? { name: t } : null;
}
function bv(e) {
	let t = dv().length;
	t && cv((n) => (n + e + t) % t);
}
function xv() {
	ov(rv()), nv.cancel();
}
function Sv(e, t = sv()) {
	let n = rv(), r = dv()[t];
	if (n && r) return r.kind === "command" ? q0(e, n.to, r.c.name) : J0(e, n.from, n.to, r.item.path, r.item.dir);
}
function Cv() {
	if (!fv()) return "";
	let e = dv().length;
	return hv() === "command" ? `${e} command${e === 1 ? "" : "s"}` : e ? `${e} file${e === 1 ? "" : "s"}` : "No files match";
}
function wv() {
	k(() => {
		iv(null), ov(null), cv(0);
	}), nv.reset(), tv.reset(), ev = void 0;
}
c1(wv);
// src/web/conversation/complete/CompleteList.tsx
var Tv = /*#__PURE__*/ H("<b class=cl-mark>"), Ev = /*#__PURE__*/ H("<span class=cl-name data-testid=cl-name>"), Dv = /*#__PURE__*/ H("<span class=cl-dir data-testid=cl-dir><bdi>"), Ov = /*#__PURE__*/ H("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), kv = /*#__PURE__*/ H("<div class=cl-empty data-testid=complete-empty>No files match"), Av = /*#__PURE__*/ H("<div class=cl-foot data-testid=complete-truncated>Not every file is indexed in this workspace"), jv = /*#__PURE__*/ H("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), Mv = /*#__PURE__*/ H("<div role=option class=cl-row data-testid=complete-row>"), Nv = /*#__PURE__*/ H("<span class=cl-name data-testid=cl-name>/"), Pv = /*#__PURE__*/ H("<span class=cl-desc data-testid=cl-desc>"), Fv = /*#__PURE__*/ H("<span class=cl-tag data-testid=cl-source>"), Iv = /*#__PURE__*/ H("<div class=sr-only aria-live=polite data-testid=complete-live>"), Lv = "cl-list", Rv = (e) => `cl-opt-${e}`, zv = {
	desktop: 32,
	phone: 44
}, Bv = {
	desktop: 8,
	phone: 4.5
}, Vv = 640;
function Hv(e) {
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
	return L(R, {
		get each() {
			return t();
		},
		children: (e) => e.m ? (() => {
			var t = Tv();
			return q(t, () => e.t), t;
		})() : V(() => e.t)
	});
}
function Uv(e) {
	let t = () => W0(e.item.path, _v(), e.item.dir);
	return [
		(() => {
			var e = Ev();
			return q(e, L(Hv, {
				get text() {
					return t().name;
				},
				get at() {
					return t().nameMarks;
				}
			})), e;
		})(),
		L(z, {
			get when() {
				return t().dir;
			},
			get children() {
				var e = Dv();
				return q(e.firstChild, L(Hv, {
					get text() {
						return t().dir;
					},
					get at() {
						return t().dirMarks;
					}
				})), e;
			}
		}),
		L(z, {
			get when() {
				return e.item.edited;
			},
			get children() {
				return Ov();
			}
		})
	];
}
function Wv(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, Vv))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - ei() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(zv[s], Math.min(zv[s] * Bv[s] + 8, o))}px`;
	};
	M(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), N(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), E(() => {
		let e = sv();
		mv() && queueMicrotask(() => t?.querySelector(`#${Rv(e)}`)?.scrollIntoView({ block: "nearest" }));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = jv();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? K(r, n) : t = n, q(n, L(R, {
			get each() {
				return dv();
			},
			children: (t, n) => (() => {
				var r = Mv();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => cv(n())), r.$$mousedown = i, r.$$pointerdown = i, q(r, L(z, {
					get when() {
						return V(() => t.kind === "command")() && t.c;
					},
					get fallback() {
						return L(Uv, { get item() {
							return t.item;
						} });
					},
					children: (e) => [
						(() => {
							var t = Nv();
							return t.firstChild, q(t, () => e().name, null), t;
						})(),
						(() => {
							var t = Pv();
							return q(t, () => e().description), t;
						})(),
						L(z, {
							get when() {
								return z0(e());
							},
							get children() {
								var t = Fv();
								return q(t, () => z0(e())), t;
							}
						})
					]
				})), T((e) => {
					var i = Rv(n()), a = sv() === n(), o = !!(t.kind === "file" && t.item.dir), s = sv() === n() ? "true" : "false", c = t.kind === "command" ? t.c.name : t.item.path, l = t.kind === "command" ? `/${t.c.name}, ${t.c.description}${z0(t.c) ? `, ${z0(t.c)}` : ""}` : `${t.item.path}${t.item.dir ? "/" : ""}${t.item.dir ? ", folder" : ""}${t.item.edited ? ", edited" : ""}`;
					return i !== e.e && W(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && W(r, "aria-selected", e.o = s), c !== e.i && W(r, "data-value", e.i = c), l !== e.n && W(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), q(n, L(z, {
			get when() {
				return V(() => hv() === "file")() && !dv().length;
			},
			get children() {
				return kv();
			}
		}), null), q(n, L(z, {
			get when() {
				return V(() => hv() === "file")() && gv();
			},
			get children() {
				return Av();
			}
		}), null), T((e) => {
			var t = hv() === "file", r = hv() === "command" ? "Commands" : "Files";
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && W(n, "aria-label", e.t = r), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
function Gv() {
	return (() => {
		var e = Iv();
		return q(e, Cv), e;
	})();
}
U([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachmentTray.tsx
var Kv = /*#__PURE__*/ H("<span class=atc-pct>%"), qv = /*#__PURE__*/ H("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), Jv = /*#__PURE__*/ H("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), Yv = /*#__PURE__*/ H("<img class=atc-img alt>"), Xv = /*#__PURE__*/ H("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), Zv = /*#__PURE__*/ H("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), Qv = /*#__PURE__*/ H("<span class=atc-bar><span>"), $v = /*#__PURE__*/ H("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), ey = /*#__PURE__*/ H("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), ty = /*#__PURE__*/ H("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), ny = (e) => e.preventDefault();
function ry(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = qv(), r = n.firstChild.firstChild.nextSibling;
		return q(n, L(z, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = Kv();
				return q(t, () => Fh(e.c), t.firstChild), t;
			}
		}), null), T((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - Fh(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && W(r, "stroke-dasharray", i.t = o), s !== i.a && W(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function iy(e) {
	let t = xt(), [n, r] = C(0), i, a = D(() => Math.max(0, Math.min(n(), Im().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = Im()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		Dh(n.key), r && queueMicrotask(() => {
			Im().length ? s(t < Im().length ? t : Im().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : Im().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => Im().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		Lf({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = Jv();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? K(t, e) : i = e, q(e, L(R, {
			get each() {
				return Im();
			},
			children: (e, t) => {
				let n = () => Qd(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = Zv(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = ny, q(s, L(z, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = $v(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return q(t, L(ys, { get kind() {
									return e.kind;
								} }), r), q(a, () => n().head), q(s, () => n().tail), q(c, () => Zd(e), l), q(c, () => Xd(e.size), null), q(t, L(z, {
									get when() {
										return o();
									},
									get children() {
										var t = Qv(), n = t.firstChild;
										return T((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? Fh(e) : 30}%`;
											return i !== r.e && t.classList.toggle("spin", r.e = i), a !== r.t && tt(n, "width", r.t = a), r;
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
								var t = Yv();
								return W(t, "draggable", !1), T(() => W(t, "src", e.thumb)), t;
							})(), L(z, {
								get when() {
									return o();
								},
								get children() {
									return L(ry, { c: e });
								}
							})];
						}
					})), q(a, L(z, {
						get when() {
							return V(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = Xv();
							return t.$$click = () => Th(e.key), t.$$mousedown = ny, q(t, L(_s, { get size() {
								return e.thumb ? 18 : 14;
							} })), T((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && W(t, "tabindex", n.e = r), a !== n.t && W(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = ny, q(l, L(vs, {})), T((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${$d(e)}, ${Ph(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
						return t.e = $e(a, n, t.e), r !== t.t && W(a, "data-state", t.t = r), o !== t.a && W(a, "data-name", t.a = o), c !== t.o && W(s, "tabindex", t.o = c), u !== t.i && W(s, "aria-label", t.i = u), d !== t.n && W(s, "title", t.n = d), f !== t.s && W(l, "tabindex", t.s = f), p !== t.h && W(l, "aria-label", t.h = p), t;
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
function ay() {
	let e = () => Im().filter((e) => e.state === "failed");
	return [L(R, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = ey();
			return q(t, () => e.name, t.firstChild), q(t, () => e.reason, null), t;
		})()
	}), L(R, {
		get each() {
			return Lm();
		},
		children: (e) => (() => {
			var t = ty();
			return q(t, e), t;
		})()
	})];
}
U([
	"keydown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachButton.tsx
var oy = /*#__PURE__*/ H("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), sy = (e) => e.preventDefault(), cy = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function ly(e) {
	let t;
	return (() => {
		var n = oy(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = sy, q(r, L(gs, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && xh(t);
		});
		var a = t;
		return typeof a == "function" ? K(a, i) : t = i, T(() => W(i, "accept", e.phone ? cy : void 0)), n;
	})();
}
U(["mousedown", "click"]);
// src/web/conversation/attachments/intake.ts
var uy = (e) => !!e && [...e.types].includes("Files");
function dy(e) {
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
function fy(e) {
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
var py = /*#__PURE__*/ H("<div class=composer-queue data-testid=composer-queued>"), my = /*#__PURE__*/ H("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), hy = /*#__PURE__*/ H("<div class=composer-queue data-testid=composer-unsent>"), gy = /*#__PURE__*/ H("<span class=queue-more data-testid=queued-more>+"), _y = /*#__PURE__*/ H("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), vy = /*#__PURE__*/ H("<span class=queue-att role=img data-testid=queued-attachments>"), yy = /*#__PURE__*/ H("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), by = /*#__PURE__*/ H("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), xy = /*#__PURE__*/ H("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), Sy = /*#__PURE__*/ H("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), Cy = /*#__PURE__*/ H("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), wy = /*#__PURE__*/ H("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), Ty = /*#__PURE__*/ H("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), Ey = /*#__PURE__*/ H("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), Dy = /*#__PURE__*/ H("<div class=sr-only aria-live=polite data-testid=attach-live>"), Oy = /*#__PURE__*/ H("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), ky = /*#__PURE__*/ H("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), Ay = /*#__PURE__*/ H("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), jy = /*#__PURE__*/ H("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), My = /*#__PURE__*/ H("<div class=composer data-testid=composer><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), Ny = /*#__PURE__*/ H("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), Py = /Mac|iPhone|iPad/.test(navigator.platform);
function Fy(e) {
	let t = xt(), n = Gn();
	return cg(e.session, t), U_(e.session, t, n() === "phone" ? "phone" : "desktop"), lv(t), jh(e.session.id, t), E(() => $m(e.session.state.index?.protocol)), L(z, {
		get when() {
			return ag() || K_() || J_();
		},
		get children() {
			return L(Vy, {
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
var Iy = 400, Ly = 2;
function Ry(e) {
	let [t, n] = C(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	E(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, Iy));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), N(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return E(() => e.onWaiting(i().length)), [L(z, {
		get when() {
			return i().length;
		},
		get children() {
			var e = py();
			return q(e, L(R, {
				get each() {
					return i().slice(0, Ly);
				},
				children: (e, t) => (() => {
					var n = _y(), r = n.firstChild;
					return r.firstChild, q(r, L(z, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = vy();
							return q(t, L(gs, { size: 11 }), null), q(t, e, null), T(() => W(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), q(r, () => e.preview, null), q(n, L(z, {
						get when() {
							return V(() => t() === 1)() && i().length > Ly;
						},
						get children() {
							var e = gy();
							return e.firstChild, q(e, () => i().length - Ly, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), L(z, {
		get when() {
			return Jh().length;
		},
		get children() {
			var e = hy();
			return q(e, L(R, {
				get each() {
					return Jh().slice(-2);
				},
				children: (e) => (() => {
					var t = yy(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return q(n, () => e.reason, null), q(n, (() => {
						var t = V(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), q(n, (() => {
						var t = V(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => Xh(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), q(e, L(z, {
				get when() {
					return Jh().length > Ly;
				},
				get children() {
					var e = my(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, q(t, () => Jh().length - Ly, n), e;
				}
			}), null), e;
		}
	})];
}
function zy() {
	return [
		L(z, {
			get when() {
				return Hh();
			},
			children: (e) => (() => {
				var t = Sy(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return q(i, () => e().mine), q(a, () => e().theirs), o.$$click = () => void mg(), G(s, "click", hg, !0), t;
			})()
		}),
		L(z, {
			get when() {
				return V(() => !!Bh())() && !Hh();
			},
			get children() {
				return by();
			}
		}),
		L(z, {
			get when() {
				return Wh();
			},
			get children() {
				var e = xy();
				return q(e, Wh), e;
			}
		}),
		L(z, {
			get when() {
				return A_();
			},
			children: (e) => (() => {
				var t = Cy(), n = t.firstChild, r = n.nextSibling;
				return q(n, () => e().text), G(r, "click", F_, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function By(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function Vy(e) {
	let [t, n] = C(0), r, i, a = () => ag(), o = () => {
		if (!i) return;
		let t;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, n = r?.querySelector(".composer-tray")?.offsetHeight ?? 0, a = r ? r.offsetHeight - i.offsetHeight : 0;
			t = Math.max(36, Math.min(e * .4 - n, e * 2 / 3 - a));
		} else t = window.innerHeight / 3;
		i.style.height = "auto", i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	E(() => {
		e.phone && N(By(() => queueMicrotask(o)));
	}), E(() => {
		Ih(), Rh(), rh(), queueMicrotask(o);
	}), E(() => {
		J_() || L_(!1);
	}), E(() => {
		K_() || (z_(null), V_(null));
	});
	let s = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), gn() && Ln();
	});
	M(() => s.observe(r)), N(() => {
		s.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let c = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		vv(i.value, e);
	}, l = (e) => {
		if (!i) return;
		let t = Sv(i.value, e);
		t && (wg(t.text, t.caret), o(), c());
	}, u = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), d = (e) => {
		if (!e.isComposing) {
			if (u1(e)) e.preventDefault(), e.stopPropagation(), $_();
			else {
				if (mv() && !e.altKey && !e.metaKey && !e.ctrlKey) {
					if (e.key === "ArrowDown" || e.key === "ArrowUp") {
						e.preventDefault(), bv(e.key === "ArrowDown" ? 1 : -1);
						return;
					}
					if (e.key === "Enter" && !e.shiftKey || e.key === "Tab" && !e.shiftKey) {
						e.preventDefault(), l();
						return;
					}
					if (e.key === "Escape") {
						e.preventDefault(), e.stopPropagation(), xv();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), pg(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), Sg("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), og() && Sg("steer"));
			}
		}
	}, f = async (t) => {
		await Sg(t), !e.phone || Wh() || Ih() || rh() || bg() || (i?.blur(), Ln());
	};
	E(() => {
		let e = bg();
		e && (ah() || !yg() || !a() ? xg(null) : ih() || (xg(null), queueMicrotask(() => void f(e))));
	});
	let p = () => a() ? vg() : null, m = (t) => {
		if (e.phone || !th()) return;
		let n = dy(t.clipboardData);
		n && (t.preventDefault(), xh(n, { pasted: !0 }));
	}, h = Py ? "⌘" : "Ctrl", g = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", _ = () => a() ? yv(Ih()) : null, v = () => !!_()?.entry;
	return (() => {
		var s = My(), y = s.firstChild, b = y.firstChild, x = b.nextSibling, S = r;
		return typeof S == "function" ? K(S, s) : r = s, q(s, L(zy, {}), y), q(s, L(z, {
			get when() {
				return V(() => !(!_() || _().entry))() && !mv();
			},
			get children() {
				var e = wy(), t = e.firstChild;
				return t.firstChild, q(t, () => _().name, null), e;
			}
		}), y), q(s, L(z, {
			get when() {
				return V(() => !!(e.phone && Rh() && v()))() && !mv();
			},
			get children() {
				var e = Ty();
				return q(e, () => _().entry.description), e;
			}
		}), y), q(s, L(Ry, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), y), q(s, L(z, {
			get when() {
				return a();
			},
			get children() {
				return [
					L(ay, {}),
					L(z, {
						get when() {
							return p();
						},
						get children() {
							var e = Ey();
							return q(e, p), e;
						}
					}),
					L(z, {
						get when() {
							return rh();
						},
						get children() {
							return L(iy, { onEmpty: () => i?.focus() });
						}
					}),
					L(Hy, {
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
					L(z, {
						get when() {
							return mv();
						},
						get children() {
							return L(Wv, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: l
							});
						}
					}),
					L(Gv, {}),
					(() => {
						var e = Dy();
						return q(e, zm), e;
					})()
				];
			}
		}), y), q(b, L(z, {
			get when() {
				return V(() => !(e.phone || !a()))() && th();
			},
			get children() {
				return L(ly, { phone: !1 });
			}
		}), null), q(b, L(z, {
			get when() {
				return K_();
			},
			get children() {
				return [L(q1, { get short() {
					return e.phone;
				} }), L(J1, {})];
			}
		}), null), q(x, L(z, {
			get when() {
				return V(() => !!a())() && Rh();
			},
			get children() {
				return L(z, {
					get when() {
						return v();
					},
					get fallback() {
						return [
							h,
							"+Enter send",
							V(() => og() ? " · Alt+Enter steer" : ""),
							" · Esc leave"
						];
					},
					get children() {
						var e = Oy(), t = e.firstChild;
						return t.firstChild, t.nextSibling, q(t, () => _().name, null), q(e, () => _().entry.description, null), e;
					}
				});
			}
		})), q(y, L(z, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return L(e0, {
					isMac: Py,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), q(y, L(z, {
			get when() {
				return a();
			},
			get children() {
				return [
					L(z, {
						get when() {
							return og();
						},
						get children() {
							var e = ky();
							return e.$$click = () => void f("steer"), e.$$mousedown = (e) => e.preventDefault(), T((t) => {
								var n = Kh() || !yg() || !!p(), r = p() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && W(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var n = Ay();
						return n.$$click = () => void f("submit"), n.$$mousedown = (e) => e.preventDefault(), q(n, (() => {
							var n = V(() => !!bg());
							return () => n() ? e.phone ? "Waiting…" : "Sending when uploaded…" : V(() => !!v())() ? "Run" : t() ? "Queue" : "Send";
						})()), T((e) => {
							var r = p() ?? (bg() ? "Sends once the attachments are uploaded" : v() ? `Run /${_().name} (${h}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${h}+Enter)` : `Send (${h}+Enter)`), i = bg() ? "Sending when uploaded" : v() ? `Run /${_().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = bg() ? "" : void 0, s = p() ? "composer-blocked" : void 0, c = Kh() || !yg() || !!p();
							return r !== e.e && W(n, "title", e.e = r), i !== e.t && W(n, "aria-label", e.t = i), a !== e.a && W(n, "data-waiting", e.a = a), o !== e.o && W(n, "data-armed", e.o = o), s !== e.i && W(n, "aria-describedby", e.i = s), c !== e.n && (n.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), n;
					})(),
					L(z, {
						get when() {
							return bg();
						},
						get children() {
							var e = jy();
							return e.$$click = () => xg(null), e.$$mousedown = (e) => e.preventDefault(), q(e, L(vs, { size: 12 })), e;
						}
					})
				];
			}
		}), null), q(s, L(z, {
			get when() {
				return V(() => !!K_())() && R_();
			},
			keyed: !0,
			children: (e) => L(c0, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: r,
				get children() {
					return L(z, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return L(L0, {});
						},
						get children() {
							return L(_0, {});
						}
					});
				}
			})
		}), null), q(s, L(z, {
			get when() {
				return V(() => !!K_())() && B_();
			},
			keyed: !0,
			children: (e) => L(y0, { get title() {
				return g();
			} })
		}), null), T((t) => {
			var n = !!Rh(), r = !!Kh(), i = !!e.phone, o = !a(), c = !!(H_() || mv()), l = !!(a() && rh() > 0), u = !!(K_() || !e.phone && a() && th());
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
function Hy(e) {
	let t;
	return M(() => {
		e.setRef(t), rg(t), N(Tg()), N(() => {
			rg(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = Ny(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		q(r, L(z, {
			get when() {
				return V(() => !!e.phone)() && th();
			},
			get children() {
				return L(ly, { phone: !0 });
			}
		})), G(i, "click", e.sync, !0), i.$$keyup = (t) => {
			e.nav.has(t.key) || e.sync();
		}, G(i, "paste", e.onPaste), G(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			zh(!1), e.sync(), pg();
		}), i.addEventListener("focus", () => {
			zh(!0), fg(), e.sync();
		}), i.$$input = (t) => {
			Lh(t.currentTarget.value), e.grow(), e.sync();
		};
		var o = t;
		return typeof o == "function" ? K(o, i) : t = i, W(i, "spellcheck", !1), q(a, L(z, {
			get when() {
				return e.phone;
			},
			get children() {
				return [L(z, {
					get when() {
						return V(() => !!K_())() && !Rh();
					},
					get children() {
						return L(Y1, {});
					}
				}), L(e0, {
					isMac: Py,
					phone: !0
				})];
			}
		})), T((t) => {
			var n = e.phone ? "Write the next prompt" : "Write the next prompt (i)", r = K_() ? "combobox" : void 0, a = K_() ? "true" : void 0, o = K_() ? "list" : void 0, s = K_() ? mv() ? "true" : "false" : void 0, c = K_() ? Lv : void 0, l = mv() ? Rv(sv()) : void 0;
			return n !== t.e && W(i, "placeholder", t.e = n), r !== t.t && W(i, "role", t.t = r), a !== t.a && W(i, "aria-multiline", t.a = a), o !== t.o && W(i, "aria-autocomplete", t.o = o), s !== t.i && W(i, "aria-expanded", t.i = s), c !== t.n && W(i, "aria-controls", t.n = c), l !== t.s && W(i, "aria-activedescendant", t.s = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), T(() => i.value = Ih()), n;
	})();
}
U([
	"mousedown",
	"click",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var Uy = /*#__PURE__*/ H("<div class=files-edge data-testid=files-edge>"), Wy = /*#__PURE__*/ H("<button type=button class=fp-review data-testid=files-review title=\"Review every change of the session\">Review changes"), Gy = /*#__PURE__*/ H("<ul>"), Ky = /*#__PURE__*/ H("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), qy = /*#__PURE__*/ H("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), Jy = /*#__PURE__*/ H("<span class=fp-nomd>not Markdown"), Yy = /*#__PURE__*/ H("<button type=button class=fp-diff data-testid=files-diff>Diff"), Xy = /*#__PURE__*/ H("<li class=fp-row><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function Zy(e, t) {
	let n = xt(), r = e.useTurn(t), [i] = O(() => {
		let e = r();
		return e.state === "data" && tr() ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => cr.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = lr((await br(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function Qy(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = D(() => sr(t(), J(), nr())), i = Zy(e.session, J), a = () => t()?.files.length ?? 0;
	E(() => {
		En().classList.toggle("files-visible", tr());
	});
	let o = () => wa(e.session.state), s = () => nr() ? "s" : `t:${J()}`, c = (e) => {
		Jn() && fn(!1), Ta({
			scope: e ? s() : "s",
			...e ? { path: e } : {}
		});
	}, l = (e) => {
		if (o() && !e.isMarkdown) return c(e.path);
		ar(s()), ur(e.path);
	};
	return L(z, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = Uy();
				return G(e, "mouseleave", er), G(e, "mouseenter", $n), e;
			})(), (() => {
				var e = Ky(), t = e.firstChild.firstChild, a = t.nextSibling, s = a.nextSibling;
				return G(e, "mouseleave", er), G(e, "mouseenter", $n), q(t, (() => {
					var e = V(() => !!nr());
					return () => e() ? "All edited files" : `Edited in turn ${J()}`;
				})()), a.$$click = () => rr(!nr()), G(s, "click", pn, !0), q(e, L(z, {
					get when() {
						return o();
					},
					get children() {
						var e = Wy();
						return e.$$click = () => c(), e;
					}
				}), null), q(e, L(z, {
					get when() {
						return r().length;
					},
					get fallback() {
						return qy();
					},
					get children() {
						var e = Gy();
						return q(e, L(R, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = Xy(), r = t.firstChild, a = r.firstChild, s = a.nextSibling;
								return r.$$click = () => l(e), q(a, () => or(n(), e.path)), q(s, L(z, {
									get when() {
										return !nr();
									},
									get fallback() {
										return [
											V(() => e.edits),
											"x, turn",
											V(() => e.turns.length > 1 ? "s" : ""),
											" ",
											V(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), q(s, L(z, {
									get when() {
										return V(() => !e.isMarkdown)() && !o();
									},
									get children() {
										return Jy();
									}
								}), null), q(t, L(z, {
									get when() {
										return o();
									},
									get children() {
										var t = Yy();
										return t.$$click = () => c(e.path), T((r) => {
											var i = `Diff of ${or(n(), e.path)}`, a = nr() ? "Its change over the session" : `Its change in turn ${J()}`;
											return i !== r.e && W(t, "aria-label", r.e = i), a !== r.t && W(t, "title", r.t = a), r;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), T((t) => {
									var n = Y() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && W(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), T((t) => {
					var n = !!tr(), r = !!dn(), i = !tr(), o = !!nr(), c = !!dn();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && W(e, "aria-hidden", t.a = i), o !== t.o && a.classList.toggle("active", t.o = o), c !== t.i && s.classList.toggle("active", t.i = c), t;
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
U(["click"]);
// src/web/conversation/FileView.tsx
var $y = /*#__PURE__*/ H("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), e2 = /*#__PURE__*/ H("<div class=\"rv-seg fv-switch\"role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=true data-testid=fv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=false data-testid=fv-diff>Diff"), t2 = /*#__PURE__*/ H("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function n2(e) {
	let t = xt(), n, r, [i, a] = C(null), [o, s] = C(null), c = 0, l = 0;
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
	E(() => {
		let e = Y();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), M(() => {
		N(e.session.onFile((e) => {
			let t = Y();
			t && e.path === t && u(t);
		})), N(fr());
	});
	let d = e.session.state.status;
	E(() => {
		let t = e.session.state.status, n = Y();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), E(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Mc(e, { demote: !1 }).then(async (e) => {
			t === c && (await Vc(r, e), t === c && (Ls(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), M(() => {
		let e = (e) => {
			if (!Y() || ln() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), dr();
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
		addEventListener("keydown", e), N(() => removeEventListener("keydown", e));
	});
	let f = () => e.session.state.index?.meta?.workspace;
	return (() => {
		var t = $y(), i = t.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
		t.addEventListener("wheel", (e) => e.stopPropagation());
		var u = n;
		typeof u == "function" ? K(u, t) : n = t, G(a, "click", dr, !0), q(s, (() => {
			var e = V(() => !!Y());
			return () => e() ? or(f(), Y()) : "";
		})()), q(i, L(z, {
			get when() {
				return V(() => !!wa(e.session.state))() && Y();
			},
			children: (e) => (() => {
				var t = e2(), n = t.firstChild.nextSibling;
				return n.$$click = () => Ta({
					scope: ir(),
					path: e(),
					fromFile: !0
				}), t;
			})()
		}), null), q(t, L(z, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = t2(), n = t.firstChild;
				return q(t, e, n), q(n, Y), t;
			})()
		}), c);
		var d = r;
		return typeof d == "function" ? K(d, l) : r = l, T((e) => {
			var n = !!Y(), r = !Y(), i = Y() ?? "";
			return n !== e.e && t.classList.toggle("open", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && W(s, "title", e.a = i), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), t;
	})();
}
U(["click"]);
// src/web/conversation/review/goto.ts
async function r2(e, t, n) {
	Da(), await ii(() => !ba(), 2e3), e.ensureLoaded(t), In(t, { align: "start" });
	let r = await ii(() => {
		let n = e.state.turns[t];
		return n?.state === "data" ? n : null;
	}, 4e3);
	if (!r) return;
	for (let e of r.turn.items) e.kind === "tools" && e.calls.some((e) => e.id === n) && (on(`g:${e.calls[0].id}`, !0), on(`c:${n}`, !0));
	let i = await ii(() => document.querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3);
	i && (await oi(i), Bn(), window.scrollBy({
		top: i.getBoundingClientRect().top - ni() - 8,
		behavior: "instant"
	}), i.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/review/FileList.tsx
var i2 = /*#__PURE__*/ H("<div class=\"rv-note rv-dim\"data-testid=rv-list-cut>Showing <!> of <!> files: not all are listed."), a2 = /*#__PURE__*/ H("<nav class=rv-list aria-label=\"Changed files\"data-testid=rv-list><ul>"), o2 = /*#__PURE__*/ H("<span class=add>+"), s2 = /*#__PURE__*/ H("<span class=del>−"), c2 = /*#__PURE__*/ H("<li><button type=button class=rv-li data-testid=rv-li><span class=rv-li-path><span class=rv-li-dir></span><span class=rv-li-name></span></span><span class=rv-li-counts></span><span class=rv-tick aria-hidden=true>"), l2 = /*#__PURE__*/ H("<span class=rv-dim> edit<!> · turn<!> ");
function u2(e) {
	return (() => {
		var t = a2(), n = t.firstChild;
		return q(t, L(z, {
			get when() {
				return e.truncated;
			},
			get children() {
				var t = i2(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
				return r.nextSibling, q(t, () => e.files.length.toLocaleString("en-US"), n), q(t, () => (e.total ?? 0).toLocaleString("en-US"), r), t;
			}
		}), n), q(n, L(R, {
			get each() {
				return e.files;
			},
			children: (t) => {
				let [n, r] = vl(e.shown(t.path)), i = () => t.add !== void 0 && t.add >= 0;
				return (() => {
					var a = c2(), o = a.firstChild, s = o.firstChild, c = s.firstChild, l = c.nextSibling, u = s.nextSibling, d = u.nextSibling;
					return o.$$click = () => e.onPick(t.path), q(o, L(Nu, { get status() {
						return t.status;
					} }), s), q(c, n), q(l, r), q(u, L(z, {
						get when() {
							return i();
						},
						get fallback() {
							return L(z, {
								get when() {
									return t.edits;
								},
								children: (e) => (() => {
									var n = l2(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling.nextSibling;
									return a.nextSibling, q(n, e, r), q(n, () => e() === 1 ? "" : "s", i), q(n, () => t.turns.length === 1 ? "" : "s", a), q(n, () => t.turns.join(", "), null), n;
								})()
							});
						},
						get children() {
							return [
								(() => {
									var e = o2();
									return e.firstChild, q(e, () => t.add, null), e;
								})(),
								" ",
								(() => {
									var e = s2();
									return e.firstChild, q(e, () => t.del ?? 0, null), e;
								})()
							];
						}
					})), q(d, () => e.viewed(t.path) ? "✓" : ""), T((n) => {
						var r = e.current === t.path, a = !!e.viewed(t.path), s = t.path, c = e.current === t.path ? "true" : void 0, l = `${e.shown(t.path)}, ${t.status ? bl[t.status] : "changed"}${i() ? `, ${t.add} added, ${t.del ?? 0} removed` : ""}${e.viewed(t.path) ? ", viewed" : ""}`;
						return r !== n.e && o.classList.toggle("current", n.e = r), a !== n.t && o.classList.toggle("viewed", n.t = a), s !== n.a && W(o, "data-path", n.a = s), c !== n.o && W(o, "aria-current", n.o = c), l !== n.i && W(o, "aria-label", n.i = l), n;
					}, {
						e: void 0,
						t: void 0,
						a: void 0,
						o: void 0,
						i: void 0
					}), a;
				})();
			}
		})), t;
	})();
}
U(["click"]);
// src/web/conversation/review/live.ts
var d2 = 300;
function f2(e, t) {
	let n = e.state.turns[t];
	if (n?.state !== "data") return "";
	let r = [];
	for (let e of n.turn.items) if (e.kind === "tools") for (let t of e.calls) (t.change || t.status !== "running") && r.push(`${t.id}:${t.change?.ref ?? t.status}`);
	return r.join(",");
}
var p2 = (e) => {
	let t = e.state.index?.turns.at(-1);
	return t && !t.sealed ? t.n : null;
};
function m2(e, t) {
	return x((n) => {
		let r = va(e.key), i = ya(e.key), a, o = (e) => {
			clearTimeout(a), a = setTimeout(e, d2);
		};
		if (r !== null) E(j(() => p2(t) === r ? f2(t, r) : null, (t, n) => {
			t !== null && n !== void 0 && t !== n && o(() => void e.refresh());
		})), E(j(() => t.state.index?.turns[r - 1]?.sealed, (t, n) => {
			t && n === !1 && (clearTimeout(a), e.refresh());
		}));
		else if (e.key === "s") E(j(() => (t.state.index?.files ?? []).map((e) => `${e.path}\n${e.edits}\n${e.turns.join(",")}`), (t, n) => {
			if (!n) return;
			let r = new Set(n), i = t.filter((e) => !r.has(e)).map((e) => e.split("\n")[0]);
			(i.length || t.length !== n.length) && e.refreshFiles(i);
		})), E(j(() => {
			let e = p2(t);
			return e === null ? null : f2(t, e);
		}, (t, n) => {
			t !== null && n != null && t !== n && o(() => void e.refresh());
		}));
		else if (i) {
			let r = t.onWorktree(() => o(() => void e.refresh()));
			E(j(() => t.state.status, (t, n) => {
				t === "live" && n && n !== "live" && e.refresh();
			}));
			let i = () => {
				document.visibilityState === "visible" && e.refresh();
			};
			document.addEventListener("visibilitychange", i);
			let a = n;
			n = () => {
				r(), document.removeEventListener("visibilitychange", i), a();
			};
		}
		return () => {
			clearTimeout(a), n();
		};
	});
}
// src/web/conversation/review/keys.ts
var h2 = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function g2(e) {
	let t = (t) => {
		if (t.isComposing || ln() || Dg() || H_() || h2(t.target)) return;
		if (t.key === "Escape") {
			t.preventDefault(), e.close();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey) return;
		let n = t.target;
		if (t.key === " " && n && /^(BUTTON|SUMMARY|A|INPUT)$/.test(n.tagName)) return;
		let r = !t.repeat, i = () => t.preventDefault();
		switch (t.key) {
			case "l":
			case "ArrowRight":
				i(), e.userMoved(), e.file(1);
				break;
			case "h":
			case "ArrowLeft":
				i(), e.userMoved(), e.file(-1);
				break;
			case "]":
				i(), r && (e.userMoved(), e.hunk(1));
				break;
			case "[":
				i(), r && (e.userMoved(), e.hunk(-1));
				break;
			case "j":
				i(), e.userMoved(), e.scrollBy(84);
				break;
			case "k":
				i(), e.userMoved(), e.scrollBy(-84);
				break;
			case "d":
				i(), e.userMoved(), e.scrollBy(e.page() / 2);
				break;
			case "u":
				i(), e.userMoved(), e.scrollBy(-e.page() / 2);
				break;
			case " ":
				i(), e.userMoved(), e.scrollBy(t.shiftKey ? -e.page() : e.page());
				break;
			case "g":
				r && (i(), e.userMoved(), e.top());
				break;
			case "G":
				r && (i(), e.userMoved(), e.bottom());
				break;
			case "s":
				r && (i(), e.toggleSplit());
				break;
			case "x":
				r && (i(), e.collapseCurrent());
				break;
			case "e":
				r && (i(), e.toggleAll());
				break;
			case "v":
				r && (i(), e.markViewed());
				break;
			case "t":
				r && (i(), e.toggleList());
				break;
			case "b":
				r && (i(), e.switchBase());
				break;
			case "r": r && (i(), e.refresh());
		}
	};
	return addEventListener("keydown", t), () => removeEventListener("keydown", t);
}
// src/web/conversation/review/ReviewView.tsx
var _2 = /*#__PURE__*/ H("<button type=button class=rv-icon data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), v2 = /*#__PURE__*/ H("<button type=button class=rv-icon data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), y2 = /*#__PURE__*/ H("<span class=add>+"), b2 = /*#__PURE__*/ H("<span class=del>−"), x2 = /*#__PURE__*/ H("<button type=button class=rv-btn data-testid=rv-list-btn title=\"Files (t)\">Files"), S2 = /*#__PURE__*/ H("<div class=rv-seg role=group aria-label=\"Diff view\"><button type=button class=rv-seg-btn data-testid=rv-unified>Unified</button><button type=button class=rv-seg-btn data-testid=rv-split>Split"), C2 = /*#__PURE__*/ H("<span class=\"rv-dim rv-ago\"data-testid=rv-ago>"), w2 = /*#__PURE__*/ H("<button type=button class=rv-btn data-testid=rv-refresh title=\"Refresh (r)\">"), T2 = /*#__PURE__*/ H("<div class=\"rv-base rv-dim\"data-testid=rv-subagent>This turn ran a subagent: edits made by subagents are not listed here. <button type=button class=rv-link>See the working tree"), E2 = /*#__PURE__*/ H("<div class=rv-dropdown data-testid=rv-dropdown>"), D2 = /*#__PURE__*/ H("<div class=rv-side>"), O2 = /*#__PURE__*/ H("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), k2 = /*#__PURE__*/ H("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), A2 = /*#__PURE__*/ H("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), j2 = /*#__PURE__*/ H("<div class=\"rv-note rv-err\"data-testid=rv-refresh-failed> <button type=button class=rv-btn>Retry"), M2 = /*#__PURE__*/ H("<div class=review-view data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rv-bar data-testid=rv-bar><div class=rv-bar-row><button type=button class=\"btn btn-text\"data-testid=review-back title=\"Back to the conversation (Esc)\">← Conversation</button><h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: </h2><div class=\"rv-seg rv-scopes\"role=group aria-label=Scope><span class=rv-turn-step><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button></span><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><span class=rv-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></span><span class=rv-spacer></span></div></div><div class=rv-body><div class=rv-col data-testid=rv-col><div class=rv-files></div></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), N2 = /*#__PURE__*/ H("<div class=rv-seg role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=false data-testid=rv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=true data-testid=rv-diff>Diff"), P2 = /*#__PURE__*/ H("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), F2 = 900, I2 = 1e3, L2 = 1500;
function R2(e) {
	let t = el(xt()), n, r, i, a, [o, s] = C(null), [c, l] = C(), [u, d] = C(0), [f, p] = C(1200), [m, h] = C(!1), [g, _] = C(""), [v, y] = C(Date.now()), [b, x] = C(!1), [S, w] = C(48), ee = ba, O = () => ee()?.scope ?? null, k = () => e.session.state.index?.meta?.workspace, P = () => o()?.list() ?? {
		state: "loading",
		files: []
	}, F = () => P().files, te = D(() => F().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), ne = (e) => F().find((t) => t.path === e) ?? { path: e }, re = () => u() >= F2, ie = () => Hr() === "split" && re() ? "split" : "unified", ae = () => f() < I2, oe = () => La() && !ae(), se = () => {
		let e = O();
		return e ? ya(e) : null;
	}, ce = (e) => se() ? e : or(k(), e), le = (e) => se() ? `${P().root ?? ""}/${e}` : e, ue = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), de = () => n.getBoundingClientRect().top + r.getBoundingClientRect().height, fe = () => [...i.querySelectorAll("section.rv-file")], pe = (e) => fe().find((t) => t.dataset.path === e), me = null, I = 0, he = 0;
	function ge() {
		let e = de();
		for (let t of fe()) {
			let n = t.getBoundingClientRect();
			if (n.bottom <= e) continue;
			let r = t.querySelector(".rv-fhead")?.getBoundingClientRect(), i = r && n.top < e ? r.bottom : e;
			for (let n of t.querySelectorAll("tr.dl")) {
				let r = n.getBoundingClientRect();
				if (r.top >= i - 1) return {
					path: t.dataset.path,
					old: n.dataset.old,
					new: n.dataset.new,
					offset: r.top - e
				};
			}
			return {
				path: t.dataset.path,
				offset: n.top - e
			};
		}
		return null;
	}
	function _e(e) {
		let t = pe(e.path);
		if (!t) return;
		if (e.old === void 0 && e.new === void 0) return t;
		let n = `tr.dl${e.old === void 0 ? "" : `[data-old="${e.old}"]`}${e.new === void 0 ? "" : `[data-new="${e.new}"]`}`;
		return t.querySelector(n) ?? t;
	}
	function ve() {
		if (!me || performance.now() > he) {
			me = null;
			return;
		}
		let e = _e(me);
		if (!e) return;
		let t = e.matches("section") && (me.old !== void 0 || me.new !== void 0) ? 0 : me.offset, r = e.getBoundingClientRect().top - de() - t;
		Math.abs(r) >= 1 && (n.scrollTop += r);
	}
	function ye(e) {
		(!me || performance.now() > he) && (me = ge()), he = performance.now() + L2, e?.(), queueMicrotask(ve), requestAnimationFrame(ve);
	}
	let be = () => {
		me = null, I++;
	}, xe = /* @__PURE__ */ new Set(), Se, Ce = (e) => {
		xe.add(e), clearTimeout(Se), Se = setTimeout(() => {
			let e = xe.size;
			xe = /* @__PURE__ */ new Set(), _(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, we = (e) => {
		ye(), Ce(e);
	}, Te = null;
	E(() => {
		let e = o(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = Te?.m === e ? Te.files : null;
		if (Te = {
			m: e,
			files: t.files
		}, n) for (let e of ul(n, t.files)) Ce(e);
	}), E(j(O, (r) => {
		if (A(o)?.dispose(), !r) {
			s(null);
			return;
		}
		let a = tu(r, {
			session: e.session,
			client: t,
			onChange: we
		});
		s(a), l(Wa(r).current), a.refresh();
		let c = m2(a, e.session);
		N(() => {
			c(), a.dispose();
		});
		let u = A(ee);
		ii(() => (a.list().state !== "loading" || a.list().files.length) && i.isConnected, 8e3).then(() => {
			O() === r && (u?.path ? ke(u.path) : n.scrollTop = Wa(r).scroll);
		});
	})), E(j(() => ee()?.path, (e, t) => {
		e && t !== void 0 && e !== t && ke(e);
	}, { defer: !0 })), E(j(() => !!ee(), (e) => {
		En().classList.toggle("review-open", e), e && queueMicrotask(() => a?.focus({ preventScroll: !0 }));
	})), N(() => En().classList.remove("review-open"));
	let Ee = () => {
		let e = O();
		e && (Wa(e).scroll = n.scrollTop);
	};
	M(() => {
		N(Aa());
		let e = new ResizeObserver(() => {
			d(i.clientWidth), p(n.clientWidth);
			let e = r.getBoundingClientRect().height;
			n.style.setProperty("--rv-bar-h", `${e}px`), w(e), ve();
		});
		e.observe(i), e.observe(n), e.observe(r);
		let t = new ResizeObserver(() => ve());
		t.observe(i.querySelector(".rv-files")), N(() => {
			e.disconnect(), t.disconnect();
		});
		let a = setInterval(() => y(Date.now()), 5e3);
		N(() => clearInterval(a));
	});
	let De, Oe = /* @__PURE__ */ new Set();
	E(() => {
		if (F(), !ee()) return;
		De?.disconnect(), Oe.clear();
		let e = Math.ceil(S());
		De = new IntersectionObserver((e) => {
			for (let t of e) {
				let e = t.target.dataset.path;
				!t.isIntersecting && t.boundingClientRect.top < (t.rootBounds?.top ?? 0) ? Oe.add(e) : Oe.delete(e);
			}
			let t = F().map((e) => e.path), n = t[0];
			for (let e of t) Oe.has(e) && (n = e);
			l(n);
			let r = O();
			r && (Wa(r).current = n);
		}, {
			root: n,
			rootMargin: `-${e + 2}px 0px 0px 0px`,
			threshold: [0, 1]
		}), queueMicrotask(() => {
			for (let e of i.querySelectorAll(".rv-sentinel")) De.observe(e);
		});
	}), N(() => De?.disconnect());
	function ke(e) {
		be(), h(!1);
		let t = ++I, r = 0, i = () => {
			if (t !== I) return;
			let a = pe(e);
			if (!a) return r++ < 30 ? requestAnimationFrame(i) : void 0;
			let o = a.getBoundingClientRect().top - de();
			Math.abs(o) >= 1 && (n.scrollTop += o), l(e), r++ < 20 && setTimeout(i, 50);
		};
		i();
	}
	function Ae() {
		let e = de() + 2, t = F()[0]?.path;
		for (let n of fe()) if (n.getBoundingClientRect().top <= e) t = n.dataset.path;
		else break;
		return t && t !== c() && l(t), t;
	}
	let je = () => Math.max(0, F().findIndex((e) => e.path === Ae())), Me = 0;
	async function Ne(e) {
		let t = ++Me, r = de(), i = (e) => {
			let t = e.closest("section")?.querySelector(".rv-fhead");
			return e.getBoundingClientRect().top - r - (t?.getBoundingClientRect().height ?? 36);
		}, a = (e) => {
			I++, n.scrollTop += i(e);
			let t = e.closest("section")?.getAttribute("data-path");
			t && l(t);
		}, s = F(), c = je(), u = pe(s[c]?.path ?? ""), d = u ? [...u.querySelectorAll(".diff-hunk-head")] : [], f = e > 0 ? d.find((e) => i(e) > 2) : [...d].reverse().find((e) => i(e) < -2);
		if (f) return a(f);
		for (let r = c + e; r >= 0 && r < s.length; r += e) {
			let i = s[r], c = Va(O(), i.path);
			(Ha(c).collapsed ?? gl({
				path: i.path,
				status: i.status,
				add: i.add ?? 0,
				del: i.del ?? 0
			})) && Ua(c, { collapsed: !1 }), I++;
			let l = pe(i.path);
			l && (n.scrollTop += l.getBoundingClientRect().top - de());
			let u = await ii(() => {
				let t = pe(i.path), n = o()?.file(i.path);
				if (!t || !n || n.state === "loading") return null;
				let r = [...t.querySelectorAll(".diff-hunk-head")];
				return r.length ? e > 0 ? r[0] : r.at(-1) : n.state === "ready" && !n.data.net?.hunks.length && !n.data.edits.some((e) => e.hunks.length) ? "none" : null;
			}, 4e3, () => t !== Me);
			if (t !== Me || !u) return;
			if (u !== "none") return await new Promise((e) => requestAnimationFrame(e)), a(u);
		}
	}
	M(() => {
		let e;
		E(j(() => !!ee(), (t) => {
			e?.(), e = void 0, t && (e = g2({
				close: Da,
				file: (e) => {
					let t = F()[je() + e];
					t && ke(t.path);
				},
				hunk: (e) => void Ne(e),
				scrollBy: (e) => n.scrollBy({
					top: e,
					behavior: "instant"
				}),
				top: () => n.scrollTo({
					top: 0,
					behavior: "instant"
				}),
				bottom: () => n.scrollTo({
					top: n.scrollHeight,
					behavior: "instant"
				}),
				page: () => n.clientHeight - r.getBoundingClientRect().height - 24,
				toggleSplit: () => ye(Gr),
				collapseCurrent: () => {
					let e = Ae();
					if (!e) return;
					let t = Va(O(), e), n = F().find((t) => t.path === e), r = Ha(t).collapsed ?? gl({
						path: e,
						status: n?.status,
						add: n?.add ?? 0,
						del: n?.del ?? 0
					});
					Ua(t, { collapsed: !r }), r || ke(e);
				},
				toggleAll: () => {
					let e = O(), t = F().some((t) => !(Ha(Va(e, t.path)).collapsed ?? gl({
						path: t.path,
						status: t.status,
						add: t.add ?? 0,
						del: t.del ?? 0
					})));
					ye(() => {
						for (let n of F()) Ua(Va(e, n.path), { collapsed: t });
					});
				},
				markViewed: () => {
					let e = Ae(), t = e ? o()?.file(e) : void 0;
					if (!e || t?.state !== "ready") return;
					let n = Va(O(), e);
					Ga(n, t.data.sig) ? (qa(n, null), Ua(n, { collapsed: !1 })) : (qa(n, t.data.sig), Ua(n, { collapsed: !0 }), ke(e));
				},
				toggleList: () => {
					ae() ? h(!m()) : Ra(!La());
				},
				switchBase: () => Ea({ scope: O() === "g:head" ? "g:branch" : "g:head" }),
				refresh: () => void Pe(),
				userMoved: be
			}));
		})), N(() => e?.());
	});
	async function Pe() {
		let e = o();
		if (e) {
			x(!0);
			try {
				await e.refresh();
			} finally {
				x(!1);
			}
		}
	}
	let Fe = D(() => {
		let e = 0, t = 0, n = 0;
		for (let r of F()) {
			let i = o()?.file(r.path), a = i?.state === "ready" ? i.data.add : r.add, s = i?.state === "ready" ? i.data.del : r.del;
			a !== void 0 && a >= 0 && (e += a, t += s ?? 0, n++);
		}
		return {
			add: e,
			del: t,
			known: n
		};
	}), Ie = () => F().filter((e) => {
		let t = o()?.file(e.path);
		return t?.state === "ready" && Ga(Va(O(), e.path), t.data.sig);
	}).length, Le = () => {
		let e = P().fetchedAt;
		if (!e) return "";
		let t = Math.max(0, Math.round((v() - e) / 1e3));
		return t < 5 ? "fetched just now" : t < 60 ? `fetched ${t} s ago` : `fetched ${Math.round(t / 60)} min ago`;
	}, Re = (e) => {
		let t = va(O());
		if (t === null) return;
		let n = ue(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && Ea({ scope: `t:${r}` });
	}, Be = () => {
		let e = O();
		return e && va(e) !== null ? e : `t:${ue().at(-1) ?? 1}`;
	}, Ve = () => {
		let e = O();
		if (!e) return "";
		let t = va(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, He = () => L(u2, {
		get files() {
			return F();
		},
		get current() {
			return c();
		},
		shown: ce,
		onPick: ke,
		get total() {
			return P().total;
		},
		get truncated() {
			return !!P().truncated;
		},
		viewed: (e) => {
			let t = o()?.file(e);
			return t?.state === "ready" && Ga(Va(O(), e), t.data.sig);
		}
	});
	return (() => {
		var t = M2(), s = t.firstChild, c = s.firstChild, l = c.firstChild, u = l.nextSibling;
		u.firstChild;
		var d = u.nextSibling, f = d.firstChild, p = f.firstChild;
		p.firstChild;
		var _ = f.nextSibling, v = _.nextSibling, y = v.nextSibling, x = d.nextSibling, S = x.firstChild, C = S.nextSibling, w = C.firstChild.nextSibling, E = w.nextSibling.nextSibling;
		E.nextSibling, x.nextSibling;
		var D = s.nextSibling, k = D.firstChild, A = k.firstChild, j = D.nextSibling;
		t.$$touchstart = be, t.addEventListener("wheel", (e) => {
			e.stopPropagation(), be();
		}), t.addEventListener("scroll", Ee);
		var M = n;
		typeof M == "function" ? K(M, t) : n = t;
		var N = r;
		typeof N == "function" ? K(N, s) : r = s, G(l, "click", Da, !0);
		var de = a;
		typeof de == "function" ? K(de, u) : a = u, q(u, Ve, null), q(c, L(z, {
			get when() {
				return V(() => !!ee()?.fromFile)() && ee()?.path;
			},
			children: (e) => (() => {
				var t = N2(), n = t.firstChild;
				return n.$$click = () => Oa(e()), t;
			})()
		}), d), p.$$click = () => Ea({ scope: Be() }), q(p, () => va(Be()), null), q(f, L(z, {
			get when() {
				return va(O() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = _2();
					return e.$$click = () => Re(-1), T(() => e.disabled = !ue().some((e) => e < va(O()))), e;
				})(), (() => {
					var e = v2();
					return e.$$click = () => Re(1), T(() => e.disabled = !ue().some((e) => e > va(O()))), e;
				})()];
			}
		}), null), _.$$click = () => Ea({ scope: "s" }), v.$$click = () => Ea({ scope: "g:head" }), y.$$click = () => Ea({ scope: "g:branch" }), q(x, () => F().length, S), q(x, () => F().length === 1 ? "" : "s", C), q(x, L(z, {
			get when() {
				return Fe().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = y2();
						return e.firstChild, q(e, () => Fe().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = b2();
						return e.firstChild, q(e, () => Fe().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), C), q(C, Ie, w), q(C, () => F().length, E), q(c, L(z, {
			get when() {
				return ae() || !La();
			},
			get children() {
				var e = x2();
				return e.$$click = () => ae() ? h(!m()) : Ra(!0), T(() => W(e, "aria-expanded", m())), e;
			}
		}), null), q(c, L(z, {
			get when() {
				return re();
			},
			get children() {
				var e = S2(), t = e.firstChild, n = t.nextSibling;
				return t.$$click = () => {
					Hr() !== "unified" && ye(Gr);
				}, n.$$click = () => {
					Hr() !== "split" && ye(Gr);
				}, T((e) => {
					var r = ie() === "unified", i = ie() === "split";
					return r !== e.e && W(t, "aria-pressed", e.e = r), i !== e.t && W(n, "aria-pressed", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), e;
			}
		}), null), q(c, L(z, {
			get when() {
				return se();
			},
			get children() {
				return [(() => {
					var e = C2();
					return q(e, Le), e;
				})(), (() => {
					var e = w2();
					return e.$$click = () => void Pe(), q(e, () => b() ? "Refreshing…" : "Refresh"), T(() => e.disabled = b()), e;
				})()];
			}
		}), null), q(s, L(z, {
			get when() {
				return V(() => !!se())() && P().base;
			},
			children: (e) => (() => {
				var t = P2();
				return t.firstChild, q(t, () => e().label, null), t;
			})()
		}), null), q(s, L(z, {
			get when() {
				return P().subagent;
			},
			get children() {
				var e = T2(), t = e.firstChild.nextSibling;
				return t.$$click = () => Ea({ scope: "g:head" }), e;
			}
		}), null), q(s, L(z, {
			get when() {
				return V(() => !!m())() && ae();
			},
			get children() {
				var e = E2();
				return e.$$keydown = (e) => {
					e.key === "Escape" && (e.stopPropagation(), h(!1));
				}, q(e, He), e;
			}
		}), null), q(D, L(z, {
			get when() {
				return oe();
			},
			get children() {
				var e = D2();
				return q(e, He), e;
			}
		}), k);
		var fe = i;
		return typeof fe == "function" ? K(fe, k) : i = k, q(k, L(ze, { get children() {
			return [
				L(B, {
					get when() {
						return P().state === "unavailable" || P().state === "error" && !F().length;
					},
					get children() {
						var e = O2(), t = e.firstChild, n = t.nextSibling;
						return q(e, (() => {
							var e = V(() => !!P().notServed);
							return () => e() ? "The review is not available through this app version." : P().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void Pe(), e;
					}
				}),
				L(B, {
					get when() {
						return V(() => P().state === "loading")() && !F().length;
					},
					get children() {
						return k2();
					}
				}),
				L(B, {
					get when() {
						return !F().length;
					},
					get children() {
						var e = A2(), t = e.firstChild.nextSibling;
						return t.nextSibling, q(e, () => Ve().toLowerCase(), t), e;
					}
				})
			];
		} }), A), q(k, L(z, {
			get when() {
				return V(() => P().state === "error")() && F().length;
			},
			get children() {
				var e = j2(), t = e.firstChild, n = t.nextSibling;
				return q(e, () => P().message, t), n.$$click = () => void Pe(), e;
			}
		}), A), q(A, L(z, {
			get when() {
				return o();
			},
			keyed: !0,
			children: (t) => L(R, {
				get each() {
					return te();
				},
				children: (r, i) => L(Pu, {
					scope: t,
					get scopeKey() {
						return t.key;
					},
					get file() {
						return ne(r);
					},
					get index() {
						return i();
					},
					get mode() {
						return ie();
					},
					get shown() {
						return ce(r);
					},
					get absolute() {
						return le(r);
					},
					scroller: () => n,
					onShowInConversation: (t, n) => void r2(e.session, t, n),
					onOpenTurn: (e, t) => Ea({
						scope: `t:${e}`,
						path: t
					}),
					onRendered: ve
				})
			})
		})), q(j, g), T((e) => {
			var n = !Lr(), r = !ee(), i = va(O() ?? "s") !== null, a = O() === "s", o = O() === "g:head", s = O() === "g:branch", c = !!oe();
			return n !== e.e && t.classList.toggle("rv-flush", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && W(p, "aria-pressed", e.a = i), a !== e.o && W(_, "aria-pressed", e.o = a), o !== e.i && W(v, "aria-pressed", e.i = o), s !== e.n && W(y, "aria-pressed", e.n = s), c !== e.s && D.classList.toggle("with-list", e.s = c), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), t;
	})();
}
U([
	"touchstart",
	"click",
	"keydown"
]);
var z2 = (e, t, n) => n <= 700 && Math.abs(e) >= 60 && Math.abs(e) >= 1.6 * Math.abs(t), B2 = ".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer";
function V2(e, t = null, n = B2) {
	for (let r = e; r && r !== t && r !== document.body; r = r.parentElement) {
		if (r.matches(n)) return !0;
		if (r.scrollWidth > r.clientWidth + 1) {
			let e = getComputedStyle(r).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function H2() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		!ba() && n && r && r.contains(n) && !V2(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || ln() || Y() || ba() || Dg() || Qt() || H_() || mv()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x;
		z2(i, r.clientY - n.y, t.timeStamp - n.t) && (i > 0 ? j1() : M1());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/review/phone/swipe.ts
var U2 = "input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu";
function W2(e, t) {
	let n = null, r = (t) => {
		if (n = null, t.touches.length !== 1) return;
		let r = t.target;
		r && !V2(r, e, U2) && (n = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, i = (e) => {
		let r = n;
		if (n = null, !r || e.changedTouches.length !== 1 || e.touches.length) return;
		let i = e.changedTouches[0], a = i.clientX - r.x;
		z2(a, i.clientY - r.y, e.timeStamp - r.t) && (a < 0 ? t.next() : t.prev());
	}, a = () => {
		n = null;
	};
	return e.addEventListener("touchstart", r, { passive: !0 }), e.addEventListener("touchend", i, { passive: !0 }), e.addEventListener("touchcancel", a, { passive: !0 }), () => {
		e.removeEventListener("touchstart", r), e.removeEventListener("touchend", i), e.removeEventListener("touchcancel", a);
	};
}
// src/web/conversation/review/phone/ReviewPhone.tsx
var G2 = /*#__PURE__*/ H("<h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: "), K2 = /*#__PURE__*/ H("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), q2 = /*#__PURE__*/ H("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), J2 = /*#__PURE__*/ H("<span class=add>+"), Y2 = /*#__PURE__*/ H("<span class=del>−"), X2 = /*#__PURE__*/ H("<div class=\"rv-base rv-dim\"data-testid=rv-subagent>This turn ran a subagent: edits made by subagents are not listed here. <button type=button class=rv-link>See the working tree"), Z2 = /*#__PURE__*/ H("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), Q2 = /*#__PURE__*/ H("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), $2 = /*#__PURE__*/ H("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), e4 = /*#__PURE__*/ H("<button type=button role=menuitem data-testid=rvp-view>"), t4 = /*#__PURE__*/ H("<div class=rvp-menu role=menu data-testid=rvp-menu><button type=button role=menuitem data-testid=rvp-copy-path></button><button type=button role=menuitemcheckbox data-testid=rvp-wrap></button><button type=button role=menuitemcheckbox data-testid=rvp-viewed>"), n4 = /*#__PURE__*/ H("<div class=rvp-screen data-testid=rvp-file-screen><div class=rvp-bar><div class=rvp-row><button type=button class=rvp-back data-testid=rvp-back-list aria-label=\"Back to the files\">← Files</button><h2 class=rvp-path tabindex=-1 data-testid=rvp-path></h2><button type=button class=rvp-more data-testid=rvp-menu-btn aria-label=\"File actions\"aria-haspopup=menu>⋯</button></div></div><div class=\"rvp-scroll rvp-file\"data-testid=rvp-file></div><div class=rvp-pager role=group aria-label=\"Files and hunks\"data-testid=rvp-pager><button type=button data-testid=rvp-prev aria-label=\"Previous file\">‹ file</button><span class=rvp-pos data-testid=rvp-pos aria-live=polite> / </span><button type=button data-testid=rvp-next aria-label=\"Next file\">file ›</button><span class=rv-spacer></span><button type=button data-testid=rvp-hunk-prev aria-label=\"Previous hunk\">▲</button><button type=button data-testid=rvp-hunk-next aria-label=\"Next hunk\">▼"), r4 = /*#__PURE__*/ H("<div class=\"review-view review-phone\"data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rvp-screen data-testid=rvp-list-screen><div class=rvp-bar data-testid=rv-bar><div class=rvp-row><button type=button class=rvp-back data-testid=review-back>← Conversation</button></div><div class=\"rv-seg rvp-scopes\"role=group aria-label=Scope data-testid=rvp-scopes><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><div class=rvp-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></div></div><div class=rvp-scroll data-testid=rvp-list></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), i4 = /*#__PURE__*/ H("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), a4 = /*#__PURE__*/ H("<span class=rv-counts data-testid=rv-counts><span class=add>+</span> <span class=del>−"), o4 = /*#__PURE__*/ H("<span class=rv-dim data-testid=rvp-viewed-mark>✓ viewed"), s4 = /*#__PURE__*/ H("<section class=rvp-fbody data-testid=rv-file><div class=rvp-fhead>"), c4 = /*#__PURE__*/ H("<span class=rv-marker tabindex=0 data-testid=rv-marker><span class=sr-only>: "), l4 = /*#__PURE__*/ H("<div class=rv-note data-testid=rv-loading>Loading…"), u4 = /*#__PURE__*/ H("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), d4 = 1500, f4 = (e) => e.toLocaleString("en-US");
function p4(e) {
	let t = el(xt()), n, r, i, [a, o] = C(null), [s, c] = C(null), [l, u] = C(!1), [d, f] = C(null), [p, m] = C(""), [h, g] = C(!1), _ = ba, v = () => _()?.scope ?? null, y = () => e.session.state.index?.meta?.workspace, b = () => a()?.list() ?? {
		state: "loading",
		files: []
	}, x = () => b().files, S = () => {
		let e = v();
		return e ? ya(e) : null;
	}, w = (e) => S() ? e : or(y(), e), ee = (e) => S() ? `${b().root ?? ""}/${e}` : e, O = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), k = () => x().findIndex((e) => e.path === s()), P = (e) => x().find((t) => t.path === e) ?? { path: e }, F = null, te = 0;
	function ne() {
		if (!r) return null;
		let e = r.getBoundingClientRect().top, t = e + r.clientHeight, n = null;
		for (let i of r.querySelectorAll("tr.dl")) {
			let r = i.getBoundingClientRect();
			if (!(r.top < e - 1)) {
				if (r.top > t) break;
				if (i.dataset.old !== void 0) return {
					old: i.dataset.old,
					offset: r.top - e
				};
				!n && i.dataset.new !== void 0 && (n = {
					new: i.dataset.new,
					offset: r.top - e
				});
			}
		}
		return n;
	}
	function re() {
		if (!F || performance.now() > te || !r) {
			F = null;
			return;
		}
		let e = F.old === void 0 ? `tr.dl[data-new="${F.new}"]` : `tr.dl[data-old="${F.old}"]`, t = r.querySelector(e);
		if (!t) return;
		let n = t.getBoundingClientRect().top - r.getBoundingClientRect().top - F.offset;
		Math.abs(n) >= 1 && (r.scrollTop += n);
	}
	let ie = () => {
		(!F || performance.now() > te) && (F = ne()), te = performance.now() + d4, queueMicrotask(re), requestAnimationFrame(re);
	}, ae = /* @__PURE__ */ new Set(), oe, se = (e) => {
		ae.add(e), clearTimeout(oe), oe = setTimeout(() => {
			let e = ae.size;
			ae = /* @__PURE__ */ new Set(), m(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, ce = (e) => {
		e === A(s) && ie(), se(e);
	}, le = null;
	E(() => {
		let e = a(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = le?.m === e ? le.files : null;
		if (le = {
			m: e,
			files: t.files
		}, n) for (let e of ul(n, t.files)) se(e);
	}), N(() => clearTimeout(oe)), E(j(v, (r) => {
		if (A(a)?.dispose(), u(!1), !r) {
			o(null), c(null);
			return;
		}
		let i = tu(r, {
			session: e.session,
			client: t,
			onChange: ce
		});
		o(i), i.refresh();
		let s = m2(i, e.session);
		N(() => {
			s(), i.dispose();
		});
		let l = A(_), d = Wa(r), p = l?.path ?? d.open ?? null;
		f(null), c(p), p || requestAnimationFrame(() => {
			n.scrollTop = d.scroll;
		});
	})), E(j(() => _()?.path, (e, t) => {
		e && t !== void 0 && e !== t && ue(e);
	}, { defer: !0 })), E(j([s, a], ([e, t]) => {
		let n = A(v);
		n && (Wa(n).open = e ?? void 0), e && t && (t.want(e), N(() => t.unwant(e)));
	})), E(j(() => !!_(), (e) => {
		En().classList.toggle("review-open", e), e && queueMicrotask(() => i?.focus({ preventScroll: !0 }));
	})), N(() => En().classList.remove("review-open")), M(() => N(Aa())), M(() => {
		let e = (e) => {
			_() && e.key === "Escape" && !Dg() && (e.preventDefault(), l() ? u(!1) : s() ? de() : Da());
		};
		addEventListener("keydown", e), N(() => removeEventListener("keydown", e));
	});
	function ue(e, t = null) {
		let a = v();
		a && !s() && (Wa(a).scroll = n.scrollTop), F = null, u(!1), f(t), c(e), queueMicrotask(() => {
			r && (r.scrollTop = 0), i?.focus({ preventScroll: !0 });
		});
	}
	function de() {
		let e = v(), t = s();
		u(!1), c(null), requestAnimationFrame(() => {
			e && (n.scrollTop = Wa(e).scroll), ((t ? n.querySelector(`.rv-li[data-path="${CSS.escape(t)}"]`) : null) ?? i)?.focus({ preventScroll: !0 });
		});
	}
	let fe = (e) => {
		let t = x()[k() + e];
		t && ue(t.path, e > 0 ? "next" : "prev");
	};
	function pe(e) {
		if (!r) return;
		let t = r.getBoundingClientRect().top, n = [...r.querySelectorAll(".diff-hunk-head")], i = (e) => e.getBoundingClientRect().top - t, a = e > 0 ? n.find((e) => i(e) > 2) : [...n].reverse().find((e) => i(e) < -2);
		F = null, a ? r.scrollTop += i(a) : e < 0 && (r.scrollTop = 0);
	}
	let me = (e) => {
		let t = va(v());
		if (t === null) return;
		let n = O(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && Ea({ scope: `t:${r}` });
	}, I = () => {
		let e = v();
		return e && va(e) !== null ? e : `t:${O().at(-1) ?? 1}`;
	}, he = () => {
		let e = v();
		if (!e) return "";
		let t = va(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, ge = D(() => {
		let e = 0, t = 0, n = 0;
		for (let r of x()) {
			let i = a()?.file(r.path), o = i?.state === "ready" ? i.data.add : r.add, s = i?.state === "ready" ? i.data.del : r.del;
			o !== void 0 && o >= 0 && (e += o, t += s ?? 0, n++);
		}
		return {
			add: e,
			del: t,
			known: n
		};
	}), _e = (e) => {
		let t = a()?.file(e);
		return t?.state === "ready" && Ga(Va(v(), e), t.data.sig);
	}, ve = () => x().filter((e) => _e(e.path)).length, ye = () => {
		let e = a(), t = s();
		return e && t ? e.file(t) : void 0;
	}, be = () => {
		let e = ye();
		return e?.state === "ready" ? e.data : void 0;
	}, xe = () => Va(v(), s()), Se = () => Au(be(), v(), Ha(xe()).view), Ce = async () => {
		let e = s();
		if (e) {
			try {
				await navigator.clipboard.writeText(w(e));
			} catch {
				return;
			}
			g(!0), setTimeout(() => g(!1), 1500);
		}
	}, we = () => {
		let e = be();
		e && (Ga(xe(), e.sig) ? qa(xe(), null) : qa(xe(), e.sig), u(!1));
	}, Te = () => {
		let e = s();
		if (!e) return "";
		let t = be(), n = P(e), r = t?.status ?? n.status, i = t?.add ?? n.add, a = t?.del ?? n.del;
		return `${w(e)}, ${r ? bl[r] : "changed"}${i !== void 0 && i >= 0 ? `, ${i} added, ${a ?? 0} removed` : ""}`;
	}, Ee = (e) => {
		r = e;
		let t = W2(e, {
			next: () => fe(1),
			prev: () => fe(-1)
		});
		N(() => {
			t(), r === e && (r = void 0);
		});
	};
	return (() => {
		var t = r4(), o = t.firstChild, c = o.firstChild, f = c.firstChild, m = f.firstChild, g = f.nextSibling, y = g.firstChild;
		y.firstChild;
		var C = y.nextSibling, E = C.nextSibling, D = E.nextSibling, j = g.nextSibling, M = j.firstChild, N = M.nextSibling, te = N.firstChild.nextSibling, ne = te.nextSibling.nextSibling;
		ne.nextSibling;
		var ie = c.nextSibling, ae = o.nextSibling;
		G(m, "click", Da, !0), q(f, L(z, {
			get when() {
				return !s();
			},
			get children() {
				var e = G2();
				e.firstChild;
				var t = i;
				return typeof t == "function" ? K(t, e) : i = e, q(e, he, null), e;
			}
		}), null), y.$$click = () => Ea({ scope: I() }), q(y, () => va(I()), null), q(g, L(z, {
			get when() {
				return va(v() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = K2();
					return e.$$click = () => me(-1), T(() => e.disabled = !O().some((e) => e < va(v()))), e;
				})(), (() => {
					var e = q2();
					return e.$$click = () => me(1), T(() => e.disabled = !O().some((e) => e > va(v()))), e;
				})()];
			}
		}), C), C.$$click = () => Ea({ scope: "s" }), E.$$click = () => Ea({ scope: "g:head" }), D.$$click = () => Ea({ scope: "g:branch" }), q(j, () => x().length, M), q(j, () => x().length === 1 ? "" : "s", N), q(j, L(z, {
			get when() {
				return ge().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = J2();
						return e.firstChild, q(e, () => f4(ge().add), null), e;
					})(),
					" ",
					(() => {
						var e = Y2();
						return e.firstChild, q(e, () => f4(ge().del), null), e;
					})()
				];
			}
		}), N), q(N, ve, te), q(N, () => x().length, ne), q(c, L(z, {
			get when() {
				return V(() => !!S())() && b().base;
			},
			children: (e) => (() => {
				var t = i4();
				return t.firstChild, q(t, () => e().label, null), t;
			})()
		}), null), q(c, L(z, {
			get when() {
				return b().subagent;
			},
			get children() {
				var e = X2(), t = e.firstChild.nextSibling;
				return t.$$click = () => Ea({ scope: "g:head" }), e;
			}
		}), null), ie.addEventListener("scroll", () => {
			let e = v();
			e && !s() && (Wa(e).scroll = n.scrollTop);
		});
		var oe = n;
		return typeof oe == "function" ? K(oe, ie) : n = ie, q(ie, L(ze, { get children() {
			return [
				L(B, {
					get when() {
						return b().state === "unavailable" || b().state === "error" && !x().length;
					},
					get children() {
						var e = Z2(), t = e.firstChild, n = t.nextSibling;
						return q(e, (() => {
							var e = V(() => !!b().notServed);
							return () => e() ? "The review is not available through this app version." : b().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void a()?.refresh(), e;
					}
				}),
				L(B, {
					get when() {
						return V(() => b().state === "loading")() && !x().length;
					},
					get children() {
						return Q2();
					}
				}),
				L(B, {
					get when() {
						return !x().length;
					},
					get children() {
						var e = $2(), t = e.firstChild.nextSibling;
						return t.nextSibling, q(e, () => he().toLowerCase(), t), e;
					}
				})
			];
		} }), null), q(ie, L(u2, {
			get files() {
				return x();
			},
			get current() {
				return s() ?? void 0;
			},
			shown: w,
			onPick: (e) => ue(e),
			get total() {
				return b().total;
			},
			get truncated() {
				return !!b().truncated;
			},
			viewed: _e
		}), null), q(t, L(z, {
			get when() {
				return V(() => !!a())() && s();
			},
			get children() {
				var t = n4(), n = t.firstChild, o = n.firstChild.firstChild, c = o.nextSibling, f = c.nextSibling, p = n.nextSibling, m = p.nextSibling.firstChild, g = m.nextSibling, _ = g.firstChild, y = g.nextSibling, b = y.nextSibling.nextSibling, S = b.nextSibling;
				o.$$click = de;
				var C = i;
				return typeof C == "function" ? K(C, c) : i = c, q(c, () => w(s())), f.$$click = () => u(!l()), q(n, L(z, {
					get when() {
						return l();
					},
					get children() {
						var e = t4(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return e.$$keydown = (e) => {
							e.key === "Escape" && (e.stopPropagation(), u(!1));
						}, t.$$click = () => void Ce(), q(t, () => h() ? "Copied" : "Copy path"), n.$$click = () => {
							Ba(!za()), u(!1);
						}, q(n, () => za() ? "Scroll long lines sideways" : "Wrap long lines"), q(e, L(z, {
							get when() {
								return ju(be(), v());
							},
							get children() {
								var e = e4();
								return e.$$click = () => {
									Ua(xe(), { view: Se() === "net" ? "edits" : "net" }), u(!1);
								}, q(e, (() => {
									var e = V(() => Se() === "net");
									return () => e() ? v() === "s" ? "Show each turn’s change" : "Show the individual edits" : "Show the net change";
								})()), e;
							}
						}), r), r.$$click = we, q(r, () => _e(s()) ? "Mark not viewed" : "Mark viewed"), T((e) => {
							var t = za(), i = _e(s()), a = !be();
							return t !== e.e && W(n, "aria-checked", e.e = t), i !== e.t && W(r, "aria-checked", e.t = i), a !== e.a && (r.disabled = e.a = a), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), e;
					}
				}), null), p.$$touchstart = () => {
					F = null;
				}, K(Ee, p), q(p, L(z, {
					get when() {
						return s();
					},
					keyed: !0,
					children: (t) => (() => {
						var n = s4(), i = n.firstChild;
						return W(n, "data-path", t), q(i, L(Nu, { get status() {
							return be()?.status ?? P(t).status;
						} }), null), q(i, L(z, {
							get when() {
								return (be()?.add ?? P(t).add ?? -1) >= 0;
							},
							get children() {
								var e = a4(), n = e.firstChild;
								n.firstChild;
								var r = n.nextSibling.nextSibling;
								return r.firstChild, q(n, () => f4(be()?.add ?? P(t).add ?? 0), null), q(r, () => f4(be()?.del ?? P(t).del ?? 0), null), e;
							}
						}), null), q(i, L(z, {
							get when() {
								return _e(t);
							},
							get children() {
								return o4();
							}
						}), null), q(i, L(R, {
							get each() {
								return ku(be());
							},
							children: (e) => (() => {
								var t = c4(), n = t.firstChild;
								return n.firstChild, q(t, () => e.text, n), q(n, () => e.why, null), T(() => W(t, "title", e.why)), t;
							})()
						}), null), q(n, L(ze, {
							get fallback() {
								return l4();
							},
							get children() {
								return [L(B, {
									get when() {
										return V(() => ye()?.state === "error")() && ye();
									},
									children: (e) => (() => {
										var n = u4(), r = n.firstChild, i = r.nextSibling;
										return q(n, () => e().message, r), i.$$click = () => a()?.refreshFiles([t]), n;
									})()
								}), L(B, {
									get when() {
										return be();
									},
									children: (n) => L(Fu, {
										get scope() {
											return a();
										},
										get scopeKey() {
											return v();
										},
										get file() {
											return P(t);
										},
										get index() {
											return k();
										},
										mode: "unified",
										get shown() {
											return w(t);
										},
										get absolute() {
											return ee(t);
										},
										scroller: () => r,
										onShowInConversation: (t, n) => void r2(e.session, t, n),
										onOpenTurn: (e, t) => Ea({
											scope: `t:${e}`,
											path: t
										}),
										onRendered: re,
										get data() {
											return n();
										},
										get view() {
											return Se();
										}
									})
								})];
							}
						}), null), T((e) => {
							var t = A(d) ?? void 0, r = Te();
							return t !== e.e && W(n, "data-slide", e.e = t), r !== e.t && W(n, "aria-label", e.t = r), e;
						}, {
							e: void 0,
							t: void 0
						}), n;
					})()
				})), m.$$click = () => fe(-1), q(g, () => k() + 1, _), q(g, () => x().length, null), y.$$click = () => fe(1), b.$$click = () => pe(-1), S.$$click = () => pe(1), T((e) => {
					var t = ee(s()), n = l(), r = k() <= 0, i = k() < 0 || k() >= x().length - 1;
					return t !== e.e && W(c, "title", e.e = t), n !== e.t && W(f, "aria-expanded", e.t = n), r !== e.a && (m.disabled = e.a = r), i !== e.o && (y.disabled = e.o = i), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			}
		}), ae), q(ae, p), T((e) => {
			var n = !!za(), r = !_(), i = !!s(), a = va(v() ?? "s") !== null, c = v() === "s", l = v() === "g:head", u = v() === "g:branch";
			return n !== e.e && t.classList.toggle("wrap", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && (o.hidden = e.a = i), a !== e.o && W(y, "aria-pressed", e.o = a), c !== e.i && W(C, "aria-pressed", e.i = c), l !== e.n && W(E, "aria-pressed", e.n = l), u !== e.s && W(D, "aria-pressed", e.s = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), t;
	})();
}
U([
	"click",
	"keydown",
	"touchstart"
]);
// src/web/conversation/asks/forms.tsx
var m4 = /*#__PURE__*/ H("<div class=ask-tool>"), h4 = /*#__PURE__*/ H("<pre class=ask-input>"), g4 = /*#__PURE__*/ H("<div class=ask-qtext>"), _4 = /*#__PURE__*/ H("<ul class=ask-opts-ro>"), v4 = /*#__PURE__*/ H("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), y4 = /*#__PURE__*/ H("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), b4 = /*#__PURE__*/ H("<span class=ask-desc> "), x4 = /*#__PURE__*/ H("<li>"), S4 = /*#__PURE__*/ H("<li> <span class=ask-desc>"), C4 = /*#__PURE__*/ H("<div class=ask-err role=alert>"), w4 = /*#__PURE__*/ H("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), T4 = /*#__PURE__*/ H("<div class=ask-qhead>"), E4 = /*#__PURE__*/ H("<span class=ask-desc> (pick any)"), D4 = /*#__PURE__*/ H("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), O4 = /*#__PURE__*/ H("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), k4 = /*#__PURE__*/ H("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), A4 = /*#__PURE__*/ H("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), j4 = /*#__PURE__*/ H("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), M4 = /*#__PURE__*/ H("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), N4 = /*#__PURE__*/ H("<span class=ask-req title=required> *"), P4 = /*#__PURE__*/ H("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), F4 = /*#__PURE__*/ H("<input type=checkbox data-nav data-testid=ask-field>"), I4 = /*#__PURE__*/ H("<select data-nav data-testid=ask-field><option value>—"), L4 = /*#__PURE__*/ H("<option>"), R4 = /*#__PURE__*/ H("<input data-nav data-testid=ask-field>"), z4 = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), B4 = (e) => typeof e == "string" ? { label: e } : {
	label: $(z4(e).label),
	description: $(z4(e).description) || void 0
}, V4 = (e) => {
	let t = z4(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(z4(e).question),
		header: $(z4(e).header) || void 0,
		multiSelect: !!z4(e).multiSelect,
		options: (Array.isArray(z4(e).options) ? z4(e).options : []).map(B4)
	}));
}, H4 = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(z4(e).id) || $(z4(e).label),
		label: $(z4(e).label) || $(z4(e).id),
		description: $(z4(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, U4 = (e) => {
	let t = z4(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = z4(e);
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
function W4(e) {
	let t = z4(e.payload);
	if (e.kind === "question") {
		let t = V4(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var G4 = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], K4 = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function q4(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (K4(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var J4 = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function Y4(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function X4(e) {
	return L(z, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return L(Z4, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return V(() => e.ask.kind === "question")() ? L(Q4, e) : V(() => e.ask.kind === "plan")() ? L($4, e) : V(() => e.ask.kind === "permission")() ? L(e3, e) : L(t3, e);
		}
	});
}
function Z4(e) {
	let t = z4(e.ask.payload);
	return (() => {
		var n = v4(), r = n.firstChild;
		return q(n, L(z, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return L(R, {
					get each() {
						return V4(e.ask.payload);
					},
					children: (e) => (() => {
						var t = y4(), n = t.firstChild, r = n.nextSibling;
						return q(n, () => e.question), q(r, L(R, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = x4();
								return q(t, () => e.label, null), q(t, L(z, {
									get when() {
										return e.description;
									},
									get children() {
										var t = b4();
										return t.firstChild, q(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), q(n, L(z, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return L(Yc, {
					get text() {
						return $(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), q(n, L(z, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = m4();
					return q(e, () => $(t.tool)), e;
				})(), (() => {
					var e = h4();
					return q(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), q(n, L(z, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = g4();
					return q(e, () => $(t.message)), e;
				})(), (() => {
					var t = _4();
					return q(t, L(R, {
						get each() {
							return U4(e.ask.payload);
						},
						children: (e) => (() => {
							var t = S4(), n = t.firstChild, r = n.nextSibling;
							return q(t, () => e.label ?? e.name, n), q(t, () => e.required ? " *" : "", n), q(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function Q4(e) {
	let t, n = V4(e.ask.payload), [r, i] = C(n.map(() => [])), [a, o] = C(n.map(() => "")), [s, c] = C(n.map(() => !1)), [l, u] = C("");
	M(() => Y4(t));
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
		if (e.isComposing || q4(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (K4(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = J4(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = w4(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !K4(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? K(g, i) : t = i, q(i, L(R, {
			each: n,
			children: (t, n) => (() => {
				var i = D4(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return q(i, L(z, {
					get when() {
						return t.header;
					},
					get children() {
						var e = T4();
						return q(e, () => t.header), e;
					}
				}), c), q(c, () => t.question, null), q(c, L(z, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return E4();
					}
				}), null), q(i, L(R, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = O4(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), q(s, () => a() + 1), q(c, () => t.multiSelect ? "☐" : "○"), q(l, () => i.label, null), q(l, L(z, {
							get when() {
								return i.description;
							},
							get children() {
								var e = b4();
								return e.firstChild, q(e, () => i.description, null), e;
							}
						}), null), T((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && W(o, "data-q", i.e = s), c !== i.t && W(o, "data-o", i.t = c), l !== i.a && W(o, "role", i.a = l), u !== i.o && W(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), q(u, () => t.options.length + 1), q(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, T((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && W(i, "data-q", r.e = a), o !== r.t && W(i, "role", r.t = o), c !== r.a && W(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && W(l, "data-q", r.i = d), f !== r.n && W(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0,
					s: void 0
				}), T(() => h.value = a()[n()]), i;
			})()
		}), c), q(i, L(z, {
			get when() {
				return l();
			},
			get children() {
				var e = C4();
				return q(e, l), e;
			}
		}), c), u.$$click = m, T(() => u.disabled = e.busy), i;
	})();
}
function $4(e) {
	let t, n = z4(e.ask.payload), r = H4(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = C("");
	M(() => Y4(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || q4(e, t) || K4(e.target)) return;
		let n = J4(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = k4(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? K(_, l) : t = l, q(u, L(Yc, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), q(d, L(R, {
			each: r,
			children: (t, n) => (() => {
				var r = A4(), i = r.firstChild;
				return r.$$click = () => o(t), q(i, () => n() + 1), q(r, () => t.label, null), T((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, q(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), q(h, () => r.length + 1, g), T((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), T(() => m.value = i()), l;
	})();
}
function e3(e) {
	let t, n = z4(e.ask.payload), r = H4(n.choices, _t);
	M(() => Y4(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || q4(e, t)) return;
		let n = J4(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = j4(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? K(f, o) : t = o, q(s, () => $(n.tool)), q(c, () => $(n.summary) || $(n.input)), q(l, L(R, {
			each: r,
			children: (t, n) => (() => {
				var r = A4(), a = r.firstChild;
				return r.$$click = () => i(t), q(a, () => n() + 1), q(r, () => t.label, null), T((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), q(u, () => r.length, d), o;
	})();
}
function t3(e) {
	let t, n = U4(e.ask.payload), [r, i] = C(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = C("");
	M(() => Y4(t));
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
		e.isComposing || q4(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = M4(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? K(m, i) : t = i, q(o, () => $(z4(e.ask.payload).message)), q(i, L(R, {
			each: n,
			children: (t) => (() => {
				var n = P4(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, q(i, () => t.label ?? t.name, a), q(i, L(z, {
					get when() {
						return t.required;
					},
					get children() {
						return N4();
					}
				}), a), q(a, () => t.description, null), q(n, (() => {
					var n = V(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = F4();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && W(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.checked = r()[t.name]), n;
					})() : V(() => t.type === "enum")() ? (() => {
						var n = I4();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), q(n, L(R, {
							get each() {
								return (t.options ?? []).map(B4);
							},
							children: (e) => (() => {
								var t = L4();
								return q(t, () => e.label), T(() => t.value = e.label), t;
							})()
						}), null), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && W(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = R4();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), T((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && W(n, "type", r.e = i), a !== r.t && W(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), q(i, L(z, {
			get when() {
				return a();
			},
			get children() {
				var e = C4();
				return q(e, a), e;
			}
		}), u), d.$$click = c, f.$$click = () => e.onSubmit({ action: "decline" }), p.$$click = () => e.onSubmit({ action: "cancel" }), T((t) => {
			var n = e.busy, r = e.busy, i = e.busy;
			return n !== t.e && (d.disabled = t.e = n), r !== t.t && (f.disabled = t.t = r), i !== t.a && (p.disabled = t.a = i), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), i;
	})();
}
U([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var n3 = /*#__PURE__*/ H("<span class=ask-count data-testid=ask-count> asks"), r3 = /*#__PURE__*/ H("<span class=ask-count>answer on the computer"), i3 = /*#__PURE__*/ H("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), a3 = /*#__PURE__*/ H("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), o3 = /*#__PURE__*/ H("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), s3 = /*#__PURE__*/ H("<div class=ask-err role=alert data-testid=ask-error>"), c3 = /*#__PURE__*/ H("<div class=ask-ended role=status data-testid=ask-ended>");
function l3(e) {
	let t = Gn();
	return M(() => N(e_(e.session, xt(), t() === "phone" ? "phone" : "desktop"))), [L(z, {
		get when() {
			return Gg().length;
		},
		get children() {
			return L(u3, {});
		}
	}), L(z, {
		get when() {
			return V(() => !!Dg())() && (Kg() || kg());
		},
		get children() {
			return L(d3, {});
		}
	})];
}
function u3() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), gn() && Ln();
	});
	M(() => t.observe(e)), N(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => Gg()[0];
	return (() => {
		var t = i3(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		G(t, "click", Jg, !0);
		var c = e;
		return typeof c == "function" ? K(c, t) : e = t, q(r, () => G4(n()), i), q(a, () => W4(n())), q(t, L(z, {
			get when() {
				return Gg().length > 1;
			},
			get children() {
				var e = n3();
				return q(e, () => Gg().length, e.firstChild), e;
			}
		}), o), q(t, L(z, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return r3();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), Jg();
		}, q(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function d3() {
	let e = Gn(), t, n = () => kg()?.ask ?? Kg(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), Xg());
	};
	return M(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), N(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = o3(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && Xg();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? K(l, a) : t = a, q(s, () => G4(n())), q(o, L(z, {
			get when() {
				return V(() => qg().n > 1)() && !kg();
			},
			get children() {
				var e = a3(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => Zg(-1), q(n, () => qg().i + 1, r), q(n, () => qg().n, null), i.$$click = () => Zg(1), e;
			}
		}), c), G(c, "click", Xg, !0), q(a, L(z, {
			get when() {
				return kg();
			},
			get fallback() {
				return [L(z, {
					get when() {
						return Kg();
					},
					keyed: !0,
					children: (e) => L(X4, {
						ask: e,
						get busy() {
							return jg();
						},
						onSubmit: (t) => void n_(e, t)
					})
				}), L(z, {
					get when() {
						return Ng();
					},
					get children() {
						var e = s3();
						return q(e, Ng), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = c3();
				return q(t, () => e().note), t;
			})()
		}), null), T(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
U([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/attachments/DropTarget.tsx
var f3 = /*#__PURE__*/ H("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function p3() {
	let [e, t] = C(!1), n = () => ag() && th();
	return M(() => {
		let e = 0, r = (r) => {
			uy(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			uy(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			uy(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!uy(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = fy(r.dataTransfer);
			(i.length || a.length) && (xh(i, { folders: a }), Cg());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), N(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), L(z, {
		get when() {
			return V(() => !!e())() && n();
		},
		get children() {
			return f3();
		}
	});
}
// src/web/conversation/phone/PhoneHeader.tsx
var m3 = /*#__PURE__*/ H("<button type=button class=\"btn btn-text ph-action\">"), h3 = /*#__PURE__*/ H("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), g3 = /*#__PURE__*/ H("<span class=updated data-testid=conn>offline, reconnecting…"), _3 = /*#__PURE__*/ H("<div class=ph-meta data-testid=meta>"), v3 = /*#__PURE__*/ H("<button type=button class=\"btn btn-text\"data-testid=review-btn><span aria-hidden=true>±</span><span>Review changes"), y3 = /*#__PURE__*/ H("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), b3 = /*#__PURE__*/ H("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function x3(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = C(!1);
	E(() => {
		On() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => Hn().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = m3();
		return G(t, "click", e.onClick, !0), q(t, () => e.label), T((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && W(t, "title", n.e = r), i !== n.t && W(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var l = b3(), u = l.firstChild, d = u.firstChild, f = d.firstChild, p = f.nextSibling, m = p.nextSibling, h = m.nextSibling;
		return q(d, L(R, {
			get each() {
				return o("start");
			},
			children: s
		}), f), f.$$click = () => $t(!Qt()), q(f, L(Ko, {})), q(p, r), G(m, "click", Fi, !0), q(m, L(Xo, {})), q(d, L(z, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = h3(), n = e.firstChild;
				return G(e, "click", pn, !0), q(e, L(Yo, {}), n), q(n, () => t().files.length), T(() => e.classList.toggle("active", !!dn())), e;
			}
		}), h), q(d, L(R, {
			get each() {
				return o("end");
			},
			children: s
		}), h), h.$$click = () => a(!i()), q(u, L(z, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = _3();
				return q(e, L(z, {
					get when() {
						return n()?.branch;
					},
					children: (e) => L(Os, {
						cls: "meta-branch",
						get icon() {
							return L(ts, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return V(() => !!n().repoUrl)() ? ks(n().repoUrl, e()) : void 0;
						}
					})
				}), null), q(e, L(z, {
					get when() {
						return V(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => L(Os, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return L(ns, {});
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
				}), null), q(e, L(z, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return g3();
					}
				}), null), e;
			}
		}), null), q(u, L(z, {
			get when() {
				return i();
			},
			get children() {
				var t = y3(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return q(t, L(z, {
					get when() {
						return wa(e.session.state);
					},
					get children() {
						var e = v3();
						return e.$$click = () => {
							a(!1), fn(!1), $t(!1), Ta();
						}, e;
					}
				}), n), n.$$click = () => {
					cn(), a(!1);
				}, q(n, () => en() ? "Collapse tool calls" : "Expand tool calls"), r.$$click = () => {
					Ar(), a(!1);
				}, q(r, L(z, {
					get when() {
						return wr() === "dark";
					},
					get fallback() {
						return L(Qo, {});
					},
					get children() {
						return L(Zo, {});
					}
				}), i), q(i, () => wr() === "dark" ? "Light theme" : "Dark theme"), T(() => n.classList.toggle("active", !!en())), t;
			}
		}), null), T((e) => {
			var t = !!Qt(), n = !!mn(), r = !!i(), a = i();
			return t !== e.e && f.classList.toggle("active", e.e = t), n !== e.t && m.classList.toggle("active", e.t = n), r !== e.a && h.classList.toggle("active", e.a = r), a !== e.o && W(h, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), l;
	})();
}
U(["click"]);
// src/web/conversation/App.tsx
var S3 = /*#__PURE__*/ H("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function C3(e) {
	let t = Gn(), n = () => t() === "phone";
	return E(() => {
		En().classList.toggle("turns-open", Qt());
	}), E(() => {
		En().classList.toggle("files-pinned", dn());
	}), E(() => {
		En().classList.toggle("file-open", !!Y()), Y() && Pi();
	}), N(() => En().classList.remove("turns-open", "files-pinned", "file-open")), N(Yd), ga(e.session, xt()), M(() => N(n() ? H2() : F1(e.session))), E(() => {
		n() && Y() && (fn(!1), $t(!1));
	}), [
		L(z, {
			get when() {
				return n();
			},
			get fallback() {
				return L(As, { get session() {
					return e.session;
				} });
			},
			get children() {
				return L(x3, { get session() {
					return e.session;
				} });
			}
		}),
		L(Up, { get session() {
			return e.session;
		} }),
		L(z, {
			get when() {
				return V(() => !!n())() && (Qt() || dn());
			},
			get children() {
				var e = S3();
				return e.$$click = () => {
					$t(!1), fn(!1);
				}, e;
			}
		}),
		L(sm, {}),
		L(Qy, { get session() {
			return e.session;
		} }),
		L(n2, { get session() {
			return e.session;
		} }),
		L(z, {
			get when() {
				return n();
			},
			get fallback() {
				return L(R2, { get session() {
					return e.session;
				} });
			},
			get children() {
				return L(p4, { get session() {
					return e.session;
				} });
			}
		}),
		L(zp, { get session() {
			return e.session;
		} }),
		L(Fy, { get session() {
			return e.session;
		} }),
		L(l3, { get session() {
			return e.session;
		} }),
		L(Jf, {}),
		L(z, {
			get when() {
				return !n();
			},
			get children() {
				return L(p3, {});
			}
		})
	];
}
U(["click"]);
// src/web/conversation/data/controls.ts
function w3(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = T3(e), r = T3(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var T3 = (e) => e.epoch ?? e.state?.epoch;
function E3(e, t) {
	return e?.available ? w3(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function D3(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !vt.includes(e)) return;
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
var O3 = { state: "unloaded" }, k3 = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function A3(e, t = {}) {
	let n = t.transport ?? Tt(e), r = t.maxConcurrent ?? 6, [i, a] = Wt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: [],
		controls: null,
		protocol: null
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), m = [], h, g = !1, _ = /* @__PURE__ */ new Map(), v = [], y = 0, b = () => {
		for (; y < r && v.length;) y++, v.shift()();
	}, x = (e) => {
		let t = i.index?.turns[e - 1];
		return t && t.n === e && t.sealed ? t.rev : void 0;
	};
	function S(e, t) {
		let r = (_.get(e) ?? 0) + 1;
		_.set(e, r), v.push(async () => {
			try {
				let o = await n.fetch(`t/${e}${t === void 0 ? "" : `?rev=${t}`}`);
				if (!o.ok) throw Error(`turn ${e}: ${o.status}`);
				let s = await o.json();
				if (g || _.get(e) !== r) return;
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
					g || _.get(e) !== r || (i.turns[e]?.state === "data" ? C(e, !1) : a("turns", e, O3));
				}, 2e3);
			} finally {
				y--, b();
			}
		}), b();
	}
	let C = (e, t) => a("turns", e, Zt((e) => {
		e.state === "data" && (e.stale = t);
	}));
	function w(e) {
		a("turns", e, {
			state: "loading",
			rev: x(e) ?? 0
		}), S(e, x(e));
	}
	function T(e) {
		let t = i.turns[e];
		t && t.state !== "unloaded" && (t.state === "data" && C(e, !0), S(e, x(e)));
	}
	let D = (e) => {
		e.ops && a("prompt", {
			reachable: Object.values(e.ops).some(Boolean),
			ops: e.ops
		});
		for (let t of c) t(e);
	}, ee = (e) => {
		f.has(e.id) || e.state === "closed" || i.asks.findIndex((t) => t.id === e.id) < 0 && a("asks", i.asks.length, e);
	}, O = (e) => {
		let t = !f.has(e.id);
		if (f.add(e.id), t) for (let t of l) t(e);
		a("asks", i.asks.filter((t) => t.id !== e.id));
	}, A = (e) => {
		if (a("queued", Jt(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, j = (e) => {
		let t = w3(i.controls, e);
		t !== i.controls && a("controls", Jt(t));
	}, M = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, ...s } = e;
		if (e.protocol && a("protocol", { ...e.protocol }), o && j(o), r && a("queued", Jt(r, { key: "id" })), n) for (let e of n) ee(e);
		t && a("prompt", t);
		let c = i.index?.turns.length;
		k(() => {
			a("index", Jt(s, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = s.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (_.set(t, (_.get(t) ?? 0) + 1), a("turns", t, O3)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && T(t);
			}
		});
		let l = s.turns.at(-1);
		if (l && !l.sealed && (i.turns[l.n]?.state ?? "unloaded") === "unloaded" && w(l.n), c !== void 0 && s.turns.length > c) for (let e of m) e({
			n: s.turns.length,
			live: !1,
			added: s.turns.length - c
		});
	}, N = ({ n: e }) => {
		T(e);
		for (let t of m) t({
			n: e,
			live: !1,
			added: 0
		});
	}, P = (e) => {
		let t = i.turns[e.n], n = k3(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - k3(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? T(e.n) : k(() => {
				a("turns", e.n, Zt((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && S(e.n, void 0);
		for (let t of m) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, F;
	async function te(e = 0) {
		if (!g) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (g || (M(r), g)) return;
			h = D3(n, {
				since: r.seq,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => a("status", e),
				handlers: {
					index: M,
					turn: N,
					live: P,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: D,
					prompt: (e) => a("prompt", e),
					ask: ee,
					"ask-done": O,
					queue: A,
					controls: j,
					worktree: () => p.forEach((e) => e())
				}
			});
		} catch (t) {
			if (g) return;
			a("status", t.message === "missing" ? "missing" : "offline"), F = setTimeout(() => void te(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return te(), {
		id: e,
		state: i,
		ensureLoaded(e) {
			(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && w(e);
		},
		useTurn(e) {
			let t = typeof e == "function" ? e : () => e;
			return E(() => {
				let e = t();
				(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && w(e);
			}), () => i.turns[t()] ?? O3;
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
		onWorktree(e) {
			return p.add(e), () => void p.delete(e);
		},
		onActivity: (e) => void m.push(e),
		applyControlsState(e) {
			let t = E3(i.controls, e);
			t && t !== i.controls && a("controls", Jt(t));
		},
		close() {
			g = !0, clearTimeout(F), h?.close();
		}
	};
}
function j3(e, t) {
	return x((n) => {
		let r = A3(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function M3(e) {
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
function N3(e) {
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
				let c = new TextDecoder(), l = M3((e, t, r) => {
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
var P3 = /*#__PURE__*/ H("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), F3 = gt.major, I3;
function L3() {
	return P3();
}
var R3 = (e) => !e || e.major === F3;
function z3(e) {
	let [t, n] = C("pending");
	E(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (R3(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: F3
		});
	});
	let r = e.options.on ?? {};
	return E(j([J, yn], ([e, t]) => r.turn?.(e, t))), E(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: W4(e)
		}));
		r.ask?.(t);
	}), E(j(() => lg() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), E(j(() => e.session.state.status, (e) => r.status?.(e))), L(ze, { get children() {
		return [L(B, {
			get when() {
				return t() === "update";
			},
			get children() {
				return L(L3, {});
			}
		}), L(B, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return L(bt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return L(Yn, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return L(C3, { get session() {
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
function B3(e, t) {
	if (I3) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), kn(!0), An(e), Cr(e), Nn(), Un(t.actions ?? []), Ir(), t.theme ? Vr(t.theme) : kr();
	let r = j3(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Ye(() => L(z3, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, I3 = void 0, i(), r.close(), Ec(), jc(), Fn(void 0), Eg(), l1(), Nn(), Un([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--header-h",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "review-open", "mmd-locked"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		An(void 0), kn(!1), Cr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return I3 = o, Object.assign(o, {
		unmount: o,
		openAsk: Yg
	});
}
export { vt as SSE_NAMES, F3 as SUPPORTED_PROTOCOL_MAJOR, N3 as fetchEvents, B3 as mountConversation };
