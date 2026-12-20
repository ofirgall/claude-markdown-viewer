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
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = typeof Proxy == "function", s = Symbol("solid-track"), c = { equals: i }, l = null, u = _e, d = 1, f = 2, p = {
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
		return he(s, !0);
	} finally {
		_ = n, h = r;
	}
}
function S(e) {
	return () => A(() => Se(e));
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
	u = ve;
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
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = m, g && e && u ? (g.promises.delete(e), u = !1, he(() => {
			g.running = !0, M(t, n);
		}, !1)) : M(t, n)), t;
	}
	function M(e, t) {
		he(() => {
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
		if (n !== void 0) j(s, void 0, we(n), t);
		else return ee(r) ? (s = r, "v" in r ? (r.s === 1 ? j(s, r.v, void 0, t) : j(s, void 0, we(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), he(() => {
			k(f ? "refreshing" : "pending"), E();
		}, !1), r.then((e) => j(r, e, void 0, t), (e) => j(r, void 0, we(e), t)))) : (j(s, r, void 0, t), r);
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
	return he(e, !1);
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
		return he(t, !0);
	} catch (e) {
		Ee(e);
	} finally {
		h = n, _ = r;
	}
}
var [ne, re] = /*@__PURE__*/ C(!1);
function ie(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: Oe(n),
		defaultValue: e
	};
}
function ae(e) {
	let t;
	return h && h.context && (t = h.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function oe(e) {
	let t = D(e), n = D(() => De(t()));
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
			v = null, he(() => ye(this), !1), v = e;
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
		e.observers && e.observers.length && he(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = g && g.running;
				r && g.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? v.push(n) : y.push(n), n.observers && be(n)), r ? n.tState = d : n.state = d);
			}
			if (v.length > 1e6) throw v = [], Error();
		}, !1);
	}
	return t;
}
function de(e) {
	if (!e.fn) return;
	Se(e, !0);
	let t = b;
	fe(e, g && g.running && g.sources.has(e) ? e.tValue : e.value, t), g && !g.running && g.sources.has(e) && queueMicrotask(() => {
		he(() => {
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
		return e.pure && (g && g.running ? (e.tState = d, e.tOwned && e.tOwned.forEach((e) => Se(e)), e.tOwned = void 0) : (e.state = d, e.owned && e.owned.forEach((e) => Se(e)), e.owned = null)), e.updatedAt = n + 1, Ee(t);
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
	if ((t ? e.tState : e.state) === f) return ye(e);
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
			v = null, he(() => ye(e, n[0]), !1), v = t;
		}
	}
}
function he(e, t) {
	if (v) return e();
	let n = !1;
	t || (v = []), y ? n = !0 : y = [], b++;
	try {
		let t = e();
		return ge(n), t;
	} catch (e) {
		n || (y = null), v = null, Ee(e);
	}
}
function ge(e) {
	if (v &&= (_e(v), null), e) return;
	let t;
	if (g) {
		if (!g.promises.size && !g.queue.size) {
			let e = g.sources, n = g.disposed;
			y.push.apply(y, g.effects), t = g.resolve;
			for (let e of y) "tState" in e && (e.state = e.tState), delete e.tState;
			g = null, he(() => {
				for (let e of n) Se(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) Se(t.owned[e]);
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
	y = null, n.length && he(() => u(n), !1), t && t();
}
function _e(e) {
	for (let t = 0; t < e.length; t++) me(e[t]);
}
function ve(e) {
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
function ye(e, t) {
	let n = g && g.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === d ? i !== t && (!i.updatedAt || i.updatedAt < b) && me(i) : e === f && ye(i, t);
		}
	}
}
function be(e) {
	let t = g && g.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = f : r.state = f, r.pure ? v.push(r) : y.push(r), r.observers && be(r));
	}
}
function xe(e) {
	g && g.sources.has(e) && (g.sources.delete(e), delete e.tValue);
}
function Se(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || ce(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !g || xe(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) Se(e.tOwned[n]);
		delete e.tOwned;
	}
	if (g && g.running && e.pure) Ce(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) Se(e.owned[n]);
		e.owned = null;
	}
	if (t || xe(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	g && g.running ? e.tState = 0 : e.state = 0;
}
function Ce(e, t) {
	if (t || (e.tState = 0, g.disposed.add(e), xe(e)), e.owned) for (let t = 0; t < e.owned.length; t++) Ce(e.owned[t]);
}
function we(e) {
	return e instanceof Error ? e : Error(typeof e == "string" ? e : "Unknown error", { cause: e });
}
function Te(e, t, n) {
	try {
		for (let n of t) n(e);
	} catch (e) {
		Ee(e, n && n.owner || null);
	}
}
function Ee(e, t = h) {
	let n = l && t && t.context && t.context[l], r = we(e);
	if (!n) throw r;
	y ? y.push({
		fn() {
			Te(r, n, t);
		},
		state: d
	}) : Te(r, n, t);
}
function De(e) {
	if (typeof e == "function" && !e.length) return De(e());
	if (Array.isArray(e)) {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = De(e[n]);
			if (Array.isArray(r)) {
				if (r.length < 32768) t.push.apply(t, r);
				else for (let e = 0; e < r.length; e++) t.push(r[e]);
			} else t.push(r);
		}
		return t;
	}
	return e;
}
function Oe(e, t) {
	return function(t) {
		let n;
		return T(() => n = A(() => (h.context = {
			...h.context,
			[e]: t.value
		}, oe(() => t.children))), void 0), n;
	};
}
var ke = Symbol("fallback");
function Ae(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function je(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0, c = t.length > 1 ? [] : null;
	return N(() => Ae(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[s], A(() => {
			let e, t, s, m, h, g, _, v, y;
			if (u === 0) o !== 0 && (Ae(a), a = [], r = [], i = [], o = 0, c &&= []), n.fallback && (r = [ke], i[0] = x((e) => (a[0] = e, n.fallback())), o = 1);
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
function Me(e, t, n = {}) {
	let r = [], i = [], a = [], o = [], c = 0, l;
	return N(() => Ae(a)), () => {
		let u = e() || [], d = u.length;
		return u[s], A(() => {
			if (d === 0) return c !== 0 && (Ae(a), a = [], r = [], i = [], c = 0, o = []), n.fallback && (r = [ke], i[0] = x((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === ke && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? o[l](() => u[l]) : l >= r.length && (i[l] = x(f));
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
function I(e, t) {
	return A(() => e(t || {}));
}
function Ne() {
	return !0;
}
var Pe = {
	get(e, t, n) {
		return t === a ? n : e.get(t);
	},
	has(e, t) {
		return t === a || e.has(t);
	},
	set: Ne,
	deleteProperty: Ne,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: Ne,
			deleteProperty: Ne
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function Fe(e) {
	return (e = typeof e == "function" ? e() : e) ? e : {};
}
function Ie() {
	for (let e = 0, t = this.length; e < t; ++e) {
		let t = this[e]();
		if (t !== void 0) return t;
	}
}
function Le(...e) {
	let t = !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t ||= !!r && a in r, e[n] = typeof r == "function" ? (t = !0, D(r)) : r;
	}
	if (o && t) return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = Fe(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in Fe(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(Fe(e[n])));
			return [...new Set(t)];
		}
	}, Pe);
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
				get: Ie.bind(n[t] = [o.get.bind(i)])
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
var Re = (e) => `Stale read from <${e}>.`;
function L(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(je(() => e.each, e.children, t || void 0));
}
function ze(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(Me(() => e.each, e.children, t || void 0));
}
function R(e) {
	let t = e.keyed, n = D(() => e.when, void 0, void 0), r = t ? n : D(n, void 0, { equals: (e, t) => !e == !t });
	return D(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? A(() => a(t ? i : () => {
				if (!A(r)) throw Re("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function Be(e) {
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
			if (A(n)()?.[0] !== r) throw Re("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function z(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var Ve = /*#__PURE__*/ new Set([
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
]), He = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), Ue = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), We = /*#__PURE__*/ Object.assign(Object.create(null), {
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
function Ge(e, t) {
	let n = We[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var Ke = /*#__PURE__*/ new Set([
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
]), qe = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, B = (e) => D(() => e());
function Je(e, t, n) {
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
var Ye = "_$DX_DELEGATE";
function Xe(e, t, n, r = {}) {
	let i;
	return x((r) => {
		i = r, t === document ? e() : K(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function V(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => A(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function H(e, t = window.document) {
	let n = t[Ye] || (t[Ye] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, lt));
	}
}
function U(e, t, n) {
	at(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Ze(e, t, n, r) {
	at(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function Qe(e, t, n) {
	at(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function $e(e, t) {
	at(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function W(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function et(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (st(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (st(e, i, !0), n[i] = o);
	}
	return n;
}
function tt(e, t, n) {
	if (!t) return n ? U(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function nt(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function rt(e, t = {}, n, r) {
	let i = {};
	return r || T(() => i.children = ut(e, t.children, i.children)), T(() => typeof t.ref == "function" && G(t.ref, e)), T(() => it(e, t, n, !0, i, !0)), i;
}
function G(e, t, n) {
	return A(() => e(t, n));
}
function K(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return ut(e, t, r, n);
	T((r) => ut(e, t(), r, n), r);
}
function it(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = ct(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || ut(e, t.children) : i[o] = ct(e, o, t[o], i[o], n, a, t);
}
function at(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function ot(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function st(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function ct(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return tt(e, n, r);
	if (t === "classList") return et(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = Ke.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (W(e, i, n, a), a && H([i]));
	} else if (t.slice(0, 5) === "attr:") U(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") Qe(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = He.has(t)) || !i && ((u = Ge(t, e.tagName)) || (c = Ve.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (at(e)) return n;
		t === "class" || t === "className" ? $e(e, n) : s && !c && !l ? e[ot(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && qe[t.split(":")[0]];
		r ? Ze(e, r, t, n) : U(e, Ue[t] || t, n);
	}
	return n;
}
function lt(e) {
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
function ut(e, t, n, r, i) {
	let a = at(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = pt(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = pt(e, n, r);
	} else if (o === "function") return T(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = ut(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (dt(o, t, n, i)) return T(() => n = ut(e, o, n, r, !0)), () => n;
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
			if (n = pt(e, n, r), s) return n;
		} else c ? n.length === 0 ? ft(e, o, r) : Je(e, n, o) : (n && pt(e), ft(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = pt(e, n, r, t);
			pt(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function dt(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = dt(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = dt(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function ft(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function pt(e, t, n, r) {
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
var mt = "http://www.w3.org/2000/svg";
function ht(e, t = !1, n = void 0) {
	return t ? document.createElementNS(mt, e) : document.createElement(e, { is: n });
}
function gt(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = F(), o, s = !!t.context;
	return E(() => {
		s && (F().user = s = !1), o ||= te(a, () => D(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = C(!1);
			x((n) => K(t, () => e() ? n() : o(), null)), N(() => n(!0));
		} else {
			let i = ht(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), K(a, o), t.appendChild(i), e.ref && e.ref(i), N(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
// src/shared/ask-protocol.ts
var _t = {
	major: 1,
	minor: 4
}, vt = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], yt = [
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
	"worktree",
	"status"
], bt = ie(), xt = bt.Provider;
function St() {
	let e = ae(bt);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
var Ct = () => new DOMException("The upload was aborted.", "AbortError");
function wt(e) {
	let t = new Headers();
	for (let n of e.trim().split(/[\r\n]+/)) {
		let e = n.indexOf(":");
		if (e > 0) try {
			t.append(n.slice(0, e).trim(), n.slice(e + 1).trim());
		} catch {}
	}
	return t;
}
function Tt(e, t, n, r = {}, i = {}) {
	return new Promise((a, o) => {
		if (r.signal?.aborted) return o(Ct());
		let s = new e(), c = () => s.abort(), l = () => r.signal?.removeEventListener("abort", c);
		s.open("POST", t), s.withCredentials = !1;
		for (let [e, t] of Object.entries(i)) s.setRequestHeader(e, t);
		n.type && s.setRequestHeader("content-type", n.type), s.responseType = "text", s.upload.onprogress = (e) => r.onProgress?.(e.loaded, e.lengthComputable ? e.total : n.size), s.onload = () => {
			l();
			let e = s.status >= 200 && s.status <= 599 ? s.status : 500;
			a(new Response(e === 204 || e === 205 || e === 304 ? null : s.responseText, {
				status: e,
				statusText: s.statusText,
				headers: wt(s.getAllResponseHeaders())
			}));
		}, s.onerror = () => {
			l(), o(/* @__PURE__ */ TypeError("The upload failed: the viewer is not reachable."));
		}, s.ontimeout = s.onerror, s.onabort = () => {
			l(), o(Ct());
		}, r.signal?.addEventListener("abort", c, { once: !0 }), s.send(n);
	});
}
function Et(e, t = {}) {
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
			for (let e of yt) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		},
		upload(e, n, i) {
			return Tt(t.XMLHttpRequest ?? XMLHttpRequest, r(e), n, i, { "x-mdp": "1" });
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var Dt = Symbol("store-raw"), Ot = Symbol("store-node"), kt = Symbol("store-has"), At = Symbol("store-self");
function jt(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, zt) }), !Array.isArray(e))) {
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
function Mt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function Nt(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[Dt]) return n;
	if (!Mt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = Nt(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = Nt(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function Pt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function Ft(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = C(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function It(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Ot || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Lt(e) {
	P() && Ft(Pt(e, Ot), At)();
}
function Rt(e) {
	return Lt(e), Reflect.ownKeys(e);
}
var zt = {
	get(e, t, n) {
		if (t === Dt) return e;
		if (t === a) return n;
		if (t === s) return Lt(e), n;
		let r = Pt(e, Ot), i = r[t], o = i ? i() : e[t];
		if (t === Ot || t === kt || t === "__proto__") return o;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			P() && (typeof o != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (o = Ft(r, t, o)());
		}
		return Mt(o) ? jt(o) : o;
	},
	has(e, t) {
		return t === Dt || t === a || t === s || t === Ot || t === kt || t === "__proto__" || (P() && Ft(Pt(e, kt), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Rt,
	getOwnPropertyDescriptor: It
};
function Bt(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[kt] && e[kt][t] && i !== void 0 && e[kt][t].$()) : (e[t] = n, e[kt] && e[kt][t] && i === void 0 && e[kt][t].$());
	let o = Pt(e, Ot), s;
	if ((s = Ft(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = Ft(o, "length", a)) && s.$(e.length);
	}
	(s = o[At]) && s.$();
}
function Vt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		Ht(i) || Bt(e, i, t[i]);
	}
}
function Ht(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Ut(e, t) {
	if (typeof t == "function" && (t = t(e)), t = Nt(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && Bt(e, n, r);
		}
		Bt(e, "length", r);
	} else Vt(e, t);
}
function Wt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && Ht(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Wt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Wt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Wt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Wt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = Nt(a), r === void 0 || Mt(i) && Mt(a) && !Array.isArray(a) ? Vt(i, a) : Bt(e, r, a));
}
function Gt(...[e, t]) {
	let n = Nt(e || {}), r = Array.isArray(n), i = jt(n);
	function a(...e) {
		k(() => {
			r && e.length === 1 ? Ut(n, e[0]) : Wt(n, e);
		});
	}
	return [i, a];
}
var Kt = Symbol("store-root");
function qt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Jt(e, t, n, r, i) {
	if (qt(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Kt && (!Mt(e) || !Mt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		Bt(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) Jt(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) Bt(a, n, e[n]);
				for (; n < e.length; n++) Bt(a, n, f[n]), Jt(e[n], a, n, r, i);
				a.length !== e.length && Bt(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (Bt(a, n, f[n]), Jt(e[n], a, n, r, i)) : Bt(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) Jt(e[t], a, t, r, i);
		a.length !== e.length && Bt(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) qt(s[t]) || Jt(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && Bt(a, c[t], void 0);
}
function Yt(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = Nt(e);
	return (e) => {
		if (!Mt(e) || !Mt(i)) return i;
		let t = Jt(i, { [Kt]: e }, Kt, n, r);
		return t === void 0 ? e : t;
	};
}
var Xt = /* @__PURE__ */ new WeakMap(), Zt = {
	get(e, t) {
		if (t === Dt) return e;
		let n = e[t];
		if (t === a || t === s || t === Ot || t === kt || t === "__proto__") return n;
		let r;
		return Mt(n) ? Xt.get(n) || (Xt.set(n, r = new Proxy(n, Zt)), r) : n;
	},
	set(e, t, n) {
		return Bt(e, t, Nt(n)), !0;
	},
	deleteProperty(e, t) {
		return Bt(e, t, void 0, !0), !0;
	}
};
function Qt(e) {
	return (t) => {
		if (Mt(t)) {
			let n;
			(n = Xt.get(t)) || Xt.set(t, n = new Proxy(t, Zt)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [$t, en] = C(!1), [tn, nn] = C(!1), [rn, an] = Gt({}), on = (e) => rn[e] ?? tn();
function sn(e, t) {
	on(e) !== t && an(e, t);
}
function cn(e) {
	k(() => {
		nn(e), an(Yt({}));
	});
}
var ln = () => cn(!tn()), [un, dn] = C(!1), [fn, pn] = C(!1), mn = () => {
	pn(!fn());
}, [hn, gn] = C(!1), [_n, vn] = C(!0), [q, yn] = C(0), [bn, xn] = C(0), [Sn, Cn] = C(0), [J, wn] = C(null), [Tn, En] = C(!1), [Dn, On] = C(void 0);
function kn(e) {
	return On(() => e), () => {
		Dn() === e && On(void 0);
	};
}
var An = { backAt: -1e9 }, jn, Y = () => jn ?? document.body, Mn = !1, Nn = () => Mn, Pn = (e) => {
	Mn = e;
}, Fn = (e) => {
	jn = e;
}, In = [], Ln = (e) => {
	In.push(e);
};
function Rn() {
	k(() => {
		for (let e of In) e();
		en(!1), nn(!1), dn(!1), pn(!1), gn(!1), vn(!0), yn(0), xn(0), Cn(0), wn(null), En(!1), an(Yt({}));
	});
}
// src/web/conversation/nav.ts
var zn, Bn = (e) => {
	zn = e;
};
function Vn(e, t) {
	zn && zn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, zn.count())), t);
}
var Hn = (e) => zn?.scrollToEnd(e);
function Un(e) {
	e ? Hn() : zn ? zn.stopFollow() : vn(!1);
}
var Wn = () => Un(!_n()), Gn = () => zn?.userScroll(), Kn = () => zn?.count() ?? 0, [qn, Jn] = C([]), Yn = ie(() => "desktop"), Xn = () => ae(Yn), [Zn, Qn] = C("desktop"), $n = () => Zn() === "phone";
function er(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return E(() => {
		let e = t();
		Qn(e), Y().classList.toggle("layout-phone", e === "phone");
	}), N(() => {
		Qn("desktop"), Y().classList.remove("layout-phone");
	}), I(Yn.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [tr, nr] = C(!1), rr, ir = () => {
	clearTimeout(rr), nr(!0);
}, ar = () => {
	clearTimeout(rr), rr = setTimeout(() => nr(!1), 250);
}, or = () => fn() || !$n() && tr(), [sr, cr] = C(!1), [lr, ur] = C("s");
function dr(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function fr(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var pr = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function mr(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function hr(e) {
	Nn() || (J() === null ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href)), wn(e);
}
function gr() {
	J() !== null && (!Nn() && history.state?.mdpFile ? history.back() : (An.backAt = performance.now(), wn(null)));
}
function _r() {
	if (Nn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (An.backAt = performance.now()), wn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var vr = 200, yr = 4, br = /* @__PURE__ */ new Map(), xr = /* @__PURE__ */ new Map(), Sr = [], Cr = 0;
function wr() {
	for (; Cr < yr && Sr.length;) Cr++, Sr.shift()();
}
function Tr(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = br.get(i);
	if (a) return Promise.resolve(a);
	let o = xr.get(i);
	return o || (o = new Promise((t, a) => {
		Sr.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				br.set(i, e), br.size > vr && br.delete(br.keys().next().value), t(e);
			}, a).finally(() => {
				Cr--, xr.delete(i), wr();
			});
		}), wr();
	}), xr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var Er = {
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
}, Dr = document.documentElement, Or = (e) => {
	Dr = e ?? document.documentElement;
}, [kr, Ar] = C(Dr.dataset.theme || "dark"), jr = "cp-theme:default";
function Mr() {
	let e = getComputedStyle(Dr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function Nr(e) {
	Dr.dataset.theme = e, Ar(e);
}
function Pr() {
	let e = Mr();
	jr = `cp-theme:${e.name}`;
	let t = Er.get(jr);
	Nr(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function Fr() {
	let e = kr() === "dark" ? "light" : "dark";
	Er.set(jr, e), Nr(e);
}
var Ir = [
	50,
	70,
	95
], [Lr, Rr] = C(70);
function zr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	Dr.style.setProperty("--w", String(t / 100)), Rr(t), Er.set("cp-width", String(t));
}
var Br = () => zr(Ir.find((e) => e > Lr()) ?? Ir[0]), Vr = () => zr(Number(Er.get("cp-width")) || 70), [Hr, Ur] = C(Er.get("cp-header") === "pinned");
function Wr() {
	let e = !Hr();
	Er.set("cp-header", e ? "pinned" : "collapsed"), Ur(e);
}
var Gr = Er, Kr = (e) => Nr(e), [qr, Jr] = C(Er.get("cp-diff-view") === "split" ? "split" : "unified");
function Yr(e) {
	Er.set("cp-diff-view", e), Jr(e);
}
var Xr = () => Yr(qr() === "split" ? "unified" : "split"), Zr = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, Qr = (e) => Math.round(e / 60) * 60;
function $r(e, t, n = ei()) {
	let r = `mdp:h:${e}`, i = Qr(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return Zr.base + n * Zr.promptLine + e.items * Zr.perItem + e.counts.code * Zr.perCode + e.counts.diagrams * Zr.perDiagram;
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
			let t = Qr(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function ei() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
var ti = 44, ni = (e, t, n) => Math.min(n, Math.max(t, e));
function ri(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = $r(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		_n() && vn(!1);
	}, C = () => {
		k(() => {
			vn(!0), Cn(0);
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
		e !== q() && M(e);
	}, M = (e) => {
		yn(e), Ne();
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
		}, e(a + ti));
		for (let e of s.values()) N.observe(e.sentinel), P.observe(e.sentinel);
	}
	let te, ne = () => {
		clearTimeout(te), te = setTimeout(F, 150);
	};
	window.addEventListener("resize", ne), F();
	let re = document.createElement("div");
	re.className = "end-sentinel", re.setAttribute("aria-hidden", "true");
	let ie = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && re.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !_n() && C();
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
			fe = !1, _n() || se();
		}));
	}, me = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		_n() || ce(), t && g && Ae(g.n, g.align, !1), _n() || se();
		for (let e of de) e();
	}), he = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < _e - .5 && (ve = b()), _e = r, _n() && w();
	}), ge = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, F());
	}), _e = n().scrollHeight, ve = -1e9, ye = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		pe();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && _n() && !Se && b() >= be && (r < _e - .5 || b() - ve < 500 || i);
		if (_e = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), le = null, t < 0) {
				if (a) return;
				if (_n() && b() < xe && b() >= be) {
					w();
					return;
				}
				S(), m = !1;
			} else !_n() && (Se || b() < be) && (m = !0, h && C());
		}
	}, be = 0, xe = 0, Se = !1, Ce = () => {
		p = 0, be = b() + 800;
	}, we = Ce, Te = (e) => {
		J() || (Ce(), le = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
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
	window.addEventListener("scroll", ye, { passive: !0 }), window.addEventListener("scrollend", ke, { passive: !0 });
	function Ae(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(se)), pe();
	}
	function je(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(ue), le = s.get(e) ?? null, ue = setTimeout(() => {
			le = null;
		}, 2e3), Ae(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !_n() && re.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let Me = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), xn(s.size), D.observe(e.el), ee.observe(e.el), N.observe(e.sentinel), P.observe(e.sentinel), q() || j(), () => {
				if (D.unobserve(e.el), ee.unobserve(e.el), N.unobserve(e.sentinel), P.unobserve(e.sentinel), me.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), O.delete(e.n) && e.n === A) {
					A = 0;
					for (let e of O) e > A && (A = e);
				}
				xn(s.size), j();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(re), ie.observe(re), he.observe(e));
			let t = i();
			t && ge.observe(t);
			let n = Nn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? je(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, Ne();
			}));
		},
		scrollToTurn: (e, t = {}) => je(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, be = 0, xe = b() + 600, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: Ne,
		count: () => s.size,
		userScroll: Ce,
		stopFollow() {
			S(), m = !1, g = null, be = 0;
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
				he,
				ge
			]) e.disconnect();
			window.removeEventListener("scroll", ye), window.removeEventListener("scrollend", ke), window.removeEventListener("wheel", Te), window.removeEventListener("keydown", Ee), window.removeEventListener("touchmove", we), window.removeEventListener("pointerdown", De), window.removeEventListener("pointerup", Oe), window.removeEventListener("pointercancel", Oe), window.removeEventListener("hashchange", Pe), window.removeEventListener("resize", ne), Bn(void 0);
		}
	}, I;
	function Ne() {
		Nn() || !v || I || (I = setTimeout(() => {
			if (I = void 0, d || J()) return;
			let e = _n() || !q() ? "" : `#turn-${q()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Pe = () => {
		if (performance.now() - An.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== q() && je(ni(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return Nn() || window.addEventListener("hashchange", Pe), Bn(Me), Me;
}
// src/web/conversation/viewport.ts
var ii = 8, ai = () => document.querySelector("header")?.getBoundingClientRect().height || 49, oi = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), si = () => ai() + ii + oi(), ci = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function li(e, t = 5e3, n = () => !1) {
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
var ui = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function di(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return li(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var fi = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", pi = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel";
function mi(e) {
	return e.closest("details.tool-group") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var hi = 10;
async function gi(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(pi) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > hi) {
			if (await ui(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && mi(e.parentElement);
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
		i.sort((e, t) => vi(e).compareBoundaryPoints(Range.START_TO_START, vi(t)));
	}
	return i;
}
var _i = /* @__PURE__ */ new WeakMap();
function vi(e) {
	if (e.range) return e.range;
	let t = _i.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), _i.set(e, t)), t;
}
var yi = (e) => (e.block ?? e.range).getBoundingClientRect(), bi = [];
function xi() {
	for (let e of bi) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	bi.length = 0;
}
function Si() {
	fi() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), xi();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function Ci(e, t) {
	fi() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), fi()) {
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
		bi.push(i);
	}
}
// src/web/conversation/search/state.ts
var wi = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function Ti() {
	let e = Object.fromEntries(wi.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(Gr.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [Ei, Di] = C(""), [Oi, ki] = C(Gr.get("cp-search-all") === "1" ? "all" : "turn"), [Ai, ji] = C(Ti()), [Mi, Ni] = C({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [Pi, Fi] = C(0);
function Ii(e) {
	Gr.set("cp-search-all", e === "all" ? "1" : "0"), ki(e);
}
function Li(e) {
	let t = {
		...Ai(),
		[e]: !Ai()[e]
	};
	Gr.set("cp-search-in", JSON.stringify(t)), ji(t);
}
function Ri() {
	J() || (gn(!0), Fi((e) => e + 1));
}
function zi() {
	gn(!1);
}
var Bi = () => hn() ? zi() : Ri(), Vi, Hi, Ui = 0, Wi = 0, Gi = 0, Ki = [], qi = 0, X = null, Ji = /* @__PURE__ */ new Map(), Yi = Promise.resolve(), Xi, Zi, Qi = () => Ei().toLowerCase(), $i = () => new Set(wi.filter((e) => Ai()[e])), ea = () => hn() && !!Ei().trim() && $i().size > 0, ta = () => Ki.map((e) => e.turn);
function na(e = !1, t = !1) {
	if (!ea()) {
		Ni({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => Oi() === "turn" ? Ji.get(e.turn)?.length ?? 0 : X?.turn === e.turn && Ji.has(e.turn) ? Ji.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Ki) X && e.turn < X.turn && (i += n(e)), r += n(e);
	Ni({
		cur: X ? i + X.i + 1 : 0,
		total: r,
		turns: Ki.length,
		busy: e,
		error: t
	});
}
var ra = () => X ? Ji.get(X.turn)?.[X.i] : void 0, ia = Promise.resolve();
function aa() {
	let e = ++Gi;
	return ia = oa(e), ia.then(() => e === Gi ? void 0 : ia);
}
async function oa(e) {
	if (!ea()) return;
	let t = Qi(), n = $i();
	fi() || xi();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => Oi() === "all" || Number(e.dataset.n) === qi);
	for (let a of i) {
		let i = await gi(a, t, n, () => e !== Gi);
		if (e !== Gi) return;
		r.set(Number(a.dataset.n), i);
	}
	Ji = r;
	let a = X ? Ji.get(X.turn)?.length : void 0;
	X && a !== void 0 && X.i >= a && (X.i = Math.max(0, a - 1)), Ci([...Ji.values()].flat(), ra()), Zi?.takeRecords(), na();
}
var sa, ca = () => {
	clearTimeout(sa), sa = setTimeout(() => void aa(), 150);
};
async function la(e, t, n) {
	if (!Ai().tools || !Vi) return;
	Vi.ensureLoaded(e);
	let r = await li(() => {
		let t = Vi.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== Wi);
	if (!r || n !== Wi) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await Tr(Hi, Vi.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== Wi) return;
		let o = e.calls.filter((e, t) => r[t]);
		if (o.length) {
			sn(`g:${e.calls[0].id}`, !0);
			for (let e of o) sn(`c:${e.id}`, !0);
			a = !0;
		}
	}
	a && await li(() => {
		let t = ci(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== Wi);
}
async function ua(e, t) {
	let n = ci(e);
	return n && n.dataset.mounted === "true" || Vn(e, { align: "start" }), n = await li(() => {
		let t = ci(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== Wi), !n || t !== Wi || (await la(e, Qi(), t), t !== Wi) || (await di(n, () => t !== Wi), t !== Wi) ? [] : (await aa(), Ji.get(e) ?? []);
}
function da(e, t) {
	let n = (e) => {
		let t = ra();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = yi(t), a = si(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - ai() - 6)), Math.abs(s) < 2 ? !1 : (Gn(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === Wi && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function fa(e, t = !1) {
	fi() ? Ci([...Ji.values()].flat(), ra()) : await aa(), e === Wi && (na(), da(e, t));
}
async function pa(e, t, n, r = ta().length) {
	let i = await ua(e, n);
	if (n === Wi) {
		if (i.length) X = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await fa(n, !0);
		else {
			let i = ta(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return pa(a, t, n, r - 1);
			X = null, na();
		}
	}
}
function ma() {
	let e = ta();
	return e.find((e) => e >= q()) ?? e[0];
}
async function ha(e) {
	if (!ea()) return;
	if (va) {
		clearTimeout(_a), va = !1, Yi = ga(!0), await Yi;
		return;
	}
	if (await Yi, va) return;
	let t = ++Wi, n = ta();
	if (!n.length) return;
	if (!X) {
		let n = ma();
		n !== void 0 && await pa(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Ji.get(X.turn) ?? [], i = X.i + e;
	if (i >= 0 && i < r.length) {
		X = {
			turn: X.turn,
			i
		}, await fa(t);
		return;
	}
	let a = n.indexOf(X.turn);
	await pa(a < 0 ? ma() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function ga(e) {
	let t = ++Ui;
	if (++Wi, ++Gi, Xi?.abort(), X = null, Ji = /* @__PURE__ */ new Map(), Ki = [], !ea()) Si(), na();
	else {
		if (qi = q(), na(!0), Oi() === "turn") Ki = [{
			turn: qi,
			count: 0,
			kinds: {}
		}];
		else {
			Xi = new AbortController();
			let e = wi.filter((e) => Ai()[e]).join(",");
			try {
				let n = await Hi.fetch(`search?q=${encodeURIComponent(Ei().slice(0, 200))}&in=${e}`, { signal: Xi.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Ui) return;
				Ki = r.hits;
			} catch (e) {
				t === Ui && e.name !== "AbortError" && (Si(), na(!1, !0));
				return;
			}
		}
		if (t === Ui) {
			if (await aa(), e) {
				let e = Oi() === "turn" ? qi : ma(), t = ++Wi;
				e !== void 0 && Ki.length ? await pa(e, "first", t) : na();
			}
			na();
		}
	}
}
var _a, va = !1;
function ya(e, t = 180) {
	clearTimeout(_a), va = e, _a = setTimeout(() => {
		va = !1, Yi = ga(e);
	}, t);
}
function ba() {
	clearTimeout(_a), Ui++, Wi++, Gi++, Xi?.abort(), X = null, Ji = /* @__PURE__ */ new Map(), Ki = [], Si(), Di(""), na();
}
function xa(e, t) {
	Vi = e, Hi = t, E(j([
		Ei,
		Oi,
		Ai
	], () => {
		hn() && ya(!0);
	}, { defer: !0 })), E(j(q, () => {
		hn() && Oi() === "turn" && Ei().trim() && ya(!1, 250);
	}, { defer: !0 })), E(j(hn, (e) => {
		if (!e) {
			Zi?.disconnect(), Zi = void 0, ba();
			return;
		}
		let t = document.getElementById("content");
		t && !Zi && (Zi = new MutationObserver(() => {
			ea() && ca();
		}), Zi.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), N(() => {
		Zi?.disconnect(), clearTimeout(_a), clearTimeout(sa);
	});
}
// src/web/conversation/review/state.ts
var Sa = (e) => e === "s" || e === "g:head" || e === "g:branch" || /^t:\d+$/.test(e), Ca = (e) => e.startsWith("t:") ? Number(e.slice(2)) : null, wa = (e) => e === "g:head" ? "head" : e === "g:branch" ? "branch" : null, [Ta, Ea] = C(null), Da = "g:head", Oa = null, ka = (e) => !!e.protocol && e.protocol.major === _t.major && e.protocol.minor >= 3;
function Aa(e = {}) {
	let t = {
		scope: e.scope ?? Da,
		...e.path ? { path: e.path } : {},
		...e.call ? { call: e.call } : {},
		...e.fromFile && e.path ? { fromFile: !0 } : {}
	};
	Da = t.scope;
	let n = Ta();
	if (!n) {
		let e = document.activeElement;
		Oa = e instanceof HTMLElement && e !== document.body ? e : null;
	}
	if (zi(), !Nn()) {
		let e = { mdpReview: t };
		n || J() !== null ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	k(() => {
		J() !== null && wn(null), Ea(t);
	});
}
function ja(e) {
	if (!Ta()) return Aa(e);
	Da = e.scope, Nn() || history.replaceState({ mdpReview: e }, "", location.href), Ea(e);
}
function Ma() {
	Ta() && (!Nn() && history.state?.mdpReview ? history.back() : Pa());
}
function Na(e) {
	Ta() && (Nn() || history.replaceState({ mdpFile: e }, "", location.href), Oa = null, k(() => {
		Ea(null), wn(e);
	}));
}
function Pa() {
	Ea(null);
	let e = Oa;
	Oa = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
function Fa() {
	if (Nn()) return () => {};
	let e = () => {
		let e = history.state?.mdpReview;
		e && Sa(e.scope) ? (Da = e.scope, Ea(e)) : Ta() && Pa();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Ia, La] = Gt({}), [Ra, za] = Gt({}), Ba = /* @__PURE__ */ new Map(), Va = /* @__PURE__ */ new Map(), [Ha, Ua] = C(!0), [Wa, Ga] = C(!0), Ka = (e, t) => `${e}|${t}`, qa = (e) => Ia[e] ?? {};
function Ja(e, t) {
	Ia[e] ? La(e, t) : La(e, { ...t });
}
var Ya = (e) => {
	let t = Ba.get(e);
	return t || (t = { scroll: 0 }, Ba.set(e, t)), t;
}, Xa = (e, t) => !!t && Ra[e] === t, Za = (e) => Ra[e];
function Qa(e, t) {
	za(e, t ?? void 0);
}
var $a = (e) => Va.get(e), eo = (e, t) => {
	Va.set(e, t), Va.size > 400 && Va.delete(Va.keys().next().value);
};
function to() {
	Ea(null), Oa = null, Da = "g:head", La(Yt({})), za(Yt({})), Ba.clear(), Va.clear(), Ua(!0), Ga(!0);
}
Ln(to);
// src/web/conversation/icons.tsx
var no = /*#__PURE__*/ V("<svg viewBox=\"0 0 24 24\"fill=none>"), ro = /*#__PURE__*/ V("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), io = /*#__PURE__*/ V("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), ao = /*#__PURE__*/ V("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), oo = /*#__PURE__*/ V("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), so = /*#__PURE__*/ V("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), co = /*#__PURE__*/ V("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), lo = /*#__PURE__*/ V("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), uo = /*#__PURE__*/ V("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), fo = /*#__PURE__*/ V("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), po = /*#__PURE__*/ V("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), mo = /*#__PURE__*/ V("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), ho = /*#__PURE__*/ V("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), go = /*#__PURE__*/ V("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), _o = /*#__PURE__*/ V("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), vo = /*#__PURE__*/ V("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), yo = /*#__PURE__*/ V("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), bo = /*#__PURE__*/ V("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), xo = /*#__PURE__*/ V("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), So = /*#__PURE__*/ V("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), Co = /*#__PURE__*/ V("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), wo = /*#__PURE__*/ V("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), To = /*#__PURE__*/ V("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Eo = /*#__PURE__*/ V("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Do = /*#__PURE__*/ V("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Oo = /*#__PURE__*/ V("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), ko = /*#__PURE__*/ V("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), Ao = /*#__PURE__*/ V("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), jo = /*#__PURE__*/ V("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Mo = /*#__PURE__*/ V("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), No = /*#__PURE__*/ V("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Po = /*#__PURE__*/ V("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Fo = /*#__PURE__*/ V("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), Io = /*#__PURE__*/ V("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Lo = /*#__PURE__*/ V("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), Ro = /*#__PURE__*/ V("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), zo = /*#__PURE__*/ V("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Bo = /*#__PURE__*/ V("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), Vo = /*#__PURE__*/ V("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), Ho = /*#__PURE__*/ V("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), Uo = /*#__PURE__*/ V("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), Wo = /*#__PURE__*/ V("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), Go = /*#__PURE__*/ V("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), Ko = /*#__PURE__*/ V("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), qo = /*#__PURE__*/ V("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), Jo = /*#__PURE__*/ V("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), Yo = (e, t, n = {}) => (() => {
	var r = no();
	return U(r, "width", e), U(r, "height", e), rt(r, n, !0, !0), K(r, t), r;
})(), Xo = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Zo = (e) => Yo(e.size ?? 16, ro()), Qo = (e) => Yo(e.size ?? 14, (() => {
	var e = io();
	return rt(e, Xo, !0, !1), e;
})()), $o = (e) => Yo(e.size ?? 15, (() => {
	var e = ao();
	return rt(e, Xo, !0, !1), e;
})()), es = (e) => Yo(e.size ?? 14, [oo(), (() => {
	var e = so();
	return rt(e, Xo, !0, !1), e;
})()]), ts = (e) => Yo(e.size ?? 15, [co(), lo()]), ns = (e) => Yo(e.size ?? 16, uo()), rs = (e) => Yo(e.size ?? 16, [fo(), po()]), is = (e) => (() => {
	var t = mo();
	return K(t, e), t;
})(), as = () => is(ho()), os = () => is([
	go(),
	_o(),
	vo(),
	yo()
]), ss = () => is([
	go(),
	_o(),
	bo(),
	xo()
]), cs = () => is(So()), ls = (e) => Yo(e.size ?? 15, [Co(), wo()]), us = (e, t, n = !1) => (() => {
	var r = To();
	return U(r, "width", e), U(r, "height", e), U(r, "fill", n ? "currentColor" : "none"), U(r, "stroke", n ? "none" : "currentColor"), K(r, t), r;
})(), ds = (e) => us(e.size ?? 12, Eo(), !0), fs = (e) => us(e.size ?? 12, Do()), ps = (e) => us(e.size ?? 12, Oo()), ms = (e) => us(e.size ?? 12, ko()), hs = (e) => us(e.size ?? 12, [Ao(), jo()]), gs = (e) => us(e.size ?? 12, [Mo(), No()]), _s = (e) => us(e.size ?? 10, Po()), vs = (e) => us(e.size ?? 11, [Fo(), Io()]), ys = (e) => us(e.size ?? 12, Lo()), bs = (e) => us(e.size ?? 11, Ro()), xs = (e) => us(e.size ?? 16, zo()), Ss = (e) => us(e.size ?? 16, [Bo(), Vo()]), Cs = (e) => us(e.size ?? 10, Ho()), ws = (e) => us(e.size ?? 18, e.kind === "pdf" ? [
	Uo(),
	Wo(),
	Go()
] : e.kind === "image" ? [
	Ko(),
	qo(),
	Jo()
] : [Uo(), so()]), Ts = /*#__PURE__*/ V("<span>"), Es = /*#__PURE__*/ V("<a target=_blank rel=\"noopener noreferrer\">"), Ds = /*#__PURE__*/ V("<button>"), Os = /*#__PURE__*/ V("<span class=updated data-testid=conn>"), ks = /*#__PURE__*/ V("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), As = /*#__PURE__*/ V("<button class=\"btn btn-text review-btn\"title=\"Review changes (c)\"aria-label=\"Review changes\"data-testid=review-btn>±"), js = /*#__PURE__*/ V("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Ms = /*#__PURE__*/ V("<button class=\"btn btn-text\">");
function Ns(e) {
	let t = [B(() => e.icon), (() => {
		var t = Ts();
		return K(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Es();
		return K(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && $e(n, t.e = r), i !== t.t && U(n, "href", t.t = i), a !== t.a && U(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Ds();
		return W(n, "click", e.onClick, !0), K(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && $e(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && U(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Ts();
		return K(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && $e(n, t.e = r), i !== t.t && U(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Ps = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Fs(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = C(!1);
	E(() => {
		Nn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = js(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => en(!$t()), K(l, I(Zo, {})), K(u, i), K(d, I(R, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => I(Ns, {
				cls: "meta-ws",
				get icon() {
					return I(as, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), K(d, I(R, {
			get when() {
				return n()?.branch;
			},
			children: (e) => I(Ns, {
				cls: "meta-branch",
				get icon() {
					return I(os, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return B(() => !!n().repoUrl)() ? Ps(n().repoUrl, e()) : void 0;
				}
			})
		}), null), K(d, I(R, {
			get when() {
				return B(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return I(Ns, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return I(ss, {});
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
		}), null), K(d, I(Ns, {
			cls: "meta-id",
			get icon() {
				return I(cs, {});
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
		}), null), K(c, I(R, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Os();
				return K(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), W(f, "click", ln, !0), W(m, "click", Br, !0), K(m, I(Qo, {}), h), K(h, Lr, g), _.$$input = (e) => zr(Number(e.currentTarget.value)), W(v, "click", Wn, !0), K(v, I($o, {})), K(c, I(R, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = ks(), n = e.firstChild, r = n.firstChild;
				return W(e, "mouseleave", ar), W(e, "mouseenter", ir), W(n, "click", mn, !0), K(n, I(es, {}), r), K(r, () => t().files.length), T(() => n.classList.toggle("active", !!fn())), e;
			}
		}), y), K(c, I(R, {
			get when() {
				return ka(e.session.state);
			},
			get children() {
				var e = As();
				return e.$$click = () => Aa(), e;
			}
		}), y), W(y, "click", Bi, !0), K(y, I(ts, {})), W(b, "click", Fr, !0), K(b, I(R, {
			get when() {
				return kr() === "dark";
			},
			get fallback() {
				return I(rs, {});
			},
			get children() {
				return I(ns, {});
			}
		})), K(c, I(L, {
			get each() {
				return qn();
			},
			children: (e) => (() => {
				var t = Ms();
				return W(t, "click", e.onClick, !0), K(t, () => e.label), T((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && U(t, "title", n.e = r), i !== n.t && U(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), W(x, "click", Wr, !0), K(x, I(ls, {})), T((e) => {
			var t = !!Hr(), n = !!$t(), r = !!tn(), i = Lr() > 50, a = !!_n(), s = !!hn(), c = !!Hr(), u = Hr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && U(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), T(() => _.value = Lr()), o;
	})();
}
H(["click", "input"]);
// src/web/render/enhance.ts
var Is = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Ls = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", Rs = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function zs(e, t = document) {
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
function Bs(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = Is, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Ls, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = Is, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function Vs(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function Hs(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = Rs(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function Us(e) {
	zs(e, e.ownerDocument), Bs(e, e.ownerDocument), Vs(e);
}
// src/web/diagrams/contrast.ts
var Ws;
function Gs(e) {
	if (!e || e === "none" || (Ws === void 0 && (Ws = document.createElement("canvas").getContext("2d")), !Ws)) return null;
	Ws.fillStyle = "#010203", Ws.fillStyle = e;
	let t = Ws.fillStyle;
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
function Ks(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(Gs(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && Gs(getComputedStyle(t).fill);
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
var qs = .2, Js = 8, Ys = 1.25, Xs = /* @__PURE__ */ new Map(), Zs = /* @__PURE__ */ new WeakMap();
function Qs(e) {
	Zs.get(e)?.(), Zs.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function $s(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		ec(e, t, "Mermaid produced no SVG");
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
	}, u = Xs.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? Xs.delete(s) : Xs.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(Js, Math.max(qs, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = $n();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / Ys, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(Ys, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", cc) : l("⛶", "Full screen (or double-click)", () => sc(e));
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
	let S = !i && $n(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, D = !1, ee = (t) => {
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
				let { a: e, b: t } = O(), n = Math.min(Js, Math.max(qs, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = ee({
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
			}, d(), uc(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", k, b), e.addEventListener("pointercancel", k, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || sc(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? cc() : sc(e));
	}, b), Zs.set(e, () => y.abort());
}
function ec(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = Is, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Ls, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = Is, s.classList.remove("copied");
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
var tc = null, nc = null, rc = "", ic = 0, ac = 0;
function oc(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function sc(e) {
	let t = e.dataset.source ?? "", n = Dc(t);
	if (!n) return;
	let r = !tc;
	lc(!0), nc = e, rc = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, Xs.delete(`full:${t}`), $s(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && cc();
	}), r && (ac = window.scrollY, addEventListener("keydown", dc, !0)), Y().append(i), Y().classList.add("mmd-locked"), tc = i, dn(!0);
	let o = oc(e), s = o.indexOf(e);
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
				e.stopPropagation(), uc(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var cc = () => lc(!1);
function lc(e) {
	tc && (tc.remove(), tc = null, nc = null, e || (removeEventListener("keydown", dc, !0), Y().classList.remove("mmd-locked"), dn(!1), Math.abs(window.scrollY - ac) > 1 && window.scrollTo({
		top: ac,
		behavior: "instant"
	})));
}
async function uc(e) {
	if (!tc || !nc) return;
	let t = ++ic, n = oc(nc.isConnected ? nc : document.body), r = n.indexOf(nc);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === rc)), r += e; n[r]; r += e) {
		let e = await Ec(n[r]);
		if (t !== ic || !tc) return;
		if (e) {
			sc(n[r]);
			return;
		}
	}
}
function dc(e) {
	if (!(!tc || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") cc();
		else if (e.key === "ArrowLeft") uc(-1);
		else if (e.key === "ArrowRight") uc(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var fc = /* @__PURE__ */ new Map(), pc = /* @__PURE__ */ new WeakMap(), mc = (e, t) => `${e ? "d" : "l"}\n${t}`, hc = () => kr() === "dark", gc, _c = () => gc ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), vc = Promise.resolve(), yc = () => new Promise((e) => requestAnimationFrame(() => e()));
function bc(e) {
	let t = vc.then(e);
	return vc = t.then(yc, yc), t;
}
var xc;
function Sc(e, t) {
	xc || (xc = document.createElement("div"), xc.setAttribute("aria-hidden", "true"), xc.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(xc), xc.innerHTML = e;
	let n = xc.querySelector("svg");
	n && Ks(n, t);
	let r = xc.innerHTML;
	return xc.replaceChildren(), xc.remove(), r;
}
var Cc = /* @__PURE__ */ new Map();
function wc(e, t) {
	let n = mc(t, e), r = fc.get(n);
	if (r) return Promise.resolve(r);
	let i = Cc.get(n);
	return i || (i = bc(async () => {
		let r = fc.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await _c();
			i = { svg: Sc(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return fc.set(n, i), i;
	}).finally(() => Cc.delete(n)), Cc.set(n, i)), i;
}
function Tc(e, t, n, r) {
	return t.shown = mc(r, t.source), Qs(e), n.error === void 0 ? $s(e, t.source, n.svg) : ec(e, t.source, n.error), n.error === void 0;
}
function Ec(e) {
	let t = pc.get(e);
	if (!t) return Promise.resolve(!1);
	let n = hc(), r = mc(n, t.source), i = fc.get(r);
	if (i) return t.shown !== r && Tc(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = wc(t.source, n).then((r) => (t.pending = null, !e.isConnected || hc() !== n ? r.error === void 0 : Tc(e, t, r, n)));
	return t.pending = a, a;
}
var Dc = (e) => fc.get(mc(hc(), e))?.svg, Oc;
function kc() {
	return Oc || typeof IntersectionObserver > "u" ? Oc : Oc = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = pc.get(e);
			!n || !e.isConnected ? Oc.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== mc(hc(), n.source) && Ec(e));
		}
	}, { rootMargin: "200% 0px" });
}
function Ac(e) {
	let t = e.dataset.source ?? "", n = pc.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, pc.set(e, n);
		let r = fc.get(mc(hc(), t));
		r && Tc(e, n, r, hc()), kc()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : fc.get(n.shown);
		t && Tc(e, n, t, n.shown.startsWith("d"));
	}
}
x(() => {
	E(j(kr, () => {
		cc(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = pc.get(e);
			t?.near && t.shown !== mc(hc(), t.source) && Ec(e);
		});
	}, { defer: !0 }));
});
function jc() {
	Oc?.disconnect(), Oc = void 0, cc();
}
// src/web/render/md.ts
var Mc, Nc = 1, Pc = /* @__PURE__ */ new Map();
function Fc() {
	if (Mc) return Mc;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-bTmSATi3.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Pc.get(e.data.id);
		t && (Pc.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.kind === "diff" ? e.data.rows : e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Pc.values()) t.reject(Error(e.message || "markdown worker failed"));
		Pc.clear(), Mc = void 0;
	}, Mc = e, e;
}
function Ic() {
	Mc?.terminate(), Mc = void 0;
	for (let e of Pc.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Pc.clear();
}
function Lc(e, t = { demote: !1 }) {
	let n = Nc++;
	return new Promise((r, i) => {
		Pc.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Fc().postMessage(a);
	});
}
function Rc(e, t, n) {
	let r = Nc++;
	return new Promise((i, a) => {
		Pc.set(r, {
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
		Fc().postMessage(s);
	});
}
var zc = (t) => e.sanitize(t), Bc = "data-key", Vc = /* @__PURE__ */ new Set(["heading"]);
function Hc(t) {
	return e.sanitize(t);
}
function Uc(e) {
	return e.querySelector("pre > code");
}
function Wc(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(Bc, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), Us(r), r;
}
function Gc(e, t, n, r) {
	let i = Uc(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", Hc(t[e]));
}
async function Kc(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(Bc);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await qc(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= Wc(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await qc(), c = performance.now()), Gc(t, a.more, e, e + 1), e++;
		}
	}
	return Yc(e, o, t), o;
}
function qc() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function Jc(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function Yc(e, t, n) {
	Hs(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (Vc.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? Jc(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, Ac(t));
		}
	});
}
// src/web/conversation/Md.tsx
var Xc = /*#__PURE__*/ V("<div>"), Zc = 300, Qc = /* @__PURE__ */ new Map();
function $c(e) {
	let t = Qc.get(e);
	return t ? (Qc.delete(e), Qc.set(e, t), Promise.resolve(t)) : Lc(e, { demote: !0 }).then((t) => (Qc.set(e, t), Qc.size > Zc && Qc.delete(Qc.keys().next().value), t));
}
function el(e) {
	let t, n = 0;
	return E(() => {
		let r = e.text, i = ++n;
		$c(r).then(async (r) => {
			i === n && (await Kc(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), N(() => {
		n++;
	}), (() => {
		var n = Xc(), r = t;
		return typeof r == "function" ? G(r, n) : t = n, T(() => $e(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/data/changes.ts
var tl = encodeURIComponent, nl = () => ({
	ok: !1,
	kind: "cancelled",
	message: "cancelled"
});
function rl(e, t = {}) {
	let n = t.parallel ?? 4, r = t.lru ?? 30, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = [], s = 0, c = () => {
		for (; s < n && o.length;) {
			let e = o.shift();
			s++, e.started = !0, e.run();
		}
	};
	function l(t, n, l, u) {
		if (l?.aborted) return Promise.resolve(nl());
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
					}).catch((e) => e?.name === "AbortError" ? nl() : {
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
				if (!t && (t = !0, e(nl()), !(--f.waiters > 0) && !f.started)) {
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
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${tl(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/t/${e}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		fileChanges(e, t = {}) {
			return l(`changes/file?path=${tl(e)}${t.full ? "&full=1" : ""}${t.ctx ? "&ctx=all" : ""}`, u, t.signal, !1);
		},
		gitSummary(e, t = {}) {
			return l(`git?base=${e}`, u, t.signal, !1);
		},
		gitFile(e, t, n = {}) {
			return l(`git/file?base=${e}&path=${tl(t)}${n.full ? "&full=1" : ""}${n.ctx ? "&ctx=all" : ""}`, u, n.signal, !1);
		}
	};
}
var il = /* @__PURE__ */ new WeakMap();
function al(e) {
	let t = il.get(e);
	return t || (t = rl(e), il.set(e, t)), t;
}
// src/web/conversation/review/collapse.ts
var ol = [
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
function sl(e, t, n = !0) {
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
function cl(e) {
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
var ll = (e) => `@@ -${e.oldStart},${e.oldLines} +${e.newStart},${e.newLines} @@`;
function ul(e) {
	let t;
	for (let n of e.lines) if (n[0] === "\\") {
		if (t === " " || t === "+") return !0;
	} else t = n[0];
	return !1;
}
function dl(e) {
	let t = e.at(-1);
	return t ? t.newStart + t.newLines - 1 : 0;
}
function fl(e, t) {
	let n = [];
	e.forEach((t, r) => {
		let i = e[r - 1];
		if (!i) {
			let e = Math.max(0, Math.min(t.oldStart, t.newStart) - 1);
			e > 0 && n.push({
				key: `^>${ll(t)}`,
				before: 0,
				oldFrom: t.oldStart - e,
				newFrom: t.newStart - e,
				count: e
			});
			return;
		}
		let a = i.oldStart + i.oldLines, o = i.newStart + i.newLines, s = Math.max(0, t.oldStart - a);
		s > 0 && n.push({
			key: `${ll(i)}>${ll(t)}`,
			before: r,
			oldFrom: a,
			newFrom: o,
			count: s
		});
	});
	let r = e.at(-1);
	if (t && r && !ul(r)) {
		let i = r.oldStart + r.oldLines, a = r.newStart + r.newLines, o = t.end === void 0 ? 1e400 : Math.max(0, t.end - a + 1);
		o > 0 && n.push({
			key: `${ll(r)}>$`,
			before: e.length,
			oldFrom: i,
			newFrom: a,
			count: o,
			trailing: !0
		});
	}
	return n;
}
function pl(e) {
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
function ml(e, t, n, r) {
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
function hl(e, t) {
	let n = new Map(e.map((e) => [e.path, e])), r = [], i = (e, t) => e !== void 0 && t !== void 0 && e !== t;
	for (let e of t) {
		let t = n.get(e.path);
		n.delete(e.path), t ? (i(t.status, e.status) || i(t.add, e.add) || i(t.del, e.del) || i(t.edits, e.edits) || i(t.turns?.join(), e.turns?.join())) && r.push(e.path) : r.push(e.path);
	}
	return [...r, ...n.keys()];
}
function gl(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
function _l(e) {
	return [
		e.status ?? "",
		e.add,
		e.del,
		...(e.hunks ?? []).map((e) => `${ll(e)}#${gl(e.lines.join("\n"))}`)
	].join("|");
}
var vl = (e) => e.lines.filter((e) => e[0] === " " || e[0] === "+").map((e) => e.slice(1)).join("\n") + "\n", yl = (e, t = !0) => `${t ? ll(e) : "@@ @@"}\n${e.lines.join("\n")}\n`, bl = (e) => ol.some((t) => t.test(e));
function xl(e) {
	return e.status === "deleted" || Math.max(0, e.add) + Math.max(0, e.del) > 400 || bl(e.path);
}
var Sl = (e) => e.reduce((e, t) => e + t.lines.filter((e) => e[0] !== "\\").length, 0);
function Cl(e) {
	let t = e.lastIndexOf("/");
	return t < 0 ? ["", e] : [e.slice(0, t + 1), e.slice(t + 1)];
}
var wl = {
	added: "A",
	modified: "M",
	deleted: "D",
	renamed: "R",
	untracked: "U"
}, Tl = {
	added: "added",
	modified: "modified",
	deleted: "deleted",
	renamed: "renamed",
	untracked: "untracked"
}, El = {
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
}, Dl = {
	dockerfile: "dockerfile",
	makefile: "bash",
	gemfile: "ruby",
	rakefile: "ruby"
};
function Ol(e) {
	let t = (e.split("/").pop() ?? "").toLowerCase();
	if (Dl[t]) return Dl[t];
	if (t.startsWith("dockerfile")) return "dockerfile";
	let n = t.lastIndexOf(".");
	return n > 0 ? El[t.slice(n + 1)] : void 0;
}
// src/web/conversation/review/DiffBody.tsx
var kl = /*#__PURE__*/ V("<div data-testid=diff-body>"), Al = () => new Promise((e) => {
	let t = !1, n = () => {
		t || (t = !0, e());
	};
	requestAnimationFrame(n), setTimeout(n, 50);
}), jl = (e, t) => globalThis.__diffHook?.(e, t), Ml = 1500, Nl = 200, Pl = 8, Fl = 2e3, Il = 20, Ll = {
	"+": "added",
	"-": "removed",
	" ": "unchanged"
}, Rl = /* @__PURE__ */ new Map(), zl = (e, t) => {
	Rl.set(e, t), Rl.size > 60 && Rl.delete(Rl.keys().next().value);
};
function Z(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
function Bl(e, t) {
	let n = Z("td", "dn");
	return e !== void 0 && (n.dataset.n = String(e)), t && (n.dataset.s = t), n;
}
function Vl(e, t, n, r) {
	let i = Z("td", t);
	if (!e) return i.classList.add("empty"), i;
	i.dataset.s = e.s;
	let a = e.s === "-" ? e.old : e.new;
	i.appendChild(Z("span", "sr-only", `${Ll[e.s]}${r && a !== void 0 ? `, line ${a}` : ""}: `));
	let o = Z("span", "dt", e.text);
	if (e.h >= 0) {
		let t = `${e.h}:${e.i}`, r = n.get(t);
		r ? r.push(o) : n.set(t, [o]);
	} else e.new !== void 0 && (o.dataset.new = String(e.new));
	return i.appendChild(o), i;
}
function Hl(e) {
	let t = Z("tr", "dnote"), n = Z("td", void 0, "No newline at end of file");
	return n.colSpan = e, t.appendChild(n), t;
}
function Ul(e, t, n, r) {
	let i = [];
	if (t === "unified") {
		for (let t of e) {
			let e = Z("tr", "dl");
			e.dataset.s = t.s, t.old !== void 0 && (e.dataset.old = String(t.old)), t.new !== void 0 && (e.dataset.new = String(t.new)), e.append(Bl(t.old, t.s), Bl(t.new, t.s), Vl(t, "dc", n, r)), i.push(e), t.noNl && i.push(Hl(3));
		}
		return i;
	}
	for (let t of cl(e)) {
		let e = Z("tr", "dl");
		t.l?.old !== void 0 && (e.dataset.old = String(t.l.old)), t.r?.new !== void 0 && (e.dataset.new = String(t.r.new)), e.dataset.s = t.l === t.r ? " " : t.l && t.r ? "~" : t.l ? "-" : "+", e.append(Bl(t.l?.old, t.l?.s), Vl(t.l, "dc dl-l", n, r), Bl(t.r?.new, t.r?.s), Vl(t.r, "dc dl-r", n, r)), i.push(e), (t.l?.noNl || t.r?.noNl && t.r !== t.l) && i.push(Hl(4));
	}
	return i;
}
function Wl(e, t) {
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
async function Gl(e, t, n) {
	try {
		await navigator.clipboard.writeText(t);
	} catch {
		return;
	}
	e.textContent = "Copied", e.classList.add("copied"), setTimeout(() => {
		e.textContent = n, e.classList.remove("copied");
	}, 1500);
}
function Kl(e, t, n) {
	let r = Z("div", "diff-hunk-head"), i = Z("button", "diff-hunk-btn", t ? ll(e) : "Position in file not known");
	i.type = "button", i.setAttribute("aria-haspopup", "menu"), i.setAttribute("aria-expanded", "false"), i.title = t ? "Copy this hunk" : "This edit was reconstructed from its input: its lines are right, their place in the file is not known", i.dataset.testid = "hunk-btn";
	let a = Z("div", "diff-hunk-menu");
	a.setAttribute("role", "menu"), a.hidden = !0;
	let o = (e, t, n) => {
		let r = Z("button", "diff-menu-item", e);
		r.type = "button", r.setAttribute("role", "menuitem"), r.dataset.testid = n, r.onclick = (n) => {
			n.stopPropagation(), Gl(r, t(), e);
		}, a.appendChild(r);
	};
	o("Copy new lines", () => vl(e), "copy-new"), o("Copy as patch", () => yl(e, t), "copy-patch");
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
function ql(e, t) {
	let n = !0, r = /* @__PURE__ */ new Map();
	e.replaceChildren(), e.dataset.mode = t.mode, t.mode;
	let i = { ...t.gaps ?? {} }, a = null, o = null, s = t.expandable && t.located && !!t.loadFull, c = s && t.status !== "deleted", l = t.located && t.hunks.length ? fl(t.hunks, c ? {} : void 0) : [], u = new Map(l.map((e) => [e.before, e]));
	async function d() {
		if (a) return !0;
		let r = await t.loadFull?.();
		if (!n || !r) return !1;
		a = pl(r);
		let i = l.find((e) => e.trailing);
		if (i) {
			i.count = Math.max(0, dl(r) - i.newFrom + 1);
			let t = [...e.querySelectorAll(".diff-gap-wrap")].find((e) => e.dataset.gap === i.key);
			t && p(t, i);
		}
		let s = Ol(t.path);
		return s && a.size <= 5e3 && Rc(r, s, 6e3).then((t) => {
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
			e && !t.dataset.hl && (t.innerHTML = zc(e), t.dataset.hl = "1");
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
			let i = Wl(t.mode, `${n.length} unchanged lines`);
			for (let e of Ul(n, t.mode, r, !0)) i.body.appendChild(e);
			let a = Z("div", "diff-scroll");
			a.appendChild(i.table), e.appendChild(a);
		};
		if (a && c && m(ml(n, 0, c, a)), u > 0) {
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
				}, o = Math.min(Il, u);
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
		a && l && m(ml(n, n.count - l, l, a));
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
			f.dataset.h = String(c), f.appendChild(Kl(l, t.located, c));
			let m = sl(l, c, t.located), h = Wl(t.mode, `Hunk ${c + 1} of ${t.hunks.length}${t.located ? `, ${ll(l)}` : ", position in file not known"}`), g = Z("div", "diff-scroll");
			g.appendChild(h.table), f.appendChild(g), e.appendChild(f);
			for (let e = 0; e < m.length; e += 50) {
				let c = m.slice(e, e + 50);
				i + c.length > t.rows && (c = c.slice(0, Math.max(0, t.rows - i)), s = !0);
				let l = document.createDocumentFragment();
				for (let e of Ul(c, t.mode, r, t.located)) l.appendChild(e);
				if (h.body.appendChild(l), i += c.length, a += c.length, s) break;
				if (a >= Nl || performance.now() - o > Pl) {
					if (a = 0, await Al(), !n) return;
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
			let n = t.hunks.reduce((e, t) => e + t.lines.length, 0), r = Z("button", "diff-more", `Show ${Math.min(Ml, n - i).toLocaleString("en-US")} more lines`);
			r.type = "button", r.dataset.testid = "diff-more", r.onclick = () => t.onMore?.(), e.appendChild(r);
		}
		t.onRendered?.(), jl(e, "built"), g();
	}
	async function g() {
		let i = Ol(t.path), a = t.sig ? `${t.sig}|${i ?? ""}` : void 0, o = a ? Rl.get(a) : void 0;
		if (!o) {
			try {
				o = await Rc(t.hunks, i, Fl);
			} catch {
				return;
			}
			a && zl(a, o);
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
			let r = zc(t);
			for (let t of e) t.innerHTML = r, t.dataset.hl = "1";
			if (performance.now() - c > Pl) {
				if (await Al(), !n) return;
				c = performance.now();
			}
		}
		e.dataset.hl = "1", t.onRendered?.(), jl(e, "highlighted");
	}
	return h(), () => {
		n = !1;
	};
}
function Jl(e) {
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
function Yl(e) {
	let t, n = () => {};
	E(() => {
		let r = e.input;
		n(), n = ql(t, r);
	}), N(() => n());
	let r = (e) => {
		let n = Jl(t);
		n !== null && e.clipboardData && (e.clipboardData.setData("text/plain", n), e.preventDefault());
	}, i = (e) => {
		let n = e.target.closest?.(".dl-l, .dl-r");
		n ? t.dataset.sel = n.classList.contains("dl-l") ? "l" : "r" : delete t.dataset.sel;
	};
	return (() => {
		var n = kl();
		n.$$mousedown = i, n.addEventListener("copy", r);
		var a = t;
		return typeof a == "function" ? G(a, n) : t = n, T(() => $e(n, `diff-body ${e.class ?? ""}`)), n;
	})();
}
H(["mousedown"]);
// src/web/conversation/review/scopes.ts
var Xl = (e) => !e.ok && e.kind === "unavailable", Zl = (e) => e.ok ? "" : e.kind === "unavailable" ? "The review is not available through this app version." : e.message, Ql = {
	unknown: "the file’s content before or after was not recorded",
	"too-large": "the file is larger than the 1 MB the daemon keeps",
	"too-different": "the change is too large to compute"
}, $l = (e) => Ql[e ?? "unknown"], eu = (e, t, n = {}) => ({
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
}), tu = (e, t, n) => ({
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
}), nu = (e) => [
	_l({
		status: e.status,
		add: e.add,
		del: e.del,
		hunks: e.net?.hunks ?? null
	}),
	e.netWhy ?? "",
	e.outside ? "o" : "",
	...e.edits.map((e) => `${e.key}:${e.omitted ? "x" : ""}${_l(e)}`)
].join("§");
function ru(e, t) {
	let n = {
		path: e.path,
		status: e.status,
		add: e.add,
		del: e.del,
		net: e.net ? eu("net", e.net) : null,
		...e.netWhy ? { netWhy: e.netWhy } : {},
		...e.outside ? { outside: !0 } : {},
		edits: e.edits.map((n) => tu(n, e.status, t))
	};
	return {
		...n,
		beyondCap: !!e.net?.truncated,
		sig: nu(n)
	};
}
function iu(e) {
	let t = e.turns[0], n = e.session?.status ?? t?.status ?? "modified", r = [];
	for (let t of e.turns) if (t.net) r.push(eu(`t:${t.n}`, t.net, {
		label: `Turn ${t.n}`,
		n: t.n,
		...t.edits[0] ? { call: t.edits[0].call } : {}
	}));
	else for (let e of t.edits) r.push({
		...tu(e, t.status, t.n),
		label: `Turn ${t.n} · ${e.tool}`
	});
	let i = e.session?.add ?? e.turns.reduce((e, t) => e + t.add, 0), a = e.session?.del ?? e.turns.reduce((e, t) => e + t.del, 0), o = {
		path: e.path,
		status: n,
		add: i,
		del: a,
		net: e.session ? eu("net", e.session) : null,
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
		sig: nu(o)
	};
}
function au(e, t) {
	let n = {
		path: e.path,
		...e.oldPath ? { oldPath: e.oldPath } : {},
		status: e.status,
		add: e.add,
		del: e.del,
		...e.binary ? { binary: !0 } : {},
		net: eu("git", e),
		edits: []
	};
	return t && t.add === -1 && (n.add = -1), {
		...n,
		beyondCap: !!e.truncated,
		sig: nu(n)
	};
}
function ou(e, t) {
	let { session: n, client: r } = t, i = Ca(e), a = wa(e), [o, s] = C($a(`list|${e}`) ?? {
		state: "loading",
		files: []
	}), [c, l] = Gt($a(`files|${e}`) ?? {}), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), p = 0, m = !1, h = () => {
		eo(`list|${e}`, o()), eo(`files|${e}`, { ...c });
	};
	function g(n, r) {
		let i = c[n];
		if (i?.state === "ready" && i.data.sig === r.sig) return;
		let a = Ka(e, n), o = Za(a);
		o && o !== r.sig && Qa(a, null);
		for (let e of [...f.keys()]) e.startsWith(`${n}|`) && f.delete(e);
		i?.state === "ready" && t.onChange?.(n), l(n, Yt({
			state: "ready",
			data: r
		})), h();
	}
	let _ = (t, n) => {
		(n.ok || n.kind !== "cancelled") && (e === "s" && Xl(n) && !Object.values(c).some((e) => e?.state === "ready") && s((e) => ({
			...e,
			state: "unavailable",
			message: Zl(n),
			notServed: !0
		})), c[t]?.state !== "ready" && l(t, {
			state: "error",
			message: Zl(n) || "Could not load this file.",
			unavailable: Xl(n)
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
				state: Xl(o) ? "unavailable" : "error",
				message: Zl(o),
				notServed: Xl(o)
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
			for (let e of o.data.files) g(e.path, ru(f.get(e.path) ?? e, t));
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
			g(e, iu(n.data)), x();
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
				state: e.files.length && !Xl(t) ? "ready" : Xl(t) ? "unavailable" : "error",
				message: Zl(t),
				notServed: Xl(t)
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
			w && n.data.base?.sha && n.data.base.sha !== w && (w = n.data.base.sha, T()), g(e, au(n.data, o().files.find((t) => t.path === e)));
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
				t.ok && t.data.files[0] && g(e, ru(t.data.files[0], i));
			} else await D(e);
		},
		async loadOmitted(e) {
			if (i === null) return void await D(e);
			let t = await r.turnChanges(i, v(i), { path: e });
			t.ok && t.data.files[0] && g(e, ru(t.data.files[0], i));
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
var su = /*#__PURE__*/ V("<span class=rv-marker tabindex=0><span class=sr-only>: "), cu = /*#__PURE__*/ V("<span data-testid=rv-status>"), lu = /*#__PURE__*/ V("<span class=add>+"), uu = /*#__PURE__*/ V("<span class=del>−"), du = /*#__PURE__*/ V("<div class=rv-seg role=group aria-label=\"Net change or individual edits\"><button type=button class=rv-seg-btn data-testid=rv-view-net>Net</button><button type=button class=rv-seg-btn data-testid=rv-view-edits>"), fu = /*#__PURE__*/ V("<div class=rv-fbody>"), pu = /*#__PURE__*/ V("<section class=rv-file data-testid=rv-file><div class=rv-sentinel></div><div class=rv-fhead data-testid=rv-fhead><button type=button class=\"rv-icon rv-collapse\"data-testid=rv-collapse></button><span class=rv-fpath><span data-testid=rv-fpath></span></span><span class=rv-counts data-testid=rv-counts></span><span class=rv-markers></span><span class=rv-spacer></span><button type=button class=rv-btn data-testid=rv-copy-path></button><label class=rv-viewed title=\"Mark viewed (v)\"><input type=checkbox data-testid=rv-viewed><span aria-hidden=true>Viewed"), mu = /*#__PURE__*/ V("<span class=rv-old>"), hu = /*#__PURE__*/ V("<span class=rv-dim> edit"), gu = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-loading>Loading…"), _u = /*#__PURE__*/ V("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), vu = /*#__PURE__*/ V("<div class=rv-byturn role=group aria-label=\"By turn\"data-testid=rv-byturn><span class=rv-dim>By turn"), yu = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-binary>Binary file"), bu = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-too-large>New file, too large to show."), xu = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-renamed>Renamed without changes: <!> → "), Su = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-net-why>Net change not available: <!>. The edits show in order."), Cu = /*#__PURE__*/ V("<button type=button class=rv-chip data-testid=rv-byturn-btn>Turn <!> <span class=add>+</span> <span class=del>−"), wu = /*#__PURE__*/ V("<button type=button class=rv-btn data-testid=rv-show-in-conv>Show in conversation"), Tu = /*#__PURE__*/ V("<div class=rv-edit data-testid=rv-edit><div class=rv-ehead><span class=rv-elabel></span><span class=rv-counts><span class=add>+</span> <span class=del>−</span></span><span class=rv-spacer>"), Eu = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-omitted>This <!> was left out of the answer to keep it small (+<!> −<!>). <button type=button class=rv-btn data-testid=rv-load-omitted>"), Du = /*#__PURE__*/ V("<div class=\"rv-note rv-dim\"data-testid=rv-unlocated>Position in file not known: the lines show without line numbers."), Ou = /*#__PURE__*/ V("<button type=button class=rv-btn data-testid=rv-show-full>"), ku = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-truncated>Showing <!> of <!> lines. "), Au = /*#__PURE__*/ V("<span data-testid=rv-beyond-cap>The rest is too large to show."), ju = (e) => e.toLocaleString("en-US");
function Mu(e) {
	return (() => {
		var t = su(), n = t.firstChild;
		return n.firstChild, K(t, () => e.text, n), K(n, () => e.why, null), T((n) => {
			var r = e.why, i = e.testid ?? "rv-marker";
			return r !== n.e && U(t, "title", n.e = r), i !== n.t && U(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function Nu(e) {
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
function Pu(e) {
	let t = [];
	e?.outside && t.push({
		text: "also changed outside Claude’s edits",
		why: "The file changed between Claude’s edits (a command, a formatter or the person); the net change includes that."
	});
	let n = /* @__PURE__ */ new Set();
	for (let r of e?.edits ?? []) for (let e of Nu(r.edit)) n.has(e.text) || (n.add(e.text), t.push(e));
	return t;
}
function Fu(e, t, n) {
	return !e || !e.edits.length || t.startsWith("g:") ? "net" : e.net ? n ?? "net" : "edits";
}
var Iu = (e, t) => !!e && !!e.net && e.edits.length > 0 && !t.startsWith("g:") && (e.edits.length > 1 || t === "s"), Lu = [
	"added",
	"modified",
	"deleted",
	"renamed",
	"untracked"
];
function Ru(e) {
	let t = () => e.status && Lu.includes(e.status) ? e.status : void 0;
	return (() => {
		var e = cu();
		return K(e, (() => {
			var e = B(() => !!t());
			return () => e() ? wl[t()] : "•";
		})()), T((n) => {
			var r = `rv-status st-${t() ?? "unknown"}`, i = t() ? Tl[t()] : "changed", a = t() ? Tl[t()] : "changed";
			return r !== n.e && $e(e, n.e = r), i !== n.t && U(e, "title", n.t = i), a !== n.a && U(e, "aria-label", n.a = a), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
function zu(e) {
	let t, n = () => Ka(e.scopeKey, e.file.path), r = () => qa(n()), i = () => e.scope.file(e.file.path), a = () => {
		let e = i();
		return e?.state === "ready" ? e.data : void 0;
	}, o = () => a()?.sig, s = () => Xa(n(), o()), c = () => r().collapsed ?? (s() || xl({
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
	let h = () => Ja(n(), { collapsed: !c() }), g = (e) => {
		e && o() ? (Qa(n(), o()), Ja(n(), { collapsed: !0 })) : (Qa(n(), null), Ja(n(), { collapsed: !1 }));
	}, _ = async () => {
		try {
			await navigator.clipboard.writeText(e.shown);
		} catch {
			return;
		}
		m(!0), setTimeout(() => m(!1), 1500);
	}, v = () => Fu(a(), e.scopeKey, r().view), y = () => Iu(a(), e.scopeKey), b = D(() => Pu(a())), x = () => a()?.add ?? e.file.add, S = () => a()?.del ?? e.file.del, w = () => a()?.status ?? e.file.status, ee = () => `${e.shown}, ${w() ? Tl[w()] : "changed"}${x() !== void 0 && x() >= 0 ? `, ${x()} added, ${S() ?? 0} removed` : ""}`, O = () => {
		let t = a();
		if (!t) {
			let t = Math.max(0, e.file.add ?? 0) + Math.max(0, e.file.del ?? 0);
			return t ? 24 + Math.min(t + 6, Ml) * 20 : 64;
		}
		let n = Sl(v() === "net" ? t.net?.hunks ?? [] : t.edits.flatMap((e) => e.hunks));
		return 40 + Math.min(n, r().rows ?? 1500) * 20;
	};
	return (() => {
		var r = pu(), u = r.firstChild, f = u.nextSibling, m = f.firstChild, C = m.nextSibling, E = C.firstChild, D = C.nextSibling, k = D.nextSibling, A = k.nextSibling.nextSibling, j = A.nextSibling.firstChild, M = t;
		return typeof M == "function" ? G(M, r) : t = r, m.$$click = h, K(m, () => c() ? "▸" : "▾"), K(f, I(Ru, { get status() {
			return w();
		} }), C), K(C, I(R, {
			get when() {
				return a()?.oldPath ?? e.file.oldPath;
			},
			children: (e) => [(() => {
				var t = mu();
				return K(t, e), t;
			})(), " → "]
		}), E), K(E, () => e.shown), K(D, I(R, {
			get when() {
				return B(() => x() !== void 0)() && x() >= 0;
			},
			get fallback() {
				return I(R, {
					get when() {
						return e.file.edits;
					},
					children: (e) => (() => {
						var t = hu();
						return K(t, e, t.firstChild), K(t, () => e() === 1 ? "" : "s", null), t;
					})()
				});
			},
			get children() {
				return [
					(() => {
						var e = lu();
						return e.firstChild, K(e, () => ju(x()), null), e;
					})(),
					" ",
					(() => {
						var e = uu();
						return e.firstChild, K(e, () => ju(S() ?? 0), null), e;
					})()
				];
			}
		})), K(k, I(L, {
			get each() {
				return b();
			},
			children: (e) => I(Mu, {
				get text() {
					return e.text;
				},
				get why() {
					return e.why;
				}
			})
		})), A.$$click = _, K(A, () => p() ? "Copied" : "Copy path"), j.addEventListener("change", (e) => g(e.currentTarget.checked)), K(f, I(R, {
			get when() {
				return y();
			},
			get children() {
				var t = du(), r = t.firstChild, i = r.nextSibling;
				return r.$$click = () => Ja(n(), { view: "net" }), i.$$click = () => Ja(n(), { view: "edits" }), K(i, (() => {
					var t = B(() => e.scopeKey === "s");
					return () => t() ? `${a().byTurn?.length ?? 0} turns` : `${a().edits.length} edits`;
				})()), T((e) => {
					var t = v() === "net", n = v() === "edits";
					return t !== e.e && U(r, "aria-pressed", e.e = t), n !== e.t && U(i, "aria-pressed", e.t = n), e;
				}, {
					e: void 0,
					t: void 0
				}), t;
			}
		}), null), K(r, I(R, {
			get when() {
				return !c();
			},
			get children() {
				var t = fu();
				return K(t, I(R, {
					get when() {
						return l();
					},
					get children() {
						return I(Be, {
							get fallback() {
								return (() => {
									var e = gu();
									return T((t) => nt(e, "height", `${O()}px`)), e;
								})();
							},
							get children() {
								return [I(z, {
									get when() {
										return B(() => i()?.state === "error")() && i();
									},
									children: (t) => (() => {
										var n = _u(), r = n.firstChild, i = r.nextSibling;
										return K(n, () => t().message, r), i.$$click = () => e.scope.refreshFiles([e.file.path]), n;
									})()
								}), I(z, {
									get when() {
										return a();
									},
									children: (t) => I(Bu, Le(e, {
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
				})), T((e) => tt(t, l() ? void 0 : { height: `${O()}px` }, e)), t;
			}
		}), null), T((t) => {
			var n = !!c(), i = !!s(), a = e.file.path, l = ee(), f = d() === null ? void 0 : { "min-height": `${d()}px` }, p = e.file.path, h = !c(), g = `${c() ? "Expand" : "Collapse"} ${e.shown}`, _ = c() ? "Expand (x)" : "Collapse (x)", v = e.absolute, y = `Copy the path ${e.shown}`, b = e.absolute, x = !o(), S = `Viewed ${e.shown}`;
			return n !== t.e && r.classList.toggle("collapsed", t.e = n), i !== t.t && r.classList.toggle("viewed", t.t = i), a !== t.a && U(r, "data-path", t.a = a), l !== t.o && U(r, "aria-label", t.o = l), t.i = tt(r, f, t.i), p !== t.n && U(u, "data-path", t.n = p), h !== t.s && U(m, "aria-expanded", t.s = h), g !== t.h && U(m, "aria-label", t.h = g), _ !== t.r && U(m, "title", t.r = _), v !== t.d && U(C, "title", t.d = v), y !== t.l && U(A, "aria-label", t.l = y), b !== t.u && U(A, "title", t.u = b), x !== t.c && (j.disabled = t.c = x), S !== t.w && U(j, "aria-label", t.w = S), t;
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
function Bu(e) {
	let t = () => e.data;
	return [I(R, {
		get when() {
			return B(() => e.scopeKey === "s")() && t().byTurn?.length;
		},
		get children() {
			var n = vu();
			return n.firstChild, K(n, I(L, {
				get each() {
					return t().byTurn;
				},
				children: (t) => (() => {
					var n = Cu(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling;
					i.firstChild;
					var a = i.nextSibling.nextSibling;
					return a.firstChild, n.$$click = () => e.onOpenTurn(t.n, e.file.path), K(n, () => t.n, r), K(i, () => t.add, null), K(a, () => t.del, null), n;
				})()
			}), null), n;
		}
	}), I(Be, { get children() {
		return [
			I(z, {
				get when() {
					return t().binary;
				},
				get children() {
					return yu();
				}
			}),
			I(z, {
				get when() {
					return t().add === -1;
				},
				get children() {
					return bu();
				}
			}),
			I(z, {
				get when() {
					return B(() => !(t().status !== "renamed" || t().net?.hunks.length))() && !t().edits.length;
				},
				get children() {
					var e = xu(), n = e.firstChild.nextSibling;
					return n.nextSibling, K(e, () => t().oldPath, n), K(e, () => t().path, null), e;
				}
			}),
			I(z, {
				get when() {
					return B(() => e.view === "net")() && t().net;
				},
				children: (t) => I(Vu, Le(e, { get part() {
					return t();
				} }))
			}),
			I(z, {
				when: !0,
				get children() {
					return [I(R, {
						get when() {
							return B(() => !t().net)() && !e.scopeKey.startsWith("g:");
						},
						get children() {
							var e = Su(), n = e.firstChild.nextSibling;
							return n.nextSibling, K(e, () => $l(t().netWhy), n), e;
						}
					}), I(L, {
						get each() {
							return t().edits;
						},
						children: (t) => (() => {
							var n = Tu(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild;
							o.firstChild;
							var s = o.nextSibling.nextSibling;
							s.firstChild;
							var c = a.nextSibling;
							return K(i, () => t.label), K(o, () => t.add, null), K(s, () => t.del, null), K(r, I(L, {
								get each() {
									return Nu(t.edit);
								},
								children: (e) => I(Mu, {
									get text() {
										return e.text;
									},
									get why() {
										return e.why;
									}
								})
							}), c), K(r, I(R, {
								get when() {
									return B(() => !!t.call)() && t.n !== void 0;
								},
								get children() {
									var n = wu();
									return n.$$click = () => e.onShowInConversation(t.n, t.call), n;
								}
							}), null), K(n, I(Vu, Le(e, { part: t })), null), T(() => U(n, "data-call", t.edit?.call)), n;
						})()
					})];
				}
			})
		];
	} })];
}
function Vu(e) {
	let t = () => Ka(e.scopeKey, e.file.path), n = () => qa(t()), [r, i] = C(!1), a = () => e.part.key, o = D(() => ({
		hunks: e.part.hunks,
		located: e.part.located,
		path: e.file.path,
		mode: e.mode,
		expandable: !!e.part.expandable,
		status: e.part.status,
		loadFull: () => e.scope.fullContext(e.file.path, e.part.key),
		gaps: A(() => (n().gaps ?? {})[a()]),
		onGaps: (e) => Ja(t(), { gaps: {
			...A(() => n().gaps) ?? {},
			[a()]: e
		} }),
		rows: n().rows ?? 1500,
		onMore: () => Ja(t(), { rows: (n().rows ?? 1500) + Ml }),
		sig: `${e.data.sig}#${e.part.key}`,
		scroller: e.scroller,
		onRendered: e.onRendered
	}), void 0, { equals: (e, t) => e.hunks === t.hunks && e.located === t.located && e.path === t.path && e.mode === t.mode && e.expandable === t.expandable && e.status === t.status && e.rows === t.rows && e.sig === t.sig }), s = () => e.part.hunks.reduce((e, t) => e + t.lines.length, 0);
	return I(Be, { get children() {
		return [I(z, {
			get when() {
				return e.part.omitted;
			},
			get children() {
				var t = Eu(), n = t.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling, s = o.nextSibling.nextSibling;
				return K(t, () => e.part.edit ? "edit" : "diff", n), K(t, () => e.part.add, a), K(t, () => e.part.del, o), s.$$click = () => {
					i(!0), e.scope.loadOmitted(e.file.path).finally(() => i(!1));
				}, K(s, () => r() ? "Loading…" : "Load"), T(() => s.disabled = r()), t;
			}
		}), I(z, {
			when: !0,
			get children() {
				return [
					I(R, {
						get when() {
							return B(() => !e.part.located)() && e.part.hunks.length;
						},
						get children() {
							return Du();
						}
					}),
					I(Yl, { get input() {
						return o();
					} }),
					I(R, {
						get when() {
							return e.part.truncated;
						},
						children: (a) => (() => {
							var o = ku(), c = o.firstChild.nextSibling, l = c.nextSibling.nextSibling;
							return l.nextSibling, K(o, () => ju(s()), c), K(o, () => ju(a().lines), l), K(o, I(R, {
								get when() {
									return !n().full;
								},
								get fallback() {
									return Au();
								},
								get children() {
									var n = Ou();
									return n.$$click = () => {
										i(!0), Ja(t(), { full: !0 }), e.scope.showFull(e.file.path).finally(() => i(!1));
									}, K(n, () => r() ? "Loading…" : "Show full"), T(() => n.disabled = r()), n;
								}
							}), null), o;
						})()
					})
				];
			}
		})];
	} });
}
H(["click"]);
// src/web/conversation/review/InlineDiff.tsx
var Hu = /*#__PURE__*/ V("<button type=button class=call-review data-testid=call-open-review>"), Uu = /*#__PURE__*/ V("<div class=inline-diff data-testid=inline-diff>"), Wu = /*#__PURE__*/ V("<div class=call-loading>Loading…"), Gu = /*#__PURE__*/ V("<div class=call-loading data-testid=inline-diff-failed> "), Ku = /*#__PURE__*/ V("<div class=inline-markers>"), qu = /*#__PURE__*/ V("<span data-testid=inline-more> more line<!> · "), Ju = /*#__PURE__*/ V("<div class=inline-foot>"), Yu = /*#__PURE__*/ V("<span class=rv-marker data-testid=rv-marker>"), Xu = /*#__PURE__*/ V("<div class=call-loading>No lines changed.");
function Zu(e, t) {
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
var Qu = (e) => {
	let t = e;
	return !!t && t.v === 1 && typeof t.path == "string" && Array.isArray(t.hunks) && t.hunks.every((e) => Array.isArray(e?.lines));
};
function $u(e) {
	let t = St(), n = async () => {
		let n = await al(t).turnChanges(e.ctx.n, e.ctx.rev);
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
			let i = await Tr(t, e.session, r);
			if (i.truncated !== null) return {
				ok: !1,
				why: "This edit is too large to show here."
			};
			let a = JSON.parse(i.text);
			return Qu(a) ? {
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
		return e?.ok ? Zu(e.v.hunks, 120) : null;
	}), a = () => {
		let e = r();
		return e ? e.ok ? e.v.path : e.path : void 0;
	}, o = () => Aa({
		scope: `t:${e.ctx.n}`,
		...a() ? { path: a() } : {},
		call: e.call.id
	}), s = (t = "Open in review") => (() => {
		var n = Hu();
		return n.$$click = o, K(n, t), T(() => U(n, "title", a() ? `Review ${dr(e.ctx.workspace, a())} in this turn's changes` : "Review this turn's changes")), n;
	})();
	return (() => {
		var t = Uu();
		return K(t, I(Be, {
			get fallback() {
				return Wu();
			},
			get children() {
				return [I(z, {
					get when() {
						return B(() => !(!r() || r().ok))() && r();
					},
					children: (e) => (() => {
						var t = Gu();
						return K(t, () => e().why, t.firstChild), K(t, s, null), t;
					})()
				}), I(z, {
					get when() {
						return B(() => !!r()?.ok)() && r().v;
					},
					children: (t) => [
						I(R, {
							get when() {
								return Nu(t().edit).length;
							},
							get children() {
								var e = Ku();
								return K(e, I(L, {
									get each() {
										return Nu(t().edit);
									},
									children: (e) => (() => {
										var t = Yu();
										return K(t, () => e.text), T(() => U(t, "title", e.why)), t;
									})()
								})), e;
							}
						}),
						I(R, {
							get when() {
								return t().hunks.length;
							},
							get fallback() {
								return Xu();
							},
							get children() {
								return I(Yl, {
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
							var e = Ju();
							return K(e, I(R, {
								get when() {
									return i().more > 0;
								},
								get children() {
									var e = qu(), t = e.firstChild, n = t.nextSibling;
									return n.nextSibling, K(e, () => i().more.toLocaleString("en-US"), t), K(e, () => i().more === 1 ? "" : "s", n), e;
								}
							}), null), K(e, s, null), e;
						})()
					]
				})];
			}
		})), t;
	})();
}
H(["click"]);
// src/web/conversation/ToolCalls.tsx
var ed = /*#__PURE__*/ V("<div class=call-part><div class=call-part-title>"), td = /*#__PURE__*/ V("<div class=call-loading>Loading…"), nd = /*#__PURE__*/ V("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), rd = /*#__PURE__*/ V("<div class=call-loading>(empty)"), id = /*#__PURE__*/ V("<span class=call-counts><span class=add>+</span> <span class=del>−"), ad = /*#__PURE__*/ V("<div class=call-loading data-testid=call-running>Running…"), od = /*#__PURE__*/ V("<span class=call-status>"), sd = /*#__PURE__*/ V("<div class=call-body><details class=call-raw data-testid=call-raw><summary>Raw input and output"), cd = /*#__PURE__*/ V("<details data-testid=tool-call><summary><b></b> "), ld = /*#__PURE__*/ V("<span class=call-label>"), ud = /*#__PURE__*/ V("<span class=call-label data-testid=call-att-name>"), dd = /*#__PURE__*/ V("<span class=call-att data-testid=call-att>attachment"), fd = /*#__PURE__*/ V("<div class=call-body>"), pd = /*#__PURE__*/ V("<span class=tg-failed data-testid=tg-failed> · <!> failed"), md = /*#__PURE__*/ V("<div class=tool-calls>"), hd = /*#__PURE__*/ V("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), gd = /*#__PURE__*/ V("<span class=tg-running data-testid=tg-running> · running: "), _d = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function vd(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var yd = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function bd(e) {
	let t = St(), [n, r] = C(!1), [i] = O(() => ({
		h: e.hash,
		f: n()
	}), (n) => Tr(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = ed();
		return K(t.firstChild, () => e.title), K(t, I(R, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return td();
			},
			children: (t) => [I(R, {
				get when() {
					return t().text;
				},
				get fallback() {
					return rd();
				},
				get children() {
					return I(el, { get text() {
						return vd(t().text, e.lang);
					} });
				}
			}), I(R, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = nd(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return K(e, () => _d(new Blob([t().text]).size), n), K(e, () => _d(t().truncated), a), o.$$click = () => r(!0), K(o, () => i.loading ? "Loading…" : "Load full"), T(() => o.disabled = i.loading), e;
				}
			})]
		}), null), T(() => U(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var xd = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function Sd(e) {
	return (() => {
		var t = id(), n = t.firstChild;
		n.firstChild;
		var r = n.nextSibling.nextSibling;
		return r.firstChild, K(n, () => e.add.toLocaleString("en-US"), null), K(r, () => e.del.toLocaleString("en-US"), null), T((n) => {
			var r = e.testid, i = `${e.add} added, ${e.del} removed`;
			return r !== n.e && U(t, "data-testid", n.e = r), i !== n.t && U(t, "aria-label", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
var Cd = (e, t) => !!t && e.status === "done" && pr.has(e.name);
function wd(e) {
	let t = () => `c:${e.call.id}`, n = () => on(t()), [r, i] = C(!1), a, o, s = () => [I(bd, {
		get session() {
			return e.session;
		},
		title: "Input",
		get hash() {
			return e.call.inRef;
		},
		lang: "json"
	}), I(Be, { get children() {
		return [I(z, {
			get when() {
				return e.call.outRef;
			},
			children: (t) => I(bd, {
				get session() {
					return e.session;
				},
				title: "Output",
				get hash() {
					return t();
				},
				lang: "text"
			})
		}), I(z, {
			get when() {
				return e.call.status === "running";
			},
			get children() {
				return ad();
			}
		})];
	} })];
	return (() => {
		var c = cd(), l = c.firstChild, u = l.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => sn(t(), a.open));
		var d = a;
		return typeof d == "function" ? G(d, c) : a = c, K(u, () => e.call.name), K(l, I(R, {
			get when() {
				return B(() => !!(e.review && e.call.status === "done"))() && e.call.change;
			},
			children: (e) => [I(Sd, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "call-counts"
			}), " "]
		}), null), K(l, I(R, {
			get when() {
				return xd(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = ld();
					return K(t, (() => {
						var t = B(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = ud();
				return K(t, () => e().name), t;
			})(), dd()]
		}), null), K(l, I(R, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = od();
				return K(t, () => e.call.status), t;
			}
		}), null), K(c, I(R, {
			get when() {
				return n();
			},
			get children() {
				return I(R, {
					get when() {
						return Cd(e.call, e.review);
					},
					get fallback() {
						return (() => {
							var e = fd();
							return K(e, s), e;
						})();
					},
					get children() {
						var t = sd(), n = t.firstChild;
						n.firstChild, K(t, I($u, {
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
						return typeof a == "function" ? G(a, n) : o = n, K(n, I(R, {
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
			return r !== t.e && $e(c, t.e = r), i !== t.t && U(c, "data-call", t.t = i), a !== t.a && (c.open = t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), c;
	})();
}
function Td(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => on(t()), r = () => {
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
		var c = hd(), l = c.firstChild, u = l.firstChild, d = u.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => sn(t(), s.open));
		var f = s;
		return typeof f == "function" ? G(f, c) : s = c, K(u, () => e.calls.length, d), K(u, () => e.calls.length === 1 ? "" : "s", null), K(l, r, null), K(l, I(R, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = pd(), t = e.firstChild.nextSibling;
				return t.nextSibling, K(e, i, t), e;
			}
		}), null), K(l, I(R, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = gd();
				return t.firstChild, K(t, () => yd(e()), null), t;
			})()
		}), null), K(l, I(R, {
			get when() {
				return o();
			},
			children: (e) => I(Sd, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "tg-counts"
			})
		}), null), K(c, I(R, {
			get when() {
				return n();
			},
			get children() {
				var t = md();
				return K(t, I(L, {
					get each() {
						return e.calls;
					},
					children: (t) => I(wd, {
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
H(["click"]);
// src/web/conversation/attachments/glyphs.tsx
var Ed = /*#__PURE__*/ V("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Dd = /*#__PURE__*/ V("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Od = /*#__PURE__*/ V("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), kd = /*#__PURE__*/ V("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), Ad = /*#__PURE__*/ V("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), jd = /*#__PURE__*/ V("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), Md = /*#__PURE__*/ V("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), Nd = /*#__PURE__*/ V("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), Pd = /*#__PURE__*/ V("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), Fd = /*#__PURE__*/ V("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), Id = /*#__PURE__*/ V("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), Ld = /*#__PURE__*/ V("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), Rd = (e, t) => (() => {
	var n = Ed();
	return U(n, "width", e), U(n, "height", e), K(n, t), n;
})(), zd = (e) => Rd(e.size ?? 12, Dd()), Bd = (e) => Rd(e.size ?? 18, [Od(), kd()]), Vd = (e) => Rd(e.size ?? 18, [
	Od(),
	Ad(),
	jd()
]), Hd = (e) => Rd(e.size ?? 18, [Md(), Nd()]), Ud = (e) => Rd(e.size ?? 16, Pd()), Wd = (e) => Rd(e.size ?? 16, Fd()), Gd = (e) => Rd(e.size ?? 20, Id()), Kd = (e) => Rd(e.size ?? 20, Ld()), qd = /* @__PURE__ */ new Map(), Jd = /* @__PURE__ */ new Set(), Yd = /* @__PURE__ */ new Map(), Xd = 0;
function Zd(e, t) {
	let n = URL.createObjectURL(t);
	for (qd.set(e, {
		url: n,
		blob: t
	}); qd.size > 24;) {
		let [e, t] = qd.entries().next().value;
		qd.delete(e), URL.revokeObjectURL(t.url);
	}
	return {
		state: "ready",
		url: n,
		blob: t
	};
}
function Qd(e) {
	if (Jd.has(e)) return { state: "missing" };
	let t = qd.get(e);
	if (t) return qd.delete(e), qd.set(e, t), {
		state: "ready",
		...t
	};
}
function $d(e, t) {
	let n = Qd(t);
	if (n) return Promise.resolve(n);
	let r = Yd.get(t);
	if (r) return r;
	let i = Xd, a = e.fetch(`attachments/${t}`).then(async (e) => {
		if (e.status === 404) return i === Xd && Jd.add(t), { state: "missing" };
		if (!e.ok) throw Error(`attachment ${e.status}`);
		let n = await e.blob();
		return i === Xd ? Zd(t, n) : {
			state: "ready",
			url: URL.createObjectURL(n),
			blob: n
		};
	}).finally(() => {
		Yd.get(t) === a && Yd.delete(t);
	});
	return Yd.set(t, a), a;
}
function ef() {
	Xd++;
	for (let e of qd.values()) URL.revokeObjectURL(e.url);
	qd.clear(), Jd.clear(), Yd.clear();
}
// src/web/conversation/attachments/names.ts
function tf(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var nf = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function rf(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var af = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${tf(e.size)}`, of = {
	k: 1,
	x: 0,
	y: 0
}, sf = 2.5, cf = 300, lf = 30, uf = 10, df = 60, ff = 120, pf = .6, mf = 1.01;
function hf(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function gf(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function _f(e) {
	let t = { ...of }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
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
		t = i ? hf(n, i, l()) : { ...of }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > mf, m = (o) => {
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
			d(gf(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > uf && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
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
			} : null, p() || d(of, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= uf && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > df && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > pf;
			if (c = 0, f > ff || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < cf && Math.hypot(n.clientX - o.x, n.clientY - o.y) < lf ? (clearTimeout(s), o = null, p() ? d(of, !0) : d(gf(t, sf, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, cf));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(of);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var vf = /*#__PURE__*/ V("<span class=att-v-count data-testid=att-viewer-count> / "), yf = /*#__PURE__*/ V("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), bf = /*#__PURE__*/ V("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), xf = /*#__PURE__*/ V("<div class=att-text-box>"), Sf = /*#__PURE__*/ V("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), Cf = /*#__PURE__*/ V("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), wf = /*#__PURE__*/ V("<div class=att-v-note>Loading…"), Tf = /*#__PURE__*/ V("<img class=att-v-img data-testid=att-viewer-img>"), Ef = /*#__PURE__*/ V("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), Df = /*#__PURE__*/ V("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), Of = /*#__PURE__*/ V("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), kf = /*#__PURE__*/ V("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), Af = /*#__PURE__*/ V("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), jf = /*#__PURE__*/ V("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), Mf = /*#__PURE__*/ V("<div class=att-stage data-testid=att-viewer-stage>"), Nf = 262144, [Pf, Ff] = C(null), If, Lf = null, Rf = "", zf = 0;
async function Bf(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !If ? { state: "missing" } : $d(If, e.id);
}
var Vf = 6e4;
async function Hf(e) {
	If = e.transport;
	let { item: t } = e;
	if (t.kind === "pdf") return $n() ? qf(t, e.opener) : Uf(t);
	if (Pf() || (Lf = e.opener ?? document.activeElement, Rf = t.id ?? "", zf = window.scrollY), t.kind === "text") Ff({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t];
		Ff({
			mode: "image",
			items: n,
			index: Math.max(0, n.findIndex((e) => e === t || !!t.id && e.id === t.id))
		});
	}
	return dn(!0), "ok";
}
async function Uf(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), Vf), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Qd(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await Bf(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var Wf = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), Gf = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function Kf(e, t) {
	let n = Wf(e, t);
	if (!Gf(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function qf(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Qd(e.id)) : void 0);
	if (!n) {
		let t = await Bf(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await Kf(e, n) === "shared" || (Pf() || (Lf = t ?? document.activeElement, Rf = e.id ?? "", zf = window.scrollY), Ff({
		mode: "pdf",
		item: e,
		blob: n
	}), dn(!0)), "ok";
}
function Jf() {
	if (!Pf()) return;
	Ff(null), dn(!1), Math.abs(window.scrollY - zf) > 1 && window.scrollTo({
		top: zf,
		behavior: "instant"
	});
	let e = Lf;
	!e?.isConnected && Rf && (e = Y().querySelector(`[data-att-id="${Rf}"]`)), Lf = null, e?.focus({ preventScroll: !0 });
}
function Yf(e) {
	let t = Pf();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && Ff({
		...t,
		index: n
	});
}
var Xf = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), Zf = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), Qf = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function $f() {
	let e, t = (t) => {
		if (Pf() && !t.isComposing) {
			if (t.key === "Escape") Jf();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) Yf(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) Yf(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(Qf)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (Zf.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		Xf(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	E(() => {
		Pf() && (addEventListener("keydown", t, !0), N(() => removeEventListener("keydown", t, !0)));
	}), E(() => {
		if (!Pf()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), N(() => document.removeEventListener("focusin", t));
	}), N(() => Jf());
	let r = () => {
		let e = Pf();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = O(r, (e) => {
		let t = Pf();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : Bf(e).catch(() => ({ state: "missing" }));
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
		let e = Pf(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, Nf).text(),
		more: e.size > Nf
	})), l = () => $n(), [u, d] = C(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	N(() => clearTimeout(f)), E(j(Pf, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && Jf();
	};
	return I(R, {
		get when() {
			return Pf();
		},
		children: (t) => I(gt, {
			get mount() {
				return Y();
			},
			get children() {
				var a = Sf(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, G((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), K(f, () => r()?.name), K(o, I(R, {
					get when() {
						return B(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = vf();
						return K(e, () => t().index + 1, e.firstChild), K(e, () => t().items.length, null), e;
					}
				}), p), K(p, () => tf(r()?.size ?? 0)), K(o, I(R, {
					get when() {
						return s();
					},
					get children() {
						var e = yf(), t = e.firstChild;
						return K(e, I(Wd, {}), t), T((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && U(e, "href", t.e = n), i !== t.t && U(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = Jf, K(g, I(Ud, {})), K(a, I(Be, { get children() {
					return [
						I(z, {
							get when() {
								return B(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => I(ep, {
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
										I(R, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = Cf();
												return e.$$click = () => Yf(-1), K(e, I(Gd, {})), T(() => e.disabled = t().index === 0), e;
											}
										}),
										I(Be, { get children() {
											return [
												I(z, {
													get when() {
														return B(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return wf();
													}
												}),
												I(z, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return bf();
													}
												}),
												I(z, {
													get when() {
														return s();
													},
													get children() {
														var e = Tf();
														return U(e, "draggable", !1), T((t) => {
															var n = s(), i = r()?.name ?? "";
															return n !== t.e && U(e, "src", t.e = n), i !== t.t && U(e, "alt", t.t = i), t;
														}, {
															e: void 0,
															t: void 0
														}), e;
													}
												})
											];
										} }),
										I(R, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = Ef();
												return e.$$click = () => Yf(1), K(e, I(Kd, {})), T(() => e.disabled = t().index === t().items.length - 1), e;
											}
										})
									];
								}
							})
						}),
						I(z, {
							get when() {
								return B(() => t().mode === "pdf")() ? t() : void 0;
							},
							children: (e) => (() => {
								var t = kf(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return K(t, I(Vd, { size: 48 }), n), K(n, () => e().item.name), K(r, () => tf(e().blob.size), null), K(i, I(R, {
									get when() {
										return Gf(Wf(e().item, e().blob));
									},
									get children() {
										var t = Df();
										return t.$$click = () => void Kf(e().item, e().blob).then((e) => {
											e === "shared" && Jf();
										}), t;
									}
								}), null), K(i, I(R, {
									get when() {
										return s();
									},
									get children() {
										var t = Of(), n = t.firstChild;
										return K(t, I(Wd, {}), n), T((n) => {
											var r = s(), i = e().item.name;
											return r !== n.e && U(t, "href", n.e = r), i !== n.t && U(t, "download", n.t = i), n;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})()
						}),
						I(z, {
							get when() {
								return t().mode === "text";
							},
							get children() {
								var e = xf();
								return K(e, I(Be, {
									get fallback() {
										return wf();
									},
									get children() {
										return [I(z, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return bf();
											}
										}), I(z, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = Af();
												return K(t, () => e().text), t;
											})(), I(R, {
												get when() {
													return e().more;
												},
												get children() {
													var e = jf(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return K(e, () => tf(Nf), t), T((e) => {
														var t = s(), i = r()?.name;
														return t !== e.e && U(n, "href", e.e = t), i !== e.t && U(n, "download", e.t = i), e;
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
					return n !== e.e && $e(a, e.e = n), i !== e.t && a.classList.toggle("chrome-off", e.t = i), o !== e.a && U(a, "aria-label", e.a = o), s !== e.o && U(f, "title", e.o = s), e;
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
function ep(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return M(() => {
		if (!e.phone) return;
		let a = _f({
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
			step: Yf,
			dismiss: Jf,
			tap: e.onTap,
			reducedMotion: r
		});
		E(j(() => e.index, () => a.reset(), { defer: !0 })), N(() => a.dispose());
	}), (() => {
		var n = Mf(), r = t;
		return typeof r == "function" ? G(r, n) : t = n, K(n, () => e.children), T(() => U(n, "data-zoom", of.k.toFixed(2))), n;
	})();
}
H(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var tp = /*#__PURE__*/ V("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), np = /*#__PURE__*/ V("<img alt>"), rp = /*#__PURE__*/ V("<button type=button role=listitem class=att-tile>"), ip = /*#__PURE__*/ V("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), ap = /*#__PURE__*/ V("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function op(e) {
	let [t, n] = C(Qd(e.a.id) ?? "loading");
	M(() => {
		t() === "loading" && $d(e.transport, e.a.id).then(n, () => n("error"));
	});
	let r = () => {
		let e = t();
		return typeof e == "object" && e.state === "missing";
	}, i = () => {
		let e = t();
		return typeof e == "object" && e.state === "ready" ? e.url : "";
	}, a, o = () => {
		r() || Hf({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	};
	return (() => {
		var n = rp();
		n.$$click = o;
		var s = a;
		return typeof s == "function" ? G(s, n) : a = n, K(n, I(Be, { get children() {
			return [I(z, {
				get when() {
					return r();
				},
				get children() {
					var t = tp(), n = t.firstChild;
					return K(t, I(Hd, {}), n), K(n, () => e.a.name), t;
				}
			}), I(z, {
				get when() {
					return i();
				},
				get children() {
					var e = np();
					return U(e, "draggable", !1), T(() => U(e, "src", i())), e;
				}
			})];
		} })), T((i) => {
			var a = !!r(), o = t() === "loading", s = r() ? "att-missing" : "att-tile", c = e.a.id, l = r() || void 0, u = r() ? `${e.a.name}, no longer available` : af(e.a), d = r() ? `${e.a.name} is no longer available` : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), s !== i.a && U(n, "data-testid", i.a = s), c !== i.o && U(n, "data-att-id", i.o = c), l !== i.i && U(n, "aria-disabled", i.i = l), u !== i.n && U(n, "aria-label", i.n = u), d !== i.s && U(n, "title", i.s = d), i;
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
function sp(e) {
	let [t, n] = C(!1), [r, i] = C(!1), a, o = () => {
		t() || r() || (i(!0), Hf({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => rf(e.a.name);
	return (() => {
		var n = ip(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? G(d, n) : a = n, K(r, (() => {
			var t = B(() => e.a.kind === "pdf");
			return () => t() ? I(Vd, {}) : I(Bd, {});
		})()), K(c, () => s().head), K(l, () => s().tail), K(u, (() => {
			var n = B(() => !!t());
			return () => n() ? "No longer available" : `${nf(e.a)} · ${tf(e.a.size)}`;
		})()), T((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${af(e.a)}${e.a.kind === "pdf" ? $n() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
			return i !== r.e && $e(n, r.e = i), a !== r.t && n.classList.toggle("missing", r.t = a), o !== r.a && U(n, "data-testid", r.a = o), s !== r.o && U(n, "data-att-id", r.o = s), c !== r.i && U(n, "aria-disabled", r.i = c), l !== r.n && U(n, "aria-label", r.n = l), u !== r.s && U(n, "title", r.s = u), r;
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
function cp(e) {
	let t = St(), n = () => e.attachments.filter((e) => e.kind === "image");
	return I(R, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = ap();
			return K(r, I(L, {
				get each() {
					return e.attachments;
				},
				children: (e) => e.kind === "image" ? I(op, {
					a: e,
					images: n,
					transport: t
				}) : I(sp, {
					a: e,
					transport: t
				})
			})), r;
		}
	});
}
H(["click"]);
// src/web/conversation/review/TurnChanges.tsx
var lp = /*#__PURE__*/ V("<li><button type=button class=\"tc-path tc-more\"data-testid=tc-more>+<!> more"), up = /*#__PURE__*/ V("<div class=turn-changes data-testid=turn-changes><button type=button class=tc-open data-testid=tc-open title=\"Review this turn's changes\"><span class=tc-icon aria-hidden=true>±</span><span data-testid=tc-summary> file<!> changed</span></button><ul class=tc-files aria-label=\"Changed files\">"), dp = /*#__PURE__*/ V("<span class=add>+"), fp = /*#__PURE__*/ V("<span class=del>−"), pp = /*#__PURE__*/ V("<span class=tc-edits aria-hidden=true>in <!> edit"), mp = /*#__PURE__*/ V("<li><button type=button class=tc-path data-testid=tc-path>"), hp = 6, gp = (e) => e.toLocaleString("en-US");
function _p(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e.items) if (i.kind === "tools") for (let e of i.calls) e.change && (t += e.change.add, n += e.change.del, r++);
	return r ? {
		add: t,
		del: n,
		edits: r
	} : null;
}
function vp(e) {
	let t = () => e.session.state.index?.meta?.workspace, n = D(() => (e.session.state.index?.files ?? []).filter((t) => t.turns.includes(e.n)).map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), r = D(() => _p(e.turn), void 0, { equals: (e, t) => e?.add === t?.add && e?.del === t?.del && e?.edits === t?.edits }), i = () => `t:${e.n}`, a = () => {
		let e = n().length, t = r(), i = `${e} file${e === 1 ? "" : "s"} changed`;
		return t ? `${i}, ${t.add} line${t.add === 1 ? "" : "s"} added and ${t.del} removed in ${t.edits} edit${t.edits === 1 ? "" : "s"}: review the changes` : `${i}: review the changes`;
	};
	return I(R, {
		get when() {
			return B(() => !!ka(e.session.state))() && n().length;
		},
		get children() {
			var e = up(), o = e.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling;
			l.nextSibling;
			var u = o.nextSibling;
			return o.$$click = () => Aa({ scope: i() }), K(s, () => n().length, c), K(s, () => n().length === 1 ? "" : "s", l), K(s, I(R, {
				get when() {
					return r();
				},
				children: (e) => [
					" ",
					(() => {
						var t = dp();
						return t.firstChild, K(t, () => gp(e().add), null), t;
					})(),
					" ",
					(() => {
						var t = fp();
						return t.firstChild, K(t, () => gp(e().del), null), t;
					})()
				]
			}), null), K(o, I(R, {
				get when() {
					return r();
				},
				children: (e) => (() => {
					var t = pp(), n = t.firstChild.nextSibling;
					return n.nextSibling, K(t, () => e().edits, n), K(t, () => e().edits === 1 ? "" : "s", null), t;
				})()
			}), null), K(u, I(L, {
				get each() {
					return n().slice(0, hp);
				},
				children: (e) => (() => {
					var n = mp(), r = n.firstChild;
					return r.$$click = () => Aa({
						scope: i(),
						path: e
					}), U(r, "title", e), K(r, () => dr(t(), e)), T(() => U(r, "aria-label", `Review ${dr(t(), e)}`)), n;
				})()
			}), null), K(u, I(R, {
				get when() {
					return n().length > hp;
				},
				get children() {
					var e = lp(), t = e.firstChild, r = t.firstChild.nextSibling;
					return r.nextSibling, t.$$click = () => Aa({ scope: i() }), K(t, () => n().length - hp, r), e;
				}
			}), null), T(() => U(o, "aria-label", a())), e;
		}
	});
}
H(["click"]);
// src/web/conversation/TurnView.tsx
var yp = /*#__PURE__*/ V("<button type=button class=prompt-more data-testid=prompt-more>"), bp = /*#__PURE__*/ V("<div class=user-prompt data-testid=user-prompt><div class=prompt-body>"), xp = /*#__PURE__*/ V("<div class=prompt-text>"), Sp = /*#__PURE__*/ V("<span class=att-count data-testid=att-count role=img>"), Cp = /*#__PURE__*/ V("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), wp = /*#__PURE__*/ V("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), Tp = /*#__PURE__*/ V("<div class=turn-items>"), Ep = /*#__PURE__*/ V("<div class=assistant-msg>"), Dp = /* @__PURE__ */ new Set();
function Op(e) {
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
function kp(e) {
	let [t, n] = C(null), [r, i] = C(Dp.has(e.n)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(Op(a));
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
		t ? Dp.add(e.n) : Dp.delete(e.n), i(t);
	};
	return (() => {
		var n = bp(), i = n.firstChild, o = a;
		return typeof o == "function" ? G(o, i) : a = i, K(i, I(R, {
			get when() {
				return e.turn;
			},
			get fallback() {
				return (() => {
					var t = xp();
					return K(t, () => e.entry.prompt), t;
				})();
			},
			children: (e) => I(el, {
				class: "prompt-text",
				get text() {
					return e().prompt;
				},
				onSettled: l
			})
		})), K(n, I(R, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = yp();
				return e.$$click = u, K(e, () => r() ? "Show less" : "Read more"), T(() => U(e, "aria-expanded", r())), e;
			}
		}), null), K(n, I(R, {
			get when() {
				return e.turn?.attachments;
			},
			children: (e) => I(cp, { get attachments() {
				return e();
			} })
		}), null), T((a) => {
			var o = !(t() === null || r()), s = t() !== null, c = !(!e.turn?.attachments || e.turn.prompt), l = t() === null ? void 0 : `${t()}px`;
			return o !== a.e && n.classList.toggle("collapsed", a.e = o), s !== a.t && n.classList.toggle("expandable", a.t = s), c !== a.a && n.classList.toggle("no-text", a.a = c), l !== a.o && nt(i, "--prompt-cut", a.o = l), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function Ap(e) {
	return I(R, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = Sp();
			return K(t, I(zd, {}), null), K(t, (() => {
				var t = B(() => e() > 1);
				return () => t() ? e() : "";
			})(), null), T((n) => {
				var r = `${e()} attachment${e() === 1 ? "" : "s"}`, i = `${e()} attachment${e() === 1 ? "" : "s"}`;
				return r !== n.e && U(t, "aria-label", n.e = r), i !== n.t && U(t, "title", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		})()
	});
}
function jp(e) {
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
	let u = () => ka(e.session.state) ? {
		n: e.entry.n,
		rev: e.entry.sealed ? e.entry.rev : void 0,
		workspace: e.session.state.index?.meta?.workspace
	} : void 0;
	return [
		(() => {
			var t = Cp(), n = t.firstChild, r = n.nextSibling;
			return W(t, "click", e.onBar, !0), K(n, () => e.entry.n), K(r, () => e.entry.prompt), K(t, I(Ap, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		I(kp, {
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
			var t = Tp();
			return K(t, I(R, {
				get when() {
					return !n();
				},
				get children() {
					var e = wp();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), K(t, I(ze, {
				get each() {
					return n()?.items ?? [];
				},
				children: (t) => I(Be, { get children() {
					return [I(z, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var e = Ep();
							return K(e, I(el, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return c();
								}
							})), e;
						}
					}), I(z, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return I(Td, {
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
		I(R, {
			get when() {
				return n();
			},
			children: (t) => I(vp, {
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
H(["click"]);
// src/web/conversation/ConversationList.tsx
var Mp = /*#__PURE__*/ V("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), Np = /*#__PURE__*/ V("<button type=button class=new-pill data-testid=new-pill>"), Pp = /*#__PURE__*/ V("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), Fp = /*#__PURE__*/ V("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), Ip = /*#__PURE__*/ V("<div class=status-msg>No messages yet."), Lp = /*#__PURE__*/ V("<main id=content data-testid=conversation>"), Rp = /*#__PURE__*/ V("<div class=status-msg>");
function zp(e) {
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
		var n = Mp(), o = n.firstChild, d = s;
		typeof d == "function" ? G(d, n) : s = n, U(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? G(f, o) : c = o, K(n, I(R, {
			get when() {
				return t();
			},
			get children() {
				return I(jp, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => Vn(l, { align: "start" })
				});
			}
		}), null), T((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && U(n, "data-mounted", i.e = o), s !== i.t && U(n, "data-state", i.t = s), c !== i.a && U(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && nt(n, "height", i.i = d), f !== i.n && nt(n, "min-height", i.n = f), p !== i.s && nt(n, "--ih", i.s = p), i;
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
function Bp() {
	let e = Xn(), t = () => !_n() && (Sn() > 0 || e() === "phone");
	return (() => {
		var e = Np();
		return e.$$click = () => Hn(), K(e, I(R, {
			get when() {
				return Sn() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					B(() => Sn()),
					" new"
				];
			}
		})), T((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && U(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function Vp() {
	return (() => {
		var e = Pp(), t = e.firstChild.nextSibling;
		return t.nextSibling, K(e, q, t), K(e, bn, null), T(() => e.classList.toggle("shown", bn() > 0)), e;
	})();
}
function Hp(e) {
	return I(R, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return Fp();
		}
	});
}
function Up(e) {
	let t = ri(e.session);
	return N(() => t.dispose()), M(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!_n() && e.added > 0 && Cn((t) => t + e.added);
	}), E(j(_n, () => t.scheduleHash(), { defer: !0 })), E(() => {
		document.documentElement.dataset.currentTurn = String(q());
	}), window.__list = { ctrl: t }, [
		I(L, {
			get each() {
				return e.turns;
			},
			children: (n) => I(zp, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		I(Hp, { get session() {
			return e.session;
		} }),
		I(R, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return Ip();
			}
		})
	];
}
function Wp(e) {
	return [
		(() => {
			var t = Lp();
			return K(t, I(R, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Rp();
						return K(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => I(Gp, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		I(Bp, {}),
		I(Vp, {})
	];
}
function Gp(e) {
	return I(R, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return Ip();
		},
		get children() {
			return I(Up, {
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
H(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Kp = /*#__PURE__*/ V("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), qp = /*#__PURE__*/ V("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Jp(e) {
	let t;
	return E(j([q, $t], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), I(R, {
		get when() {
			return $t();
		},
		get children() {
			var n = Kp(), r = n.firstChild, i = t;
			return typeof i == "function" ? G(i, r) : t = r, K(r, I(L, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = qp(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Vn(e.n, { align: "start" }), $n() && en(!1);
					}, K(r, () => e.n), K(i, () => e.prompt), K(n, I(Ap, { get n() {
						return e.attachments;
					} }), null), T((r) => {
						var i = e.n, a = q() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && U(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && U(n, "title", r.o = s), r;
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
H(["click"]);
// src/web/conversation/search/SearchBar.tsx
var Yp = /*#__PURE__*/ V("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Xp = /*#__PURE__*/ V("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), Zp = /*#__PURE__*/ V("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), Qp = /*#__PURE__*/ V("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), $p = /*#__PURE__*/ V("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), em = /*#__PURE__*/ V("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), tm = /*#__PURE__*/ V("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), nm = /*#__PURE__*/ V("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), rm = /*#__PURE__*/ V("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), im = /*#__PURE__*/ V("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), am = /*#__PURE__*/ V("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), om = /*#__PURE__*/ V("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), sm = /*#__PURE__*/ V("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), cm = /*#__PURE__*/ V("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), lm = (e) => (() => {
	var t = Yp();
	return K(t, e), t;
})(), um = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => lm([Xp(), Zp()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => lm(Qp())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => lm($p())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => lm([
			em(),
			tm(),
			nm()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => lm([
			rm(),
			im(),
			am()
		])
	}
], dm = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function fm() {
	let e, [t, n] = C(null);
	E(j(Pi, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), E(j(hn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: Oi() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: dm,
		focus: Oi() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), zi();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), Ii(Oi() === "all" ? "turn" : "all");
				return;
			}
			let t = um.find((t) => t.code === e.code);
			t && (e.preventDefault(), Li(t.kind));
		}
	}, o = () => {
		let e = Mi();
		return Ei().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return I(R, {
		get when() {
			return hn();
		},
		get children() {
			var s = om(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, K(l, I(ts, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), ha(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => Di(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? G(y, u) : e = u, K(d, o), f.$$click = () => void ha(-1), p.$$click = () => void ha(1), W(m, "click", zi, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				Ii(e.currentTarget.checked ? "all" : "turn"), i();
			}), K(v, I(L, {
				each: um,
				children: (e) => (() => {
					var t = sm(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						Li(e.kind), r(e);
					}), K(t, () => e.icon(), i), K(i, () => e.label), K(a, () => e.key, null), T(() => U(n, "data-testid", `search-kind-${e.kind}`)), T(() => n.checked = Ai()[e.kind]), t;
				})()
			})), K(s, I(R, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = cm(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return K(r, () => e().title), K(n, () => e().text, null), T(() => U(i, "data-focus", e().focus)), t;
				})()
			}), null), T((e) => {
				var t = Oi() === "all" ? "Search all turns…" : "Search this turn…", n = Mi().turns ? `${Mi().turns} turn${Mi().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && U(u, "placeholder", e.e = t), n !== e.t && U(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), T(() => u.value = Ei()), T(() => _.checked = Oi() === "all"), s;
		}
	});
}
H([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/attachments/process.ts
var pm = 2048, mm = .85;
function hm(e, t, n = pm) {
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
var gm = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, _m = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(gm(e.name)), vm = (e) => !_m(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(gm(e.name))), ym = (e) => e.type === "image/png" || !e.type && gm(e.name) === "png";
function bm(e, t) {
	return ym(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function xm(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var Sm = (e) => String(e).padStart(2, "0"), Cm = (e, t) => `Pasted image ${Sm(e.getHours())}.${Sm(e.getMinutes())}.${Sm(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function wm(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function Tm(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function Em(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var Dm = (e) => {
	e.width = 0, e.height = 0;
};
async function Om(e, t = e.name) {
	if (_m(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || gm(t) === "gif" ? { thumb: e } : {}
	};
	if (!vm(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await wm(e);
		let { img: i } = n, { width: a, height: o } = hm(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = bm(e);
		if (l === "image/png") {
			let t = Em(s, a, o, !1), n = await Tm(t, "image/png");
			Dm(t), l = bm(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = Em(s, a, o, !0);
			c = await Tm(e, "image/jpeg", mm), Dm(e);
		}
		let u = hm(a, o, 192), d = Em(s, u.width, u.height, !0), f = await Tm(d, "image/jpeg", .8).catch(() => void 0);
		return Dm(d), {
			blob: c,
			name: xm(t, l),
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
var km = [1e3, 3e3], Am = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, jm = "the viewer couldn't be reached", Mm = "attaching isn't available here";
function Nm(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: Mm,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && Am[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var Pm = (e) => e instanceof DOMException && e.name === "AbortError", Fm = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function Im(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: Mm,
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
			a = Nm(i.status, o);
		} catch (e) {
			if (Pm(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: jm,
				retryable: !0
			};
		}
		if (!a.retryable || i >= km.length) return a;
		try {
			await Fm(km[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var Lm = 8e3, Rm = {
	prepare: Om,
	upload: Im,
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
}, [zm, Bm] = Gt({ chips: [] }), Vm = () => zm.chips, [Hm, Um] = C([]), [Wm, Gm] = C(""), [Km, qm] = C(!1), [Jm, Ym] = C(null), [Xm, Zm] = C(!1), Qm = /* @__PURE__ */ new Map(), $m, eh, th = 0, nh = !1, rh;
function ih(e) {
	e && !Jm() && Ym(e);
}
var ah = () => {
	let e = Jm();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, oh = () => Xm() && ah() && !Km(), sh = () => zm.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), ch = () => zm.chips.length, lh = () => zm.chips.some((e) => e.state === "preparing" || e.state === "uploading"), uh = () => zm.chips.some((e) => e.state === "failed"), dh = !1;
function fh(e) {
	dh = !dh, Gm(dh ? e : `${e}\u00a0`);
}
var ph = (e, t) => Bm("chips", (t) => t.key === e, t), mh = (e) => zm.chips.find((t) => t.key === e), hh = () => eh ? `mdp:att:${eh}` : void 0;
function gh() {
	let e = hh(), t = Rm.storage();
	if (!e || !t) return;
	let n = zm.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function _h(e) {
	clearTimeout(rh), Um(e), e.length && (rh = setTimeout(() => Um([]), Lm));
}
var vh = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, yh = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), bh = /* @__PURE__ */ new Set([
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
]), xh = /* @__PURE__ */ new Set([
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
]), Sh = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), Ch = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function wh(e) {
	let t = vh(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || Sh.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || Ch.has(t)) return "audio can't be attached";
	if (yh.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (bh.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (xh.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !vm(e)) return "larger than the 20 MB limit";
}
var Th = (e) => vm(e) || e.type === "image/gif" || vh(e.name) === "gif" ? "image" : e.type === "application/pdf" || vh(e.name) === "pdf" ? "pdf" : "text";
function Eh(e, t = {}) {
	if (!oh()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - zm.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = wh(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++th}`, l = t.pasted && (s.type.startsWith("image/") || vm(s)) ? Cm(Rm.now(), s.type) : s.name || "file";
		Qm.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: Th(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), k(() => {
		o.length && Bm("chips", (e) => [...e, ...o]), (n.length || a) && _h(n);
	}), o.length && fh(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), Dh(), a;
}
function Dh() {
	if (!$m) return;
	if (!nh) {
		let e = zm.chips.find((e) => e.state === "preparing" && Qm.get(e.key)?.file);
		e && Oh(e.key);
	}
	let e = [...Qm.values()].filter((e) => e.running).length;
	for (let t of zm.chips) {
		if (e >= 3) break;
		let n = Qm.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (kh(t.key), e++);
	}
}
async function Oh(e) {
	let t = Qm.get(e), n = mh(e);
	if (!t?.file || !n) return;
	nh = !0;
	let r = t.file, i;
	try {
		i = await Rm.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (nh = !1, Qm.get(e) !== t) Dh();
	else {
		if (t.file = void 0, i.blob.size > 20971520) jh(e), _h([...Hm(), `${n.name} — larger than the 20 MB limit`]), fh(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			ph(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: Rm.objectUrl(i.thumb) } : {}
			});
		}
		Dh();
	}
}
async function kh(e) {
	let t = Qm.get(e), n = mh(e);
	if (!t?.prep || !n || !$m) return;
	t.running = !0, t.ctrl = new AbortController(), ph(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await Rm.upload($m, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			Qm.get(e) === t && ph(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			Qm.get(e) === t && ph(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, Qm.get(e) !== t || "aborted" in r) {
		Dh();
		return;
	}
	let i = mh(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, ph(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), gh(), fh(`${n.name} uploaded`), n.kind === "image" && !mh(e)?.thumb && Nh(e, n.id);
	} else r.unavailable && qm(!0), r.retryable || (t.prep = void 0), ph(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), fh(`${i} failed: ${r.reason}`);
	Dh();
}
function Ah(e) {
	let t = mh(e), n = Qm.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !Km() && (ph(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), fh(`${t.name} retrying`), Dh());
}
function jh(e) {
	let t = mh(e);
	return Qm.get(e)?.ctrl?.abort(), Qm.delete(e), t?.thumb && Rm.revoke(t.thumb), Bm("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function Mh(e) {
	let t = jh(e);
	t && (gh(), fh(`${t.name} removed`), Dh());
}
async function Nh(e, t, n = !1) {
	if ($m) try {
		let r = await $m.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && mh(e) && (jh(e), gh());
			return;
		}
		if (!r.ok) return;
		let i = mh(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		mh(e) && !mh(e).thumb && ph(e, { thumb: Rm.objectUrl(a) });
	} catch {}
}
function Ph(e, t = !1) {
	let n = 10 - zm.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !zm.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++th}`;
		return Qm.set(t, {}), {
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
		Bm("chips", (e) => [...e, ...r]), gh();
		for (let e of r) (t || e.kind === "image") && Nh(e.key, e.att.id, t);
	}
}
function Fh() {
	let e = hh(), t = Rm.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && Ph(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function Ih(e, t) {
	Zm(typeof t.upload == "function"), (eh !== e || $m !== t) && (eh !== void 0 && Rh(), eh = e, $m = t, Fh());
}
function Lh() {
	k(() => {
		for (let e of [...zm.chips]) jh(e.key);
	}), gh();
}
function Rh() {
	for (let e of Qm.values()) e.ctrl?.abort();
	for (let e of zm.chips) e.thumb && Rm.revoke(e.thumb);
	Qm.clear(), clearTimeout(rh), k(() => {
		Bm("chips", []), Um([]), Gm(""), qm(!1), Ym(null), Zm(!1);
	}), $m = void 0, eh = void 0, nh = !1;
}
function zh(e) {
	return e.state === "uploading" ? `uploading ${Bh(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var Bh = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, [Vh, Hh] = C(""), [Uh, Wh] = C(!1), [Gh, Kh] = C(!1), [qh, Jh] = C(null), [Yh, Xh] = C(null), [Zh, Qh] = C(!1), [$h, eg] = C([]), tg = (e) => {
	eg((t) => t.filter((t) => t.id !== e));
}, ng, rg, ig = 0, ag = "", og = null, sg, cg = (e) => {
	sg = e;
}, lg = (e, t = {}) => rg.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), ug = () => !mg() && !!ng?.state.prompt?.reachable, dg = () => !!ng?.state.prompt?.ops.steer, fg;
function pg(e, t) {
	ng = e, rg = t, fg?.(), fg = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && ch() ? n.length : 0;
		k(() => {
			eg((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !Vh().trim() && (Hh(e.text), Kh(!1)), n.length && !r && Ph(n);
		});
	}), e.onDraft((e) => {
		hg(!1), qh() || og !== null || (Uh() ? e.rev <= ig || (e.text === Vh() ? (ig = e.rev, ag = e.text, Kh(!1)) : Kh(!0)) : e.rev >= ig && k(() => {
			ig = e.rev, ag = e.text, Hh(e.text), Kh(!1);
		}));
	});
}
var [mg, hg] = C(!1);
function gg(e) {
	return e === 404 && (hg(!0), !0);
}
async function _g() {
	if (!ng) return;
	let e;
	try {
		e = await lg("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		gg(e.status);
		return;
	}
	let t = await e.json();
	qh() || k(() => {
		Vh() === ag ? (ig = t.rev, ag = t.text, Hh(t.text), Kh(!1)) : t.text === ag ? ig = t.rev : Kh(!0);
	});
}
async function vg(e = !1) {
	if (!ng || Zh() || qh() && !e) return;
	let t = e ? qh().mine : Vh();
	if (e || t !== ag && og !== t) {
		og = t;
		try {
			let n = await lg("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? qh().rev : ig,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? k(() => {
				ig = r.rev, ag = t, Hh(t), Jh(null), Kh(!1), Xh(null);
			}) : n.status === 409 ? k(() => {
				Hh(t), Jh({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), Kh(!1);
			}) : gg(n.status) || Xh(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			Xh("Could not save the draft: the viewer is not reachable.");
		} finally {
			og = null;
		}
	}
}
var yg = () => vg(!0);
function bg() {
	let e = qh();
	e && k(() => {
		ig = e.rev, ag = e.theirs, Hh(e.theirs), Jh(null), Kh(!1);
	});
}
var xg = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, Sg = (e) => e.trimStart().startsWith("/");
function Cg() {
	return ch() ? uh() ? "Remove or retry the failed attachment to send" : Sg(Vh()) ? "Commands can't take attachments" : null : null;
}
var wg = () => !!Vh().trim() || ch() > 0, [Tg, Eg] = C(null);
async function Dg(e) {
	if (!ng || Zh() || e === "steer" && !dg()) return;
	let t = Vh(), n = ch();
	if (!t.trim() && !n || Cg()) return;
	if (n && lh()) {
		Eg(e);
		return;
	}
	Eg(null);
	let r = sh();
	Qh(!0), Xh(null);
	try {
		let n = await lg("submit", {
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
			ig = i.rev ?? ig, ag = i.text ?? "", Hh(ag), Jh(null), Kh(!1), r.length && Lh();
		}) : i.reason && i.message ? Xh(String(i.message)) : Xh(`${xg[i.error] ?? `Failed (${n.status})`}${i.message ? `: ${i.message}` : ""}`);
	} catch {
		Xh("Could not send: the viewer is not reachable.");
	} finally {
		Qh(!1);
	}
}
function Og() {
	sg?.focus();
}
function kg(e, t) {
	Hh(e), sg && (sg.value !== e && (sg.value = e), sg.setSelectionRange(t, t));
}
function Ag() {
	let e = () => !!sg && document.activeElement === sg, t = () => {
		e() && (document.hidden ? vg() : _g());
	}, n = () => {
		e() && vg();
	}, r = () => {
		e() && _g();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function jg() {
	k(() => {
		Hh(""), Wh(!1), Kh(!1), Jh(null), Xh(null), Qh(!1), hg(!1), eg([]), Eg(null);
	}), Rh(), fg?.(), fg = void 0, ng = void 0, rg = void 0, sg = void 0, ig = 0, ag = "", og = null;
}
// src/web/conversation/asks/state.ts
var [Mg, Ng] = C(!1), [Pg, Fg] = C(null), [Ig, Lg] = C(!1), [Rg, zg] = C(null), [Bg, Vg] = C(null), [Hg, Ug] = C(/* @__PURE__ */ new Set()), [Wg, Gg] = C(), Kg, qg = "desktop", Jg = /* @__PURE__ */ new Map(), Yg = 1500, Xg = () => (Wg()?.state.asks ?? []).filter((e) => !Hg().has(e.id)), Zg = () => {
	let e = Xg();
	return e.find((e) => e.id === Bg()) ?? e[0];
}, Qg = () => ({
	i: Math.max(0, Xg().findIndex((e) => e.id === Zg()?.id)),
	n: Xg().length
});
function $g() {
	Xg().length && (zg(null), Ng(!0));
}
function e_(e) {
	return Xg().some((t) => t.id === e) ? (Vg(e), $g(), !0) : !1;
}
function t_() {
	Ng(!1), Fg(null), zg(null);
}
function n_(e) {
	let t = Xg(), n = t[(t.findIndex((e) => e.id === Zg()?.id) + e + t.length) % t.length];
	n && (Vg(n.id), zg(null));
}
var r_ = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function i_(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${r_[e.by]}`;
}
function a_(e, t, n = "desktop") {
	Gg(e), qg = n, Kg = t, E(() => {
		for (let t of e.state.asks) Jg.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = Mg() && Zg()?.id === e.id ? Jg.get(e.id) : void 0;
		Jg.delete(e.id), t && e.by !== qg ? (Fg({
			ask: t,
			note: i_(e)
		}), setTimeout(() => {
			Pg()?.ask.id === e.id && (Fg(null), Xg().length || Ng(!1));
		}, Yg)) : Xg().length || Ng(!1);
	});
	return () => {
		r(), Gg(void 0), Kg = void 0, Jg.clear(), Ng(!1), Fg(null), Ug(/* @__PURE__ */ new Set()), Vg(null);
	};
}
var o_ = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function s_(e, t) {
	if (Kg && !Ig()) {
		Lg(!0), zg(null);
		try {
			let n = await Kg.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: qg
				})
			});
			n.ok ? (Ug(/* @__PURE__ */ new Set([...Hg(), e.id])), Xg().length === 0 ? t_() : zg(null)) : zg(o_[n.status] ?? `Failed (${n.status}).`);
		} catch {
			zg("Could not send: the viewer is not reachable.");
		} finally {
			Lg(!1);
		}
	}
}
// src/web/conversation/steps.ts
var c_ = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, l_ = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, u_ = 0, d_ = null;
function f_() {
	u_++, d_ = null;
}
var p_ = (e, t) => [...e.querySelectorAll(c_[t])], m_ = (e) => !!e && e.dataset.ready === "true";
function h_(e, t, n) {
	d_ = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (Gn(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== u_ || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function g_(e, t, n) {
	let r = ++u_, i = si() + 6, a = Kn();
	if (!a) return;
	let o = Math.min(Math.max(1, q() || 1), a), s = (e) => ci(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = ci(o);
	if (c && c.dataset.mounted === "true" && !m_(c) && await li(() => m_(c), 3e3, () => r !== u_), r === u_) {
		if (m_(c)) {
			let e = p_(c, t), a = n > 0 ? e.find((e) => e !== d_ && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== d_ && e.getBoundingClientRect().top < i - 2);
			if (a) return h_(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = l_(e[s - 1], t);
			if (a === 0) continue;
			Vn(s, { align: "start" });
			let o = await li(() => {
				let e = ci(s);
				return m_(e) && p_(e, t).length >= a ? e : null;
			}, 6e3, () => r !== u_);
			if (r !== u_) return;
			let c = o ?? ci(s), l = c ? p_(c, t) : [];
			if (l.length) return h_(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/shared/controls-protocol.ts
var __ = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], v_ = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], y_ = (e) => v_.indexOf(e), b_ = (e) => e === "bypassPermissions" || e === "auto";
function x_(e, t, n, r) {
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
	let i = __.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(y_(e), y_(t));
	return o.every((e) => y_(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var S_ = {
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
}, C_ = v_, w_ = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function T_(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: w_.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: w_.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: w_.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: w_.planOnly
	};
	let o = x_(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? w_.waiting : w_.busy
	};
}
var E_ = (e) => e == null ? "" : String(e);
function D_(e) {
	let t = E_(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var O_ = "Model and effort are saved as your default for new sessions, as in the terminal.";
function k_(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return w_.busy;
		case "confirm_required": return `${t.target ? S_[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? S_[t.target].name : "that mode"}.${t.reported ? ` The mode is ${S_[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return w_.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [A_, j_] = C(), M_, N_ = "desktop", [Q, P_] = Gt({}), [F_, I_] = C(null), L_, R_ = 8e3;
function z_(e) {
	clearTimeout(L_), I_(e), e && (L_ = setTimeout(() => I_(null), R_));
}
var B_ = () => z_(null), [V_, H_] = C(!1), [U_, W_] = C(null), [G_, K_] = C(null), q_ = () => !!U_() || !!G_();
function J_(e, t, n) {
	j_(e), M_ = t, N_ = n;
}
var Y_ = () => A_()?.state.controls ?? null, X_ = () => {
	let e = Y_();
	return e?.available ? e.state : void 0;
}, Z_ = () => !!X_(), Q_ = () => !!X_()?.turn || !!A_()?.state.index?.working, $_ = () => !!Y_()?.available && Q_(), e1 = 0, t1 = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++e1).toString(36)}`;
async function n1(e, t) {
	if (!M_) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await M_.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": t1()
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
var r1 = (e) => {
	e && A_()?.applyControlsState(e);
};
async function i1() {
	if (Q.stop || !$_()) return null;
	k(() => {
		P_("stop", !0), H_(!0);
	});
	let e = await n1("stop", { from: N_ });
	return k(() => {
		P_("stop", void 0), e.ok ? (z_(null), e.body.result === "idle" && H_(!1)) : (H_(!1), z_({
			key: "stop",
			text: `Could not stop: ${k_(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function a1(e, t, n) {
	let r = e.key;
	if (Q[r] !== void 0) return !1;
	t();
	let i = await n1("controls", {
		...e,
		from: N_
	});
	return k(() => {
		i.ok ? r1(i.body.state) : r1(i.state), P_(r, void 0), i.ok ? z_(null) : z_({
			key: r,
			text: k_(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function o1(e, t = !1) {
	let n = X_()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : a1({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => P_("mode", {
		from: n,
		to: e
	}), e);
}
var s1 = (e) => a1({
	key: "model",
	value: e
}, () => P_("model", e)), c1 = (e) => a1({
	key: "effort",
	value: e
}, () => P_("effort", e)), l1 = (e) => a1({
	key: "thinking",
	value: e
}, () => P_("thinking", e));
function u1(e, t) {
	return !Z_() || e === "mode" && X_().mode.switchable === "no" ? !1 : (K_(null), W_({
		kind: e,
		anchor: t
	}), !0);
}
var d1 = () => {
	W_(null);
}, f1 = [], p1 = (e) => {
	f1.push(e);
};
function m1() {
	for (let e of f1) e();
	k(() => {
		P_(Yt({})), z_(null), H_(!1), W_(null), K_(null), j_(void 0);
	}), M_ = void 0, N_ = "desktop";
}
// src/web/conversation/keys.ts
var h1 = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, g1 = 1700, _1 = 2400, v1 = 84, y1 = 0, b1 = !1, x1 = 0, S1 = 0, C1 = null, w1 = 0, T1 = 0, E1 = 0, D1 = [], O1 = () => document.documentElement.scrollHeight - window.innerHeight;
function k1(e) {
	let t = e + w1, n = Math.round(t);
	w1 = t - n, n !== 0 && (Gn(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function A1(e) {
	T1 = 0;
	let t = Math.min(.05, Math.max(.001, (e - E1) / 1e3));
	if (E1 = e, y1) {
		x1 = Math.min(g1, x1 + _1 * t);
		let e = x1 * t;
		b1 || (e = Math.min(e, S1)), S1 = Math.max(0, S1 - e), k1(y1 * e), !b1 && S1 <= 0 && (y1 = 0, x1 = 0);
	}
	if (C1 !== null) {
		let e = C1 - window.scrollY;
		k1(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(C1 - window.scrollY) < 1 && (C1 = null);
	}
	(y1 || C1 !== null) && (T1 = requestAnimationFrame(A1));
}
function j1() {
	T1 ||= (E1 = performance.now(), requestAnimationFrame(A1));
}
function M1() {
	y1 = 0, b1 = !1, x1 = 0, S1 = 0, C1 = null, w1 = 0, D1.length = 0, cancelAnimationFrame(T1), T1 = 0;
}
function N1(e, t) {
	D1.includes(e) || D1.push(e), y1 === t && b1 || (x1 = 0, w1 = 0), y1 = t, b1 = !0, S1 = v1, C1 = null, j1();
}
function P1(e) {
	let t = D1.indexOf(e);
	if (t < 0) return;
	D1.splice(t, 1);
	let n = D1.at(-1);
	n ? y1 = n === "j" ? 1 : -1 : b1 = !1;
}
function F1(e) {
	y1 = 0, b1 = !1, C1 = Math.min(Math.max(0, (C1 ?? window.scrollY) + e), Math.max(0, O1())), j1();
}
function I1() {
	let e = q();
	e && ((ci(e)?.getBoundingClientRect().top ?? 0) < ai() + 6 - 4 ? Vn(e, { align: "start" }) : e > 1 && Vn(e - 1, { align: "start" }));
}
function L1() {
	let e = q();
	e && (e >= Kn() ? Hn() : Vn(e + 1, { align: "start" }));
}
var R1 = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, z1 = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function B1(e) {
	let t = (t) => {
		if (t.isComposing || un() || Mg() || q_()) return;
		if (h1(t)) {
			t.preventDefault(), $_() && i1();
			return;
		}
		if (Ta()) {
			if (t.ctrlKey || t.metaKey || t.altKey || R1(t.target)) return;
			t.key === "w" && !t.repeat && (t.preventDefault(), Br());
			return;
		}
		if (J()) {
			if (t.ctrlKey || t.metaKey || t.altKey || R1(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Br()) : t.key === "F" && !t.repeat && (t.preventDefault(), mn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), Ri();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || R1(t.target) || t.key === " " && z1(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || f_(), i) {
			case "h":
			case "ArrowLeft":
				r(), M1(), I1();
				break;
			case "l":
			case "ArrowRight":
				r(), M1(), L1();
				break;
			case "j":
				r(), N1("j", 1);
				break;
			case "k":
				r(), N1("k", -1);
				break;
			case "d":
				r(), F1(window.innerHeight / 2);
				break;
			case "u":
				r(), F1(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - si() - 24);
				F1(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), M1(), Vn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), M1(), Hn());
				break;
			case "t":
				n && (r(), en(!$t()));
				break;
			case "f":
				n && (r(), M1(), Wn());
				break;
			case "e":
				n && (r(), ln());
				break;
			case "w":
				n && (r(), Br());
				break;
			case "F":
				n && (r(), mn());
				break;
			case "H":
				n && (r(), Wr());
				break;
			case "a":
				n && Xg().length && (r(), $g());
				break;
			case "i":
				n && (r(), Og());
				break;
			case "c":
				n && ka(e.state) && (r(), M1(), Aa());
				break;
			case "m":
				n && Z_() && (r(), u1("mode", Y().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && Z_() && (r(), u1("model", Y().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), Ri());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && g_(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && g_(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && g_(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && g_(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "s":
				n && e.state.sessionStatus && (r(), En(!Tn()));
				break;
			case "Escape": Tn() ? (r(), En(!1)) : hn() && (r(), zi());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && P1(e.key);
	}, r = () => {
		C1 = null, f_();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", M1), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", M1), () => {
		M1(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", M1), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", M1);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var V1 = /*#__PURE__*/ V("<span class=ctl-spin aria-hidden=true>"), H1 = /*#__PURE__*/ V("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), U1 = /*#__PURE__*/ V("<span data-testid=mode-chip><span class=ctl-chip-text>"), W1 = /*#__PURE__*/ V("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), G1 = /*#__PURE__*/ V("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), K1 = /*#__PURE__*/ V("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), q1 = /*#__PURE__*/ V("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function J1(e) {
	return B(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return I(fs, { size: t });
			case "acceptEdits": return I(ms, { size: t });
			case "auto": return I(hs, { size: t });
			case "bypassPermissions": return I(gs, { size: t });
			default: return I(ps, { size: t });
		}
	});
}
var Y1 = () => Q.mode?.from ?? X_().mode.value, X1 = (e) => e.preventDefault(), Z1 = (e, t) => {
	U_()?.kind === e ? W_(null) : u1(e, t);
};
function Q1(e) {
	let t = () => S_[Y1()], n = (t) => e.short ? S_[t].short : S_[t].name, r = () => Q.mode ? `${n(Q.mode.from)} → ${n(Q.mode.to)}` : n(Y1()), i = () => X_().mode.switchable === "no";
	return I(R, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = U1(), n = e.firstChild;
				return K(e, I(J1, { get mode() {
					return Y1();
				} }), n), K(n, r), T((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = Y1(), a = w_.no;
					return r !== n.e && $e(e, n.e = r), i !== n.t && U(e, "data-mode", n.t = i), a !== n.a && U(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = H1(), n = e.firstChild;
			return e.$$click = (e) => Z1("mode", e.currentTarget), e.$$mousedown = X1, e.$$pointerdown = X1, K(e, I(J1, { get mode() {
				return Y1();
			} }), n), K(n, r), K(e, I(R, {
				get when() {
					return Q.mode;
				},
				get fallback() {
					return I(_s, {});
				},
				get children() {
					return V1();
				}
			}), null), T((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!Q.mode, a = Y1(), o = U_()?.kind === "mode", s = Q.mode ? "true" : void 0, c = `Permission mode: ${Q.mode ? `switching from ${S_[Q.mode.from].name} to ${S_[Q.mode.to].name}` : t().name}`;
				return r !== n.e && $e(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && U(e, "data-mode", n.a = a), o !== n.o && U(e, "aria-expanded", n.o = o), s !== n.i && U(e, "aria-busy", n.i = s), c !== n.n && U(e, "aria-label", n.n = c), n;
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
function $1() {
	let e = () => X_(), t = () => !!e().effort.pending && e().effort.pending !== E_(e().effort.value), n = () => Q.model !== void 0 || Q.effort !== void 0 || Q.thinking !== void 0;
	return (() => {
		var r = K1(), i = r.firstChild;
		return r.$$click = (e) => Z1("model", e.currentTarget), r.$$mousedown = X1, r.$$pointerdown = X1, K(i, () => D_(e())), K(r, I(R, {
			get when() {
				return t();
			},
			get children() {
				var e = W1();
				return K(e, I(vs, {})), e;
			}
		}), null), K(r, I(R, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = G1();
				return K(e, I(bs, {})), e;
			}
		}), null), K(r, I(R, {
			get when() {
				return n();
			},
			get fallback() {
				return I(_s, {});
			},
			get children() {
				return V1();
			}
		}), null), T((i) => {
			var a = !!n(), o = U_()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${D_(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && U(r, "aria-expanded", i.t = o), s !== i.a && U(r, "aria-busy", i.a = s), c !== i.o && U(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function e0() {
	let e = () => S_[Y1()];
	return (() => {
		var t = q1(), n = t.firstChild;
		return t.$$click = (e) => Z1("mode", e.currentTarget), t.$$mousedown = X1, t.$$pointerdown = X1, K(n, I(J1, {
			get mode() {
				return Y1();
			},
			size: 14
		})), T((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!Q.mode, a = Y1(), o = X_().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && $e(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && U(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && U(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
H([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var t0 = /*#__PURE__*/ V("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), n0 = /*#__PURE__*/ V("<kbd>"), r0 = /*#__PURE__*/ V("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span>"), i0 = (e) => e ? "⌘." : "Ctrl+.";
function a0(e) {
	let t = (e) => e.preventDefault();
	return I(R, {
		get when() {
			return $_();
		},
		get children() {
			return I(R, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = r0(), r = n.firstChild;
						return n.$$click = () => void i1(), n.$$mousedown = t, K(n, I(ds, {}), r), K(r, () => V_() ? "Stopping…" : "Stop"), K(n, I(R, {
							get when() {
								return !V_();
							},
							get children() {
								var t = n0();
								return K(t, () => i0(e.isMac)), t;
							}
						}), null), T((t) => {
							var r = V_(), i = V_() ? "true" : void 0, a = `Stop Claude's turn (${i0(e.isMac)})`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && U(n, "aria-busy", t.t = i), a !== t.a && U(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = t0(), n = e.firstChild;
					return e.$$click = () => void i1(), e.$$mousedown = t, e.$$pointerdown = t, K(n, I(ds, { size: 14 })), T((t) => {
						var n = V_(), r = V_() ? "true" : void 0, i = V_() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && U(e, "aria-busy", t.t = r), i !== t.a && U(e, "aria-label", t.a = i), t;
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
H([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var o0 = /*#__PURE__*/ V("<div class=ctl-backdrop data-testid=ctl-backdrop>"), s0 = /*#__PURE__*/ V("<div role=menu tabindex=-1>"), c0 = !1, l0 = () => Y().querySelector(".composer textarea");
function u0(e, t) {
	c0 ? (c0 = !1, Og()) : f0(e, t)?.focus();
}
var d0 = (e) => [...e.querySelectorAll("[data-item]")];
function f0(e, t) {
	return t?.isConnected ? t : Y().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function p0(e) {
	let t, n = U_()?.anchor, r = (t) => {
		d1(), (t || c0) && u0(e.kind, n);
	}, i = () => {
		if ($n() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - i.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(i.left - r.left, window.innerWidth - 8 - a - r.left)))}px`;
	};
	if ($n()) {
		let e = l0();
		c0 = !!e && document.activeElement === e, c0 && e.blur();
	} else c0 = !1;
	M(() => {
		i();
		let e = d0(t);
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
		let n = d0(t), i = n.indexOf(document.activeElement), a = (t) => {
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
	return [I(R, {
		get when() {
			return $n();
		},
		get children() {
			var e = o0();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = s0();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? G(r, n) : t = n, K(n, () => e.children), T((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && $e(n, t.e = r), i !== t.t && U(n, "aria-label", t.t = i), a !== t.a && U(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
H(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var m0 = /*#__PURE__*/ V("<span class=ctl-opt-check>"), h0 = /*#__PURE__*/ V("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), g0 = /*#__PURE__*/ V("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), _0 = /*#__PURE__*/ V("<div class=ctl-group-title>Permission mode"), v0 = /*#__PURE__*/ V("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), y0 = /*#__PURE__*/ V("<span class=ctl-confirm-session>"), b0 = /*#__PURE__*/ V("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function x0(e) {
	let t = () => X_(), n = () => T_(t(), e.mode, !!Q.mode), r = () => S_[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = h0(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, U(t, "aria-describedby", a), K(o, I(J1, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), U(s, "id", a), K(c, () => r().name), K(l, () => r().desc), K(s, I(R, {
			get when() {
				return n().reason ?? (e.unseen ? w_.unseen : void 0);
			},
			children: (e) => (() => {
				var t = g0();
				return K(t, e), t;
			})()
		}), null), K(t, I(R, {
			get when() {
				return i();
			},
			get children() {
				var e = m0();
				return K(e, I(ys, {})), e;
			}
		}), null), T((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && $e(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && U(t, "data-testid", a.o = l), u !== a.i && U(t, "aria-checked", a.i = u), d !== a.n && U(t, "aria-disabled", a.n = d), a;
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
function S0() {
	let e = () => X_(), t = () => C_.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => C_.filter((e) => !t().includes(e)), r = U_()?.anchor, i = (t) => {
		t === e().mode.value ? (d1(), u0("mode", r)) : b_(t) ? (d1(), K_(t)) : (d1(), u0("mode", r), o1(t));
	};
	return [
		_0(),
		I(L, {
			get each() {
				return t();
			},
			children: (e) => I(x0, {
				mode: e,
				pick: i
			})
		}),
		I(R, {
			get when() {
				return n().length;
			},
			get children() {
				return [v0(), I(L, {
					get each() {
						return n();
					},
					children: (e) => I(x0, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var C0 = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function w0(e) {
	let t = G_(), n = S_[t], r, i, a = (e) => {
		K_(null), u0("mode"), e && o1(t, !0);
	};
	M(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return N(() => {
		G_() === t && K_(null);
	}), I(gt, {
		get mount() {
			return Y();
		},
		get children() {
			var s = b0(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), K(l, I(J1, {
				mode: t,
				size: 16
			}), u), K(l, () => n.name.toLowerCase(), d), K(f, I(R, {
				get when() {
					return e.title;
				},
				get children() {
					var t = y0();
					return K(t, () => e.title), t;
				}
			}), null), K(f, () => C0[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? G(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? G(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), K(m, () => n.short, null), T(() => $e(l, n.cls)), s;
		}
	});
}
H([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var T0 = /*#__PURE__*/ V("<span class=ctl-opt-desc>"), E0 = /*#__PURE__*/ V("<span class=ctl-opt-reason>"), D0 = /*#__PURE__*/ V("<span class=ctl-spin aria-hidden=true>"), O0 = /*#__PURE__*/ V("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), k0 = /*#__PURE__*/ V("<span class=ctl-opt-check>"), A0 = /*#__PURE__*/ V("<div class=ctl-group-title id=ctl-g-model>Model"), j0 = /*#__PURE__*/ V("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), M0 = /*#__PURE__*/ V("<span class=ctl-group-note> · now "), N0 = /*#__PURE__*/ V("<div class=ctl-group-title id=ctl-g-effort>Effort"), P0 = /*#__PURE__*/ V("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), F0 = /*#__PURE__*/ V("<div class=ctl-foot data-testid=model-default-note>"), I0 = /*#__PURE__*/ V("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), L0 = /*#__PURE__*/ V("<div class=ctl-group-title>Thinking"), R0 = /*#__PURE__*/ V("<span class=ctl-opt-reason data-testid=thinking-locked>"), z0 = /*#__PURE__*/ V("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), B0 = /*#__PURE__*/ V("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function V0(e) {
	return (() => {
		var t = O0(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, K(r, () => e.label), K(n, I(R, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = T0();
				return K(t, () => e.sub), t;
			}
		}), null), K(n, I(R, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = E0();
				return K(t, () => e.reason), t;
			}
		}), null), K(t, I(R, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return I(R, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = k0();
						return K(e, I(ys, {})), e;
					}
				});
			},
			get children() {
				return D0();
			}
		}), null), T((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && U(t, "data-testid", n.a = a), o !== n.o && U(t, "aria-checked", n.o = o), s !== n.i && U(t, "aria-disabled", n.i = s), c !== n.n && U(t, "aria-busy", n.n = c), n;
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
function H0() {
	let e = () => X_(), t = () => e().effort.pending && e().effort.pending !== E_(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		A0(),
		(() => {
			var t = j0();
			return K(t, I(L, {
				get each() {
					return e().model.options;
				},
				children: (t) => I(V0, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return B(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || Q.model !== void 0;
					},
					get reason() {
						return B(() => !!e().model.locked)() ? w_.locked : void 0;
					},
					get busy() {
						return Q.model === t;
					},
					onPick: () => {
						t !== e().model.value && s1(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = N0();
			return r.firstChild, K(r, I(R, {
				get when() {
					return n();
				},
				get children() {
					var t = M0();
					return t.firstChild, K(t, () => String(e().effort.value), null), t;
				}
			}), null), K(r, I(R, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = I0(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, K(n, () => E_(e().effort.value) || "—", r), K(n, t, i), K(n, I(vs, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = P0();
			return K(n, I(L, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => I(V0, {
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
						(n !== e().effort.value || t()) && c1(n);
					}
				})
			})), n;
		})(),
		I(R, {
			get when() {
				return e().thinking;
			},
			children: (e) => [L0(), (() => {
				var t = z0(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && Q.thinking === void 0 && l1(!e().value);
				}, K(r, () => e().value ? "on" : "off", null), K(n, I(R, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = R0();
						return K(e, () => w_.locked), e;
					}
				}), null), K(t, I(R, {
					get when() {
						return Q.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = B0();
							return T(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return D0();
					}
				}), null), T((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || Q.thinking !== void 0 ? "true" : void 0, o = Q.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && U(t, "aria-checked", n.t = i), a !== n.a && U(t, "aria-disabled", n.a = a), o !== n.o && U(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = F0();
			return K(e, O_), e;
		})()
	];
}
H(["click"]);
function U0(e, t, n = 50) {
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
function W0(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function G0(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function K0(e, t = Date.now) {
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
function q0(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function J0(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function Y0(e, t, n = !1) {
	let { name: r, dir: i } = J0(e, n), a = t.replace(/^"/, ""), o = q0(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = q0(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function X0(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function Z0(e, t, n, r, i = !0) {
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
var Q0 = (e, t, n) => Z0(e, 0, t, `/${n}`);
function $0(e, t, n, r, i) {
	return i ? Z0(e, t, n, X0(r, !0, !0), !1) : Z0(e, t, n, X0(r));
}
var ev = 3e4;
function tv(e) {
	let t = e.now ?? Date.now, [n, r] = C(null), [i, a] = C(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < ev;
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
var nv = /\s/;
function rv(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !nv.test(e[r]);) r++;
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
		if (r > 0 && !nv.test(e[r - 1])) continue;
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
	for (; r > 0 && !nv.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !nv.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
var iv = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from, av, ov = K0(() => av), sv = tv({ transport: () => av }), [cv, lv] = C(null), [uv, dv] = C(null), [fv, pv] = C(0);
function mv(e) {
	av = e;
}
var hv = () => Z_(), { rows: gv, open: _v, fileResult: vv } = x(() => {
	let e = D(() => cv()?.kind === "file" ? sv.result() : null), t = D(() => {
		let t = cv();
		return !t || !hv() ? [] : t.kind === "command" ? U0(ov.list(), t.query).map((e) => ({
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
			let n = cv();
			return !n || !hv() || iv(n, uv()) ? !1 : n.kind === "command" ? t().length > 0 : !!e() && !sv.unavailable();
		}),
		fileResult: e
	};
}), yv = _v, bv = () => cv()?.kind ?? null, xv = () => !!vv()?.truncated, Sv = () => cv()?.kind === "file" ? cv().query : "";
function Cv(e, t) {
	let n = t === null || !hv() ? null : rv(e, t), r = cv();
	n ? (k(() => {
		iv(n, uv()) || dv(null), r && r.kind === n.kind && r.query === n.query || pv(0), lv(n);
	}), n.kind === "command" ? ov.ensure(!r || r.kind !== "command") : iv(r, n) || sv.clear(), n.kind !== "command" && (iv(n, uv()) || r && r.kind === "file" && r.query === n.query && r.from === n.from || sv.query(n.query))) : (k(() => {
		lv(null), dv(null);
	}), sv.cancel());
}
function wv(e) {
	if (!hv()) return null;
	let t = G0(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (ov.ensure(), ov.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	ov.ensure();
	let n = ov.find(t);
	return n ? {
		name: t,
		entry: n
	} : ov.loaded() ? { name: t } : null;
}
function Tv(e) {
	let t = gv().length;
	t && pv((n) => (n + e + t) % t);
}
function Ev() {
	dv(cv()), sv.cancel();
}
function Dv(e, t = fv()) {
	let n = cv(), r = gv()[t];
	if (n && r) return r.kind === "command" ? Q0(e, n.to, r.c.name) : $0(e, n.from, n.to, r.item.path, r.item.dir);
}
function Ov() {
	if (!_v()) return "";
	let e = gv().length;
	return bv() === "command" ? `${e} command${e === 1 ? "" : "s"}` : e ? `${e} file${e === 1 ? "" : "s"}` : "No files match";
}
function kv() {
	k(() => {
		lv(null), dv(null), pv(0);
	}), sv.reset(), ov.reset(), av = void 0;
}
p1(kv);
// src/web/conversation/complete/CompleteList.tsx
var Av = /*#__PURE__*/ V("<b class=cl-mark>"), jv = /*#__PURE__*/ V("<span class=cl-name data-testid=cl-name>"), Mv = /*#__PURE__*/ V("<span class=cl-dir data-testid=cl-dir><bdi>"), Nv = /*#__PURE__*/ V("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), Pv = /*#__PURE__*/ V("<div class=cl-empty data-testid=complete-empty>No files match"), Fv = /*#__PURE__*/ V("<div class=cl-foot data-testid=complete-truncated>Not every file is indexed in this workspace"), Iv = /*#__PURE__*/ V("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), Lv = /*#__PURE__*/ V("<div role=option class=cl-row data-testid=complete-row>"), Rv = /*#__PURE__*/ V("<span class=cl-name data-testid=cl-name>/"), zv = /*#__PURE__*/ V("<span class=cl-desc data-testid=cl-desc>"), Bv = /*#__PURE__*/ V("<span class=cl-tag data-testid=cl-source>"), Vv = /*#__PURE__*/ V("<div class=sr-only aria-live=polite data-testid=complete-live>"), Hv = "cl-list", Uv = (e) => `cl-opt-${e}`, Wv = {
	desktop: 32,
	phone: 44
}, Gv = {
	desktop: 8,
	phone: 4.5
}, Kv = 640;
function qv(e) {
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
	return I(L, {
		get each() {
			return t();
		},
		children: (e) => e.m ? (() => {
			var t = Av();
			return K(t, () => e.t), t;
		})() : B(() => e.t)
	});
}
function Jv(e) {
	let t = () => Y0(e.item.path, Sv(), e.item.dir);
	return [
		(() => {
			var e = jv();
			return K(e, I(qv, {
				get text() {
					return t().name;
				},
				get at() {
					return t().nameMarks;
				}
			})), e;
		})(),
		I(R, {
			get when() {
				return t().dir;
			},
			get children() {
				var e = Mv();
				return K(e.firstChild, I(qv, {
					get text() {
						return t().dir;
					},
					get at() {
						return t().dirMarks;
					}
				})), e;
			}
		}),
		I(R, {
			get when() {
				return e.item.edited;
			},
			get children() {
				return Nv();
			}
		})
	];
}
function Yv(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, Kv))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - ai() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(Wv[s], Math.min(Wv[s] * Gv[s] + 8, o))}px`;
	};
	M(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), N(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), E(() => {
		let e = fv();
		yv() && queueMicrotask(() => t?.querySelector(`#${Uv(e)}`)?.scrollIntoView({ block: "nearest" }));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = Iv();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? G(r, n) : t = n, K(n, I(L, {
			get each() {
				return gv();
			},
			children: (t, n) => (() => {
				var r = Lv();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => pv(n())), r.$$mousedown = i, r.$$pointerdown = i, K(r, I(R, {
					get when() {
						return B(() => t.kind === "command")() && t.c;
					},
					get fallback() {
						return I(Jv, { get item() {
							return t.item;
						} });
					},
					children: (e) => [
						(() => {
							var t = Rv();
							return t.firstChild, K(t, () => e().name, null), t;
						})(),
						(() => {
							var t = zv();
							return K(t, () => e().description), t;
						})(),
						I(R, {
							get when() {
								return W0(e());
							},
							get children() {
								var t = Bv();
								return K(t, () => W0(e())), t;
							}
						})
					]
				})), T((e) => {
					var i = Uv(n()), a = fv() === n(), o = !!(t.kind === "file" && t.item.dir), s = fv() === n() ? "true" : "false", c = t.kind === "command" ? t.c.name : t.item.path, l = t.kind === "command" ? `/${t.c.name}, ${t.c.description}${W0(t.c) ? `, ${W0(t.c)}` : ""}` : `${t.item.path}${t.item.dir ? "/" : ""}${t.item.dir ? ", folder" : ""}${t.item.edited ? ", edited" : ""}`;
					return i !== e.e && U(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && U(r, "aria-selected", e.o = s), c !== e.i && U(r, "data-value", e.i = c), l !== e.n && U(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), K(n, I(R, {
			get when() {
				return B(() => bv() === "file")() && !gv().length;
			},
			get children() {
				return Pv();
			}
		}), null), K(n, I(R, {
			get when() {
				return B(() => bv() === "file")() && xv();
			},
			get children() {
				return Fv();
			}
		}), null), T((e) => {
			var t = bv() === "file", r = bv() === "command" ? "Commands" : "Files";
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && U(n, "aria-label", e.t = r), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
function Xv() {
	return (() => {
		var e = Vv();
		return K(e, Ov), e;
	})();
}
H([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachmentTray.tsx
var Zv = /*#__PURE__*/ V("<span class=atc-pct>%"), Qv = /*#__PURE__*/ V("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), $v = /*#__PURE__*/ V("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), ey = /*#__PURE__*/ V("<img class=atc-img alt>"), ty = /*#__PURE__*/ V("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), ny = /*#__PURE__*/ V("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), ry = /*#__PURE__*/ V("<span class=atc-bar><span>"), iy = /*#__PURE__*/ V("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), ay = /*#__PURE__*/ V("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), oy = /*#__PURE__*/ V("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), sy = (e) => e.preventDefault();
function cy(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = Qv(), r = n.firstChild.firstChild.nextSibling;
		return K(n, I(R, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = Zv();
				return K(t, () => Bh(e.c), t.firstChild), t;
			}
		}), null), T((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - Bh(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && U(r, "stroke-dasharray", i.t = o), s !== i.a && U(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function ly(e) {
	let t = St(), [n, r] = C(0), i, a = D(() => Math.max(0, Math.min(n(), Vm().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = Vm()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		Mh(n.key), r && queueMicrotask(() => {
			Vm().length ? s(t < Vm().length ? t : Vm().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : Vm().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => Vm().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		Hf({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = $v();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? G(t, e) : i = e, K(e, I(L, {
			get each() {
				return Vm();
			},
			children: (e, t) => {
				let n = () => rf(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = ny(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = sy, K(s, I(R, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = iy(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return K(t, I(ws, { get kind() {
									return e.kind;
								} }), r), K(a, () => n().head), K(s, () => n().tail), K(c, () => nf(e), l), K(c, () => tf(e.size), null), K(t, I(R, {
									get when() {
										return o();
									},
									get children() {
										var t = ry(), n = t.firstChild;
										return T((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? Bh(e) : 30}%`;
											return i !== r.e && t.classList.toggle("spin", r.e = i), a !== r.t && nt(n, "width", r.t = a), r;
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
								var t = ey();
								return U(t, "draggable", !1), T(() => U(t, "src", e.thumb)), t;
							})(), I(R, {
								get when() {
									return o();
								},
								get children() {
									return I(cy, { c: e });
								}
							})];
						}
					})), K(a, I(R, {
						get when() {
							return B(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = ty();
							return t.$$click = () => Ah(e.key), t.$$mousedown = sy, K(t, I(Ss, { get size() {
								return e.thumb ? 18 : 14;
							} })), T((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && U(t, "tabindex", n.e = r), a !== n.t && U(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = sy, K(l, I(Cs, {})), T((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${af(e)}, ${zh(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
						return t.e = et(a, n, t.e), r !== t.t && U(a, "data-state", t.t = r), o !== t.a && U(a, "data-name", t.a = o), c !== t.o && U(s, "tabindex", t.o = c), u !== t.i && U(s, "aria-label", t.i = u), d !== t.n && U(s, "title", t.n = d), f !== t.s && U(l, "tabindex", t.s = f), p !== t.h && U(l, "aria-label", t.h = p), t;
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
function uy() {
	let e = () => Vm().filter((e) => e.state === "failed");
	return [I(L, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = ay();
			return K(t, () => e.name, t.firstChild), K(t, () => e.reason, null), t;
		})()
	}), I(L, {
		get each() {
			return Hm();
		},
		children: (e) => (() => {
			var t = oy();
			return K(t, e), t;
		})()
	})];
}
H([
	"keydown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachButton.tsx
var dy = /*#__PURE__*/ V("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), fy = (e) => e.preventDefault(), py = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function my(e) {
	let t;
	return (() => {
		var n = dy(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = fy, K(r, I(xs, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && Eh(t);
		});
		var a = t;
		return typeof a == "function" ? G(a, i) : t = i, T(() => U(i, "accept", e.phone ? py : void 0)), n;
	})();
}
H(["mousedown", "click"]);
// src/web/conversation/attachments/intake.ts
var hy = (e) => !!e && [...e.types].includes("Files");
function gy(e) {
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
function _y(e) {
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
var vy = /*#__PURE__*/ V("<div class=composer-queue data-testid=composer-queued>"), yy = /*#__PURE__*/ V("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), by = /*#__PURE__*/ V("<div class=composer-queue data-testid=composer-unsent>"), xy = /*#__PURE__*/ V("<span class=queue-more data-testid=queued-more>+"), Sy = /*#__PURE__*/ V("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), Cy = /*#__PURE__*/ V("<span class=queue-att role=img data-testid=queued-attachments>"), wy = /*#__PURE__*/ V("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), Ty = /*#__PURE__*/ V("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), Ey = /*#__PURE__*/ V("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), Dy = /*#__PURE__*/ V("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), Oy = /*#__PURE__*/ V("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), ky = /*#__PURE__*/ V("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), Ay = /*#__PURE__*/ V("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), jy = /*#__PURE__*/ V("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), My = /*#__PURE__*/ V("<div class=sr-only aria-live=polite data-testid=attach-live>"), Ny = /*#__PURE__*/ V("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), Py = /*#__PURE__*/ V("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), Fy = /*#__PURE__*/ V("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), Iy = /*#__PURE__*/ V("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), Ly = /*#__PURE__*/ V("<div class=composer data-testid=composer><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), Ry = /*#__PURE__*/ V("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), zy = /Mac|iPhone|iPad/.test(navigator.platform);
function By(e) {
	let t = St(), n = Xn();
	return pg(e.session, t), J_(e.session, t, n() === "phone" ? "phone" : "desktop"), mv(t), Ih(e.session.id, t), N(kn({
		open: (e) => u1("model", e),
		available: Z_,
		isOpen: () => U_()?.kind === "model",
		close: d1
	})), E(() => ih(e.session.state.index?.protocol)), I(R, {
		get when() {
			return ug() || Z_() || $_();
		},
		get children() {
			return I(Ky, {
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
var Vy = 400, Hy = 2;
function Uy(e) {
	let [t, n] = C(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	E(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, Vy));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), N(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return E(() => e.onWaiting(i().length)), [I(R, {
		get when() {
			return i().length;
		},
		get children() {
			var e = vy();
			return K(e, I(L, {
				get each() {
					return i().slice(0, Hy);
				},
				children: (e, t) => (() => {
					var n = Sy(), r = n.firstChild;
					return r.firstChild, K(r, I(R, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = Cy();
							return K(t, I(xs, { size: 11 }), null), K(t, e, null), T(() => U(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), K(r, () => e.preview, null), K(n, I(R, {
						get when() {
							return B(() => t() === 1)() && i().length > Hy;
						},
						get children() {
							var e = xy();
							return e.firstChild, K(e, () => i().length - Hy, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), I(R, {
		get when() {
			return $h().length;
		},
		get children() {
			var e = by();
			return K(e, I(L, {
				get each() {
					return $h().slice(-2);
				},
				children: (e) => (() => {
					var t = wy(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return K(n, () => e.reason, null), K(n, (() => {
						var t = B(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), K(n, (() => {
						var t = B(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => tg(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), K(e, I(R, {
				get when() {
					return $h().length > Hy;
				},
				get children() {
					var e = yy(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, K(t, () => $h().length - Hy, n), e;
				}
			}), null), e;
		}
	})];
}
function Wy() {
	return [
		I(R, {
			get when() {
				return qh();
			},
			children: (e) => (() => {
				var t = Dy(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return K(i, () => e().mine), K(a, () => e().theirs), o.$$click = () => void yg(), W(s, "click", bg, !0), t;
			})()
		}),
		I(R, {
			get when() {
				return B(() => !!Gh())() && !qh();
			},
			get children() {
				return Ty();
			}
		}),
		I(R, {
			get when() {
				return Yh();
			},
			get children() {
				var e = Ey();
				return K(e, Yh), e;
			}
		}),
		I(R, {
			get when() {
				return F_();
			},
			children: (e) => (() => {
				var t = Oy(), n = t.firstChild, r = n.nextSibling;
				return K(n, () => e().text), W(r, "click", B_, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function Gy(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function Ky(e) {
	let [t, n] = C(0), r, i, a = () => ug(), o = () => {
		if (!i) return;
		let t;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, n = r?.querySelector(".composer-tray")?.offsetHeight ?? 0, a = r ? r.offsetHeight - i.offsetHeight : 0;
			t = Math.max(36, Math.min(e * .4 - n, e * 2 / 3 - a));
		} else t = window.innerHeight / 3;
		i.style.height = "auto", i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	E(() => {
		e.phone && N(Gy(() => queueMicrotask(o)));
	}), E(() => {
		Vh(), Uh(), ch(), queueMicrotask(o);
	}), E(() => {
		$_() || H_(!1);
	}), E(() => {
		Z_() || (W_(null), K_(null));
	});
	let s = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), _n() && Hn();
	});
	M(() => s.observe(r)), N(() => {
		s.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let c = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		Cv(i.value, e);
	}, l = (e) => {
		if (!i) return;
		let t = Dv(i.value, e);
		t && (kg(t.text, t.caret), o(), c());
	}, u = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), d = (e) => {
		if (!e.isComposing) {
			if (h1(e)) e.preventDefault(), e.stopPropagation(), i1();
			else {
				if (yv() && !e.altKey && !e.metaKey && !e.ctrlKey) {
					if (e.key === "ArrowDown" || e.key === "ArrowUp") {
						e.preventDefault(), Tv(e.key === "ArrowDown" ? 1 : -1);
						return;
					}
					if (e.key === "Enter" && !e.shiftKey || e.key === "Tab" && !e.shiftKey) {
						e.preventDefault(), l();
						return;
					}
					if (e.key === "Escape") {
						e.preventDefault(), e.stopPropagation(), Ev();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), vg(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), Dg("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), dg() && Dg("steer"));
			}
		}
	}, f = async (t) => {
		await Dg(t), !e.phone || Yh() || Vh() || ch() || Tg() || (i?.blur(), Hn());
	};
	E(() => {
		let e = Tg();
		e && (uh() || !wg() || !a() ? Eg(null) : lh() || (Eg(null), queueMicrotask(() => void f(e))));
	});
	let p = () => a() ? Cg() : null, m = (t) => {
		if (e.phone || !oh()) return;
		let n = gy(t.clipboardData);
		n && (t.preventDefault(), Eh(n, { pasted: !0 }));
	}, h = zy ? "⌘" : "Ctrl", g = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", _ = () => a() ? wv(Vh()) : null, v = () => !!_()?.entry;
	return (() => {
		var s = Ly(), y = s.firstChild, b = y.firstChild, x = b.nextSibling, S = r;
		return typeof S == "function" ? G(S, s) : r = s, K(s, I(Wy, {}), y), K(s, I(R, {
			get when() {
				return B(() => !(!_() || _().entry))() && !yv();
			},
			get children() {
				var e = ky(), t = e.firstChild;
				return t.firstChild, K(t, () => _().name, null), e;
			}
		}), y), K(s, I(R, {
			get when() {
				return B(() => !!(e.phone && Uh() && v()))() && !yv();
			},
			get children() {
				var e = Ay();
				return K(e, () => _().entry.description), e;
			}
		}), y), K(s, I(Uy, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), y), K(s, I(R, {
			get when() {
				return a();
			},
			get children() {
				return [
					I(uy, {}),
					I(R, {
						get when() {
							return p();
						},
						get children() {
							var e = jy();
							return K(e, p), e;
						}
					}),
					I(R, {
						get when() {
							return ch();
						},
						get children() {
							return I(ly, { onEmpty: () => i?.focus() });
						}
					}),
					I(qy, {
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
					I(R, {
						get when() {
							return yv();
						},
						get children() {
							return I(Yv, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: l
							});
						}
					}),
					I(Xv, {}),
					(() => {
						var e = My();
						return K(e, Wm), e;
					})()
				];
			}
		}), y), K(b, I(R, {
			get when() {
				return B(() => !(e.phone || !a()))() && oh();
			},
			get children() {
				return I(my, { phone: !1 });
			}
		}), null), K(b, I(R, {
			get when() {
				return Z_();
			},
			get children() {
				return [I(Q1, { get short() {
					return e.phone;
				} }), I($1, {})];
			}
		}), null), K(x, I(R, {
			get when() {
				return B(() => !!a())() && Uh();
			},
			get children() {
				return I(R, {
					get when() {
						return v();
					},
					get fallback() {
						return [
							h,
							"+Enter send",
							B(() => dg() ? " · Alt+Enter steer" : ""),
							" · Esc leave"
						];
					},
					get children() {
						var e = Ny(), t = e.firstChild;
						return t.firstChild, t.nextSibling, K(t, () => _().name, null), K(e, () => _().entry.description, null), e;
					}
				});
			}
		})), K(y, I(R, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return I(a0, {
					isMac: zy,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), K(y, I(R, {
			get when() {
				return a();
			},
			get children() {
				return [
					I(R, {
						get when() {
							return dg();
						},
						get children() {
							var e = Py();
							return e.$$click = () => void f("steer"), e.$$mousedown = (e) => e.preventDefault(), T((t) => {
								var n = Zh() || !wg() || !!p(), r = p() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && U(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var n = Fy();
						return n.$$click = () => void f("submit"), n.$$mousedown = (e) => e.preventDefault(), K(n, (() => {
							var n = B(() => !!Tg());
							return () => n() ? e.phone ? "Waiting…" : "Sending when uploaded…" : B(() => !!v())() ? "Run" : t() ? "Queue" : "Send";
						})()), T((e) => {
							var r = p() ?? (Tg() ? "Sends once the attachments are uploaded" : v() ? `Run /${_().name} (${h}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${h}+Enter)` : `Send (${h}+Enter)`), i = Tg() ? "Sending when uploaded" : v() ? `Run /${_().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = Tg() ? "" : void 0, s = p() ? "composer-blocked" : void 0, c = Zh() || !wg() || !!p();
							return r !== e.e && U(n, "title", e.e = r), i !== e.t && U(n, "aria-label", e.t = i), a !== e.a && U(n, "data-waiting", e.a = a), o !== e.o && U(n, "data-armed", e.o = o), s !== e.i && U(n, "aria-describedby", e.i = s), c !== e.n && (n.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), n;
					})(),
					I(R, {
						get when() {
							return Tg();
						},
						get children() {
							var e = Iy();
							return e.$$click = () => Eg(null), e.$$mousedown = (e) => e.preventDefault(), K(e, I(Cs, { size: 12 })), e;
						}
					})
				];
			}
		}), null), K(s, I(R, {
			get when() {
				return B(() => !!Z_())() && U_();
			},
			keyed: !0,
			children: (e) => I(p0, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: r,
				get children() {
					return I(R, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return I(H0, {});
						},
						get children() {
							return I(S0, {});
						}
					});
				}
			})
		}), null), K(s, I(R, {
			get when() {
				return B(() => !!Z_())() && G_();
			},
			keyed: !0,
			children: (e) => I(w0, { get title() {
				return g();
			} })
		}), null), T((t) => {
			var n = !!Uh(), r = !!Zh(), i = !!e.phone, o = !a(), c = !!(q_() || yv()), l = !!(a() && ch() > 0), u = !!(Z_() || !e.phone && a() && oh());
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
function qy(e) {
	let t;
	return M(() => {
		e.setRef(t), cg(t), N(Ag()), N(() => {
			cg(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = Ry(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		K(r, I(R, {
			get when() {
				return B(() => !!e.phone)() && oh();
			},
			get children() {
				return I(my, { phone: !0 });
			}
		})), W(i, "click", e.sync, !0), i.$$keyup = (t) => {
			e.nav.has(t.key) || e.sync();
		}, W(i, "paste", e.onPaste), W(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			Wh(!1), e.sync(), vg();
		}), i.addEventListener("focus", () => {
			Wh(!0), _g(), e.sync();
		}), i.$$input = (t) => {
			Hh(t.currentTarget.value), e.grow(), e.sync();
		};
		var o = t;
		return typeof o == "function" ? G(o, i) : t = i, U(i, "spellcheck", !1), K(a, I(R, {
			get when() {
				return e.phone;
			},
			get children() {
				return [I(R, {
					get when() {
						return B(() => !!Z_())() && !Uh();
					},
					get children() {
						return I(e0, {});
					}
				}), I(a0, {
					isMac: zy,
					phone: !0
				})];
			}
		})), T((t) => {
			var n = e.phone ? "Write the next prompt" : "Write the next prompt (i)", r = Z_() ? "combobox" : void 0, a = Z_() ? "true" : void 0, o = Z_() ? "list" : void 0, s = Z_() ? yv() ? "true" : "false" : void 0, c = Z_() ? Hv : void 0, l = yv() ? Uv(fv()) : void 0;
			return n !== t.e && U(i, "placeholder", t.e = n), r !== t.t && U(i, "role", t.t = r), a !== t.a && U(i, "aria-multiline", t.a = a), o !== t.o && U(i, "aria-autocomplete", t.o = o), s !== t.i && U(i, "aria-expanded", t.i = s), c !== t.n && U(i, "aria-controls", t.n = c), l !== t.s && U(i, "aria-activedescendant", t.s = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), T(() => i.value = Vh()), n;
	})();
}
H([
	"mousedown",
	"click",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var Jy = /*#__PURE__*/ V("<div class=files-edge data-testid=files-edge>"), Yy = /*#__PURE__*/ V("<button type=button class=fp-review data-testid=files-review title=\"Review every change of the session\">Review changes"), Xy = /*#__PURE__*/ V("<ul>"), Zy = /*#__PURE__*/ V("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), Qy = /*#__PURE__*/ V("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), $y = /*#__PURE__*/ V("<span class=fp-nomd>not Markdown"), e2 = /*#__PURE__*/ V("<button type=button class=fp-diff data-testid=files-diff>Diff"), t2 = /*#__PURE__*/ V("<li class=fp-row><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function n2(e, t) {
	let n = St(), r = e.useTurn(t), [i] = O(() => {
		let e = r();
		return e.state === "data" && or() ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => pr.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = mr((await Tr(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function r2(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = D(() => fr(t(), q(), sr())), i = n2(e.session, q), a = () => t()?.files.length ?? 0;
	E(() => {
		Y().classList.toggle("files-visible", or());
	});
	let o = () => ka(e.session.state), s = () => sr() ? "s" : `t:${q()}`, c = (e) => {
		$n() && pn(!1), Aa({
			scope: e ? s() : "s",
			...e ? { path: e } : {}
		});
	}, l = (e) => {
		if (o() && !e.isMarkdown) return c(e.path);
		ur(s()), hr(e.path);
	};
	return I(R, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = Jy();
				return W(e, "mouseleave", ar), W(e, "mouseenter", ir), e;
			})(), (() => {
				var e = Zy(), t = e.firstChild.firstChild, a = t.nextSibling, s = a.nextSibling;
				return W(e, "mouseleave", ar), W(e, "mouseenter", ir), K(t, (() => {
					var e = B(() => !!sr());
					return () => e() ? "All edited files" : `Edited in turn ${q()}`;
				})()), a.$$click = () => cr(!sr()), W(s, "click", mn, !0), K(e, I(R, {
					get when() {
						return o();
					},
					get children() {
						var e = Yy();
						return e.$$click = () => c(), e;
					}
				}), null), K(e, I(R, {
					get when() {
						return r().length;
					},
					get fallback() {
						return Qy();
					},
					get children() {
						var e = Xy();
						return K(e, I(L, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = t2(), r = t.firstChild, a = r.firstChild, s = a.nextSibling;
								return r.$$click = () => l(e), K(a, () => dr(n(), e.path)), K(s, I(R, {
									get when() {
										return !sr();
									},
									get fallback() {
										return [
											B(() => e.edits),
											"x, turn",
											B(() => e.turns.length > 1 ? "s" : ""),
											" ",
											B(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), K(s, I(R, {
									get when() {
										return B(() => !e.isMarkdown)() && !o();
									},
									get children() {
										return $y();
									}
								}), null), K(t, I(R, {
									get when() {
										return o();
									},
									get children() {
										var t = e2();
										return t.$$click = () => c(e.path), T((r) => {
											var i = `Diff of ${dr(n(), e.path)}`, a = sr() ? "Its change over the session" : `Its change in turn ${q()}`;
											return i !== r.e && U(t, "aria-label", r.e = i), a !== r.t && U(t, "title", r.t = a), r;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), T((t) => {
									var n = J() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && U(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), T((t) => {
					var n = !!or(), r = !!fn(), i = !or(), o = !!sr(), c = !!fn();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && U(e, "aria-hidden", t.a = i), o !== t.o && a.classList.toggle("active", t.o = o), c !== t.i && s.classList.toggle("active", t.i = c), t;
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
H(["click"]);
// src/web/conversation/FileView.tsx
var i2 = /*#__PURE__*/ V("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), a2 = /*#__PURE__*/ V("<div class=\"rv-seg fv-switch\"role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=true data-testid=fv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=false data-testid=fv-diff>Diff"), o2 = /*#__PURE__*/ V("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function s2(e) {
	let t = St(), n, r, [i, a] = C(null), [o, s] = C(null), c = 0, l = 0;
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
		let e = J();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), M(() => {
		N(e.session.onFile((e) => {
			let t = J();
			t && e.path === t && u(t);
		})), N(_r());
	});
	let d = e.session.state.status;
	E(() => {
		let t = e.session.state.status, n = J();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), E(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Lc(e, { demote: !1 }).then(async (e) => {
			t === c && (await Kc(r, e), t === c && (Hs(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), M(() => {
		let e = (e) => {
			if (!J() || un() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), gr();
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
		var t = i2(), i = t.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
		t.addEventListener("wheel", (e) => e.stopPropagation());
		var u = n;
		typeof u == "function" ? G(u, t) : n = t, W(a, "click", gr, !0), K(s, (() => {
			var e = B(() => !!J());
			return () => e() ? dr(f(), J()) : "";
		})()), K(i, I(R, {
			get when() {
				return B(() => !!ka(e.session.state))() && J();
			},
			children: (e) => (() => {
				var t = a2(), n = t.firstChild.nextSibling;
				return n.$$click = () => Aa({
					scope: lr(),
					path: e(),
					fromFile: !0
				}), t;
			})()
		}), null), K(t, I(R, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = o2(), n = t.firstChild;
				return K(t, e, n), K(n, J), t;
			})()
		}), c);
		var d = r;
		return typeof d == "function" ? G(d, l) : r = l, T((e) => {
			var n = !!J(), r = !J(), i = J() ?? "";
			return n !== e.e && t.classList.toggle("open", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && U(s, "title", e.a = i), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), t;
	})();
}
H(["click"]);
// src/web/conversation/review/goto.ts
async function c2(e, t, n) {
	Ma(), await li(() => !Ta(), 2e3), e.ensureLoaded(t), Vn(t, { align: "start" });
	let r = await li(() => {
		let n = e.state.turns[t];
		return n?.state === "data" ? n : null;
	}, 4e3);
	if (!r) return;
	for (let e of r.turn.items) e.kind === "tools" && e.calls.some((e) => e.id === n) && (sn(`g:${e.calls[0].id}`, !0), sn(`c:${n}`, !0));
	let i = await li(() => document.querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3);
	i && (await di(i), Gn(), window.scrollBy({
		top: i.getBoundingClientRect().top - si() - 8,
		behavior: "instant"
	}), i.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/review/FileList.tsx
var l2 = /*#__PURE__*/ V("<div class=\"rv-note rv-dim\"data-testid=rv-list-cut>Showing <!> of <!> files: not all are listed."), u2 = /*#__PURE__*/ V("<nav class=rv-list aria-label=\"Changed files\"data-testid=rv-list><ul>"), d2 = /*#__PURE__*/ V("<span class=add>+"), f2 = /*#__PURE__*/ V("<span class=del>−"), p2 = /*#__PURE__*/ V("<li><button type=button class=rv-li data-testid=rv-li><span class=rv-li-path><span class=rv-li-dir></span><span class=rv-li-name></span></span><span class=rv-li-counts></span><span class=rv-tick aria-hidden=true>"), m2 = /*#__PURE__*/ V("<span class=rv-dim> edit<!> · turn<!> ");
function h2(e) {
	return (() => {
		var t = u2(), n = t.firstChild;
		return K(t, I(R, {
			get when() {
				return e.truncated;
			},
			get children() {
				var t = l2(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
				return r.nextSibling, K(t, () => e.files.length.toLocaleString("en-US"), n), K(t, () => (e.total ?? 0).toLocaleString("en-US"), r), t;
			}
		}), n), K(n, I(L, {
			get each() {
				return e.files;
			},
			children: (t) => {
				let [n, r] = Cl(e.shown(t.path)), i = () => t.add !== void 0 && t.add >= 0;
				return (() => {
					var a = p2(), o = a.firstChild, s = o.firstChild, c = s.firstChild, l = c.nextSibling, u = s.nextSibling, d = u.nextSibling;
					return o.$$click = () => e.onPick(t.path), K(o, I(Ru, { get status() {
						return t.status;
					} }), s), K(c, n), K(l, r), K(u, I(R, {
						get when() {
							return i();
						},
						get fallback() {
							return I(R, {
								get when() {
									return t.edits;
								},
								children: (e) => (() => {
									var n = m2(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling.nextSibling;
									return a.nextSibling, K(n, e, r), K(n, () => e() === 1 ? "" : "s", i), K(n, () => t.turns.length === 1 ? "" : "s", a), K(n, () => t.turns.join(", "), null), n;
								})()
							});
						},
						get children() {
							return [
								(() => {
									var e = d2();
									return e.firstChild, K(e, () => t.add, null), e;
								})(),
								" ",
								(() => {
									var e = f2();
									return e.firstChild, K(e, () => t.del ?? 0, null), e;
								})()
							];
						}
					})), K(d, () => e.viewed(t.path) ? "✓" : ""), T((n) => {
						var r = e.current === t.path, a = !!e.viewed(t.path), s = t.path, c = e.current === t.path ? "true" : void 0, l = `${e.shown(t.path)}, ${t.status ? Tl[t.status] : "changed"}${i() ? `, ${t.add} added, ${t.del ?? 0} removed` : ""}${e.viewed(t.path) ? ", viewed" : ""}`;
						return r !== n.e && o.classList.toggle("current", n.e = r), a !== n.t && o.classList.toggle("viewed", n.t = a), s !== n.a && U(o, "data-path", n.a = s), c !== n.o && U(o, "aria-current", n.o = c), l !== n.i && U(o, "aria-label", n.i = l), n;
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
H(["click"]);
// src/web/conversation/review/live.ts
var g2 = 300;
function _2(e, t) {
	let n = e.state.turns[t];
	if (n?.state !== "data") return "";
	let r = [];
	for (let e of n.turn.items) if (e.kind === "tools") for (let t of e.calls) (t.change || t.status !== "running") && r.push(`${t.id}:${t.change?.ref ?? t.status}`);
	return r.join(",");
}
var v2 = (e) => {
	let t = e.state.index?.turns.at(-1);
	return t && !t.sealed ? t.n : null;
};
function y2(e, t) {
	return x((n) => {
		let r = Ca(e.key), i = wa(e.key), a, o = (e) => {
			clearTimeout(a), a = setTimeout(e, g2);
		};
		if (r !== null) E(j(() => v2(t) === r ? _2(t, r) : null, (t, n) => {
			t !== null && n !== void 0 && t !== n && o(() => void e.refresh());
		})), E(j(() => t.state.index?.turns[r - 1]?.sealed, (t, n) => {
			t && n === !1 && (clearTimeout(a), e.refresh());
		}));
		else if (e.key === "s") E(j(() => (t.state.index?.files ?? []).map((e) => `${e.path}\n${e.edits}\n${e.turns.join(",")}`), (t, n) => {
			if (!n) return;
			let r = new Set(n), i = t.filter((e) => !r.has(e)).map((e) => e.split("\n")[0]);
			(i.length || t.length !== n.length) && e.refreshFiles(i);
		})), E(j(() => {
			let e = v2(t);
			return e === null ? null : _2(t, e);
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
var b2 = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function x2(e) {
	let t = (t) => {
		if (t.isComposing || un() || Mg() || q_() || b2(t.target)) return;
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
var S2 = /*#__PURE__*/ V("<button type=button class=rv-icon data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), C2 = /*#__PURE__*/ V("<button type=button class=rv-icon data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), w2 = /*#__PURE__*/ V("<span class=add>+"), T2 = /*#__PURE__*/ V("<span class=del>−"), E2 = /*#__PURE__*/ V("<button type=button class=rv-btn data-testid=rv-list-btn title=\"Files (t)\">Files"), D2 = /*#__PURE__*/ V("<div class=rv-seg role=group aria-label=\"Diff view\"><button type=button class=rv-seg-btn data-testid=rv-unified>Unified</button><button type=button class=rv-seg-btn data-testid=rv-split>Split"), O2 = /*#__PURE__*/ V("<span class=\"rv-dim rv-ago\"data-testid=rv-ago>"), k2 = /*#__PURE__*/ V("<button type=button class=rv-btn data-testid=rv-refresh title=\"Refresh (r)\">"), A2 = /*#__PURE__*/ V("<div class=\"rv-base rv-dim\"data-testid=rv-subagent>This turn ran a subagent: edits made by subagents are not listed here. <button type=button class=rv-link>See the working tree"), j2 = /*#__PURE__*/ V("<div class=rv-dropdown data-testid=rv-dropdown>"), M2 = /*#__PURE__*/ V("<div class=rv-side>"), N2 = /*#__PURE__*/ V("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), P2 = /*#__PURE__*/ V("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), F2 = /*#__PURE__*/ V("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), I2 = /*#__PURE__*/ V("<div class=\"rv-note rv-err\"data-testid=rv-refresh-failed> <button type=button class=rv-btn>Retry"), L2 = /*#__PURE__*/ V("<div class=review-view data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rv-bar data-testid=rv-bar><div class=rv-bar-row><button type=button class=\"btn btn-text\"data-testid=review-back title=\"Back to the conversation (Esc)\">← Conversation</button><h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: </h2><div class=\"rv-seg rv-scopes\"role=group aria-label=Scope><span class=rv-turn-step><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button></span><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><span class=rv-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></span><span class=rv-spacer></span></div></div><div class=rv-body><div class=rv-col data-testid=rv-col><div class=rv-files></div></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), R2 = /*#__PURE__*/ V("<div class=rv-seg role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=false data-testid=rv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=true data-testid=rv-diff>Diff"), z2 = /*#__PURE__*/ V("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), B2 = 900, V2 = 1e3, H2 = 1500;
function U2(e) {
	let t = al(St()), n, r, i, a, [o, s] = C(null), [c, l] = C(), [u, d] = C(0), [f, p] = C(1200), [m, h] = C(!1), [g, _] = C(""), [v, y] = C(Date.now()), [b, x] = C(!1), [S, w] = C(48), ee = Ta, O = () => ee()?.scope ?? null, k = () => e.session.state.index?.meta?.workspace, P = () => o()?.list() ?? {
		state: "loading",
		files: []
	}, F = () => P().files, te = D(() => F().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), ne = (e) => F().find((t) => t.path === e) ?? { path: e }, re = () => u() >= B2, ie = () => qr() === "split" && re() ? "split" : "unified", ae = () => f() < V2, oe = () => Ha() && !ae(), se = () => {
		let e = O();
		return e ? wa(e) : null;
	}, ce = (e) => se() ? e : dr(k(), e), le = (e) => se() ? `${P().root ?? ""}/${e}` : e, ue = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), de = () => n.getBoundingClientRect().top + r.getBoundingClientRect().height, fe = () => [...i.querySelectorAll("section.rv-file")], pe = (e) => fe().find((t) => t.dataset.path === e), me = null, he = 0, ge = 0;
	function _e() {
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
	function ve(e) {
		let t = pe(e.path);
		if (!t) return;
		if (e.old === void 0 && e.new === void 0) return t;
		let n = `tr.dl${e.old === void 0 ? "" : `[data-old="${e.old}"]`}${e.new === void 0 ? "" : `[data-new="${e.new}"]`}`;
		return t.querySelector(n) ?? t;
	}
	function ye() {
		if (!me || performance.now() > ge) {
			me = null;
			return;
		}
		let e = ve(me);
		if (!e) return;
		let t = e.matches("section") && (me.old !== void 0 || me.new !== void 0) ? 0 : me.offset, r = e.getBoundingClientRect().top - de() - t;
		Math.abs(r) >= 1 && (n.scrollTop += r);
	}
	function be(e) {
		(!me || performance.now() > ge) && (me = _e()), ge = performance.now() + H2, e?.(), queueMicrotask(ye), requestAnimationFrame(ye);
	}
	let xe = () => {
		me = null, he++;
	}, Se = /* @__PURE__ */ new Set(), Ce, we = (e) => {
		Se.add(e), clearTimeout(Ce), Ce = setTimeout(() => {
			let e = Se.size;
			Se = /* @__PURE__ */ new Set(), _(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, Te = (e) => {
		be(), we(e);
	}, Ee = null;
	E(() => {
		let e = o(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = Ee?.m === e ? Ee.files : null;
		if (Ee = {
			m: e,
			files: t.files
		}, n) for (let e of hl(n, t.files)) we(e);
	}), E(j(O, (r) => {
		if (A(o)?.dispose(), !r) {
			s(null);
			return;
		}
		let a = ou(r, {
			session: e.session,
			client: t,
			onChange: Te
		});
		s(a), l(Ya(r).current), a.refresh();
		let c = y2(a, e.session);
		N(() => {
			c(), a.dispose();
		});
		let u = A(ee);
		li(() => (a.list().state !== "loading" || a.list().files.length) && i.isConnected, 8e3).then(() => {
			O() === r && (u?.path ? Ae(u.path) : n.scrollTop = Ya(r).scroll);
		});
	})), E(j(() => ee()?.path, (e, t) => {
		e && t !== void 0 && e !== t && Ae(e);
	}, { defer: !0 })), E(j(() => !!ee(), (e) => {
		Y().classList.toggle("review-open", e), e && queueMicrotask(() => a?.focus({ preventScroll: !0 }));
	})), N(() => Y().classList.remove("review-open"));
	let De = () => {
		let e = O();
		e && (Ya(e).scroll = n.scrollTop);
	};
	M(() => {
		N(Fa());
		let e = new ResizeObserver(() => {
			d(i.clientWidth), p(n.clientWidth);
			let e = r.getBoundingClientRect().height;
			n.style.setProperty("--rv-bar-h", `${e}px`), w(e), ye();
		});
		e.observe(i), e.observe(n), e.observe(r);
		let t = new ResizeObserver(() => ye());
		t.observe(i.querySelector(".rv-files")), N(() => {
			e.disconnect(), t.disconnect();
		});
		let a = setInterval(() => y(Date.now()), 5e3);
		N(() => clearInterval(a));
	});
	let Oe, ke = /* @__PURE__ */ new Set();
	E(() => {
		if (F(), !ee()) return;
		Oe?.disconnect(), ke.clear();
		let e = Math.ceil(S());
		Oe = new IntersectionObserver((e) => {
			for (let t of e) {
				let e = t.target.dataset.path;
				!t.isIntersecting && t.boundingClientRect.top < (t.rootBounds?.top ?? 0) ? ke.add(e) : ke.delete(e);
			}
			let t = F().map((e) => e.path), n = t[0];
			for (let e of t) ke.has(e) && (n = e);
			l(n);
			let r = O();
			r && (Ya(r).current = n);
		}, {
			root: n,
			rootMargin: `-${e + 2}px 0px 0px 0px`,
			threshold: [0, 1]
		}), queueMicrotask(() => {
			for (let e of i.querySelectorAll(".rv-sentinel")) Oe.observe(e);
		});
	}), N(() => Oe?.disconnect());
	function Ae(e) {
		xe(), h(!1);
		let t = ++he, r = 0, i = () => {
			if (t !== he) return;
			let a = pe(e);
			if (!a) return r++ < 30 ? requestAnimationFrame(i) : void 0;
			let o = a.getBoundingClientRect().top - de();
			Math.abs(o) >= 1 && (n.scrollTop += o), l(e), r++ < 20 && setTimeout(i, 50);
		};
		i();
	}
	function je() {
		let e = de() + 2, t = F()[0]?.path;
		for (let n of fe()) if (n.getBoundingClientRect().top <= e) t = n.dataset.path;
		else break;
		return t && t !== c() && l(t), t;
	}
	let Me = () => Math.max(0, F().findIndex((e) => e.path === je())), Ne = 0;
	async function Pe(e) {
		let t = ++Ne, r = de(), i = (e) => {
			let t = e.closest("section")?.querySelector(".rv-fhead");
			return e.getBoundingClientRect().top - r - (t?.getBoundingClientRect().height ?? 36);
		}, a = (e) => {
			he++, n.scrollTop += i(e);
			let t = e.closest("section")?.getAttribute("data-path");
			t && l(t);
		}, s = F(), c = Me(), u = pe(s[c]?.path ?? ""), d = u ? [...u.querySelectorAll(".diff-hunk-head")] : [], f = e > 0 ? d.find((e) => i(e) > 2) : [...d].reverse().find((e) => i(e) < -2);
		if (f) return a(f);
		for (let r = c + e; r >= 0 && r < s.length; r += e) {
			let i = s[r], c = Ka(O(), i.path);
			(qa(c).collapsed ?? xl({
				path: i.path,
				status: i.status,
				add: i.add ?? 0,
				del: i.del ?? 0
			})) && Ja(c, { collapsed: !1 }), he++;
			let l = pe(i.path);
			l && (n.scrollTop += l.getBoundingClientRect().top - de());
			let u = await li(() => {
				let t = pe(i.path), n = o()?.file(i.path);
				if (!t || !n || n.state === "loading") return null;
				let r = [...t.querySelectorAll(".diff-hunk-head")];
				return r.length ? e > 0 ? r[0] : r.at(-1) : n.state === "ready" && !n.data.net?.hunks.length && !n.data.edits.some((e) => e.hunks.length) ? "none" : null;
			}, 4e3, () => t !== Ne);
			if (t !== Ne || !u) return;
			if (u !== "none") return await new Promise((e) => requestAnimationFrame(e)), a(u);
		}
	}
	M(() => {
		let e;
		E(j(() => !!ee(), (t) => {
			e?.(), e = void 0, t && (e = x2({
				close: Ma,
				file: (e) => {
					let t = F()[Me() + e];
					t && Ae(t.path);
				},
				hunk: (e) => void Pe(e),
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
				toggleSplit: () => be(Xr),
				collapseCurrent: () => {
					let e = je();
					if (!e) return;
					let t = Ka(O(), e), n = F().find((t) => t.path === e), r = qa(t).collapsed ?? xl({
						path: e,
						status: n?.status,
						add: n?.add ?? 0,
						del: n?.del ?? 0
					});
					Ja(t, { collapsed: !r }), r || Ae(e);
				},
				toggleAll: () => {
					let e = O(), t = F().some((t) => !(qa(Ka(e, t.path)).collapsed ?? xl({
						path: t.path,
						status: t.status,
						add: t.add ?? 0,
						del: t.del ?? 0
					})));
					be(() => {
						for (let n of F()) Ja(Ka(e, n.path), { collapsed: t });
					});
				},
				markViewed: () => {
					let e = je(), t = e ? o()?.file(e) : void 0;
					if (!e || t?.state !== "ready") return;
					let n = Ka(O(), e);
					Xa(n, t.data.sig) ? (Qa(n, null), Ja(n, { collapsed: !1 })) : (Qa(n, t.data.sig), Ja(n, { collapsed: !0 }), Ae(e));
				},
				toggleList: () => {
					ae() ? h(!m()) : Ua(!Ha());
				},
				switchBase: () => ja({ scope: O() === "g:head" ? "g:branch" : "g:head" }),
				refresh: () => void Fe(),
				userMoved: xe
			}));
		})), N(() => e?.());
	});
	async function Fe() {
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
	let Ie = D(() => {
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
	}), Le = () => F().filter((e) => {
		let t = o()?.file(e.path);
		return t?.state === "ready" && Xa(Ka(O(), e.path), t.data.sig);
	}).length, Re = () => {
		let e = P().fetchedAt;
		if (!e) return "";
		let t = Math.max(0, Math.round((v() - e) / 1e3));
		return t < 5 ? "fetched just now" : t < 60 ? `fetched ${t} s ago` : `fetched ${Math.round(t / 60)} min ago`;
	}, ze = (e) => {
		let t = Ca(O());
		if (t === null) return;
		let n = ue(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && ja({ scope: `t:${r}` });
	}, Ve = () => {
		let e = O();
		return e && Ca(e) !== null ? e : `t:${ue().at(-1) ?? 1}`;
	}, He = () => {
		let e = O();
		if (!e) return "";
		let t = Ca(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, Ue = () => I(h2, {
		get files() {
			return F();
		},
		get current() {
			return c();
		},
		shown: ce,
		onPick: Ae,
		get total() {
			return P().total;
		},
		get truncated() {
			return !!P().truncated;
		},
		viewed: (e) => {
			let t = o()?.file(e);
			return t?.state === "ready" && Xa(Ka(O(), e), t.data.sig);
		}
	});
	return (() => {
		var t = L2(), s = t.firstChild, c = s.firstChild, l = c.firstChild, u = l.nextSibling;
		u.firstChild;
		var d = u.nextSibling, f = d.firstChild, p = f.firstChild;
		p.firstChild;
		var _ = f.nextSibling, v = _.nextSibling, y = v.nextSibling, x = d.nextSibling, S = x.firstChild, C = S.nextSibling, w = C.firstChild.nextSibling, E = w.nextSibling.nextSibling;
		E.nextSibling, x.nextSibling;
		var D = s.nextSibling, k = D.firstChild, A = k.firstChild, j = D.nextSibling;
		t.$$touchstart = xe, t.addEventListener("wheel", (e) => {
			e.stopPropagation(), xe();
		}), t.addEventListener("scroll", De);
		var M = n;
		typeof M == "function" ? G(M, t) : n = t;
		var N = r;
		typeof N == "function" ? G(N, s) : r = s, W(l, "click", Ma, !0);
		var de = a;
		typeof de == "function" ? G(de, u) : a = u, K(u, He, null), K(c, I(R, {
			get when() {
				return B(() => !!ee()?.fromFile)() && ee()?.path;
			},
			children: (e) => (() => {
				var t = R2(), n = t.firstChild;
				return n.$$click = () => Na(e()), t;
			})()
		}), d), p.$$click = () => ja({ scope: Ve() }), K(p, () => Ca(Ve()), null), K(f, I(R, {
			get when() {
				return Ca(O() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = S2();
					return e.$$click = () => ze(-1), T(() => e.disabled = !ue().some((e) => e < Ca(O()))), e;
				})(), (() => {
					var e = C2();
					return e.$$click = () => ze(1), T(() => e.disabled = !ue().some((e) => e > Ca(O()))), e;
				})()];
			}
		}), null), _.$$click = () => ja({ scope: "s" }), v.$$click = () => ja({ scope: "g:head" }), y.$$click = () => ja({ scope: "g:branch" }), K(x, () => F().length, S), K(x, () => F().length === 1 ? "" : "s", C), K(x, I(R, {
			get when() {
				return Ie().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = w2();
						return e.firstChild, K(e, () => Ie().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = T2();
						return e.firstChild, K(e, () => Ie().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), C), K(C, Le, w), K(C, () => F().length, E), K(c, I(R, {
			get when() {
				return ae() || !Ha();
			},
			get children() {
				var e = E2();
				return e.$$click = () => ae() ? h(!m()) : Ua(!0), T(() => U(e, "aria-expanded", m())), e;
			}
		}), null), K(c, I(R, {
			get when() {
				return re();
			},
			get children() {
				var e = D2(), t = e.firstChild, n = t.nextSibling;
				return t.$$click = () => {
					qr() !== "unified" && be(Xr);
				}, n.$$click = () => {
					qr() !== "split" && be(Xr);
				}, T((e) => {
					var r = ie() === "unified", i = ie() === "split";
					return r !== e.e && U(t, "aria-pressed", e.e = r), i !== e.t && U(n, "aria-pressed", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), e;
			}
		}), null), K(c, I(R, {
			get when() {
				return se();
			},
			get children() {
				return [(() => {
					var e = O2();
					return K(e, Re), e;
				})(), (() => {
					var e = k2();
					return e.$$click = () => void Fe(), K(e, () => b() ? "Refreshing…" : "Refresh"), T(() => e.disabled = b()), e;
				})()];
			}
		}), null), K(s, I(R, {
			get when() {
				return B(() => !!se())() && P().base;
			},
			children: (e) => (() => {
				var t = z2();
				return t.firstChild, K(t, () => e().label, null), t;
			})()
		}), null), K(s, I(R, {
			get when() {
				return P().subagent;
			},
			get children() {
				var e = A2(), t = e.firstChild.nextSibling;
				return t.$$click = () => ja({ scope: "g:head" }), e;
			}
		}), null), K(s, I(R, {
			get when() {
				return B(() => !!m())() && ae();
			},
			get children() {
				var e = j2();
				return e.$$keydown = (e) => {
					e.key === "Escape" && (e.stopPropagation(), h(!1));
				}, K(e, Ue), e;
			}
		}), null), K(D, I(R, {
			get when() {
				return oe();
			},
			get children() {
				var e = M2();
				return K(e, Ue), e;
			}
		}), k);
		var fe = i;
		return typeof fe == "function" ? G(fe, k) : i = k, K(k, I(Be, { get children() {
			return [
				I(z, {
					get when() {
						return P().state === "unavailable" || P().state === "error" && !F().length;
					},
					get children() {
						var e = N2(), t = e.firstChild, n = t.nextSibling;
						return K(e, (() => {
							var e = B(() => !!P().notServed);
							return () => e() ? "The review is not available through this app version." : P().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void Fe(), e;
					}
				}),
				I(z, {
					get when() {
						return B(() => P().state === "loading")() && !F().length;
					},
					get children() {
						return P2();
					}
				}),
				I(z, {
					get when() {
						return !F().length;
					},
					get children() {
						var e = F2(), t = e.firstChild.nextSibling;
						return t.nextSibling, K(e, () => He().toLowerCase(), t), e;
					}
				})
			];
		} }), A), K(k, I(R, {
			get when() {
				return B(() => P().state === "error")() && F().length;
			},
			get children() {
				var e = I2(), t = e.firstChild, n = t.nextSibling;
				return K(e, () => P().message, t), n.$$click = () => void Fe(), e;
			}
		}), A), K(A, I(R, {
			get when() {
				return o();
			},
			keyed: !0,
			children: (t) => I(L, {
				get each() {
					return te();
				},
				children: (r, i) => I(zu, {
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
					onShowInConversation: (t, n) => void c2(e.session, t, n),
					onOpenTurn: (e, t) => ja({
						scope: `t:${e}`,
						path: t
					}),
					onRendered: ye
				})
			})
		})), K(j, g), T((e) => {
			var n = !Hr(), r = !ee(), i = Ca(O() ?? "s") !== null, a = O() === "s", o = O() === "g:head", s = O() === "g:branch", c = !!oe();
			return n !== e.e && t.classList.toggle("rv-flush", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && U(p, "aria-pressed", e.a = i), a !== e.o && U(_, "aria-pressed", e.o = a), o !== e.i && U(v, "aria-pressed", e.i = o), s !== e.n && U(y, "aria-pressed", e.n = s), c !== e.s && D.classList.toggle("with-list", e.s = c), e;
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
H([
	"touchstart",
	"click",
	"keydown"
]);
var W2 = (e, t, n) => n <= 700 && Math.abs(e) >= 60 && Math.abs(e) >= 1.6 * Math.abs(t), G2 = ".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer";
function K2(e, t = null, n = G2) {
	for (let r = e; r && r !== t && r !== document.body; r = r.parentElement) {
		if (r.matches(n)) return !0;
		if (r.scrollWidth > r.clientWidth + 1) {
			let e = getComputedStyle(r).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function q2() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		!Ta() && n && r && r.contains(n) && !K2(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || un() || J() || Ta() || Mg() || $t() || q_() || yv()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x;
		W2(i, r.clientY - n.y, t.timeStamp - n.t) && (i > 0 ? I1() : L1());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/review/phone/swipe.ts
var J2 = "input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu";
function Y2(e, t) {
	let n = null, r = (t) => {
		if (n = null, t.touches.length !== 1) return;
		let r = t.target;
		r && !K2(r, e, J2) && (n = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, i = (e) => {
		let r = n;
		if (n = null, !r || e.changedTouches.length !== 1 || e.touches.length) return;
		let i = e.changedTouches[0], a = i.clientX - r.x;
		W2(a, i.clientY - r.y, e.timeStamp - r.t) && (a < 0 ? t.next() : t.prev());
	}, a = () => {
		n = null;
	};
	return e.addEventListener("touchstart", r, { passive: !0 }), e.addEventListener("touchend", i, { passive: !0 }), e.addEventListener("touchcancel", a, { passive: !0 }), () => {
		e.removeEventListener("touchstart", r), e.removeEventListener("touchend", i), e.removeEventListener("touchcancel", a);
	};
}
// src/web/conversation/review/phone/ReviewPhone.tsx
var X2 = /*#__PURE__*/ V("<h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: "), Z2 = /*#__PURE__*/ V("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), Q2 = /*#__PURE__*/ V("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), $2 = /*#__PURE__*/ V("<span class=add>+"), e4 = /*#__PURE__*/ V("<span class=del>−"), t4 = /*#__PURE__*/ V("<div class=\"rv-base rv-dim\"data-testid=rv-subagent>This turn ran a subagent: edits made by subagents are not listed here. <button type=button class=rv-link>See the working tree"), n4 = /*#__PURE__*/ V("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), r4 = /*#__PURE__*/ V("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), i4 = /*#__PURE__*/ V("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), a4 = /*#__PURE__*/ V("<button type=button role=menuitem data-testid=rvp-view>"), o4 = /*#__PURE__*/ V("<div class=rvp-menu role=menu data-testid=rvp-menu><button type=button role=menuitem data-testid=rvp-copy-path></button><button type=button role=menuitemcheckbox data-testid=rvp-wrap></button><button type=button role=menuitemcheckbox data-testid=rvp-viewed>"), s4 = /*#__PURE__*/ V("<div class=rvp-screen data-testid=rvp-file-screen><div class=rvp-bar><div class=rvp-row><button type=button class=rvp-back data-testid=rvp-back-list aria-label=\"Back to the files\">← Files</button><h2 class=rvp-path tabindex=-1 data-testid=rvp-path></h2><button type=button class=rvp-more data-testid=rvp-menu-btn aria-label=\"File actions\"aria-haspopup=menu>⋯</button></div></div><div class=\"rvp-scroll rvp-file\"data-testid=rvp-file></div><div class=rvp-pager role=group aria-label=\"Files and hunks\"data-testid=rvp-pager><button type=button data-testid=rvp-prev aria-label=\"Previous file\">‹ file</button><span class=rvp-pos data-testid=rvp-pos aria-live=polite> / </span><button type=button data-testid=rvp-next aria-label=\"Next file\">file ›</button><span class=rv-spacer></span><button type=button data-testid=rvp-hunk-prev aria-label=\"Previous hunk\">▲</button><button type=button data-testid=rvp-hunk-next aria-label=\"Next hunk\">▼"), c4 = /*#__PURE__*/ V("<div class=\"review-view review-phone\"data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rvp-screen data-testid=rvp-list-screen><div class=rvp-bar data-testid=rv-bar><div class=rvp-row><button type=button class=rvp-back data-testid=review-back>← Conversation</button></div><div class=\"rv-seg rvp-scopes\"role=group aria-label=Scope data-testid=rvp-scopes><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><div class=rvp-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></div></div><div class=rvp-scroll data-testid=rvp-list></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), l4 = /*#__PURE__*/ V("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), u4 = /*#__PURE__*/ V("<span class=rv-counts data-testid=rv-counts><span class=add>+</span> <span class=del>−"), d4 = /*#__PURE__*/ V("<span class=rv-dim data-testid=rvp-viewed-mark>✓ viewed"), f4 = /*#__PURE__*/ V("<section class=rvp-fbody data-testid=rv-file><div class=rvp-fhead>"), p4 = /*#__PURE__*/ V("<span class=rv-marker tabindex=0 data-testid=rv-marker><span class=sr-only>: "), m4 = /*#__PURE__*/ V("<div class=rv-note data-testid=rv-loading>Loading…"), h4 = /*#__PURE__*/ V("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), g4 = 1500, _4 = (e) => e.toLocaleString("en-US");
function v4(e) {
	let t = al(St()), n, r, i, [a, o] = C(null), [s, c] = C(null), [l, u] = C(!1), [d, f] = C(null), [p, m] = C(""), [h, g] = C(!1), _ = Ta, v = () => _()?.scope ?? null, y = () => e.session.state.index?.meta?.workspace, b = () => a()?.list() ?? {
		state: "loading",
		files: []
	}, x = () => b().files, S = () => {
		let e = v();
		return e ? wa(e) : null;
	}, w = (e) => S() ? e : dr(y(), e), ee = (e) => S() ? `${b().root ?? ""}/${e}` : e, O = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), k = () => x().findIndex((e) => e.path === s()), P = (e) => x().find((t) => t.path === e) ?? { path: e }, F = null, te = 0;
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
		(!F || performance.now() > te) && (F = ne()), te = performance.now() + g4, queueMicrotask(re), requestAnimationFrame(re);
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
		}, n) for (let e of hl(n, t.files)) se(e);
	}), N(() => clearTimeout(oe)), E(j(v, (r) => {
		if (A(a)?.dispose(), u(!1), !r) {
			o(null), c(null);
			return;
		}
		let i = ou(r, {
			session: e.session,
			client: t,
			onChange: ce
		});
		o(i), i.refresh();
		let s = y2(i, e.session);
		N(() => {
			s(), i.dispose();
		});
		let l = A(_), d = Ya(r), p = l?.path ?? d.open ?? null;
		f(null), c(p), p || requestAnimationFrame(() => {
			n.scrollTop = d.scroll;
		});
	})), E(j(() => _()?.path, (e, t) => {
		e && t !== void 0 && e !== t && ue(e);
	}, { defer: !0 })), E(j([s, a], ([e, t]) => {
		let n = A(v);
		n && (Ya(n).open = e ?? void 0), e && t && (t.want(e), N(() => t.unwant(e)));
	})), E(j(() => !!_(), (e) => {
		Y().classList.toggle("review-open", e), e && queueMicrotask(() => i?.focus({ preventScroll: !0 }));
	})), N(() => Y().classList.remove("review-open")), M(() => N(Fa())), M(() => {
		let e = (e) => {
			_() && e.key === "Escape" && !Mg() && (e.preventDefault(), l() ? u(!1) : s() ? de() : Ma());
		};
		addEventListener("keydown", e), N(() => removeEventListener("keydown", e));
	});
	function ue(e, t = null) {
		let a = v();
		a && !s() && (Ya(a).scroll = n.scrollTop), F = null, u(!1), f(t), c(e), queueMicrotask(() => {
			r && (r.scrollTop = 0), i?.focus({ preventScroll: !0 });
		});
	}
	function de() {
		let e = v(), t = s();
		u(!1), c(null), requestAnimationFrame(() => {
			e && (n.scrollTop = Ya(e).scroll), ((t ? n.querySelector(`.rv-li[data-path="${CSS.escape(t)}"]`) : null) ?? i)?.focus({ preventScroll: !0 });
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
		let t = Ca(v());
		if (t === null) return;
		let n = O(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && ja({ scope: `t:${r}` });
	}, he = () => {
		let e = v();
		return e && Ca(e) !== null ? e : `t:${O().at(-1) ?? 1}`;
	}, ge = () => {
		let e = v();
		if (!e) return "";
		let t = Ca(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, _e = D(() => {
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
	}), ve = (e) => {
		let t = a()?.file(e);
		return t?.state === "ready" && Xa(Ka(v(), e), t.data.sig);
	}, ye = () => x().filter((e) => ve(e.path)).length, be = () => {
		let e = a(), t = s();
		return e && t ? e.file(t) : void 0;
	}, xe = () => {
		let e = be();
		return e?.state === "ready" ? e.data : void 0;
	}, Se = () => Ka(v(), s()), Ce = () => Fu(xe(), v(), qa(Se()).view), we = async () => {
		let e = s();
		if (e) {
			try {
				await navigator.clipboard.writeText(w(e));
			} catch {
				return;
			}
			g(!0), setTimeout(() => g(!1), 1500);
		}
	}, Te = () => {
		let e = xe();
		e && (Xa(Se(), e.sig) ? Qa(Se(), null) : Qa(Se(), e.sig), u(!1));
	}, Ee = () => {
		let e = s();
		if (!e) return "";
		let t = xe(), n = P(e), r = t?.status ?? n.status, i = t?.add ?? n.add, a = t?.del ?? n.del;
		return `${w(e)}, ${r ? Tl[r] : "changed"}${i !== void 0 && i >= 0 ? `, ${i} added, ${a ?? 0} removed` : ""}`;
	}, De = (e) => {
		r = e;
		let t = Y2(e, {
			next: () => fe(1),
			prev: () => fe(-1)
		});
		N(() => {
			t(), r === e && (r = void 0);
		});
	};
	return (() => {
		var t = c4(), o = t.firstChild, c = o.firstChild, f = c.firstChild, m = f.firstChild, g = f.nextSibling, y = g.firstChild;
		y.firstChild;
		var C = y.nextSibling, E = C.nextSibling, D = E.nextSibling, j = g.nextSibling, M = j.firstChild, N = M.nextSibling, te = N.firstChild.nextSibling, ne = te.nextSibling.nextSibling;
		ne.nextSibling;
		var ie = c.nextSibling, ae = o.nextSibling;
		W(m, "click", Ma, !0), K(f, I(R, {
			get when() {
				return !s();
			},
			get children() {
				var e = X2();
				e.firstChild;
				var t = i;
				return typeof t == "function" ? G(t, e) : i = e, K(e, ge, null), e;
			}
		}), null), y.$$click = () => ja({ scope: he() }), K(y, () => Ca(he()), null), K(g, I(R, {
			get when() {
				return Ca(v() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = Z2();
					return e.$$click = () => me(-1), T(() => e.disabled = !O().some((e) => e < Ca(v()))), e;
				})(), (() => {
					var e = Q2();
					return e.$$click = () => me(1), T(() => e.disabled = !O().some((e) => e > Ca(v()))), e;
				})()];
			}
		}), C), C.$$click = () => ja({ scope: "s" }), E.$$click = () => ja({ scope: "g:head" }), D.$$click = () => ja({ scope: "g:branch" }), K(j, () => x().length, M), K(j, () => x().length === 1 ? "" : "s", N), K(j, I(R, {
			get when() {
				return _e().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = $2();
						return e.firstChild, K(e, () => _4(_e().add), null), e;
					})(),
					" ",
					(() => {
						var e = e4();
						return e.firstChild, K(e, () => _4(_e().del), null), e;
					})()
				];
			}
		}), N), K(N, ye, te), K(N, () => x().length, ne), K(c, I(R, {
			get when() {
				return B(() => !!S())() && b().base;
			},
			children: (e) => (() => {
				var t = l4();
				return t.firstChild, K(t, () => e().label, null), t;
			})()
		}), null), K(c, I(R, {
			get when() {
				return b().subagent;
			},
			get children() {
				var e = t4(), t = e.firstChild.nextSibling;
				return t.$$click = () => ja({ scope: "g:head" }), e;
			}
		}), null), ie.addEventListener("scroll", () => {
			let e = v();
			e && !s() && (Ya(e).scroll = n.scrollTop);
		});
		var oe = n;
		return typeof oe == "function" ? G(oe, ie) : n = ie, K(ie, I(Be, { get children() {
			return [
				I(z, {
					get when() {
						return b().state === "unavailable" || b().state === "error" && !x().length;
					},
					get children() {
						var e = n4(), t = e.firstChild, n = t.nextSibling;
						return K(e, (() => {
							var e = B(() => !!b().notServed);
							return () => e() ? "The review is not available through this app version." : b().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void a()?.refresh(), e;
					}
				}),
				I(z, {
					get when() {
						return B(() => b().state === "loading")() && !x().length;
					},
					get children() {
						return r4();
					}
				}),
				I(z, {
					get when() {
						return !x().length;
					},
					get children() {
						var e = i4(), t = e.firstChild.nextSibling;
						return t.nextSibling, K(e, () => ge().toLowerCase(), t), e;
					}
				})
			];
		} }), null), K(ie, I(h2, {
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
			viewed: ve
		}), null), K(t, I(R, {
			get when() {
				return B(() => !!a())() && s();
			},
			get children() {
				var t = s4(), n = t.firstChild, o = n.firstChild.firstChild, c = o.nextSibling, f = c.nextSibling, p = n.nextSibling, m = p.nextSibling.firstChild, g = m.nextSibling, _ = g.firstChild, y = g.nextSibling, b = y.nextSibling.nextSibling, S = b.nextSibling;
				o.$$click = de;
				var C = i;
				return typeof C == "function" ? G(C, c) : i = c, K(c, () => w(s())), f.$$click = () => u(!l()), K(n, I(R, {
					get when() {
						return l();
					},
					get children() {
						var e = o4(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return e.$$keydown = (e) => {
							e.key === "Escape" && (e.stopPropagation(), u(!1));
						}, t.$$click = () => void we(), K(t, () => h() ? "Copied" : "Copy path"), n.$$click = () => {
							Ga(!Wa()), u(!1);
						}, K(n, () => Wa() ? "Scroll long lines sideways" : "Wrap long lines"), K(e, I(R, {
							get when() {
								return Iu(xe(), v());
							},
							get children() {
								var e = a4();
								return e.$$click = () => {
									Ja(Se(), { view: Ce() === "net" ? "edits" : "net" }), u(!1);
								}, K(e, (() => {
									var e = B(() => Ce() === "net");
									return () => e() ? v() === "s" ? "Show each turn’s change" : "Show the individual edits" : "Show the net change";
								})()), e;
							}
						}), r), r.$$click = Te, K(r, () => ve(s()) ? "Mark not viewed" : "Mark viewed"), T((e) => {
							var t = Wa(), i = ve(s()), a = !xe();
							return t !== e.e && U(n, "aria-checked", e.e = t), i !== e.t && U(r, "aria-checked", e.t = i), a !== e.a && (r.disabled = e.a = a), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), e;
					}
				}), null), p.$$touchstart = () => {
					F = null;
				}, G(De, p), K(p, I(R, {
					get when() {
						return s();
					},
					keyed: !0,
					children: (t) => (() => {
						var n = f4(), i = n.firstChild;
						return U(n, "data-path", t), K(i, I(Ru, { get status() {
							return xe()?.status ?? P(t).status;
						} }), null), K(i, I(R, {
							get when() {
								return (xe()?.add ?? P(t).add ?? -1) >= 0;
							},
							get children() {
								var e = u4(), n = e.firstChild;
								n.firstChild;
								var r = n.nextSibling.nextSibling;
								return r.firstChild, K(n, () => _4(xe()?.add ?? P(t).add ?? 0), null), K(r, () => _4(xe()?.del ?? P(t).del ?? 0), null), e;
							}
						}), null), K(i, I(R, {
							get when() {
								return ve(t);
							},
							get children() {
								return d4();
							}
						}), null), K(i, I(L, {
							get each() {
								return Pu(xe());
							},
							children: (e) => (() => {
								var t = p4(), n = t.firstChild;
								return n.firstChild, K(t, () => e.text, n), K(n, () => e.why, null), T(() => U(t, "title", e.why)), t;
							})()
						}), null), K(n, I(Be, {
							get fallback() {
								return m4();
							},
							get children() {
								return [I(z, {
									get when() {
										return B(() => be()?.state === "error")() && be();
									},
									children: (e) => (() => {
										var n = h4(), r = n.firstChild, i = r.nextSibling;
										return K(n, () => e().message, r), i.$$click = () => a()?.refreshFiles([t]), n;
									})()
								}), I(z, {
									get when() {
										return xe();
									},
									children: (n) => I(Bu, {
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
										onShowInConversation: (t, n) => void c2(e.session, t, n),
										onOpenTurn: (e, t) => ja({
											scope: `t:${e}`,
											path: t
										}),
										onRendered: re,
										get data() {
											return n();
										},
										get view() {
											return Ce();
										}
									})
								})];
							}
						}), null), T((e) => {
							var t = A(d) ?? void 0, r = Ee();
							return t !== e.e && U(n, "data-slide", e.e = t), r !== e.t && U(n, "aria-label", e.t = r), e;
						}, {
							e: void 0,
							t: void 0
						}), n;
					})()
				})), m.$$click = () => fe(-1), K(g, () => k() + 1, _), K(g, () => x().length, null), y.$$click = () => fe(1), b.$$click = () => pe(-1), S.$$click = () => pe(1), T((e) => {
					var t = ee(s()), n = l(), r = k() <= 0, i = k() < 0 || k() >= x().length - 1;
					return t !== e.e && U(c, "title", e.e = t), n !== e.t && U(f, "aria-expanded", e.t = n), r !== e.a && (m.disabled = e.a = r), i !== e.o && (y.disabled = e.o = i), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			}
		}), ae), K(ae, p), T((e) => {
			var n = !!Wa(), r = !_(), i = !!s(), a = Ca(v() ?? "s") !== null, c = v() === "s", l = v() === "g:head", u = v() === "g:branch";
			return n !== e.e && t.classList.toggle("wrap", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && (o.hidden = e.a = i), a !== e.o && U(y, "aria-pressed", e.o = a), c !== e.i && U(C, "aria-pressed", e.i = c), l !== e.n && U(E, "aria-pressed", e.n = l), u !== e.s && U(D, "aria-pressed", e.s = u), e;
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
H([
	"click",
	"keydown",
	"touchstart"
]);
// src/web/conversation/asks/forms.tsx
var y4 = /*#__PURE__*/ V("<div class=ask-tool>"), b4 = /*#__PURE__*/ V("<pre class=ask-input>"), x4 = /*#__PURE__*/ V("<div class=ask-qtext>"), S4 = /*#__PURE__*/ V("<ul class=ask-opts-ro>"), C4 = /*#__PURE__*/ V("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), w4 = /*#__PURE__*/ V("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), T4 = /*#__PURE__*/ V("<span class=ask-desc> "), E4 = /*#__PURE__*/ V("<li>"), D4 = /*#__PURE__*/ V("<li> <span class=ask-desc>"), O4 = /*#__PURE__*/ V("<div class=ask-err role=alert>"), k4 = /*#__PURE__*/ V("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), A4 = /*#__PURE__*/ V("<div class=ask-qhead>"), j4 = /*#__PURE__*/ V("<span class=ask-desc> (pick any)"), M4 = /*#__PURE__*/ V("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), N4 = /*#__PURE__*/ V("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), P4 = /*#__PURE__*/ V("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), F4 = /*#__PURE__*/ V("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), I4 = /*#__PURE__*/ V("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), L4 = /*#__PURE__*/ V("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), R4 = /*#__PURE__*/ V("<span class=ask-req title=required> *"), z4 = /*#__PURE__*/ V("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), B4 = /*#__PURE__*/ V("<input type=checkbox data-nav data-testid=ask-field>"), V4 = /*#__PURE__*/ V("<select data-nav data-testid=ask-field><option value>—"), H4 = /*#__PURE__*/ V("<option>"), U4 = /*#__PURE__*/ V("<input data-nav data-testid=ask-field>"), W4 = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), G4 = (e) => typeof e == "string" ? { label: e } : {
	label: $(W4(e).label),
	description: $(W4(e).description) || void 0
}, K4 = (e) => {
	let t = W4(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(W4(e).question),
		header: $(W4(e).header) || void 0,
		multiSelect: !!W4(e).multiSelect,
		options: (Array.isArray(W4(e).options) ? W4(e).options : []).map(G4)
	}));
}, q4 = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(W4(e).id) || $(W4(e).label),
		label: $(W4(e).label) || $(W4(e).id),
		description: $(W4(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, J4 = (e) => {
	let t = W4(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = W4(e);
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
function Y4(e) {
	let t = W4(e.payload);
	if (e.kind === "question") {
		let t = K4(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var X4 = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], Z4 = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function Q4(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (Z4(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var $4 = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function e3(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function t3(e) {
	return I(R, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return I(n3, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return B(() => e.ask.kind === "question")() ? I(r3, e) : B(() => e.ask.kind === "plan")() ? I(i3, e) : B(() => e.ask.kind === "permission")() ? I(a3, e) : I(o3, e);
		}
	});
}
function n3(e) {
	let t = W4(e.ask.payload);
	return (() => {
		var n = C4(), r = n.firstChild;
		return K(n, I(R, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return I(L, {
					get each() {
						return K4(e.ask.payload);
					},
					children: (e) => (() => {
						var t = w4(), n = t.firstChild, r = n.nextSibling;
						return K(n, () => e.question), K(r, I(L, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = E4();
								return K(t, () => e.label, null), K(t, I(R, {
									get when() {
										return e.description;
									},
									get children() {
										var t = T4();
										return t.firstChild, K(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), K(n, I(R, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return I(el, {
					get text() {
						return $(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), K(n, I(R, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = y4();
					return K(e, () => $(t.tool)), e;
				})(), (() => {
					var e = b4();
					return K(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), K(n, I(R, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = x4();
					return K(e, () => $(t.message)), e;
				})(), (() => {
					var t = S4();
					return K(t, I(L, {
						get each() {
							return J4(e.ask.payload);
						},
						children: (e) => (() => {
							var t = D4(), n = t.firstChild, r = n.nextSibling;
							return K(t, () => e.label ?? e.name, n), K(t, () => e.required ? " *" : "", n), K(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function r3(e) {
	let t, n = K4(e.ask.payload), [r, i] = C(n.map(() => [])), [a, o] = C(n.map(() => "")), [s, c] = C(n.map(() => !1)), [l, u] = C("");
	M(() => e3(t));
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
		if (e.isComposing || Q4(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (Z4(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = $4(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = k4(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !Z4(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? G(g, i) : t = i, K(i, I(L, {
			each: n,
			children: (t, n) => (() => {
				var i = M4(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return K(i, I(R, {
					get when() {
						return t.header;
					},
					get children() {
						var e = A4();
						return K(e, () => t.header), e;
					}
				}), c), K(c, () => t.question, null), K(c, I(R, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return j4();
					}
				}), null), K(i, I(L, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = N4(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), K(s, () => a() + 1), K(c, () => t.multiSelect ? "☐" : "○"), K(l, () => i.label, null), K(l, I(R, {
							get when() {
								return i.description;
							},
							get children() {
								var e = T4();
								return e.firstChild, K(e, () => i.description, null), e;
							}
						}), null), T((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && U(o, "data-q", i.e = s), c !== i.t && U(o, "data-o", i.t = c), l !== i.a && U(o, "role", i.a = l), u !== i.o && U(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), K(u, () => t.options.length + 1), K(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, T((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && U(i, "data-q", r.e = a), o !== r.t && U(i, "role", r.t = o), c !== r.a && U(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && U(l, "data-q", r.i = d), f !== r.n && U(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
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
		}), c), K(i, I(R, {
			get when() {
				return l();
			},
			get children() {
				var e = O4();
				return K(e, l), e;
			}
		}), c), u.$$click = m, T(() => u.disabled = e.busy), i;
	})();
}
function i3(e) {
	let t, n = W4(e.ask.payload), r = q4(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = C("");
	M(() => e3(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || Q4(e, t) || Z4(e.target)) return;
		let n = $4(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = P4(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? G(_, l) : t = l, K(u, I(el, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), K(d, I(L, {
			each: r,
			children: (t, n) => (() => {
				var r = F4(), i = r.firstChild;
				return r.$$click = () => o(t), K(i, () => n() + 1), K(r, () => t.label, null), T((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, K(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), K(h, () => r.length + 1, g), T((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), T(() => m.value = i()), l;
	})();
}
function a3(e) {
	let t, n = W4(e.ask.payload), r = q4(n.choices, vt);
	M(() => e3(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || Q4(e, t)) return;
		let n = $4(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = I4(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? G(f, o) : t = o, K(s, () => $(n.tool)), K(c, () => $(n.summary) || $(n.input)), K(l, I(L, {
			each: r,
			children: (t, n) => (() => {
				var r = F4(), a = r.firstChild;
				return r.$$click = () => i(t), K(a, () => n() + 1), K(r, () => t.label, null), T((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), K(u, () => r.length, d), o;
	})();
}
function o3(e) {
	let t, n = J4(e.ask.payload), [r, i] = C(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = C("");
	M(() => e3(t));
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
		e.isComposing || Q4(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = L4(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? G(m, i) : t = i, K(o, () => $(W4(e.ask.payload).message)), K(i, I(L, {
			each: n,
			children: (t) => (() => {
				var n = z4(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, K(i, () => t.label ?? t.name, a), K(i, I(R, {
					get when() {
						return t.required;
					},
					get children() {
						return R4();
					}
				}), a), K(a, () => t.description, null), K(n, (() => {
					var n = B(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = B4();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && U(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.checked = r()[t.name]), n;
					})() : B(() => t.type === "enum")() ? (() => {
						var n = V4();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), K(n, I(L, {
							get each() {
								return (t.options ?? []).map(G4);
							},
							children: (e) => (() => {
								var t = H4();
								return K(t, () => e.label), T(() => t.value = e.label), t;
							})()
						}), null), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && U(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = U4();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), T((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && U(n, "type", r.e = i), a !== r.t && U(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), K(i, I(R, {
			get when() {
				return a();
			},
			get children() {
				var e = O4();
				return K(e, a), e;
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
H([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var s3 = /*#__PURE__*/ V("<span class=ask-count data-testid=ask-count> asks"), c3 = /*#__PURE__*/ V("<span class=ask-count>answer on the computer"), l3 = /*#__PURE__*/ V("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), u3 = /*#__PURE__*/ V("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), d3 = /*#__PURE__*/ V("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), f3 = /*#__PURE__*/ V("<div class=ask-err role=alert data-testid=ask-error>"), p3 = /*#__PURE__*/ V("<div class=ask-ended role=status data-testid=ask-ended>");
function m3(e) {
	let t = Xn();
	return M(() => N(a_(e.session, St(), t() === "phone" ? "phone" : "desktop"))), [I(R, {
		get when() {
			return Xg().length;
		},
		get children() {
			return I(h3, {});
		}
	}), I(R, {
		get when() {
			return B(() => !!Mg())() && (Zg() || Pg());
		},
		get children() {
			return I(g3, {});
		}
	})];
}
function h3() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), _n() && Hn();
	});
	M(() => t.observe(e)), N(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => Xg()[0];
	return (() => {
		var t = l3(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		W(t, "click", $g, !0);
		var c = e;
		return typeof c == "function" ? G(c, t) : e = t, K(r, () => X4(n()), i), K(a, () => Y4(n())), K(t, I(R, {
			get when() {
				return Xg().length > 1;
			},
			get children() {
				var e = s3();
				return K(e, () => Xg().length, e.firstChild), e;
			}
		}), o), K(t, I(R, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return c3();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), $g();
		}, K(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function g3() {
	let e = Xn(), t, n = () => Pg()?.ask ?? Zg(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), t_());
	};
	return M(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), N(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = d3(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && t_();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? G(l, a) : t = a, K(s, () => X4(n())), K(o, I(R, {
			get when() {
				return B(() => Qg().n > 1)() && !Pg();
			},
			get children() {
				var e = u3(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => n_(-1), K(n, () => Qg().i + 1, r), K(n, () => Qg().n, null), i.$$click = () => n_(1), e;
			}
		}), c), W(c, "click", t_, !0), K(a, I(R, {
			get when() {
				return Pg();
			},
			get fallback() {
				return [I(R, {
					get when() {
						return Zg();
					},
					keyed: !0,
					children: (e) => I(t3, {
						ask: e,
						get busy() {
							return Ig();
						},
						onSubmit: (t) => void s_(e, t)
					})
				}), I(R, {
					get when() {
						return Rg();
					},
					get children() {
						var e = f3();
						return K(e, Rg), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = p3();
				return K(t, () => e().note), t;
			})()
		}), null), T(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
H([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/status/clock.ts
var _3 = 3e4;
function v3(e = {}) {
	let t = e.doc ?? (typeof document < "u" ? document : void 0), n = e.setInterval ?? ((e, t) => setInterval(e, t)), r = e.clearInterval ?? ((e) => clearInterval(e)), i = e.now ?? (() => Date.now()), [a, o] = C(i()), s, c = 0, l = () => o(i()), u = () => {
		s === void 0 && !t?.hidden && (s = n(l, _3));
	}, d = () => {
		s !== void 0 && (r(s), s = void 0);
	}, f = () => {
		t?.hidden ? d() : (l(), u());
	};
	return {
		now: a,
		use() {
			c++ === 0 && (l(), t?.addEventListener("visibilitychange", f), u());
			let e = !1;
			return () => {
				e || (e = !0, --c === 0 && (d(), t?.removeEventListener("visibilitychange", f)));
			};
		},
		running: () => s !== void 0
	};
}
var y3;
function b3() {
	return y3 ??= v3(), F() && N(y3.use()), y3.now;
}
// src/web/conversation/status/Meter.tsx
var x3 = /*#__PURE__*/ V("<span class=meter-own>"), S3 = /*#__PURE__*/ V("<span><span class=meter-fill>");
function C3(e) {
	let t = () => Math.min(100, Math.max(0, e.value || 0)), n = () => e.own && e.own > 0 ? Math.min(t(), e.own) : 0;
	return (() => {
		var r = S3(), i = r.firstChild;
		return rt(r, Le({
			get class() {
				return `meter meter-${e.kind}`;
			},
			get classList() {
				return {
					"meter-wide": !!e.wide,
					muted: !!e.muted
				};
			},
			get "data-testid"() {
				return e.testid;
			}
		}, () => e.label ? {
			role: "meter",
			"aria-label": e.label,
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-valuenow": Math.round(t()),
			"aria-valuetext": e.valueText
		} : { "aria-hidden": "true" }), !1, !0), K(i, I(R, {
			get when() {
				return n() > 0;
			},
			get children() {
				var r = x3();
				return T((i) => {
					var a = e.testid ? `${e.testid}-own` : void 0, o = `${n() / t() * 100}%`;
					return a !== i.e && U(r, "data-testid", i.e = a), o !== i.t && nt(r, "width", i.t = o), i;
				}, {
					e: void 0,
					t: void 0
				}), r;
			}
		})), T((n) => {
			var r = e.testid ? `${e.testid}-fill` : void 0, a = `${t()}%`, o = String(Math.max(t(), .01)), s = t() > 0 ? void 0 : "hidden";
			return r !== n.e && U(i, "data-testid", n.e = r), a !== n.t && nt(i, "width", n.t = a), o !== n.a && nt(i, "--v", n.a = o), s !== n.o && nt(i, "visibility", n.o = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
// src/web/conversation/status/StatusDetails.tsx
var w3 = /*#__PURE__*/ V("<dt>"), T3 = /*#__PURE__*/ V("<dd>"), E3 = /*#__PURE__*/ V("<span class=st-quiet>· "), D3 = /*#__PURE__*/ V("<code class=st-sel>"), O3 = /*#__PURE__*/ V("<span>"), k3 = /*#__PURE__*/ V("<dl>"), A3 = /*#__PURE__*/ V("<section class=st-sec aria-label=Limits><h3>Limits"), j3 = /*#__PURE__*/ V("<p class=st-note>Part of it was priced at another model's rates."), M3 = /*#__PURE__*/ V("<section class=st-sec aria-label=Cost><h3>Cost</h3><dl>"), N3 = /*#__PURE__*/ V("<span class=st-sel>"), P3 = /*#__PURE__*/ V("<section class=st-sec aria-label=Account><h3>Account</h3><dl>"), F3 = /*#__PURE__*/ V("<span class=\"st-sel st-path\">"), I3 = /*#__PURE__*/ V("<section class=st-sec aria-label=Worktree><h3>Worktree</h3><dl>"), L3 = /*#__PURE__*/ V("<div class=st-details data-testid=status-details-body><section class=st-sec aria-label=Model><h3>Model <span class=st-sub>last request</span></h3><dl></dl></section><section class=st-sec aria-label=Context><h3>Context</h3><dl></dl></section><p class=st-asof-line data-testid=status-d-asof>Figures as of "), R3 = /*#__PURE__*/ V("<div class=st-limit><dl>");
function z3(e) {
	return [(() => {
		var t = w3();
		return K(t, () => e.label), t;
	})(), (() => {
		var t = T3();
		return K(t, () => e.children), T((n) => {
			var r = e.testid, i = !!e.muted;
			return r !== n.e && U(t, "data-testid", n.e = r), i !== n.t && t.classList.toggle("muted", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})()];
}
function B3(e) {
	let t = e.view, n = () => {
		let e = t().model;
		return [
			e.thinking && "Thinking",
			e.fast && "Fast",
			e.effort,
			e.window
		].filter(Boolean).join(" · ");
	};
	return (() => {
		var e = L3(), r = e.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling, o = a.firstChild.nextSibling, s = a.nextSibling;
		return s.firstChild, K(i, I(z3, {
			label: "Model",
			testid: "status-d-model",
			get children() {
				return [B(() => t().model.name), I(R, {
					get when() {
						return n();
					},
					get children() {
						return [" ", (() => {
							var e = E3();
							return e.firstChild, K(e, n, null), e;
						})()];
					}
				})];
			}
		}), null), K(i, I(z3, {
			label: "Id",
			get children() {
				var e = D3();
				return K(e, () => t().modelId), e;
			}
		}), null), K(a, I(C3, {
			kind: "context",
			wide: !0,
			get value() {
				return t().context.value;
			},
			label: "Context",
			testid: "status-d-context-meter",
			get valueText() {
				return B(() => !!t().context.known)() ? `${t().context.text} of ${t().context.acOff ? "the model window" : "the auto-compact point"}` : "not known yet";
			}
		}), o), K(o, I(z3, {
			label: "Used",
			testid: "status-d-context",
			get children() {
				return [(() => {
					var e = O3();
					return K(e, () => t().context.text), T(() => $e(e, `st-pct tone-${t().context.tone}`)), e;
				})(), B(() => B(() => !!t().context.used)() ? ` · ${t().context.used}` : " · no reading yet")];
			}
		}), null), K(o, I(z3, {
			label: "Auto-compact",
			testid: "status-d-compact",
			get children() {
				return [
					B(() => B(() => !!t().context.acOff)() ? "off" : t().context.compactsAt),
					" · ",
					B(() => t().context.window)
				];
			}
		}), null), K(o, I(z3, {
			label: "Model",
			testid: "status-d-model-window",
			get children() {
				return t().context.modelWindow;
			}
		}), null), K(e, I(R, {
			get when() {
				return t().limits.length || t().others.length;
			},
			get children() {
				var e = A3();
				return e.firstChild, K(e, I(ze, {
					get each() {
						return t().limits;
					},
					children: (e) => (() => {
						var t = R3(), n = t.firstChild;
						return K(t, I(C3, {
							get kind() {
								return e().kind;
							},
							wide: !0,
							get value() {
								return e().value;
							},
							get own() {
								return e().own;
							},
							get muted() {
								return e().muted;
							},
							get label() {
								return e().long;
							},
							get valueText() {
								return B(() => !!e().reset)() ? "reset" : `${e().text}${e().share ? `, this session ${e().share}` : ""}`;
							}
						}), n), K(n, I(z3, {
							get label() {
								return e().long;
							},
							get children() {
								return e().text;
							}
						}), null), K(n, I(R, {
							get when() {
								return !e().reset;
							},
							get children() {
								return I(z3, {
									label: "This session",
									get testid() {
										return `status-d-${e().kind}-share`;
									},
									get children() {
										return e().share || "not known yet";
									}
								});
							}
						}), null), K(n, I(R, {
							get when() {
								return e().left;
							},
							get children() {
								return I(z3, {
									label: "Resets",
									get children() {
										return [
											B(() => e().resetsAt),
											" (in ",
											B(() => e().left),
											")"
										];
									}
								});
							}
						}), null), K(n, I(z3, {
							label: "Read",
							get muted() {
								return e().muted;
							},
							get testid() {
								return `status-d-${e().kind}-read`;
							},
							get children() {
								return e().read;
							}
						}), null), T((n) => {
							var r = !!e().muted, i = `status-d-${e().kind}`;
							return r !== n.e && t.classList.toggle("muted", n.e = r), i !== n.t && U(t, "data-testid", n.t = i), n;
						}, {
							e: void 0,
							t: void 0
						}), t;
					})()
				}), null), K(e, I(R, {
					get when() {
						return t().others.length;
					},
					get children() {
						var e = k3();
						return K(e, I(L, {
							get each() {
								return t().others;
							},
							children: (e) => I(z3, {
								get label() {
									return e.kind;
								},
								get muted() {
									return e.muted;
								},
								get children() {
									return [
										B(() => e.text),
										" · read ",
										B(() => e.read)
									];
								}
							})
						})), e;
					}
				}), null), e;
			}
		}), s), K(e, I(R, {
			get when() {
				return t().cost;
			},
			get children() {
				var e = M3();
				return K(e.firstChild.nextSibling, I(z3, {
					label: "Estimate",
					testid: "status-d-cost",
					get children() {
						return t().cost.text;
					}
				})), K(e, I(R, {
					get when() {
						return t().cost.partly;
					},
					get children() {
						return j3();
					}
				}), null), e;
			}
		}), s), K(e, I(R, {
			get when() {
				return t().email;
			},
			get children() {
				var e = P3();
				return K(e.firstChild.nextSibling, I(z3, {
					label: "Email",
					testid: "status-d-email",
					get children() {
						var e = N3();
						return K(e, () => t().email), e;
					}
				})), e;
			}
		}), s), K(e, I(R, {
			get when() {
				return t().worktree;
			},
			get children() {
				var e = I3(), n = e.firstChild.nextSibling;
				return K(n, I(z3, {
					label: "Name",
					testid: "status-d-wt-name",
					get children() {
						return t().worktree.name;
					}
				}), null), K(n, I(z3, {
					label: "Path",
					testid: "status-d-wt-path",
					get children() {
						var e = F3();
						return K(e, () => t().worktree.path), e;
					}
				}), null), K(n, I(z3, {
					label: "Branch",
					testid: "status-d-wt-branch",
					get children() {
						return t().worktree.branch ?? "detached";
					}
				}), null), e;
			}
		}), s), K(s, () => t().asOf, null), e;
	})();
}
// src/web/conversation/status/StatusPanel.tsx
var V3 = /*#__PURE__*/ V("<div class=\"sheet-backdrop st-backdrop\"data-testid=status-backdrop>"), H3 = /*#__PURE__*/ V("<div class=st-handle data-testid=status-handle><span>"), U3 = /*#__PURE__*/ V("<div id=status-details role=dialog aria-label=\"Session status details\"tabindex=-1 data-testid=status-details><div class=st-head><h2>Session status</h2><button type=button class=\"btn st-close\"data-testid=status-close aria-label=\"Close the status details\">×"), W3 = "status-details", G3 = 48;
function K3(e) {
	let t = Xn()() === "phone", n, r = document.activeElement, i = () => En(!1), a = () => {
		if (t) return;
		let r = e.anchor()?.getBoundingClientRect();
		if (!r) return;
		let i = n.offsetWidth;
		n.style.left = `${Math.round(Math.max(8, Math.min(r.left, window.innerWidth - 8 - i)))}px`;
	};
	M(() => {
		a(), n.focus({ preventScroll: !0 });
		let r = (t) => {
			let r = t.target;
			n.contains(r) || e.toggle()?.contains(r) || r.classList?.contains("st-backdrop") || i();
		};
		t || document.addEventListener("pointerdown", r, !0), window.addEventListener("resize", a), N(() => {
			document.removeEventListener("pointerdown", r, !0), window.removeEventListener("resize", a);
		});
	}), N(() => {
		let e = document.activeElement;
		(!e || e === document.body || n.contains(e)) && r && r !== document.body && r.isConnected && r.focus({ preventScroll: !0 });
	});
	let o = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), i());
	}, s, c = (e) => {
		s = e.touches[0]?.clientY;
	}, l = (e) => {
		if (s === void 0) return;
		let t = (e.touches[0]?.clientY ?? s) - s;
		t > 0 && (n.style.transform = `translateY(${t}px)`);
	}, u = (e) => {
		if (s === void 0) return;
		let t = (e.changedTouches[0]?.clientY ?? s) - s;
		s = void 0, n.style.transform = "", t > G3 && i();
	};
	return I(gt, {
		get mount() {
			return Y();
		},
		get children() {
			return [I(R, {
				when: t,
				get children() {
					var e = V3();
					return e.$$click = i, e;
				}
			}), (() => {
				var r = U3(), a = r.firstChild, s = a.firstChild.nextSibling;
				r.$$keydown = o;
				var d = n;
				return typeof d == "function" ? G(d, r) : n = r, $e(r, t ? "status-sheet" : "status-pop"), K(r, I(R, {
					when: t,
					get children() {
						var e = H3();
						return e.addEventListener("touchcancel", u), e.$$touchend = u, e.$$touchmove = l, e.$$touchstart = c, e;
					}
				}), a), s.$$click = i, K(r, I(B3, { get view() {
					return e.view;
				} }), null), r;
			})()];
		}
	});
}
H([
	"click",
	"keydown",
	"touchstart",
	"touchmove",
	"touchend"
]);
// src/web/conversation/status/format.ts
var q3 = 6e4, J3 = 60 * q3, Y3 = 24 * J3, X3 = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], Z3 = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
], Q3 = (e) => e.toFixed(1).replace(/\.0$/, "");
function $3(e) {
	let t = Math.max(0, Math.round(e));
	return t < 1e3 ? String(t) : t < 1e4 ? `${Q3(t / 1e3)}K` : Math.round(t / 1e3) < 1e3 ? `${Math.round(t / 1e3)}K` : `${Q3(t / 1e6)}M`;
}
var e6 = (e) => e >= 1e6 && e % 1e6 == 0 ? `${e / 1e6}M` : `${Math.floor(e / 1e3)}K`, t6 = (e) => e === void 0 || !Number.isFinite(e) ? "—" : `${Math.min(100, Math.max(0, Math.floor(e)))}%`, n6 = (e) => `${Math.max(0, Math.floor(e))}%`;
function r6(e) {
	if (e == null || !Number.isFinite(e)) return "";
	let t = Math.max(0, e);
	return t < 10 ? `${t.toFixed(1)}%` : `${Math.round(t)}%`;
}
var i6 = (e) => `≈ $${e.usd.toFixed(2)}${e.hasUnknownPrice ? "+" : ""}`;
function a6(e, t) {
	let n = (typeof e == "number" ? e : Date.parse(e)) - t;
	return !Number.isFinite(n) || n <= 0 ? "reset" : n >= Y3 ? `${Math.floor(n / Y3)}d ${Math.floor(n % Y3 / J3)}h` : n >= J3 ? `${Math.floor(n / J3)}h ${Math.floor(n % J3 / q3)}m` : n >= q3 ? `${Math.floor(n / q3)}m` : "<1m";
}
function o6(e, t) {
	let n = a6(e, t);
	if (n === "reset") return "now";
	if (n === "<1m") return "less than a minute";
	let r = {
		d: "day",
		h: "hour",
		m: "minute"
	};
	return n.split(" ").map((e) => {
		let t = parseInt(e, 10);
		return `${t} ${r[e.slice(-1)]}${t === 1 ? "" : "s"}`;
	}).join(" ");
}
var s6 = (e) => String(e).padStart(2, "0"), c6 = (e) => `${s6(e.getHours())}:${s6(e.getMinutes())}`, l6 = (e) => {
	let t = new Date(e);
	return t.setHours(0, 0, 0, 0), t.getTime();
}, u6 = (e, t) => Math.round((l6(t) - l6(e)) / Y3);
function d6(e, t) {
	let n = typeof e == "number" ? e : Date.parse(e), r = new Date(n), i = -u6(n, t);
	return i === 0 ? c6(r) : i > 0 && i < 7 ? `${X3[r.getDay()]} ${c6(r)}` : `${Z3[r.getMonth()]} ${r.getDate()} ${c6(r)}`;
}
function f6(e, t) {
	let n = new Date(e), r = u6(e, t);
	return r <= 0 ? c6(n) : r === 1 ? `yesterday ${c6(n)}` : `${Z3[n.getMonth()]} ${n.getDate()} ${c6(n)}`;
}
function p6(e, t) {
	let n = t - e;
	return n < q3 ? "just now" : n < J3 ? `${Math.floor(n / q3)}m ago` : u6(e, t) <= 0 ? `${Math.floor(n / J3)}h ago` : f6(e, t);
}
var m6 = (e) => {
	let t = String(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
};
function h6(e) {
	let t = e.compact.enabled ? e.compact.window : e.context.window;
	return {
		name: e.model.name || e.model.id,
		thinking: e.thinking === !0,
		fast: e.fast === !0,
		...e.effort !== void 0 && e.effort !== "" ? { effort: m6(e.effort) } : {},
		...t > 0 ? { window: e6(t) } : {}
	};
}
function g6(e) {
	if (e === void 0 || !Number.isFinite(e)) return "ok";
	let t = Math.ceil(Math.min(100, Math.max(0, Math.floor(e))) / 10);
	return t <= 2 ? "ok" : t <= 4 ? "warn" : t <= 7 ? "hot" : "crit";
}
// src/web/conversation/status/view.ts
var _6 = 9e5, v6 = {
	five_hour: {
		short: "5h",
		long: "5-hour limit"
	},
	seven_day: {
		short: "wk",
		long: "Weekly limit"
	}
}, y6 = (e) => e in v6;
function b6(e) {
	let t = !e.compact.enabled || e.compact.threshold === null, n = t ? e.context.window : e.compact.threshold, r = e.context.fill !== void 0 && Number.isFinite(e.context.fill), i = r ? Math.min(100, Math.max(0, e.context.fill)) : 0, a = e.context.tokens === void 0 ? void 0 : `${$3(e.context.tokens)} of ${$3(n)} tokens`, o = t ? void 0 : `compacts at ${$3(e.compact.threshold)}`, s = a ? t ? `${a}; auto-compact off` : `${a}; ${o}` : "No context reading yet";
	return {
		text: t6(e.context.fill),
		value: i,
		known: r,
		tone: g6(e.context.fill),
		acOff: t,
		title: s,
		used: a,
		compactsAt: o,
		window: `window ${e6(t ? e.context.window : e.compact.window)}`,
		modelWindow: `model window ${$3(e.context.window)}`
	};
}
function x6(e, t) {
	let n = v6[e.kind], r = !!e.resetsAt && a6(e.resetsAt, t) === "reset", i = r ? 0 : Math.min(100, Math.max(0, e.percentUsed)), a = typeof e.share == "number" && Number.isFinite(e.share), o = !r && a && e.share > 0 ? Math.min(i, e.share) : void 0, s = e.resetsAt && !r ? a6(e.resetsAt, t) : void 0, c = r ? "reset" : n6(e.percentUsed), l = !r && t - e.readAt > 9e5, u = p6(e.readAt, t), d = r ? "" : r6(e.share), f = r ? `${n.long}: the window has reset` : `${n.long} ${c}${d ? `, this session ${d}` : ""}${s ? `; resets ${d6(e.resetsAt, t)} (in ${s})` : ""}; read ${u}`;
	return {
		kind: e.kind,
		short: n.short,
		long: n.long,
		text: c,
		reset: r,
		value: i,
		...o === void 0 ? {} : { own: o },
		share: d,
		shareKnown: a && !r,
		...s && Math.floor(e.percentUsed) >= 80 ? { countdown: s } : {},
		...s ? {
			left: s,
			resetsAt: d6(e.resetsAt, t)
		} : {},
		read: u,
		muted: l,
		title: f
	};
}
function S6(e, t, n) {
	let r = b6(e), i = [], a = [];
	for (let n of Object.keys(v6)) {
		let r = e.limits.find((e) => e.kind === n);
		r && i.push(x6(r, t));
	}
	for (let n of e.limits) y6(n.kind) || a.push({
		kind: n.kind,
		text: n6(n.percentUsed),
		read: p6(n.readAt, t),
		muted: t - n.readAt > _6
	});
	let o = e.cost ? {
		text: i6(e.cost),
		partly: !!e.cost.hasUnknownPrice
	} : void 0, s = h6(e), c = !n && t - e.at > 9e5, l = f6(e.at, t), u = [`${s.name}${s.effort ? `, ${s.effort}` : ""}.`];
	u.push(r.known ? `Context ${r.text} of ${r.acOff ? "the model window, auto-compact off" : "the auto-compact point"}.` : "Context not known yet.");
	for (let n of i) u.push(n.reset ? `${n.long} has reset.` : `${n.long} ${n.text}${n.share ? `, this session ${n.share}` : ""}${n.countdown ? `, resets in ${o6(e.limits.find((e) => e.kind === n.kind).resetsAt, t)}` : ""}.`);
	let d = !i.length && o ? o.text : void 0;
	return d && u.push(`Cost about $${e.cost.usd.toFixed(2)}${o.partly ? " or more" : ""}.`), c && u.push(`As of ${l}.`), u.push("Opens the status details."), {
		model: s,
		modelId: e.model.id,
		context: r,
		limits: i,
		others: a,
		...d ? { stripCost: d } : {},
		...o ? { cost: o } : {},
		...e.email ? { email: e.email } : {},
		...e.worktree ? { worktree: { ...e.worktree } } : {},
		muted: c,
		asOf: l,
		summary: u.join(" ")
	};
}
function C6() {
	let e;
	return { next(t, n) {
		let r = S6(t, n, !0), i = /* @__PURE__ */ new Map(), a = [];
		i.set("context", r.context.known && r.context.value >= 90);
		for (let e of r.limits) i.set(e.kind, !e.reset && e.value >= 90);
		if (e) {
			i.get("context") && !e.get("context") && a.push(`Context at ${r.context.text} of ${r.context.acOff ? "the model window" : "the auto-compact point"}`);
			for (let o of r.limits) {
				if (!i.get(o.kind) || e.get(o.kind)) continue;
				let r = t.limits.find((e) => e.kind === o.kind);
				a.push(`${o.long} at ${o.text}${r.resetsAt ? `, resets in ${o6(r.resetsAt, n)}` : ""}`);
			}
		}
		return e = i, a.length ? a.join(". ") + "." : "";
	} };
}
// src/web/conversation/status/StatusStrip.tsx
var w6 = /*#__PURE__*/ V("<span class=\"st-tag st-tf\">Thinking"), T6 = /*#__PURE__*/ V("<span class=\"st-tag st-tf\">Fast"), E6 = /*#__PURE__*/ V("<span class=\"st-tag st-effort\"data-testid=status-effort>"), D6 = /*#__PURE__*/ V("<span class=\"st-tag st-win\">"), O6 = /*#__PURE__*/ V("<span class=st-acoff data-testid=status-acoff>AC off"), k6 = /*#__PURE__*/ V("<span class=\"st-part st-cost\"data-testid=status-cost title=\"Estimated cost of this session\">"), A6 = /*#__PURE__*/ V("<span class=\"st-part st-wt\"data-testid=status-worktree>⑂ "), j6 = /*#__PURE__*/ V("<span class=\"st-part st-email\"data-testid=status-email>"), M6 = /*#__PURE__*/ V("<span class=\"st-part st-asof\"data-testid=status-asof>as of "), N6 = /*#__PURE__*/ V("<div class=status-strip role=group aria-label=\"Session status\"data-testid=status-strip><div class=st-inner><div class=st-row><button type=button class=st-model data-testid=status-model><span class=st-name data-testid=status-model-name></span></button><button type=button class=st-main data-testid=status-open aria-haspopup=dialog><span class=\"st-part st-ctx\"data-testid=status-context><span data-testid=status-context-pct></span></span><span class=st-chev aria-hidden=true>›</span></button></div></div><div class=sr-only role=status aria-live=polite data-testid=status-live>"), P6 = /*#__PURE__*/ V("<span class=st-share>· <!> here"), F6 = /*#__PURE__*/ V("<span class=st-cd>"), I6 = /*#__PURE__*/ V("<span class=\"st-part st-lim\"><span class=st-k></span> <span class=\"st-pct st-lim-pct\">");
function L6(e) {
	return I(R, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return I(z6, { get session() {
				return e.session;
			} });
		}
	});
}
var R6 = (e) => e.preventDefault();
function z6(e) {
	let t = Xn(), n = () => t() === "phone", r = b3(), i = () => !!e.session.state.index?.working, a = D(() => S6(e.session.state.sessionStatus, r(), i())), o, s, c, l, u = C6(), [d, f] = C("");
	E(j(() => JSON.stringify(e.session.state.sessionStatus), () => {
		let t = e.session.state.sessionStatus;
		if (!t) return;
		let n = u.next(t, Date.now());
		n && f(n);
	}));
	let p = () => n() && (Uh() || Mg() || !!J() || un() || !!Ta());
	E(() => {
		p() && Tn() && En(!1);
	});
	let m = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--status-h", `${o?.offsetHeight ?? 0}px`), _n() && Hn();
	});
	M(() => m.observe(o)), N(() => {
		m.disconnect(), document.documentElement.style.removeProperty("--status-h"), En(!1);
	});
	let h = () => En(!Tn()), g = () => !n() && !!Dn() && (Dn().available?.() ?? !0), _ = () => {
		let e = Dn();
		if (g() && e) {
			if (e.isOpen?.()) return void e.close?.();
			if (e.open(l)) {
				En(!1);
				return;
			}
		}
		h();
	}, v = () => {
		let e = a().model;
		return `Model: ${e.name}${e.effort ? `, ${e.effort}` : ""}`;
	};
	return (() => {
		var e = N6(), t = e.firstChild, n = t.firstChild.firstChild, r = n.firstChild, i = n.nextSibling, u = i.firstChild, f = u.firstChild, m = u.nextSibling, y = t.nextSibling, b = o;
		typeof b == "function" ? G(b, e) : o = e;
		var x = s;
		typeof x == "function" ? G(x, t) : s = t, n.$$click = _, n.$$mousedown = R6, n.$$pointerdown = R6;
		var S = l;
		typeof S == "function" ? G(S, n) : l = n, K(r, () => a().model.name), K(n, I(R, {
			get when() {
				return a().model.thinking;
			},
			get children() {
				return w6();
			}
		}), null), K(n, I(R, {
			get when() {
				return a().model.fast;
			},
			get children() {
				return T6();
			}
		}), null), K(n, I(R, {
			get when() {
				return a().model.effort;
			},
			get children() {
				var e = E6();
				return K(e, () => a().model.effort), e;
			}
		}), null), K(n, I(R, {
			get when() {
				return a().model.window;
			},
			get children() {
				var e = D6();
				return K(e, () => a().model.window), e;
			}
		}), null), i.$$click = h, i.$$mousedown = R6, i.$$pointerdown = R6;
		var C = c;
		return typeof C == "function" ? G(C, i) : c = i, U(i, "aria-controls", W3), K(u, I(C3, {
			kind: "context",
			get value() {
				return a().context.value;
			},
			testid: "status-context-meter"
		}), f), K(f, () => a().context.text), K(u, I(R, {
			get when() {
				return a().context.acOff;
			},
			get children() {
				return O6();
			}
		}), null), K(i, I(ze, {
			get each() {
				return a().limits;
			},
			children: (e) => (() => {
				var t = I6(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return K(n, () => e().short), K(t, I(C3, {
					get kind() {
						return e().kind;
					},
					get value() {
						return e().value;
					},
					get own() {
						return e().own;
					},
					get muted() {
						return e().muted;
					},
					get testid() {
						return `status-${e().kind}-meter`;
					}
				}), r), K(r, () => e().text), K(t, I(R, {
					get when() {
						return e().share;
					},
					get children() {
						var t = P6(), n = t.firstChild.nextSibling;
						return n.nextSibling, K(t, () => e().share, n), T(() => U(t, "data-testid", `status-${e().kind}-share`)), t;
					}
				}), null), K(t, I(R, {
					get when() {
						return e().countdown;
					},
					get children() {
						var t = F6();
						return K(t, () => e().countdown), T(() => U(t, "data-testid", `status-${e().kind}-cd`)), t;
					}
				}), null), T((n) => {
					var i = !!e().muted, a = !!e().countdown, o = !!e().reset, s = e().kind, c = e().title, l = `status-${e().kind}`, u = `status-${e().kind}-pct`;
					return i !== n.e && t.classList.toggle("muted", n.e = i), a !== n.t && t.classList.toggle("st-has-cd", n.t = a), o !== n.a && t.classList.toggle("reset", n.a = o), s !== n.o && U(t, "data-kind", n.o = s), c !== n.i && U(t, "title", n.i = c), l !== n.n && U(t, "data-testid", n.n = l), u !== n.s && U(r, "data-testid", n.s = u), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0,
					s: void 0
				}), t;
			})()
		}), m), K(i, I(R, {
			get when() {
				return a().stripCost;
			},
			get children() {
				var e = k6();
				return K(e, () => a().stripCost), e;
			}
		}), m), K(i, I(R, {
			get when() {
				return a().worktree;
			},
			get children() {
				var e = A6();
				return e.firstChild, K(e, () => a().worktree.name, null), T(() => U(e, "title", `Worktree ${a().worktree.path}${a().worktree.branch ? ` on ${a().worktree.branch}` : ""}`)), e;
			}
		}), m), K(i, I(R, {
			get when() {
				return a().email;
			},
			get children() {
				var e = j6();
				return K(e, () => a().email), T(() => U(e, "title", `Signed in as ${a().email}`)), e;
			}
		}), m), K(i, I(R, {
			get when() {
				return a().muted;
			},
			get children() {
				var e = M6();
				return e.firstChild, K(e, () => a().asOf, null), e;
			}
		}), m), K(y, d), K(e, I(R, {
			get when() {
				return B(() => !!Tn())() && !p();
			},
			get children() {
				return I(K3, {
					view: a,
					anchor: () => s,
					toggle: () => c
				});
			}
		}), null), T((t) => {
			var r = !!a().muted, o = !!p(), s = !!(a().context.acOff || a().limits.some((e) => !!e.countdown)), c = `${[
				a().model.name,
				a().model.thinking && "Thinking",
				a().model.fast && "Fast",
				a().model.effort,
				a().model.window
			].filter(Boolean).join(" · ")} — model of the last request (${a().modelId})`, l = g() ? `${v()}. Change…` : `${v()}. Opens the status details.`, d = g() ? "menu" : "dialog", m = g() ? !!Dn()?.isOpen?.() : Tn(), h = a().summary, _ = Tn(), y = a().context.title, b = `st-pct tone-${a().context.tone}`;
			return r !== t.e && e.classList.toggle("muted", t.e = r), o !== t.t && e.classList.toggle("st-yield", t.t = o), s !== t.a && e.classList.toggle("st-tight", t.a = s), c !== t.o && U(n, "title", t.o = c), l !== t.i && U(n, "aria-label", t.i = l), d !== t.n && U(n, "aria-haspopup", t.n = d), m !== t.s && U(n, "aria-expanded", t.s = m), h !== t.h && U(i, "aria-label", t.h = h), _ !== t.r && U(i, "aria-expanded", t.r = _), y !== t.d && U(u, "title", t.d = y), b !== t.l && $e(f, t.l = b), t;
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
			l: void 0
		}), e;
	})();
}
H([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/DropTarget.tsx
var B6 = /*#__PURE__*/ V("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function V6() {
	let [e, t] = C(!1), n = () => ug() && oh();
	return M(() => {
		let e = 0, r = (r) => {
			hy(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			hy(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			hy(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!hy(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = _y(r.dataTransfer);
			(i.length || a.length) && (Eh(i, { folders: a }), Og());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), N(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), I(R, {
		get when() {
			return B(() => !!e())() && n();
		},
		get children() {
			return B6();
		}
	});
}
// src/web/conversation/phone/PhoneHeader.tsx
var H6 = /*#__PURE__*/ V("<button type=button class=\"btn btn-text ph-action\">"), U6 = /*#__PURE__*/ V("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), W6 = /*#__PURE__*/ V("<span class=updated data-testid=conn>offline, reconnecting…"), G6 = /*#__PURE__*/ V("<div class=ph-meta data-testid=meta>"), K6 = /*#__PURE__*/ V("<button type=button class=\"btn btn-text\"data-testid=review-btn><span aria-hidden=true>±</span><span>Review changes"), q6 = /*#__PURE__*/ V("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), J6 = /*#__PURE__*/ V("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function Y6(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = C(!1);
	E(() => {
		Nn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => qn().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = H6();
		return W(t, "click", e.onClick, !0), K(t, () => e.label), T((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && U(t, "title", n.e = r), i !== n.t && U(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var l = J6(), u = l.firstChild, d = u.firstChild, f = d.firstChild, p = f.nextSibling, m = p.nextSibling, h = m.nextSibling;
		return K(d, I(L, {
			get each() {
				return o("start");
			},
			children: s
		}), f), f.$$click = () => en(!$t()), K(f, I(Zo, {})), K(p, r), W(m, "click", Bi, !0), K(m, I(ts, {})), K(d, I(R, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = U6(), n = e.firstChild;
				return W(e, "click", mn, !0), K(e, I(es, {}), n), K(n, () => t().files.length), T(() => e.classList.toggle("active", !!fn())), e;
			}
		}), h), K(d, I(L, {
			get each() {
				return o("end");
			},
			children: s
		}), h), h.$$click = () => a(!i()), K(u, I(R, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = G6();
				return K(e, I(R, {
					get when() {
						return n()?.branch;
					},
					children: (e) => I(Ns, {
						cls: "meta-branch",
						get icon() {
							return I(os, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return B(() => !!n().repoUrl)() ? Ps(n().repoUrl, e()) : void 0;
						}
					})
				}), null), K(e, I(R, {
					get when() {
						return B(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => I(Ns, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return I(ss, {});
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
				}), null), K(e, I(R, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return W6();
					}
				}), null), e;
			}
		}), null), K(u, I(R, {
			get when() {
				return i();
			},
			get children() {
				var t = q6(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return K(t, I(R, {
					get when() {
						return ka(e.session.state);
					},
					get children() {
						var e = K6();
						return e.$$click = () => {
							a(!1), pn(!1), en(!1), Aa();
						}, e;
					}
				}), n), n.$$click = () => {
					ln(), a(!1);
				}, K(n, () => tn() ? "Collapse tool calls" : "Expand tool calls"), r.$$click = () => {
					Fr(), a(!1);
				}, K(r, I(R, {
					get when() {
						return kr() === "dark";
					},
					get fallback() {
						return I(rs, {});
					},
					get children() {
						return I(ns, {});
					}
				}), i), K(i, () => kr() === "dark" ? "Light theme" : "Dark theme"), T(() => n.classList.toggle("active", !!tn())), t;
			}
		}), null), T((e) => {
			var t = !!$t(), n = !!hn(), r = !!i(), a = i();
			return t !== e.e && f.classList.toggle("active", e.e = t), n !== e.t && m.classList.toggle("active", e.t = n), r !== e.a && h.classList.toggle("active", e.a = r), a !== e.o && U(h, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), l;
	})();
}
H(["click"]);
// src/web/conversation/App.tsx
var X6 = /*#__PURE__*/ V("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function Z6(e) {
	let t = Xn(), n = () => t() === "phone";
	return E(() => {
		Y().classList.toggle("turns-open", $t());
	}), E(() => {
		Y().classList.toggle("files-pinned", fn());
	}), E(() => {
		Y().classList.toggle("file-open", !!J()), J() && zi();
	}), N(() => Y().classList.remove("turns-open", "files-pinned", "file-open")), N(ef), xa(e.session, St()), M(() => N(n() ? q2() : B1(e.session))), E(() => {
		n() && J() && (pn(!1), en(!1));
	}), [
		I(R, {
			get when() {
				return n();
			},
			get fallback() {
				return I(Fs, { get session() {
					return e.session;
				} });
			},
			get children() {
				return I(Y6, { get session() {
					return e.session;
				} });
			}
		}),
		I(Jp, { get session() {
			return e.session;
		} }),
		I(R, {
			get when() {
				return B(() => !!n())() && ($t() || fn());
			},
			get children() {
				var e = X6();
				return e.$$click = () => {
					en(!1), pn(!1);
				}, e;
			}
		}),
		I(fm, {}),
		I(r2, { get session() {
			return e.session;
		} }),
		I(s2, { get session() {
			return e.session;
		} }),
		I(R, {
			get when() {
				return n();
			},
			get fallback() {
				return I(U2, { get session() {
					return e.session;
				} });
			},
			get children() {
				return I(v4, { get session() {
					return e.session;
				} });
			}
		}),
		I(Wp, { get session() {
			return e.session;
		} }),
		I(L6, { get session() {
			return e.session;
		} }),
		I(By, { get session() {
			return e.session;
		} }),
		I(m3, { get session() {
			return e.session;
		} }),
		I($f, {}),
		I(R, {
			get when() {
				return !n();
			},
			get children() {
				return I(V6, {});
			}
		})
	];
}
H(["click"]);
// src/web/conversation/data/controls.ts
function Q6(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = $6(e), r = $6(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var $6 = (e) => e.epoch ?? e.state?.epoch;
function eb(e, t) {
	return e?.available ? Q6(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function tb(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !yt.includes(e)) return;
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
var nb = { state: "unloaded" }, rb = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function ib(e, t = {}) {
	let n = t.transport ?? Et(e), r = t.maxConcurrent ?? 6, [i, a] = Gt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: [],
		controls: null,
		protocol: null,
		sessionStatus: null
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
					g || _.get(e) !== r || (i.turns[e]?.state === "data" ? C(e, !1) : a("turns", e, nb));
				}, 2e3);
			} finally {
				y--, b();
			}
		}), b();
	}
	let C = (e, t) => a("turns", e, Qt((e) => {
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
		if (a("queued", Yt(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, j = (e) => {
		let t = Q6(i.controls, e);
		t !== i.controls && a("controls", Yt(t));
	}, M = (e) => {
		a("sessionStatus", Yt(e));
	}, N = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, status: s, ...c } = e;
		if (s && M(s), e.protocol && a("protocol", { ...e.protocol }), o && j(o), r && a("queued", Yt(r, { key: "id" })), n) for (let e of n) ee(e);
		t && a("prompt", t);
		let l = i.index?.turns.length;
		k(() => {
			a("index", Yt(c, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = c.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (_.set(t, (_.get(t) ?? 0) + 1), a("turns", t, nb)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && T(t);
			}
		});
		let u = c.turns.at(-1);
		if (u && !u.sealed && (i.turns[u.n]?.state ?? "unloaded") === "unloaded" && w(u.n), l !== void 0 && c.turns.length > l) for (let e of m) e({
			n: c.turns.length,
			live: !1,
			added: c.turns.length - l
		});
	}, P = ({ n: e }) => {
		T(e);
		for (let t of m) t({
			n: e,
			live: !1,
			added: 0
		});
	}, F = (e) => {
		let t = i.turns[e.n], n = rb(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - rb(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? T(e.n) : k(() => {
				a("turns", e.n, Qt((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && S(e.n, void 0);
		for (let t of m) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, te;
	async function ne(e = 0) {
		if (!g) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (g || (N(r), g)) return;
			h = tb(n, {
				since: r.seq,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => a("status", e),
				handlers: {
					index: N,
					turn: P,
					live: F,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: D,
					prompt: (e) => a("prompt", e),
					ask: ee,
					"ask-done": O,
					queue: A,
					controls: j,
					worktree: () => p.forEach((e) => e()),
					status: M
				}
			});
		} catch (t) {
			if (g) return;
			a("status", t.message === "missing" ? "missing" : "offline"), te = setTimeout(() => void ne(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return ne(), {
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
			}), () => i.turns[t()] ?? nb;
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
			let t = eb(i.controls, e);
			t && t !== i.controls && a("controls", Yt(t));
		},
		close() {
			g = !0, clearTimeout(te), h?.close();
		}
	};
}
function ab(e, t) {
	return x((n) => {
		let r = ib(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function ob(e) {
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
function sb(e) {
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
				let c = new TextDecoder(), l = ob((e, t, r) => {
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
var cb = /*#__PURE__*/ V("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), lb = _t.major, ub;
function db() {
	return cb();
}
var fb = (e) => !e || e.major === lb;
function pb(e) {
	let [t, n] = C("pending");
	E(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (fb(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: lb
		});
	});
	let r = e.options.on ?? {};
	return E(j([q, bn], ([e, t]) => r.turn?.(e, t))), E(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: Y4(e)
		}));
		r.ask?.(t);
	}), E(j(() => mg() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), E(j(() => e.session.state.status, (e) => r.status?.(e))), I(Be, { get children() {
		return [I(z, {
			get when() {
				return t() === "update";
			},
			get children() {
				return I(db, {});
			}
		}), I(z, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return I(xt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return I(er, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return I(Z6, { get session() {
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
function mb(e, t) {
	if (ub) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Pn(!0), Fn(e), Or(e), Rn(), Jn(t.actions ?? []), Vr(), t.theme ? Kr(t.theme) : Pr();
	let r = ab(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Xe(() => I(pb, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, ub = void 0, i(), r.close(), jc(), Ic(), Bn(void 0), jg(), m1(), Rn(), Jn([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--status-h",
			"--header-h",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "review-open", "mmd-locked"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		Fn(void 0), Pn(!1), Or(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return ub = o, Object.assign(o, {
		unmount: o,
		openAsk: e_
	});
}
export { yt as SSE_NAMES, lb as SUPPORTED_PROTOCOL_MAJOR, sb as fetchEvents, mb as mountConversation };
