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
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = typeof Proxy == "function", s = Symbol("solid-track"), c = { equals: i }, l = null, u = pe, d = 1, f = 2, p = {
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
		return z(s, !0);
	} finally {
		_ = n, h = r;
	}
}
function S(e) {
	return () => j(() => ve(e));
}
function C(e, t) {
	t = t ? Object.assign({}, c, t) : c;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [oe.bind(n), (e) => (typeof e == "function" && (e = g && g.running && g.sources.has(n) ? e(n.tValue) : e(n.value)), se(n, e))];
}
function w(e, t, n) {
	ce(ue(e, t, !0, d));
}
function T(e, t, n) {
	ce(ue(e, t, !1, d));
}
function E(e, t, n) {
	u = me;
	let r = ue(e, t, !1, d), i = ie && R(ie);
	i && (r.suspense = i), n && n.render || (r.user = !0), y ? y.push(r) : ce(r);
}
function D(e, t, n) {
	n = n ? Object.assign({}, c, n) : c;
	let r = ue(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, ce(r), oe.bind(r);
}
function O(e) {
	return e && typeof e == "object" && "then" in e;
}
function k(e, n, r) {
	let i, a, o;
	typeof n == "function" ? (i = e, a = n, o = r || {}) : (i = !0, a = e, o = n || {});
	let s = null, c = m, l = null, u = !1, d = !1, f = "initialValue" in o, p = typeof i == "function" && D(i), v = /* @__PURE__ */ new Set(), [y, b] = (o.storage || C)(o.initialValue), [x, S] = C(void 0), [T, E] = C(void 0, { equals: !1 }), [k, A] = C(f ? "ready" : "unresolved");
	h && P(() => {
		for (let e of v.keys()) e.decrement();
		v.clear(), g && s && g.promises.delete(s), s = null;
	}), t.context && (l = t.getNextContextId(), o.ssrLoadFrom === "initial" ? c = o.initialValue : t.load && t.has(l) && (c = t.load(l)));
	function M(e, t, n, r) {
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = m, g && e && u ? (g.promises.delete(e), u = !1, z(() => {
			g.running = !0, N(t, n);
		}, !1)) : N(t, n)), t;
	}
	function N(e, t) {
		z(() => {
			t === void 0 && b(() => e), A(t === void 0 ? f ? "ready" : "unresolved" : "errored"), S(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function F() {
		let e = ie && R(ie), t = y(), n = x();
		if (n !== void 0 && !s) throw n;
		return _ && !_.user && e && w(() => {
			T(), s && (e.resolved && g && u ? g.promises.add(s) : v.has(e) || (e.increment(), v.add(e)));
		}), t;
	}
	function I(e = !0) {
		if (e !== !1 && d) return;
		d = !1;
		let t = p ? p() : i;
		if (u = g && g.running, t == null || t === !1) {
			M(s, j(y));
			return;
		}
		g && s && g.promises.delete(s);
		let n, r = c === m ? j(() => {
			try {
				return a(t, {
					value: y(),
					refetching: e
				});
			} catch (e) {
				n = e;
			}
		}) : c;
		if (n !== void 0) M(s, void 0, be(n), t);
		else return O(r) ? (s = r, "v" in r ? (r.s === 1 ? M(s, r.v, void 0, t) : M(s, void 0, be(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), z(() => {
			A(f ? "refreshing" : "pending"), E();
		}, !1), r.then((e) => M(r, e, void 0, t), (e) => M(r, void 0, be(e), t)))) : (M(s, r, void 0, t), r);
	}
	Object.defineProperties(F, {
		state: { get: () => k() },
		error: { get: () => x() },
		loading: { get() {
			let e = k();
			return e === "pending" || e === "refreshing";
		} },
		latest: { get() {
			if (!f) return F();
			let e = x();
			if (e && !s) throw e;
			return y();
		} }
	});
	let L = h;
	return p ? w(() => (L = h, I(!1))) : I(!1), [F, {
		refetch: (e) => ee(L, () => I(e)),
		mutate: b
	}];
}
function A(e) {
	return z(e, !1);
}
function j(e) {
	if (_ === null) return e();
	let t = _;
	_ = null;
	try {
		return e();
	} finally {
		_ = t;
	}
}
function M(e, t, n) {
	let r = Array.isArray(e), i, a = n && n.defer;
	return (n) => {
		let o;
		if (r) {
			o = Array(e.length);
			for (let t = 0; t < e.length; t++) o[t] = e[t]();
		} else o = e();
		if (a) return a = !1, n;
		let s = j(() => t(o, i, n));
		return i = o, s;
	};
}
function N(e) {
	E(() => j(e));
}
function P(e) {
	return h === null || (h.cleanups === null ? h.cleanups = [e] : h.cleanups.push(e)), e;
}
function F() {
	return _;
}
function I() {
	return h;
}
function ee(e, t) {
	let n = h, r = _;
	h = e, _ = null;
	try {
		return z(t, !0);
	} catch (e) {
		Se(e);
	} finally {
		h = n, _ = r;
	}
}
var [L, te] = /*@__PURE__*/ C(!1);
function ne(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: we(n),
		defaultValue: e
	};
}
function R(e) {
	let t;
	return h && h.context && (t = h.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function re(e) {
	let t = D(e), n = D(() => Ce(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var ie;
function ae(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function oe() {
	let e = g && g.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === d) ce(this);
		else {
			let e = v;
			v = null, z(() => he(this), !1), v = e;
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
			if (e) this.observerSlots && this.observerSlots.length === e.length || ae(this), e.push(_), this.observerSlots.push(_.sources.length - 1);
			else {
				let e = [_], t = [_.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && g.sources.has(this) ? this.tValue : this.value;
}
function se(e, t, n) {
	let r = g && g.running && g.sources.has(e) ? e.tValue : e.value;
	if (!e.comparator || !e.comparator(r, t)) {
		if (g) {
			let r = g.running;
			(r || !n && g.sources.has(e)) && (g.sources.add(e), e.tValue = t), r || (e.value = t);
		} else e.value = t;
		e.observers && e.observers.length && z(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = g && g.running;
				r && g.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? v.push(n) : y.push(n), n.observers && ge(n)), r ? n.tState = d : n.state = d);
			}
			if (v.length > 1e6) throw v = [], Error();
		}, !1);
	}
	return t;
}
function ce(e) {
	if (!e.fn) return;
	ve(e, !0);
	let t = b;
	le(e, g && g.running && g.sources.has(e) ? e.tValue : e.value, t), g && !g.running && g.sources.has(e) && queueMicrotask(() => {
		z(() => {
			g && (g.running = !0), _ = h = e, le(e, e.tValue, t), _ = h = null;
		}, !1);
	});
}
function le(e, t, n) {
	let r, i = h, a = _;
	_ = h = e;
	try {
		r = e.fn(t);
	} catch (t) {
		return e.pure && (g && g.running ? (e.tState = d, e.tOwned && e.tOwned.forEach((e) => ve(e)), e.tOwned = void 0) : (e.state = d, e.owned && e.owned.forEach((e) => ve(e)), e.owned = null)), e.updatedAt = n + 1, Se(t);
	} finally {
		_ = a, h = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? se(e, r, !0) : g && g.running && e.pure ? (g.sources.has(e) || (e.value = r), g.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
}
function ue(e, t, n, r = d, i) {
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
function de(e) {
	let t = g && g.running;
	if ((t ? e.tState : e.state) === 0) return;
	if ((t ? e.tState : e.state) === f) return he(e);
	if (e.suspense && j(e.suspense.inFallback)) return e.suspense.effects.push(e);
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
		if ((t ? e.tState : e.state) === d) ce(e);
		else if ((t ? e.tState : e.state) === f) {
			let t = v;
			v = null, z(() => he(e, n[0]), !1), v = t;
		}
	}
}
function z(e, t) {
	if (v) return e();
	let n = !1;
	t || (v = []), y ? n = !0 : y = [], b++;
	try {
		let t = e();
		return fe(n), t;
	} catch (e) {
		n || (y = null), v = null, Se(e);
	}
}
function fe(e) {
	if (v &&= (pe(v), null), e) return;
	let t;
	if (g) {
		if (!g.promises.size && !g.queue.size) {
			let e = g.sources, n = g.disposed;
			y.push.apply(y, g.effects), t = g.resolve;
			for (let e of y) "tState" in e && (e.state = e.tState), delete e.tState;
			g = null, z(() => {
				for (let e of n) ve(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) ve(t.owned[e]);
					t.tOwned && (t.owned = t.tOwned), delete t.tValue, delete t.tOwned, t.tState = 0;
				}
				te(!1);
			}, !1);
		} else if (g.running) {
			g.running = !1, g.effects.push.apply(g.effects, y), y = null, te(!0);
			return;
		}
	}
	let n = y;
	y = null, n.length && z(() => u(n), !1), t && t();
}
function pe(e) {
	for (let t = 0; t < e.length; t++) de(e[t]);
}
function me(e) {
	let n, i = 0;
	for (n = 0; n < e.length; n++) {
		let t = e[n];
		t.user ? e[i++] = t : de(t);
	}
	if (t.context) {
		if (t.count) {
			t.effects ||= [], t.effects.push(...e.slice(0, i));
			return;
		}
		r();
	}
	for (t.effects && (t.done || !t.count) && (e = [...t.effects, ...e], i += t.effects.length, delete t.effects), n = 0; n < i; n++) de(e[n]);
}
function he(e, t) {
	let n = g && g.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === d ? i !== t && (!i.updatedAt || i.updatedAt < b) && de(i) : e === f && he(i, t);
		}
	}
}
function ge(e) {
	let t = g && g.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = f : r.state = f, r.pure ? v.push(r) : y.push(r), r.observers && ge(r));
	}
}
function _e(e) {
	g && g.sources.has(e) && (g.sources.delete(e), delete e.tValue);
}
function ve(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || ae(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !g || _e(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) ve(e.tOwned[n]);
		delete e.tOwned;
	}
	if (g && g.running && e.pure) ye(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) ve(e.owned[n]);
		e.owned = null;
	}
	if (t || _e(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	g && g.running ? e.tState = 0 : e.state = 0;
}
function ye(e, t) {
	if (t || (e.tState = 0, g.disposed.add(e), _e(e)), e.owned) for (let t = 0; t < e.owned.length; t++) ye(e.owned[t]);
}
function be(e) {
	return e instanceof Error ? e : Error(typeof e == "string" ? e : "Unknown error", { cause: e });
}
function xe(e, t, n) {
	try {
		for (let n of t) n(e);
	} catch (e) {
		Se(e, n && n.owner || null);
	}
}
function Se(e, t = h) {
	let n = l && t && t.context && t.context[l], r = be(e);
	if (!n) throw r;
	y ? y.push({
		fn() {
			xe(r, n, t);
		},
		state: d
	}) : xe(r, n, t);
}
function Ce(e) {
	if (typeof e == "function" && !e.length) return Ce(e());
	if (Array.isArray(e)) {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = Ce(e[n]);
			if (Array.isArray(r)) {
				if (r.length < 32768) t.push.apply(t, r);
				else for (let e = 0; e < r.length; e++) t.push(r[e]);
			} else t.push(r);
		}
		return t;
	}
	return e;
}
function we(e, t) {
	return function(t) {
		let n;
		return T(() => n = j(() => (h.context = {
			...h.context,
			[e]: t.value
		}, re(() => t.children))), void 0), n;
	};
}
var Te = Symbol("fallback");
function Ee(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function De(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0, c = t.length > 1 ? [] : null;
	return P(() => Ee(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[s], j(() => {
			let e, t, s, m, h, g, _, v, y;
			if (u === 0) o !== 0 && (Ee(a), a = [], r = [], i = [], o = 0, c &&= []), n.fallback && (r = [Te], i[0] = x((e) => (a[0] = e, n.fallback())), o = 1);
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
function Oe(e, t, n = {}) {
	let r = [], i = [], a = [], o = [], c = 0, l;
	return P(() => Ee(a)), () => {
		let u = e() || [], d = u.length;
		return u[s], j(() => {
			if (d === 0) return c !== 0 && (Ee(a), a = [], r = [], i = [], c = 0, o = []), n.fallback && (r = [Te], i[0] = x((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === Te && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? o[l](() => u[l]) : l >= r.length && (i[l] = x(f));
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
function B(e, t) {
	return j(() => e(t || {}));
}
function ke() {
	return !0;
}
var Ae = {
	get(e, t, n) {
		return t === a ? n : e.get(t);
	},
	has(e, t) {
		return t === a || e.has(t);
	},
	set: ke,
	deleteProperty: ke,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: ke,
			deleteProperty: ke
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function je(e) {
	return (e = typeof e == "function" ? e() : e) ? e : {};
}
function Me() {
	for (let e = 0, t = this.length; e < t; ++e) {
		let t = this[e]();
		if (t !== void 0) return t;
	}
}
function Ne(...e) {
	let t = !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t ||= !!r && a in r, e[n] = typeof r == "function" ? (t = !0, D(r)) : r;
	}
	if (o && t) return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = je(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in je(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(je(e[n])));
			return [...new Set(t)];
		}
	}, Ae);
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
				get: Me.bind(n[t] = [o.get.bind(i)])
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
function Pe(e, ...t) {
	let n = t.length;
	if (o && a in e) {
		let r = n > 1 ? t.flat() : t[0], i = /* @__PURE__ */ new Set(), a = t.map((t) => {
			let n = t.filter((e) => !i.has(e) && (i.add(e), !0));
			return new Proxy({
				get(t) {
					return n.includes(t) ? e[t] : void 0;
				},
				has(t) {
					return n.includes(t) && t in e;
				},
				keys() {
					return n.filter((t) => t in e);
				}
			}, Ae);
		});
		return a.push(new Proxy({
			get(t) {
				return r.includes(t) ? void 0 : e[t];
			},
			has(t) {
				return !r.includes(t) && t in e;
			},
			keys() {
				return Object.keys(e).filter((e) => !r.includes(e));
			}
		}, Ae)), a;
	}
	let r = [];
	for (let e = 0; e <= n; e++) r[e] = {};
	for (let i of Object.getOwnPropertyNames(e)) {
		let a = n;
		for (let e = 0; e < t.length; e++) if (t[e].includes(i)) {
			a = e;
			break;
		}
		let o = Object.getOwnPropertyDescriptor(e, i);
		!o.get && !o.set && o.enumerable && o.writable && o.configurable ? r[a][i] = o.value : Object.defineProperty(r[a], i, o);
	}
	return r;
}
var Fe = 0;
function Ie() {
	return t.context ? t.getNextContextId() : `cl-${Fe++}`;
}
var Le = (e) => `Stale read from <${e}>.`;
function V(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(De(() => e.each, e.children, t || void 0));
}
function Re(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(Oe(() => e.each, e.children, t || void 0));
}
function H(e) {
	let t = e.keyed, n = D(() => e.when, void 0, void 0), r = t ? n : D(n, void 0, { equals: (e, t) => !e == !t });
	return D(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? j(() => a(t ? i : () => {
				if (!j(r)) throw Le("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function ze(e) {
	let t = re(() => e.children), n = D(() => {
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
		return typeof o == "function" && o.length > 0 ? j(() => o(a.keyed ? i() : () => {
			if (j(n)()?.[0] !== r) throw Le("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function U(e) {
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
]), Ke = /*#__PURE__*/ new Set(/* @__PURE__ */ "altGlyph.altGlyphDef.altGlyphItem.animate.animateColor.animateMotion.animateTransform.circle.clipPath.color-profile.cursor.defs.desc.ellipse.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feDropShadow.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.filter.font.font-face.font-face-format.font-face-name.font-face-src.font-face-uri.foreignObject.g.glyph.glyphRef.hkern.image.line.linearGradient.marker.mask.metadata.missing-glyph.mpath.path.pattern.polygon.polyline.radialGradient.rect.set.stop.svg.switch.symbol.text.textPath.tref.tspan.use.view.vkern".split(".")), qe = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, W = (e) => D(() => e());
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
		i = r, t === document ? e() : X(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function G(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => j(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function K(e, t = window.document) {
	let n = t[Ye] || (t[Ye] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, ut));
	}
}
function q(e, t, n) {
	ot(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Ze(e, t, n, r) {
	ot(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function Qe(e, t, n) {
	ot(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function $e(e, t) {
	ot(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function J(e, t, n, r) {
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
		r && r !== "undefined" && !t[r] && (ct(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (ct(e, i, !0), n[i] = o);
	}
	return n;
}
function tt(e, t, n) {
	if (!t) return n ? q(e, "style") : t;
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
	return r || T(() => i.children = dt(e, t.children, i.children)), T(() => typeof t.ref == "function" && Y(t.ref, e)), T(() => it(e, t, n, !0, i, !0)), i;
}
function Y(e, t, n) {
	return j(() => e(t, n));
}
function X(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return dt(e, t, r, n);
	T((r) => dt(e, t(), r, n), r);
}
function it(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = lt(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || dt(e, t.children) : i[o] = lt(e, o, t[o], i[o], n, a, t);
}
function at(e) {
	let n, r;
	return !ot() || !(n = t.registry.get(r = ht())) ? e() : (t.completed && t.completed.add(n), t.registry.delete(r), n);
}
function ot(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function st(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function ct(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function lt(e, t, n, r, i, a, o) {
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
		let i = t.slice(2).toLowerCase(), a = Ge.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (J(e, i, n, a), a && K([i]));
	} else if (t.slice(0, 5) === "attr:") q(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") Qe(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = Ve.has(t)) || !i && ((u = We(t, e.tagName)) || (c = Be.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (ot(e)) return n;
		t === "class" || t === "className" ? $e(e, n) : s && !c && !l ? e[st(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && qe[t.split(":")[0]];
		r ? Ze(e, r, t, n) : q(e, He[t] || t, n);
	}
	return n;
}
function ut(e) {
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
function dt(e, t, n, r, i) {
	let a = ot(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = mt(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = mt(e, n, r);
	} else if (o === "function") return T(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = dt(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (ft(o, t, n, i)) return T(() => n = dt(e, o, n, r, !0)), () => n;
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
			if (n = mt(e, n, r), s) return n;
		} else c ? n.length === 0 ? pt(e, o, r) : Je(e, n, o) : (n && mt(e), pt(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = mt(e, n, r, t);
			mt(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function ft(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = ft(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = ft(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function pt(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function mt(e, t, n, r) {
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
function ht() {
	return t.getNextContextId();
}
var gt = "http://www.w3.org/2000/svg";
function _t(e, t = !1, n = void 0) {
	return t ? document.createElementNS(gt, e) : document.createElement(e, { is: n });
}
function vt(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = I(), o, s = !!t.context;
	return E(() => {
		s && (I().user = s = !1), o ||= ee(a, () => D(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = C(!1);
			x((n) => X(t, () => e() ? n() : o(), null)), P(() => n(!0));
		} else {
			let i = _t(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), X(a, o), t.appendChild(i), e.ref && e.ref(i), P(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
function yt(e, n) {
	let r = D(e);
	return D(() => {
		let e = r();
		switch (typeof e) {
			case "function": return j(() => e(n));
			case "string":
				let r = Ke.has(e), i = t.context ? at() : _t(e, r, j(() => n.is));
				return rt(i, n, r), i;
		}
	});
}
function bt(e) {
	let [, t] = Pe(e, ["component"]);
	return yt(() => e.component, t);
}
// src/shared/ask-protocol.ts
var xt = {
	major: 1,
	minor: 5
}, St = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], Ct = [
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
	"status",
	"agent",
	"agents"
], wt = ne(), Tt = wt.Provider;
function Et() {
	let e = R(wt);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
var Dt = () => new DOMException("The upload was aborted.", "AbortError");
function Ot(e) {
	let t = new Headers();
	for (let n of e.trim().split(/[\r\n]+/)) {
		let e = n.indexOf(":");
		if (e > 0) try {
			t.append(n.slice(0, e).trim(), n.slice(e + 1).trim());
		} catch {}
	}
	return t;
}
function kt(e, t, n, r = {}, i = {}) {
	return new Promise((a, o) => {
		if (r.signal?.aborted) return o(Dt());
		let s = new e(), c = () => s.abort(), l = () => r.signal?.removeEventListener("abort", c);
		s.open("POST", t), s.withCredentials = !1;
		for (let [e, t] of Object.entries(i)) s.setRequestHeader(e, t);
		n.type && s.setRequestHeader("content-type", n.type), s.responseType = "text", s.upload.onprogress = (e) => r.onProgress?.(e.loaded, e.lengthComputable ? e.total : n.size), s.onload = () => {
			l();
			let e = s.status >= 200 && s.status <= 599 ? s.status : 500;
			a(new Response(e === 204 || e === 205 || e === 304 ? null : s.responseText, {
				status: e,
				statusText: s.statusText,
				headers: Ot(s.getAllResponseHeaders())
			}));
		}, s.onerror = () => {
			l(), o(/* @__PURE__ */ TypeError("The upload failed: the viewer is not reachable."));
		}, s.ontimeout = s.onerror, s.onabort = () => {
			l(), o(Dt());
		}, r.signal?.addEventListener("abort", c, { once: !0 }), s.send(n);
	});
}
function At(e, t = {}) {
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
			for (let e of Ct) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		},
		upload(e, n, i) {
			return kt(t.XMLHttpRequest ?? XMLHttpRequest, r(e), n, i, { "x-mdp": "1" });
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var jt = Symbol("store-raw"), Mt = Symbol("store-node"), Nt = Symbol("store-has"), Pt = Symbol("store-self");
function Ft(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, Ut) }), !Array.isArray(e))) {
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
function It(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function Lt(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[jt]) return n;
	if (!It(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = Lt(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = Lt(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function Rt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function zt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = C(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Bt(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Mt || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Vt(e) {
	F() && zt(Rt(e, Mt), Pt)();
}
function Ht(e) {
	return Vt(e), Reflect.ownKeys(e);
}
var Ut = {
	get(e, t, n) {
		if (t === jt) return e;
		if (t === a) return n;
		if (t === s) return Vt(e), n;
		let r = Rt(e, Mt), i = r[t], o = i ? i() : e[t];
		if (t === Mt || t === Nt || t === "__proto__") return o;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			F() && (typeof o != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (o = zt(r, t, o)());
		}
		return It(o) ? Ft(o) : o;
	},
	has(e, t) {
		return t === jt || t === a || t === s || t === Mt || t === Nt || t === "__proto__" || (F() && zt(Rt(e, Nt), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Ht,
	getOwnPropertyDescriptor: Bt
};
function Wt(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[Nt] && e[Nt][t] && i !== void 0 && e[Nt][t].$()) : (e[t] = n, e[Nt] && e[Nt][t] && i === void 0 && e[Nt][t].$());
	let o = Rt(e, Mt), s;
	if ((s = zt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = zt(o, "length", a)) && s.$(e.length);
	}
	(s = o[Pt]) && s.$();
}
function Gt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		Kt(i) || Wt(e, i, t[i]);
	}
}
function Kt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function qt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = Lt(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && Wt(e, n, r);
		}
		Wt(e, "length", r);
	} else Gt(e, t);
}
function Jt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && Kt(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Jt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Jt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Jt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Jt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = Lt(a), r === void 0 || It(i) && It(a) && !Array.isArray(a) ? Gt(i, a) : Wt(e, r, a));
}
function Yt(...[e, t]) {
	let n = Lt(e || {}), r = Array.isArray(n), i = Ft(n);
	function a(...e) {
		A(() => {
			r && e.length === 1 ? qt(n, e[0]) : Jt(n, e);
		});
	}
	return [i, a];
}
var Xt = Symbol("store-root");
function Zt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Qt(e, t, n, r, i) {
	if (Zt(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Xt && (!It(e) || !It(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		Wt(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) Qt(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) Wt(a, n, e[n]);
				for (; n < e.length; n++) Wt(a, n, f[n]), Qt(e[n], a, n, r, i);
				a.length !== e.length && Wt(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (Wt(a, n, f[n]), Qt(e[n], a, n, r, i)) : Wt(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) Qt(e[t], a, t, r, i);
		a.length !== e.length && Wt(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) Zt(s[t]) || Qt(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && Wt(a, c[t], void 0);
}
function $t(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = Lt(e);
	return (e) => {
		if (!It(e) || !It(i)) return i;
		let t = Qt(i, { [Xt]: e }, Xt, n, r);
		return t === void 0 ? e : t;
	};
}
var en = /* @__PURE__ */ new WeakMap(), tn = {
	get(e, t) {
		if (t === jt) return e;
		let n = e[t];
		if (t === a || t === s || t === Mt || t === Nt || t === "__proto__") return n;
		let r;
		return It(n) ? en.get(n) || (en.set(n, r = new Proxy(n, tn)), r) : n;
	},
	set(e, t, n) {
		return Wt(e, t, Lt(n)), !0;
	},
	deleteProperty(e, t) {
		return Wt(e, t, void 0, !0), !0;
	}
};
function nn(e) {
	return (t) => {
		if (It(t)) {
			let n;
			(n = en.get(t)) || en.set(t, n = new Proxy(t, tn)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [rn, an] = C(!1), [on, sn] = C(!1), [cn, ln] = Yt({}), un = (e) => cn[e] ?? on();
function dn(e, t) {
	un(e) !== t && ln(e, t);
}
function fn(e) {
	A(() => {
		sn(e), ln($t({}));
	});
}
var pn = () => fn(!on()), [mn, hn] = C(!1), [gn, _n] = C(!1), vn = () => {
	_n(!gn());
}, [yn, bn] = C(!1), [xn, Sn] = C(!0), [Cn, wn] = C(0), [Tn, En] = C(0), [Dn, On] = C(0), [Z, kn] = C(null), [An, jn] = C(!1), [Mn, Nn] = C(!1), Pn, Fn = (e) => {
	Pn = e;
}, In = () => {
	Mn() && Pn?.();
}, Ln = { backAt: -1e9 }, Rn, zn = () => Rn ?? document.body, Bn = !1, Vn = () => Bn, Hn = (e) => {
	Bn = e;
}, Un = (e) => {
	Rn = e;
}, Wn = [], Gn = (e) => {
	Wn.push(e);
};
function Kn() {
	A(() => {
		for (let e of Wn) e();
		an(!1), sn(!1), hn(!1), _n(!1), bn(!1), Sn(!0), wn(0), En(0), On(0), kn(null), jn(!1), Nn(!1), ln($t({}));
	});
}
// src/web/conversation/nav.ts
var qn, Jn = (e) => {
	qn = e;
};
function Yn(e, t) {
	qn && qn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, qn.count())), t);
}
var Xn = (e) => qn?.scrollToEnd(e);
function Zn(e) {
	e ? Xn() : qn ? qn.stopFollow() : Sn(!1);
}
var Qn = () => Zn(!xn()), $n = () => qn?.userScroll(), er = (e, t) => qn?.hold(e, t) ?? Promise.resolve(), tr = () => qn?.release(), nr = () => qn?.count() ?? 0, [rr, ir] = C([]), ar = ne(() => "desktop"), or = () => R(ar), [sr, cr] = C("desktop"), lr = () => sr() === "phone";
function ur(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return E(() => {
		let e = t();
		cr(e), zn().classList.toggle("layout-phone", e === "phone");
	}), P(() => {
		cr("desktop"), zn().classList.remove("layout-phone");
	}), B(ar.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [dr, fr] = C(!1), pr, mr = () => {
	clearTimeout(pr), fr(!0);
}, hr = () => {
	clearTimeout(pr), pr = setTimeout(() => fr(!1), 250);
}, gr = () => gn() || !lr() && dr(), [_r, vr] = C(!1), [yr, br] = C("s");
function xr(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function Sr(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var Cr = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function wr(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function Tr(e) {
	if (Vn()) {
		In(), kn(e);
		return;
	}
	let t = Mn();
	In(), Z() === null && !t ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href), kn(e);
}
function Er() {
	Z() !== null && (!Vn() && history.state?.mdpFile ? history.back() : (Ln.backAt = performance.now(), kn(null)));
}
function Dr() {
	if (Vn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (Ln.backAt = performance.now()), kn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var Or = 200, kr = 4, Ar = /* @__PURE__ */ new Map(), jr = /* @__PURE__ */ new Map(), Mr = [], Nr = 0;
function Pr() {
	for (; Nr < kr && Mr.length;) Nr++, Mr.shift()();
}
function Fr(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = Ar.get(i);
	if (a) return Promise.resolve(a);
	let o = jr.get(i);
	return o || (o = new Promise((t, a) => {
		Mr.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				Ar.set(i, e), Ar.size > Or && Ar.delete(Ar.keys().next().value), t(e);
			}, a).finally(() => {
				Nr--, jr.delete(i), Pr();
			});
		}), Pr();
	}), jr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var Ir = {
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
}, Lr = document.documentElement, Rr = (e) => {
	Lr = e ?? document.documentElement;
}, [zr, Br] = C(Lr.dataset.theme || "dark"), Vr = "cp-theme:default";
function Hr() {
	let e = getComputedStyle(Lr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function Ur(e) {
	Lr.dataset.theme = e, Br(e);
}
function Wr() {
	let e = Hr();
	Vr = `cp-theme:${e.name}`;
	let t = Ir.get(Vr);
	Ur(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function Gr() {
	let e = zr() === "dark" ? "light" : "dark";
	Ir.set(Vr, e), Ur(e);
}
var Kr = [
	50,
	70,
	95
], [qr, Jr] = C(70);
function Yr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	Lr.style.setProperty("--w", String(t / 100)), Jr(t), Ir.set("cp-width", String(t));
}
var Xr = () => Yr(Kr.find((e) => e > qr()) ?? Kr[0]), Zr = () => Yr(Number(Ir.get("cp-width")) || 70), [Qr, $r] = C(Ir.get("cp-header") === "pinned");
function ei() {
	let e = !Qr();
	Ir.set("cp-header", e ? "pinned" : "collapsed"), $r(e);
}
var ti = Ir, ni = (e) => Ur(e), [ri, ii] = C(Ir.get("cp-diff-view") === "split" ? "split" : "unified");
function ai(e) {
	Ir.set("cp-diff-view", e), ii(e);
}
var oi = () => ai(ri() === "split" ? "unified" : "split"), si = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, ci = (e) => Math.round(e / 60) * 60;
function li(e, t, n = ui()) {
	let r = `mdp:h:${e}`, i = ci(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return si.base + n * si.promptLine + e.items * si.perItem + e.counts.code * si.perCode + e.counts.diagrams * si.perDiagram;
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
			let t = ci(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function ui() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
// src/web/conversation/review/state.ts
var di = (e) => e === "s" || e === "g:head" || e === "g:branch" || /^t:\d+$/.test(e), fi = (e) => e.startsWith("a:") ? e.slice(2) : null, pi = (e) => e.startsWith("t:") ? Number(e.slice(2)) : null, mi = (e) => e === "g:head" ? "head" : e === "g:branch" ? "branch" : null, [hi, gi] = C(null), _i = "g:head", vi = null, yi = (e) => !!e.protocol && e.protocol.major === xt.major && e.protocol.minor >= 3;
function bi(e = {}) {
	let t = {
		scope: e.scope ?? _i,
		...e.path ? { path: e.path } : {},
		...e.call ? { call: e.call } : {},
		...e.fromFile && e.path ? { fromFile: !0 } : {},
		...e.agent && (e.scope ?? _i).startsWith("t:") ? { agent: e.agent } : {}
	};
	_i = t.scope;
	let n = hi();
	if (!n) {
		let e = document.activeElement;
		vi = e instanceof HTMLElement && e !== document.body ? e : null;
	}
	if (Oo(), !Vn()) {
		let e = { mdpReview: t };
		n || Z() !== null || Mn() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		In(), Z() !== null && kn(null), gi(t);
	});
}
function xi(e) {
	if (!hi()) return bi(e);
	_i = e.scope, Vn() || history.replaceState({ mdpReview: e }, "", location.href), gi(e);
}
function Si() {
	hi() && (!Vn() && history.state?.mdpReview ? history.back() : wi());
}
function Ci(e) {
	hi() && (Vn() || history.replaceState({ mdpFile: e }, "", location.href), vi = null, A(() => {
		gi(null), kn(e);
	}));
}
function wi() {
	gi(null);
	let e = vi;
	vi = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
function Ti() {
	if (Vn()) return () => {};
	let e = () => {
		let e = history.state?.mdpReview;
		e && di(e.scope) ? (_i = e.scope, gi(e)) : hi() && wi();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Ei, Di] = Yt({}), [Oi, ki] = Yt({}), Ai = /* @__PURE__ */ new Map(), ji = /* @__PURE__ */ new Map(), [Mi, Ni] = C(!0), [Pi, Fi] = C(!0), Ii = (e, t) => `${e}|${t}`, Li = (e) => Ei[e] ?? {};
function Ri(e, t) {
	Ei[e] ? Di(e, t) : Di(e, { ...t });
}
var zi = (e) => {
	let t = Ai.get(e);
	return t || (t = { scroll: 0 }, Ai.set(e, t)), t;
}, Bi = (e, t) => !!t && Oi[e] === t, Vi = (e) => Oi[e];
function Hi(e, t) {
	ki(e, t ?? void 0);
}
var Ui = (e) => ji.get(e), Wi = (e, t) => {
	ji.set(e, t), ji.size > 400 && ji.delete(ji.keys().next().value);
};
function Gi() {
	gi(null), vi = null, _i = "g:head", Di($t({})), ki($t({})), Ai.clear(), ji.clear(), Ni(!0), Fi(!0);
}
Gn(Gi);
var Ki = 44, qi = (e, t, n) => Math.min(n, Math.max(t, e));
function Ji(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = (e) => i()?.classList.contains("pinned") ? e : 0, s = o(a), c = li(e.id, (() => {
		let e = r(), t = e ? null : zn().appendChild(Object.assign(document.createElement("main"), { id: "content" }));
		e ??= t;
		let n = getComputedStyle(e), i = e.clientWidth - parseFloat(n.paddingLeft) - parseFloat(n.paddingRight);
		return t?.remove(), i;
	})()), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = !1, m = window.scrollY, h = 0, g = !1, _ = !1, v = null, y, b = !1, x = !1, S = () => performance.now(), C = (e) => {
		h = S() + (e ? 2500 : 150);
	}, w = () => {
		xn() && Sn(!1);
	}, T = () => {
		A(() => {
			Sn(!0), On(0);
		});
	};
	function E(e = !1) {
		let t = n(), r = t.scrollHeight - t.clientHeight;
		r - t.scrollTop <= .5 && !e || (C(e), window.scrollTo({
			top: r,
			behavior: e ? "smooth" : "auto"
		}), e || (m = window.scrollY));
	}
	let D = null, O = (e) => !!D && e >= D.lo && e <= D.hi;
	function k(e) {
		for (let t = e?.lo ?? 1; e && t <= e.hi; t++) {
			let e = l.get(t);
			e && !O(t) && (I.unobserve(e.el), I.observe(e.el));
		}
	}
	async function j(e, t) {
		let n = {
			lo: Math.min(e, t),
			hi: Math.max(e, t)
		}, r = D;
		D = n, k(r);
		for (let e = n.lo; e <= n.hi; e++) {
			let t = l.get(e);
			if (t && !t.mounted() && (N(t), await ea(), D !== n || p)) return;
		}
	}
	function M() {
		let e = D;
		D = null, k(e);
	}
	function N(e) {
		f.set(e.n, e.height()), e.mount(), ve.observe(e.el);
	}
	function P(e, t) {
		ve.unobserve(e.el), c.set(e.entry(), t), f.set(e.n, t), e.unmount(t);
	}
	let F = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = u.get(t.target);
			e && t.isIntersecting && !e.mounted() && N(e);
		}
	}, { rootMargin: "200% 0px" }), I = new IntersectionObserver((e) => {
		let t = new Map(e.map((e) => [e.target, e]));
		for (let e of t.values()) {
			let t = u.get(e.target);
			t && !e.isIntersecting && t.mounted() && !O(t.n) && P(t, e.boundingClientRect.height);
		}
	}, { rootMargin: "400% 0px" }), ee = /* @__PURE__ */ new Set(), L = 0, te = () => {
		let e = L || +!!l.size;
		e !== Cn() && ne(e);
	}, ne = (e) => {
		l.get(Cn())?.el.classList.remove("reading"), l.get(e)?.el.classList.add("reading"), wn(e), V();
	}, R, re;
	function ie() {
		R?.disconnect(), re?.disconnect();
		let e = (e) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - e))}px 0px` });
		R = new IntersectionObserver((e) => {
			for (let t of e) d.get(t.target)?.el.classList.toggle("stuck", t.isIntersecting);
		}, e(s + -1)), re = new IntersectionObserver((e) => {
			let t = !1;
			for (let n of e) {
				let e = d.get(n.target);
				if (e) {
					if (n.isIntersecting) ee.has(e.n) || (ee.add(e.n), t = !0, e.n > L && (L = e.n));
					else if (ee.delete(e.n) && (t = !0, e.n === L)) {
						L = 0;
						for (let e of ee) e > L && (L = e);
					}
				}
			}
			t && te();
		}, e(s + Ki));
		for (let e of l.values()) R.observe(e.sentinel), re.observe(e.sentinel);
	}
	let ae, oe = () => {
		clearTimeout(ae), ae = setTimeout(ie, 150);
	};
	window.addEventListener("resize", oe), ie();
	let se = document.createElement("div");
	se.className = "end-sentinel", se.setAttribute("aria-hidden", "true");
	let ce = new IntersectionObserver((e) => {
		for (let t of e) _ = t.isIntersecting && se.getBoundingClientRect().top <= window.innerHeight + 1, _ && g && !xn() && T();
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
		t ??= n, fe && (t = fe.el);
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
	function z() {
		let e = le?.el.isConnected ? le : ue;
		if (!e) return;
		let t = e.el.getBoundingClientRect().top - (e.top - (window.scrollY - e.y));
		Math.abs(t) < .5 || (C(!1), window.scrollBy({
			top: t,
			behavior: "auto"
		}), m = window.scrollY);
	}
	let fe = null, pe, me = [], he = !1, ge = () => {
		he || (he = !0, requestAnimationFrame(() => {
			he = !1, !xn() && !_e() && de();
		}));
	};
	function _e() {
		let e = le;
		if (fe || !e || !e.el.isConnected || e.el.classList.contains("turn")) return !1;
		let t = e.el.getBoundingClientRect();
		if (t.height >= 500 || t.bottom < a + 3 || t.top > a + 180) return !1;
		let n = window.scrollY;
		le = {
			el: e.el,
			top: t.top,
			y: n
		};
		let r = e.el.closest("section.turn");
		return ue = r ? {
			el: r,
			top: r.getBoundingClientRect().top,
			y: n
		} : null, !0;
	}
	let ve = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = u.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			f.set(e.n, r), c.set(e.entry(), r), v && v.n === e.n && (t = !0);
		}
		xn() || z(), t && v && Pe(v.n, v.align, !1), xn() || de();
		for (let e of me) e();
	}), ye = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && c.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < Se - .5 && (Ce = S()), Se = r, xn() && E();
	}), be = (e) => {
		let n = o(e);
		t.style.setProperty("--header-h", `${e}px`), t.style.setProperty("--bar-top", `${n}px`), a = e, Math.abs(n - s) >= 1 && (s = n, ie());
	}, xe = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		be(t?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a);
	}), Se = n().scrollHeight, Ce = -1e9, we = () => {
		let e = window.scrollY, t = e - m;
		if (m = e, Math.abs(t) < .5) return;
		ge();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && xn() && !De && S() >= Te && (r < Se - .5 || S() - Ce < 500 || i);
		if (Se = r, !(S() < h)) {
			if (v && (v = null, clearTimeout(y)), fe = null, t < 0) {
				if (a) return;
				if (xn() && S() < Ee && S() >= Te) {
					E();
					return;
				}
				w(), g = !1;
			} else !xn() && (De || S() < Te) && (g = !0, _ && T());
		}
	}, Te = 0, Ee = 0, De = !1, Oe = () => {
		h = 0, Te = S() + 800;
	}, B = Oe, ke = (e) => {
		Z() || Mn() || (Oe(), fe = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (w(), g = !1, v = null));
	}, Ae = (e) => {
		if (Z() || Mn() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (Oe(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (w(), g = !1, v = null));
	};
	window.addEventListener("wheel", ke, { passive: !0 }), window.addEventListener("keydown", Ae, { passive: !0 }), window.addEventListener("touchmove", B, { passive: !0 });
	let je = (e) => {
		e.target === t && (Oe(), De = !0);
	}, Me = () => {
		De = !1;
	};
	window.addEventListener("pointerdown", je, { passive: !0 }), window.addEventListener("pointerup", Me, { passive: !0 }), window.addEventListener("pointercancel", Me, { passive: !0 });
	let Ne = () => {
		h = Math.min(h, S() + 60);
	};
	window.addEventListener("scroll", we, { passive: !0 }), window.addEventListener("scrollend", Ne, { passive: !0 });
	function Pe(e, t, n) {
		let r = l.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), a = window.scrollY, o = t === "end" ? i.bottom + a - window.innerHeight + 24 : i.top + a - s - 6;
		C(n), window.scrollTo({
			top: Math.max(0, o),
			behavior: n ? "smooth" : "auto"
		}), n || (m = window.scrollY, requestAnimationFrame(de)), ge();
	}
	function Fe(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		w(), g = n, clearTimeout(y), v = !i && r === "end" ? {
			n: e,
			align: r
		} : null, v && (y = setTimeout(() => {
			v = null;
		}, 1500)), clearTimeout(pe), fe = l.get(e) ?? null, pe = setTimeout(() => {
			fe = null;
		}, 2e3), Pe(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			g && !xn() && se.getBoundingClientRect().top <= window.innerHeight + 1 && T();
		}));
	}
	let Ie = {
		heights: c,
		register(e) {
			return l.set(e.n, e), u.set(e.el, e), d.set(e.sentinel, e), f.set(e.n, e.height()), En(l.size), F.observe(e.el), I.observe(e.el), R.observe(e.sentinel), re.observe(e.sentinel), Cn() || te(), () => {
				if (F.unobserve(e.el), I.unobserve(e.el), R.unobserve(e.sentinel), re.unobserve(e.sentinel), ve.unobserve(e.el), l.delete(e.n), u.delete(e.el), d.delete(e.sentinel), f.delete(e.n), ee.delete(e.n) && e.n === L) {
					L = 0;
					for (let e of ee) e > L && (L = e);
				}
				En(l.size), te();
			};
		},
		start() {
			history.scrollRestoration = "manual", x = !0;
			let e = r();
			e && (e.append(se), ce.observe(se), ye.observe(e));
			let t = i();
			t && (be(t.getBoundingClientRect().height), xe.observe(t));
			let n = Vn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= l.size ? Fe(a, { align: "start" }, !1) : (T(), E()), requestAnimationFrame(() => requestAnimationFrame(() => {
				b = !0, V();
			}));
		},
		scrollToTurn: (e, t = {}) => Fe(e, t, !0),
		scrollToEnd(e = {}) {
			v = null, Te = 0, Ee = S() + 600, T(), E(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			w(), g = !0, v = null;
			let t = e.behavior === "smooth";
			C(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (m = window.scrollY);
		},
		scheduleHash: V,
		count: () => l.size,
		userScroll: Oe,
		hold: j,
		release: M,
		stopFollow() {
			w(), g = !1, v = null, Te = 0;
		},
		onLayout: (e) => void me.push(e),
		started: () => x,
		mountedTurns: () => [...l.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			p = !0;
			for (let e of [
				F,
				I,
				R,
				re,
				ce,
				ve,
				ye,
				xe
			]) e.disconnect();
			window.removeEventListener("scroll", we), window.removeEventListener("scrollend", Ne), window.removeEventListener("wheel", ke), window.removeEventListener("keydown", Ae), window.removeEventListener("touchmove", B), window.removeEventListener("pointerdown", je), window.removeEventListener("pointerup", Me), window.removeEventListener("pointercancel", Me), window.removeEventListener("hashchange", Re), window.removeEventListener("resize", oe), Jn(void 0);
		}
	}, Le;
	function V() {
		Vn() || !b || Le || (Le = setTimeout(() => {
			if (Le = void 0, p || Z() || Mn() || hi()) return;
			let e = xn() || !Cn() ? "" : `#turn-${Cn()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Re = () => {
		if (performance.now() - Ln.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== Cn() && Fe(qi(Number(e[1]), 1, l.size), { align: "start" }, !0);
	};
	return Vn() || window.addEventListener("hashchange", Re), Jn(Ie), Ie;
}
// src/web/conversation/viewport.ts
var Yi = () => document.querySelector("header")?.getBoundingClientRect().height || 49, Xi = () => document.querySelector("header")?.classList.contains("pinned") ? Yi() : 0, Zi = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), Qi = () => Xi() + Zi(), $i = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function Q(e, t = 5e3, n = () => !1) {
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
var ea = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function ta(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return Q(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var na = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", ra = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel, .ag-stop-wrap", ia = `${ra}, .ag-runs`;
function aa(e) {
	return e.closest("details.tool-group, .ag-raw") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var oa = 10;
async function sa(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(ia) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > oa) {
			if (await ea(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && aa(e.parentElement);
		if (l && n.has(l)) for (; c >= 0; c = s.indexOf(t, c + t.length)) {
			let n = document.createRange();
			n.setStart(e, c), n.setEnd(e, c + t.length), i.push({
				kind: l,
				range: n
			});
		}
	}
	if (n.has("diagrams")) {
		for (let n of e.querySelectorAll(".mermaid-block[data-source]")) n.closest("details.tool-group, .ag-runs") || (n.dataset.source ?? "").toLowerCase().includes(t) && i.push({
			kind: "diagrams",
			block: n
		});
		i.sort((e, t) => la(e).compareBoundaryPoints(Range.START_TO_START, la(t)));
	}
	return i;
}
var ca = /* @__PURE__ */ new WeakMap();
function la(e) {
	if (e.range) return e.range;
	let t = ca.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), ca.set(e, t)), t;
}
var ua = (e) => (e.block ?? e.range).getBoundingClientRect(), da = [];
function fa() {
	for (let e of da) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	da.length = 0;
}
function pa() {
	na() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), fa();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function ma(e, t) {
	na() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), na()) {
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
		da.push(i);
	}
}
var [ha, ga] = Yt({}), _a = (e) => ha[`a:${e}`] ?? !1, va = (e, t) => {
	ga(`a:${e}`, t);
}, [ya, ba] = Yt({}), xa = (e) => ya[e] ?? !1, Sa = (e, t) => {
	ba(e, t);
}, [Ca, wa] = Yt({}), Ta = (e, t, n) => Ca[`${e}/${t}`] ?? n, Ea = (e, t, n) => {
	wa(`${e}/${t}`, n);
}, [Da, Oa] = Yt({}), ka = (e, t, n) => Da[`${e}/${t}`] ?? Math.max(0, n - 40), Aa = (e, t, n) => {
	Da[`${e}/${t}`] === void 0 && Oa(`${e}/${t}`, Math.max(0, n - 40));
}, ja = (e, t, n) => {
	Oa(`${e}/${t}`, Math.max(0, ka(e, t, n) - 40));
}, [Ma, Na] = C([]), Pa = Ma, Fa = () => Ma().at(-1)?.agent ?? null, Ia = () => Ma().length > 0, La = null, Ra = (e) => {
	if (typeof document > "u") return null;
	let t = e ?? document.activeElement;
	return t instanceof HTMLElement && t !== document.body ? t : null;
}, za = () => !Vn() && typeof history < "u", Ba = () => za() && Array.isArray(history.state?.mdpAgent);
function Va(e) {
	A(() => {
		Na(e), Nn(e.length > 0);
	});
}
function Ha(e, t) {
	let n = Ia();
	n || (La = Ra(t)), Oo();
	let r = [{
		agent: e,
		scrollTop: 0
	}];
	if (za()) {
		let e = { mdpAgent: r.map((e) => e.agent) };
		n || Z() !== null || hi() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		Z() !== null && kn(null), hi() && gi(null), Va(r);
	});
}
function Ua(e, t) {
	let n = Ma();
	if (!n.length) return Ha(e);
	if (n.at(-1).agent === e) return;
	let r = [
		...n.slice(0, -1),
		{
			...n.at(-1),
			scrollTop: t
		},
		{
			agent: e,
			scrollTop: 0
		}
	];
	Ba() && history.replaceState({ mdpAgent: r.map((e) => e.agent) }, "", location.href), Va(r);
}
function Wa() {
	let e = Ma();
	if (e.length <= 1) return Ga(), null;
	let t = e.slice(0, -1);
	return Ba() && history.replaceState({ mdpAgent: t.map((e) => e.agent) }, "", location.href), Va(t), t.at(-1).scrollTop;
}
function Ga() {
	Ia() && (Ba() ? history.back() : Ka());
}
function Ka() {
	Ln.backAt = performance.now(), Va([]);
	let e = La;
	La = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
Fn(() => {
	La = null, Va([]);
});
function qa() {
	if (!za()) return () => {};
	let e = () => {
		let e = history.state?.mdpAgent;
		if (Array.isArray(e) && e.length) {
			let t = Ma();
			Va(e.map((e, n) => ({
				agent: e,
				scrollTop: t[n]?.agent === e ? t[n].scrollTop : 0
			})));
		} else Ia() && Ka();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Ja, Ya] = C(!1), Xa = Ja, Za = null;
function Qa(e, t) {
	e !== Ja() && (e && (Za = Ra(t)), A(() => {
		Ya(e), e && gn() && _n(!1);
	}));
}
var $a = () => Qa(!Ja());
function eo() {
	let e = Za;
	Za = null, Qa(!1), e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
x(() => E(M(gn, (e) => {
	e && Ja() && Ya(!1);
}, { defer: !0 })));
var [to, no] = C(null), ro = () => to() !== null, [io, ao] = Yt({}), oo = (e) => io[e], so = (e, t) => {
	ao(e, t);
}, [co, lo] = C(null);
function uo() {
	A(() => {
		ga($t({})), ba($t({})), wa($t({})), Oa($t({})), Va([]), Ya(!1), no(null), ao($t({})), lo(null);
	}), La = null, Za = null;
}
Gn(uo);
// src/web/conversation/search/state.ts
var fo = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function po() {
	let e = Object.fromEntries(fo.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(ti.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [mo, ho] = C(""), [go, _o] = C(ti.get("cp-search-all") === "1" ? "all" : "turn"), [vo, yo] = C(po()), [bo, xo] = C({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [So, Co] = C(0);
function wo(e) {
	ti.set("cp-search-all", e === "all" ? "1" : "0"), _o(e);
}
function To(e) {
	let t = {
		...vo(),
		[e]: !vo()[e]
	};
	ti.set("cp-search-in", JSON.stringify(t)), yo(t);
}
var Eo = () => (Ao?.state.index?.agents?.total ?? 0) > 0;
function Do() {
	Z() || (bn(!0), Co((e) => e + 1));
}
function Oo() {
	bn(!1);
}
var ko = () => yn() ? Oo() : Do(), Ao, jo, Mo = 0, No = 0, Po = 0, Fo = [], Io = 0, Lo = null, Ro = /* @__PURE__ */ new Map(), zo = Promise.resolve(), Bo, Vo, Ho = () => mo().toLowerCase(), Uo = () => new Set(fo.filter((e) => vo()[e])), Wo = () => yn() && !!mo().trim() && Uo().size > 0, Go = () => Fo.map((e) => e.turn);
function Ko(e = !1, t = !1) {
	if (!Wo()) {
		xo({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => go() === "turn" ? Ro.get(e.turn)?.length ?? 0 : Lo?.turn === e.turn && Ro.has(e.turn) ? Ro.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Fo) Lo && e.turn < Lo.turn && (i += n(e)), r += n(e);
	xo({
		cur: Lo ? i + Lo.i + 1 : 0,
		total: r,
		turns: Fo.length,
		busy: e,
		error: t
	});
}
var qo = () => Lo ? Ro.get(Lo.turn)?.[Lo.i] : void 0, Jo = () => qo()?.range ?? qo()?.block ?? null;
async function Yo() {
	if (us) return ss(1);
	await zo, Lo || await ss(1);
}
var Xo = Promise.resolve();
function Zo() {
	let e = ++Po;
	return Xo = Qo(e), Xo.then(() => e === Po ? void 0 : Xo);
}
async function Qo(e) {
	if (!Wo()) return;
	let t = Ho(), n = Uo();
	na() || fa();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => go() === "all" || Number(e.dataset.n) === Io);
	for (let a of i) {
		let i = await sa(a, t, n, () => e !== Po);
		if (e !== Po) return;
		r.set(Number(a.dataset.n), i);
	}
	Ro = r;
	let a = Lo ? Ro.get(Lo.turn)?.length : void 0;
	Lo && a !== void 0 && Lo.i >= a && (Lo.i = Math.max(0, a - 1)), ma([...Ro.values()].flat(), qo()), Vo?.takeRecords(), Ko();
}
var $o, es = () => {
	clearTimeout($o), $o = setTimeout(() => void Zo(), 150);
};
async function ts(e, t, n) {
	if (!vo().tools || !Ao) return;
	Ao.ensureLoaded(e);
	let r = await Q(() => {
		let t = Ao.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== No);
	if (!r || n !== No) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await Fr(jo, Ao.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1, o = !!Ao.state.index?.agents;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== No) return;
		let s = e.calls.filter((e, t) => r[t]);
		if (s.length) {
			for (let t of s) o && t.agent ? (va(t.id, !0), Sa(t.id, !0)) : (dn(`g:${e.calls[0].id}`, !0), dn(`c:${t.id}`, !0));
			a = !0;
		}
	}
	a && await Q(() => {
		let t = $i(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part, .ag-raw[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== No);
}
async function ns(e, t) {
	let n = $i(e);
	return n && n.dataset.mounted === "true" || Yn(e, { align: "start" }), n = await Q(() => {
		let t = $i(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== No), !n || t !== No || (await ts(e, Ho(), t), t !== No) || (await ta(n, () => t !== No), t !== No) ? [] : (await Zo(), Ro.get(e) ?? []);
}
function rs(e, t) {
	let n = (e) => {
		let t = qo();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = ua(t), a = Qi(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - Xi() - 6)), Math.abs(s) < 2 ? !1 : ($n(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === No && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function is(e, t = !1) {
	na() ? ma([...Ro.values()].flat(), qo()) : await Zo(), e === No && (Ko(), rs(e, t));
}
async function as(e, t, n, r = Go().length) {
	let i = await ns(e, n);
	if (n === No) {
		if (i.length) Lo = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await is(n, !0);
		else {
			let i = Go(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return as(a, t, n, r - 1);
			Lo = null, Ko();
		}
	}
}
function os() {
	let e = Go();
	return e.find((e) => e >= Cn()) ?? e[0];
}
async function ss(e) {
	if (!Wo()) return;
	if (us) {
		clearTimeout(ls), us = !1, zo = cs(!0), await zo;
		return;
	}
	if (await zo, us) return;
	let t = ++No, n = Go();
	if (!n.length) return;
	if (!Lo) {
		let n = os();
		n !== void 0 && await as(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Ro.get(Lo.turn) ?? [], i = Lo.i + e;
	if (i >= 0 && i < r.length) {
		Lo = {
			turn: Lo.turn,
			i
		}, await is(t);
		return;
	}
	let a = n.indexOf(Lo.turn);
	await as(a < 0 ? os() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function cs(e) {
	let t = ++Mo;
	if (++No, ++Po, Bo?.abort(), Lo = null, Ro = /* @__PURE__ */ new Map(), Fo = [], !Wo()) pa(), Ko();
	else {
		if (Io = Cn(), Ko(!0), go() === "turn") Fo = [{
			turn: Io,
			count: 0,
			kinds: {}
		}];
		else {
			Bo = new AbortController();
			let e = fo.filter((e) => vo()[e]).join(",");
			try {
				let n = await jo.fetch(`search?q=${encodeURIComponent(mo().slice(0, 200))}&in=${e}`, { signal: Bo.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Mo) return;
				Fo = r.hits;
			} catch (e) {
				t === Mo && e.name !== "AbortError" && (pa(), Ko(!1, !0));
				return;
			}
		}
		if (t === Mo) {
			if (await Zo(), e) {
				let e = go() === "turn" ? Io : os(), t = ++No;
				e !== void 0 && Fo.length ? await as(e, "first", t) : Ko();
			}
			Ko();
		}
	}
}
var ls, us = !1;
function ds(e, t = 180) {
	clearTimeout(ls), us = e, ls = setTimeout(() => {
		us = !1, zo = cs(e);
	}, t);
}
function fs() {
	clearTimeout(ls), Mo++, No++, Po++, Bo?.abort(), Lo = null, Ro = /* @__PURE__ */ new Map(), Fo = [], pa(), ho(""), Ko();
}
function ps(e, t) {
	Ao = e, jo = t, E(M([
		mo,
		go,
		vo
	], () => {
		yn() && ds(!0);
	}, { defer: !0 })), E(M(Cn, () => {
		yn() && go() === "turn" && mo().trim() && ds(!1, 250);
	}, { defer: !0 })), E(M(yn, (e) => {
		if (!e) {
			Vo?.disconnect(), Vo = void 0, fs();
			return;
		}
		let t = document.getElementById("content");
		t && !Vo && (Vo = new MutationObserver(() => {
			Wo() && es();
		}), Vo.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), P(() => {
		Vo?.disconnect(), clearTimeout(ls), clearTimeout($o);
	});
}
// src/web/conversation/icons.tsx
var ms = /*#__PURE__*/ G("<svg viewBox=\"0 0 24 24\"fill=none>"), hs = /*#__PURE__*/ G("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), gs = /*#__PURE__*/ G("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), _s = /*#__PURE__*/ G("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), vs = /*#__PURE__*/ G("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), ys = /*#__PURE__*/ G("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), bs = /*#__PURE__*/ G("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), xs = /*#__PURE__*/ G("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), Ss = /*#__PURE__*/ G("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), Cs = /*#__PURE__*/ G("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), ws = /*#__PURE__*/ G("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), Ts = /*#__PURE__*/ G("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Es = /*#__PURE__*/ G("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), Ds = /*#__PURE__*/ G("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), Os = /*#__PURE__*/ G("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), ks = /*#__PURE__*/ G("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), As = /*#__PURE__*/ G("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), js = /*#__PURE__*/ G("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), Ms = /*#__PURE__*/ G("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), Ns = /*#__PURE__*/ G("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), Ps = /*#__PURE__*/ G("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), Fs = /*#__PURE__*/ G("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), Is = /*#__PURE__*/ G("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Ls = /*#__PURE__*/ G("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Rs = /*#__PURE__*/ G("<svg><path d=\"M12 19V5M6 11l6-6 6 6\"></svg>", !1, !0, !1), zs = /*#__PURE__*/ G("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Bs = /*#__PURE__*/ G("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), Vs = /*#__PURE__*/ G("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), Hs = /*#__PURE__*/ G("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), Us = /*#__PURE__*/ G("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Ws = /*#__PURE__*/ G("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), Gs = /*#__PURE__*/ G("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Ks = /*#__PURE__*/ G("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), qs = /*#__PURE__*/ G("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), Js = /*#__PURE__*/ G("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Ys = /*#__PURE__*/ G("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), Xs = /*#__PURE__*/ G("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), Zs = /*#__PURE__*/ G("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Qs = /*#__PURE__*/ G("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), $s = /*#__PURE__*/ G("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), ec = /*#__PURE__*/ G("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), tc = /*#__PURE__*/ G("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), nc = /*#__PURE__*/ G("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), rc = /*#__PURE__*/ G("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), ic = /*#__PURE__*/ G("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), ac = /*#__PURE__*/ G("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), oc = /*#__PURE__*/ G("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), sc = (e, t, n = {}) => (() => {
	var r = ms();
	return q(r, "width", e), q(r, "height", e), rt(r, n, !0, !0), X(r, t), r;
})(), cc = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, lc = (e) => sc(e.size ?? 16, hs()), uc = (e) => sc(e.size ?? 14, (() => {
	var e = gs();
	return rt(e, cc, !0, !1), e;
})()), dc = (e) => sc(e.size ?? 15, (() => {
	var e = _s();
	return rt(e, cc, !0, !1), e;
})()), fc = (e) => sc(e.size ?? 14, [vs(), (() => {
	var e = ys();
	return rt(e, cc, !0, !1), e;
})()]), pc = (e) => sc(e.size ?? 15, [bs(), xs()]), mc = (e) => sc(e.size ?? 16, Ss()), hc = (e) => sc(e.size ?? 16, [Cs(), ws()]), gc = (e) => (() => {
	var t = Ts();
	return X(t, e), t;
})(), _c = () => gc(Es()), vc = () => gc([
	Ds(),
	Os(),
	ks(),
	As()
]), yc = () => gc([
	Ds(),
	Os(),
	js(),
	Ms()
]), bc = () => gc(Ns()), xc = (e) => sc(e.size ?? 15, [Ps(), Fs()]), Sc = (e, t, n = !1) => (() => {
	var r = Is();
	return q(r, "width", e), q(r, "height", e), q(r, "fill", n ? "currentColor" : "none"), q(r, "stroke", n ? "none" : "currentColor"), X(r, t), r;
})(), Cc = (e) => Sc(e.size ?? 12, Ls(), !0), wc = (e) => Sc(e.size ?? 16, Rs()), Tc = (e) => Sc(e.size ?? 12, zs()), Ec = (e) => Sc(e.size ?? 12, Bs()), Dc = (e) => Sc(e.size ?? 12, Vs()), Oc = (e) => Sc(e.size ?? 12, [Hs(), Us()]), kc = (e) => Sc(e.size ?? 12, [Ws(), Gs()]), Ac = (e) => Sc(e.size ?? 10, Ks()), jc = (e) => Sc(e.size ?? 11, [qs(), Js()]), Mc = (e) => Sc(e.size ?? 12, Ys()), Nc = (e) => Sc(e.size ?? 11, Xs()), Pc = (e) => Sc(e.size ?? 16, Zs()), Fc = (e) => Sc(e.size ?? 16, [Qs(), $s()]), Ic = (e) => Sc(e.size ?? 10, ec()), Lc = (e) => Sc(e.size ?? 18, e.kind === "pdf" ? [
	tc(),
	nc(),
	rc()
] : e.kind === "image" ? [
	ic(),
	ac(),
	oc()
] : [tc(), ys()]), Rc = /*#__PURE__*/ G("<span>"), zc = /*#__PURE__*/ G("<a target=_blank rel=\"noopener noreferrer\">"), Bc = /*#__PURE__*/ G("<button>"), Vc = /*#__PURE__*/ G("<span class=updated data-testid=conn>"), Hc = /*#__PURE__*/ G("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Uc = /*#__PURE__*/ G("<button class=\"btn btn-text agents-btn\"title=\"Agents (A)\"data-testid=agents-btn><span aria-hidden=true>⚇</span><span>"), Wc = /*#__PURE__*/ G("<button class=\"btn btn-text review-btn\"title=\"Review changes (c)\"aria-label=\"Review changes\"data-testid=review-btn>±"), Gc = /*#__PURE__*/ G("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Kc = /*#__PURE__*/ G("<button class=\"btn btn-text\">");
function qc(e) {
	let t = [W(() => e.icon), (() => {
		var t = Rc();
		return X(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = zc();
		return X(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && $e(n, t.e = r), i !== t.t && q(n, "href", t.t = i), a !== t.a && q(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Bc();
		return J(n, "click", e.onClick, !0), X(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && $e(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && q(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Rc();
		return X(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && $e(n, t.e = r), i !== t.t && q(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Jc = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Yc(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = C(!1);
	E(() => {
		Vn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = Gc(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => an(!rn()), X(l, B(lc, {})), X(u, i), X(d, B(H, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => B(qc, {
				cls: "meta-ws",
				get icon() {
					return B(_c, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), X(d, B(H, {
			get when() {
				return n()?.branch;
			},
			children: (e) => B(qc, {
				cls: "meta-branch",
				get icon() {
					return B(vc, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return W(() => !!n().repoUrl)() ? Jc(n().repoUrl, e()) : void 0;
				}
			})
		}), null), X(d, B(H, {
			get when() {
				return W(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return B(qc, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return B(yc, {});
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
		}), null), X(d, B(qc, {
			cls: "meta-id",
			get icon() {
				return B(bc, {});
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
		}), null), X(c, B(H, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Vc();
				return X(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), J(f, "click", pn, !0), J(m, "click", Xr, !0), X(m, B(uc, {}), h), X(h, qr, g), _.$$input = (e) => Yr(Number(e.currentTarget.value)), J(v, "click", Qn, !0), X(v, B(dc, {})), X(c, B(H, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Hc(), n = e.firstChild, r = n.firstChild;
				return J(e, "mouseleave", hr), J(e, "mouseenter", mr), J(n, "click", vn, !0), X(n, B(fc, {}), r), X(r, () => t().files.length), T(() => n.classList.toggle("active", !!gn())), e;
			}
		}), y), X(c, B(H, {
			get when() {
				return W(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
			},
			get children() {
				var t = Uc(), n = t.firstChild.nextSibling;
				return J(t, "click", $a, !0), X(n, () => e.session.agents.total()), T((n) => {
					var r = !!Xa(), i = `Agents: ${e.session.agents.total()}`, a = Xa();
					return r !== n.e && t.classList.toggle("active", n.e = r), i !== n.t && q(t, "aria-label", n.t = i), a !== n.a && q(t, "aria-expanded", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), t;
			}
		}), y), X(c, B(H, {
			get when() {
				return yi(e.session.state);
			},
			get children() {
				var e = Wc();
				return e.$$click = () => bi(), e;
			}
		}), y), J(y, "click", ko, !0), X(y, B(pc, {})), J(b, "click", Gr, !0), X(b, B(H, {
			get when() {
				return zr() === "dark";
			},
			get fallback() {
				return B(hc, {});
			},
			get children() {
				return B(mc, {});
			}
		})), X(c, B(V, {
			get each() {
				return rr();
			},
			children: (e) => (() => {
				var t = Kc();
				return J(t, "click", e.onClick, !0), X(t, () => e.label), T((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && q(t, "title", n.e = r), i !== n.t && q(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), J(x, "click", ei, !0), X(x, B(xc, {})), T((e) => {
			var t = !!Qr(), n = !!rn(), r = !!on(), i = qr() > 50, a = !!xn(), s = !!yn(), c = !!Qr(), u = Qr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && q(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), T(() => _.value = qr()), o;
	})();
}
K(["click", "input"]);
// src/web/render/enhance.ts
var Xc = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Zc = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", Qc = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function $c(e, t = document) {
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
function el(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = Xc, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Zc, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = Xc, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function tl(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function nl(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = Qc(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function rl(e) {
	$c(e, e.ownerDocument), el(e, e.ownerDocument), tl(e);
}
// src/web/diagrams/contrast.ts
var il;
function al(e) {
	if (!e || e === "none" || (il === void 0 && (il = document.createElement("canvas").getContext("2d")), !il)) return null;
	il.fillStyle = "#010203", il.fillStyle = e;
	let t = il.fillStyle;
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
function ol(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(al(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && al(getComputedStyle(t).fill);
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
var sl = .2, cl = 8, ll = 1.25, ul = /* @__PURE__ */ new Map(), dl = /* @__PURE__ */ new WeakMap();
function fl(e) {
	dl.get(e)?.(), dl.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function pl(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		ml(e, t, "Mermaid produced no SVG");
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
	}, u = ul.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? ul.delete(s) : ul.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(cl, Math.max(sl, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = lr();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / ll, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(ll, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", Sl) : l("⛶", "Full screen (or double-click)", () => xl(e));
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
	let S = !i && lr(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, D = !1, O = (t) => {
		let n = e.getBoundingClientRect();
		return {
			px: t.x - n.left - a.offsetLeft,
			py: t.y - n.top - a.offsetTop
		};
	}, k = () => {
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
				let { a: e, b: t } = k(), n = O({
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
				let { a: e, b: t } = k(), n = Math.min(cl, Math.max(sl, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = O({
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
	let A = (t) => {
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
			}, d(), wl(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", A, b), e.addEventListener("pointercancel", A, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || xl(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? Sl() : xl(e));
	}, b), dl.set(e, () => y.abort());
}
function ml(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = Xc, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Zc, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = Xc, s.classList.remove("copied");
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
var hl = null, gl = null, _l = "", vl = 0, yl = 0;
function bl(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function xl(e) {
	let t = e.dataset.source ?? "", n = Vl(t);
	if (!n) return;
	let r = !hl;
	Cl(!0), gl = e, _l = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, ul.delete(`full:${t}`), pl(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && Sl();
	}), r && (yl = window.scrollY, addEventListener("keydown", Tl, !0)), zn().append(i), zn().classList.add("mmd-locked"), hl = i, hn(!0);
	let o = bl(e), s = o.indexOf(e);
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
				e.stopPropagation(), wl(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var Sl = () => Cl(!1);
function Cl(e) {
	hl && (hl.remove(), hl = null, gl = null, e || (removeEventListener("keydown", Tl, !0), zn().classList.remove("mmd-locked"), hn(!1), Math.abs(window.scrollY - yl) > 1 && window.scrollTo({
		top: yl,
		behavior: "instant"
	})));
}
async function wl(e) {
	if (!hl || !gl) return;
	let t = ++vl, n = bl(gl.isConnected ? gl : document.body), r = n.indexOf(gl);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === _l)), r += e; n[r]; r += e) {
		let e = await Bl(n[r]);
		if (t !== vl || !hl) return;
		if (e) {
			xl(n[r]);
			return;
		}
	}
}
function Tl(e) {
	if (!(!hl || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") Sl();
		else if (e.key === "ArrowLeft") wl(-1);
		else if (e.key === "ArrowRight") wl(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var El = /* @__PURE__ */ new Map(), Dl = /* @__PURE__ */ new WeakMap(), Ol = (e, t) => `${e ? "d" : "l"}\n${t}`, kl = () => zr() === "dark", Al, jl = () => Al ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), Ml = Promise.resolve(), Nl = () => new Promise((e) => requestAnimationFrame(() => e()));
function Pl(e) {
	let t = Ml.then(e);
	return Ml = t.then(Nl, Nl), t;
}
var Fl;
function Il(e, t) {
	Fl || (Fl = document.createElement("div"), Fl.setAttribute("aria-hidden", "true"), Fl.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(Fl), Fl.innerHTML = e;
	let n = Fl.querySelector("svg");
	n && ol(n, t);
	let r = Fl.innerHTML;
	return Fl.replaceChildren(), Fl.remove(), r;
}
var Ll = /* @__PURE__ */ new Map();
function Rl(e, t) {
	let n = Ol(t, e), r = El.get(n);
	if (r) return Promise.resolve(r);
	let i = Ll.get(n);
	return i || (i = Pl(async () => {
		let r = El.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await jl();
			i = { svg: Il(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return El.set(n, i), i;
	}).finally(() => Ll.delete(n)), Ll.set(n, i)), i;
}
function zl(e, t, n, r) {
	return t.shown = Ol(r, t.source), fl(e), n.error === void 0 ? pl(e, t.source, n.svg) : ml(e, t.source, n.error), n.error === void 0;
}
function Bl(e) {
	let t = Dl.get(e);
	if (!t) return Promise.resolve(!1);
	let n = kl(), r = Ol(n, t.source), i = El.get(r);
	if (i) return t.shown !== r && zl(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = Rl(t.source, n).then((r) => (t.pending = null, !e.isConnected || kl() !== n ? r.error === void 0 : zl(e, t, r, n)));
	return t.pending = a, a;
}
var Vl = (e) => El.get(Ol(kl(), e))?.svg, Hl;
function Ul() {
	return Hl || typeof IntersectionObserver > "u" ? Hl : Hl = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = Dl.get(e);
			!n || !e.isConnected ? Hl.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== Ol(kl(), n.source) && Bl(e));
		}
	}, { rootMargin: "200% 0px" });
}
function Wl(e) {
	let t = e.dataset.source ?? "", n = Dl.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, Dl.set(e, n);
		let r = El.get(Ol(kl(), t));
		r && zl(e, n, r, kl()), Ul()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : El.get(n.shown);
		t && zl(e, n, t, n.shown.startsWith("d"));
	}
}
x(() => {
	E(M(zr, () => {
		Sl(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = Dl.get(e);
			t?.near && t.shown !== Ol(kl(), t.source) && Bl(e);
		});
	}, { defer: !0 }));
});
function Gl() {
	Hl?.disconnect(), Hl = void 0, Sl();
}
// src/web/render/md.ts
var Kl, ql = 1, Jl = /* @__PURE__ */ new Map();
function Yl() {
	if (Kl) return Kl;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-bTmSATi3.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Jl.get(e.data.id);
		t && (Jl.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.kind === "diff" ? e.data.rows : e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Jl.values()) t.reject(Error(e.message || "markdown worker failed"));
		Jl.clear(), Kl = void 0;
	}, Kl = e, e;
}
function Xl() {
	Kl?.terminate(), Kl = void 0;
	for (let e of Jl.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Jl.clear();
}
function Zl(e, t = { demote: !1 }) {
	let n = ql++;
	return new Promise((r, i) => {
		Jl.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Yl().postMessage(a);
	});
}
function Ql(e, t, n) {
	let r = ql++;
	return new Promise((i, a) => {
		Jl.set(r, {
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
		Yl().postMessage(s);
	});
}
var $l = (t) => e.sanitize(t), eu = "data-key", tu = /* @__PURE__ */ new Set(["heading"]);
function nu(t) {
	return e.sanitize(t);
}
function ru(e) {
	return e.querySelector("pre > code");
}
function iu(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(eu, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), rl(r), r;
}
function au(e, t, n, r) {
	let i = ru(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", nu(t[e]));
}
async function ou(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(eu);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await su(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= iu(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await su(), c = performance.now()), au(t, a.more, e, e + 1), e++;
		}
	}
	return lu(e, o, t), o;
}
function su() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function cu(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function lu(e, t, n) {
	nl(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (tu.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? cu(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, Wl(t));
		}
	});
}
// src/web/conversation/Md.tsx
var uu = /*#__PURE__*/ G("<div>"), du = 300, fu = /* @__PURE__ */ new Map();
function pu(e) {
	let t = fu.get(e);
	return t ? (fu.delete(e), fu.set(e, t), Promise.resolve(t)) : Zl(e, { demote: !0 }).then((t) => (fu.set(e, t), fu.size > du && fu.delete(fu.keys().next().value), t));
}
function mu(e) {
	let t, n = 0;
	return E(() => {
		let r = e.text, i = ++n;
		pu(r).then(async (r) => {
			i === n && (await ou(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), P(() => {
		n++;
	}), (() => {
		var n = uu(), r = t;
		return typeof r == "function" ? Y(r, n) : t = n, T(() => $e(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/data/changes.ts
var hu = encodeURIComponent, gu = () => ({
	ok: !1,
	kind: "cancelled",
	message: "cancelled"
});
function _u(e, t = {}) {
	let n = t.parallel ?? 4, r = t.lru ?? 30, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = [], s = 0, c = () => {
		for (; s < n && o.length;) {
			let e = o.shift();
			s++, e.started = !0, e.run();
		}
	};
	function l(t, n, l, u) {
		if (l?.aborted) return Promise.resolve(gu());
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
					}).catch((e) => e?.name === "AbortError" ? gu() : {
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
				if (!t && (t = !0, e(gu()), !(--f.waiters > 0) && !f.started)) {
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
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${hu(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/t/${e}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		agentChanges(e, t, n = {}) {
			let r = [];
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${hu(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/a/${hu(e)}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		fileChanges(e, t = {}) {
			return l(`changes/file?path=${hu(e)}${t.full ? "&full=1" : ""}${t.ctx ? "&ctx=all" : ""}`, u, t.signal, !1);
		},
		gitSummary(e, t = {}) {
			return l(`git?base=${e}`, u, t.signal, !1);
		},
		gitFile(e, t, n = {}) {
			return l(`git/file?base=${e}&path=${hu(t)}${n.full ? "&full=1" : ""}${n.ctx ? "&ctx=all" : ""}`, u, n.signal, !1);
		}
	};
}
var vu = /* @__PURE__ */ new WeakMap();
function yu(e) {
	let t = vu.get(e);
	return t || (t = _u(e), vu.set(e, t)), t;
}
// src/web/conversation/review/collapse.ts
var bu = [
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
function xu(e, t, n = !0) {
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
function Su(e) {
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
var Cu = (e) => `@@ -${e.oldStart},${e.oldLines} +${e.newStart},${e.newLines} @@`;
function wu(e) {
	let t;
	for (let n of e.lines) if (n[0] === "\\") {
		if (t === " " || t === "+") return !0;
	} else t = n[0];
	return !1;
}
function Tu(e) {
	let t = e.at(-1);
	return t ? t.newStart + t.newLines - 1 : 0;
}
function Eu(e, t) {
	let n = [];
	e.forEach((t, r) => {
		let i = e[r - 1];
		if (!i) {
			let e = Math.max(0, Math.min(t.oldStart, t.newStart) - 1);
			e > 0 && n.push({
				key: `^>${Cu(t)}`,
				before: 0,
				oldFrom: t.oldStart - e,
				newFrom: t.newStart - e,
				count: e
			});
			return;
		}
		let a = i.oldStart + i.oldLines, o = i.newStart + i.newLines, s = Math.max(0, t.oldStart - a);
		s > 0 && n.push({
			key: `${Cu(i)}>${Cu(t)}`,
			before: r,
			oldFrom: a,
			newFrom: o,
			count: s
		});
	});
	let r = e.at(-1);
	if (t && r && !wu(r)) {
		let i = r.oldStart + r.oldLines, a = r.newStart + r.newLines, o = t.end === void 0 ? 1e400 : Math.max(0, t.end - a + 1);
		o > 0 && n.push({
			key: `${Cu(r)}>$`,
			before: e.length,
			oldFrom: i,
			newFrom: a,
			count: o,
			trailing: !0
		});
	}
	return n;
}
function Du(e) {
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
function Ou(e, t, n, r) {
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
function ku(e, t) {
	let n = new Map(e.map((e) => [e.path, e])), r = [], i = (e, t) => e !== void 0 && t !== void 0 && e !== t;
	for (let e of t) {
		let t = n.get(e.path);
		n.delete(e.path), t ? (i(t.status, e.status) || i(t.add, e.add) || i(t.del, e.del) || i(t.edits, e.edits) || i(t.turns?.join(), e.turns?.join())) && r.push(e.path) : r.push(e.path);
	}
	return [...r, ...n.keys()];
}
function Au(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
function ju(e) {
	return [
		e.status ?? "",
		e.add,
		e.del,
		...(e.hunks ?? []).map((e) => `${Cu(e)}#${Au(e.lines.join("\n"))}`)
	].join("|");
}
var Mu = (e) => e.lines.filter((e) => e[0] === " " || e[0] === "+").map((e) => e.slice(1)).join("\n") + "\n", Nu = (e, t = !0) => `${t ? Cu(e) : "@@ @@"}\n${e.lines.join("\n")}\n`, Pu = (e) => bu.some((t) => t.test(e));
function Fu(e) {
	return e.status === "deleted" || Math.max(0, e.add) + Math.max(0, e.del) > 400 || Pu(e.path);
}
var Iu = (e) => e.reduce((e, t) => e + t.lines.filter((e) => e[0] !== "\\").length, 0);
function Lu(e) {
	let t = e.lastIndexOf("/");
	return t < 0 ? ["", e] : [e.slice(0, t + 1), e.slice(t + 1)];
}
var Ru = {
	added: "A",
	modified: "M",
	deleted: "D",
	renamed: "R",
	untracked: "U"
}, zu = {
	added: "added",
	modified: "modified",
	deleted: "deleted",
	renamed: "renamed",
	untracked: "untracked"
}, Bu = {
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
}, Vu = {
	dockerfile: "dockerfile",
	makefile: "bash",
	gemfile: "ruby",
	rakefile: "ruby"
};
function Hu(e) {
	let t = (e.split("/").pop() ?? "").toLowerCase();
	if (Vu[t]) return Vu[t];
	if (t.startsWith("dockerfile")) return "dockerfile";
	let n = t.lastIndexOf(".");
	return n > 0 ? Bu[t.slice(n + 1)] : void 0;
}
// src/web/conversation/review/DiffBody.tsx
var Uu = /*#__PURE__*/ G("<div data-testid=diff-body>"), Wu = () => new Promise((e) => {
	let t = !1, n = () => {
		t || (t = !0, e());
	};
	requestAnimationFrame(n), setTimeout(n, 50);
}), Gu = (e, t) => globalThis.__diffHook?.(e, t), Ku = 1500, qu = 200, Ju = 8, Yu = 2e3, Xu = 20, Zu = {
	"+": "added",
	"-": "removed",
	" ": "unchanged"
}, Qu = /* @__PURE__ */ new Map(), $u = (e, t) => {
	Qu.set(e, t), Qu.size > 60 && Qu.delete(Qu.keys().next().value);
};
function ed(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
function td(e, t) {
	let n = ed("td", "dn");
	return e !== void 0 && (n.dataset.n = String(e)), t && (n.dataset.s = t), n;
}
function nd(e, t, n, r) {
	let i = ed("td", t);
	if (!e) return i.classList.add("empty"), i;
	i.dataset.s = e.s;
	let a = e.s === "-" ? e.old : e.new;
	i.appendChild(ed("span", "sr-only", `${Zu[e.s]}${r && a !== void 0 ? `, line ${a}` : ""}: `));
	let o = ed("span", "dt", e.text);
	if (e.h >= 0) {
		let t = `${e.h}:${e.i}`, r = n.get(t);
		r ? r.push(o) : n.set(t, [o]);
	} else e.new !== void 0 && (o.dataset.new = String(e.new));
	return i.appendChild(o), i;
}
function rd(e) {
	let t = ed("tr", "dnote"), n = ed("td", void 0, "No newline at end of file");
	return n.colSpan = e, t.appendChild(n), t;
}
function id(e, t, n, r) {
	let i = [];
	if (t === "unified") {
		for (let t of e) {
			let e = ed("tr", "dl");
			e.dataset.s = t.s, t.old !== void 0 && (e.dataset.old = String(t.old)), t.new !== void 0 && (e.dataset.new = String(t.new)), e.append(td(t.old, t.s), td(t.new, t.s), nd(t, "dc", n, r)), i.push(e), t.noNl && i.push(rd(3));
		}
		return i;
	}
	for (let t of Su(e)) {
		let e = ed("tr", "dl");
		t.l?.old !== void 0 && (e.dataset.old = String(t.l.old)), t.r?.new !== void 0 && (e.dataset.new = String(t.r.new)), e.dataset.s = t.l === t.r ? " " : t.l && t.r ? "~" : t.l ? "-" : "+", e.append(td(t.l?.old, t.l?.s), nd(t.l, "dc dl-l", n, r), td(t.r?.new, t.r?.s), nd(t.r, "dc dl-r", n, r)), i.push(e), (t.l?.noNl || t.r?.noNl && t.r !== t.l) && i.push(rd(4));
	}
	return i;
}
function ad(e, t) {
	let n = ed("table", `diff-table ${e}`);
	n.appendChild(ed("caption", "sr-only", t));
	let r = ed("colgroup"), i = e === "unified" ? [
		"cn",
		"cn",
		"cc"
	] : [
		"cn",
		"cc",
		"cn",
		"cc"
	];
	for (let e of i) r.appendChild(ed("col", e));
	n.appendChild(r);
	let a = ed("tbody");
	return n.appendChild(a), {
		table: n,
		body: a
	};
}
async function od(e, t, n) {
	try {
		await navigator.clipboard.writeText(t);
	} catch {
		return;
	}
	e.textContent = "Copied", e.classList.add("copied"), setTimeout(() => {
		e.textContent = n, e.classList.remove("copied");
	}, 1500);
}
function sd(e, t, n) {
	let r = ed("div", "diff-hunk-head"), i = ed("button", "diff-hunk-btn", t ? Cu(e) : "Position in file not known");
	i.type = "button", i.setAttribute("aria-haspopup", "menu"), i.setAttribute("aria-expanded", "false"), i.title = t ? "Copy this hunk" : "This edit was reconstructed from its input: its lines are right, their place in the file is not known", i.dataset.testid = "hunk-btn";
	let a = ed("div", "diff-hunk-menu");
	a.setAttribute("role", "menu"), a.hidden = !0;
	let o = (e, t, n) => {
		let r = ed("button", "diff-menu-item", e);
		r.type = "button", r.setAttribute("role", "menuitem"), r.dataset.testid = n, r.onclick = (n) => {
			n.stopPropagation(), od(r, t(), e);
		}, a.appendChild(r);
	};
	o("Copy new lines", () => Mu(e), "copy-new"), o("Copy as patch", () => Nu(e, t), "copy-patch");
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
function cd(e, t) {
	let n = !0, r = /* @__PURE__ */ new Map();
	e.replaceChildren(), e.dataset.mode = t.mode, t.mode;
	let i = { ...t.gaps ?? {} }, a = null, o = null, s = t.expandable && t.located && !!t.loadFull, c = s && t.status !== "deleted", l = t.located && t.hunks.length ? Eu(t.hunks, c ? {} : void 0) : [], u = new Map(l.map((e) => [e.before, e]));
	async function d() {
		if (a) return !0;
		let r = await t.loadFull?.();
		if (!n || !r) return !1;
		a = Du(r);
		let i = l.find((e) => e.trailing);
		if (i) {
			i.count = Math.max(0, Tu(r) - i.newFrom + 1);
			let t = [...e.querySelectorAll(".diff-gap-wrap")].find((e) => e.dataset.gap === i.key);
			t && p(t, i);
		}
		let s = Hu(t.path);
		return s && a.size <= 5e3 && Ql(r, s, 6e3).then((t) => {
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
			e && !t.dataset.hl && (t.innerHTML = $l(e), t.dataset.hl = "1");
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
			let i = ad(t.mode, `${n.length} unchanged lines`);
			for (let e of id(n, t.mode, r, !0)) i.body.appendChild(e);
			let a = ed("div", "diff-scroll");
			a.appendChild(i.table), e.appendChild(a);
		};
		if (a && c && m(Ou(n, 0, c, a)), u > 0) {
			let r = ed("div", "diff-gap");
			if (r.dataset.testid = "diff-gap", r.appendChild(ed("span", "diff-gap-text", u === 1e400 ? "More lines below" : `⋯ ${u} unchanged line${u === 1 ? "" : "s"}`)), n.trailing && (r.dataset.trailing = "1"), s) {
				let a = (a, o, s, c) => {
					let l = ed("button", "diff-gap-btn", a);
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
				}, o = Math.min(Xu, u);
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
		a && l && m(Ou(n, n.count - l, l, a));
	}
	let m = s && l.some((e) => (i[e.key]?.top ?? 0) + (i[e.key]?.bottom ?? 0) > 0);
	async function h() {
		if (m && await d(), !n) return;
		let i = 0, a = 0, o = performance.now(), s = !1;
		for (let c = 0; c < t.hunks.length; c++) {
			let l = t.hunks[c], d = u.get(c);
			if (d) {
				let t = ed("div", "diff-gap-wrap");
				t.dataset.gap = d.key, p(t, d), e.appendChild(t);
			}
			let f = ed("div", "diff-hunk");
			f.dataset.h = String(c), f.newLines = () => Mu(l), f.appendChild(sd(l, t.located, c));
			let m = xu(l, c, t.located), h = ad(t.mode, `Hunk ${c + 1} of ${t.hunks.length}${t.located ? `, ${Cu(l)}` : ", position in file not known"}`), g = ed("div", "diff-scroll");
			g.appendChild(h.table), f.appendChild(g), e.appendChild(f);
			for (let e = 0; e < m.length; e += 50) {
				let c = m.slice(e, e + 50);
				i + c.length > t.rows && (c = c.slice(0, Math.max(0, t.rows - i)), s = !0);
				let l = document.createDocumentFragment();
				for (let e of id(c, t.mode, r, t.located)) l.appendChild(e);
				if (h.body.appendChild(l), i += c.length, a += c.length, s) break;
				if (a >= qu || performance.now() - o > Ju) {
					if (a = 0, await Wu(), !n) return;
					o = performance.now();
				}
			}
			if (s) break;
		}
		let c = u.get(t.hunks.length);
		if (c && !s) {
			let t = ed("div", "diff-gap-wrap");
			t.dataset.gap = c.key, p(t, c), e.appendChild(t);
		}
		if (s) {
			let n = t.hunks.reduce((e, t) => e + t.lines.length, 0), r = ed("button", "diff-more", `Show ${Math.min(Ku, n - i).toLocaleString("en-US")} more lines`);
			r.type = "button", r.dataset.testid = "diff-more", r.onclick = () => t.onMore?.(), e.appendChild(r);
		}
		t.onRendered?.(), Gu(e, "built"), g();
	}
	async function g() {
		let i = Hu(t.path), a = t.sig ? `${t.sig}|${i ?? ""}` : void 0, o = a ? Qu.get(a) : void 0;
		if (!o) {
			try {
				o = await Ql(t.hunks, i, Yu);
			} catch {
				return;
			}
			a && $u(a, o);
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
			let r = $l(t);
			for (let t of e) t.innerHTML = r, t.dataset.hl = "1";
			if (performance.now() - c > Ju) {
				if (await Wu(), !n) return;
				c = performance.now();
			}
		}
		e.dataset.hl = "1", t.onRendered?.(), Gu(e, "highlighted");
	}
	return h(), () => {
		n = !1;
	};
}
function ld(e) {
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
function ud(e) {
	let t, n = () => {};
	E(() => {
		let r = e.input;
		n(), n = cd(t, r);
	}), P(() => n());
	let r = (e) => {
		let n = ld(t);
		n !== null && e.clipboardData && (e.clipboardData.setData("text/plain", n), e.preventDefault());
	}, i = (e) => {
		let n = e.target.closest?.(".dl-l, .dl-r");
		n ? t.dataset.sel = n.classList.contains("dl-l") ? "l" : "r" : delete t.dataset.sel;
	};
	return (() => {
		var n = Uu();
		n.$$mousedown = i, n.addEventListener("copy", r);
		var a = t;
		return typeof a == "function" ? Y(a, n) : t = n, T(() => $e(n, `diff-body ${e.class ?? ""}`)), n;
	})();
}
K(["mousedown"]);
// src/web/conversation/review/scopes.ts
var dd = (e) => !e.ok && e.kind === "unavailable", fd = (e) => e.ok ? "" : e.kind === "unavailable" ? "The review is not available through this app version." : e.message, pd = {
	unknown: "the file’s content before or after was not recorded",
	"too-large": "the file is larger than the 1 MB the daemon keeps",
	"too-different": "the change is too large to compute"
}, md = (e) => pd[e ?? "unknown"], hd = (e, t, n = {}) => ({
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
}), gd = (e, t, n) => ({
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
}), _d = (e) => [
	ju({
		status: e.status,
		add: e.add,
		del: e.del,
		hunks: e.net?.hunks ?? null
	}),
	e.netWhy ?? "",
	e.outside ? "o" : "",
	...e.edits.map((e) => `${e.key}:${e.omitted ? "x" : ""}${ju(e)}`)
].join("§");
function vd(e, t) {
	let n = {
		path: e.path,
		status: e.status,
		add: e.add,
		del: e.del,
		net: e.net ? hd("net", e.net) : null,
		...e.netWhy ? { netWhy: e.netWhy } : {},
		...e.outside ? { outside: !0 } : {},
		edits: e.edits.map((n) => gd(n, e.status, t))
	};
	return {
		...n,
		beyondCap: !!e.net?.truncated,
		sig: _d(n)
	};
}
function yd(e) {
	let t = e.turns[0], n = e.session?.status ?? t?.status ?? "modified", r = [];
	for (let t of e.turns) if (t.net) r.push(hd(`t:${t.n}`, t.net, {
		label: `Turn ${t.n}`,
		n: t.n,
		...t.edits[0] ? { call: t.edits[0].call } : {}
	}));
	else for (let e of t.edits) r.push({
		...gd(e, t.status, t.n),
		label: `Turn ${t.n} · ${e.tool}`
	});
	let i = e.session?.add ?? e.turns.reduce((e, t) => e + t.add, 0), a = e.session?.del ?? e.turns.reduce((e, t) => e + t.del, 0), o = {
		path: e.path,
		status: n,
		add: i,
		del: a,
		net: e.session ? hd("net", e.session) : null,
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
		sig: _d(o)
	};
}
function bd(e, t) {
	let n = {
		path: e.path,
		...e.oldPath ? { oldPath: e.oldPath } : {},
		status: e.status,
		add: e.add,
		del: e.del,
		...e.binary ? { binary: !0 } : {},
		net: hd("git", e),
		edits: []
	};
	return t && t.add === -1 && (n.add = -1), {
		...n,
		beyondCap: !!e.truncated,
		sig: _d(n)
	};
}
function xd(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.runs) for (let e of n.files) {
		let n = t.get(e.path);
		if (!n) {
			t.set(e.path, e);
			continue;
		}
		let { net: r, netWhy: i, ...a } = n;
		t.set(e.path, {
			...a,
			net: null,
			add: n.add + e.add,
			del: n.del + e.del,
			edits: [...n.edits, ...e.edits]
		});
	}
	return [...t.values()];
}
function Sd(e, t) {
	let { session: n, client: r } = t, i = pi(e), a = mi(e), o = fi(e), s = i !== null || o !== null, [c, l] = C(Ui(`list|${e}`) ?? {
		state: "loading",
		files: []
	}), [u, d] = Yt(Ui(`files|${e}`) ?? {}), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Map(), h = 0, g = !1, _ = () => {
		Wi(`list|${e}`, c()), Wi(`files|${e}`, { ...u });
	};
	function v(n, r) {
		let i = u[n];
		if (i?.state === "ready" && i.data.sig === r.sig) return;
		let a = Ii(e, n), o = Vi(a);
		o && o !== r.sig && Hi(a, null);
		for (let e of [...m.keys()]) e.startsWith(`${n}|`) && m.delete(e);
		i?.state === "ready" && t.onChange?.(n), d(n, $t({
			state: "ready",
			data: r
		})), _();
	}
	let y = (t, n) => {
		(n.ok || n.kind !== "cancelled") && (e === "s" && dd(n) && !Object.values(u).some((e) => e?.state === "ready") && l((e) => ({
			...e,
			state: "unavailable",
			message: fd(n),
			notServed: !0
		})), u[t]?.state !== "ready" && d(t, {
			state: "error",
			message: fd(n) || "Could not load this file.",
			unavailable: dd(n)
		}));
	}, b = (e) => {
		let t = n.state.index?.turns[e - 1];
		return t?.sealed ? t.rev : void 0;
	}, x = () => {
		let e = o ? n.agents.state.agents[o] : void 0;
		return e?.sealed ? e.rev : void 0;
	}, S = () => o ? n.agents.state.agents[o]?.turn : void 0, w = async (e, t = {}) => {
		let n = await r.agentChanges(o, x(), {
			path: e,
			...t
		});
		return n.ok ? xd(n.data).find((t) => t.path === e) : void 0;
	};
	async function T() {
		let e = ++h, t = x(), n = await r.agentChanges(o, t);
		if (g || e !== h) return;
		if (!n.ok) {
			if (n.kind === "cancelled") return;
			l((e) => ({
				...e,
				state: dd(n) ? "unavailable" : "error",
				message: fd(n),
				notServed: dd(n)
			}));
			return;
		}
		let i = xd(n.data), a = await Promise.all(i.filter((e) => p.has(e.path)).map((e) => w(e.path, { full: !0 })));
		if (g || e !== h) return;
		let s = /* @__PURE__ */ new Map();
		for (let e of a) e && s.set(e.path, e);
		let c = S();
		A(() => {
			for (let e of i) v(e.path, vd(s.get(e.path) ?? e, c));
			for (let e of Object.keys(u)) i.some((t) => t.path === e) || d(e, void 0);
			l({
				state: "ready",
				files: i.map((e) => ({
					path: e.path,
					status: e.status,
					add: e.add,
					del: e.del
				}))
			});
		}), _();
	}
	async function E() {
		let e = ++h, t = i;
		n.ensureLoaded(t);
		let a = b(t), o = await r.turnChanges(t, a);
		if (g || e !== h) return;
		if (!o.ok) {
			if (o.kind === "cancelled") return;
			l((e) => ({
				...e,
				state: dd(o) ? "unavailable" : "error",
				message: fd(o),
				notServed: dd(o)
			}));
			return;
		}
		let s = await Promise.all(o.data.files.filter((e) => p.has(e.path)).map((e) => r.turnChanges(t, a, {
			path: e.path,
			full: !0
		})));
		if (g || e !== h) return;
		let c = /* @__PURE__ */ new Map();
		for (let e of s) e.ok && e.data.files[0] && c.set(e.data.files[0].path, e.data.files[0]);
		A(() => {
			for (let e of o.data.files) v(e.path, vd(c.get(e.path) ?? e, t));
			for (let e of Object.keys(u)) o.data.files.some((t) => t.path === e) || d(e, void 0);
			l({
				state: "ready",
				files: o.data.files.map((e) => ({
					path: e.path,
					status: e.status,
					add: e.add,
					del: e.del
				}))
			});
		}), _();
	}
	function D() {
		let e = n.state.index?.files ?? [], t = j(c).notServed && !Object.values(u).some((e) => e?.state === "ready");
		l({
			state: t ? "unavailable" : "ready",
			...t ? {
				notServed: !0,
				message: j(c).message
			} : {},
			files: e.map((e) => {
				let t = u[e.path];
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
	async function O(e, t) {
		let n = await r.fileChanges(e, {
			signal: t,
			...p.has(e) ? { full: !0 } : {}
		});
		if (!g) {
			if (!n.ok) return y(e, n);
			v(e, yd(n.data)), D();
		}
	}
	let k = "";
	async function M() {
		let e = ++h, t = await r.gitSummary(a);
		if (g || e !== h) return;
		if (!t.ok) {
			if (t.kind === "cancelled") return;
			l((e) => ({
				...e,
				state: e.files.length && !dd(t) ? "ready" : dd(t) ? "unavailable" : "error",
				message: fd(t),
				notServed: dd(t)
			}));
			return;
		}
		if ("unavailable" in t.data) {
			l({
				state: "unavailable",
				files: [],
				message: t.data.message || t.data.unavailable,
				fetchedAt: Date.now()
			});
			return;
		}
		let n = t.data, i = new Map(c().files.map((e) => [e.path, e]));
		k = n.base.sha;
		let o = [];
		for (let e of n.files) {
			let t = i.get(e.path);
			t && t.add === e.add && t.del === e.del && t.status === e.status && t.oldPath === e.oldPath || o.push(e.path);
		}
		A(() => {
			l({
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
			for (let e of Object.keys(u)) n.files.some((t) => t.path === e) || d(e, void 0);
		}), _();
		for (let e of /* @__PURE__ */ new Set([...o.filter((e) => u[e]), ...f.keys()])) N(e);
	}
	async function N(e, t) {
		let n = await r.gitFile(a, e, {
			signal: t,
			...p.has(e) ? { full: !0 } : {}
		});
		if (!g) {
			if (!n.ok) return y(e, n);
			k && n.data.base?.sha && n.data.base.sha !== k && (k = n.data.base.sha, M()), v(e, bd(n.data, c().files.find((t) => t.path === e)));
		}
	}
	let P = (t, n) => e === "s" ? O(t, n) : a ? N(t, n) : o ? T() : E();
	return {
		key: e,
		list: c,
		file: (e) => u[e],
		want(e) {
			if (s || f.has(e)) return;
			let t = new AbortController();
			f.set(e, t), u[e]?.state !== "ready" && (u[e] || d(e, { state: "loading" }), P(e, t.signal));
		},
		unwant(e) {
			let t = f.get(e);
			t && (f.delete(e), t.abort(), u[e]?.state === "loading" && d(e, void 0));
		},
		async showFull(e) {
			if (p.add(e), o) {
				let t = await w(e, { full: !0 });
				t && v(e, vd(t, S()));
			} else if (i !== null) {
				let t = await r.turnChanges(i, b(i), {
					path: e,
					full: !0
				});
				t.ok && t.data.files[0] && v(e, vd(t.data.files[0], i));
			} else await P(e);
		},
		async loadOmitted(e) {
			if (o) {
				let t = await w(e);
				t && v(e, vd(t, S()));
				return;
			}
			if (i === null) return void await P(e);
			let t = await r.turnChanges(i, b(i), { path: e });
			t.ok && t.data.files[0] && v(e, vd(t.data.files[0], i));
		},
		fullContext(t, n) {
			let s = `${t}|${n}`, c = m.get(s);
			return c || (c = (async () => {
				if (a) {
					let e = await r.gitFile(a, t, { ctx: "all" });
					return e.ok && !e.data.truncated ? e.data.hunks : null;
				}
				let s = (e, t) => {
					if (!e) return null;
					if (t === "net") return e.net && !e.net.truncated ? e.net.hunks : null;
					let n = e.edits.find((e) => `e:${e.call}` === t);
					return n?.hunks && !n.truncated ? n.hunks : null;
				};
				if (o) return s(await w(t, { ctx: "all" }), n);
				if (e === "s") {
					if (n === "net") {
						let e = await r.fileChanges(t, { ctx: "all" });
						return e.ok && e.data.session && !e.data.session.truncated ? e.data.session.hunks : null;
					}
					let e = u[t], i = e?.state === "ready" ? e.data.edits.find((e) => e.key === n) : void 0;
					if (!i?.n) return null;
					let a = await r.turnChanges(i.n, b(i.n), {
						path: t,
						ctx: "all"
					});
					return a.ok ? s(a.data.files[0], n.startsWith("t:") ? "net" : n) : null;
				}
				let c = await r.turnChanges(i, b(i), {
					path: t,
					ctx: "all"
				});
				return c.ok ? s(c.data.files[0], n) : null;
			})(), m.set(s, c), c.then((e) => {
				e === null && m.delete(s);
			}), c);
		},
		async refresh() {
			if (o) return T();
			if (i !== null) return E();
			if (a) return M();
			D(), await Promise.all([...f.keys()].map((e) => O(e)));
		},
		refreshFiles(t) {
			e === "s" && D();
			for (let e of t) (f.has(e) || u[e]) && P(e);
		},
		dispose() {
			g = !0;
			for (let e of f.values()) e.abort();
			f.clear();
		}
	};
}
// src/web/conversation/review/FileDiff.tsx
var Cd = /*#__PURE__*/ G("<span class=rv-marker tabindex=0><span class=sr-only>: "), wd = /*#__PURE__*/ G("<span data-testid=rv-status>"), Td = /*#__PURE__*/ G("<span class=add>+"), Ed = /*#__PURE__*/ G("<span class=del>−"), Dd = /*#__PURE__*/ G("<div class=rv-seg role=group aria-label=\"Net change or individual edits\"><button type=button class=rv-seg-btn data-testid=rv-view-net>Net</button><button type=button class=rv-seg-btn data-testid=rv-view-edits>"), Od = /*#__PURE__*/ G("<div class=rv-fbody>"), kd = /*#__PURE__*/ G("<section class=rv-file data-testid=rv-file><div class=rv-sentinel></div><div class=rv-fhead data-testid=rv-fhead><button type=button class=\"rv-icon rv-collapse\"data-testid=rv-collapse></button><span class=rv-fpath><span data-testid=rv-fpath></span></span><span class=rv-counts data-testid=rv-counts></span><span class=rv-markers></span><span class=rv-spacer></span><button type=button class=rv-btn data-testid=rv-copy-path></button><label class=rv-viewed title=\"Mark viewed (m)\"><input type=checkbox data-testid=rv-viewed><span aria-hidden=true>Viewed"), Ad = /*#__PURE__*/ G("<span class=rv-old>"), jd = /*#__PURE__*/ G("<span class=rv-dim> edit"), Md = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-loading>Loading…"), Nd = /*#__PURE__*/ G("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), Pd = /*#__PURE__*/ G("<div class=rv-byturn role=group aria-label=\"By turn\"data-testid=rv-byturn><span class=rv-dim>By turn"), Fd = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-binary>Binary file"), Id = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-too-large>New file, too large to show."), Ld = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-renamed>Renamed without changes: <!> → "), Rd = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-net-why>Net change not available: <!>. The edits show in order."), zd = /*#__PURE__*/ G("<button type=button class=rv-chip data-testid=rv-byturn-btn>Turn <!> <span class=add>+</span> <span class=del>−"), Bd = /*#__PURE__*/ G("<button type=button class=rv-btn data-testid=rv-show-in-conv>Show in conversation"), Vd = /*#__PURE__*/ G("<div class=rv-edit data-testid=rv-edit><div class=rv-ehead><span class=rv-elabel></span><span class=rv-counts><span class=add>+</span> <span class=del>−</span></span><span class=rv-spacer>"), Hd = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-omitted>This <!> was left out of the answer to keep it small (+<!> −<!>). <button type=button class=rv-btn data-testid=rv-load-omitted>"), Ud = /*#__PURE__*/ G("<div class=\"rv-note rv-dim\"data-testid=rv-unlocated>Position in file not known: the lines show without line numbers."), Wd = /*#__PURE__*/ G("<button type=button class=rv-btn data-testid=rv-show-full>"), Gd = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-truncated>Showing <!> of <!> lines. "), Kd = /*#__PURE__*/ G("<span data-testid=rv-beyond-cap>The rest is too large to show."), qd = (e) => e.toLocaleString("en-US");
function Jd(e) {
	return (() => {
		var t = Cd(), n = t.firstChild;
		return n.firstChild, X(t, () => e.text, n), X(n, () => e.why, null), T((n) => {
			var r = e.why, i = e.testid ?? "rv-marker";
			return r !== n.e && q(t, "title", n.e = r), i !== n.t && q(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function Yd(e) {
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
function Xd(e) {
	let t = [];
	e?.outside && t.push({
		text: "also changed outside Claude’s edits",
		why: "The file changed between Claude’s edits (a command, a formatter or the person); the net change includes that."
	});
	let n = /* @__PURE__ */ new Set();
	for (let r of e?.edits ?? []) for (let e of Yd(r.edit)) n.has(e.text) || (n.add(e.text), t.push(e));
	return t;
}
function Zd(e, t, n) {
	return !e || !e.edits.length || t.startsWith("g:") ? "net" : e.net ? n ?? "net" : "edits";
}
var Qd = (e, t) => !!e && !!e.net && e.edits.length > 0 && !t.startsWith("g:") && (e.edits.length > 1 || t === "s"), $d = [
	"added",
	"modified",
	"deleted",
	"renamed",
	"untracked"
];
function ef(e) {
	let t = () => e.status && $d.includes(e.status) ? e.status : void 0;
	return (() => {
		var e = wd();
		return X(e, (() => {
			var e = W(() => !!t());
			return () => e() ? Ru[t()] : "•";
		})()), T((n) => {
			var r = `rv-status st-${t() ?? "unknown"}`, i = t() ? zu[t()] : "changed", a = t() ? zu[t()] : "changed";
			return r !== n.e && $e(e, n.e = r), i !== n.t && q(e, "title", n.t = i), a !== n.a && q(e, "aria-label", n.a = a), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
function tf(e) {
	let t, n = () => Ii(e.scopeKey, e.file.path), r = () => Li(n()), i = () => e.scope.file(e.file.path), a = () => {
		let e = i();
		return e?.state === "ready" ? e.data : void 0;
	}, o = () => a()?.sig, s = () => Bi(n(), o()), c = () => r().collapsed ?? (s() || Fu({
		path: e.file.path,
		status: a()?.status ?? e.file.status,
		add: a()?.add ?? e.file.add ?? 0,
		del: a()?.del ?? e.file.del ?? 0
	})), [l, u] = C(!1), [d, f] = C(null), [p, m] = C(!1);
	N(() => {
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
		r.observe(t), i.observe(t), P(() => {
			r.disconnect(), i.disconnect(), e.scope.unwant(e.file.path);
		});
	}), E(() => {
		l() && queueMicrotask(() => f(null));
	});
	let h = () => Ri(n(), { collapsed: !c() }), g = (e) => {
		e && o() ? (Hi(n(), o()), Ri(n(), { collapsed: !0 })) : (Hi(n(), null), Ri(n(), { collapsed: !1 }));
	}, _ = async () => {
		try {
			await navigator.clipboard.writeText(e.shown);
		} catch {
			return;
		}
		m(!0), setTimeout(() => m(!1), 1500);
	}, v = () => Zd(a(), e.scopeKey, r().view), y = () => Qd(a(), e.scopeKey), b = D(() => Xd(a())), x = () => a()?.add ?? e.file.add, S = () => a()?.del ?? e.file.del, w = () => a()?.status ?? e.file.status, O = () => `${e.shown}, ${w() ? zu[w()] : "changed"}${x() !== void 0 && x() >= 0 ? `, ${x()} added, ${S() ?? 0} removed` : ""}`, k = () => {
		let t = a();
		if (!t) {
			let t = Math.max(0, e.file.add ?? 0) + Math.max(0, e.file.del ?? 0);
			return t ? 24 + Math.min(t + 6, Ku) * 20 : 64;
		}
		let n = Iu(v() === "net" ? t.net?.hunks ?? [] : t.edits.flatMap((e) => e.hunks));
		return 40 + Math.min(n, r().rows ?? 1500) * 20;
	};
	return (() => {
		var r = kd(), u = r.firstChild, f = u.nextSibling, m = f.firstChild, C = m.nextSibling, E = C.firstChild, D = C.nextSibling, A = D.nextSibling, j = A.nextSibling.nextSibling, M = j.nextSibling.firstChild, N = t;
		return typeof N == "function" ? Y(N, r) : t = r, m.$$click = h, X(m, () => c() ? "▸" : "▾"), X(f, B(ef, { get status() {
			return w();
		} }), C), X(C, B(H, {
			get when() {
				return a()?.oldPath ?? e.file.oldPath;
			},
			children: (e) => [(() => {
				var t = Ad();
				return X(t, e), t;
			})(), " → "]
		}), E), X(E, () => e.shown), X(D, B(H, {
			get when() {
				return W(() => x() !== void 0)() && x() >= 0;
			},
			get fallback() {
				return B(H, {
					get when() {
						return e.file.edits;
					},
					children: (e) => (() => {
						var t = jd();
						return X(t, e, t.firstChild), X(t, () => e() === 1 ? "" : "s", null), t;
					})()
				});
			},
			get children() {
				return [
					(() => {
						var e = Td();
						return e.firstChild, X(e, () => qd(x()), null), e;
					})(),
					" ",
					(() => {
						var e = Ed();
						return e.firstChild, X(e, () => qd(S() ?? 0), null), e;
					})()
				];
			}
		})), X(A, B(V, {
			get each() {
				return b();
			},
			children: (e) => B(Jd, {
				get text() {
					return e.text;
				},
				get why() {
					return e.why;
				}
			})
		})), j.$$click = _, X(j, () => p() ? "Copied" : "Copy path"), M.addEventListener("change", (e) => g(e.currentTarget.checked)), X(f, B(H, {
			get when() {
				return y();
			},
			get children() {
				var t = Dd(), r = t.firstChild, i = r.nextSibling;
				return r.$$click = () => Ri(n(), { view: "net" }), i.$$click = () => Ri(n(), { view: "edits" }), X(i, (() => {
					var t = W(() => e.scopeKey === "s");
					return () => t() ? `${a().byTurn?.length ?? 0} turns` : `${a().edits.length} edits`;
				})()), T((e) => {
					var t = v() === "net", n = v() === "edits";
					return t !== e.e && q(r, "aria-pressed", e.e = t), n !== e.t && q(i, "aria-pressed", e.t = n), e;
				}, {
					e: void 0,
					t: void 0
				}), t;
			}
		}), null), X(r, B(H, {
			get when() {
				return !c();
			},
			get children() {
				var t = Od();
				return X(t, B(H, {
					get when() {
						return l();
					},
					get children() {
						return B(ze, {
							get fallback() {
								return (() => {
									var e = Md();
									return T((t) => nt(e, "height", `${k()}px`)), e;
								})();
							},
							get children() {
								return [B(U, {
									get when() {
										return W(() => i()?.state === "error")() && i();
									},
									children: (t) => (() => {
										var n = Nd(), r = n.firstChild, i = r.nextSibling;
										return X(n, () => t().message, r), i.$$click = () => e.scope.refreshFiles([e.file.path]), n;
									})()
								}), B(U, {
									get when() {
										return a();
									},
									children: (t) => B(nf, Ne(e, {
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
				})), T((e) => tt(t, l() ? void 0 : { height: `${k()}px` }, e)), t;
			}
		}), null), T((t) => {
			var n = !!c(), i = !!s(), a = e.file.path, l = O(), f = d() === null ? void 0 : { "min-height": `${d()}px` }, p = e.file.path, h = !c(), g = `${c() ? "Expand" : "Collapse"} ${e.shown}`, _ = c() ? "Expand (x)" : "Collapse (x)", v = e.absolute, y = `Copy the path ${e.shown}`, b = e.absolute, x = !o(), S = `Viewed ${e.shown}`;
			return n !== t.e && r.classList.toggle("collapsed", t.e = n), i !== t.t && r.classList.toggle("viewed", t.t = i), a !== t.a && q(r, "data-path", t.a = a), l !== t.o && q(r, "aria-label", t.o = l), t.i = tt(r, f, t.i), p !== t.n && q(u, "data-path", t.n = p), h !== t.s && q(m, "aria-expanded", t.s = h), g !== t.h && q(m, "aria-label", t.h = g), _ !== t.r && q(m, "title", t.r = _), v !== t.d && q(C, "title", t.d = v), y !== t.l && q(j, "aria-label", t.l = y), b !== t.u && q(j, "title", t.u = b), x !== t.c && (M.disabled = t.c = x), S !== t.w && q(M, "aria-label", t.w = S), t;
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
		}), T(() => M.checked = s()), r;
	})();
}
function nf(e) {
	let t = () => e.data;
	return [B(H, {
		get when() {
			return W(() => e.scopeKey === "s")() && t().byTurn?.length;
		},
		get children() {
			var n = Pd();
			return n.firstChild, X(n, B(V, {
				get each() {
					return t().byTurn;
				},
				children: (t) => (() => {
					var n = zd(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling;
					i.firstChild;
					var a = i.nextSibling.nextSibling;
					return a.firstChild, n.$$click = () => e.onOpenTurn(t.n, e.file.path), X(n, () => t.n, r), X(i, () => t.add, null), X(a, () => t.del, null), n;
				})()
			}), null), n;
		}
	}), B(ze, { get children() {
		return [
			B(U, {
				get when() {
					return t().binary;
				},
				get children() {
					return Fd();
				}
			}),
			B(U, {
				get when() {
					return t().add === -1;
				},
				get children() {
					return Id();
				}
			}),
			B(U, {
				get when() {
					return W(() => !(t().status !== "renamed" || t().net?.hunks.length))() && !t().edits.length;
				},
				get children() {
					var e = Ld(), n = e.firstChild.nextSibling;
					return n.nextSibling, X(e, () => t().oldPath, n), X(e, () => t().path, null), e;
				}
			}),
			B(U, {
				get when() {
					return W(() => e.view === "net")() && t().net;
				},
				children: (t) => B(rf, Ne(e, { get part() {
					return t();
				} }))
			}),
			B(U, {
				when: !0,
				get children() {
					return [B(H, {
						get when() {
							return W(() => !t().net)() && !e.scopeKey.startsWith("g:");
						},
						get children() {
							var e = Rd(), n = e.firstChild.nextSibling;
							return n.nextSibling, X(e, () => md(t().netWhy), n), e;
						}
					}), B(V, {
						get each() {
							return t().edits;
						},
						children: (t) => (() => {
							var n = Vd(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild;
							o.firstChild;
							var s = o.nextSibling.nextSibling;
							s.firstChild;
							var c = a.nextSibling;
							return X(i, () => t.label), X(o, () => t.add, null), X(s, () => t.del, null), X(r, B(V, {
								get each() {
									return Yd(t.edit);
								},
								children: (e) => B(Jd, {
									get text() {
										return e.text;
									},
									get why() {
										return e.why;
									}
								})
							}), c), X(r, B(H, {
								get when() {
									return W(() => !!t.call)() && t.n !== void 0;
								},
								get children() {
									var n = Bd();
									return n.$$click = () => e.onShowInConversation(t.n, t.call), n;
								}
							}), null), X(n, B(rf, Ne(e, { part: t })), null), T(() => q(n, "data-call", t.edit?.call)), n;
						})()
					})];
				}
			})
		];
	} })];
}
function rf(e) {
	let t = () => Ii(e.scopeKey, e.file.path), n = () => Li(t()), [r, i] = C(!1), a = () => e.part.key, o = D(() => ({
		hunks: e.part.hunks,
		located: e.part.located,
		path: e.file.path,
		mode: e.mode,
		expandable: !!e.part.expandable,
		status: e.part.status,
		loadFull: () => e.scope.fullContext(e.file.path, e.part.key),
		gaps: j(() => (n().gaps ?? {})[a()]),
		onGaps: (e) => Ri(t(), { gaps: {
			...j(() => n().gaps) ?? {},
			[a()]: e
		} }),
		rows: n().rows ?? 1500,
		onMore: () => Ri(t(), { rows: (n().rows ?? 1500) + Ku }),
		sig: `${e.data.sig}#${e.part.key}`,
		scroller: e.scroller,
		onRendered: e.onRendered
	}), void 0, { equals: (e, t) => e.hunks === t.hunks && e.located === t.located && e.path === t.path && e.mode === t.mode && e.expandable === t.expandable && e.status === t.status && e.rows === t.rows && e.sig === t.sig }), s = () => e.part.hunks.reduce((e, t) => e + t.lines.length, 0);
	return B(ze, { get children() {
		return [B(U, {
			get when() {
				return e.part.omitted;
			},
			get children() {
				var t = Hd(), n = t.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling, s = o.nextSibling.nextSibling;
				return X(t, () => e.part.edit ? "edit" : "diff", n), X(t, () => e.part.add, a), X(t, () => e.part.del, o), s.$$click = () => {
					i(!0), e.scope.loadOmitted(e.file.path).finally(() => i(!1));
				}, X(s, () => r() ? "Loading…" : "Load"), T(() => s.disabled = r()), t;
			}
		}), B(U, {
			when: !0,
			get children() {
				return [
					B(H, {
						get when() {
							return W(() => !e.part.located)() && e.part.hunks.length;
						},
						get children() {
							return Ud();
						}
					}),
					B(ud, { get input() {
						return o();
					} }),
					B(H, {
						get when() {
							return e.part.truncated;
						},
						children: (a) => (() => {
							var o = Gd(), c = o.firstChild.nextSibling, l = c.nextSibling.nextSibling;
							return l.nextSibling, X(o, () => qd(s()), c), X(o, () => qd(a().lines), l), X(o, B(H, {
								get when() {
									return !n().full;
								},
								get fallback() {
									return Kd();
								},
								get children() {
									var n = Wd();
									return n.$$click = () => {
										i(!0), Ri(t(), { full: !0 }), e.scope.showFull(e.file.path).finally(() => i(!1));
									}, X(n, () => r() ? "Loading…" : "Show full"), T(() => n.disabled = r()), n;
								}
							}), null), o;
						})()
					})
				];
			}
		})];
	} });
}
K(["click"]);
// src/web/conversation/review/InlineDiff.tsx
var af = /*#__PURE__*/ G("<button type=button class=call-review data-testid=call-open-review>"), of = /*#__PURE__*/ G("<div class=inline-diff data-testid=inline-diff>"), sf = /*#__PURE__*/ G("<div class=call-loading>Loading…"), cf = /*#__PURE__*/ G("<div class=call-loading data-testid=inline-diff-failed> "), lf = /*#__PURE__*/ G("<div class=inline-markers>"), uf = /*#__PURE__*/ G("<span data-testid=inline-more> more line<!> · "), df = /*#__PURE__*/ G("<div class=inline-foot>"), ff = /*#__PURE__*/ G("<span class=rv-marker data-testid=rv-marker>"), pf = /*#__PURE__*/ G("<div class=call-loading>No lines changed.");
function mf(e, t) {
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
var hf = (e) => {
	let t = e;
	return !!t && t.v === 1 && typeof t.path == "string" && Array.isArray(t.hunks) && t.hunks.every((e) => Array.isArray(e?.lines));
};
function gf(e) {
	let t = Et(), n = async () => {
		let n = yu(t), r = e.ctx.agent ? await n.agentChanges(e.ctx.agent, e.ctx.agentRev).then((e) => e.ok ? {
			ok: !0,
			data: { files: e.data.runs.flatMap((e) => e.files) }
		} : e) : await n.turnChanges(e.ctx.n, e.ctx.rev);
		if (!r.ok) return {
			ok: !1,
			why: r.kind === "unavailable" ? "The diff is not available through this app version." : "The diff could not be loaded."
		};
		for (let t of r.data.files) {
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
	}, [r] = k(() => e.call.change?.ref ?? `turn:${e.ctx.n}:${e.call.id}`, async () => {
		let r = e.call.change?.ref;
		if (!r) return n();
		try {
			let i = await Fr(t, e.session, r);
			if (i.truncated !== null) return {
				ok: !1,
				why: "This edit is too large to show here."
			};
			let a = JSON.parse(i.text);
			return hf(a) ? {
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
		return e?.ok ? mf(e.v.hunks, 120) : null;
	}), a = () => {
		let e = r();
		return e ? e.ok ? e.v.path : e.path : void 0;
	}, o = () => bi({
		scope: `t:${e.ctx.n}`,
		...a() ? { path: a() } : {},
		call: e.call.id,
		...e.ctx.agent ? { agent: e.ctx.agent } : {}
	}), s = (t = "Open in review") => (() => {
		var n = af();
		return n.$$click = o, X(n, t), T(() => q(n, "title", a() ? `Review ${xr(e.ctx.workspace, a())} in this turn's changes` : "Review this turn's changes")), n;
	})();
	return (() => {
		var t = of();
		return X(t, B(ze, {
			get fallback() {
				return sf();
			},
			get children() {
				return [B(U, {
					get when() {
						return W(() => !(!r() || r().ok))() && r();
					},
					children: (e) => (() => {
						var t = cf();
						return X(t, () => e().why, t.firstChild), X(t, s, null), t;
					})()
				}), B(U, {
					get when() {
						return W(() => !!r()?.ok)() && r().v;
					},
					children: (t) => [
						B(H, {
							get when() {
								return Yd(t().edit).length;
							},
							get children() {
								var e = lf();
								return X(e, B(V, {
									get each() {
										return Yd(t().edit);
									},
									children: (e) => (() => {
										var t = ff();
										return X(t, () => e.text), T(() => q(t, "title", e.why)), t;
									})()
								})), e;
							}
						}),
						B(H, {
							get when() {
								return t().hunks.length;
							},
							get fallback() {
								return pf();
							},
							get children() {
								return B(ud, {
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
							var e = df();
							return X(e, B(H, {
								get when() {
									return i().more > 0;
								},
								get children() {
									var e = uf(), t = e.firstChild, n = t.nextSibling;
									return n.nextSibling, X(e, () => i().more.toLocaleString("en-US"), t), X(e, () => i().more === 1 ? "" : "s", n), e;
								}
							}), null), X(e, s, null), e;
						})()
					]
				})];
			}
		})), t;
	})();
}
K(["click"]);
// src/web/conversation/agents/slot.ts
var [_f, vf] = C(), yf = (e) => {
	vf(() => e);
}, [bf, xf] = C(), [Sf, Cf] = C(), wf = (e) => {
	xf(() => e);
}, Tf = (e) => {
	Cf(() => e);
}, Ef = /*#__PURE__*/ G("<div class=call-part><div class=call-part-title>"), Df = /*#__PURE__*/ G("<div class=call-loading>Loading…"), Of = /*#__PURE__*/ G("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), kf = /*#__PURE__*/ G("<div class=call-loading>(empty)"), Af = /*#__PURE__*/ G("<span class=call-counts><span class=add>+</span> <span class=del>−"), jf = /*#__PURE__*/ G("<div class=call-loading data-testid=call-running>Running…"), Mf = /*#__PURE__*/ G("<span class=call-status>"), Nf = /*#__PURE__*/ G("<div class=call-body><details class=call-raw data-testid=call-raw><summary>Raw input and output"), Pf = /*#__PURE__*/ G("<details data-testid=tool-call><summary><b></b> "), Ff = /*#__PURE__*/ G("<span class=call-label>"), If = /*#__PURE__*/ G("<span class=call-label data-testid=call-att-name>"), Lf = /*#__PURE__*/ G("<span class=call-att data-testid=call-att>attachment"), Rf = /*#__PURE__*/ G("<div class=call-body>"), zf = /*#__PURE__*/ G("<span class=tg-failed data-testid=tg-failed> · <!> failed"), Bf = /*#__PURE__*/ G("<div class=tool-calls>"), Vf = /*#__PURE__*/ G("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), Hf = /*#__PURE__*/ G("<span class=tg-running data-testid=tg-running> · running: "), Uf = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function Wf(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var Gf = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Kf(e) {
	let t = Et(), [n, r] = C(!1), [i] = k(() => ({
		h: e.hash,
		f: n()
	}), (n) => Fr(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = Ef();
		return X(t.firstChild, () => e.title), X(t, B(H, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return Df();
			},
			children: (t) => [B(H, {
				get when() {
					return t().text;
				},
				get fallback() {
					return kf();
				},
				get children() {
					return B(mu, { get text() {
						return Wf(t().text, e.lang);
					} });
				}
			}), B(H, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = Of(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return X(e, () => Uf(new Blob([t().text]).size), n), X(e, () => Uf(t().truncated), a), o.$$click = () => r(!0), X(o, () => i.loading ? "Loading…" : "Load full"), T(() => o.disabled = i.loading), e;
				}
			})]
		}), null), T(() => q(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var qf = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function Jf(e) {
	return (() => {
		var t = Af(), n = t.firstChild;
		n.firstChild;
		var r = n.nextSibling.nextSibling;
		return r.firstChild, X(n, () => e.add.toLocaleString("en-US"), null), X(r, () => e.del.toLocaleString("en-US"), null), T((n) => {
			var r = e.testid, i = `${e.add} added, ${e.del} removed`;
			return r !== n.e && q(t, "data-testid", n.e = r), i !== n.t && q(t, "aria-label", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
var Yf = (e, t) => !!t && e.status === "done" && Cr.has(e.name);
function Xf(e) {
	let t = () => `c:${e.call.id}`, n = () => un(t()), [r, i] = C(!1), a, o, s = () => [B(Kf, {
		get session() {
			return e.session;
		},
		title: "Input",
		get hash() {
			return e.call.inRef;
		},
		lang: "json"
	}), B(ze, { get children() {
		return [B(U, {
			get when() {
				return e.call.outRef;
			},
			children: (t) => B(Kf, {
				get session() {
					return e.session;
				},
				title: "Output",
				get hash() {
					return t();
				},
				lang: "text"
			})
		}), B(U, {
			get when() {
				return e.call.status === "running";
			},
			get children() {
				return jf();
			}
		})];
	} })];
	return (() => {
		var c = Pf(), l = c.firstChild, u = l.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => dn(t(), a.open));
		var d = a;
		return typeof d == "function" ? Y(d, c) : a = c, X(u, () => e.call.name), X(l, B(H, {
			get when() {
				return W(() => !!(e.review && e.call.status === "done"))() && e.call.change;
			},
			children: (e) => [B(Jf, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "call-counts"
			}), " "]
		}), null), X(l, B(H, {
			get when() {
				return qf(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = Ff();
					return X(t, (() => {
						var t = W(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = If();
				return X(t, () => e().name), t;
			})(), Lf()]
		}), null), X(l, B(H, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = Mf();
				return X(t, () => e.call.status), t;
			}
		}), null), X(c, B(H, {
			get when() {
				return n();
			},
			get children() {
				return B(H, {
					get when() {
						return Yf(e.call, e.review);
					},
					get fallback() {
						return (() => {
							var e = Rf();
							return X(e, s), e;
						})();
					},
					get children() {
						var t = Nf(), n = t.firstChild;
						n.firstChild, X(t, B(gf, {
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
						return typeof a == "function" ? Y(a, n) : o = n, X(n, B(H, {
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
			return r !== t.e && $e(c, t.e = r), i !== t.t && q(c, "data-call", t.t = i), a !== t.a && (c.open = t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), c;
	})();
}
function Zf(e, t) {
	if (!t || !e.some((e) => e.agent)) return [{
		key: `g:${e[0]?.id ?? ""}`,
		agent: !1,
		calls: e
	}];
	let n = [];
	for (let t of e) {
		if (t.agent) {
			n.push({
				key: `a:${t.id}`,
				agent: !0,
				calls: [t]
			});
			continue;
		}
		let e = n.at(-1);
		e && !e.agent ? e.calls.push(t) : n.push({
			key: `g:${t.id}`,
			agent: !1,
			calls: [t]
		});
	}
	return n;
}
function Qf(e) {
	let t = () => !!e.sess?.agents.on() && !!_f(), n = D(() => Zf(e.calls, t())), r = D(() => n().map((e) => e.key), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) });
	return B(V, {
		get each() {
			return r();
		},
		children: (t) => {
			let r = () => n().find((e) => e.key === t) ?? {
				key: t,
				agent: !1,
				calls: []
			};
			return B(H, {
				get when() {
					return r().agent;
				},
				get fallback() {
					return B($f, {
						get session() {
							return e.session;
						},
						get calls() {
							return r().calls;
						},
						get attachments() {
							return e.attachments;
						},
						get review() {
							return e.review;
						}
					});
				},
				get children() {
					return B(bt, {
						get component() {
							return _f();
						},
						get session() {
							return e.sess;
						},
						get call() {
							return r().calls[0];
						},
						get depth() {
							return e.depth ?? 0;
						},
						get attachments() {
							return e.attachments;
						},
						get review() {
							return e.review;
						}
					});
				}
			});
		}
	});
}
function $f(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => un(t()), r = () => {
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
		var c = Vf(), l = c.firstChild, u = l.firstChild, d = u.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => dn(t(), s.open));
		var f = s;
		return typeof f == "function" ? Y(f, c) : s = c, X(u, () => e.calls.length, d), X(u, () => e.calls.length === 1 ? "" : "s", null), X(l, r, null), X(l, B(H, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = zf(), t = e.firstChild.nextSibling;
				return t.nextSibling, X(e, i, t), e;
			}
		}), null), X(l, B(H, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = Hf();
				return t.firstChild, X(t, () => Gf(e()), null), t;
			})()
		}), null), X(l, B(H, {
			get when() {
				return o();
			},
			children: (e) => B(Jf, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "tg-counts"
			})
		}), null), X(c, B(H, {
			get when() {
				return n();
			},
			get children() {
				var t = Bf();
				return X(t, B(V, {
					get each() {
						return e.calls;
					},
					children: (t) => B(Xf, {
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
K(["click"]);
// src/web/conversation/attachments/glyphs.tsx
var ep = /*#__PURE__*/ G("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), tp = /*#__PURE__*/ G("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), np = /*#__PURE__*/ G("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), rp = /*#__PURE__*/ G("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ip = /*#__PURE__*/ G("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), ap = /*#__PURE__*/ G("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), op = /*#__PURE__*/ G("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), sp = /*#__PURE__*/ G("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), cp = /*#__PURE__*/ G("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), lp = /*#__PURE__*/ G("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), up = /*#__PURE__*/ G("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), dp = /*#__PURE__*/ G("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), fp = (e, t) => (() => {
	var n = ep();
	return q(n, "width", e), q(n, "height", e), X(n, t), n;
})(), pp = (e) => fp(e.size ?? 12, tp()), mp = (e) => fp(e.size ?? 18, [np(), rp()]), hp = (e) => fp(e.size ?? 18, [
	np(),
	ip(),
	ap()
]), gp = (e) => fp(e.size ?? 18, [op(), sp()]), _p = (e) => fp(e.size ?? 16, cp()), vp = (e) => fp(e.size ?? 16, lp()), yp = (e) => fp(e.size ?? 20, up()), bp = (e) => fp(e.size ?? 20, dp()), xp = /* @__PURE__ */ new Map(), Sp = /* @__PURE__ */ new Set(), Cp = /* @__PURE__ */ new Map(), wp = 0;
function Tp(e, t) {
	let n = URL.createObjectURL(t);
	for (xp.set(e, {
		url: n,
		blob: t
	}); xp.size > 24;) {
		let [e, t] = xp.entries().next().value;
		xp.delete(e), URL.revokeObjectURL(t.url);
	}
	return {
		state: "ready",
		url: n,
		blob: t
	};
}
function Ep(e) {
	if (Sp.has(e)) return { state: "missing" };
	let t = xp.get(e);
	if (t) return xp.delete(e), xp.set(e, t), {
		state: "ready",
		...t
	};
}
function Dp(e, t) {
	let n = Ep(t);
	if (n) return Promise.resolve(n);
	let r = Cp.get(t);
	if (r) return r;
	let i = wp, a = e.fetch(`attachments/${t}`).then(async (e) => {
		if (e.status === 404) return i === wp && Sp.add(t), { state: "missing" };
		if (!e.ok) throw Error(`attachment ${e.status}`);
		let n = await e.blob();
		return i === wp ? Tp(t, n) : {
			state: "ready",
			url: URL.createObjectURL(n),
			blob: n
		};
	}).finally(() => {
		Cp.get(t) === a && Cp.delete(t);
	});
	return Cp.set(t, a), a;
}
function Op() {
	wp++;
	for (let e of xp.values()) URL.revokeObjectURL(e.url);
	xp.clear(), Sp.clear(), Cp.clear();
}
// src/web/conversation/attachments/names.ts
function kp(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var Ap = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function jp(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var Mp = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${kp(e.size)}`, Np = {
	k: 1,
	x: 0,
	y: 0
}, Pp = 2.5, Fp = 300, Ip = 30, Lp = 10, Rp = 60, zp = 120, Bp = .6, Vp = 1.01;
function Hp(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function Up(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function Wp(e) {
	let t = { ...Np }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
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
		t = i ? Hp(n, i, l()) : { ...Np }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > Vp, m = (o) => {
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
			d(Up(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > Lp && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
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
			} : null, p() || d(Np, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= Lp && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > Rp && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > Bp;
			if (c = 0, f > zp || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < Fp && Math.hypot(n.clientX - o.x, n.clientY - o.y) < Ip ? (clearTimeout(s), o = null, p() ? d(Np, !0) : d(Up(t, Pp, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, Fp));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(Np);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var Gp = /*#__PURE__*/ G("<span class=att-v-count data-testid=att-viewer-count> / "), Kp = /*#__PURE__*/ G("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), qp = /*#__PURE__*/ G("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), Jp = /*#__PURE__*/ G("<div class=att-text-box>"), Yp = /*#__PURE__*/ G("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), Xp = /*#__PURE__*/ G("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), Zp = /*#__PURE__*/ G("<div class=att-v-note>Loading…"), Qp = /*#__PURE__*/ G("<img class=att-v-img data-testid=att-viewer-img>"), $p = /*#__PURE__*/ G("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), em = /*#__PURE__*/ G("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), tm = /*#__PURE__*/ G("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), nm = /*#__PURE__*/ G("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), rm = /*#__PURE__*/ G("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), im = /*#__PURE__*/ G("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), am = /*#__PURE__*/ G("<div class=att-stage data-testid=att-viewer-stage>"), om = 262144, [sm, cm] = C(null), lm, um = null, dm = "", fm = 0;
async function pm(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !lm ? { state: "missing" } : Dp(lm, e.id);
}
var mm = 6e4;
async function hm(e) {
	lm = e.transport;
	let { item: t } = e;
	if (t.kind === "pdf") return lr() ? bm(t, e.opener) : gm(t);
	if (sm() || (um = e.opener ?? document.activeElement, dm = t.id ?? "", fm = window.scrollY), t.kind === "text") cm({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t];
		cm({
			mode: "image",
			items: n,
			index: Math.max(0, n.findIndex((e) => e === t || !!t.id && e.id === t.id))
		});
	}
	return hn(!0), "ok";
}
async function gm(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), mm), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Ep(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await pm(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var _m = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), vm = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function ym(e, t) {
	let n = _m(e, t);
	if (!vm(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function bm(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Ep(e.id)) : void 0);
	if (!n) {
		let t = await pm(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await ym(e, n) === "shared" || (sm() || (um = t ?? document.activeElement, dm = e.id ?? "", fm = window.scrollY), cm({
		mode: "pdf",
		item: e,
		blob: n
	}), hn(!0)), "ok";
}
function xm() {
	if (!sm()) return;
	cm(null), hn(!1), Math.abs(window.scrollY - fm) > 1 && window.scrollTo({
		top: fm,
		behavior: "instant"
	});
	let e = um;
	!e?.isConnected && dm && (e = zn().querySelector(`[data-att-id="${dm}"]`)), um = null, e?.focus({ preventScroll: !0 });
}
function Sm(e) {
	let t = sm();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && cm({
		...t,
		index: n
	});
}
var Cm = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), wm = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), Tm = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function Em() {
	let e, t = (t) => {
		if (sm() && !t.isComposing) {
			if (t.key === "Escape") xm();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) Sm(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) Sm(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(Tm)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (wm.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		Cm(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	E(() => {
		sm() && (addEventListener("keydown", t, !0), P(() => removeEventListener("keydown", t, !0)));
	}), E(() => {
		if (!sm()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), P(() => document.removeEventListener("focusin", t));
	}), P(() => xm());
	let r = () => {
		let e = sm();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = k(r, (e) => {
		let t = sm();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : pm(e).catch(() => ({ state: "missing" }));
	}), [a, o] = C("");
	E(() => {
		let e = i();
		if (e?.state !== "ready" || e.url) {
			o("");
			return;
		}
		let t = URL.createObjectURL(e.blob);
		o(t), P(() => URL.revokeObjectURL(t));
	});
	let s = () => {
		let e = i();
		return e?.state === "ready" ? e.url || a() : "";
	}, [c] = k(() => {
		let e = sm(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, om).text(),
		more: e.size > om
	})), l = () => lr(), [u, d] = C(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	P(() => clearTimeout(f)), E(M(sm, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && xm();
	};
	return B(H, {
		get when() {
			return sm();
		},
		children: (t) => B(vt, {
			get mount() {
				return zn();
			},
			get children() {
				var a = Yp(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, Y((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), X(f, () => r()?.name), X(o, B(H, {
					get when() {
						return W(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = Gp();
						return X(e, () => t().index + 1, e.firstChild), X(e, () => t().items.length, null), e;
					}
				}), p), X(p, () => kp(r()?.size ?? 0)), X(o, B(H, {
					get when() {
						return s();
					},
					get children() {
						var e = Kp(), t = e.firstChild;
						return X(e, B(vp, {}), t), T((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && q(e, "href", t.e = n), i !== t.t && q(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = xm, X(g, B(_p, {})), X(a, B(ze, { get children() {
					return [
						B(U, {
							get when() {
								return W(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => B(Dm, {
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
										B(H, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = Xp();
												return e.$$click = () => Sm(-1), X(e, B(yp, {})), T(() => e.disabled = t().index === 0), e;
											}
										}),
										B(ze, { get children() {
											return [
												B(U, {
													get when() {
														return W(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return Zp();
													}
												}),
												B(U, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return qp();
													}
												}),
												B(U, {
													get when() {
														return s();
													},
													get children() {
														var e = Qp();
														return q(e, "draggable", !1), T((t) => {
															var n = s(), i = r()?.name ?? "";
															return n !== t.e && q(e, "src", t.e = n), i !== t.t && q(e, "alt", t.t = i), t;
														}, {
															e: void 0,
															t: void 0
														}), e;
													}
												})
											];
										} }),
										B(H, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = $p();
												return e.$$click = () => Sm(1), X(e, B(bp, {})), T(() => e.disabled = t().index === t().items.length - 1), e;
											}
										})
									];
								}
							})
						}),
						B(U, {
							get when() {
								return W(() => t().mode === "pdf")() ? t() : void 0;
							},
							children: (e) => (() => {
								var t = nm(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return X(t, B(hp, { size: 48 }), n), X(n, () => e().item.name), X(r, () => kp(e().blob.size), null), X(i, B(H, {
									get when() {
										return vm(_m(e().item, e().blob));
									},
									get children() {
										var t = em();
										return t.$$click = () => void ym(e().item, e().blob).then((e) => {
											e === "shared" && xm();
										}), t;
									}
								}), null), X(i, B(H, {
									get when() {
										return s();
									},
									get children() {
										var t = tm(), n = t.firstChild;
										return X(t, B(vp, {}), n), T((n) => {
											var r = s(), i = e().item.name;
											return r !== n.e && q(t, "href", n.e = r), i !== n.t && q(t, "download", n.t = i), n;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})()
						}),
						B(U, {
							get when() {
								return t().mode === "text";
							},
							get children() {
								var e = Jp();
								return X(e, B(ze, {
									get fallback() {
										return Zp();
									},
									get children() {
										return [B(U, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return qp();
											}
										}), B(U, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = rm();
												return X(t, () => e().text), t;
											})(), B(H, {
												get when() {
													return e().more;
												},
												get children() {
													var e = im(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return X(e, () => kp(om), t), T((e) => {
														var t = s(), i = r()?.name;
														return t !== e.e && q(n, "href", e.e = t), i !== e.t && q(n, "download", e.t = i), e;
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
					return n !== e.e && $e(a, e.e = n), i !== e.t && a.classList.toggle("chrome-off", e.t = i), o !== e.a && q(a, "aria-label", e.a = o), s !== e.o && q(f, "title", e.o = s), e;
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
function Dm(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return N(() => {
		if (!e.phone) return;
		let a = Wp({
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
			step: Sm,
			dismiss: xm,
			tap: e.onTap,
			reducedMotion: r
		});
		E(M(() => e.index, () => a.reset(), { defer: !0 })), P(() => a.dispose());
	}), (() => {
		var n = am(), r = t;
		return typeof r == "function" ? Y(r, n) : t = n, X(n, () => e.children), T(() => q(n, "data-zoom", Np.k.toFixed(2))), n;
	})();
}
K(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var Om = /*#__PURE__*/ G("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), km = /*#__PURE__*/ G("<img alt>"), Am = /*#__PURE__*/ G("<button type=button role=listitem class=att-tile>"), jm = /*#__PURE__*/ G("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), Mm = /*#__PURE__*/ G("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function Nm(e) {
	let [t, n] = C(Ep(e.a.id) ?? "loading");
	N(() => {
		t() === "loading" && Dp(e.transport, e.a.id).then(n, () => n("error"));
	});
	let r = () => {
		let e = t();
		return typeof e == "object" && e.state === "missing";
	}, i = () => {
		let e = t();
		return typeof e == "object" && e.state === "ready" ? e.url : "";
	}, a, o = () => {
		r() || hm({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	};
	return (() => {
		var n = Am();
		n.$$click = o;
		var s = a;
		return typeof s == "function" ? Y(s, n) : a = n, X(n, B(ze, { get children() {
			return [B(U, {
				get when() {
					return r();
				},
				get children() {
					var t = Om(), n = t.firstChild;
					return X(t, B(gp, {}), n), X(n, () => e.a.name), t;
				}
			}), B(U, {
				get when() {
					return i();
				},
				get children() {
					var e = km();
					return q(e, "draggable", !1), T(() => q(e, "src", i())), e;
				}
			})];
		} })), T((i) => {
			var a = !!r(), o = t() === "loading", s = r() ? "att-missing" : "att-tile", c = e.a.id, l = r() || void 0, u = r() ? `${e.a.name}, no longer available` : Mp(e.a), d = r() ? `${e.a.name} is no longer available` : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), s !== i.a && q(n, "data-testid", i.a = s), c !== i.o && q(n, "data-att-id", i.o = c), l !== i.i && q(n, "aria-disabled", i.i = l), u !== i.n && q(n, "aria-label", i.n = u), d !== i.s && q(n, "title", i.s = d), i;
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
function Pm(e) {
	let [t, n] = C(!1), [r, i] = C(!1), a, o = () => {
		t() || r() || (i(!0), hm({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => jp(e.a.name);
	return (() => {
		var n = jm(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? Y(d, n) : a = n, X(r, (() => {
			var t = W(() => e.a.kind === "pdf");
			return () => t() ? B(hp, {}) : B(mp, {});
		})()), X(c, () => s().head), X(l, () => s().tail), X(u, (() => {
			var n = W(() => !!t());
			return () => n() ? "No longer available" : `${Ap(e.a)} · ${kp(e.a.size)}`;
		})()), T((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${Mp(e.a)}${e.a.kind === "pdf" ? lr() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
			return i !== r.e && $e(n, r.e = i), a !== r.t && n.classList.toggle("missing", r.t = a), o !== r.a && q(n, "data-testid", r.a = o), s !== r.o && q(n, "data-att-id", r.o = s), c !== r.i && q(n, "aria-disabled", r.i = c), l !== r.n && q(n, "aria-label", r.n = l), u !== r.s && q(n, "title", r.s = u), r;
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
function Fm(e) {
	let t = Et(), n = () => e.attachments.filter((e) => e.kind === "image");
	return B(H, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = Mm();
			return X(r, B(V, {
				get each() {
					return e.attachments;
				},
				children: (e) => e.kind === "image" ? B(Nm, {
					a: e,
					images: n,
					transport: t
				}) : B(Pm, {
					a: e,
					transport: t
				})
			})), r;
		}
	});
}
K(["click"]);
// src/web/conversation/review/TurnChanges.tsx
var Im = /*#__PURE__*/ G("<li><button type=button class=\"tc-path tc-more\"data-testid=tc-more>+<!> more"), Lm = /*#__PURE__*/ G("<div class=turn-changes data-testid=turn-changes><button type=button class=tc-open data-testid=tc-open title=\"Review this turn's changes\"><span class=tc-icon aria-hidden=true>±</span><span data-testid=tc-summary> file<!> changed</span></button><ul class=tc-files aria-label=\"Changed files\">"), Rm = /*#__PURE__*/ G("<span class=add>+"), zm = /*#__PURE__*/ G("<span class=del>−"), Bm = /*#__PURE__*/ G("<span class=tc-edits aria-hidden=true>in <!> edit"), Vm = /*#__PURE__*/ G("<li><button type=button class=tc-path data-testid=tc-path>"), Hm = 6, Um = (e) => e.toLocaleString("en-US");
function Wm(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e.items) if (i.kind === "tools") for (let e of i.calls) e.change && (t += e.change.add, n += e.change.del, r++);
	return r ? {
		add: t,
		del: n,
		edits: r
	} : null;
}
function Gm(e) {
	let t = () => e.session.state.index?.meta?.workspace, n = D(() => (e.session.state.index?.files ?? []).filter((t) => t.turns.includes(e.n)).map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), r = D(() => Wm(e.turn), void 0, { equals: (e, t) => e?.add === t?.add && e?.del === t?.del && e?.edits === t?.edits }), i = () => `t:${e.n}`, a = () => {
		let e = n().length, t = r(), i = `${e} file${e === 1 ? "" : "s"} changed`;
		return t ? `${i}, ${t.add} line${t.add === 1 ? "" : "s"} added and ${t.del} removed in ${t.edits} edit${t.edits === 1 ? "" : "s"}: review the changes` : `${i}: review the changes`;
	};
	return B(H, {
		get when() {
			return W(() => !!yi(e.session.state))() && n().length;
		},
		get children() {
			var e = Lm(), o = e.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling;
			l.nextSibling;
			var u = o.nextSibling;
			return o.$$click = () => bi({ scope: i() }), X(s, () => n().length, c), X(s, () => n().length === 1 ? "" : "s", l), X(s, B(H, {
				get when() {
					return r();
				},
				children: (e) => [
					" ",
					(() => {
						var t = Rm();
						return t.firstChild, X(t, () => Um(e().add), null), t;
					})(),
					" ",
					(() => {
						var t = zm();
						return t.firstChild, X(t, () => Um(e().del), null), t;
					})()
				]
			}), null), X(o, B(H, {
				get when() {
					return r();
				},
				children: (e) => (() => {
					var t = Bm(), n = t.firstChild.nextSibling;
					return n.nextSibling, X(t, () => e().edits, n), X(t, () => e().edits === 1 ? "" : "s", null), t;
				})()
			}), null), X(u, B(V, {
				get each() {
					return n().slice(0, Hm);
				},
				children: (e) => (() => {
					var n = Vm(), r = n.firstChild;
					return r.$$click = () => bi({
						scope: i(),
						path: e
					}), q(r, "title", e), X(r, () => xr(t(), e)), T(() => q(r, "aria-label", `Review ${xr(t(), e)}`)), n;
				})()
			}), null), X(u, B(H, {
				get when() {
					return n().length > Hm;
				},
				get children() {
					var e = Im(), t = e.firstChild, r = t.firstChild.nextSibling;
					return r.nextSibling, t.$$click = () => bi({ scope: i() }), X(t, () => n().length - Hm, r), e;
				}
			}), null), T(() => q(o, "aria-label", a())), e;
		}
	});
}
K(["click"]);
// src/web/conversation/agents/format.ts
var Km = (e) => String(e).padStart(2, "0");
function qm(e) {
	let t = Math.max(0, Math.floor((Number.isFinite(e) ? e : 0) / 1e3));
	if (t < 60) return `${t}s`;
	let n = Math.floor(t / 60);
	return n < 60 ? `${n}m ${Km(t % 60)}s` : `${Math.floor(n / 60)}h ${Km(n % 60)}m`;
}
function Jm(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
	if (t < 60) return n(t, "second");
	let r = Math.floor(t / 60);
	return r < 60 ? t % 60 ? `${n(r, "minute")} ${n(t % 60, "second")}` : n(r, "minute") : r % 60 ? `${n(Math.floor(r / 60), "hour")} ${n(r % 60, "minute")}` : n(Math.floor(r / 60), "hour");
}
var Ym = (e) => e.charAt(0).toUpperCase() + e.slice(1);
function Xm(e) {
	if (!e) return "";
	let t = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(?:\[.*\])?$/.exec(e);
	if (t) return `${Ym(t[1])} ${t[2]}${t[3] ? `.${t[3]}` : ""}`;
	let n = /^claude-(\d+)(?:-(\d))?-([a-z]+)(?:-\d{8})?$/.exec(e);
	return n ? `${Ym(n[3])} ${n[1]}${n[2] ? `.${n[2]}` : ""}` : /^[a-z]+$/.test(e) ? Ym(e) : e;
}
var Zm = {
	running: {
		word: "running",
		glyph: "◔",
		tone: "run"
	},
	waiting: {
		word: "waiting",
		glyph: "◔",
		tone: "run"
	},
	idle: {
		word: "idle",
		glyph: "○",
		tone: "idle"
	},
	completed: {
		word: "done",
		glyph: "✓",
		tone: "ok"
	},
	failed: {
		word: "failed",
		glyph: "✕",
		tone: "fail"
	},
	stopped: {
		word: "stopped",
		glyph: "■",
		tone: "stop"
	},
	unknown: {
		word: "unknown",
		glyph: "?",
		tone: "unknown"
	}
}, Qm = (e) => e === "SendMessage" ? "Message to" : "Agent";
function $m(e) {
	let t = [
		`${e.word ?? "Agent"} ${e.type}`.trim(),
		e.description,
		e.status
	].filter(Boolean);
	return e.durationMs !== void 0 && e.durationMs >= 0 && t.push(Jm(e.durationMs)), t.join(", ");
}
function eh(e) {
	if (!e) return [];
	let t = [];
	return e.kind === "teammate" ? t.push("teammate") : e.kind === "workflow" ? t.push("workflow") : e.background && t.push("background"), t;
}
var th = (e, t = 80) => {
	let n = (e.split("\n").find((e) => e.trim()) ?? "").trim();
	return n.length > t ? `${n.slice(0, t - 1)}…` : n;
};
// src/web/conversation/agents/status.ts
function nh(e, t) {
	if (!e) {
		let e = t?.status === "failed" ? Zm.failed : t?.status === "running" ? Zm.running : Zm.unknown;
		return {
			...e,
			ticking: !1,
			status: e.word
		};
	}
	let n = Zm[e.status] ?? Zm.unknown, r = {
		word: n.word,
		glyph: n.glyph,
		tone: n.tone,
		status: n.word
	};
	switch (e.status) {
		case "running":
		case "waiting": return {
			...r,
			ticking: !0,
			since: e.runStartedAt ?? e.startedAt
		};
		case "completed":
		case "failed":
		case "stopped": return {
			...r,
			ticking: !1,
			durationMs: rh(e)
		};
		default: return {
			...r,
			ticking: !1
		};
	}
}
function rh(e) {
	return e.endedAt !== void 0 && Number.isFinite(e.endedAt) && Number.isFinite(e.startedAt) ? Math.max(0, e.endedAt - e.startedAt) : e.durationMs;
}
function ih(e, t) {
	return e.ticking && e.since !== void 0 ? qm(t - e.since) : e.durationMs === void 0 ? "" : qm(e.durationMs);
}
// src/web/conversation/agents/NoticePrompt.tsx
var ah = /*#__PURE__*/ G("<span class=ag-notice-mark data-testid=agent-notice-mark role=img aria-label=\"agent notice\"title=\"Agent notice\">⚇"), oh = /*#__PURE__*/ G("<button type=button class=\"ag-act ag-np-open\"data-testid=notice-open>Open agent"), sh = /*#__PURE__*/ G("<div class=\"user-prompt ag-notice\"data-testid=notice-prompt><div class=ag-np-line><span class=\"ag-np-label prompt-text\"data-testid=notice-label>"), ch = /*#__PURE__*/ G("<span class=ag-np-time data-testid=notice-time>");
function lh() {
	return ah();
}
var uh = {
	completed: "finished",
	failed: "failed",
	stopped: "was stopped"
};
function dh(e) {
	let t = () => e.turn?.notice?.agent ?? e.entry.agent, n = () => e.session.agents.on() ? e.session.agents.summary(t()) : void 0, r = () => e.turn?.prompt || e.entry.prompt, i = () => e.turn?.notice?.text, a = () => e.turn?.notice?.status, o = () => {
		let e = n(), t = e ? rh(e) : void 0;
		return t !== void 0 && a() ? qm(t) : "";
	}, s = !1, c = () => {
		s || (s = !0, e.onSettled());
	};
	return E(() => {
		e.turn && !i() && c();
	}), (() => {
		var n = sh(), s = n.firstChild, l = s.firstChild;
		return X(s, B(lh, {}), l), X(l, r), X(s, B(H, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = ch();
				return X(t, e), T(() => q(t, "title", a() ? `It ${uh[a()]} after ${e()}` : void 0)), t;
			})()
		}), null), X(s, B(H, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				var e = oh();
				return e.$$click = (e) => Ha(t(), e.currentTarget), e;
			}
		}), null), X(n, B(H, {
			get when() {
				return i();
			},
			children: (t) => B(Sh, {
				get key() {
					return `n:${e.n}`;
				},
				get md() {
					return t();
				},
				class: "ag-np-text",
				testid: "notice-text",
				onSettled: c,
				children: null
			})
		}), null), T((e) => {
			var r = { [`ag-notice-${a() ?? "pending"}`]: !0 }, i = t();
			return e.e = et(n, r, e.e), i !== e.t && q(n, "data-agent", e.t = i), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
K(["click"]);
// src/web/conversation/TurnView.tsx
var fh = /*#__PURE__*/ G("<button type=button class=prompt-more data-testid=prompt-more>"), ph = /*#__PURE__*/ G("<div><div class=prompt-body>"), mh = /*#__PURE__*/ G("<div class=prompt-text>"), hh = /*#__PURE__*/ G("<span class=att-count data-testid=att-count role=img>"), gh = /*#__PURE__*/ G("<div class=assistant-msg>"), _h = /*#__PURE__*/ G("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), vh = /*#__PURE__*/ G("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), yh = /*#__PURE__*/ G("<div class=turn-items>"), bh = /* @__PURE__ */ new Set();
function xh(e) {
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
function Sh(e) {
	let [t, n] = C(null), [r, i] = C(bh.has(e.key)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(xh(a));
		});
	}, l = () => {
		c(), e.onSettled?.();
	};
	N(() => {
		let e = 0, t = new ResizeObserver((t) => {
			let n = t[t.length - 1].contentRect.width;
			s && Math.abs(n - e) > 1 && c(), e = n;
		});
		t.observe(a), P(() => {
			t.disconnect(), cancelAnimationFrame(o);
		});
	});
	let u = () => {
		let t = !r();
		t ? bh.add(e.key) : bh.delete(e.key), i(t);
	};
	return (() => {
		var n = ph(), i = n.firstChild, o = a;
		return typeof o == "function" ? Y(o, i) : a = i, X(i, B(H, {
			get when() {
				return e.md !== void 0;
			},
			get fallback() {
				return (() => {
					var t = mh();
					return X(t, () => e.fallback), t;
				})();
			},
			get children() {
				return B(mu, {
					class: "prompt-text",
					get text() {
						return e.md;
					},
					onSettled: l
				});
			}
		})), X(n, B(H, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = fh();
				return e.$$click = u, X(e, () => r() ? "Show less" : "Read more"), T(() => q(e, "aria-expanded", r())), e;
			}
		}), null), X(n, () => e.children, null), T((a) => {
			var o = e.class, s = {
				collapsed: t() !== null && !r(),
				expandable: t() !== null,
				...e.classList
			}, c = e.testid, l = t() === null ? void 0 : `${t()}px`;
			return o !== a.e && $e(n, a.e = o), a.t = et(n, s, a.t), c !== a.a && q(n, "data-testid", a.a = c), l !== a.o && nt(i, "--prompt-cut", a.o = l), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function Ch(e) {
	return B(Sh, {
		get key() {
			return `t:${e.n}`;
		},
		get md() {
			return e.turn?.prompt;
		},
		get fallback() {
			return e.entry.prompt;
		},
		class: "user-prompt",
		get classList() {
			return { "no-text": !!e.turn?.attachments && !e.turn.prompt };
		},
		testid: "user-prompt",
		get onSettled() {
			return e.onSettled;
		},
		get children() {
			return B(H, {
				get when() {
					return e.turn?.attachments;
				},
				children: (e) => B(Fm, { get attachments() {
					return e();
				} })
			});
		}
	});
}
function wh(e) {
	return B(H, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = hh();
			return X(t, B(pp, {}), null), X(t, (() => {
				var t = W(() => e() > 1);
				return () => t() ? e() : "";
			})(), null), T((n) => {
				var r = `${e()} attachment${e() === 1 ? "" : "s"}`, i = `${e()} attachment${e() === 1 ? "" : "s"}`;
				return r !== n.e && q(t, "aria-label", n.e = r), i !== n.t && q(t, "title", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		})()
	});
}
function Th(e) {
	return B(Re, {
		get each() {
			return e.items;
		},
		children: (t, n) => B(H, {
			get when() {
				return n >= (e.from ?? 0);
			},
			get children() {
				return B(ze, { get children() {
					return [B(U, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var n = gh();
							return X(n, B(mu, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return e.onText?.();
								}
							})), n;
						}
					}), B(U, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return B(Qf, {
								get session() {
									return e.session.id;
								},
								get sess() {
									return e.session;
								},
								get depth() {
									return e.depth ?? 0;
								},
								get calls() {
									return t().calls;
								},
								get attachments() {
									return e.attachments;
								},
								get review() {
									return e.review;
								}
							});
						}
					})];
				} });
			}
		})
	});
}
function Eh(e) {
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
	P(() => clearTimeout(l)), E(() => {
		let e = n();
		e && i === 1e400 && (i = 1 + e.items.filter((e) => e.kind === "text").length, s());
	});
	let u = () => yi(e.session.state) ? {
		n: e.entry.n,
		rev: e.entry.sealed ? e.entry.rev : void 0,
		workspace: e.session.state.index?.meta?.workspace
	} : void 0;
	return [
		(() => {
			var t = _h(), n = t.firstChild, r = n.nextSibling;
			return J(t, "click", e.onBar, !0), X(n, () => e.entry.n), X(t, B(H, {
				get when() {
					return e.entry.agent;
				},
				get children() {
					return B(lh, {});
				}
			}), r), X(r, () => e.entry.prompt), X(t, B(wh, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		B(H, {
			get when() {
				return e.entry.agent || n()?.notice;
			},
			get fallback() {
				return B(Ch, {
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
				});
			},
			get children() {
				return B(dh, {
					get session() {
						return e.session;
					},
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
				});
			}
		}),
		(() => {
			var t = yh();
			return X(t, B(H, {
				get when() {
					return !n();
				},
				get children() {
					var e = vh();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), X(t, B(Th, {
				get session() {
					return e.session;
				},
				get items() {
					return n()?.items ?? [];
				},
				get attachments() {
					return n()?.attachments;
				},
				get review() {
					return u();
				},
				onText: c
			}), null), t;
		})(),
		B(H, {
			get when() {
				return n();
			},
			children: (t) => B(Gm, {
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
K(["click"]);
// src/web/conversation/ConversationList.tsx
var Dh = /*#__PURE__*/ G("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), Oh = /*#__PURE__*/ G("<button type=button class=new-pill data-testid=new-pill>"), kh = /*#__PURE__*/ G("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), Ah = /*#__PURE__*/ G("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), jh = /*#__PURE__*/ G("<div class=status-msg>No messages yet."), Mh = /*#__PURE__*/ G("<main id=content data-testid=conversation>"), Nh = /*#__PURE__*/ G("<div class=status-msg>");
function Ph(e) {
	let [t, n] = C(!1), [r, i] = C(!1), [a, o] = C(e.ctrl.heights.get(e.entry)), s, c, l = e.entry.n;
	N(() => {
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
		P(e.ctrl.register(r));
	});
	let u = () => e.ctrl.heights.perItem(e.entry);
	return (() => {
		var n = Dh(), o = n.firstChild, d = s;
		typeof d == "function" ? Y(d, n) : s = n, q(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? Y(f, o) : c = o, X(n, B(H, {
			get when() {
				return t();
			},
			get children() {
				return B(Eh, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => Yn(l, { align: "start" })
				});
			}
		}), null), T((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && q(n, "data-mounted", i.e = o), s !== i.t && q(n, "data-state", i.t = s), c !== i.a && q(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && nt(n, "height", i.i = d), f !== i.n && nt(n, "min-height", i.n = f), p !== i.s && nt(n, "--ih", i.s = p), i;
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
function Fh() {
	let e = or(), t = () => !xn() && (Dn() > 0 || e() === "phone");
	return (() => {
		var e = Oh();
		return e.$$click = () => Xn(), X(e, B(H, {
			get when() {
				return Dn() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					W(() => Dn()),
					" new"
				];
			}
		})), T((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && q(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function Ih() {
	return (() => {
		var e = kh(), t = e.firstChild.nextSibling;
		return t.nextSibling, X(e, Cn, t), X(e, Tn, null), T(() => e.classList.toggle("shown", Tn() > 0)), e;
	})();
}
function Lh(e) {
	return B(H, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return Ah();
		}
	});
}
function Rh(e) {
	let t = Ji(e.session);
	return P(() => t.dispose()), N(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!xn() && e.added > 0 && On((t) => t + e.added);
	}), E(M(xn, () => t.scheduleHash(), { defer: !0 })), E(() => {
		document.documentElement.dataset.currentTurn = String(Cn());
	}), window.__list = { ctrl: t }, [
		B(V, {
			get each() {
				return e.turns;
			},
			children: (n) => B(Ph, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		B(Lh, { get session() {
			return e.session;
		} }),
		B(H, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return jh();
			}
		})
	];
}
function zh(e) {
	return [
		(() => {
			var t = Mh();
			return X(t, B(H, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Nh();
						return X(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => B(Bh, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		B(Fh, {}),
		B(Ih, {})
	];
}
function Bh(e) {
	return B(H, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return jh();
		},
		get children() {
			return B(Rh, {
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
K(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Vh = /*#__PURE__*/ G("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Hh = /*#__PURE__*/ G("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Uh(e) {
	let t;
	return E(M([Cn, rn], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), B(H, {
		get when() {
			return rn();
		},
		get children() {
			var n = Vh(), r = n.firstChild, i = t;
			return typeof i == "function" ? Y(i, r) : t = r, X(r, B(V, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Hh(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Yn(e.n, { align: "start" }), lr() && an(!1);
					}, X(r, () => e.n), X(n, B(H, {
						get when() {
							return e.agent;
						},
						get children() {
							return B(lh, {});
						}
					}), i), X(i, () => e.prompt), X(n, B(wh, { get n() {
						return e.attachments;
					} }), null), T((r) => {
						var i = e.n, a = Cn() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && q(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && q(n, "title", r.o = s), r;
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
K(["click"]);
// src/web/conversation/cursor/flags.ts
var [Wh, Gh] = C(!1), Kh, qh = () => !Wh() || !Kh ? !1 : (Kh(), !0), Jh = (e) => {
	Kh = e;
}, Yh = /*#__PURE__*/ G("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Xh = /*#__PURE__*/ G("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), Zh = /*#__PURE__*/ G("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), Qh = /*#__PURE__*/ G("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), $h = /*#__PURE__*/ G("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), eg = /*#__PURE__*/ G("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), tg = /*#__PURE__*/ G("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), ng = /*#__PURE__*/ G("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), rg = /*#__PURE__*/ G("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), ig = /*#__PURE__*/ G("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), ag = /*#__PURE__*/ G("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), og = /*#__PURE__*/ G("<div class=search-note data-testid=search-agents-note>Agents' steps are not searched."), sg = /*#__PURE__*/ G("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), cg = /*#__PURE__*/ G("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), lg = /*#__PURE__*/ G("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), ug = (e) => (() => {
	var t = Yh();
	return X(t, e), t;
})(), dg = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => ug([Xh(), Zh()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => ug(Qh())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => ug($h())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => ug([
			eg(),
			tg(),
			ng()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => ug([
			rg(),
			ig(),
			ag()
		])
	}
], fg = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function pg() {
	let e, [t, n] = C(null);
	E(M(So, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), E(M(yn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: go() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: fg,
		focus: go() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), Oo();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), wo(go() === "all" ? "turn" : "all");
				return;
			}
			let t = dg.find((t) => t.code === e.code);
			t && (e.preventDefault(), To(t.kind));
		}
	}, o = () => {
		let e = bo();
		return mo().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return B(H, {
		get when() {
			return yn();
		},
		get children() {
			var s = sg(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, X(l, B(pc, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), (e.shiftKey || e.repeat || !qh()) && ss(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => ho(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? Y(y, u) : e = u, X(d, o), f.$$click = () => void ss(-1), p.$$click = () => void ss(1), J(m, "click", Oo, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				wo(e.currentTarget.checked ? "all" : "turn"), i();
			}), X(v, B(V, {
				each: dg,
				children: (e) => (() => {
					var t = cg(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						To(e.kind), r(e);
					}), X(t, () => e.icon(), i), X(i, () => e.label), X(a, () => e.key, null), T(() => q(n, "data-testid", `search-kind-${e.kind}`)), T(() => n.checked = vo()[e.kind]), t;
				})()
			})), X(s, B(H, {
				get when() {
					return Eo();
				},
				get children() {
					return og();
				}
			}), null), X(s, B(H, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = lg(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return X(r, () => e().title), X(n, () => e().text, null), T(() => q(i, "data-focus", e().focus)), t;
				})()
			}), null), T((e) => {
				var t = go() === "all" ? "Search all turns…" : "Search this turn…", n = bo().turns ? `${bo().turns} turn${bo().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && q(u, "placeholder", e.e = t), n !== e.t && q(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), T(() => u.value = mo()), T(() => _.checked = go() === "all"), s;
		}
	});
}
K([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/attachments/process.ts
var mg = 2048, hg = .85;
function gg(e, t, n = mg) {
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
var _g = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, vg = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(_g(e.name)), yg = (e) => !vg(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(_g(e.name))), bg = (e) => e.type === "image/png" || !e.type && _g(e.name) === "png";
function xg(e, t) {
	return bg(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function Sg(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var Cg = (e) => String(e).padStart(2, "0"), wg = (e, t) => `Pasted image ${Cg(e.getHours())}.${Cg(e.getMinutes())}.${Cg(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function Tg(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function Eg(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function Dg(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var Og = (e) => {
	e.width = 0, e.height = 0;
};
async function kg(e, t = e.name) {
	if (vg(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || _g(t) === "gif" ? { thumb: e } : {}
	};
	if (!yg(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await Tg(e);
		let { img: i } = n, { width: a, height: o } = gg(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = xg(e);
		if (l === "image/png") {
			let t = Dg(s, a, o, !1), n = await Eg(t, "image/png");
			Og(t), l = xg(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = Dg(s, a, o, !0);
			c = await Eg(e, "image/jpeg", hg), Og(e);
		}
		let u = gg(a, o, 192), d = Dg(s, u.width, u.height, !0), f = await Eg(d, "image/jpeg", .8).catch(() => void 0);
		return Og(d), {
			blob: c,
			name: Sg(t, l),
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
var Ag = [1e3, 3e3], jg = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, Mg = "the viewer couldn't be reached", Ng = "attaching isn't available here";
function Pg(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: Ng,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && jg[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var Fg = (e) => e instanceof DOMException && e.name === "AbortError", Ig = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function Lg(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: Ng,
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
			a = Pg(i.status, o);
		} catch (e) {
			if (Fg(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: Mg,
				retryable: !0
			};
		}
		if (!a.retryable || i >= Ag.length) return a;
		try {
			await Ig(Ag[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var Rg = 8e3, zg = {
	prepare: kg,
	upload: Lg,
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
}, [Bg, Vg] = Yt({ chips: [] }), Hg = () => Bg.chips, [Ug, Wg] = C([]), [Gg, Kg] = C(""), [qg, Jg] = C(!1), [Yg, Xg] = C(null), [Zg, Qg] = C(!1), $g = /* @__PURE__ */ new Map(), e_, t_, n_ = 0, r_ = !1, i_;
function a_(e) {
	e && !Yg() && Xg(e);
}
var o_ = () => {
	let e = Yg();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, s_ = () => Zg() && o_() && !qg(), c_ = () => Bg.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), l_ = () => Bg.chips.length, u_ = () => Bg.chips.some((e) => e.state === "preparing" || e.state === "uploading"), d_ = () => Bg.chips.some((e) => e.state === "failed"), f_ = !1;
function p_(e) {
	f_ = !f_, Kg(f_ ? e : `${e}\u00a0`);
}
var m_ = (e, t) => Vg("chips", (t) => t.key === e, t), h_ = (e) => Bg.chips.find((t) => t.key === e), g_ = () => t_ ? `mdp:att:${t_}` : void 0;
function __() {
	let e = g_(), t = zg.storage();
	if (!e || !t) return;
	let n = Bg.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function v_(e) {
	clearTimeout(i_), Wg(e), e.length && (i_ = setTimeout(() => Wg([]), Rg));
}
var y_ = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, b_ = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), x_ = /* @__PURE__ */ new Set([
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
]), S_ = /* @__PURE__ */ new Set([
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
]), C_ = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), w_ = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function T_(e) {
	let t = y_(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || C_.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || w_.has(t)) return "audio can't be attached";
	if (b_.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (x_.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (S_.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !yg(e)) return "larger than the 20 MB limit";
}
var E_ = (e) => yg(e) || e.type === "image/gif" || y_(e.name) === "gif" ? "image" : e.type === "application/pdf" || y_(e.name) === "pdf" ? "pdf" : "text";
function D_(e, t = {}) {
	if (!s_()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - Bg.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = T_(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++n_}`, l = t.pasted && (s.type.startsWith("image/") || yg(s)) ? wg(zg.now(), s.type) : s.name || "file";
		$g.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: E_(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), A(() => {
		o.length && Vg("chips", (e) => [...e, ...o]), (n.length || a) && v_(n);
	}), o.length && p_(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), O_(), a;
}
function O_() {
	if (!e_) return;
	if (!r_) {
		let e = Bg.chips.find((e) => e.state === "preparing" && $g.get(e.key)?.file);
		e && k_(e.key);
	}
	let e = [...$g.values()].filter((e) => e.running).length;
	for (let t of Bg.chips) {
		if (e >= 3) break;
		let n = $g.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (A_(t.key), e++);
	}
}
async function k_(e) {
	let t = $g.get(e), n = h_(e);
	if (!t?.file || !n) return;
	r_ = !0;
	let r = t.file, i;
	try {
		i = await zg.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (r_ = !1, $g.get(e) !== t) O_();
	else {
		if (t.file = void 0, i.blob.size > 20971520) M_(e), v_([...Ug(), `${n.name} — larger than the 20 MB limit`]), p_(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			m_(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: zg.objectUrl(i.thumb) } : {}
			});
		}
		O_();
	}
}
async function A_(e) {
	let t = $g.get(e), n = h_(e);
	if (!t?.prep || !n || !e_) return;
	t.running = !0, t.ctrl = new AbortController(), m_(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await zg.upload(e_, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			$g.get(e) === t && m_(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			$g.get(e) === t && m_(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, $g.get(e) !== t || "aborted" in r) {
		O_();
		return;
	}
	let i = h_(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, m_(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), __(), p_(`${n.name} uploaded`), n.kind === "image" && !h_(e)?.thumb && P_(e, n.id);
	} else r.unavailable && Jg(!0), r.retryable || (t.prep = void 0), m_(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), p_(`${i} failed: ${r.reason}`);
	O_();
}
function j_(e) {
	let t = h_(e), n = $g.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !qg() && (m_(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), p_(`${t.name} retrying`), O_());
}
function M_(e) {
	let t = h_(e);
	return $g.get(e)?.ctrl?.abort(), $g.delete(e), t?.thumb && zg.revoke(t.thumb), Vg("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function N_(e) {
	let t = M_(e);
	t && (__(), p_(`${t.name} removed`), O_());
}
async function P_(e, t, n = !1) {
	if (e_) try {
		let r = await e_.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && h_(e) && (M_(e), __());
			return;
		}
		if (!r.ok) return;
		let i = h_(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		h_(e) && !h_(e).thumb && m_(e, { thumb: zg.objectUrl(a) });
	} catch {}
}
function F_(e, t = !1) {
	let n = 10 - Bg.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !Bg.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++n_}`;
		return $g.set(t, {}), {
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
		Vg("chips", (e) => [...e, ...r]), __();
		for (let e of r) (t || e.kind === "image") && P_(e.key, e.att.id, t);
	}
}
function I_() {
	let e = g_(), t = zg.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && F_(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function L_(e, t) {
	Qg(typeof t.upload == "function"), (t_ !== e || e_ !== t) && (t_ !== void 0 && z_(), t_ = e, e_ = t, I_());
}
function R_() {
	A(() => {
		for (let e of [...Bg.chips]) M_(e.key);
	}), __();
}
function z_() {
	for (let e of $g.values()) e.ctrl?.abort();
	for (let e of Bg.chips) e.thumb && zg.revoke(e.thumb);
	$g.clear(), clearTimeout(i_), A(() => {
		Vg("chips", []), Wg([]), Kg(""), Jg(!1), Xg(null), Qg(!1);
	}), e_ = void 0, t_ = void 0, r_ = !1;
}
function B_(e) {
	return e.state === "uploading" ? `uploading ${V_(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var V_ = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, H_ = 1500, U_ = ([e, t]) => e === t ? `line ${e}` : `lines ${e}-${t}`;
function W_(e) {
	switch (e.kind) {
		case "conversation": return `Turn ${e.turn}, ${e.part === "tool" ? `${e.tool} call` : e.part}`;
		case "agent": return e.description ? `Subagent "${e.description}" (agent ${e.agentId})` : `Subagent ${e.agentId}`;
		case "file": return e.path;
		case "diff": return `${e.path}${e.lines ? `, ${U_(e.lines)}` : ""}${e.side ? `, ${e.side} side` : ""} (${e.scope})`;
	}
}
var G_ = /[\ud800-\udbff]$/, K_ = /^[\udc00-\udfff]/;
function q_(e) {
	if (e.length <= 1500) return e;
	let t = e.slice(0, H_ / 2), n = e.slice(-750);
	return G_.test(t) && (t = t.slice(0, -1)), K_.test(n) && (n = n.slice(1)), `${t}\n[… ${(e.length - t.length - n.length).toLocaleString("en-US")} characters left out …]\n${n}`;
}
var J_ = (e) => q_(e.replace(/\r\n?/g, "\n").replace(/\n+$/, "")).split("\n").map((e) => `> ${e}`).join("\n");
function Y_(e) {
	return e.length ? `Notes:\n\n${e.map((e, t) => `${t + 1}. ${W_(e.place)}\n${J_(e.quote)}\n${e.text}`).join("\n\n")}` : "";
}
function X_(e, t) {
	let n = Y_(t);
	return n ? e.trim() ? `${e.trimEnd()}\n\n${n}` : n : e;
}
var Z_ = 8e4, Q_ = {
	storage: () => {
		try {
			return sessionStorage;
		} catch {
			return;
		}
	},
	now: () => Date.now()
}, [$_, e1] = Yt({ list: [] }), t1 = () => $_.list, n1, r1 = 0, i1 = () => n1 ? `mdp:notes:${n1}` : void 0;
function a1() {
	let e = i1(), t = Q_.storage();
	if (e && t) try {
		$_.list.length ? t.setItem(e, JSON.stringify(Lt($_).list)) : t.removeItem(e);
	} catch {}
}
function o1(e) {
	e1("list", e), a1();
}
function s1(e) {
	if (Y_(e).length + 2 > 8e4) return `Notes can add at most ${Z_.toLocaleString("en-US")} characters to a prompt: send or delete some first`;
}
function c1(e) {
	let t = e.text.trim();
	if (!t) return {
		ok: !1,
		reason: "An empty note is not saved"
	};
	if ($_.list.length >= 50) return {
		ok: !1,
		reason: "At most 50 notes: send or delete some first"
	};
	let n = Q_.now(), r = {
		id: `n${n.toString(36)}-${++r1}`,
		place: e.place,
		quote: e.quote,
		text: t,
		at: n,
		...e.anchor ? { anchor: e.anchor } : {}
	}, i = [...$_.list, r], a = s1(i);
	return a ? {
		ok: !1,
		reason: a
	} : (o1(i), {
		ok: !0,
		note: r
	});
}
function l1(e, t) {
	let n = $_.list.find((t) => t.id === e);
	if (!n) return {
		ok: !1,
		reason: "The note is gone"
	};
	let r = t.trim();
	if (!r) return {
		ok: !1,
		reason: "An empty note is not saved"
	};
	let i = {
		...n,
		text: r
	}, a = $_.list.map((t) => t.id === e ? i : t), o = r.length > n.text.length ? s1(a) : void 0;
	return o ? {
		ok: !1,
		reason: o
	} : (o1(a), {
		ok: !0,
		note: i
	});
}
function u1(e) {
	o1($_.list.filter((t) => t.id !== e));
}
function d1(e) {
	e.length && o1($_.list.filter((t) => !e.some((e) => e.id === t.id && e.text === t.text)));
}
var f1 = (e) => !!e && typeof e == "object";
function p1(e) {
	if (!f1(e)) return !1;
	switch (e.kind) {
		case "conversation": return typeof e.turn == "number" && (e.part === "reply" || e.part === "prompt" || e.part === "tool" && typeof e.tool == "string");
		case "agent": return typeof e.agentId == "string" && typeof e.description == "string";
		case "file": return typeof e.path == "string";
		case "diff": return typeof e.path == "string" && typeof e.scope == "string" && (e.lines === void 0 || Array.isArray(e.lines) && e.lines.length === 2);
		default: return !1;
	}
}
var m1 = (e) => f1(e) && typeof e.id == "string" && typeof e.quote == "string" && typeof e.text == "string" && typeof e.at == "number" && p1(e.place);
function h1(e) {
	if (n1 === e) return;
	n1 = e;
	let t;
	try {
		t = JSON.parse(Q_.storage()?.getItem(i1()) ?? "[]");
	} catch {
		t = [];
	}
	e1("list", Array.isArray(t) ? t.filter(m1).slice(0, 50) : []);
}
function g1() {
	n1 = void 0, e1("list", []);
}
// src/web/conversation/draft.ts
var [_1, v1] = C(""), [y1, b1] = C(!1), [x1, S1] = C(!1), [C1, w1] = C(null), [T1, E1] = C(null), [D1, O1] = C(!1), [k1, A1] = C([]), j1 = (e) => {
	A1((t) => t.filter((t) => t.id !== e));
}, M1, N1, P1 = 0, F1 = "", I1 = null, L1, R1 = (e) => {
	L1 = e;
}, z1 = (e, t = {}) => N1.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), B1 = () => !W1() && !!M1?.state.prompt?.reachable, V1 = () => !!M1?.state.prompt?.ops.steer, H1;
function U1(e, t) {
	M1 = e, N1 = t, H1?.(), H1 = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && l_() ? n.length : 0;
		A(() => {
			A1((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !_1().trim() && (v1(e.text), S1(!1)), n.length && !r && F_(n);
		});
	}), e.onDraft((e) => {
		G1(!1), C1() || I1 !== null || (y1() ? e.rev <= P1 || (e.text === _1() ? (P1 = e.rev, F1 = e.text, S1(!1)) : S1(!0)) : e.rev >= P1 && A(() => {
			P1 = e.rev, F1 = e.text, v1(e.text), S1(!1);
		}));
	});
}
var [W1, G1] = C(!1);
function K1(e) {
	return e === 404 && (G1(!0), !0);
}
async function q1() {
	if (!M1) return;
	let e;
	try {
		e = await z1("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		K1(e.status);
		return;
	}
	let t = await e.json();
	C1() || A(() => {
		_1() === F1 ? (P1 = t.rev, F1 = t.text, v1(t.text), S1(!1)) : t.text === F1 ? P1 = t.rev : S1(!0);
	});
}
async function J1(e = !1) {
	if (!M1 || D1() || C1() && !e) return;
	let t = e ? C1().mine : _1();
	if (e || t !== F1 && I1 !== t) {
		I1 = t;
		try {
			let n = await z1("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? C1().rev : P1,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? A(() => {
				P1 = r.rev, F1 = t, v1(t), w1(null), S1(!1), E1(null);
			}) : n.status === 409 ? A(() => {
				v1(t), w1({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), S1(!1);
			}) : K1(n.status) || E1(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			E1("Could not save the draft: the viewer is not reachable.");
		} finally {
			I1 = null;
		}
	}
}
var Y1 = () => J1(!0);
function X1() {
	let e = C1();
	e && A(() => {
		P1 = e.rev, F1 = e.theirs, v1(e.theirs), w1(null), S1(!1);
	});
}
var Z1 = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, Q1 = (e) => e.trimStart().startsWith("/");
function $1() {
	return l_() ? d_() ? "Remove or retry the failed attachment to send" : Q1(_1()) ? "Commands can't take attachments" : null : null;
}
var e0 = () => !!_1().trim() || l_() > 0 || t1().length > 0, t0 = () => t1().length > 0 && Q1(_1()), [n0, r0] = C(null);
async function i0(e) {
	if (!M1 || D1() || e === "steer" && !V1()) return;
	let t = _1(), n = l_();
	if (!e0() || $1()) return;
	if (n && u_()) {
		r0(e);
		return;
	}
	r0(null);
	let r = c_(), i = Q1(t) ? [] : t1().map((e) => ({ ...e })), a = X_(t, i);
	O1(!0), E1(null);
	try {
		let t = await z1("submit", {
			method: "POST",
			body: JSON.stringify(r.length ? {
				text: a,
				mode: e,
				attachments: r
			} : {
				text: a,
				mode: e
			})
		}), n = await t.json().catch(() => ({}));
		t.ok ? A(() => {
			P1 = n.rev ?? P1, F1 = n.text ?? "", v1(F1), w1(null), S1(!1), r.length && R_(), d1(i);
		}) : n.reason && n.message ? E1(String(n.message)) : E1(`${Z1[n.error] ?? `Failed (${t.status})`}${n.message ? `: ${n.message}` : ""}`);
	} catch {
		E1("Could not send: the viewer is not reachable.");
	} finally {
		O1(!1);
	}
}
function a0() {
	L1?.focus();
}
function o0(e, t) {
	v1(e), L1 && (L1.value !== e && (L1.value = e), L1.setSelectionRange(t, t));
}
function s0() {
	let e = () => !!L1 && document.activeElement === L1, t = () => {
		e() && (document.hidden ? J1() : q1());
	}, n = () => {
		e() && J1();
	}, r = () => {
		e() && q1();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function c0() {
	A(() => {
		v1(""), b1(!1), S1(!1), w1(null), E1(null), O1(!1), G1(!1), A1([]), r0(null);
	}), z_(), g1(), H1?.(), H1 = void 0, M1 = void 0, N1 = void 0, L1 = void 0, P1 = 0, F1 = "", I1 = null;
}
// src/web/conversation/asks/state.ts
var [l0, u0] = C(!1), [d0, f0] = C(null), [p0, m0] = C(!1), [h0, g0] = C(null), [_0, v0] = C(null), [y0, b0] = C(/* @__PURE__ */ new Set()), [x0, S0] = C(), C0, w0 = "desktop", T0 = /* @__PURE__ */ new Map(), E0 = 1500, D0 = () => (x0()?.state.asks ?? []).filter((e) => !y0().has(e.id)), O0 = () => {
	let e = D0();
	return e.find((e) => e.id === _0()) ?? e[0];
}, k0 = () => ({
	i: Math.max(0, D0().findIndex((e) => e.id === O0()?.id)),
	n: D0().length
}), [A0, j0] = C(!1), M0 = (e) => e instanceof HTMLElement && (e.isContentEditable || !!e.closest("a,button,summary,input,select,textarea,[role=button],[role=link],[role=checkbox],[role=radio]"));
function N0() {
	D0().length && (g0(null), u0(!0));
}
function P0(e) {
	return D0().some((t) => t.id === e) ? (v0(e), N0(), !0) : !1;
}
function F0() {
	u0(!1), f0(null), g0(null);
}
function I0(e) {
	let t = D0(), n = t[(t.findIndex((e) => e.id === O0()?.id) + e + t.length) % t.length];
	n && (v0(n.id), g0(null));
}
var L0 = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function R0(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${L0[e.by]}`;
}
function z0(e, t, n = "desktop") {
	S0(e), w0 = n, C0 = t, E(() => {
		for (let t of e.state.asks) T0.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = l0() && O0()?.id === e.id ? T0.get(e.id) : void 0;
		T0.delete(e.id), t && e.by !== w0 ? (f0({
			ask: t,
			note: R0(e)
		}), setTimeout(() => {
			d0()?.ask.id === e.id && (f0(null), D0().length || u0(!1));
		}, E0)) : D0().length || u0(!1);
	});
	return () => {
		r(), S0(void 0), C0 = void 0, T0.clear(), u0(!1), f0(null), b0(/* @__PURE__ */ new Set()), v0(null);
	};
}
var B0 = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function V0(e, t) {
	if (C0 && !p0()) {
		m0(!0), g0(null);
		try {
			let n = await C0.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: w0
				})
			});
			n.ok ? (b0(/* @__PURE__ */ new Set([...y0(), e.id])), D0().length === 0 ? F0() : g0(null)) : g0(B0[n.status] ?? `Failed (${n.status}).`);
		} catch {
			g0("Could not send: the viewer is not reachable.");
		} finally {
			m0(!1);
		}
	}
}
// src/web/conversation/steps.ts
var H0 = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, U0 = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, W0 = 0, G0 = null;
function K0() {
	W0++, G0 = null;
}
var q0 = (e, t) => [...e.querySelectorAll(H0[t])], J0 = (e) => !!e && e.dataset.ready === "true";
function Y0(e, t, n) {
	G0 = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : ($n(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== W0 || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	return setTimeout(a, 120), e;
}
async function X0(e, t, n, r) {
	let i = ++W0, a = Qi() + 6, o = nr();
	if (!o) return null;
	let s = Math.min(Math.max(1, Cn() || 1), o), c = (e) => $i(e)?.getBoundingClientRect().top ?? 1e400;
	for (; s < o && c(s + 1) <= a;) s++;
	for (; s > 1 && c(s) > a;) s--;
	let l = r && (r.nodeType === 1 ? r : r.parentElement)?.closest("section.turn");
	l && (s = Number(l.dataset.n));
	let u = (e) => !!r && !e.contains(r) && !!(r.compareDocumentPosition(e) & (n > 0 ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), d = $i(s);
	if (d && d.dataset.mounted === "true" && !J0(d) && await Q(() => J0(d), 3e3, () => i !== W0), i !== W0) return null;
	if (J0(d)) {
		let e = q0(d, t), o = r ? n > 0 ? e.find(u) : e.findLast(u) : n > 0 ? e.find((e) => e !== G0 && e.getBoundingClientRect().top > a + 2) : e.findLast((e) => e !== G0 && e.getBoundingClientRect().top < a - 2);
		if (o) return Y0(o, i, a);
	}
	for (let r = s + n; r >= 1 && r <= o; r += n) {
		let o = U0(e[r - 1], t);
		if (o === 0) continue;
		Yn(r, { align: "start" });
		let s = await Q(() => {
			let e = $i(r);
			return J0(e) && q0(e, t).length >= o ? e : null;
		}, 6e3, () => i !== W0);
		if (i !== W0) return null;
		let c = s ?? $i(r), l = c ? q0(c, t) : [];
		if (l.length) return Y0(n > 0 ? l[0] : l.at(-1), i, a);
	}
	return null;
}
// src/shared/controls-protocol.ts
var Z0 = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], Q0 = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], $0 = (e) => Q0.indexOf(e), ev = (e) => e === "bypassPermissions" || e === "auto";
function tv(e, t, n, r) {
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
	let i = Z0.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max($0(e), $0(t));
	return o.every((e) => $0(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var nv = {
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
}, rv = Q0, iv = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function av(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: iv.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: iv.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: iv.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: iv.planOnly
	};
	let o = tv(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? iv.waiting : iv.busy
	};
}
var ov = (e) => e == null ? "" : String(e);
function sv(e) {
	let t = ov(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var cv = "Model and effort are saved as your default for new sessions, as in the terminal.";
function lv(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return iv.busy;
		case "confirm_required": return `${t.target ? nv[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? nv[t.target].name : "that mode"}.${t.reported ? ` The mode is ${nv[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return iv.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [uv, dv] = C(), fv, pv = "desktop", [mv, hv] = Yt({}), [gv, _v] = C(null), vv, yv = 8e3;
function bv(e) {
	clearTimeout(vv), _v(e), e && (vv = setTimeout(() => _v(null), yv));
}
var xv = () => bv(null), [Sv, Cv] = C(!1), [wv, Tv] = C(null), [Ev, Dv] = C(null), Ov = () => !!wv() || !!Ev();
function kv(e, t, n) {
	dv(e), fv = t, pv = n;
}
var Av = () => uv()?.state.controls ?? null, jv = () => {
	let e = Av();
	return e?.available ? e.state : void 0;
}, Mv = () => !!jv(), Nv = () => !!jv()?.turn || !!uv()?.state.index?.working, Pv = () => !!Av()?.available && Nv(), Fv = 0, Iv = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++Fv).toString(36)}`;
async function Lv(e, t) {
	if (!fv) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await fv.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": Iv()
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
var Rv = (e) => {
	e && uv()?.applyControlsState(e);
};
async function zv() {
	if (mv.stop || !Pv()) return null;
	A(() => {
		hv("stop", !0), Cv(!0);
	});
	let e = await Lv("stop", { from: pv });
	return A(() => {
		hv("stop", void 0), e.ok ? (bv(null), e.body.result === "idle" && Cv(!1)) : (Cv(!1), bv({
			key: "stop",
			text: `Could not stop: ${lv(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function Bv(e, t, n) {
	let r = e.key;
	if (mv[r] !== void 0) return !1;
	t();
	let i = await Lv("controls", {
		...e,
		from: pv
	});
	return A(() => {
		i.ok ? Rv(i.body.state) : Rv(i.state), hv(r, void 0), i.ok ? bv(null) : bv({
			key: r,
			text: lv(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function Vv(e, t = !1) {
	let n = jv()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : Bv({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => hv("mode", {
		from: n,
		to: e
	}), e);
}
var Hv = (e) => Bv({
	key: "model",
	value: e
}, () => hv("model", e)), Uv = (e) => Bv({
	key: "effort",
	value: e
}, () => hv("effort", e)), Wv = (e) => Bv({
	key: "thinking",
	value: e
}, () => hv("thinking", e));
function Gv(e, t) {
	return !Mv() || e === "mode" && jv().mode.switchable === "no" ? !1 : (Dv(null), Tv({
		kind: e,
		anchor: t
	}), !0);
}
var Kv = () => {
	Tv(null);
}, qv = [], Jv = (e) => {
	qv.push(e);
};
function Yv() {
	for (let e of qv) e();
	A(() => {
		hv($t({})), bv(null), Cv(!1), Tv(null), Dv(null), dv(void 0);
	}), fv = void 0, pv = "desktop";
}
// src/web/conversation/data/agents.ts
var Xv = { state: "unloaded" }, Zv = () => {
	if (typeof document < "u") return {
		hidden: () => document.visibilityState === "hidden",
		listen(e) {
			return document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e);
		}
	};
}, Qv = /* @__PURE__ */ new Set(["running", "waiting"]), $v = /* @__PURE__ */ new Set([
	"running",
	"waiting",
	"idle"
]), ey = (e) => `a/${encodeURIComponent(e)}`, ty = 0, ny = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++ty).toString(36)}`;
function ry(e, t) {
	let n = t.visibility ?? Zv(), r = t.maxRuns ?? 30, [i, a] = Yt({
		agents: {},
		order: [],
		truncated: !1,
		loaded: !1,
		index: {},
		runs: {}
	}), [o, s] = C(!(n?.hidden() ?? !1)), [c, l] = C(0), u = !1, d = n?.listen(() => s(!n.hidden())), f = (e) => {
		let t = e.headers.get("date");
		if (!t) return;
		let n = Date.parse(t);
		if (!Number.isFinite(n)) return;
		let r = n + 500 - Date.now();
		l(Math.abs(r) > 1500 ? r : 0);
	}, p = async (t, n) => {
		let r = await e.fetch(t, n);
		return f(r), r;
	}, m = (e) => {
		A(() => {
			i.agents[e.id] || a("order", i.order.length, e.id), a("agents", e.id, $t(e));
		});
	}, h = (e) => {
		let t = e.agents ?? [];
		A(() => {
			let n = {};
			for (let e of t) n[e.id] = e;
			a("agents", $t(n, { merge: !0 }));
			let r = t.map((e) => e.id);
			(r.length !== i.order.length || r.some((e, t) => i.order[t] !== e)) && a("order", r), i.truncated !== !!e.truncated && a("truncated", !!e.truncated), i.loaded || a("loaded", !0);
		});
	}, g = (e) => {
		let t = i.agents[e.id];
		t && e.rev < t.rev || m(e);
	}, _ = /* @__PURE__ */ new Set(), v = async (e) => {
		try {
			let t = await p(ey(e));
			if (!t.ok) return;
			let n = await t.json();
			if (u) return;
			let { runList: r, ...a } = n;
			(!i.agents[e] || i.agents[e].rev <= a.rev) && m(a), x(e, n);
		} catch {
			_.delete(e);
		}
	}, y = !1, b = () => {
		y || i.order.length || !t.index()?.agents?.total || (y = !0, (async () => {
			try {
				let e = await p("agents");
				if (!e.ok) {
					y = !1;
					return;
				}
				let t = await e.json();
				if (u) return;
				i.loaded || h(t);
			} catch {
				y = !1;
			}
		})());
	}, x = (e, t) => a("index", e, {
		state: "data",
		rev: t.rev,
		value: t,
		stale: !1
	}), S = /* @__PURE__ */ new Map(), w = async (e) => {
		let t = (S.get(e) ?? 0) + 1;
		S.set(e, t);
		let n = i.agents[e];
		i.index[e]?.state === "data" ? a("index", e, nn((e) => {
			e.state === "data" && (e.stale = !0);
		})) : a("index", e, { state: "loading" });
		try {
			let r = await p(`${ey(e)}${n?.sealed ? `?rev=${n.rev}` : ""}`);
			if (u || S.get(e) !== t) return;
			if (r.status === 404) return void a("index", e, { state: "missing" });
			if (!r.ok) throw Error(String(r.status));
			let o = await r.json();
			if (u || S.get(e) !== t) return;
			a("index", e, $t({
				state: "data",
				rev: o.rev,
				value: o,
				stale: !1
			}, {
				key: "n",
				merge: !0
			}));
			let { runList: s, ...c } = o;
			(!i.agents[e] || i.agents[e].rev < c.rev) && m(c);
		} catch {
			if (u || S.get(e) !== t) return;
			i.index[e]?.state === "data" ? a("index", e, nn((e) => {
				e.state === "data" && (e.stale = !1);
			})) : a("index", e, { state: "error" });
		}
	}, T = (e) => e ? `${e.runs}/${e.live?.k ?? ""}/${e.sealed}/${+!!e.statusOnly}` : "", D = /* @__PURE__ */ new Map(), O = (e, t) => `${e}/${t}`, k = [], M = /* @__PURE__ */ new Map(), N = (e) => {
		let t = k.indexOf(e);
		for (t >= 0 && k.splice(t, 1), k.push(e); k.length > r;) {
			let e = k.find((e) => !M.get(e));
			if (!e) break;
			k.splice(k.indexOf(e), 1), a("runs", nn((t) => {
				delete t[e];
			}));
		}
	}, F = (e, t) => {
		let n = i.index[e];
		return n?.state === "data" ? n.value.runList.find((e) => e.n === t) : void 0;
	}, I = (e, t) => {
		let n = i.agents[e];
		if (n?.live && n.live.k === t) return {
			rev: n.live.rev,
			sealed: !1
		};
		let r = F(e, t);
		if (r) return {
			rev: r.rev,
			sealed: r.sealed
		};
	}, ee = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Map();
	async function te(e, t) {
		if (ee.get(e)) {
			L.set(e, { k: t });
			return;
		}
		ee.set(e, !0);
		let n = O(e, t), r = I(e, t);
		i.runs[n]?.state === "data" ? a("runs", n, nn((e) => {
			e.state === "data" && (e.stale = !0);
		})) : a("runs", n, { state: "loading" });
		try {
			let o = !!r?.sealed, s = await p(`${ey(e)}/r/${t}${o ? `?rev=${r.rev}` : ""}`, o ? void 0 : { cache: "no-store" });
			if (u) return;
			if (s.status === 404) {
				a("runs", n, { state: "missing" });
				return;
			}
			if (!s.ok) throw Error(String(s.status));
			let c = await s.json();
			if (u) return;
			let l = i.runs[n];
			if (l?.state === "data" && l.rev > c.rev) return;
			l?.state === "data" ? A(() => {
				a("runs", n, "value", $t(c, {
					key: "id",
					merge: !0
				})), a("runs", n, nn((e) => {
					e.state === "data" && (e.rev = c.rev, e.stale = !1);
				}));
			}) : a("runs", n, {
				state: "data",
				rev: c.rev,
				value: c,
				stale: !1
			}), c.sealed && N(n);
		} catch {
			if (u) return;
			i.runs[n]?.state === "data" ? a("runs", n, nn((e) => {
				e.state === "data" && (e.stale = !1);
			})) : a("runs", n, { state: "error" });
		} finally {
			ee.set(e, !1);
			let t = L.get(e);
			L.delete(e), t && !u && ne(e, t.k);
		}
	}
	function ne(e, t) {
		let n = O(e, t);
		if (!M.get(n) || !o()) return;
		let r = i.runs[n], a = I(e, t);
		if (!r || r.state === "unloaded") {
			if (!a && i.index[e]?.state !== "data") return;
			te(e, t);
		} else if (r.state === "data" && a && a.rev > r.rev) {
			if (r.value.sealed) return;
			te(e, t);
		} else if (r.state === "data" && a?.sealed && !r.value.sealed) return void te(e, t);
	}
	let R = 0, [re, ie] = C(0), ae = {
		state: i,
		on: () => t.index()?.agents !== void 0,
		running() {
			if (i.loaded) {
				let e = 0;
				for (let t of i.order) Qv.has(i.agents[t]?.status ?? "") && e++;
				return e;
			}
			return t.index()?.agents?.running ?? 0;
		},
		total: () => i.loaded ? i.order.length : t.index()?.agents?.total ?? 0,
		summary(e) {
			let t = i.agents[e];
			return !t && !_.has(e) && ae.on() && (_.add(e), queueMicrotask(() => {
				i.agents[e] || v(e);
			})), t;
		},
		ensureList: b,
		useAgent(e, t = () => !0) {
			return E(() => {
				let n = e(), r = i.agents[n], a = T(r);
				if (!t() || !o()) return;
				re(), i.index[n]?.state;
				let s = j(() => i.index[n]);
				r?.statusOnly || s?.state === "loading" || s?.state === "data" && s.stale || (!s || s.state === "unloaded" || s.state === "data" && D.get(n) !== a && a ? (D.set(n, a), w(n)) : D.has(n) || D.set(n, a));
			}), () => i.index[e()] ?? Xv;
		},
		useRun(e, t, n = () => !0) {
			return E(() => {
				if (!n()) return;
				let r = O(e(), t());
				M.set(r, (M.get(r) ?? 0) + 1), P(() => {
					let e = (M.get(r) ?? 1) - 1;
					e <= 0 ? M.delete(r) : M.set(r, e);
				});
			}), E(() => {
				let r = e(), a = t();
				if (!n() || !o()) return;
				re();
				let s = i.agents[r];
				s?.live?.rev, s?.live?.k, F(r, a)?.rev, F(r, a)?.sealed, i.runs[O(r, a)]?.state, j(() => ne(r, a));
			}), () => i.runs[O(e(), t())] ?? Xv;
		},
		retryAgent(e) {
			D.delete(e), w(e);
		},
		retryRun(e, t) {
			a("runs", O(e, t), Xv);
		},
		async stop(t, n = ny(), r) {
			let i = () => e.fetch(`agents/${encodeURIComponent(t)}/stop`, {
				method: "POST",
				body: JSON.stringify(r ? { from: r } : {}),
				headers: {
					"content-type": "application/json",
					"x-request-id": n
				}
			}), a;
			try {
				a = await i();
			} catch {
				try {
					a = await i();
				} catch {
					return {
						ok: !1,
						code: "network"
					};
				}
			}
			let o = await a.json().catch(() => ({}));
			return a.ok && (o.result === "stopped" || o.result === "not-running") ? {
				ok: !0,
				result: o.result
			} : {
				ok: !1,
				status: a.status,
				code: o.error ?? (a.status === 404 ? "not_found" : "http"),
				message: o.message
			};
		},
		clockOffset: c,
		applyAgents: h,
		applyAgent: g,
		onReconnect() {
			R++, ie(R);
		},
		close() {
			u = !0, d?.();
		}
	};
	return ae;
}
// src/web/conversation/agents/reveal.ts
var iy = 1200, ay = 0, oy;
function sy(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i = e[t]; i && !r.has(i.id); i = i.parent ? e[i.parent] : void 0) r.add(i.id), n.unshift(i);
	return n;
}
var cy = (e) => zn().querySelector(`#content [data-agent-call="${CSS.escape(e)}"]`);
function ly(e) {
	if (lo(e), clearTimeout(oy), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
		let e = () => {
			lo(null), removeEventListener("keydown", e), removeEventListener("pointerdown", e);
		};
		addEventListener("keydown", e, { once: !0 }), addEventListener("pointerdown", e, { once: !0 });
	} else oy = setTimeout(() => lo(null), iy);
}
async function uy(e, t) {
	let n = Qi() + 6;
	for (let r = 0; r < 6 && t === ay && e.isConnected; r++) {
		let r = e.getBoundingClientRect().top - n;
		if (Math.abs(r) < 2) {
			if (await ta(e, () => t !== ay, 3, 600), Math.abs(e.getBoundingClientRect().top - n) < 2) return;
		} else $n(), window.scrollBy({
			top: r,
			behavior: "instant"
		}), await ta(e, () => t !== ay, 3, 600);
	}
}
async function dy(e, t) {
	let n = ++ay, r = sy(e.agents.state.agents, t), i = r[0];
	if (!i || i.turn === void 0) return !1;
	Ga(), lr() && Qa(!1);
	let a = lr() ? 0 : 2, o = r.slice(0, Math.min(r.length - 1, a));
	for (let e of o) va(e.call, !0);
	Yn(i.turn, { align: "start" });
	let s = i.turn, c = await Q(() => $i(s)?.dataset.ready === "true" ? cy(i.call) : null, 6e3, () => n !== ay);
	if (!c || n !== ay || (await uy(c, n), n !== ay)) return !1;
	let l = i.call, u = c;
	for (let t = 1; t <= Math.min(a, r.length - 1); t++) {
		let i = r[t];
		await py(e, r[t - 1].id, i.call, () => n !== ay);
		let a = await Q(() => cy(i.call), 2e3, () => n !== ay);
		if (!a) break;
		l = i.call, u = a;
	}
	if (n !== ay) return !1;
	if (ly(l), u !== c) {
		let e = u.getBoundingClientRect();
		(e.top < Qi() || e.top > innerHeight * .75) && await uy(u, n);
	}
	return !0;
}
function fy(e) {
	return x((t) => ({
		value: e(),
		dispose: t
	}));
}
async function py(e, t, n, r) {
	let i = fy(() => e.agents.useAgent(() => t)), a = await Q(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, r);
	if (i.dispose(), !a || a.runList.length <= 1 || r()) return;
	let o = a.runList.at(-1).n, s = (e) => e.items.some((e) => e.kind === "tools" && e.calls.some((e) => e.id === n));
	for (let n of [...a.runList].reverse()) {
		let i = `${t}/${n.n}`, a = fy(() => e.agents.useRun(() => t, () => n.n)), c = await Q(() => {
			let t = e.agents.state.runs[i];
			return t?.state === "data" || t?.state === "error" || t?.state === "missing" ? t : null;
		}, 4e3, r);
		if (a.dispose(), r()) return;
		if (c?.state === "data" && s(c.value)) {
			Ta(t, n.n, n.n === o) || Ea(t, n.n, !0);
			return;
		}
	}
}
async function my(e, t) {
	return Si(), await Q(() => !hi(), 2e3) ? dy(e, t) : !1;
}
async function hy(e, t, n) {
	let r = ay + 1;
	if (Si(), await Q(() => !hi(), 2e3), !await dy(e, t)) return;
	let i = e.agents.state.agents[t];
	if (!i || r !== ay) return;
	let a = cy(i.call);
	a && !a.classList.contains("deep") && !lr() ? va(i.call, !0) : Ha(t);
	let o = await Q(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, () => r !== ay);
	if (!o) return;
	for (let e of o.runList) Ea(t, e.n, !0);
	let s = await Q(() => {
		for (let r of o.runList) {
			let i = e.agents.state.runs[`${t}/${r.n}`];
			if (i?.state === "data") {
				for (let e of i.value.items) if (e.kind === "tools" && e.calls.some((e) => e.id === n)) return e.calls[0].id;
			}
		}
		return null;
	}, 4e3, () => r !== ay);
	if (!s) return;
	dn(`g:${s}`, !0), dn(`c:${n}`, !0);
	let c = await Q(() => zn().querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3, () => r !== ay);
	c && (await ta(c, () => r !== ay, 3, 600), c.scrollIntoView({
		block: "center",
		behavior: "instant"
	}), c.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/agents/ActionBar.tsx
var gy = /*#__PURE__*/ G("<button type=button class=ag-act data-testid=agent-open title=\"Show this agent over the conversation\">"), _y = /*#__PURE__*/ G("<div class=ag-actions data-testid=agent-actions>"), vy = /*#__PURE__*/ G("<button type=button class=ag-act data-testid=agent-show-call>Show call"), yy = /*#__PURE__*/ G("<span class=ag-act-gap>");
function by(e) {
	return (() => {
		var t = _y();
		return X(t, B(H, {
			get when() {
				return W(() => !!(e.place === "row" && e.onOpen))() && !e.summary?.statusOnly;
			},
			get children() {
				var t = gy();
				return t.$$click = (t) => e.onOpen(t.currentTarget), X(t, () => lr() ? "Full screen" : "Open"), t;
			}
		}), null), X(t, B(H, {
			get when() {
				return W(() => e.place !== "row")() && e.summary;
			},
			children: (t) => (() => {
				var n = vy();
				return n.$$click = () => void dy(e.session, t().id), T((e) => {
					var r = t().turn === void 0, i = t().turn === void 0 ? "Not placed yet: the call that started it is not known" : `Show the call that started it, in turn ${t().turn}`;
					return r !== e.e && (n.disabled = e.e = r), i !== e.t && q(n, "title", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), n;
			})()
		}), null), X(t, B(H, {
			get when() {
				return e.summary;
			},
			children: (t) => [B(H, {
				get when() {
					return bf();
				},
				get children() {
					return B(bt, {
						get component() {
							return bf();
						},
						get session() {
							return e.session;
						},
						get summary() {
							return t();
						},
						get place() {
							return e.place;
						}
					});
				}
			}), B(H, {
				get when() {
					return Sf();
				},
				get children() {
					return [yy(), B(bt, {
						get component() {
							return Sf();
						},
						get session() {
							return e.session;
						},
						get summary() {
							return t();
						},
						get place() {
							return e.place;
						}
					})];
				}
			})]
		}), null), t;
	})();
}
K(["click"]);
// src/web/conversation/agents/ctx.ts
var xy = ne(), Sy = () => R(xy);
// src/web/conversation/agents/keep.ts
function Cy(e, t, n, r = 1500) {
	let i = e.getBoundingClientRect().top, a = (e) => (t instanceof Window, t.scrollBy({
		top: e,
		behavior: "instant"
	})), o = () => {
		if (!e.isConnected) return;
		let t = e.getBoundingClientRect().top - i;
		Math.abs(t) >= .5 && a(t);
	}, s = !1, c = new ResizeObserver(o);
	c.observe(n);
	let l = () => {
		if (!s) {
			s = !0, c.disconnect(), clearTimeout(u);
			for (let e of [
				"wheel",
				"touchmove",
				"keydown"
			]) removeEventListener(e, l);
		}
	}, u = setTimeout(l, r);
	for (let e of [
		"wheel",
		"touchmove",
		"keydown"
	]) addEventListener(e, l, {
		passive: !0,
		once: !0
	});
	return () => {
		o();
	};
}
// src/web/conversation/agents/RunView.tsx
var wy = /*#__PURE__*/ G("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), Ty = /*#__PURE__*/ G("<div class=ag-note data-testid=agent-retry-line>Could not load these steps. <button type=button class=ag-link data-testid=agent-retry>Try again"), Ey = /*#__PURE__*/ G("<div class=call-loading data-testid=agent-loading>Loading…"), Dy = /*#__PURE__*/ G("<div class=ag-run-body data-testid=agent-run>"), Oy = /*#__PURE__*/ G("<button type=button class=ag-earlier data-testid=agent-earlier>Show <!> earlier step"), ky = /*#__PURE__*/ G("<div class=ag-steps>");
function Ay(e) {
	let t = Sy(), n = e.session.agents.useRun(() => e.agent, () => e.k, e.active), r = () => {
		let e = n();
		return e.state === "data" ? e.value : void 0;
	}, i = () => r()?.items.length ?? 0;
	E(() => {
		r() && Aa(e.agent, e.k, i());
	});
	let a = () => ka(e.agent, e.k, i()), o = () => {
		let t = e.session.agents.state.agents[e.agent];
		if (yi(e.session.state) && t?.turn !== void 0) return {
			n: t.turn,
			workspace: e.session.state.index?.meta?.workspace,
			agent: e.agent,
			...t.sealed ? { agentRev: t.rev } : {}
		};
	}, s, c = () => {
		let n = s.querySelector(":scope > .ag-steps > :not(.ag-earlier)"), r = n && (t || !xn()) ? Cy(n, t?.scroller() ?? window, s) : void 0;
		ja(e.agent, e.k, i()), r?.();
	};
	return (() => {
		var t = Dy(), i = s;
		return typeof i == "function" ? Y(i, t) : s = t, X(t, B(ze, { get children() {
			return [
				B(U, {
					get when() {
						return r();
					},
					children: (t) => [B(H, {
						get when() {
							return t().prompt;
						},
						get children() {
							return B(Sh, {
								get key() {
									return `a:${e.agent}/${e.k}`;
								},
								get md() {
									return t().prompt;
								},
								class: "ag-task",
								testid: "agent-task",
								children: null
							});
						}
					}), (() => {
						var n = ky();
						return X(n, B(H, {
							get when() {
								return a() > 0;
							},
							get children() {
								var e = Oy(), t = e.firstChild.nextSibling;
								return t.nextSibling, e.$$click = c, X(e, () => Math.min(40, a()), t), X(e, () => Math.min(40, a()) === 1 ? "" : "s", null), e;
							}
						}), null), X(n, B(Th, {
							get session() {
								return e.session;
							},
							get items() {
								return t().items;
							},
							get from() {
								return a();
							},
							get depth() {
								return e.depth;
							},
							get review() {
								return o();
							}
						}), null), n;
					})()]
				}),
				B(U, {
					get when() {
						return n().state === "missing";
					},
					get children() {
						return wy();
					}
				}),
				B(U, {
					get when() {
						return n().state === "error";
					},
					get children() {
						var t = Ty(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryRun(e.agent, e.k), t;
					}
				}),
				B(U, {
					when: !0,
					get children() {
						return Ey();
					}
				})
			];
		} })), T(() => q(t, "data-k", e.k)), t;
	})();
}
K(["click"]);
// src/web/conversation/agents/AgentRuns.tsx
var jy = /*#__PURE__*/ G("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), My = /*#__PURE__*/ G("<div class=ag-note data-testid=agent-retry-line>Could not load this agent. <button type=button class=ag-link data-testid=agent-retry>Try again"), Ny = /*#__PURE__*/ G("<div class=call-loading data-testid=agent-loading>Loading…"), Py = /*#__PURE__*/ G("<div class=ag-runs data-testid=agent-runs>"), Fy = /*#__PURE__*/ G("<div class=ag-runblock data-testid=agent-run-block><button type=button class=ag-run-head data-testid=agent-run-head><span class=ag-caret aria-hidden=true></span>Run <span class=ag-run-n> · <!> step"), Iy = /*#__PURE__*/ G("<span class=ag-run-line> · ");
function Ly(e) {
	let [t, n] = C(!0), r;
	N(() => {
		if (typeof IntersectionObserver > "u") return;
		let e = new IntersectionObserver((e) => {
			let t = e[e.length - 1];
			t && n(t.isIntersecting);
		}, { rootMargin: "100% 0px" });
		e.observe(r), P(() => e.disconnect());
	});
	let i = e.session.agents.useAgent(() => e.agent, t), a = () => {
		let e = i();
		return e.state === "data" ? e.value : void 0;
	};
	return (() => {
		var n = Py(), o = r;
		return typeof o == "function" ? Y(o, n) : r = n, X(n, B(ze, { get children() {
			return [
				B(U, {
					get when() {
						return a();
					},
					children: (n) => B(H, {
						get when() {
							return n().runList.length > 1;
						},
						get fallback() {
							return B(H, {
								get when() {
									return n().runList[0];
								},
								children: (n) => B(Ay, {
									get session() {
										return e.session;
									},
									get agent() {
										return e.agent;
									},
									get k() {
										return n().n;
									},
									get depth() {
										return e.depth;
									},
									active: t
								})
							});
						},
						get children() {
							return B(V, {
								get each() {
									return n().runList;
								},
								children: (r) => {
									let i = () => r.n === n().runList.at(-1)?.n, a = () => Ta(e.agent, r.n, i());
									return (() => {
										var n = Fy(), i = n.firstChild, o = i.firstChild, s = o.nextSibling.nextSibling, c = s.firstChild.nextSibling;
										return c.nextSibling, i.$$click = () => Ea(e.agent, r.n, !a()), X(o, () => a() ? "▾" : "▸"), X(i, () => r.n, s), X(i, B(H, {
											get when() {
												return th(r.prompt);
											},
											children: (e) => (() => {
												var t = Iy();
												return t.firstChild, X(t, e, null), t;
											})()
										}), s), X(s, () => r.items, c), X(s, () => r.items === 1 ? "" : "s", null), X(n, B(H, {
											get when() {
												return a();
											},
											get children() {
												return B(Ay, {
													get session() {
														return e.session;
													},
													get agent() {
														return e.agent;
													},
													get k() {
														return r.n;
													},
													get depth() {
														return e.depth;
													},
													active: t
												});
											}
										}), null), T((e) => {
											var t = !!a(), r = a();
											return t !== e.e && n.classList.toggle("open", e.e = t), r !== e.t && q(i, "aria-expanded", e.t = r), e;
										}, {
											e: void 0,
											t: void 0
										}), n;
									})();
								}
							});
						}
					})
				}),
				B(U, {
					get when() {
						return i().state === "missing";
					},
					get children() {
						return jy();
					}
				}),
				B(U, {
					get when() {
						return i().state === "error";
					},
					get children() {
						var t = My(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryAgent(e.agent), t;
					}
				}),
				B(U, {
					when: !0,
					get children() {
						return Ny();
					}
				})
			];
		} })), n;
	})();
}
K(["click"]);
// src/web/conversation/agents/clock.ts
var [Ry, zy] = C(Date.now()), [By, Vy] = C(0), Hy = 0, Uy, Wy = typeof document < "u" && document.visibilityState === "hidden", Gy = () => {
	let e = Hy > 0 && !Wy;
	e && !Uy ? (zy(Date.now()), Uy = setInterval(() => zy(Date.now()), 1e3)) : !e && Uy && (clearInterval(Uy), Uy = void 0);
};
typeof document < "u" && document.addEventListener("visibilitychange", () => {
	Wy = document.visibilityState === "hidden", Gy();
});
var Ky = (e) => {
	Vy(e);
}, qy = () => Ry() + By();
function Jy(e) {
	return E(() => {
		e() && (Hy++, Gy(), P(() => {
			Hy--, Gy();
		}));
	}), qy;
}
// src/web/conversation/agents/AgentCall.tsx
var Yy = /*#__PURE__*/ G("<span class=ag-spin aria-hidden=true>"), Xy = /*#__PURE__*/ G("<span class=ag-time data-testid=agent-time>"), Zy = /*#__PURE__*/ G("<span data-testid=agent-status><span class=ag-word>"), Qy = /*#__PURE__*/ G("<span class=ag-glyph aria-hidden=true>"), $y = /*#__PURE__*/ G("<span class=ag-type data-testid=agent-type>"), e2 = /*#__PURE__*/ G("<div class=ag-body role=group data-testid=agent-body><details class=\"call-raw ag-raw\"data-testid=agent-raw><summary>Task and report (raw)"), t2 = /*#__PURE__*/ G("<div role=group class=agent-call data-testid=agent-call><button type=button class=ag-row data-testid=agent-row><span class=ag-caret aria-hidden=true></span><span class=ag-kind></span><span class=ag-desc data-testid=agent-desc></span><span class=ag-right>"), n2 = /*#__PURE__*/ G("<span class=ag-mark data-testid=agent-mark>"), r2 = /*#__PURE__*/ G("<span class=ag-model>"), i2 = /*#__PURE__*/ G("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), a2 = /*#__PURE__*/ G("<div class=call-loading>"), o2 = () => lr() ? 1 : 2;
function s2(e) {
	let t = Jy(() => e.st.ticking), n = () => ih(e.st, t());
	return (() => {
		var t = Zy(), r = t.firstChild;
		return X(t, B(H, {
			get when() {
				return e.st.tone === "run";
			},
			get fallback() {
				return (() => {
					var t = Qy();
					return X(t, () => e.st.glyph), t;
				})();
			},
			get children() {
				return Yy();
			}
		}), r), X(r, () => e.st.word), X(t, B(H, {
			get when() {
				return n();
			},
			get children() {
				var e = Xy();
				return X(e, n), e;
			}
		}), null), T((n) => {
			var r = `ag-status ag-${e.st.tone}`, i = e.st.word;
			return r !== n.e && $e(t, n.e = r), i !== n.t && q(t, "data-status", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function c2(e) {
	let t = Sy(), n = () => e.call.agent, r = () => e.session.agents.summary(n()), i = D(() => nh(r(), e.call)), a = () => e.depth >= o2() || !!t && lr(), o = () => !a() && _a(e.call.id), s = () => r()?.type ?? "", c = () => r()?.description ?? e.call.label, l = () => Qm(e.call.name), u = () => $m({
		word: l(),
		type: s(),
		description: c(),
		status: i().status,
		durationMs: i().durationMs
	}), d = Ie(), f = (e) => {
		t ? t.push(n()) : Ha(n(), e);
	}, p = (t) => {
		if (a()) return f(t.currentTarget);
		va(e.call.id, !o());
	};
	return (() => {
		var t = t2(), m = t.firstChild, h = m.firstChild, g = h.nextSibling, _ = g.nextSibling, v = _.nextSibling;
		return q(t, "aria-labelledby", `agb-${d}`), m.$$click = p, q(m, "id", `agb-${d}`), X(h, (() => {
			var e = W(() => !!a());
			return () => e() ? "›" : o() ? "▾" : "▸";
		})()), X(g, l), X(m, B(H, {
			get when() {
				return s();
			},
			get children() {
				var e = $y();
				return X(e, s), e;
			}
		}), _), X(_, c), X(v, () => eh(r()).map((e) => (() => {
			var t = n2();
			return X(t, e), t;
		})()), null), X(v, B(H, {
			get when() {
				return Xm(r()?.model);
			},
			children: (e) => (() => {
				var t = r2();
				return X(t, e), T(() => q(t, "title", r()?.model)), t;
			})()
		}), null), X(v, B(s2, { get st() {
			return i();
		} }), null), X(t, B(H, {
			get when() {
				return o();
			},
			get children() {
				var t = e2(), i = t.firstChild;
				return i.firstChild, q(t, "id", `agp-${d}`), q(t, "aria-labelledby", `agb-${d}`), X(t, B(by, {
					get session() {
						return e.session;
					},
					get summary() {
						return r();
					},
					place: "row",
					onOpen: (e) => f(e)
				}), i), X(t, B(H, {
					get when() {
						return !r()?.statusOnly;
					},
					get fallback() {
						return i2();
					},
					get children() {
						return B(Ly, {
							get session() {
								return e.session;
							},
							get agent() {
								return n();
							},
							get depth() {
								return e.depth + 1;
							}
						});
					}
				}), i), i.addEventListener("toggle", (t) => Sa(e.call.id, t.currentTarget.open)), X(i, B(H, {
					get when() {
						return xa(e.call.id) || !!r()?.statusOnly;
					},
					get children() {
						return [B(Kf, {
							get session() {
								return e.session.id;
							},
							title: "Input",
							get hash() {
								return e.call.inRef;
							},
							lang: "json"
						}), B(H, {
							get when() {
								return e.call.outRef;
							},
							get fallback() {
								return (() => {
									var t = a2();
									return X(t, () => e.call.status === "running" ? "Running…" : "(no output)"), t;
								})();
							},
							children: (t) => B(Kf, {
								get session() {
									return e.session.id;
								},
								title: "Output",
								get hash() {
									return t();
								},
								lang: "text"
							})
						})];
					}
				}), null), T(() => i.open = xa(e.call.id) || !!r()?.statusOnly), t;
			}
		}), null), T((r) => {
			var i = !!o(), s = !!a(), c = co() === e.call.id, l = e.call.id, f = n(), p = e.depth, h = a() ? void 0 : o(), g = a() ? void 0 : `agp-${d}`, _ = u(), v = a() ? "Open this agent" : void 0;
			return i !== r.e && t.classList.toggle("open", r.e = i), s !== r.t && t.classList.toggle("deep", r.t = s), c !== r.a && t.classList.toggle("ag-jumped", r.a = c), l !== r.o && q(t, "data-agent-call", r.o = l), f !== r.i && q(t, "data-agent", r.i = f), p !== r.n && q(t, "data-depth", r.n = p), h !== r.s && q(m, "aria-expanded", r.s = h), g !== r.h && q(m, "aria-controls", r.h = g), _ !== r.r && q(m, "aria-label", r.r = _), v !== r.d && q(m, "title", r.d = v), r;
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
			d: void 0
		}), t;
	})();
}
yf(c2), K(["click"]);
// src/web/conversation/agents/AgentsPanel.tsx
var l2 = /*#__PURE__*/ G("<span>@"), u2 = /*#__PURE__*/ G("<span>turn "), d2 = /*#__PURE__*/ G("<span class=ag-e2>"), f2 = /*#__PURE__*/ G("<span class=ag-mark>"), p2 = /*#__PURE__*/ G("<span>"), m2 = /*#__PURE__*/ G("<span> edit"), h2 = /*#__PURE__*/ G("<span class=ag-in>in "), g2 = /*#__PURE__*/ G("<span class=ag-e1><span class=ag-type></span><span class=ag-desc>"), _2 = /*#__PURE__*/ G("<button type=button class=\"ag-entry-body ag-entry-open\"data-testid=agent-entry-open>"), v2 = /*#__PURE__*/ G("<div class=ag-entry data-testid=agent-entry>"), y2 = /*#__PURE__*/ G("<div class=ag-entry-body><span class=\"ag-e2 ag-note-line\"data-testid=agent-entry-note>Steps are not recorded for this agent."), b2 = /*#__PURE__*/ G("<section class=ag-group><h3 class=ag-group-title> <span class=ag-count></span></h3><ul class=ag-list>"), x2 = /*#__PURE__*/ G("<ul class=\"ag-list ag-nested\">"), S2 = /*#__PURE__*/ G("<li>"), C2 = /*#__PURE__*/ G("<span class=ag-running-n data-testid=agents-running> running"), w2 = /*#__PURE__*/ G("<div class=fp-empty>Only the newest 1,000 agents are listed."), T2 = /*#__PURE__*/ G("<aside class=agents-panel data-testid=agents-panel aria-label=Agents><div class=ag-head><span class=ag-title>Agents</span><button type=button class=fp-btn data-testid=agents-close title=\"Close (A)\">Close"), E2 = /*#__PURE__*/ G("<div class=fp-empty>"), D2 = (e) => e.status === "running" || e.status === "waiting" ? 0 : 1;
function O2(e) {
	let t = new Set(e.map((e) => e.id)), n = new Map(e.map((e) => [e.id, {
		a: e,
		kids: []
	}])), r = [], i = (e, t) => t.a.startedAt - e.a.startedAt;
	for (let e of n.values()) {
		let i = e.a.parent && t.has(e.a.parent) ? n.get(e.a.parent) : void 0;
		i && i !== e ? i.kids.push(e) : r.push(e);
	}
	for (let e of n.values()) e.kids.sort(i);
	return r.sort((e, t) => D2(e.a) - D2(t.a) || i(e, t));
}
var k2 = (e, t = 1, n = []) => {
	for (let r of e.kids) n.push({
		a: r.a,
		depth: t
	}), k2(r, t + 1, n);
	return n;
};
function A2(e) {
	let t = () => nh(e.a), n = () => e.depth > 1 && e.a.parent ? e.session.agents.state.agents[e.a.parent]?.description : void 0, r = () => (() => {
		var t = d2();
		return X(t, B(H, {
			get when() {
				return e.a.name;
			},
			get children() {
				var t = l2();
				return t.firstChild, X(t, () => e.a.name, null), t;
			}
		}), null), X(t, () => eh(e.a).map((e) => (() => {
			var t = f2();
			return X(t, e), t;
		})()), null), X(t, B(H, {
			get when() {
				return Xm(e.a.model);
			},
			children: (e) => (() => {
				var t = p2();
				return X(t, e), t;
			})()
		}), null), X(t, B(H, {
			get when() {
				return e.a.turn !== void 0;
			},
			get children() {
				var t = u2();
				return t.firstChild, X(t, () => e.a.turn, null), t;
			}
		}), null), X(t, B(H, {
			get when() {
				return e.a.edits;
			},
			children: (e) => (() => {
				var t = m2();
				return X(t, e, t.firstChild), X(t, () => e() === 1 ? "" : "s", null), t;
			})()
		}), null), X(t, B(H, {
			get when() {
				return n();
			},
			children: (e) => (() => {
				var t = h2();
				return t.firstChild, X(t, e, null), t;
			})()
		}), null), t;
	})(), i = () => (() => {
		var n = g2(), r = n.firstChild, i = r.nextSibling;
		return X(n, B(s2, { get st() {
			return t();
		} }), r), X(r, () => e.a.type), X(i, () => e.a.description), n;
	})();
	return (() => {
		var n = v2();
		return X(n, B(H, {
			get when() {
				return !e.a.statusOnly;
			},
			get fallback() {
				return (() => {
					var e = y2(), t = e.firstChild;
					return X(e, i, t), X(e, r, t), e;
				})();
			},
			get children() {
				return [(() => {
					var n = _2();
					return n.$$click = (t) => {
						lr() && Qa(!1), Ha(e.a.id, t.currentTarget);
					}, X(n, i, null), X(n, r, null), T(() => q(n, "aria-label", `${e.a.type}, ${e.a.description}, ${t().status}`)), n;
				})(), B(by, {
					get session() {
						return e.session;
					},
					get summary() {
						return e.a;
					},
					place: "list"
				})];
			}
		})), T((t) => {
			var r = !!e.a.statusOnly, i = e.a.id, a = e.a.status;
			return r !== t.e && n.classList.toggle("status-only", t.e = r), i !== t.t && q(n, "data-agent", t.t = i), a !== t.a && q(n, "data-status", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function j2(e) {
	let t = D(() => O2(e.list));
	return B(H, {
		get when() {
			return e.list.length;
		},
		get children() {
			var n = b2(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = r.nextSibling;
			return X(r, () => e.title, i), X(a, () => e.list.length), X(o, B(V, {
				get each() {
					return t();
				},
				children: (t) => (() => {
					var n = S2();
					return X(n, B(A2, {
						get session() {
							return e.session;
						},
						get a() {
							return t.a;
						},
						depth: 0
					}), null), X(n, B(H, {
						get when() {
							return t.kids.length;
						},
						get children() {
							var n = x2();
							return X(n, B(V, {
								get each() {
									return k2(t);
								},
								children: (t) => (() => {
									var n = S2();
									return X(n, B(A2, {
										get session() {
											return e.session;
										},
										get a() {
											return t.a;
										},
										get depth() {
											return t.depth;
										}
									})), n;
								})()
							})), n;
						}
					}), null), n;
				})()
			})), T(() => q(n, "data-testid", e.testid)), n;
		}
	});
}
function M2(e) {
	let t = e.session.agents, n, r = () => t.state.order.map((e) => t.state.agents[e]).filter((e) => !!e), i = () => r().filter((e) => $v.has(e.status)), a = () => r().filter((e) => !$v.has(e.status));
	E(M(Xa, (e) => {
		e && t.ensureList();
	}));
	let o = () => [...n.querySelectorAll(".ag-entry-open")], s = (e) => {
		if (e.key === "Escape") {
			e.preventDefault(), e.stopPropagation(), eo();
			return;
		}
		if (![
			"ArrowDown",
			"ArrowUp",
			"Home",
			"End"
		].includes(e.key)) return;
		let t = o();
		if (!t.length) return;
		e.preventDefault(), e.stopPropagation();
		let n = t.indexOf(document.activeElement);
		t[e.key === "Home" ? 0 : e.key === "End" ? t.length - 1 : e.key === "ArrowDown" ? Math.min(t.length - 1, n + 1) : Math.max(0, n - 1)].focus();
	};
	return B(H, {
		get when() {
			return t.on();
		},
		get children() {
			var o = T2(), c = o.firstChild, l = c.firstChild.nextSibling;
			o.$$keydown = s;
			var u = n;
			return typeof u == "function" ? Y(u, o) : n = o, X(c, B(H, {
				get when() {
					return t.running();
				},
				get children() {
					var e = C2();
					return X(e, () => t.running(), e.firstChild), e;
				}
			}), l), l.$$click = () => Qa(!1), X(o, B(H, {
				get when() {
					return r().length;
				},
				get fallback() {
					return (() => {
						var e = E2();
						return X(e, () => t.total() ? "Loading…" : "No agents in this session."), e;
					})();
				},
				get children() {
					return [
						B(j2, {
							get session() {
								return e.session;
							},
							title: "Running",
							testid: "agents-running-group",
							get list() {
								return i();
							}
						}),
						B(j2, {
							get session() {
								return e.session;
							},
							title: "Finished",
							testid: "agents-finished-group",
							get list() {
								return a();
							}
						}),
						B(H, {
							get when() {
								return t.state.truncated;
							},
							get children() {
								return w2();
							}
						})
					];
				}
			}), null), T((e) => {
				var t = !!Xa(), n = !Xa(), r = !Xa();
				return t !== e.e && o.classList.toggle("open", e.e = t), n !== e.t && q(o, "aria-hidden", e.t = n), r !== e.a && (o.inert = e.a = r), e;
			}, {
				e: void 0,
				t: void 0,
				a: void 0
			}), o;
		}
	});
}
function N2() {
	queueMicrotask(() => requestAnimationFrame(() => document.querySelector(".agents-panel .ag-entry-open")?.focus()));
}
K(["click", "keydown"]);
// src/web/conversation/keys.ts
var P2 = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, F2 = 1700, I2 = 2400, L2 = 84, R2 = 0, z2 = !1, B2 = 0, V2 = 0, H2 = null, U2 = 0, W2 = 0, G2 = 0, K2 = [], q2 = () => document.documentElement.scrollHeight - window.innerHeight;
function J2(e) {
	let t = e + U2, n = Math.round(t);
	U2 = t - n, n !== 0 && ($n(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function Y2(e) {
	W2 = 0;
	let t = Math.min(.05, Math.max(.001, (e - G2) / 1e3));
	if (G2 = e, R2) {
		B2 = Math.min(F2, B2 + I2 * t);
		let e = B2 * t;
		z2 || (e = Math.min(e, V2)), V2 = Math.max(0, V2 - e), J2(R2 * e), !z2 && V2 <= 0 && (R2 = 0, B2 = 0);
	}
	if (H2 !== null) {
		let e = H2 - window.scrollY;
		J2(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(H2 - window.scrollY) < 1 && (H2 = null);
	}
	(R2 || H2 !== null) && (W2 = requestAnimationFrame(Y2));
}
function X2() {
	W2 ||= (G2 = performance.now(), requestAnimationFrame(Y2));
}
function Z2() {
	R2 = 0, z2 = !1, B2 = 0, V2 = 0, H2 = null, U2 = 0, K2.length = 0, cancelAnimationFrame(W2), W2 = 0;
}
function Q2(e, t) {
	K2.includes(e) || K2.push(e), R2 === t && z2 || (B2 = 0, U2 = 0), R2 = t, z2 = !0, V2 = L2, H2 = null, X2();
}
function $2(e) {
	let t = K2.indexOf(e);
	if (t < 0) return;
	K2.splice(t, 1);
	let n = K2.at(-1);
	n ? R2 = n === "j" ? 1 : -1 : z2 = !1;
}
function e4(e) {
	R2 = 0, z2 = !1, H2 = Math.min(Math.max(0, (H2 ?? window.scrollY) + e), Math.max(0, q2())), X2();
}
function t4() {
	let e = Cn();
	e && (($i(e)?.getBoundingClientRect().top ?? 0) < Xi() + 6 - 4 ? Yn(e, { align: "start" }) : e > 1 && Yn(e - 1, { align: "start" }));
}
function n4() {
	let e = Cn();
	e && (e >= nr() ? Xn() : Yn(e + 1, { align: "start" }));
}
var r4 = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, i4 = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function a4() {
	if (Xa()) return eo();
	Qa(!0), N2();
}
function o4(e) {
	let t = (t) => {
		if (t.isComposing || mn() || l0() || Ov() || ro()) return;
		if (P2(t)) {
			t.preventDefault(), Pv() && zv();
			return;
		}
		if (hi()) {
			if (t.ctrlKey || t.metaKey || t.altKey || r4(t.target)) return;
			t.key === "w" && !t.repeat && (t.preventDefault(), Xr());
			return;
		}
		if (Ia()) {
			if (t.ctrlKey || t.metaKey || t.altKey || r4(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Xr()) : t.key === "A" && !t.repeat && e.agents.on() && (t.preventDefault(), a4());
			return;
		}
		if (Z()) {
			if (t.ctrlKey || t.metaKey || t.altKey || r4(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Xr()) : t.key === "F" && !t.repeat && (t.preventDefault(), vn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), Do();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || r4(t.target) || t.key === " " && i4(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || K0(), i) {
			case "h":
			case "ArrowLeft":
				r(), Z2(), t4();
				break;
			case "l":
			case "ArrowRight":
				r(), Z2(), n4();
				break;
			case "j":
				r(), Q2("j", 1);
				break;
			case "k":
				r(), Q2("k", -1);
				break;
			case "d":
				r(), e4(window.innerHeight / 2);
				break;
			case "u":
				r(), e4(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - Qi() - 24);
				e4(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), Z2(), Yn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), Z2(), Xn());
				break;
			case "t":
				n && (r(), an(!rn()));
				break;
			case "f":
				n && (r(), Z2(), Qn());
				break;
			case "e":
				n && (r(), pn());
				break;
			case "w":
				n && (r(), Xr());
				break;
			case "F":
				n && (r(), vn());
				break;
			case "H":
				n && (r(), ei());
				break;
			case "Enter":
				n && !t.shiftKey && !t.defaultPrevented && D0().length && !A0() && !M0(t.target) && (r(), N0());
				break;
			case "i":
				n && (r(), a0());
				break;
			case "c":
				n && yi(e.state) && (r(), Z2(), bi());
				break;
			case "m":
				n && Mv() && (r(), Gv("mode", zn().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && Mv() && (r(), Gv("model", zn().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), Do());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && X0(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && X0(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && X0(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && X0(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "A":
				n && e.agents.on() && (r(), a4());
				break;
			case "s":
				n && e.state.sessionStatus && (r(), jn(!An()));
				break;
			case "Escape": An() ? (r(), jn(!1)) : yn() ? (r(), Oo()) : Xa() && (r(), eo());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && $2(e.key);
	}, r = () => {
		H2 = null, K0();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", Z2), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", Z2), () => {
		Z2(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", Z2), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", Z2);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var s4 = /*#__PURE__*/ G("<span class=ctl-spin aria-hidden=true>"), c4 = /*#__PURE__*/ G("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), l4 = /*#__PURE__*/ G("<span data-testid=mode-chip><span class=ctl-chip-text>"), u4 = /*#__PURE__*/ G("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), d4 = /*#__PURE__*/ G("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), f4 = /*#__PURE__*/ G("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), p4 = /*#__PURE__*/ G("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function m4(e) {
	return W(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return B(Tc, { size: t });
			case "acceptEdits": return B(Dc, { size: t });
			case "auto": return B(Oc, { size: t });
			case "bypassPermissions": return B(kc, { size: t });
			default: return B(Ec, { size: t });
		}
	});
}
var h4 = () => mv.mode?.from ?? jv().mode.value, g4 = (e) => e.preventDefault(), _4 = (e, t) => {
	wv()?.kind === e ? Tv(null) : Gv(e, t);
};
function v4(e) {
	let t = () => nv[h4()], n = (t) => e.short ? nv[t].short : nv[t].name, r = () => mv.mode ? `${n(mv.mode.from)} → ${n(mv.mode.to)}` : n(h4()), i = () => jv().mode.switchable === "no";
	return B(H, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = l4(), n = e.firstChild;
				return X(e, B(m4, { get mode() {
					return h4();
				} }), n), X(n, r), T((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = h4(), a = iv.no;
					return r !== n.e && $e(e, n.e = r), i !== n.t && q(e, "data-mode", n.t = i), a !== n.a && q(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = c4(), n = e.firstChild;
			return e.$$click = (e) => _4("mode", e.currentTarget), e.$$mousedown = g4, e.$$pointerdown = g4, X(e, B(m4, { get mode() {
				return h4();
			} }), n), X(n, r), X(e, B(H, {
				get when() {
					return mv.mode;
				},
				get fallback() {
					return B(Ac, {});
				},
				get children() {
					return s4();
				}
			}), null), T((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!mv.mode, a = h4(), o = wv()?.kind === "mode", s = mv.mode ? "true" : void 0, c = `Permission mode: ${mv.mode ? `switching from ${nv[mv.mode.from].name} to ${nv[mv.mode.to].name}` : t().name}`;
				return r !== n.e && $e(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && q(e, "data-mode", n.a = a), o !== n.o && q(e, "aria-expanded", n.o = o), s !== n.i && q(e, "aria-busy", n.i = s), c !== n.n && q(e, "aria-label", n.n = c), n;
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
function y4() {
	let e = () => jv(), t = () => !!e().effort.pending && e().effort.pending !== ov(e().effort.value), n = () => mv.model !== void 0 || mv.effort !== void 0 || mv.thinking !== void 0;
	return (() => {
		var r = f4(), i = r.firstChild;
		return r.$$click = (e) => _4("model", e.currentTarget), r.$$mousedown = g4, r.$$pointerdown = g4, X(i, () => sv(e())), X(r, B(H, {
			get when() {
				return t();
			},
			get children() {
				var e = u4();
				return X(e, B(jc, {})), e;
			}
		}), null), X(r, B(H, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = d4();
				return X(e, B(Nc, {})), e;
			}
		}), null), X(r, B(H, {
			get when() {
				return n();
			},
			get fallback() {
				return B(Ac, {});
			},
			get children() {
				return s4();
			}
		}), null), T((i) => {
			var a = !!n(), o = wv()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${sv(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && q(r, "aria-expanded", i.t = o), s !== i.a && q(r, "aria-busy", i.a = s), c !== i.o && q(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function b4() {
	let e = () => nv[h4()];
	return (() => {
		var t = p4(), n = t.firstChild;
		return t.$$click = (e) => _4("mode", e.currentTarget), t.$$mousedown = g4, t.$$pointerdown = g4, X(n, B(m4, {
			get mode() {
				return h4();
			},
			size: 14
		})), T((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!mv.mode, a = h4(), o = jv().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && $e(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && q(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && q(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
K([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var x4 = /*#__PURE__*/ G("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), S4 = /*#__PURE__*/ G("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span class=stop-word>"), C4 = (e) => e ? "⌘." : "Ctrl+.";
function w4(e) {
	let t = (e) => e.preventDefault();
	return B(H, {
		get when() {
			return Pv();
		},
		get children() {
			return B(H, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = S4(), r = n.firstChild;
						return n.$$click = () => void zv(), n.$$mousedown = t, X(n, B(Cc, { size: 14 }), r), X(r, () => Sv() ? "Stopping…" : "Stop"), T((t) => {
							var r = Sv(), i = Sv() ? "true" : void 0, a = `Stop Claude's turn (${C4(e.isMac)}). A subagent Claude is waiting for stops with it; background agents keep running.`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && q(n, "aria-busy", t.t = i), a !== t.a && q(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = x4(), n = e.firstChild;
					return e.$$click = () => void zv(), e.$$mousedown = t, e.$$pointerdown = t, X(n, B(Cc, { size: 14 })), T((t) => {
						var n = Sv(), r = Sv() ? "true" : void 0, i = Sv() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && q(e, "aria-busy", t.t = r), i !== t.a && q(e, "aria-label", t.a = i), t;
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
K([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var T4 = /*#__PURE__*/ G("<div class=ctl-backdrop data-testid=ctl-backdrop>"), E4 = /*#__PURE__*/ G("<div role=menu tabindex=-1>"), D4 = !1, O4 = () => zn().querySelector(".composer textarea");
function k4(e, t) {
	D4 ? (D4 = !1, a0()) : j4(e, t)?.focus();
}
var A4 = (e) => [...e.querySelectorAll("[data-item]")];
function j4(e, t) {
	return t?.isConnected ? t : zn().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function M4(e) {
	let t, n = wv()?.anchor, r = (t) => {
		Kv(), (t || D4) && k4(e.kind, n);
	}, i = () => {
		if (lr() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = i.width ? i : r, o = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - a.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(a.left - r.left, window.innerWidth - 8 - o - r.left)))}px`;
	};
	if (lr()) {
		let e = O4();
		D4 = !!e && document.activeElement === e, D4 && e.blur();
	} else D4 = !1;
	N(() => {
		i();
		let e = A4(t);
		(e.find((e) => e.getAttribute("aria-checked") === "true") ?? e[0] ?? t).focus();
		let a = (e) => {
			let i = e.target;
			t.contains(i) || n?.contains(i) || i.classList?.contains("ctl-backdrop") || r(!1);
		};
		document.addEventListener("pointerdown", a, !0), window.addEventListener("resize", i), P(() => {
			document.removeEventListener("pointerdown", a, !0), window.removeEventListener("resize", i);
		});
	});
	let a = (e) => {
		e.stopPropagation();
		let n = A4(t), i = n.indexOf(document.activeElement), a = (t) => {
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
	return [B(H, {
		get when() {
			return lr();
		},
		get children() {
			var e = T4();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = E4();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? Y(r, n) : t = n, X(n, () => e.children), T((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && $e(n, t.e = r), i !== t.t && q(n, "aria-label", t.t = i), a !== t.a && q(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
K(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var N4 = /*#__PURE__*/ G("<span class=ctl-opt-check>"), P4 = /*#__PURE__*/ G("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), F4 = /*#__PURE__*/ G("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), I4 = /*#__PURE__*/ G("<div class=ctl-group-title>Permission mode"), L4 = /*#__PURE__*/ G("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), R4 = /*#__PURE__*/ G("<span class=ctl-confirm-session>"), z4 = /*#__PURE__*/ G("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function B4(e) {
	let t = () => jv(), n = () => av(t(), e.mode, !!mv.mode), r = () => nv[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = P4(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, q(t, "aria-describedby", a), X(o, B(m4, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), q(s, "id", a), X(c, () => r().name), X(l, () => r().desc), X(s, B(H, {
			get when() {
				return n().reason ?? (e.unseen ? iv.unseen : void 0);
			},
			children: (e) => (() => {
				var t = F4();
				return X(t, e), t;
			})()
		}), null), X(t, B(H, {
			get when() {
				return i();
			},
			get children() {
				var e = N4();
				return X(e, B(Mc, {})), e;
			}
		}), null), T((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && $e(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && q(t, "data-testid", a.o = l), u !== a.i && q(t, "aria-checked", a.i = u), d !== a.n && q(t, "aria-disabled", a.n = d), a;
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
function V4() {
	let e = () => jv(), t = () => rv.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => rv.filter((e) => !t().includes(e)), r = wv()?.anchor, i = (t) => {
		t === e().mode.value ? (Kv(), k4("mode", r)) : ev(t) ? (Kv(), Dv(t)) : (Kv(), k4("mode", r), Vv(t));
	};
	return [
		I4(),
		B(V, {
			get each() {
				return t();
			},
			children: (e) => B(B4, {
				mode: e,
				pick: i
			})
		}),
		B(H, {
			get when() {
				return n().length;
			},
			get children() {
				return [L4(), B(V, {
					get each() {
						return n();
					},
					children: (e) => B(B4, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var H4 = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function U4(e) {
	let t = Ev(), n = nv[t], r, i, a = (e) => {
		Dv(null), k4("mode"), e && Vv(t, !0);
	};
	N(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return P(() => {
		Ev() === t && Dv(null);
	}), B(vt, {
		get mount() {
			return zn();
		},
		get children() {
			var s = z4(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), X(l, B(m4, {
				mode: t,
				size: 16
			}), u), X(l, () => n.name.toLowerCase(), d), X(f, B(H, {
				get when() {
					return e.title;
				},
				get children() {
					var t = R4();
					return X(t, () => e.title), t;
				}
			}), null), X(f, () => H4[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? Y(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? Y(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), X(m, () => n.short, null), T(() => $e(l, n.cls)), s;
		}
	});
}
K([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var W4 = /*#__PURE__*/ G("<span class=ctl-opt-desc>"), G4 = /*#__PURE__*/ G("<span class=ctl-opt-reason>"), K4 = /*#__PURE__*/ G("<span class=ctl-spin aria-hidden=true>"), q4 = /*#__PURE__*/ G("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), J4 = /*#__PURE__*/ G("<span class=ctl-opt-check>"), Y4 = /*#__PURE__*/ G("<div class=ctl-group-title id=ctl-g-model>Model"), X4 = /*#__PURE__*/ G("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), Z4 = /*#__PURE__*/ G("<span class=ctl-group-note> · now "), Q4 = /*#__PURE__*/ G("<div class=ctl-group-title id=ctl-g-effort>Effort"), $4 = /*#__PURE__*/ G("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), e3 = /*#__PURE__*/ G("<div class=ctl-foot data-testid=model-default-note>"), t3 = /*#__PURE__*/ G("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), n3 = /*#__PURE__*/ G("<div class=ctl-group-title>Thinking"), r3 = /*#__PURE__*/ G("<span class=ctl-opt-reason data-testid=thinking-locked>"), i3 = /*#__PURE__*/ G("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), a3 = /*#__PURE__*/ G("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function o3(e) {
	return (() => {
		var t = q4(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, X(r, () => e.label), X(n, B(H, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = W4();
				return X(t, () => e.sub), t;
			}
		}), null), X(n, B(H, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = G4();
				return X(t, () => e.reason), t;
			}
		}), null), X(t, B(H, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return B(H, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = J4();
						return X(e, B(Mc, {})), e;
					}
				});
			},
			get children() {
				return K4();
			}
		}), null), T((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && q(t, "data-testid", n.a = a), o !== n.o && q(t, "aria-checked", n.o = o), s !== n.i && q(t, "aria-disabled", n.i = s), c !== n.n && q(t, "aria-busy", n.n = c), n;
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
function s3() {
	let e = () => jv(), t = () => e().effort.pending && e().effort.pending !== ov(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		Y4(),
		(() => {
			var t = X4();
			return X(t, B(V, {
				get each() {
					return e().model.options;
				},
				children: (t) => B(o3, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return W(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || mv.model !== void 0;
					},
					get reason() {
						return W(() => !!e().model.locked)() ? iv.locked : void 0;
					},
					get busy() {
						return mv.model === t;
					},
					onPick: () => {
						t !== e().model.value && Hv(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = Q4();
			return r.firstChild, X(r, B(H, {
				get when() {
					return n();
				},
				get children() {
					var t = Z4();
					return t.firstChild, X(t, () => String(e().effort.value), null), t;
				}
			}), null), X(r, B(H, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = t3(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, X(n, () => ov(e().effort.value) || "—", r), X(n, t, i), X(n, B(jc, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = $4();
			return X(n, B(V, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => B(o3, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return mv.effort !== void 0;
					},
					get busy() {
						return mv.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && Uv(n);
					}
				})
			})), n;
		})(),
		B(H, {
			get when() {
				return e().thinking;
			},
			children: (e) => [n3(), (() => {
				var t = i3(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && mv.thinking === void 0 && Wv(!e().value);
				}, X(r, () => e().value ? "on" : "off", null), X(n, B(H, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = r3();
						return X(e, () => iv.locked), e;
					}
				}), null), X(t, B(H, {
					get when() {
						return mv.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = a3();
							return T(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return K4();
					}
				}), null), T((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || mv.thinking !== void 0 ? "true" : void 0, o = mv.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && q(t, "aria-checked", n.t = i), a !== n.a && q(t, "aria-disabled", n.a = a), o !== n.o && q(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = e3();
			return X(e, cv), e;
		})()
	];
}
K(["click"]);
function c3(e, t, n = 50) {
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
function l3(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function u3(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function d3(e, t = Date.now) {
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
function f3(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function p3(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function m3(e, t, n = !1) {
	let { name: r, dir: i } = p3(e, n), a = t.replace(/^"/, ""), o = f3(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = f3(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function h3(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function g3(e, t, n, r, i = !0) {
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
var _3 = (e, t, n) => g3(e, 0, t, `/${n}`);
function v3(e, t, n, r, i) {
	return i ? g3(e, t, n, h3(r, !0, !0), !1) : g3(e, t, n, h3(r));
}
// src/web/conversation/complete/command-source.ts
function y3(e) {
	return {
		kind: "command",
		passive: !1,
		label: "Commands",
		query: (t, n) => {
			e.ensure(n);
		},
		rows: (t) => c3(e.list(), t.query).map((e) => ({
			kind: "command",
			c: e
		})),
		open: (t) => c3(e.list(), t.query, 1).length > 0,
		insert: (e, t, n) => _3(e, t.to, n.c.name),
		announce: (e) => `${e} command${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var b3 = 3e4;
function x3(e) {
	let t = e.now ?? Date.now, [n, r] = C(null), [i, a] = C(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < b3;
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
var S3 = /\s/, C3 = /[\p{L}\p{N}_$]/u, w3 = /[./-]/;
function T3(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !S3.test(e[r]);) r++;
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
		if (r > 0 && !S3.test(e[r - 1])) continue;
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
	for (; r > 0 && !S3.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !S3.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
function E3(e, t) {
	let n = T3(e, t);
	if (n || t < 0 || t > e.length) return n;
	let r = t;
	for (; r > 0 && !S3.test(e[r - 1]);) r--;
	if (r < t && e[r] === "@") return null;
	if (r < t && e[r] === "/") {
		let n = t;
		for (; n < e.length && !S3.test(e[n]);) n++;
		if (/\S/.test(e.slice(0, r)) && !e.slice(r + 1, n).includes("/")) return {
			kind: "skill",
			query: e.slice(r + 1, t),
			from: r,
			to: n
		};
	}
	return k3(e, t);
}
function D3(e, t) {
	if (t <= 0) return "";
	let n = e.charCodeAt(t - 1);
	return n >= 56320 && n <= 57343 && t >= 2 ? String.fromCodePoint(e.codePointAt(t - 2)) : e[t - 1];
}
var O3 = (e, t) => t < e.length ? String.fromCodePoint(e.codePointAt(t)) : "";
function k3(e, t) {
	let n = t;
	for (; n < e.length && w3.test(e[n]);) n++;
	if (C3.test(O3(e, n))) return null;
	let r = t, i = t;
	for (let t = D3(e, r); t && (C3.test(t) || w3.test(t)); t = D3(e, r)) r -= t.length, C3.test(t) && (i = r);
	let a = e.slice(i, t);
	return [...a].length < 3 ? null : {
		kind: "word",
		query: a,
		from: i,
		to: t
	};
}
var A3 = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from;
// src/web/conversation/complete/file-source.ts
function j3(e) {
	let t = x3({ transport: e }), n = null, r = (e) => {
		let n = t.result();
		if (!n) return [];
		if (e === n.q || !e.startsWith(n.q)) return n.items;
		let r = n.items.filter((t) => f3(t.path, e));
		return r.length ? r : n.items;
	};
	return {
		kind: "file",
		passive: !1,
		label: "Files",
		empty: "No files match",
		query(e, r) {
			let i = r ? null : n;
			n = e, A3(i, e) || t.clear(), i && i.query === e.query && i.from === e.from || t.query(e.query);
		},
		rows: (e) => r(e.query).map((e) => ({
			kind: "file",
			item: e
		})),
		open: () => !!t.result() && !t.unavailable(),
		insert(e, t, n) {
			let { item: r } = n;
			return v3(e, t.from, t.to, r.path, r.dir);
		},
		announce: (e) => e ? `${e} file${e === 1 ? "" : "s"}` : "No files match",
		foot: () => t.result()?.truncated ? "Not every file is indexed in this workspace" : void 0,
		cancel: () => t.cancel(),
		reset() {
			n = null, t.reset();
		}
	};
}
// src/web/conversation/complete/list-keys.ts
function M3(e, t, n, r) {
	return e === "Escape" ? "close" : n && !r ? e === "Tab" && !t ? "next" : null : e === "ArrowDown" ? "next" : e === "ArrowUp" ? "prev" : e === "Enter" ? t ? null : "choose" : e === "Tab" ? n ? t ? "prev" : "next" : t ? null : "choose" : null;
}
// src/web/conversation/complete/source.ts
var N3 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
// src/web/conversation/complete/skill-source.ts
function P3(e) {
	let t = (t) => {
		let n = t.toLowerCase();
		return c3(e.list().filter((e) => e.source !== "builtin" && e.name.toLowerCase().includes(n)), t);
	};
	return {
		kind: "skill",
		passive: !0,
		label: "Skills",
		query: (t, n) => {
			e.ensure(n);
		},
		rows: (e) => t(e.query).map((e) => ({
			kind: "command",
			c: e
		})),
		open: (e) => t(e.query).length > 0,
		insert: (e, t, n) => g3(e, t.from, t.to, `/${n.c.name}`),
		announce: (e) => `${e} skill${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var F3 = /[_$./-]/, I3 = /\p{Lu}/u;
function L3(e) {
	let t = new Intl.Collator();
	return e.map((e) => {
		let t = [];
		for (let n = 1; n < e.length; n++) !F3.test(e[n]) && (F3.test(e[n - 1]) || I3.test(e[n])) && t.push(n);
		return {
			word: e,
			lower: e.toLowerCase(),
			parts: t
		};
	}).sort((e, n) => e.word.length - n.word.length || t.compare(e.word, n.word));
}
var R3 = (e, t) => Array.from({ length: t }, (t, n) => e + n);
function z3(e, t) {
	if (e[0] !== t[0]) return null;
	let n = [0];
	for (let r = 1, i = 1; r < t.length; r++, i++) {
		if (i = e.indexOf(t[r], i), i < 0) return null;
		n.push(i);
	}
	return n;
}
function B3(e, t, n = 10) {
	let r = t.toLowerCase();
	if (!r) return [];
	let i = [
		[],
		[],
		[],
		[]
	], [a, o, s, c] = i;
	for (let i of e) {
		if (i.word === t || i.lower.length < r.length) continue;
		if (i.lower.startsWith(r)) {
			if (a.push({
				word: i.word,
				marks: R3(0, r.length)
			}), a.length === n) break;
			continue;
		}
		if (o.length === n) continue;
		let e = i.parts.find((e) => i.lower.startsWith(r, e));
		if (e !== void 0) {
			o.push({
				word: i.word,
				marks: R3(e, r.length)
			});
			continue;
		}
		if (s.length === n) continue;
		let l = i.lower.indexOf(r);
		if (l >= 0) {
			s.push({
				word: i.word,
				marks: R3(l, r.length)
			});
			continue;
		}
		if (c.length === n) continue;
		let u = z3(i.lower, r);
		u && c.push({
			word: i.word,
			marks: u
		});
	}
	return i.flat().slice(0, n);
}
function V3(e, t = Date.now) {
	let [n, r] = C([]), i = "", a = -1e400, o = -1e400, s = !1, c = !1, l = !1, u = 0, d = 0, f = 0;
	async function p() {
		let n = e();
		if (!n || l || s || t() - o < 3e4) return;
		let p = f, m = u;
		l = !0;
		try {
			let e = await n.fetch("words", { headers: i ? {
				"x-mdp": "1",
				"if-none-match": i
			} : { "x-mdp": "1" } });
			if (p !== f) return;
			if (e.status === 404) {
				s = !0, r([]);
				return;
			}
			if (e.status !== 304) {
				if (!e.ok) {
					o = t();
					return;
				}
				let n = await e.json();
				if (p !== f) return;
				i = e.headers.get("etag") ?? (n.rev ? `"${n.rev}"` : ""), r(L3(Array.isArray(n.words) ? n.words : []));
			}
			c = !0, d = m, a = t();
		} catch {
			p === f && (o = t());
		} finally {
			p === f && (l = !1);
		}
	}
	let m, h = (e) => {
		let t = n();
		return (m?.list !== t || m.typed !== e.query) && (m = {
			list: t,
			typed: e.query,
			rows: B3(t, e.query).map((e) => ({
				kind: "word",
				...e
			}))
		}), m.rows;
	};
	return {
		kind: "word",
		passive: !0,
		label: "Words",
		focus: () => {
			p();
		},
		changed: () => {
			u++;
		},
		query() {
			(!c || u !== d && t() - a > 3e4) && p();
		},
		rows: h,
		open: (e) => h(e).length > 0,
		insert: (e, t, n) => g3(e, t.from, t.to, n.word, !1),
		announce: (e) => `${e} word${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset() {
			f++, i = "", a = -1e400, o = -1e400, s = !1, c = !1, l = !1, u = 0, d = 0, r([]);
		}
	};
}
// src/web/conversation/complete/state.ts
var H3, U3 = d3(() => H3), W3 = V3(() => H3), G3 = {
	command: y3(U3),
	file: j3(() => H3),
	skill: P3(U3),
	word: W3
}, K3 = (e) => e ? G3[e.kind] : void 0, q3 = () => {
	for (let e of Object.values(G3)) e.cancel();
}, J3 = 8, [Y3, X3] = C(null), [Z3, Q3] = C(null), [$3, e6] = C(0), t6 = !1;
function n6(e) {
	t6 = !0, e6(e);
}
var r6 = () => !1;
function i6(e, t = () => !1) {
	H3 = e, r6 = t;
}
function a6() {
	if (s6()) for (let e of Object.values(G3)) e.focus?.();
}
var o6 = () => W3.changed(), s6 = () => Mv(), { rows: c6, open: l6 } = x(() => {
	let e = D(() => {
		let e = Y3(), t = e && s6() ? K3(e)?.rows(e) ?? [] : [];
		return e?.kind === "word" && r6() ? t.slice(0, J3) : t;
	}), t = D(() => {
		let e = Y3();
		return !e || !s6() || A3(e, Z3()) ? !1 : !!K3(e)?.open(e);
	});
	return w((t) => {
		let n = e(), r = Y3();
		return j(() => {
			let e = $3(), i = e >= 0 ? t.rows[e] : void 0;
			if (!t6 || !i || !r || !t.w || !A3(r, t.w) || r.query !== t.w.query) return;
			let a = n.findIndex((e) => N3(e) === N3(i));
			a < 0 && (t6 = !1), a !== e && e6(a >= 0 ? a : f6() ? -1 : 0);
		}), {
			w: r,
			rows: n
		};
	}, {
		w: null,
		rows: []
	}), {
		rows: e,
		open: t
	};
}), u6 = l6, d6 = () => Y3()?.kind ?? null;
function f6() {
	return !!K3(Y3())?.passive;
}
var p6 = () => K3(Y3())?.label, m6 = () => K3(Y3())?.empty, h6 = () => {
	let e = Y3();
	return e ? K3(e)?.foot?.(e) : void 0;
}, g6 = () => Y3()?.kind === "file" ? Y3().query : "", _6 = () => $3() >= 0 && $3() < c6().length, v6 = () => l6() && (!f6() || _6()) ? $3() : void 0, y6 = () => f6() && !_6();
function b6(e, t) {
	let n = t === null || !s6() ? null : E3(e, t), r = K3(n), i = r ? n : null, a = Y3();
	!i || !r ? (A(() => {
		X3(null), Q3(null);
	}), q3()) : (A(() => {
		A3(i, Z3()) || Q3(null), (!a || a.kind !== i.kind || a.query !== i.query || r.passive && a.from !== i.from) && (t6 = !1, e6(r.passive ? -1 : 0)), X3(i);
	}), A3(i, Z3()) || r.query(i, !a || a.kind !== i.kind));
}
function x6(e) {
	if (!s6()) return null;
	let t = u3(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (U3.ensure(), U3.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	U3.ensure();
	let n = U3.find(t);
	return n ? {
		name: t,
		entry: n
	} : U3.loaded() ? { name: t } : null;
}
function S6(e) {
	let t = c6().length;
	t && (t6 = !0, e6((n) => n < 0 ? e > 0 ? 0 : t - 1 : (n + e + t) % t));
}
function C6() {
	Q3(Y3()), q3();
}
function w6(e, t) {
	if (!l6()) return null;
	let n = M3(e, t, f6(), _6());
	return n === "next" || n === "prev" ? S6(n === "next" ? 1 : -1) : n === "close" && C6(), n;
}
function T6(e, t = $3()) {
	let n = Y3(), r = c6()[t];
	if (n && r) return K3(n)?.insert(e, n, r);
}
function E6() {
	return l6() ? K3(Y3())?.announce(c6().length) ?? "" : "";
}
function D6() {
	A(() => {
		X3(null), Q3(null), e6(0);
	}), t6 = !1;
	for (let e of Object.values(G3)) e.reset();
	U3.reset(), H3 = void 0;
}
Jv(D6);
// src/web/conversation/complete/CompleteList.tsx
var O6 = /*#__PURE__*/ G("<b class=cl-mark>"), k6 = /*#__PURE__*/ G("<span class=cl-name data-testid=cl-name>"), A6 = /*#__PURE__*/ G("<span class=cl-dir data-testid=cl-dir><bdi>"), j6 = /*#__PURE__*/ G("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), M6 = /*#__PURE__*/ G("<span class=cl-name data-testid=cl-name>/"), N6 = /*#__PURE__*/ G("<span class=cl-desc data-testid=cl-desc>"), P6 = /*#__PURE__*/ G("<span class=cl-tag data-testid=cl-source>"), F6 = /*#__PURE__*/ G("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), I6 = /*#__PURE__*/ G("<div role=option class=cl-row data-testid=complete-row>"), L6 = /*#__PURE__*/ G("<div class=cl-empty data-testid=complete-empty>"), R6 = /*#__PURE__*/ G("<div class=cl-foot data-testid=complete-truncated>"), z6 = /*#__PURE__*/ G("<div class=sr-only aria-live=polite data-testid=complete-live>"), B6 = "cl-list", V6 = (e) => `cl-opt-${e}`, H6 = {
	desktop: 32,
	phone: 44
}, U6 = {
	desktop: 8,
	phone: 4.5
}, W6 = 640;
function G6(e) {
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
	return B(V, {
		get each() {
			return t();
		},
		children: (e) => e.m ? (() => {
			var t = O6();
			return X(t, () => e.t), t;
		})() : W(() => e.t)
	});
}
function K6(e) {
	let t = () => m3(e.item.path, g6(), e.item.dir);
	return [
		(() => {
			var e = k6();
			return X(e, B(G6, {
				get text() {
					return t().name;
				},
				get at() {
					return t().nameMarks;
				}
			})), e;
		})(),
		B(H, {
			get when() {
				return t().dir;
			},
			get children() {
				var e = A6();
				return X(e.firstChild, B(G6, {
					get text() {
						return t().dir;
					},
					get at() {
						return t().dirMarks;
					}
				})), e;
			}
		}),
		B(H, {
			get when() {
				return e.item.edited;
			},
			get children() {
				return j6();
			}
		})
	];
}
var q6 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
function J6(e) {
	if (e.kind === "word") return e.word;
	if (e.kind === "command") return `/${e.c.name}, ${e.c.description}${l3(e.c) ? `, ${l3(e.c)}` : ""}`;
	let { path: t, dir: n, edited: r } = e.item;
	return `${t}${n ? "/" : ""}${n ? ", folder" : ""}${r ? ", edited" : ""}`;
}
function Y6(e) {
	let t = e.row;
	return t.kind === "word" ? (() => {
		var e = k6();
		return X(e, B(G6, {
			get text() {
				return t.word;
			},
			get at() {
				return t.marks;
			}
		})), e;
	})() : t.kind === "file" ? B(K6, { get item() {
		return t.item;
	} }) : [
		(() => {
			var e = M6();
			return e.firstChild, X(e, () => t.c.name, null), e;
		})(),
		(() => {
			var e = N6();
			return X(e, () => t.c.description), e;
		})(),
		B(H, {
			get when() {
				return l3(t.c);
			},
			get children() {
				var e = P6();
				return X(e, () => l3(t.c)), e;
			}
		})
	];
}
function X6(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, W6))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - Yi() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(H6[s], Math.min(H6[s] * U6[s] + 8, o))}px`;
	};
	N(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), P(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), E(() => {
		let e = $3();
		u6() && (e < 0 ? (c6(), t.scrollTop = 0) : queueMicrotask(() => t?.querySelector(`#${V6(e)}`)?.scrollIntoView({ block: "nearest" })));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = F6();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? Y(r, n) : t = n, X(n, B(V, {
			get each() {
				return c6();
			},
			children: (t, n) => (() => {
				var r = I6();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => {
					f6() || n6(n());
				}), r.$$mousedown = i, r.$$pointerdown = i, X(r, B(Y6, { row: t })), T((e) => {
					var i = V6(n()), a = $3() === n(), o = !!(t.kind === "file" && t.item.dir), s = $3() === n() ? "true" : "false", c = q6(t), l = J6(t);
					return i !== e.e && q(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && q(r, "aria-selected", e.o = s), c !== e.i && q(r, "data-value", e.i = c), l !== e.n && q(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), X(n, B(H, {
			get when() {
				return W(() => !c6().length)() && m6();
			},
			children: (e) => (() => {
				var t = L6();
				return X(t, e), t;
			})()
		}), null), X(n, B(H, {
			get when() {
				return h6();
			},
			children: (e) => (() => {
				var t = R6();
				return X(t, e), t;
			})()
		}), null), T((e) => {
			var t = d6() === "file", r = d6() === "word", i = !!f6(), a = p6();
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && n.classList.toggle("cl-words", e.t = r), i !== e.a && n.classList.toggle("cl-passive", e.a = i), a !== e.o && q(n, "aria-label", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function Z6() {
	return (() => {
		var e = z6();
		return X(e, E6), e;
	})();
}
K([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/WordChips.tsx
var Q6 = /*#__PURE__*/ G("<div class=word-chips role=listbox aria-orientation=horizontal data-testid=word-chips>"), $6 = /*#__PURE__*/ G("<div role=option class=wc-chip data-testid=word-chip><span class=wc-text>"), eb = 6;
function tb(e) {
	let t, n = D(() => c6().map(N3).join("\n"));
	E(() => {
		n(), t.scrollLeft = 0;
	}), E(() => {
		let e = $3();
		n(), e < 0 || queueMicrotask(() => {
			let n = t.querySelector(`#${V6(e)}`);
			n && (n.offsetLeft - eb < t.scrollLeft ? t.scrollLeft = n.offsetLeft - eb : n.offsetLeft + n.offsetWidth + eb > t.scrollLeft + t.clientWidth && (t.scrollLeft = n.offsetLeft + n.offsetWidth + eb - t.clientWidth));
		});
	});
	let r = (e) => e.preventDefault();
	return (() => {
		var n = Q6();
		n.$$mousedown = r, n.$$pointerdown = r;
		var i = t;
		return typeof i == "function" ? Y(i, n) : t = n, q(n, "id", B6), X(n, B(V, {
			get each() {
				return c6();
			},
			children: (t, n) => (() => {
				var r = $6(), i = r.firstChild;
				return r.$$click = () => e.onChoose(t.word), X(i, B(G6, {
					get text() {
						return t.word;
					},
					get at() {
						return t.marks;
					}
				})), T((e) => {
					var i = V6(n()), a = $3() === n(), o = $3() === n() ? "true" : "false", s = t.word, c = t.word;
					return i !== e.e && q(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && q(r, "aria-selected", e.a = o), s !== e.o && q(r, "aria-label", e.o = s), c !== e.i && q(r, "data-value", e.i = c), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0
				}), r;
			})()
		})), T(() => q(n, "aria-label", p6())), n;
	})();
}
K([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/compose-tap.ts
function nb({ before: e, edit: t, from: n, typed: r }, i, a) {
	let { text: o, caret: s } = t;
	return i === o ? !1 : i === e || [r, a].some((e) => !!e && (i === o.slice(0, s) + e + o.slice(s) || i === o.slice(0, n) + e + o.slice(n + e.length)));
}
function rb() {
	let e = !1, t = null;
	return {
		composing: () => e,
		start() {
			e = !0, t = null;
		},
		arm(e) {
			t = {
				...e,
				known: e.edit.text
			};
		},
		input(e, n) {
			t && (/Composition/.test(n) ? t.known = e : t = null);
		},
		changed(e) {
			t && e !== t.known && (t = null);
		},
		end(n, r) {
			e = !1;
			let i = t;
			return t = null, i && nb(i, n, r) ? i.edit : void 0;
		},
		drop() {
			t = null;
		},
		blur() {
			e = !1, t = null;
		}
	};
}
// src/web/conversation/attachments/AttachmentTray.tsx
var ib = /*#__PURE__*/ G("<span class=atc-pct>%"), ab = /*#__PURE__*/ G("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), ob = /*#__PURE__*/ G("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), sb = /*#__PURE__*/ G("<img class=atc-img alt>"), cb = /*#__PURE__*/ G("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), lb = /*#__PURE__*/ G("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), ub = /*#__PURE__*/ G("<span class=atc-bar><span>"), db = /*#__PURE__*/ G("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), fb = /*#__PURE__*/ G("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), pb = /*#__PURE__*/ G("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), mb = (e) => e.preventDefault();
function hb(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = ab(), r = n.firstChild.firstChild.nextSibling;
		return X(n, B(H, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = ib();
				return X(t, () => V_(e.c), t.firstChild), t;
			}
		}), null), T((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - V_(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && q(r, "stroke-dasharray", i.t = o), s !== i.a && q(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function gb(e) {
	let t = Et(), [n, r] = C(0), i, a = D(() => Math.max(0, Math.min(n(), Hg().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = Hg()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		N_(n.key), r && queueMicrotask(() => {
			Hg().length ? s(t < Hg().length ? t : Hg().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : Hg().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => Hg().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		hm({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = ob();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? Y(t, e) : i = e, X(e, B(V, {
			get each() {
				return Hg();
			},
			children: (e, t) => {
				let n = () => jp(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = lb(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = mb, X(s, B(H, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = db(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return X(t, B(Lc, { get kind() {
									return e.kind;
								} }), r), X(a, () => n().head), X(s, () => n().tail), X(c, () => Ap(e), l), X(c, () => kp(e.size), null), X(t, B(H, {
									get when() {
										return o();
									},
									get children() {
										var t = ub(), n = t.firstChild;
										return T((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? V_(e) : 30}%`;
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
								var t = sb();
								return q(t, "draggable", !1), T(() => q(t, "src", e.thumb)), t;
							})(), B(H, {
								get when() {
									return o();
								},
								get children() {
									return B(hb, { c: e });
								}
							})];
						}
					})), X(a, B(H, {
						get when() {
							return W(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = cb();
							return t.$$click = () => j_(e.key), t.$$mousedown = mb, X(t, B(Fc, { get size() {
								return e.thumb ? 18 : 14;
							} })), T((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && q(t, "tabindex", n.e = r), a !== n.t && q(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = mb, X(l, B(Ic, {})), T((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${Mp(e)}, ${B_(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
						return t.e = et(a, n, t.e), r !== t.t && q(a, "data-state", t.t = r), o !== t.a && q(a, "data-name", t.a = o), c !== t.o && q(s, "tabindex", t.o = c), u !== t.i && q(s, "aria-label", t.i = u), d !== t.n && q(s, "title", t.n = d), f !== t.s && q(l, "tabindex", t.s = f), p !== t.h && q(l, "aria-label", t.h = p), t;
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
function _b() {
	let e = () => Hg().filter((e) => e.state === "failed");
	return [B(V, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = fb();
			return X(t, () => e.name, t.firstChild), X(t, () => e.reason, null), t;
		})()
	}), B(V, {
		get each() {
			return Ug();
		},
		children: (e) => (() => {
			var t = pb();
			return X(t, e), t;
		})()
	})];
}
K([
	"keydown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachButton.tsx
var vb = /*#__PURE__*/ G("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), yb = (e) => e.preventDefault(), bb = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function xb(e) {
	let t;
	return (() => {
		var n = vb(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = yb, X(r, B(Pc, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && D_(t);
		});
		var a = t;
		return typeof a == "function" ? Y(a, i) : t = i, T(() => q(i, "accept", e.phone ? bb : void 0)), n;
	})();
}
K(["mousedown", "click"]);
// src/web/conversation/attachments/intake.ts
var Sb = (e) => !!e && [...e.types].includes("Files");
function Cb(e) {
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
function wb(e) {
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
// src/web/conversation/composer-shown.ts
var Tb = () => B1() || Mv() || Pv(), Eb = 3e4;
function Db(e = {}) {
	let t = e.doc ?? (typeof document < "u" ? document : void 0), n = e.setInterval ?? ((e, t) => setInterval(e, t)), r = e.clearInterval ?? ((e) => clearInterval(e)), i = e.now ?? (() => Date.now()), [a, o] = C(i()), s, c = 0, l = () => o(i()), u = () => {
		s === void 0 && !t?.hidden && (s = n(l, Eb));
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
var Ob;
function kb() {
	return Ob ??= Db(), I() && P(Ob.use()), Ob.now;
}
// src/web/conversation/status/Meter.tsx
var Ab = /*#__PURE__*/ G("<span class=meter-own>"), jb = /*#__PURE__*/ G("<span><span class=meter-fill>");
function Mb(e) {
	let t = () => Math.min(100, Math.max(0, e.value || 0)), n = () => e.own && e.own > 0 ? Math.min(t(), e.own) : 0;
	return (() => {
		var r = jb(), i = r.firstChild;
		return rt(r, Ne({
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
		} : { "aria-hidden": "true" }), !1, !0), X(i, B(H, {
			get when() {
				return n() > 0;
			},
			get children() {
				var r = Ab();
				return T((i) => {
					var a = e.testid ? `${e.testid}-own` : void 0, o = `${n() / t() * 100}%`;
					return a !== i.e && q(r, "data-testid", i.e = a), o !== i.t && nt(r, "width", i.t = o), i;
				}, {
					e: void 0,
					t: void 0
				}), r;
			}
		})), T((n) => {
			var r = e.testid ? `${e.testid}-fill` : void 0, a = `${t()}%`, o = String(Math.max(t(), .01)), s = t() > 0 ? void 0 : "hidden";
			return r !== n.e && q(i, "data-testid", n.e = r), a !== n.t && nt(i, "width", n.t = a), o !== n.a && nt(i, "--v", n.a = o), s !== n.o && nt(i, "visibility", n.o = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
// src/web/conversation/status/StatusDetails.tsx
var Nb = /*#__PURE__*/ G("<dt>"), Pb = /*#__PURE__*/ G("<dd>"), Fb = /*#__PURE__*/ G("<span class=st-quiet>· "), Ib = /*#__PURE__*/ G("<code class=st-sel>"), Lb = /*#__PURE__*/ G("<span>"), Rb = /*#__PURE__*/ G("<dl>"), zb = /*#__PURE__*/ G("<section class=st-sec aria-label=Limits><h3>Limits"), Bb = /*#__PURE__*/ G("<p class=st-note>Part of it was priced at another model's rates."), Vb = /*#__PURE__*/ G("<section class=st-sec aria-label=Cost><h3>Cost</h3><dl>"), Hb = /*#__PURE__*/ G("<span class=st-sel>"), Ub = /*#__PURE__*/ G("<section class=st-sec aria-label=Account><h3>Account</h3><dl>"), Wb = /*#__PURE__*/ G("<span class=\"st-sel st-path\">"), Gb = /*#__PURE__*/ G("<section class=st-sec aria-label=Worktree><h3>Worktree</h3><dl>"), Kb = /*#__PURE__*/ G("<div class=st-details data-testid=status-details-body><section class=st-sec aria-label=Model><h3>Model <span class=st-sub>last request</span></h3><dl></dl></section><section class=st-sec aria-label=Context><h3>Context</h3><dl></dl></section><p class=st-asof-line data-testid=status-d-asof>Figures as of "), qb = /*#__PURE__*/ G("<div class=st-limit><dl>");
function Jb(e) {
	return [(() => {
		var t = Nb();
		return X(t, () => e.label), t;
	})(), (() => {
		var t = Pb();
		return X(t, () => e.children), T((n) => {
			var r = e.testid, i = !!e.muted;
			return r !== n.e && q(t, "data-testid", n.e = r), i !== n.t && t.classList.toggle("muted", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})()];
}
function Yb(e) {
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
		var e = Kb(), r = e.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling, o = a.firstChild.nextSibling, s = a.nextSibling;
		return s.firstChild, X(i, B(Jb, {
			label: "Model",
			testid: "status-d-model",
			get children() {
				return [W(() => t().model.name), B(H, {
					get when() {
						return n();
					},
					get children() {
						return [" ", (() => {
							var e = Fb();
							return e.firstChild, X(e, n, null), e;
						})()];
					}
				})];
			}
		}), null), X(i, B(Jb, {
			label: "Id",
			get children() {
				var e = Ib();
				return X(e, () => t().modelId), e;
			}
		}), null), X(a, B(Mb, {
			kind: "context",
			wide: !0,
			get value() {
				return t().context.value;
			},
			label: "Context",
			testid: "status-d-context-meter",
			get valueText() {
				return W(() => !!t().context.known)() ? `${t().context.text} of ${t().context.acOff ? "the model window" : "the auto-compact point"}` : "not known yet";
			}
		}), o), X(o, B(Jb, {
			label: "Used",
			testid: "status-d-context",
			get children() {
				return [(() => {
					var e = Lb();
					return X(e, () => t().context.text), T(() => $e(e, `st-pct${t().context.known ? ` tone-${t().context.tone}` : ""}`)), e;
				})(), W(() => W(() => !!t().context.used)() ? ` · ${t().context.used}` : " · no reading yet")];
			}
		}), null), X(o, B(Jb, {
			label: "Auto-compact",
			testid: "status-d-compact",
			get children() {
				return [
					W(() => W(() => !!t().context.acOff)() ? "off" : t().context.compactsAt),
					" · ",
					W(() => t().context.window)
				];
			}
		}), null), X(o, B(Jb, {
			label: "Model",
			testid: "status-d-model-window",
			get children() {
				return t().context.modelWindow;
			}
		}), null), X(e, B(H, {
			get when() {
				return t().limits.length || t().others.length;
			},
			get children() {
				var e = zb();
				return e.firstChild, X(e, B(Re, {
					get each() {
						return t().limits;
					},
					children: (e) => (() => {
						var t = qb(), n = t.firstChild;
						return X(t, B(Mb, {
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
								return W(() => !!e().reset)() ? "reset" : `${e().text}${e().share ? `, this session ${e().share}` : ""}`;
							}
						}), n), X(n, B(Jb, {
							get label() {
								return e().long;
							},
							get children() {
								return e().text;
							}
						}), null), X(n, B(H, {
							get when() {
								return !e().reset;
							},
							get children() {
								return B(Jb, {
									label: "This session",
									get testid() {
										return `status-d-${e().kind}-share`;
									},
									get children() {
										return e().share || "not known yet";
									}
								});
							}
						}), null), X(n, B(H, {
							get when() {
								return e().left;
							},
							get children() {
								return B(Jb, {
									label: "Resets",
									get children() {
										return [
											W(() => e().resetsAt),
											" (in ",
											W(() => e().left),
											")"
										];
									}
								});
							}
						}), null), X(n, B(Jb, {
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
							return r !== n.e && t.classList.toggle("muted", n.e = r), i !== n.t && q(t, "data-testid", n.t = i), n;
						}, {
							e: void 0,
							t: void 0
						}), t;
					})()
				}), null), X(e, B(H, {
					get when() {
						return t().others.length;
					},
					get children() {
						var e = Rb();
						return X(e, B(V, {
							get each() {
								return t().others;
							},
							children: (e) => B(Jb, {
								get label() {
									return e.kind;
								},
								get muted() {
									return e.muted;
								},
								get children() {
									return [
										W(() => e.text),
										" · read ",
										W(() => e.read)
									];
								}
							})
						})), e;
					}
				}), null), e;
			}
		}), s), X(e, B(H, {
			get when() {
				return t().cost;
			},
			get children() {
				var e = Vb();
				return X(e.firstChild.nextSibling, B(Jb, {
					label: "Estimate",
					testid: "status-d-cost",
					get children() {
						return t().cost.text;
					}
				})), X(e, B(H, {
					get when() {
						return t().cost.partly;
					},
					get children() {
						return Bb();
					}
				}), null), e;
			}
		}), s), X(e, B(H, {
			get when() {
				return t().email;
			},
			get children() {
				var e = Ub();
				return X(e.firstChild.nextSibling, B(Jb, {
					label: "Email",
					testid: "status-d-email",
					get children() {
						var e = Hb();
						return X(e, () => t().email), e;
					}
				})), e;
			}
		}), s), X(e, B(H, {
			get when() {
				return t().worktree;
			},
			get children() {
				var e = Gb(), n = e.firstChild.nextSibling;
				return X(n, B(Jb, {
					label: "Name",
					testid: "status-d-wt-name",
					get children() {
						return t().worktree.name;
					}
				}), null), X(n, B(Jb, {
					label: "Path",
					testid: "status-d-wt-path",
					get children() {
						var e = Wb();
						return X(e, () => t().worktree.path), e;
					}
				}), null), X(n, B(Jb, {
					label: "Branch",
					testid: "status-d-wt-branch",
					get children() {
						return t().worktree.branch ?? "detached";
					}
				}), null), e;
			}
		}), s), X(s, () => t().asOf, null), e;
	})();
}
// src/web/conversation/status/StatusPanel.tsx
var Xb = /*#__PURE__*/ G("<div class=\"sheet-backdrop st-backdrop\"data-testid=status-backdrop>"), Zb = /*#__PURE__*/ G("<div class=st-handle data-testid=status-handle><span>"), Qb = /*#__PURE__*/ G("<div id=status-details role=dialog aria-label=\"Session status details\"tabindex=-1 data-testid=status-details><div class=st-head><h2>Session status</h2><button type=button class=\"btn st-close\"data-testid=status-close aria-label=\"Close the status details\">×"), $b = "status-details", e8 = 48;
function t8(e) {
	let t = or()() === "phone", n, r = document.activeElement, i = () => jn(!1), a = () => {
		if (t) return;
		let r = e.anchor()?.getBoundingClientRect();
		if (!r) return;
		let i = n.offsetWidth;
		n.style.left = `${Math.round(Math.max(8, Math.min(r.left, window.innerWidth - 8 - i)))}px`;
	};
	N(() => {
		a(), n.focus({ preventScroll: !0 });
		let r = (t) => {
			let r = t.target;
			n.contains(r) || e.toggle()?.contains(r) || r.classList?.contains("st-backdrop") || i();
		};
		t || document.addEventListener("pointerdown", r, !0), window.addEventListener("resize", a), P(() => {
			document.removeEventListener("pointerdown", r, !0), window.removeEventListener("resize", a);
		});
	}), P(() => {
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
		s = void 0, n.style.transform = "", t > e8 && i();
	};
	return B(vt, {
		get mount() {
			return zn();
		},
		get children() {
			return [B(H, {
				when: t,
				get children() {
					var e = Xb();
					return e.$$click = i, e;
				}
			}), (() => {
				var r = Qb(), a = r.firstChild, s = a.firstChild.nextSibling;
				r.$$keydown = o;
				var d = n;
				return typeof d == "function" ? Y(d, r) : n = r, $e(r, t ? "status-sheet" : "status-pop"), X(r, B(H, {
					when: t,
					get children() {
						var e = Zb();
						return e.addEventListener("touchcancel", u), e.$$touchend = u, e.$$touchmove = l, e.$$touchstart = c, e;
					}
				}), a), s.$$click = i, X(r, B(Yb, { get view() {
					return e.view;
				} }), null), r;
			})()];
		}
	});
}
K([
	"click",
	"keydown",
	"touchstart",
	"touchmove",
	"touchend"
]);
// src/web/conversation/status/format.ts
var n8 = 6e4, r8 = 60 * n8, i8 = 24 * r8, a8 = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], o8 = [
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
], s8 = (e) => e.toFixed(1).replace(/\.0$/, "");
function c8(e) {
	let t = Math.max(0, Math.round(e));
	return t < 1e3 ? String(t) : t < 1e4 ? `${s8(t / 1e3)}K` : Math.round(t / 1e3) < 1e3 ? `${Math.round(t / 1e3)}K` : `${s8(t / 1e6)}M`;
}
var l8 = (e) => e >= 1e6 && e % 1e6 == 0 ? `${e / 1e6}M` : `${Math.floor(e / 1e3)}K`, u8 = (e) => e === void 0 || !Number.isFinite(e) ? "—" : `${Math.min(100, Math.max(0, Math.floor(e)))}%`, d8 = (e) => `${Math.max(0, Math.floor(e))}%`;
function f8(e) {
	if (e == null || !Number.isFinite(e)) return "";
	let t = Math.max(0, e);
	return t < 10 ? `${t.toFixed(1)}%` : `${Math.round(t)}%`;
}
var p8 = (e) => `≈ $${e.usd.toFixed(2)}${e.hasUnknownPrice ? "+" : ""}`;
function m8(e, t) {
	let n = (typeof e == "number" ? e : Date.parse(e)) - t;
	return !Number.isFinite(n) || n <= 0 ? "reset" : n >= i8 ? `${Math.floor(n / i8)}d ${Math.floor(n % i8 / r8)}h` : n >= r8 ? `${Math.floor(n / r8)}h ${Math.floor(n % r8 / n8)}m` : n >= n8 ? `${Math.floor(n / n8)}m` : "<1m";
}
function h8(e, t) {
	let n = m8(e, t);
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
var g8 = (e) => String(e).padStart(2, "0"), _8 = (e) => `${g8(e.getHours())}:${g8(e.getMinutes())}`, v8 = (e) => {
	let t = new Date(e);
	return t.setHours(0, 0, 0, 0), t.getTime();
}, y8 = (e, t) => Math.round((v8(t) - v8(e)) / i8);
function b8(e, t) {
	let n = typeof e == "number" ? e : Date.parse(e), r = new Date(n), i = -y8(n, t);
	return i === 0 ? _8(r) : i > 0 && i < 7 ? `${a8[r.getDay()]} ${_8(r)}` : `${o8[r.getMonth()]} ${r.getDate()} ${_8(r)}`;
}
function x8(e, t) {
	let n = new Date(e), r = y8(e, t);
	return r <= 0 ? _8(n) : r === 1 ? `yesterday ${_8(n)}` : `${o8[n.getMonth()]} ${n.getDate()} ${_8(n)}`;
}
function S8(e, t) {
	let n = t - e;
	return n < n8 ? "just now" : n < r8 ? `${Math.floor(n / n8)}m ago` : y8(e, t) <= 0 ? `${Math.floor(n / r8)}h ago` : x8(e, t);
}
var C8 = (e) => {
	let t = String(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
};
function w8(e) {
	let t = e.compact.enabled ? e.compact.window : e.context.window;
	return {
		name: e.model.name || e.model.id,
		thinking: e.thinking === !0,
		fast: e.fast === !0,
		...e.effort !== void 0 && e.effort !== "" ? { effort: C8(e.effort) } : {},
		...t > 0 ? { window: l8(t) } : {}
	};
}
function T8(e) {
	if (e === void 0 || !Number.isFinite(e)) return "ok";
	let t = Math.ceil(Math.min(100, Math.max(0, Math.floor(e))) / 10);
	return t <= 2 ? "ok" : t <= 4 ? "warn" : t <= 7 ? "hot" : "crit";
}
// src/web/conversation/status/view.ts
var E8 = 9e5, D8 = {
	five_hour: {
		short: "5h",
		long: "5-hour limit"
	},
	seven_day: {
		short: "wk",
		long: "Weekly limit"
	}
}, O8 = (e) => e in D8;
function k8(e) {
	let t = !e.compact.enabled || e.compact.threshold === null, n = t ? e.context.window : e.compact.threshold, r = e.context.fill !== void 0 && Number.isFinite(e.context.fill), i = r ? Math.min(100, Math.max(0, e.context.fill)) : 0, a = e.context.tokens === void 0 ? void 0 : `${c8(e.context.tokens)} of ${c8(n)} tokens`, o = t ? void 0 : `compacts at ${c8(e.compact.threshold)}`, s = a ? t ? `${a}; auto-compact off` : `${a}; ${o}` : "No context reading yet";
	return {
		text: u8(e.context.fill),
		value: i,
		known: r,
		tone: T8(e.context.fill),
		acOff: t,
		title: s,
		used: a,
		compactsAt: o,
		window: `window ${l8(t ? e.context.window : e.compact.window)}`,
		modelWindow: `model window ${c8(e.context.window)}`
	};
}
function A8(e, t) {
	let n = D8[e.kind], r = !!e.resetsAt && m8(e.resetsAt, t) === "reset", i = r ? 0 : Math.min(100, Math.max(0, e.percentUsed)), a = typeof e.share == "number" && Number.isFinite(e.share), o = !r && a && e.share > 0 ? Math.min(i, e.share) : void 0, s = e.resetsAt && !r ? m8(e.resetsAt, t) : void 0, c = r ? "reset" : d8(e.percentUsed), l = !r && t - e.readAt > 9e5, u = S8(e.readAt, t), d = r ? "" : f8(e.share), f = r ? `${n.long}: the window has reset` : `${n.long} ${c}${d ? `, this session ${d}` : ""}${s ? `; resets ${b8(e.resetsAt, t)} (in ${s})` : ""}; read ${u}`;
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
			resetsAt: b8(e.resetsAt, t)
		} : {},
		read: u,
		muted: l,
		title: f
	};
}
function j8(e, t, n) {
	let r = k8(e), i = [], a = [];
	for (let n of Object.keys(D8)) {
		let r = e.limits.find((e) => e.kind === n);
		r && i.push(A8(r, t));
	}
	for (let n of e.limits) O8(n.kind) || a.push({
		kind: n.kind,
		text: d8(n.percentUsed),
		read: S8(n.readAt, t),
		muted: t - n.readAt > E8
	});
	let o = e.cost ? {
		text: p8(e.cost),
		partly: !!e.cost.hasUnknownPrice
	} : void 0, s = w8(e), c = !n && t - e.at > 9e5, l = x8(e.at, t), u = [`${s.name}${s.effort ? `, ${s.effort}` : ""}.`];
	u.push(r.known ? `Context ${r.text} of ${r.acOff ? "the model window, auto-compact off" : "the auto-compact point"}.` : "Context not known yet.");
	for (let n of i) u.push(n.reset ? `${n.long} has reset.` : `${n.long} ${n.text}${n.share ? `, this session ${n.share}` : ""}${n.countdown ? `, resets in ${h8(e.limits.find((e) => e.kind === n.kind).resetsAt, t)}` : ""}.`);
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
function M8() {
	let e;
	return { next(t, n) {
		let r = j8(t, n, !0), i = /* @__PURE__ */ new Map(), a = [];
		i.set("context", r.context.known && r.context.value >= 90);
		for (let e of r.limits) i.set(e.kind, !e.reset && e.value >= 90);
		if (e) {
			i.get("context") && !e.get("context") && a.push(`Context at ${r.context.text} of ${r.context.acOff ? "the model window" : "the auto-compact point"}`);
			for (let o of r.limits) {
				if (!i.get(o.kind) || e.get(o.kind)) continue;
				let r = t.limits.find((e) => e.kind === o.kind);
				a.push(`${o.long} at ${o.text}${r.resetsAt ? `, resets in ${h8(r.resetsAt, n)}` : ""}`);
			}
		}
		return e = i, a.length ? a.join(". ") + "." : "";
	} };
}
// src/web/conversation/status/StatusStrip.tsx
var N8 = /*#__PURE__*/ G("<span class=isl-model data-testid=status-model-name>"), P8 = /*#__PURE__*/ G("<span class=isl-cost data-testid=status-cost title=\"Estimated cost of this session\">"), F8 = /*#__PURE__*/ G("<span class=isl-asof data-testid=status-asof>as of "), I8 = /*#__PURE__*/ G("<div class=status-gauge role=group aria-label=\"Session status\"data-testid=status-strip><button type=button class=isl-gauge data-testid=status-open aria-haspopup=dialog><span class=isl-ctx data-testid=status-context><span data-testid=status-context-pct></span></span></button><div class=sr-only role=status aria-live=polite data-testid=status-live>"), L8 = /*#__PURE__*/ G("<span class=isl-cd>"), R8 = /*#__PURE__*/ G("<span class=isl-lim><span class=st-k></span> <span class=isl-pct>"), z8 = /*#__PURE__*/ G("<svg><circle class=isl-ring-arc cx=8 cy=8 r=6></svg>", !1, !0, !1), B8 = /*#__PURE__*/ G("<svg width=16 height=16 viewBox=\"0 0 16 16\"aria-hidden=true data-testid=status-context-ring><circle class=isl-ring-track cx=8 cy=8 r=6>"), V8 = /*#__PURE__*/ G("<span class=\"st-tag st-tf\">Thinking"), H8 = /*#__PURE__*/ G("<span class=\"st-tag st-tf\">Fast"), U8 = /*#__PURE__*/ G("<span class=\"st-tag st-effort\"data-testid=status-effort>"), W8 = /*#__PURE__*/ G("<span class=\"st-tag st-win\">"), G8 = /*#__PURE__*/ G("<span class=st-acoff data-testid=status-acoff>AC off"), K8 = /*#__PURE__*/ G("<span class=\"st-part st-cost\"data-testid=status-cost title=\"Estimated cost of this session\">"), q8 = /*#__PURE__*/ G("<span class=\"st-part st-wt\"data-testid=status-worktree>⑂ "), J8 = /*#__PURE__*/ G("<span class=\"st-part st-email\"data-testid=status-email>"), Y8 = /*#__PURE__*/ G("<span class=\"st-part st-asof\"data-testid=status-asof>as of "), X8 = /*#__PURE__*/ G("<div class=status-strip role=group aria-label=\"Session status\"data-testid=status-strip><div class=st-inner><div class=st-row><button type=button class=st-model data-testid=status-model aria-haspopup=dialog><span class=st-name data-testid=status-model-name></span></button><button type=button class=st-main data-testid=status-open aria-haspopup=dialog><span class=\"st-part st-ctx\"data-testid=status-context><span data-testid=status-context-pct></span></span><span class=st-chev aria-hidden=true>›</span></button></div></div><div class=sr-only role=status aria-live=polite data-testid=status-live>"), Z8 = /*#__PURE__*/ G("<span class=st-share>· <!> here"), Q8 = /*#__PURE__*/ G("<span class=st-cd>"), $8 = /*#__PURE__*/ G("<span class=\"st-part st-lim\"><span class=st-k></span> <span class=\"st-pct st-lim-pct\">");
function ex(e) {
	return B(H, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return B(ox, { get session() {
				return e.session;
			} });
		}
	});
}
var tx = (e) => e.preventDefault();
function nx(e) {
	let t = M8(), [n, r] = C("");
	return E(M(() => JSON.stringify(e.state.sessionStatus), () => {
		let n = e.state.sessionStatus;
		if (!n) return;
		let i = t.next(n, Date.now());
		i && r(i);
	})), n;
}
function rx(e) {
	return B(H, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return B(ix, {
				get session() {
					return e.session;
				},
				get model() {
					return e.model;
				}
			});
		}
	});
}
function ix(e) {
	let t = kb(), n = D(() => j8(e.session.state.sessionStatus, t(), !!e.session.state.index?.working)), r = nx(e.session), i;
	P(() => jn(!1));
	let a = () => n().limits.some((e) => e.value >= 80);
	return (() => {
		var t = I8(), o = t.firstChild, s = o.firstChild, c = s.firstChild, l = o.nextSibling;
		o.$$click = () => jn(!An()), o.$$mousedown = tx, o.$$pointerdown = tx;
		var u = i;
		return typeof u == "function" ? Y(u, o) : i = o, q(o, "aria-controls", $b), X(o, B(H, {
			get when() {
				return e.model;
			},
			get children() {
				var e = N8();
				return X(e, () => n().model.name), e;
			}
		}), s), X(o, B(Re, {
			get each() {
				return n().limits;
			},
			children: (e) => (() => {
				var t = R8(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return X(n, () => e().short), X(r, () => e().text), X(t, B(H, {
					get when() {
						return e().countdown;
					},
					get children() {
						return [" ", (() => {
							var t = L8();
							return X(t, () => e().countdown), T(() => q(t, "data-testid", `status-${e().kind}-cd`)), t;
						})()];
					}
				}), null), T((n) => {
					var i = e().value >= 80, a = e().value >= 90, o = !!e().muted, s = e().title, c = `status-${e().kind}`, l = `status-${e().kind}-pct`;
					return i !== n.e && t.classList.toggle("hot", n.e = i), a !== n.t && t.classList.toggle("crit", n.t = a), o !== n.a && t.classList.toggle("muted", n.a = o), s !== n.o && q(t, "title", n.o = s), c !== n.i && q(t, "data-testid", n.i = c), l !== n.n && q(r, "data-testid", n.n = l), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), t;
			})()
		}), s), X(o, B(H, {
			get when() {
				return n().stripCost;
			},
			get children() {
				var e = P8();
				return X(e, () => n().stripCost), e;
			}
		}), s), X(s, B(ax, {
			get value() {
				return n().context.value;
			},
			get tone() {
				return W(() => !!n().context.known)() ? n().context.tone : void 0;
			}
		}), c), X(c, () => n().context.text), X(o, B(H, {
			get when() {
				return n().muted;
			},
			get children() {
				var e = F8();
				return e.firstChild, X(e, () => n().asOf, null), e;
			}
		}), null), X(l, r), X(t, B(H, {
			get when() {
				return An();
			},
			get children() {
				return B(t8, {
					view: n,
					anchor: () => i,
					toggle: () => i
				});
			}
		}), null), T((e) => {
			var r = !!n().muted, i = !!a(), s = n().summary, l = `${n().context.title}. Session status (s)`, u = An(), d = `isl-pct${n().context.known ? ` tone-${n().context.tone}` : ""}`;
			return r !== e.e && t.classList.toggle("muted", e.e = r), i !== e.t && t.classList.toggle("lim-hot", e.t = i), s !== e.a && q(o, "aria-label", e.a = s), l !== e.o && q(o, "title", e.o = l), u !== e.i && q(o, "aria-expanded", e.i = u), d !== e.n && $e(c, e.n = d), e;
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
function ax(e) {
	let t = 2 * Math.PI * 6;
	return (() => {
		var n = B8();
		return n.firstChild, X(n, B(H, {
			get when() {
				return e.value > 0;
			},
			get children() {
				var n = z8();
				return T((r) => {
					var i = String(t), a = String(t * (1 - e.value / 100));
					return i !== r.e && q(n, "stroke-dasharray", r.e = i), a !== r.t && q(n, "stroke-dashoffset", r.t = a), r;
				}, {
					e: void 0,
					t: void 0
				}), n;
			}
		}), null), T(() => q(n, "class", `isl-ring${e.tone ? ` tone-${e.tone}` : ""}`)), n;
	})();
}
function ox(e) {
	let t = or(), n = () => t() === "phone", r = kb(), i = () => !!e.session.state.index?.working, a = D(() => j8(e.session.state.sessionStatus, r(), i())), o, s, c, l = nx(e.session), u = () => n() && (y1() || l0() || !!Z() || mn() || !!hi());
	E(() => {
		u() && An() && jn(!1);
	});
	let d = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--status-h", `${o?.offsetHeight ?? 0}px`), xn() && Xn();
	});
	N(() => d.observe(o)), P(() => {
		d.disconnect(), document.documentElement.style.removeProperty("--status-h"), jn(!1);
	});
	let f = () => jn(!An()), p = () => {
		let e = a().model;
		return `Model: ${e.name}${e.effort ? `, ${e.effort}` : ""}`;
	};
	return (() => {
		var e = X8(), t = e.firstChild, n = t.firstChild.firstChild, r = n.firstChild, i = n.nextSibling, d = i.firstChild, m = d.firstChild, h = d.nextSibling, g = t.nextSibling, _ = o;
		typeof _ == "function" ? Y(_, e) : o = e;
		var v = s;
		typeof v == "function" ? Y(v, t) : s = t, n.$$click = f, n.$$mousedown = tx, n.$$pointerdown = tx, X(r, () => a().model.name), X(n, B(H, {
			get when() {
				return a().model.thinking;
			},
			get children() {
				return V8();
			}
		}), null), X(n, B(H, {
			get when() {
				return a().model.fast;
			},
			get children() {
				return H8();
			}
		}), null), X(n, B(H, {
			get when() {
				return a().model.effort;
			},
			get children() {
				var e = U8();
				return X(e, () => a().model.effort), e;
			}
		}), null), X(n, B(H, {
			get when() {
				return a().model.window;
			},
			get children() {
				var e = W8();
				return X(e, () => a().model.window), e;
			}
		}), null), i.$$click = f, i.$$mousedown = tx, i.$$pointerdown = tx;
		var y = c;
		return typeof y == "function" ? Y(y, i) : c = i, q(i, "aria-controls", $b), X(d, B(Mb, {
			kind: "context",
			get value() {
				return a().context.value;
			},
			testid: "status-context-meter"
		}), m), X(m, () => a().context.text), X(d, B(H, {
			get when() {
				return a().context.acOff;
			},
			get children() {
				return G8();
			}
		}), null), X(i, B(Re, {
			get each() {
				return a().limits;
			},
			children: (e) => (() => {
				var t = $8(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return X(n, () => e().short), X(t, B(Mb, {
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
				}), r), X(r, () => e().text), X(t, B(H, {
					get when() {
						return e().share;
					},
					get children() {
						var t = Z8(), n = t.firstChild.nextSibling;
						return n.nextSibling, X(t, () => e().share, n), T(() => q(t, "data-testid", `status-${e().kind}-share`)), t;
					}
				}), null), X(t, B(H, {
					get when() {
						return e().countdown;
					},
					get children() {
						var t = Q8();
						return X(t, () => e().countdown), T(() => q(t, "data-testid", `status-${e().kind}-cd`)), t;
					}
				}), null), T((n) => {
					var i = !!e().muted, a = !!e().countdown, o = !!e().reset, s = e().kind, c = e().title, l = `status-${e().kind}`, u = `status-${e().kind}-pct`;
					return i !== n.e && t.classList.toggle("muted", n.e = i), a !== n.t && t.classList.toggle("st-has-cd", n.t = a), o !== n.a && t.classList.toggle("reset", n.a = o), s !== n.o && q(t, "data-kind", n.o = s), c !== n.i && q(t, "title", n.i = c), l !== n.n && q(t, "data-testid", n.n = l), u !== n.s && q(r, "data-testid", n.s = u), n;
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
		}), h), X(i, B(H, {
			get when() {
				return a().stripCost;
			},
			get children() {
				var e = K8();
				return X(e, () => a().stripCost), e;
			}
		}), h), X(i, B(H, {
			get when() {
				return a().worktree;
			},
			get children() {
				var e = q8();
				return e.firstChild, X(e, () => a().worktree.name, null), T(() => q(e, "title", `Worktree ${a().worktree.path}${a().worktree.branch ? ` on ${a().worktree.branch}` : ""}`)), e;
			}
		}), h), X(i, B(H, {
			get when() {
				return a().email;
			},
			get children() {
				var e = J8();
				return X(e, () => a().email), T(() => q(e, "title", `Signed in as ${a().email}`)), e;
			}
		}), h), X(i, B(H, {
			get when() {
				return a().muted;
			},
			get children() {
				var e = Y8();
				return e.firstChild, X(e, () => a().asOf, null), e;
			}
		}), h), X(g, l), X(e, B(H, {
			get when() {
				return W(() => !!An())() && !u();
			},
			get children() {
				return B(t8, {
					view: a,
					anchor: () => s,
					toggle: () => c
				});
			}
		}), null), T((t) => {
			var r = !!a().muted, o = !!u(), s = !!(a().context.acOff || a().limits.some((e) => !!e.countdown)), c = `${[
				a().model.name,
				a().model.thinking && "Thinking",
				a().model.fast && "Fast",
				a().model.effort,
				a().model.window
			].filter(Boolean).join(" · ")} — model of the last request (${a().modelId})`, l = `${p()}. Opens the status details.`, f = An(), h = a().summary, g = An(), _ = a().context.title, v = `st-pct${a().context.known ? ` tone-${a().context.tone}` : ""}`;
			return r !== t.e && e.classList.toggle("muted", t.e = r), o !== t.t && e.classList.toggle("st-yield", t.t = o), s !== t.a && e.classList.toggle("st-tight", t.a = s), c !== t.o && q(n, "title", t.o = c), l !== t.i && q(n, "aria-label", t.i = l), f !== t.n && q(n, "aria-expanded", t.n = f), h !== t.s && q(i, "aria-label", t.s = h), g !== t.h && q(i, "aria-expanded", t.h = g), _ !== t.r && q(d, "title", t.r = _), v !== t.d && $e(m, t.d = v), t;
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
			d: void 0
		}), e;
	})();
}
K([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/agents/AgentsChip.tsx
var sx = /*#__PURE__*/ G("<span><span class=ag-word>"), cx = /*#__PURE__*/ G("<button type=button data-testid=agents-chip title=\"Agents (A)\"><span class=ag-spin aria-hidden=true>"), lx = /*#__PURE__*/ G("<span>");
function ux(e) {
	let t = () => e.session.agents.on() ? e.session.agents.running() : 0, n = () => lr() ? `${t()} agent${t() === 1 ? "" : "s"}` : `${t()} agent${t() === 1 ? "" : "s"} running`;
	return B(H, {
		get when() {
			return W(() => t() > 0)() && !(lr() && y1());
		},
		get children() {
			var r = cx();
			return r.firstChild, r.$$click = (e) => Qa(!Xa(), e.currentTarget), r.$$mousedown = (t) => {
				e.inline && t.preventDefault();
			}, X(r, B(H, {
				get when() {
					return e.inline;
				},
				get fallback() {
					return (() => {
						var e = lx();
						return X(e, n), e;
					})();
				},
				get children() {
					var e = sx(), n = e.firstChild;
					return X(e, t, n), X(n, () => ` agent${t() === 1 ? "" : "s"}`), e;
				}
			}), null), T((n) => {
				var i = e.inline ? "ctl-chip agents-inline" : "agents-chip", a = Xa(), o = `${t()} agent${t() === 1 ? "" : "s"} running: show the agents`;
				return i !== n.e && $e(r, n.e = i), a !== n.t && q(r, "aria-expanded", n.t = a), o !== n.a && q(r, "aria-label", n.a = o), n;
			}, {
				e: void 0,
				t: void 0,
				a: void 0
			}), r;
		}
	});
}
K(["mousedown", "click"]);
// src/web/conversation/cursor/clipboard.ts
var dx = !1, fx = () => dx;
async function px(e) {
	if (typeof e != "string") {
		if (typeof ClipboardItem < "u" && navigator.clipboard?.write) {
			let t = e.then((e) => new Blob([e], { type: "text/plain" }));
			t.catch(() => {});
			try {
				return await navigator.clipboard.write([new ClipboardItem({ "text/plain": t })]), !0;
			} catch {}
		}
		try {
			return await px(await e);
		} catch {
			return !1;
		}
	}
	try {
		return await navigator.clipboard.writeText(e), !0;
	} catch {
		return mx(e);
	}
}
function mx(e) {
	let t = !1, n = (n) => {
		let r = n.clipboardData;
		r && (r.setData("text/plain", e), n.preventDefault(), n.stopImmediatePropagation(), t = !0);
	};
	addEventListener("copy", n, !0), dx = !0;
	try {
		if (document.execCommand("copy") && t) return !0;
		let n = document.getSelection(), r = n?.anchorNode && n.focusNode ? [
			n.anchorNode,
			n.anchorOffset,
			n.focusNode,
			n.focusOffset
		] : null, i = document.activeElement, a = document.createElement("textarea");
		a.value = e, a.setAttribute("aria-hidden", "true"), a.style.cssText = "position:fixed;left:-9999px;top:0", document.body.appendChild(a);
		try {
			return a.focus({ preventScroll: !0 }), a.select(), document.execCommand("copy") && t;
		} finally {
			a.remove(), i?.focus?.({ preventScroll: !0 }), r && n.setBaseAndExtent(...r);
		}
	} catch {
		return !1;
	} finally {
		dx = !1, removeEventListener("copy", n, !0);
	}
}
// src/web/conversation/cursor/front.ts
var hx = () => hi() ? "review" : Ia() ? "agent" : Z() ? "file" : "conversation", gx = {
	conversation: "#content",
	review: ".review-view",
	file: ".file-view",
	agent: ".agent-view"
}, _x = (e) => document.querySelector(gx[e]), vx = "cursor-layer", yx = `${ra}, [hidden], .sr-only, .anchor-link, svg, input, textarea, select, .${vx}, .call-counts, .call-status, .call-att, .att-count, .ag-notice-mark, .ag-np-time, .ag-note, .rv-bar, .rv-side, .rv-dropdown, .rv-fhead, .rv-note, .rv-byturn, .rv-ehead, .diff-hunk-head, .diff-hunk-menu, .diff-gap, .dnote, .inline-markers, .inline-foot, .turn-changes, .av-bar, .av-latest, .fv-bar, .fv-msg`, bx = "section.turn, section.rv-file", xx = /^(P|H[1-6]|LI|UL|OL|TABLE|THEAD|TBODY|TFOOT|TR|PRE|DIV|BLOCKQUOTE|DETAILS|SUMMARY|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|DL|DT|DD|FIGURE|FIGCAPTION|CAPTION|HR)$/, Sx = (e, t) => {
	let n = e.parentElement?.closest(".prompt-body");
	if (!n?.parentElement?.classList.contains("collapsed")) return !1;
	let r = e.ownerDocument.createRange();
	r.setStart(e, t), r.setEnd(e, Math.min(e.length, t + 1));
	let i = r.getClientRects?.()[0];
	return !!i && i.top >= n.getBoundingClientRect().bottom - 1;
}, Cx = (e) => e.nodeType === 1 && e.classList.contains("cursor-layer");
function wx(e) {
	return e.matches("section.turn") ? `t:${e.getAttribute("data-n")}` : e.matches("section.rv-file") ? `f:${e.closest("[data-agent-part]")?.getAttribute("data-agent-part") ?? ""}${e.closest("[data-agent-part]") ? "/" : ""}${e.getAttribute("data-path")}` : "doc";
}
function Tx(e, t) {
	let n = [], r = null, i = !0, a = !1, o = (t, n) => r ??= {
		text: "",
		kind: t.kind,
		block: t.block,
		group: t.group,
		container: e,
		...t.side ? { side: t.side } : {},
		segs: [],
		anchor: n
	}, s = (e, t, n, r) => {
		let i = o(e, {
			node: n,
			offset: r
		}), s = i.segs.at(-1);
		s && s.node === n && s.off + s.len === r && s.col + s.len === i.text.length ? s.len += t.length : i.segs.push({
			col: i.text.length,
			len: t.length,
			node: n,
			off: r
		}), i.text += t, a = !1;
	}, c = () => {
		if (!r || !a) return;
		a = !1;
		let e = r.segs.at(-1);
		r.text = r.text.slice(0, -1), --e.len === 0 && r.segs.pop();
	}, l = () => {
		c(), r && (r.text !== "" || r.kind === "diff") && n.push(r), r = null, i = !0, a = !1;
	}, u = (e, c) => {
		let l = e.data, u = l.length;
		if (u && t(e, u - 1)) {
			let n = 0, r = u - 1;
			for (; n < r;) {
				let i = n + r >> 1;
				t(e, i) ? r = i : n = i + 1;
			}
			u = n;
		}
		for (let t = 0; t < u; t++) {
			let u = l[t];
			if (c.pre) {
				if (u === "\n") {
					let i = o(c, {
						node: e,
						offset: t
					});
					n.push(i), r = null, a = !1;
				} else u !== "\r" && s(c, u, e, t);
			} else c.keep ? (s(c, u, e, t), i = u === " " || u === "\n") : u === " " || u === "\n" || u === "	" || u === "\r" || u === "\f" ? i ||= (s(c, " ", e, t), a = !0) : (s(c, u, e, t), i = !1);
		}
	}, d = (e, t) => {
		l();
		let n = {
			...t,
			kind: "call",
			block: e,
			group: e
		};
		for (let t of e.children) t.matches(".ag-caret, .ag-right") || (r && (r.text += " ", i = !0, a = !1), h(t, n));
		l();
	}, f = (e, t) => {
		if (e.matches("button.ag-row")) return d(e, t);
		if (e.matches(yx)) return;
		let n = e.tagName;
		if (n === "BR") {
			if (t.pre) return;
			c(), s(t, "\n", e.parentNode, Array.prototype.indexOf.call(e.parentNode.childNodes, e)), i = !0;
			return;
		}
		if (e.matches("table.diff-table")) return m(e, t);
		if (n === "TD" || n === "TH") return e.previousElementSibling && (c(), p(e, t)), h(e, t);
		if (n === "PRE") {
			l(), h(e, {
				...t,
				kind: "code",
				block: e,
				group: e,
				pre: !0
			}), l();
			return;
		}
		let r = t.keep || e.matches(".prompt-text:not(.md)");
		if (!xx.test(n)) return h(e, r === t.keep ? t : {
			...t,
			keep: r
		});
		l();
		let a = {
			...t,
			keep: r
		};
		if (n === "UL" || n === "OL") a = t.kind === "li" ? a : {
			...a,
			kind: "li",
			block: e,
			group: e
		};
		else if (n === "TABLE") a = {
			...a,
			kind: "row",
			block: e,
			group: e
		};
		else if (n === "SUMMARY") a = {
			...a,
			kind: "call",
			block: e,
			group: e
		};
		else {
			let t = a.kind === "li" || a.kind === "row";
			a = {
				...a,
				kind: t ? a.kind : "prose",
				block: t ? a.block : e,
				group: e
			};
		}
		if (n === "DETAILS" && !e.open) {
			let t = e.querySelector(":scope > summary");
			t && f(t, a);
		} else h(e, a);
		l();
	}, p = (e, t) => {
		let n = o(t, {
			node: e,
			offset: 0
		});
		n.text += "	", i = !0, a = !1;
	}, m = (e, t) => {
		l();
		let n = e.classList.contains("split"), r = {
			"": {},
			l: {},
			r: {}
		};
		for (let i of e.querySelectorAll(".dt")) {
			let a = n ? i.closest(".dl-l") ? "l" : "r" : void 0, s = {
				...t,
				kind: "diff",
				block: e,
				group: r[a ?? ""],
				pre: !1,
				keep: !0,
				...a ? { side: a } : {}
			};
			o(s, {
				node: i,
				offset: 0
			}), h(i, s), l();
		}
	}, h = (e, t) => {
		for (let n = e.firstChild; n; n = n.nextSibling) n.nodeType === 1 ? f(n, t) : n.nodeType === 3 && u(n, t);
	};
	return h(e, {
		kind: "prose",
		block: e,
		group: e,
		pre: !1,
		keep: !1
	}), l(), n;
}
function Ex(e, t) {
	let n = () => e[0].container.ownerDocument, r, i = () => r || (r = /* @__PURE__ */ new Map(), e.forEach((e, t) => {
		for (let n of e.segs) {
			let e = r.get(n.node);
			e ? e.push({
				line: t,
				seg: n
			}) : r.set(n.node, [{
				line: t,
				seg: n
			}]);
		}
	}), r), a = (t) => {
		let n = e[t.line], r;
		for (let e of n.segs) {
			if (t.col < e.col) break;
			if (t.col < e.col + e.len) return {
				node: e.node,
				offset: e.off + t.col - e.col
			};
			r = e;
		}
		return r ? {
			node: r.node,
			offset: r.off + r.len
		} : n.anchor;
	}, o = (t) => {
		if (t.col === 0) return a(t);
		let n;
		for (let r of e[t.line].segs) r.col < t.col && (n = r);
		return n ? {
			node: n.node,
			offset: n.off + Math.min(n.len, t.col - n.col)
		} : a(t);
	};
	return {
		side: t,
		count: e.length,
		line: (t) => e[t],
		text: (t) => e[t].text,
		group: (t) => e[t].group,
		blankBetween: (t) => t <= 0 || t >= e.length || e[t].block !== e[t - 1].block,
		container: (t) => wx(e[t].container),
		at: a,
		range: (e, t) => {
			let r = n().createRange(), i = a(e), s = t.line === e.line && t.col <= e.col ? i : o(t);
			return r.setStart(i.node, i.offset), r.setEnd(s.node, s.offset), r;
		},
		posOf: (t, r, s = "start") => {
			if (!e.length) return null;
			let c = t.nodeType === 3 ? i().get(t) : void 0;
			if (c) {
				for (let { line: e, seg: t } of c) if (s === "start" ? r >= t.off && r < t.off + t.len : r > t.off && r <= t.off + t.len) return {
					line: e,
					col: t.col + r - t.off
				};
			}
			let l = n().createRange();
			l.setStart(t, r), l.collapse(!0);
			let u = (e) => -l.comparePoint(e.node, e.offset), d = (e) => a({
				line: e,
				col: 0
			}), f = (t) => o({
				line: t,
				col: e[t].text.length
			});
			if (s === "start") {
				let t = 0, n = e.length;
				for (; t < n;) {
					let r = t + n >> 1, i = u(f(r));
					i < 0 || i === 0 && !e[r].text ? n = r : t = r + 1;
				}
				if (t === e.length) return {
					line: t - 1,
					col: e[t - 1].text.length
				};
				let r = e[t].segs.find((e) => u({
					node: e.node,
					offset: e.off + e.len
				}) < 0);
				if (!r) return {
					line: t,
					col: 0
				};
				let i = 0;
				for (; i < r.len - 1 && u({
					node: r.node,
					offset: r.off + i
				}) > 0;) i++;
				return {
					line: t,
					col: r.col + i
				};
			}
			let p = -1, m = e.length - 1;
			for (; p < m;) {
				let t = p + m + 1 >> 1, n = u(d(t));
				n > 0 || n === 0 && !e[t].text ? p = t : m = t - 1;
			}
			if (p < 0) return {
				line: 0,
				col: 0
			};
			let h = 0;
			for (let t of e[p].segs) for (let e = 0; e < t.len; e++) u({
				node: t.node,
				offset: t.off + e + 1
			}) >= 0 && (h = t.col + e + 1);
			return {
				line: p,
				col: h
			};
		}
	};
}
function Dx(e, t = {}) {
	let n = t.isHidden ?? Sx, r = /* @__PURE__ */ new Map(), i = {}, a = [], o = null, s = (t) => {
		for (let n of t) {
			if (n.attributeName === "class" && n.target.tagName === "SECTION") continue;
			let t = n.target.nodeType === 1 ? n.target : n.target.parentElement;
			if (!(t?.closest(".cursor-layer") || n.type === "childList" && [...n.addedNodes, ...n.removedNodes].every(Cx))) {
				for (o = null; t && !r.has(t) && t !== e;) t = t.parentElement;
				t && r.delete(t) && (i = {});
			}
		}
	}, c = new MutationObserver(s);
	c.observe(e, {
		subtree: !0,
		childList: !0,
		characterData: !0,
		attributes: !0,
		attributeFilter: [
			"open",
			"hidden",
			"class",
			"style"
		]
	});
	let l = () => {
		s(c.takeRecords()), o || (o = [...e.querySelectorAll(bx)], o.length || (o = [e]));
		let t = o, l = /* @__PURE__ */ new Map(), u = t.map((e) => {
			let t = r.get(e) ?? Tx(e, n);
			return l.set(e, t), t;
		});
		return r = l, (u.length !== a.length || u.some((e, t) => e !== a[t])) && (a = u, i = {}), u;
	};
	return {
		view(e = "r") {
			let t = l();
			return i[e] ??= Ex(t.flat().filter((t) => !t.side || t.side === e), e);
		},
		sideOf(e) {
			let t = (e.nodeType === 1 ? e : e.parentElement)?.closest(".diff-table.split .dl-l, .diff-table.split .dl-r");
			return t ? t.classList.contains("dl-l") ? "l" : "r" : void 0;
		},
		dispose() {
			c.disconnect(), o = null, r.clear(), i = {}, a = [];
		}
	};
}
var Ox = 8;
function kx(e, t) {
	let n = [], r = -1, i = "";
	for (let a = 0; a < e.count; a++) if (e.container(a) !== t) {
		if (r >= 0) break;
	} else r < 0 ? r = a : i += "\n", n.push(i.length), i += e.text(a);
	return {
		first: r,
		starts: n,
		text: i
	};
}
function Ax(e, t) {
	let n = e.container(t.line), { first: r, starts: i, text: a } = kx(e, n), o = i[t.line - r] + t.col;
	return {
		container: n,
		line: t.line - r,
		col: t.col,
		before: a.slice(Math.max(0, o - 32), o),
		after: a.slice(o, o + 32)
	};
}
function jx(e, t) {
	let { first: n, starts: r, text: i } = kx(e, t.container);
	if (n < 0) return null;
	let a = (e) => {
		let t = r.length - 1;
		for (; t > 0 && r[t] > e;) t--;
		return {
			line: n + t,
			col: e - r[t]
		};
	}, o = (e, r) => {
		let o = null, s = 1e400;
		for (let c = i.indexOf(e); c >= 0; c = i.indexOf(e, c + 1)) {
			let e = a(c + r), i = Math.abs(e.line - n - t.line) * 1e6 + Math.abs(e.col - t.col);
			i < s && (o = e, s = i);
		}
		return o;
	}, s = t.before + t.after, c = (s ? o(s, t.before.length) : null) ?? (t.after.length >= Ox ? o(t.after, 0) : null) ?? (t.before.length >= Ox ? o(t.before, t.before.length) : null);
	if (c) return {
		pos: c,
		exact: !0
	};
	let l = n + Math.min(t.line, r.length - 1);
	return {
		pos: {
			line: l,
			col: Math.max(0, Math.min(t.col, e.text(l).length - 1))
		},
		exact: !1
	};
}
// src/web/conversation/cursor/text.ts
function Mx(e, t) {
	return e.kind === t.kind && (e.kind === "diff" || e.kind === "call" || e.kind !== "prose" && e.block === t.block) ? "\n" : "\n\n";
}
function Nx(e, t, n) {
	let r = "";
	for (let i = t.line; i <= n.line && i < e.count; i++) {
		let a = e.text(i);
		i > t.line && (r += Mx(e.line(i - 1), e.line(i))), r += a.slice(i === t.line ? t.col : 0, i === n.line ? n.col : a.length);
	}
	return r;
}
// src/web/conversation/notes/anchor.ts
var Px = (e) => {
	let t = e.anchor;
	return t && typeof t.surface == "string" && t.from && t.to ? t : void 0;
}, Fx = {
	s: "session",
	"g:head": "working tree",
	"g:branch": "branch"
}, Ix = (e) => Fx[e] ?? (e.startsWith("t:") ? `turn ${e.slice(2)}` : e), Lx = (e, t) => {
	let n = e.line(t), r = n.segs[0]?.node ?? n.anchor.node;
	return r.nodeType === 1 ? r : r.parentElement;
};
function Rx(e, t) {
	let n = [];
	for (let r = e.closest(t); r; r = r.parentElement?.closest(t) ?? null) n.push(r);
	return n;
}
function zx(e) {
	let t = [];
	for (let n of Rx(e, "details.tool-group, details.tool-call")) {
		let e = n.matches(".tool-call") ? n.dataset.call : n.querySelector("[data-call]")?.dataset.call;
		e && t.unshift(`${n.matches(".tool-call") ? "c" : "g"}:${e}`);
	}
	let n = [], r = [];
	for (let t of Rx(e, "[data-agent-call]")) {
		let i = t.dataset.agentCall;
		t.querySelector(":scope > .ag-body")?.contains(e) && n.unshift(i), e.closest(".ag-raw") && t.contains(e.closest(".ag-raw")) && r.push(i);
	}
	let i = [];
	for (let t of Rx(e, "[data-testid=agent-run]")) {
		let e = t.closest("[data-agent]")?.dataset.agent ?? Fa();
		e && i.unshift([e, Number(t.dataset.k)]);
	}
	let a = e.closest("details.call-raw:not(.ag-raw)") ? e.closest("[data-call]")?.dataset.call : void 0;
	return {
		...t.length ? { opens: t } : {},
		...n.length ? { rows: n } : {},
		...i.length ? { runs: i } : {},
		...r.length ? { raw: r } : {},
		...a ? { callRaw: a } : {}
	};
}
var Bx = (e, t) => t.col === 0 && t.line > e.line ? t.line - 1 : t.line;
function Vx(e, t, n, r) {
	let i = [];
	if (!e) return {
		kind: "diff",
		path: xr(r.workspace, t),
		scope: Ix(n)
	};
	let a = (e) => e.closest("section.rv-file, .inline-diff"), o = a(Lx(e.view, e.from.line));
	for (let t = e.from.line; t <= Bx(e.from, e.to); t++) {
		let n = Lx(e.view, t).closest("tr.dl");
		n && a(n) === o && i.push(n);
	}
	let s = e.view.line(e.from.line).side, c = s ? s === "l" ? "old" : "new" : i.length ? i.every((e) => e.dataset.s === "-") ? "old" : "new" : void 0, l = i.map((e) => c === "old" ? e.dataset.old : e.dataset.new).filter((e) => e !== void 0).map(Number);
	return {
		kind: "diff",
		path: xr(r.workspace, t),
		scope: Ix(n),
		...l.length ? { lines: [Math.min(...l), Math.max(...l)] } : {},
		...c ? { side: c } : {}
	};
}
function Hx(e, t, n) {
	let { view: r, from: i, to: a } = e;
	if (!r.count) return null;
	let o = Nx(r, i, a);
	if (!o.trim()) return null;
	let s = Lx(r, i.line), c = r.line(i.line).side, l = {
		surface: t,
		from: Ax(r, i),
		to: Ax(r, a),
		...c ? { side: c } : {},
		...zx(s)
	}, u = Wx(s, l, n, e);
	return u && {
		place: u,
		quote: o,
		anchor: l
	};
}
function Ux(e, t, n, r, i) {
	let a = t.closest("section.rv-file, section.turn"), o = {
		container: a ? wx(a) : "doc",
		line: 0,
		col: 0,
		before: "",
		after: ""
	}, s = {
		surface: n,
		from: o,
		to: o,
		thing: e,
		...zx(t)
	}, c = i.trim() ? Wx(t, s, r, null) : null;
	return c && {
		place: c,
		quote: i,
		anchor: s
	};
}
function Wx(e, t, n, r) {
	let { surface: i } = t, a = e.closest(".ag-runs") ? e.closest("[data-agent]") : null, o = (e) => ({
		kind: "agent",
		agentId: e,
		description: n.agentDescription?.(e) || a?.querySelector(".ag-desc")?.textContent || ""
	}), s;
	if (i === "review") {
		let i = e.closest("section.rv-file"), a = hi()?.scope;
		if (!i || !a) return null;
		t.scope = a, t.path = i.dataset.path;
		let o = i.closest("[data-agent-part]")?.dataset.agentPart;
		o && (t.part = o);
		let c = e.closest(".rv-edit")?.dataset.call;
		c && (t.edit = c), e.closest(".diff-gap-wrap") && (t.gap = !0), s = Vx(r, t.path, a, n);
	} else if (i === "file") {
		let e = Z();
		if (!e) return null;
		t.file = e, s = {
			kind: "file",
			path: xr(n.workspace, e)
		};
	} else if (i === "agent") {
		let e = a?.dataset.agent ?? Fa();
		if (!e) return null;
		t.agent = Fa() ?? e, s = o(e);
	} else {
		let i = Number(e.closest("section.turn")?.getAttribute("data-n"));
		if (!i) return null;
		let c = e.closest("details.tool-call"), l = e.closest(".diff-table") ? e.closest(".inline-diff")?.querySelector("[data-testid=call-open-review]") : null, u = /^Review (.+) in this turn's changes$/.exec(l?.title ?? "")?.[1];
		if (a?.dataset.agent) t.agent = a.dataset.agent, s = o(t.agent);
		else if (u) s = Vx(r, u, `t:${i}`, n);
		else if (c) s = {
			kind: "conversation",
			turn: i,
			part: "tool",
			tool: c.querySelector(":scope > summary > b")?.textContent ?? "tool"
		};
		else if (e.closest(".ag-raw")) s = {
			kind: "conversation",
			turn: i,
			part: "tool",
			tool: "Agent"
		};
		else if (e.closest("details.tool-group")) s = {
			kind: "conversation",
			turn: i,
			part: "tool",
			tool: "tool"
		};
		else {
			let n = !!e.closest(".user-prompt, .ag-notice");
			n && (t.prompt = !0), s = {
				kind: "conversation",
				turn: i,
				part: n ? "prompt" : "reply"
			};
		}
	}
	return s;
}
function Gx(e, t, n, r) {
	let i = t.split("\n"), a = i[0], o = i.at(-1), s = null, c = 1e400, l = -1, u = (n, i) => {
		let a = Math.abs(n.line - l - r.line) * 1e6 + Math.abs(n.col - r.col);
		a < c && Nx(e, n, i) === t && (s = {
			view: e,
			from: n,
			to: i
		}, c = a);
	};
	for (let t = 0; t < e.count; t++) {
		if (!n(t)) {
			l = -1;
			continue;
		}
		l < 0 && (l = t);
		let r = e.text(t);
		if (i.length === 1) for (let e = r.indexOf(a); e >= 0; e = r.indexOf(a, e + 1)) u({
			line: t,
			col: e
		}, {
			line: t,
			col: e + a.length
		});
		else if (r.endsWith(a)) for (let s = t + 1; s < e.count && s <= t + i.length; s++) n(s) && e.text(s).startsWith(o) && u({
			line: t,
			col: r.length - a.length
		}, {
			line: s,
			col: o.length
		});
	}
	return s;
}
function Kx(e, t, n) {
	let r = e.view(t.side ?? "r");
	if (!r.count) return null;
	let i = t.seen ?? n, a = jx(r, t.from), o = jx(r, t.to);
	return a?.exact && o?.exact && Nx(r, a.pos, o.pos) === i ? {
		view: r,
		from: a.pos,
		to: o.pos
	} : Gx(r, i, (e) => r.container(e) === t.from.container, t.from);
}
function qx(e, t, n) {
	if (!t.agent) return null;
	let r = e.view(t.side ?? "r"), i = `[data-agent="${CSS.escape(t.agent)}"]`;
	return Gx(r, t.seen ?? n, (e) => r.container(e) === "doc" || !!Lx(r, e).closest(i), t.from);
}
function Jx(e, t, n) {
	let r;
	if (r = t.thing === "path" ? e.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"] .rv-fpath > [data-testid=rv-fpath]`) : [...(t.surface === "conversation" ? e.querySelector(`section.turn[data-n="${t.from.container.slice(2)}"]`) : t.surface === "review" ? e.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"]`) : e)?.querySelectorAll(".mermaid-block[data-source]") ?? []].find((e) => e.dataset.source.replace(/\n$/, "") === n && (!t.agent || Fa() === t.agent || !!e.closest(`[data-agent="${CSS.escape(t.agent)}"]`))), !r) return null;
	let i = r.ownerDocument.createRange();
	return i.selectNodeContents(r), i;
}
function Yx(e, t, n, r, i = "own") {
	if (n.thing) return Jx(e, n, r);
	let a = i === "own" ? Kx(t, n, r) : qx(t, n, r);
	return a && a.view.range(a.from, a.to);
}
function Xx(e, t) {
	let n = e.view(t.side ?? "r"), r = n.count ? jx(n, t.from) : null;
	return r ? {
		view: n,
		pos: r.pos
	} : null;
}
function Zx(e, t) {
	let n;
	if (t.surface === "conversation") {
		let r = e.querySelector(`section.turn[data-n="${t.from.container.slice(2)}"]`);
		if (!r || r.getAttribute("data-ready") !== "true" || (n = r, t.prompt && r.querySelector(".user-prompt.collapsed"))) return !1;
	} else if (t.surface === "review") {
		if (e.querySelector("[data-testid=rv-list-loading]")) return !1;
		let n = t.part ? e.querySelector(`[data-agent-part="${CSS.escape(t.part)}"]`) : e.querySelector(".rv-files");
		if (!n) return !1;
		let r = n.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"]`);
		return r ? r.classList.contains("collapsed") || r.querySelector("[data-testid=rv-loading], [data-testid=diff-more]") || !r.querySelector(".diff-table, .rv-note") || r.querySelector(".diff-body:not([data-hl])") || t.gap && r.querySelector("[data-testid=diff-gap]") ? !1 : t.edit ? !!r.querySelector(`.rv-edit[data-call="${CSS.escape(t.edit)}"]`) : !r.querySelector(".rv-edit") || !!r.querySelector("[data-testid=rv-net-why]") : !0;
	} else if (t.surface === "file") return !!e.querySelector("[data-testid=file-msg]") || !!e.querySelector(".md[data-ready] > *");
	else {
		if (!e.querySelector(".ag-steps") || e.querySelector(".ag-earlier")) return !1;
		n = e;
	}
	if (n.querySelector(".call-loading:not([data-testid=call-running]), .turn-skeleton")) return !1;
	for (let e of t.opens ?? []) {
		let t = n.querySelector(`details.tool-call[data-call="${CSS.escape(e.slice(2))}"]`);
		if (!(e.startsWith("c:") ? t : t?.closest("details.tool-group"))?.open) return !1;
	}
	for (let e of t.rows ?? []) if (!n.querySelector(`[data-agent-call="${CSS.escape(e)}"].open`)) return !1;
	return !(t.raw?.some((e) => !n.querySelector(`[data-agent-call="${CSS.escape(e)}"] details.ag-raw`)?.open) || t.callRaw && !n.querySelector(`[data-call="${CSS.escape(t.callRaw)}"] details.call-raw`)?.open || t.runs && (n.querySelector(".ag-earlier") || n.querySelectorAll("[data-testid=agent-run]").length < t.runs.length));
}
function Qx(e, t) {
	return e.surface === "review" ? t === "review" && hi()?.scope === e.scope ? "own" : null : e.surface === "file" ? t === "file" && Z() === e.file ? "own" : null : e.surface === "agent" ? t === "agent" && Fa() === e.agent ? "own" : t === "conversation" ? "other" : null : t === "conversation" ? "own" : t === "agent" && e.agent && Fa() === e.agent ? "other" : null;
}
var $x = /* @__PURE__ */ new Map();
function e5(e) {
	let t = $x.get(e);
	return t || $x.set(e, t = Dx(e)), t;
}
function t5() {
	for (let e of $x.values()) e.dispose();
	$x.clear();
}
// src/web/conversation/notes/NoteField.tsx
var n5 = /*#__PURE__*/ G("<div class=note-error id=note-error role=alert data-testid=note-error>"), r5 = /*#__PURE__*/ G("<button type=button class=\"btn btn-text\"data-testid=note-field-delete>Delete"), i5 = /*#__PURE__*/ G("<div class=note-field role=dialog aria-modal=true data-testid=note-field><div class=note-quote data-testid=note-field-quote></div><textarea rows=3 aria-label=Note placeholder=\"Your note\"data-testid=note-input></textarea><div class=note-actions><span class=note-hint id=note-hint>Enter save · Shift+Enter new line · Esc close</span><button type=button class=\"btn btn-text\"data-testid=note-field-cancel>Cancel</button><button type=button class=\"btn btn-text\"data-testid=note-field-save>Save"), [a5, o5] = C(null), s5 = () => a5() !== null;
function c5(e) {
	return !a5() && (o5(e), !0);
}
var l5 = () => {
	o5(null);
}, u5 = (e) => parseFloat(document.documentElement.style.getPropertyValue(e)) || 0, d5 = () => ({
	top: Yi(),
	bottom: window.innerHeight - u5("--composer-h") - u5("--status-h") - u5("--ask-h")
});
function f5() {
	return B(H, {
		get when() {
			return a5();
		},
		keyed: !0,
		children: (e) => B(p5, { r: e })
	});
}
function p5(e) {
	let t, n, [r, i] = C(null), a = document.activeElement, o = (t) => {
		a5() === e.r && (o5(null), a?.isConnected && a !== document.body && a.focus({ preventScroll: !0 }), e.r.onDone(t));
	}, s = () => {
		let t = n.value.trim();
		if (!t) return o(null);
		let r = e.r.save?.(t);
		r ? (i(r), n.focus()) : o(t);
	}, c = () => {
		let n = d5(), r = e.r.rect, i = t.offsetHeight, a = t.offsetWidth, o = r.bottom + 8, s = r.top - 8 - i, c = o + i <= n.bottom - 4 ? o : s >= n.top + 4 ? s : o;
		t.style.top = `${Math.round(Math.max(n.top + 4, Math.min(c, n.bottom - 4 - i)))}px`, t.style.left = `${Math.round(Math.max(8, Math.min(r.left, window.innerWidth - 8 - a)))}px`;
	};
	N(() => {
		n.value = e.r.initial ?? "", c(), n.focus({ preventScroll: !0 }), n.setSelectionRange(n.value.length, n.value.length);
		let r = new ResizeObserver(c);
		r.observe(t), addEventListener("resize", c);
		let i = (e) => {
			t.contains(e.target) || (e.preventDefault(), e.stopImmediatePropagation());
		}, a = [
			"pointerdown",
			"mousedown",
			"click"
		];
		for (let e of a) addEventListener(e, i, !0);
		let o = (e) => {
			t.contains(e.target) || n.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", o), P(() => {
			r.disconnect(), removeEventListener("resize", c);
			for (let e of a) removeEventListener(e, i, !0);
			document.removeEventListener("focusin", o);
		});
	});
	let l = (e) => {
		if (e.stopPropagation(), !(e.isComposing || e.keyCode === 229)) {
			if (e.key === "Escape") e.preventDefault(), o(null);
			else if (e.key === "Enter" && e.target === n && !e.shiftKey) e.preventDefault(), e.repeat || s();
			else if (e.key === "Tab") {
				let n = [...t.querySelectorAll("textarea, button")];
				e.preventDefault(), n[(n.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + n.length) % n.length]?.focus();
			}
		}
	};
	return (() => {
		var a = i5(), c = a.firstChild, u = c.nextSibling, d = u.nextSibling, f = d.firstChild.nextSibling, p = f.nextSibling;
		a.$$keydown = l;
		var m = t;
		typeof m == "function" ? Y(m, a) : t = a, X(c, () => e.r.quote), u.$$input = () => i(null);
		var h = n;
		return typeof h == "function" ? Y(h, u) : n = u, X(a, B(H, {
			get when() {
				return r();
			},
			get children() {
				var e = n5();
				return X(e, r), e;
			}
		}), d), X(d, B(H, {
			get when() {
				return e.r.remove;
			},
			get children() {
				var t = r5();
				return t.$$click = () => {
					e.r.remove(), o(null);
				}, t;
			}
		}), f), f.$$click = () => o(null), p.$$click = s, T((t) => {
			var n = e.r.remove ? "Edit note" : "New note", i = r() ? "note-error" : "note-hint";
			return n !== t.e && q(a, "aria-label", t.e = n), i !== t.t && q(u, "aria-describedby", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), a;
	})();
}
K([
	"keydown",
	"input",
	"click"
]);
// src/web/conversation/notes/actions.ts
var m5, h5 = (e) => {
	m5 = e;
}, g5 = () => m5, [_5, v5] = C(/* @__PURE__ */ new Set());
function y5(e, t) {
	if (_5().has(e) === t) return;
	let n = new Set(_5());
	t ? n.add(e) : n.delete(e), v5(n);
}
var [b5, x5] = C(null), S5 = (e) => {
	let t = e.getClientRects();
	return t.length ? t[t.length - 1] : e.getBoundingClientRect();
}, C5 = () => ({
	workspace: m5?.state.index?.meta?.workspace,
	agentDescription: (e) => m5?.agents.summary(e)?.description
});
function w5(e, t, n) {
	let r = n.quote ?? t.quote, i = r === t.quote ? t.anchor : {
		...t.anchor,
		seen: t.quote
	}, a = c5({
		rect: S5(e),
		quote: r,
		save: (e) => {
			let n = c1({
				place: t.place,
				quote: r,
				text: e,
				anchor: i
			});
			return n.ok ? void 0 : n.reason;
		},
		onDone: (e) => {
			x5(null), n.onDone?.(e !== null);
		}
	});
	return a && x5(e), a;
}
function T5(e, t, n, r = {}) {
	let i = Hx({
		view: e,
		from: t,
		to: n
	}, r.surface ?? hx(), C5());
	return !!i && w5(e.range(t, n), i, r);
}
function E5(e, t, n) {
	let r = Ux(e, t, n.surface ?? hx(), C5(), n.quote);
	if (!r) return !1;
	let i = document.createRange();
	return i.selectNodeContents(t), w5(i, r, n);
}
function D5(e, t = {}) {
	let n = _x(t.surface ?? hx());
	if (!n || e.collapsed || !e.intersectsNode(n)) return !1;
	let r = e5(n), i = r.view(r.sideOf(e.startContainer) ?? "r"), a = i.posOf(e.startContainer, e.startOffset, "start"), o = i.posOf(e.endContainer, e.endOffset, "end");
	return !a || !o || a.line > o.line || a.line === o.line && a.col >= o.col ? !1 : T5(i, a, o, t);
}
function O5(e, t, n) {
	let r = !1;
	c5({
		rect: t,
		quote: e.quote,
		initial: e.text,
		save: (t) => {
			let n = l1(e.id, t);
			return n.ok ? void 0 : n.reason;
		},
		remove: () => {
			r = !0, k5(e.id);
		},
		onDone: (e) => n(r ? "deleted" : e === null ? "closed" : "saved")
	});
}
function k5(e) {
	y5(e, !1), u1(e);
}
var A5 = (e) => t1().findIndex((t) => t.id === e) + 1, j5, M5 = () => j5;
function N5(e) {
	return j5 = e, () => {
		j5 === e && (j5 = void 0);
	};
}
// src/web/conversation/notes/goto.ts
var P5 = 0;
async function F5(e, t) {
	if (e.surface === "review") {
		let t = hi();
		t && t.scope === e.scope || bi({
			scope: e.scope,
			path: e.path,
			...e.part ? { agent: e.part } : {}
		});
	} else if (e.surface === "file") Z() !== e.file && (hi() && (Si(), await Q(() => !hi(), 2e3, t)), Tr(e.file));
	else if (e.surface === "agent") (hi() || Fa() !== e.agent) && Ha(e.agent);
	else {
		hi() ? Si() : Fa() ? Ga() : Z() && Er(), await Q(() => hx() === "conversation", 2e3, t);
		let n = Number(e.from.container.slice(2)), r = g5();
		if (!r?.state.index?.turns[n - 1] || (r.ensureLoaded(n), await new Promise((e) => requestAnimationFrame(() => requestAnimationFrame(() => e()))), t()) || (Yn(n, { align: "start" }), !await Q(() => document.querySelector(`#content section.turn[data-n="${n}"][data-ready="true"]`), 6e3, t))) return !1;
	}
	return !t();
}
function I5(e, t, n) {
	let r = (t) => e.querySelector(t)?.click();
	for (let e of t.opens ?? []) dn(e, !0);
	for (let e of t.rows ?? []) va(e, !0);
	for (let e of t.raw ?? []) Sa(e, !0);
	for (let [e, n] of t.runs ?? []) Ta(e, n, !1) || Ea(e, n, !0);
	if (t.callRaw) {
		let n = e.querySelector(`[data-call="${CSS.escape(t.callRaw)}"] details.call-raw`);
		n && !n.open && (n.open = !0);
	}
	if (t.surface === "conversation") {
		let e = `section.turn[data-n="${t.from.container.slice(2)}"]`;
		t.prompt && r(`${e} .user-prompt.collapsed [data-testid=prompt-more]`), t.runs && r(`${e} .ag-earlier`);
	} else if (t.surface === "agent") r(".ag-earlier");
	else if (t.surface === "review") {
		Ri(Ii(t.part ? `a:${t.part}` : t.scope, t.path), {
			collapsed: !1,
			...t.edit ? { view: "edits" } : {}
		});
		let r = t.part ? `[data-agent-part="${CSS.escape(t.part)}"]` : ".rv-files", i = e.querySelector(`${r} section.rv-file[data-path="${CSS.escape(t.path)}"]`);
		i && !i.querySelector(".diff-table") && (M5()?.userMoved(), e.scrollTop += i.getBoundingClientRect().top - e.getBoundingClientRect().top - 60), i?.querySelector("[data-testid=diff-more], [data-testid=rv-load-omitted]:not(:disabled)")?.click(), t.gap && i && !Yx(e, e5(e), t, n) && i.querySelector("[data-testid=gap-all]:not(:disabled)")?.click();
	}
}
async function L5(e, t, n, r) {
	for (let i = 0; i < 6 && !r(); i++) {
		let a = n(), o = a?.startContainer.parentElement;
		if (!a || !o) return;
		i === 0 && (e === "conversation" && $n(), o.scrollIntoView({
			block: "nearest",
			inline: "nearest",
			behavior: "instant"
		}));
		let s = a.getBoundingClientRect(), c = d5(), l = e === "conversation" ? Qi() : c.top + 90, u = Math.max(l + 8, (l + c.bottom) / 2 - Math.min(s.height, c.bottom - l) / 2), d = s.top - u;
		Math.abs(d) >= 2 && (e === "review" && M5()?.userMoved(), e === "conversation" ? ($n(), window.scrollBy({
			top: d,
			behavior: "instant"
		})) : t.scrollBy({
			top: d,
			behavior: "instant"
		})), await ta(o, r, 3, 600);
		let f = n()?.getBoundingClientRect();
		if (!f || f.top >= l - 2 && f.top <= c.bottom - 20 && Math.abs(f.top - s.top + d) < 4) return;
	}
}
async function R5(e) {
	let t = Px(e);
	if (!t) return "unreachable";
	let n = ++P5, r = () => n !== P5;
	if (!await F5(t, r)) return "unreachable";
	let i = null, a = 0;
	await Q(() => (i = _x(t.surface), !i || t.surface !== "conversation" && hx() !== t.surface ? null : (I5(i, t, e.quote), Yx(i, e5(i), t, e.quote) ? !0 : Zx(i, t) ? (a ||= performance.now(), performance.now() - a > 600) : (a = 0, null))), 6e3, r);
	let o = i;
	if (r() || !o) return "unreachable";
	let s = () => {
		let n = Yx(o, e5(o), t, e.quote);
		if (n) return n;
		let r = Xx(e5(o), t);
		return r ? r.view.range(r.pos, {
			line: r.pos.line,
			col: r.view.text(r.pos.line).length
		}) : null;
	}, c = Yx(o, e5(o), t, e.quote) ? "found" : "changed";
	return y5(e.id, c === "changed"), await ta(o, r, 4, 800), await L5(t.surface, o, s, r), c;
}
// src/web/conversation/notes/Marks.tsx
var z5 = /* @__PURE__ */ new Map(), B5 = (e) => z5.get(e), V5 = () => {}, H5 = () => V5(), U5 = [], W5 = (e, t, n) => {
	if (n === void 0 || t.nodeType !== 3 || n >= t.length) return e.intersectsNode(t);
	try {
		return e.comparePoint(t, n) === 0 && e.comparePoint(t, n + 1) === 0;
	} catch {
		return !1;
	}
};
function G5(e, t, n) {
	let r = U5.find((n) => W5(n.range, e, t)), i = r && z5.get(r.id);
	return i && q5(r.id, i, n), !!i;
}
var K5 = (e) => e.getBoundingClientRect();
function q5(e, t, n) {
	let r = t1().find((t) => t.id === e);
	r && O5(r, t.getBoundingClientRect(), (t) => {
		if (n) return n();
		t !== "deleted" && queueMicrotask(() => z5.get(e)?.focus({ preventScroll: !0 }));
	});
}
function J5(e) {
	let t = z5.get(e);
	if (!t) {
		t = document.createElement("button"), t.type = "button", t.className = "note-mark", t.dataset.testid = "note-mark", t.dataset.note = e;
		let n = t;
		t.onclick = (t) => {
			t.stopPropagation(), q5(e, n);
		}, z5.set(e, t);
	}
	return t;
}
function Y5() {
	let e, t = null, n = 0, r = () => {
		n = 0;
		let t = hx(), r = _x(t);
		u(r);
		let i = t1(), a = [];
		if (r && i.length) {
			let e = e5(r);
			for (let n of i) {
				let i = Px(n), o = i ? Qx(i, t) : null;
				if (!i || !o) continue;
				let s = Yx(r, e, i, n.quote, o);
				s && a.push({
					id: n.id,
					range: s
				}), o === "own" && (s ? y5(n.id, !1) : Zx(r, i) && y5(n.id, !0));
			}
		}
		let o = a.map((e) => e.range);
		U5 = a;
		let s = b5();
		if (na()) {
			let e = s ? [...o, s] : o;
			e.length ? CSS.highlights.set("note", new Highlight(...e)) : CSS.highlights.delete("note");
		}
		let c = /* @__PURE__ */ new Set();
		if (r && a.length) {
			e || (e = document.createElement("div"), e.className = `${vx} note-layer`), e.parentElement !== r && r.appendChild(e);
			let t = K5(e), n = a.map((e, t) => {
				let n = o[t].getClientRects();
				return {
					id: e.id,
					r: n.length ? n[n.length - 1] : null
				};
			}), s = r.clientWidth;
			for (let { id: r, r: a } of n) {
				if (!a) continue;
				let n = J5(r), o = i.find((e) => e.id === r), l = String(A5(r));
				n.textContent !== l && (n.textContent = l);
				let u = `Note ${l}: ${o.text.slice(0, 80)}. Edit or delete`;
				n.getAttribute("aria-label") !== u && (n.setAttribute("aria-label", u), n.title = o.text), n.style.left = `${Math.round(Math.max(0, Math.min(a.right - t.left, s - 20)))}px`, n.style.top = `${Math.round(a.top - t.top - 7)}px`, n.parentElement !== e && e.appendChild(n), c.add(r);
			}
		}
		for (let [e, t] of z5) c.has(e) || (t.remove(), i.some((t) => t.id === e) || z5.delete(e));
		e && !c.size && e.remove();
	}, i = () => {
		n ||= requestAnimationFrame(() => j(r));
	};
	V5 = i;
	let a = (e) => e.nodeType === 1 && e.classList.contains("cursor-layer"), o = new MutationObserver((e) => {
		for (let t of e) if (!(t.target.nodeType === 1 ? t.target : t.target.parentElement)?.closest(".cursor-layer") && !(t.type === "childList" && [...t.addedNodes, ...t.removedNodes].every(a))) return c(), i();
	}), s = new ResizeObserver(i), c = () => {
		if (t) for (let e of t.children) a(e) || s.observe(e);
	}, l = [
		["scroll", (e) => {
			e.target !== t && t1().length && i();
		}],
		["toggle", i],
		["contentvisibilityautostatechange", i]
	];
	function u(e) {
		let n = t1().length ? e : null;
		if (n !== t) {
			o.disconnect(), s.disconnect();
			for (let [e, n] of l) t?.removeEventListener(e, n, !0);
			if (t = n, n) {
				o.observe(n, {
					subtree: !0,
					childList: !0,
					characterData: !0,
					attributes: !0,
					attributeFilter: [
						"open",
						"hidden",
						"class",
						"style",
						"data-ready",
						"data-hl"
					]
				}), s.observe(n), c();
				for (let [e, t] of l) n.addEventListener(e, t, !0);
			}
		}
	}
	addEventListener("resize", i), E(() => {
		hx(), Z(), Fa(), hi(), b5();
		for (let e of t1()) e.text;
		i();
	}), P(() => {
		V5 = () => {}, cancelAnimationFrame(n), removeEventListener("resize", i), d(), e?.remove();
	});
	function d() {
		o.disconnect(), s.disconnect();
		for (let [e, n] of l) t?.removeEventListener(e, n, !0);
		t = null, z5.clear(), U5 = [], na() && CSS.highlights.delete("note");
	}
	return null;
}
// src/web/conversation/notes/NotesRow.tsx
var X5 = /*#__PURE__*/ G("<ul class=notes-list data-testid=notes-list aria-label=Notes>"), Z5 = /*#__PURE__*/ G("<div class=notes-row data-testid=notes-row role=group aria-label=Notes><button type=button class=notes-toggle data-testid=notes-toggle><span aria-hidden=true></span> </button><span class=notes-said role=status data-testid=notes-said></span><button type=button class=notes-act data-testid=notes-copy title=\"Copy every note as a send would add them\">Copy all"), Q5 = /*#__PURE__*/ G("<span class=notes-changed data-testid=notes-changed> · its text has changed"), $5 = /*#__PURE__*/ G("<li data-testid=notes-item><span class=notes-n aria-hidden=true></span><div class=notes-body><div class=notes-place data-testid=notes-place></div><div class=notes-quote data-testid=notes-quote></div><div class=notes-text data-testid=notes-text></div></div><div class=notes-actions><button type=button class=notes-act data-do=go data-testid=notes-go>Go to</button><button type=button class=notes-act data-do=edit data-testid=notes-edit>Edit</button><button type=button class=notes-act data-do=delete data-testid=notes-delete>Delete"), [e7, t7] = C(!1);
function n7() {
	return B(H, {
		get when() {
			return t1().length;
		},
		get children() {
			return B(r7, {});
		}
	});
}
function r7() {
	let e, t, [n, r] = C(null), i;
	P(() => clearTimeout(i));
	let a = (e, t) => {
		clearTimeout(i), r({
			text: e,
			...t ? { err: t } : {}
		}), t || (i = setTimeout(() => r(null), 3e3));
	}, o = () => `${t1().length} note${t1().length === 1 ? "" : "s"}`, s = (t, n) => e?.querySelector(`[data-note="${CSS.escape(t)}"] [data-do="${n}"]`), c = (t) => {
		t7(t), t && queueMicrotask(() => e.querySelector("[data-do=\"go\"]")?.focus());
	}, l = () => {
		t7(!1), t.focus();
	}, u = async () => {
		let e = await px(Y_(t1()));
		a(e ? `Copied ${o()}` : "Could not copy the notes", !e);
	}, d = async (e) => {
		t7(!1);
		let n = await R5(e);
		n === "unreachable" ? a("Could not open the passage", !0) : (n === "changed" && a("Its text has changed"), H5(), requestAnimationFrame(() => requestAnimationFrame(() => (B5(e.id)?.isConnected ? B5(e.id) : t?.isConnected ? t : null)?.focus({ preventScroll: !0 }))));
	}, f = (e, t) => {
		O5(e, t.getBoundingClientRect(), (t) => {
			t !== "deleted" && queueMicrotask(() => s(e.id, "edit")?.focus());
		});
	}, p = (e) => {
		let t = t1().findIndex((t) => t.id === e);
		k5(e), a("Note deleted");
		let n = t1()[Math.min(t, t1().length - 1)];
		queueMicrotask(() => {
			n ? s(n.id, "delete")?.focus() : (t7(!1), a0());
		});
	}, m = (t) => {
		if (!(t.ctrlKey || t.metaKey || t.altKey) && t.key !== "Tab") {
			if (t.key === "Escape") {
				if (!e7()) return;
				t.preventDefault(), t.stopPropagation(), l();
			} else if (t.stopPropagation(), (t.key === "ArrowDown" || t.key === "ArrowUp") && e7()) {
				t.preventDefault();
				let n = [...e.querySelectorAll("li[data-note]")], r = n.findIndex((e) => e.contains(document.activeElement)), i = document.activeElement?.dataset.do ?? "go";
				n[r < 0 ? 0 : (r + (t.key === "ArrowDown" ? 1 : -1) + n.length) % n.length]?.querySelector(`[data-do="${i}"]`)?.focus();
			}
		}
	}, h = (t) => {
		e7() && !e.contains(t.target) && !t.target.closest?.(".note-field") && t7(!1);
	};
	return document.addEventListener("pointerdown", h, !0), P(() => {
		document.removeEventListener("pointerdown", h, !0), t7(!1);
	}), (() => {
		var r = Z5(), i = r.firstChild, a = i.firstChild;
		a.nextSibling;
		var s = i.nextSibling, l = s.nextSibling;
		r.$$keydown = m;
		var h = e;
		typeof h == "function" ? Y(h, r) : e = r, i.$$click = () => c(!e7());
		var g = t;
		return typeof g == "function" ? Y(g, i) : t = i, X(a, () => e7() ? "▾" : "▸"), X(i, o, null), X(s, () => n()?.text), l.$$click = () => void u(), X(r, B(H, {
			get when() {
				return e7();
			},
			get children() {
				var e = X5();
				return X(e, B(V, {
					get each() {
						return t1();
					},
					children: (e, t) => (() => {
						var n = $5(), r = n.firstChild, i = r.nextSibling, a = i.firstChild, o = a.nextSibling, s = o.nextSibling, c = i.nextSibling.firstChild, l = c.nextSibling, u = l.nextSibling;
						return X(r, () => t() + 1), X(a, () => W_(e.place), null), X(a, B(H, {
							get when() {
								return _5().has(e.id);
							},
							get children() {
								return Q5();
							}
						}), null), X(o, () => e.quote.slice(0, 160)), X(s, () => e.text), c.$$click = () => void d(e), l.$$click = (t) => f(e, t.currentTarget.closest("li")), u.$$click = () => p(e.id), T((r) => {
							var i = e.id, a = `Go to the passage of note ${t() + 1}`, o = `Edit note ${t() + 1}`, s = `Delete note ${t() + 1}`;
							return i !== r.e && q(n, "data-note", r.e = i), a !== r.t && q(c, "aria-label", r.t = a), o !== r.a && q(l, "aria-label", r.a = o), s !== r.o && q(u, "aria-label", r.o = s), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0
						}), n;
					})()
				})), e;
			}
		}), null), T((e) => {
			var t = e7(), r = `${o()}. ${e7() ? "Hide" : "Show"} the list`, a = !!n()?.err;
			return t !== e.e && q(i, "aria-expanded", e.e = t), r !== e.t && q(i, "aria-label", e.t = r), a !== e.a && s.classList.toggle("err", e.a = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), r;
	})();
}
K(["keydown", "click"]);
// src/web/conversation/Composer.tsx
var i7 = /*#__PURE__*/ G("<div class=composer-queue data-testid=composer-queued>"), a7 = /*#__PURE__*/ G("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), o7 = /*#__PURE__*/ G("<div class=composer-queue data-testid=composer-unsent>"), s7 = /*#__PURE__*/ G("<span class=queue-more data-testid=queued-more>+"), c7 = /*#__PURE__*/ G("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), l7 = /*#__PURE__*/ G("<span class=queue-att role=img data-testid=queued-attachments>"), u7 = /*#__PURE__*/ G("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), d7 = /*#__PURE__*/ G("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), f7 = /*#__PURE__*/ G("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), p7 = /*#__PURE__*/ G("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), m7 = /*#__PURE__*/ G("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), h7 = /*#__PURE__*/ G("<div class=composer-fade aria-hidden=true>"), g7 = /*#__PURE__*/ G("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), _7 = /*#__PURE__*/ G("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), v7 = /*#__PURE__*/ G("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), y7 = /*#__PURE__*/ G("<div class=composer-note data-testid=notes-wait>A command is sent without your <!> for the next prompt"), b7 = /*#__PURE__*/ G("<div class=sr-only aria-live=polite data-testid=attach-live>"), x7 = /*#__PURE__*/ G("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), S7 = /*#__PURE__*/ G("<span class=isl-key aria-hidden=true><kbd>i"), C7 = /*#__PURE__*/ G("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), w7 = /*#__PURE__*/ G("<span class=send-word>"), T7 = /*#__PURE__*/ G("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), E7 = /*#__PURE__*/ G("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), D7 = /*#__PURE__*/ G("<div class=composer data-testid=composer><div class=composer-shelf></div><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), O7 = /*#__PURE__*/ G("<span class=key-hint>+Enter send<!> · Esc leave"), k7 = /*#__PURE__*/ G("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 placeholder=\"Write the next prompt\"aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), A7 = /Mac|iPhone|iPad/.test(navigator.platform);
function j7(e) {
	let t = Et(), n = or();
	return U1(e.session, t), kv(e.session, t, n() === "phone" ? "phone" : "desktop"), i6(t, () => n() === "phone"), e.session.onActivity(o6), L_(e.session.id, t), n() !== "phone" && h1(e.session.id), E(() => a_(e.session.state.index?.protocol)), B(H, {
		get when() {
			return Tb();
		},
		get children() {
			return B(B7, {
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
var M7 = 400, N7 = 2;
function P7(e) {
	let [t, n] = C(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	E(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, M7));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), P(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return E(() => e.onWaiting(i().length)), [B(H, {
		get when() {
			return i().length;
		},
		get children() {
			var e = i7();
			return X(e, B(V, {
				get each() {
					return i().slice(0, N7);
				},
				children: (e, t) => (() => {
					var n = c7(), r = n.firstChild;
					return r.firstChild, X(r, B(H, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = l7();
							return X(t, B(Pc, { size: 11 }), null), X(t, e, null), T(() => q(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), X(r, () => e.preview, null), X(n, B(H, {
						get when() {
							return W(() => t() === 1)() && i().length > N7;
						},
						get children() {
							var e = s7();
							return e.firstChild, X(e, () => i().length - N7, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), B(H, {
		get when() {
			return k1().length;
		},
		get children() {
			var e = o7();
			return X(e, B(V, {
				get each() {
					return k1().slice(-2);
				},
				children: (e) => (() => {
					var t = u7(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return X(n, () => e.reason, null), X(n, (() => {
						var t = W(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), X(n, (() => {
						var t = W(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => j1(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), X(e, B(H, {
				get when() {
					return k1().length > N7;
				},
				get children() {
					var e = a7(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, X(t, () => k1().length - N7, n), e;
				}
			}), null), e;
		}
	})];
}
function F7() {
	return [
		B(H, {
			get when() {
				return C1();
			},
			children: (e) => (() => {
				var t = p7(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return X(i, () => e().mine), X(a, () => e().theirs), o.$$click = () => void Y1(), J(s, "click", X1, !0), t;
			})()
		}),
		B(H, {
			get when() {
				return W(() => !!x1())() && !C1();
			},
			get children() {
				return d7();
			}
		}),
		B(H, {
			get when() {
				return T1();
			},
			get children() {
				var e = f7();
				return X(e, T1), e;
			}
		}),
		B(H, {
			get when() {
				return gv();
			},
			children: (e) => (() => {
				var t = m7(), n = t.firstChild, r = n.nextSibling;
				return X(n, () => e().text), J(r, "click", xv, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function I7(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
var L7 = 280, R7 = (e) => e < 470 ? "s" : e < 620 ? "m" : e < 820 ? "l" : "xl";
function z7(e) {
	let [t, n] = C(!1), r = !1, i = () => {
		r || n(!!e()?.contains(document.activeElement));
	}, a = () => setTimeout(i, 0), o = () => {
		r = !0;
	}, s = () => {
		r = !1, a();
	};
	document.addEventListener("pointerdown", o, !0), document.addEventListener("pointerup", s, !0), document.addEventListener("pointercancel", s, !0), P(() => {
		document.removeEventListener("pointerdown", o, !0), document.removeEventListener("pointerup", s, !0), document.removeEventListener("pointercancel", s, !0);
	});
	let c = () => !!_1() || l_() > 0 || e0();
	return {
		open: D((e) => y1() || B1() && c() || e && (t() || Ov() || !!Ev() || An()), !1),
		onFocusIn: () => n(!0),
		onFocusOut: a
	};
}
function B7(e) {
	let [t, n] = C(0), r, i, a = () => B1(), o = z7(() => r), s = () => !e.phone && o.open(), [c, l] = C(window.innerWidth), u = () => {
		l(window.innerWidth), queueMicrotask(p);
	};
	e.phone || (window.addEventListener("resize", u), P(() => window.removeEventListener("resize", u)));
	let d = () => R7(c() - (rn() ? L7 : 0)), f = () => Pv() || !!e.session.state.index?.working || t() > 0, p = () => {
		if (!i) return;
		let t;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, n = r?.querySelector(".composer-tray")?.offsetHeight ?? 0, a = r ? r.offsetHeight - i.offsetHeight : 0;
			t = Math.max(36, Math.min(e * .4 - n, e * 2 / 3 - a));
		} else t = window.innerHeight / 3;
		i.style.height = "auto", i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	E(() => {
		e.phone && P(I7(() => queueMicrotask(p)));
	}), E(() => {
		_1(), y1(), l_(), s(), d(), queueMicrotask(p);
	}), E(() => {
		Pv() || Cv(!1);
	}), E(() => {
		Mv() || (Tv(null), Dv(null));
	});
	let m = 0, h = new ResizeObserver(() => {
		r && !e.phone && r.offsetWidth !== m && (m = r.offsetWidth, p());
		let t = r ? r.offsetHeight + (e.phone ? 0 : parseFloat(getComputedStyle(r).bottom) || 0) : 0;
		document.documentElement.style.setProperty("--composer-h", `${t}px`), xn() && Xn();
	});
	N(() => h.observe(r)), P(() => {
		h.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let g = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		b6(i.value, e);
	}, _ = (e) => {
		o0(e.text, e.caret), p(), g();
	}, v = (e) => {
		if (!i) return;
		let t = T6(i.value, e);
		t && _(t);
	}, y = rb();
	E(() => y.changed(_1()));
	let b = (e) => {
		if (!i) return;
		g();
		let t = c6().findIndex((t) => N3(t) === e), n = i.value, r = y.composing(), a = t < 0 ? void 0 : T6(n, t);
		if (!a) return;
		y.drop(), _(a);
		let o = a.caret - e.length;
		r && y.arm({
			before: n,
			edit: a,
			from: o,
			typed: n.slice(o, n.length - (a.text.length - a.caret))
		});
	}, x = {
		start: () => y.start(),
		end: (e) => {
			let t = i && y.end(i.value, e.data);
			t && _(t);
		},
		input: (e) => y.input(i.value, e.inputType ?? ""),
		blur: () => y.blur()
	}, S = () => e.phone && d6() === "word", w = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), D = (e) => {
		if (!e.isComposing) {
			if (P2(e)) e.preventDefault(), e.stopPropagation(), zv();
			else {
				if (!e.altKey && !e.metaKey && !e.ctrlKey) {
					let t = w6(e.key, e.shiftKey);
					if (t) {
						e.preventDefault(), t === "close" && e.stopPropagation(), t === "choose" && v();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), J1(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), i0("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), V1() && i0("steer"));
			}
		}
	}, O = async (t) => {
		y.drop(), await i0(t), !e.phone || T1() || _1() || l_() || n0() || (i?.blur(), Xn());
	};
	E(() => {
		let e = n0();
		e && (d_() || !e0() || !a() ? r0(null) : u_() || (r0(null), queueMicrotask(() => void O(e))));
	});
	let k = () => a() ? $1() : null, A = (t) => {
		if (e.phone || !s_()) return;
		let n = Cb(t.clipboardData);
		n && (t.preventDefault(), D_(n, { pasted: !0 }));
	}, j = A7 ? "⌘" : "Ctrl", M = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", F = () => a() ? x6(_1()) : null, I = () => !!F()?.entry, ee = () => n0() ? e.phone ? "Waiting…" : "Sending when uploaded…" : I() ? "Run" : t() ? "Queue" : "Send", L = () => u6() && !f6();
	return [B(H, {
		get when() {
			return !e.phone;
		},
		get children() {
			return h7();
		}
	}), (() => {
		var c = D7(), l = c.firstChild, u = l.nextSibling, m = u.firstChild, h = m.nextSibling;
		c.$$mousedown = (t) => {
			!e.phone && a() && t.target === t.currentTarget && (t.preventDefault(), i?.focus());
		}, J(c, "focusout", o.onFocusOut, !0), J(c, "focusin", o.onFocusIn, !0);
		var _ = r;
		return typeof _ == "function" ? Y(_, c) : r = c, X(l, B(F7, {}), null), X(l, B(H, {
			get when() {
				return W(() => !(!F() || F().entry))() && !L();
			},
			get children() {
				var e = g7(), t = e.firstChild;
				return t.firstChild, X(t, () => F().name, null), e;
			}
		}), null), X(l, B(H, {
			get when() {
				return W(() => !!(e.phone && y1() && I()))() && !L();
			},
			get children() {
				var e = _7();
				return X(e, () => F().entry.description), e;
			}
		}), null), X(l, B(P7, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), null), X(l, B(H, {
			get when() {
				return !e.phone;
			},
			get children() {
				return B(n7, {});
			}
		}), null), X(l, B(H, {
			get when() {
				return a();
			},
			get children() {
				return [
					B(_b, {}),
					B(H, {
						get when() {
							return k();
						},
						get children() {
							var e = v7();
							return X(e, k), e;
						}
					}),
					B(H, {
						get when() {
							return t0();
						},
						get children() {
							var e = y7(), t = e.firstChild.nextSibling;
							return t.nextSibling, X(e, (() => {
								var e = W(() => t1().length === 1);
								return () => e() ? "note, which waits" : `${t1().length} notes, which wait`;
							})(), t), e;
						}
					}),
					B(H, {
						get when() {
							return l_();
						},
						get children() {
							return B(gb, { onEmpty: () => i?.focus() });
						}
					})
				];
			}
		}), null), X(c, B(H, {
			get when() {
				return a();
			},
			get children() {
				return [
					B(V7, {
						get phone() {
							return e.phone;
						},
						grow: p,
						onKey: D,
						sync: g,
						nav: w,
						onPaste: A,
						setRef: (e) => {
							i = e;
						},
						composition: x,
						get children() {
							return B(H, {
								get when() {
									return W(() => !!u6())() && S();
								},
								get children() {
									return B(tb, { onChoose: b });
								}
							});
						}
					}),
					B(H, {
						get when() {
							return W(() => !!u6())() && !S();
						},
						get children() {
							return B(X6, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: v
							});
						}
					}),
					B(Z6, {}),
					(() => {
						var e = b7();
						return X(e, Gg), e;
					})()
				];
			}
		}), u), X(m, B(H, {
			get when() {
				return W(() => !(e.phone || !a()))() && s_();
			},
			get children() {
				return B(xb, { phone: !1 });
			}
		}), null), X(m, B(H, {
			get when() {
				return Mv();
			},
			get children() {
				return [B(v4, { get short() {
					return e.phone || !s() || d() === "s" || d() === "m";
				} }), B(y4, {})];
			}
		}), null), X(m, B(H, {
			get when() {
				return !e.phone;
			},
			get children() {
				return B(ux, {
					get session() {
						return e.session;
					},
					inline: !0
				});
			}
		}), null), X(h, B(H, {
			get when() {
				return W(() => !!a())() && y1();
			},
			get children() {
				return B(H, {
					get when() {
						return I();
					},
					get fallback() {
						return (() => {
							var t = O7(), n = t.firstChild, r = n.nextSibling;
							return r.nextSibling, X(t, j, n), X(t, () => V1() && (e.phone || f()) ? " · Alt+Enter steer" : "", r), t;
						})();
					},
					get children() {
						var e = x7(), t = e.firstChild;
						return t.firstChild, t.nextSibling, X(t, () => F().name, null), X(e, () => F().entry.description, null), e;
					}
				});
			}
		})), X(u, B(H, {
			get when() {
				return W(() => !e.phone)() && a();
			},
			get children() {
				return S7();
			}
		}), null), X(u, B(H, {
			get when() {
				return !e.phone;
			},
			get children() {
				return B(rx, {
					get session() {
						return e.session;
					},
					get model() {
						return !Mv();
					}
				});
			}
		}), null), X(u, B(H, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return B(w4, {
					isMac: A7,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), X(u, B(H, {
			get when() {
				return a();
			},
			get children() {
				return [
					B(H, {
						get when() {
							return W(() => !!V1())() && (e.phone || f());
						},
						get children() {
							var e = C7();
							return e.$$click = () => void O("steer"), e.$$mousedown = (e) => e.preventDefault(), T((t) => {
								var n = D1() || !e0() || !!k(), r = k() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && q(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var n = T7();
						return n.$$click = () => void O("submit"), n.$$mousedown = (e) => e.preventDefault(), X(n, B(H, {
							get when() {
								return !e.phone;
							},
							get fallback() {
								return ee();
							},
							get children() {
								return [(() => {
									var e = w7();
									return X(e, ee), T(() => e.classList.toggle("plain", ee() === "Send")), e;
								})(), B(wc, {})];
							}
						})), T((e) => {
							var r = k() ?? (n0() ? "Sends once the attachments are uploaded" : I() ? `Run /${F().name} (${j}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${j}+Enter)` : `Send (${j}+Enter)`), i = n0() ? "Sending when uploaded" : I() ? `Run /${F().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = n0() ? "" : void 0, s = k() ? "composer-blocked" : void 0, c = D1() || !e0() || !!k();
							return r !== e.e && q(n, "title", e.e = r), i !== e.t && q(n, "aria-label", e.t = i), a !== e.a && q(n, "data-waiting", e.a = a), o !== e.o && q(n, "data-armed", e.o = o), s !== e.i && q(n, "aria-describedby", e.i = s), c !== e.n && (n.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), n;
					})(),
					B(H, {
						get when() {
							return n0();
						},
						get children() {
							var e = E7();
							return e.$$click = () => r0(null), e.$$mousedown = (e) => e.preventDefault(), X(e, B(Ic, { size: 12 })), e;
						}
					})
				];
			}
		}), null), X(c, B(H, {
			get when() {
				return W(() => !!Mv())() && wv();
			},
			keyed: !0,
			children: (e) => B(M4, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: r,
				get children() {
					return B(H, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return B(s3, {});
						},
						get children() {
							return B(V4, {});
						}
					});
				}
			})
		}), null), X(c, B(H, {
			get when() {
				return W(() => !!Mv())() && Ev();
			},
			keyed: !0,
			children: (e) => B(U4, { get title() {
				return M();
			} })
		}), null), T((t) => {
			var n = !e.phone, r = !!s(), i = !(e.phone || d() !== "s"), o = !(e.phone || d() !== "s" && d() !== "m"), l = !(e.phone || d() !== "xl"), f = !!y1(), p = !!D1(), m = !!e.phone, h = !a(), g = !!(Ov() || u6()), _ = !!(a() && l_() > 0), v = !!(Mv() || !e.phone && a() && s_());
			return n !== t.e && c.classList.toggle("island", t.e = n), r !== t.t && c.classList.toggle("open", t.t = r), i !== t.a && c.classList.toggle("isl-s", t.a = i), o !== t.o && c.classList.toggle("isl-m", t.o = o), l !== t.i && c.classList.toggle("isl-xl", t.i = l), f !== t.n && c.classList.toggle("focused", t.n = f), p !== t.s && c.classList.toggle("sending", t.s = p), m !== t.h && c.classList.toggle("phone", t.h = m), h !== t.r && c.classList.toggle("no-field", t.r = h), g !== t.d && c.classList.toggle("pop-open", t.d = g), _ !== t.l && c.classList.toggle("has-att", t.l = _), v !== t.u && u.classList.toggle("has-tools", t.u = v), t;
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
			u: void 0
		}), c;
	})()];
}
function V7(e) {
	let t;
	return N(() => {
		e.setRef(t), R1(t), P(s0()), P(() => {
			R1(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = k7(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		X(r, B(H, {
			get when() {
				return W(() => !!e.phone)() && s_();
			},
			get children() {
				return B(xb, { phone: !0 });
			}
		})), J(i, "compositionend", e.composition.end), J(i, "compositionstart", e.composition.start), J(i, "click", e.sync, !0), i.$$keyup = (t) => {
			(!e.nav.has(t.key) || t.key.startsWith("Arrow") && y6()) && e.sync();
		}, J(i, "paste", e.onPaste), J(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			e.composition.blur(), b1(!1), e.sync(), J1();
		}), i.addEventListener("focus", () => {
			b1(!0), q1(), a6(), e.sync();
		}), i.$$input = (t) => {
			e.composition.input(t), v1(t.currentTarget.value), e.grow(), e.sync();
		};
		var o = t;
		return typeof o == "function" ? Y(o, i) : t = i, q(i, "spellcheck", !1), X(n, () => e.children, a), X(a, B(H, {
			get when() {
				return e.phone;
			},
			get children() {
				return [B(H, {
					get when() {
						return W(() => !!Mv())() && !y1();
					},
					get children() {
						return B(b4, {});
					}
				}), B(w4, {
					isMac: A7,
					phone: !0
				})];
			}
		})), T((e) => {
			var t = Mv() ? "combobox" : void 0, n = Mv() ? "true" : void 0, r = Mv() ? "list" : void 0, a = Mv() ? u6() ? "true" : "false" : void 0, o = Mv() ? B6 : void 0, s = v6() === void 0 ? void 0 : V6(v6());
			return t !== e.e && q(i, "role", e.e = t), n !== e.t && q(i, "aria-multiline", e.t = n), r !== e.a && q(i, "aria-autocomplete", e.a = r), a !== e.o && q(i, "aria-expanded", e.o = a), o !== e.i && q(i, "aria-controls", e.i = o), s !== e.n && q(i, "aria-activedescendant", e.n = s), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0
		}), T(() => i.value = _1()), n;
	})();
}
K([
	"mousedown",
	"click",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var H7 = /*#__PURE__*/ G("<div class=files-edge data-testid=files-edge>"), U7 = /*#__PURE__*/ G("<button type=button class=fp-review data-testid=files-review title=\"Review every change of the session\">Review changes"), W7 = /*#__PURE__*/ G("<ul>"), G7 = /*#__PURE__*/ G("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), K7 = /*#__PURE__*/ G("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), q7 = /*#__PURE__*/ G("<span class=fp-nomd>not Markdown"), J7 = /*#__PURE__*/ G("<button type=button class=fp-diff data-testid=files-diff>Diff"), Y7 = /*#__PURE__*/ G("<li class=fp-row><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function X7(e, t) {
	let n = Et(), r = e.useTurn(t), [i] = k(() => {
		let e = r();
		return e.state === "data" && gr() ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => Cr.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = wr((await Fr(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function Z7(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = D(() => Sr(t(), Cn(), _r())), i = X7(e.session, Cn), a = () => t()?.files.length ?? 0;
	E(() => {
		zn().classList.toggle("files-visible", gr());
	});
	let o = () => yi(e.session.state), s = () => _r() ? "s" : `t:${Cn()}`, c = (e) => {
		lr() && _n(!1), bi({
			scope: e ? s() : "s",
			...e ? { path: e } : {}
		});
	}, l = (e) => {
		if (o() && !e.isMarkdown) return c(e.path);
		br(s()), Tr(e.path);
	};
	return B(H, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = H7();
				return J(e, "mouseleave", hr), J(e, "mouseenter", mr), e;
			})(), (() => {
				var e = G7(), t = e.firstChild.firstChild, a = t.nextSibling, s = a.nextSibling;
				return J(e, "mouseleave", hr), J(e, "mouseenter", mr), X(t, (() => {
					var e = W(() => !!_r());
					return () => e() ? "All edited files" : `Edited in turn ${Cn()}`;
				})()), a.$$click = () => vr(!_r()), J(s, "click", vn, !0), X(e, B(H, {
					get when() {
						return o();
					},
					get children() {
						var e = U7();
						return e.$$click = () => c(), e;
					}
				}), null), X(e, B(H, {
					get when() {
						return r().length;
					},
					get fallback() {
						return K7();
					},
					get children() {
						var e = W7();
						return X(e, B(V, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = Y7(), r = t.firstChild, a = r.firstChild, s = a.nextSibling;
								return r.$$click = () => l(e), X(a, () => xr(n(), e.path)), X(s, B(H, {
									get when() {
										return !_r();
									},
									get fallback() {
										return [
											W(() => e.edits),
											"x, turn",
											W(() => e.turns.length > 1 ? "s" : ""),
											" ",
											W(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), X(s, B(H, {
									get when() {
										return W(() => !e.isMarkdown)() && !o();
									},
									get children() {
										return q7();
									}
								}), null), X(t, B(H, {
									get when() {
										return o();
									},
									get children() {
										var t = J7();
										return t.$$click = () => c(e.path), T((r) => {
											var i = `Diff of ${xr(n(), e.path)}`, a = _r() ? "Its change over the session" : `Its change in turn ${Cn()}`;
											return i !== r.e && q(t, "aria-label", r.e = i), a !== r.t && q(t, "title", r.t = a), r;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), T((t) => {
									var n = Z() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && q(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), T((t) => {
					var n = !!gr(), r = !!gn(), i = !gr(), o = !!_r(), c = !!gn();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && q(e, "aria-hidden", t.a = i), o !== t.o && a.classList.toggle("active", t.o = o), c !== t.i && s.classList.toggle("active", t.i = c), t;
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
K(["click"]);
// src/web/conversation/FileView.tsx
var Q7 = /*#__PURE__*/ G("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), $7 = /*#__PURE__*/ G("<div class=\"rv-seg fv-switch\"role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=true data-testid=fv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=false data-testid=fv-diff>Diff"), e9 = /*#__PURE__*/ G("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function t9(e) {
	let t = Et(), n, r, [i, a] = C(null), [o, s] = C(null), c = 0, l = 0;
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
		let e = Z();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), N(() => {
		P(e.session.onFile((e) => {
			let t = Z();
			t && e.path === t && u(t);
		})), P(Dr());
	});
	let d = e.session.state.status;
	E(() => {
		let t = e.session.state.status, n = Z();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), E(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Zl(e, { demote: !1 }).then(async (e) => {
			t === c && (await ou(r, e), t === c && (nl(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), N(() => {
		let e = (e) => {
			if (!Z() || mn() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), Er();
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
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	let f = () => e.session.state.index?.meta?.workspace;
	return (() => {
		var t = Q7(), i = t.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
		t.addEventListener("wheel", (e) => e.stopPropagation());
		var u = n;
		typeof u == "function" ? Y(u, t) : n = t, J(a, "click", Er, !0), X(s, (() => {
			var e = W(() => !!Z());
			return () => e() ? xr(f(), Z()) : "";
		})()), X(i, B(H, {
			get when() {
				return W(() => !!yi(e.session.state))() && Z();
			},
			children: (e) => (() => {
				var t = $7(), n = t.firstChild.nextSibling;
				return n.$$click = () => bi({
					scope: yr(),
					path: e(),
					fromFile: !0
				}), t;
			})()
		}), null), X(t, B(H, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = e9(), n = t.firstChild;
				return X(t, e, n), X(n, Z), t;
			})()
		}), c);
		var d = r;
		return typeof d == "function" ? Y(d, l) : r = l, T((e) => {
			var n = !!Z(), r = !Z(), i = Z() ?? "";
			return n !== e.e && t.classList.toggle("open", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && q(s, "title", e.a = i), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), t;
	})();
}
K(["click"]);
// src/web/conversation/review/goto.ts
async function n9(e, t, n) {
	Si(), await Q(() => !hi(), 2e3), e.ensureLoaded(t), Yn(t, { align: "start" });
	let r = await Q(() => {
		let n = e.state.turns[t];
		return n?.state === "data" ? n : null;
	}, 4e3);
	if (!r) return;
	for (let e of r.turn.items) e.kind === "tools" && e.calls.some((e) => e.id === n) && (dn(`g:${e.calls[0].id}`, !0), dn(`c:${n}`, !0));
	let i = await Q(() => document.querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3);
	i && (await ta(i), $n(), window.scrollBy({
		top: i.getBoundingClientRect().top - Qi() - 8,
		behavior: "instant"
	}), i.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/review/FileList.tsx
var r9 = /*#__PURE__*/ G("<div class=\"rv-note rv-dim\"data-testid=rv-list-cut>Showing <!> of <!> files: not all are listed."), i9 = /*#__PURE__*/ G("<nav class=rv-list aria-label=\"Changed files\"data-testid=rv-list><ul>"), a9 = /*#__PURE__*/ G("<span class=add>+"), o9 = /*#__PURE__*/ G("<span class=del>−"), s9 = /*#__PURE__*/ G("<li><button type=button class=rv-li data-testid=rv-li><span class=rv-li-path><span class=rv-li-dir></span><span class=rv-li-name></span></span><span class=rv-li-counts></span><span class=rv-tick aria-hidden=true>"), c9 = /*#__PURE__*/ G("<span class=rv-dim> edit<!> · turn<!> ");
function l9(e) {
	return (() => {
		var t = i9(), n = t.firstChild;
		return X(t, B(H, {
			get when() {
				return e.truncated;
			},
			get children() {
				var t = r9(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
				return r.nextSibling, X(t, () => e.files.length.toLocaleString("en-US"), n), X(t, () => (e.total ?? 0).toLocaleString("en-US"), r), t;
			}
		}), n), X(n, B(V, {
			get each() {
				return e.files;
			},
			children: (t) => {
				let [n, r] = Lu(e.shown(t.path)), i = () => t.add !== void 0 && t.add >= 0;
				return (() => {
					var a = s9(), o = a.firstChild, s = o.firstChild, c = s.firstChild, l = c.nextSibling, u = s.nextSibling, d = u.nextSibling;
					return o.$$click = () => e.onPick(t.path), X(o, B(ef, { get status() {
						return t.status;
					} }), s), X(c, n), X(l, r), X(u, B(H, {
						get when() {
							return i();
						},
						get fallback() {
							return B(H, {
								get when() {
									return t.edits;
								},
								children: (e) => (() => {
									var n = c9(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling.nextSibling;
									return a.nextSibling, X(n, e, r), X(n, () => e() === 1 ? "" : "s", i), X(n, () => t.turns.length === 1 ? "" : "s", a), X(n, () => t.turns.join(", "), null), n;
								})()
							});
						},
						get children() {
							return [
								(() => {
									var e = a9();
									return e.firstChild, X(e, () => t.add, null), e;
								})(),
								" ",
								(() => {
									var e = o9();
									return e.firstChild, X(e, () => t.del ?? 0, null), e;
								})()
							];
						}
					})), X(d, () => e.viewed(t.path) ? "✓" : ""), T((n) => {
						var r = e.current === t.path, a = !!e.viewed(t.path), s = t.path, c = e.current === t.path ? "true" : void 0, l = `${e.shown(t.path)}, ${t.status ? zu[t.status] : "changed"}${i() ? `, ${t.add} added, ${t.del ?? 0} removed` : ""}${e.viewed(t.path) ? ", viewed" : ""}`;
						return r !== n.e && o.classList.toggle("current", n.e = r), a !== n.t && o.classList.toggle("viewed", n.t = a), s !== n.a && q(o, "data-path", n.a = s), c !== n.o && q(o, "aria-current", n.o = c), l !== n.i && q(o, "aria-label", n.i = l), n;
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
K(["click"]);
// src/web/conversation/review/live.ts
var u9 = 300;
function d9(e, t) {
	let n = e.state.turns[t];
	if (n?.state !== "data") return "";
	let r = [];
	for (let e of n.turn.items) if (e.kind === "tools") for (let t of e.calls) (t.change || t.status !== "running") && r.push(`${t.id}:${t.change?.ref ?? t.status}`);
	return r.join(",");
}
var f9 = (e) => {
	let t = e.state.index?.turns.at(-1);
	return t && !t.sealed ? t.n : null;
};
function p9(e, t) {
	return x((n) => {
		let r = pi(e.key), i = mi(e.key), a = fi(e.key), o, s = (e) => {
			clearTimeout(o), o = setTimeout(e, u9);
		};
		if (r !== null) E(M(() => f9(t) === r ? d9(t, r) : null, (t, n) => {
			t !== null && n !== void 0 && t !== n && s(() => void e.refresh());
		})), E(M(() => t.state.index?.turns[r - 1]?.sealed, (t, n) => {
			t && n === !1 && (clearTimeout(o), e.refresh());
		}));
		else if (a) E(M(() => {
			let e = t.agents.state.agents[a];
			return e ? `${e.edits ?? 0}/${e.sealed}/${e.runs}` : "";
		}, (t, n) => {
			n !== void 0 && t !== n && s(() => void e.refresh());
		}));
		else if (e.key === "s") E(M(() => (t.state.index?.files ?? []).map((e) => `${e.path}\n${e.edits}\n${e.turns.join(",")}`), (t, n) => {
			if (!n) return;
			let r = new Set(n), i = t.filter((e) => !r.has(e)).map((e) => e.split("\n")[0]);
			(i.length || t.length !== n.length) && e.refreshFiles(i);
		})), E(M(() => {
			let e = f9(t);
			return e === null ? null : d9(t, e);
		}, (t, n) => {
			t !== null && n != null && t !== n && s(() => void e.refresh());
		}));
		else if (i) {
			let r = t.onWorktree(() => s(() => void e.refresh()));
			E(M(() => t.state.status, (t, n) => {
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
			clearTimeout(o), n();
		};
	});
}
// src/web/conversation/review/keys.ts
var m9 = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function h9(e) {
	let t = (t) => {
		if (t.isComposing || mn() || l0() || Ov() || m9(t.target)) return;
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
			case "m":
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
// src/web/conversation/review/agents.ts
function g9(e, t) {
	if (!e.agents.on()) return [];
	let n = e.agents.state, r = /* @__PURE__ */ new Set(), i = e.state.turns[t];
	if (i?.state === "data") {
		for (let e of i.turn.items) if (e.kind === "tools") for (let t of e.calls) t.agent && r.add(t.agent);
	}
	for (let e of n.order) n.agents[e]?.turn === t && r.add(e);
	return [...r].map((e) => n.agents[e]).filter((e) => !!e && (e.edits ?? 0) > 0).sort((e, t) => e.startedAt - t.startedAt).map((e) => e.id);
}
var _9 = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]);
function v9(e, t, n, r) {
	let i = D(() => {
		let n = t(), r = n ? pi(n) : null;
		return r === null ? [] : g9(e, r);
	}, [], { equals: _9 }), a = /* @__PURE__ */ new Map(), [o, s] = C([]);
	return E(M(i, (t) => {
		for (let [e, n] of a) t.includes(e) || (n.stop(), a.delete(e));
		for (let i of t) {
			if (a.has(i)) continue;
			let t = Sd(`a:${i}`, {
				session: e,
				client: n,
				onChange: r
			});
			t.refresh();
			let o = p9(t, e);
			a.set(i, {
				model: t,
				stop: () => {
					o(), t.dispose();
				}
			});
		}
		s(t.map((e) => ({
			id: e,
			model: a.get(e).model
		})));
	})), P(() => {
		for (let e of a.values()) e.stop();
		a.clear();
	}), o;
}
var y9 = (e) => e ? `${e.type}${e.description ? `: ${e.description}` : ""}` : "Agent";
function b9(e) {
	let t = {
		files: 0,
		add: 0,
		del: 0,
		known: 0,
		viewed: 0
	};
	for (let n of e) for (let e of n.files) {
		t.files++;
		let r = n.model?.file(e.path), i = r?.state === "ready" ? r.data.add : e.add, a = r?.state === "ready" ? r.data.del : e.del;
		i !== void 0 && i >= 0 && (t.add += i, t.del += a ?? 0, t.known++), n.key && r?.state === "ready" && Bi(Ii(n.key, e.path), r.data.sig) && t.viewed++;
	}
	return t;
}
var x9 = (e, t, n, r) => [{
	model: e,
	key: t,
	files: n
}, ...r.map((e) => ({
	model: e.model,
	key: e.model.key,
	files: e.model.list().files
}))], S9 = /*#__PURE__*/ G("<button type=button class=rv-icon data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), C9 = /*#__PURE__*/ G("<button type=button class=rv-icon data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), w9 = /*#__PURE__*/ G("<span class=add>+"), T9 = /*#__PURE__*/ G("<span class=del>−"), E9 = /*#__PURE__*/ G("<button type=button class=rv-btn data-testid=rv-list-btn title=\"Files (t)\">Files"), D9 = /*#__PURE__*/ G("<div class=rv-seg role=group aria-label=\"Diff view\"><button type=button class=rv-seg-btn data-testid=rv-unified>Unified</button><button type=button class=rv-seg-btn data-testid=rv-split>Split"), O9 = /*#__PURE__*/ G("<span class=\"rv-dim rv-ago\"data-testid=rv-ago>"), k9 = /*#__PURE__*/ G("<button type=button class=rv-btn data-testid=rv-refresh title=\"Refresh (r)\">"), A9 = /*#__PURE__*/ G("<div class=rv-dropdown data-testid=rv-dropdown>"), j9 = /*#__PURE__*/ G("<div class=rv-side>"), M9 = /*#__PURE__*/ G("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), N9 = /*#__PURE__*/ G("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), P9 = /*#__PURE__*/ G("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), F9 = /*#__PURE__*/ G("<div class=\"rv-note rv-err\"data-testid=rv-refresh-failed> <button type=button class=rv-btn>Retry"), I9 = /*#__PURE__*/ G("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), L9 = /*#__PURE__*/ G("<div class=review-view data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rv-bar data-testid=rv-bar><div class=rv-bar-row><button type=button class=\"btn btn-text\"data-testid=review-back title=\"Back to the conversation (Esc)\">← Conversation</button><h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: </h2><div class=\"rv-seg rv-scopes\"role=group aria-label=Scope><span class=rv-turn-step><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button></span><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><span class=rv-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></span><span class=rv-spacer></span></div></div><div class=rv-body><div class=rv-col data-testid=rv-col><div class=rv-files></div></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), R9 = /*#__PURE__*/ G("<div class=rv-seg role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=false data-testid=rv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=true data-testid=rv-diff>Diff"), z9 = /*#__PURE__*/ G("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), B9 = /*#__PURE__*/ G("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable> <button type=button class=rv-btn>Retry"), V9 = /*#__PURE__*/ G("<div class=\"rv-note rv-dim\">Loading…"), H9 = /*#__PURE__*/ G("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), U9 = 900, W9 = 1e3, G9 = 1500;
function K9(e) {
	let t = yu(Et()), n, r, i, a, [o, s] = C(null), [c, l] = C(), [u, d] = C(0), [f, p] = C(1200), [m, h] = C(!1), [g, _] = C(""), [v, y] = C(Date.now()), [b, x] = C(!1), [S, w] = C(48), O = hi, k = () => O()?.scope ?? null, A = () => e.session.state.index?.meta?.workspace, F = () => o()?.list() ?? {
		state: "loading",
		files: []
	}, I = () => F().files, ee = D(() => I().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), L = (e) => I().find((t) => t.path === e) ?? { path: e }, te = () => u() >= U9, ne = () => ri() === "split" && te() ? "split" : "unified", R = () => f() < W9, re = () => Mi() && !R(), ie = () => {
		let e = k();
		return e ? mi(e) : null;
	}, ae = (e) => ie() ? e : xr(A(), e), oe = (e) => ie() ? `${F().root ?? ""}/${e}` : e, se = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), ce = () => n.getBoundingClientRect().top + r.getBoundingClientRect().height, le = () => [...i.querySelectorAll(".rv-files section.rv-file")], ue = (e) => le().find((t) => t.dataset.path === e), de = null, z = 0, fe = 0;
	function pe() {
		let e = ce();
		for (let t of le()) {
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
	function me(e) {
		let t = ue(e.path);
		if (!t) return;
		if (e.old === void 0 && e.new === void 0) return t;
		let n = `tr.dl${e.old === void 0 ? "" : `[data-old="${e.old}"]`}${e.new === void 0 ? "" : `[data-new="${e.new}"]`}`;
		return t.querySelector(n) ?? t;
	}
	function he() {
		if (!de || performance.now() > fe) {
			de = null;
			return;
		}
		let e = me(de);
		if (!e) return;
		let t = e.matches("section") && (de.old !== void 0 || de.new !== void 0) ? 0 : de.offset, r = e.getBoundingClientRect().top - ce() - t;
		Math.abs(r) >= 1 && (n.scrollTop += r);
	}
	function ge(e) {
		(!de || performance.now() > fe) && (de = pe()), fe = performance.now() + G9, e?.(), queueMicrotask(he), requestAnimationFrame(he);
	}
	let _e = () => {
		de = null, z++;
	}, ve = /* @__PURE__ */ new Set(), ye, be = (e) => {
		ve.add(e), clearTimeout(ye), ye = setTimeout(() => {
			let e = ve.size;
			ve = /* @__PURE__ */ new Set(), _(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, xe = (e) => {
		ge(), be(e);
	}, Se = null;
	E(() => {
		let e = o(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = Se?.m === e ? Se.files : null;
		if (Se = {
			m: e,
			files: t.files
		}, n) for (let e of ku(n, t.files)) be(e);
	}), E(M(k, (r) => {
		if (j(o)?.dispose(), !r) {
			s(null);
			return;
		}
		let a = Sd(r, {
			session: e.session,
			client: t,
			onChange: xe
		});
		s(a), l(zi(r).current), a.refresh();
		let c = p9(a, e.session);
		P(() => {
			c(), a.dispose();
		});
		let u = j(O);
		Q(() => (a.list().state !== "loading" || a.list().files.length) && i.isConnected, 8e3).then(() => {
			k() === r && (u?.agent ? Oe(u.agent, u.path) : u?.path ? De(u.path) : n.scrollTop = zi(r).scroll);
		});
	})), E(M(() => O()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !O()?.agent && De(e);
	}, { defer: !0 })), E(M(() => O()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && Oe(e, O()?.path);
	}, { defer: !0 }));
	let Ce = v9(e.session, k, t, xe);
	E(M(() => !!O(), (e) => {
		zn().classList.toggle("review-open", e), e && queueMicrotask(() => a?.focus({ preventScroll: !0 }));
	})), P(() => zn().classList.remove("review-open"));
	let we = () => {
		let e = k();
		e && (zi(e).scroll = n.scrollTop);
	};
	N(() => {
		P(Ti());
		let e = new ResizeObserver(() => {
			d(i.clientWidth), p(n.clientWidth);
			let e = r.getBoundingClientRect().height;
			n.style.setProperty("--rv-bar-h", `${e}px`), w(e), he();
		});
		e.observe(i), e.observe(n), e.observe(r);
		let t = new ResizeObserver(() => he());
		t.observe(i.querySelector(".rv-files")), P(() => {
			e.disconnect(), t.disconnect();
		});
		let a = setInterval(() => y(Date.now()), 5e3);
		P(() => clearInterval(a));
	});
	let Te, Ee = /* @__PURE__ */ new Set();
	E(() => {
		if (I(), !O()) return;
		Te?.disconnect(), Ee.clear();
		let e = Math.ceil(S());
		Te = new IntersectionObserver((e) => {
			for (let t of e) {
				let e = t.target.dataset.path;
				!t.isIntersecting && t.boundingClientRect.top < (t.rootBounds?.top ?? 0) ? Ee.add(e) : Ee.delete(e);
			}
			let t = I().map((e) => e.path), n = t[0];
			for (let e of t) Ee.has(e) && (n = e);
			l(n);
			let r = k();
			r && (zi(r).current = n);
		}, {
			root: n,
			rootMargin: `-${e + 2}px 0px 0px 0px`,
			threshold: [0, 1]
		}), queueMicrotask(() => {
			for (let e of i.querySelectorAll(".rv-files .rv-sentinel")) Te.observe(e);
		});
	}), P(() => Te?.disconnect());
	function De(e) {
		_e(), h(!1);
		let t = ++z, r = 0, i = () => {
			if (t !== z) return;
			let a = ue(e);
			if (!a) return r++ < 30 ? requestAnimationFrame(i) : void 0;
			let o = a.getBoundingClientRect().top - ce();
			Math.abs(o) >= 1 && (n.scrollTop += o), l(e), r++ < 20 && setTimeout(i, 50);
		};
		i();
	}
	function Oe(e, t) {
		_e();
		let r = ++z, a = () => {
			let n = i.querySelector(`[data-agent-part="${CSS.escape(e)}"]`);
			return !n || !t ? n : [...n.querySelectorAll("section.rv-file")].find((e) => e.dataset.path === t) ?? null;
		};
		Q(() => (r === z ? a() : null) || (r === z ? null : "gone"), 8e3).then((e) => {
			if (!e || e === "gone" || r !== z) return;
			let t = 0, i = () => {
				if (r !== z) return;
				let e = a();
				if (!e) return;
				let o = e.getBoundingClientRect().top - ce();
				Math.abs(o) >= 1 && (n.scrollTop += o), t++ < 20 && setTimeout(i, 50);
			};
			i();
		});
	}
	function ke() {
		let e = ce() + 2, t = I()[0]?.path;
		for (let n of le()) if (n.getBoundingClientRect().top <= e) t = n.dataset.path;
		else break;
		return t && t !== c() && l(t), t;
	}
	let Ae = () => Math.max(0, I().findIndex((e) => e.path === ke())), je = 0;
	async function Me(e, t) {
		let r = ++je, i = ce(), a = (e) => {
			let t = e.closest("section")?.querySelector(".rv-fhead");
			return e.getBoundingClientRect().top - i - (t?.getBoundingClientRect().height ?? 36);
		}, s = (e) => {
			z++, n.scrollTop += a(e);
			let t = e.closest("section")?.getAttribute("data-path");
			return t && l(t), e;
		}, c = I(), u = t?.closest(".rv-files section.rv-file"), d = u ? Math.max(0, c.findIndex((e) => e.path === u.dataset.path)) : Ae(), f = ue(c[d]?.path ?? ""), p = f ? [...f.querySelectorAll(".diff-hunk-head")] : [], m = t ? p.filter((e) => e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) : [], h = t ? e > 0 ? p.find((e) => t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) : m.at(-2) : e > 0 ? p.find((e) => a(e) > 2) : [...p].reverse().find((e) => a(e) < -2);
		if (h) return s(h);
		for (let t = d + e; t >= 0 && t < c.length; t += e) {
			let i = c[t], a = Ii(k(), i.path);
			(Li(a).collapsed ?? Fu({
				path: i.path,
				status: i.status,
				add: i.add ?? 0,
				del: i.del ?? 0
			})) && Ri(a, { collapsed: !1 }), z++;
			let l = ue(i.path);
			l && (n.scrollTop += l.getBoundingClientRect().top - ce());
			let u = await Q(() => {
				let t = ue(i.path), n = o()?.file(i.path);
				if (!t || !n || n.state === "loading") return null;
				let r = [...t.querySelectorAll(".diff-hunk-head")];
				return r.length ? e > 0 ? r[0] : r.at(-1) : n.state === "ready" && !n.data.net?.hunks.length && !n.data.edits.some((e) => e.hunks.length) ? "none" : null;
			}, 4e3, () => r !== je);
			if (r !== je || !u) return null;
			if (u !== "none") return await new Promise((e) => requestAnimationFrame(e)), s(u);
		}
		return null;
	}
	P(N5({
		step: Me,
		userMoved: _e
	})), N(() => {
		let e;
		E(M(() => !!O(), (t) => {
			e?.(), e = void 0, t && (e = h9({
				close: Si,
				file: (e) => {
					let t = I()[Ae() + e];
					t && De(t.path);
				},
				hunk: (e) => void Me(e),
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
				toggleSplit: () => ge(oi),
				collapseCurrent: () => {
					let e = ke();
					if (!e) return;
					let t = Ii(k(), e), n = I().find((t) => t.path === e), r = Li(t).collapsed ?? Fu({
						path: e,
						status: n?.status,
						add: n?.add ?? 0,
						del: n?.del ?? 0
					});
					Ri(t, { collapsed: !r }), r || De(e);
				},
				toggleAll: () => {
					let e = k(), t = I().some((t) => !(Li(Ii(e, t.path)).collapsed ?? Fu({
						path: t.path,
						status: t.status,
						add: t.add ?? 0,
						del: t.del ?? 0
					})));
					ge(() => {
						for (let n of I()) Ri(Ii(e, n.path), { collapsed: t });
					});
				},
				markViewed: () => {
					let e = ke(), t = e ? o()?.file(e) : void 0;
					if (!e || t?.state !== "ready") return;
					let n = Ii(k(), e);
					Bi(n, t.data.sig) ? (Hi(n, null), Ri(n, { collapsed: !1 })) : (Hi(n, t.data.sig), Ri(n, { collapsed: !0 }), De(e));
				},
				toggleList: () => {
					R() ? h(!m()) : Ni(!Mi());
				},
				switchBase: () => xi({ scope: k() === "g:head" ? "g:branch" : "g:head" }),
				refresh: () => void Ne(),
				userMoved: _e
			}));
		})), P(() => e?.());
	});
	async function Ne() {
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
	let Pe = D(() => b9(x9(o(), k(), I(), Ce()))), Fe = () => {
		let e = F().fetchedAt;
		if (!e) return "";
		let t = Math.max(0, Math.round((v() - e) / 1e3));
		return t < 5 ? "fetched just now" : t < 60 ? `fetched ${t} s ago` : `fetched ${Math.round(t / 60)} min ago`;
	}, Ie = (e) => {
		let t = pi(k());
		if (t === null) return;
		let n = se(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && xi({ scope: `t:${r}` });
	}, Le = () => {
		let e = k();
		return e && pi(e) !== null ? e : `t:${se().at(-1) ?? 1}`;
	}, Re = () => {
		let e = k();
		if (!e) return "";
		let t = pi(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, Be = () => B(l9, {
		get files() {
			return I();
		},
		get current() {
			return c();
		},
		shown: ae,
		onPick: De,
		get total() {
			return F().total;
		},
		get truncated() {
			return !!F().truncated;
		},
		viewed: (e) => {
			let t = o()?.file(e);
			return t?.state === "ready" && Bi(Ii(k(), e), t.data.sig);
		}
	});
	return (() => {
		var t = L9(), s = t.firstChild, c = s.firstChild, l = c.firstChild, u = l.nextSibling;
		u.firstChild;
		var d = u.nextSibling, f = d.firstChild, p = f.firstChild;
		p.firstChild;
		var _ = f.nextSibling, v = _.nextSibling, y = v.nextSibling, x = d.nextSibling, S = x.firstChild, C = S.nextSibling, w = C.firstChild.nextSibling, E = w.nextSibling.nextSibling;
		E.nextSibling, x.nextSibling;
		var D = s.nextSibling, A = D.firstChild, j = A.firstChild, M = D.nextSibling;
		t.$$touchstart = _e, t.addEventListener("wheel", (e) => {
			e.stopPropagation(), _e();
		}), t.addEventListener("scroll", we);
		var N = n;
		typeof N == "function" ? Y(N, t) : n = t;
		var P = r;
		typeof P == "function" ? Y(P, s) : r = s, J(l, "click", Si, !0);
		var ce = a;
		typeof ce == "function" ? Y(ce, u) : a = u, X(u, Re, null), X(c, B(H, {
			get when() {
				return W(() => !!O()?.fromFile)() && O()?.path;
			},
			children: (e) => (() => {
				var t = R9(), n = t.firstChild;
				return n.$$click = () => Ci(e()), t;
			})()
		}), d), p.$$click = () => xi({ scope: Le() }), X(p, () => pi(Le()), null), X(f, B(H, {
			get when() {
				return pi(k() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = S9();
					return e.$$click = () => Ie(-1), T(() => e.disabled = !se().some((e) => e < pi(k()))), e;
				})(), (() => {
					var e = C9();
					return e.$$click = () => Ie(1), T(() => e.disabled = !se().some((e) => e > pi(k()))), e;
				})()];
			}
		}), null), _.$$click = () => xi({ scope: "s" }), v.$$click = () => xi({ scope: "g:head" }), y.$$click = () => xi({ scope: "g:branch" }), X(x, () => Pe().files, S), X(x, () => Pe().files === 1 ? "" : "s", C), X(x, B(H, {
			get when() {
				return Pe().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = w9();
						return e.firstChild, X(e, () => Pe().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = T9();
						return e.firstChild, X(e, () => Pe().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), C), X(C, () => Pe().viewed, w), X(C, () => Pe().files, E), X(c, B(H, {
			get when() {
				return R() || !Mi();
			},
			get children() {
				var e = E9();
				return e.$$click = () => R() ? h(!m()) : Ni(!0), T(() => q(e, "aria-expanded", m())), e;
			}
		}), null), X(c, B(H, {
			get when() {
				return te();
			},
			get children() {
				var e = D9(), t = e.firstChild, n = t.nextSibling;
				return t.$$click = () => {
					ri() !== "unified" && ge(oi);
				}, n.$$click = () => {
					ri() !== "split" && ge(oi);
				}, T((e) => {
					var r = ne() === "unified", i = ne() === "split";
					return r !== e.e && q(t, "aria-pressed", e.e = r), i !== e.t && q(n, "aria-pressed", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), e;
			}
		}), null), X(c, B(H, {
			get when() {
				return ie();
			},
			get children() {
				return [(() => {
					var e = O9();
					return X(e, Fe), e;
				})(), (() => {
					var e = k9();
					return e.$$click = () => void Ne(), X(e, () => b() ? "Refreshing…" : "Refresh"), T(() => e.disabled = b()), e;
				})()];
			}
		}), null), X(s, B(H, {
			get when() {
				return W(() => !!ie())() && F().base;
			},
			children: (e) => (() => {
				var t = z9();
				return t.firstChild, X(t, () => e().label, null), t;
			})()
		}), null), X(s, B(H, {
			get when() {
				return W(() => !!m())() && R();
			},
			get children() {
				var e = A9();
				return e.$$keydown = (e) => {
					e.key === "Escape" && (e.stopPropagation(), h(!1));
				}, X(e, Be), e;
			}
		}), null), X(D, B(H, {
			get when() {
				return re();
			},
			get children() {
				var e = j9();
				return X(e, Be), e;
			}
		}), A);
		var le = i;
		return typeof le == "function" ? Y(le, A) : i = A, X(A, B(ze, { get children() {
			return [
				B(U, {
					get when() {
						return F().state === "unavailable" || F().state === "error" && !I().length;
					},
					get children() {
						var e = M9(), t = e.firstChild, n = t.nextSibling;
						return X(e, (() => {
							var e = W(() => !!F().notServed);
							return () => e() ? "The review is not available through this app version." : F().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void Ne(), e;
					}
				}),
				B(U, {
					get when() {
						return W(() => F().state === "loading")() && !I().length;
					},
					get children() {
						return N9();
					}
				}),
				B(U, {
					get when() {
						return W(() => !I().length)() && !Ce().length;
					},
					get children() {
						var e = P9(), t = e.firstChild.nextSibling;
						return t.nextSibling, X(e, () => Re().toLowerCase(), t), e;
					}
				})
			];
		} }), j), X(A, B(H, {
			get when() {
				return W(() => F().state === "error")() && I().length;
			},
			get children() {
				var e = F9(), t = e.firstChild, n = t.nextSibling;
				return X(e, () => F().message, t), n.$$click = () => void Ne(), e;
			}
		}), j), X(A, B(H, {
			get when() {
				return Ce().length;
			},
			get children() {
				var e = I9(), t = e.firstChild.nextSibling;
				return t.firstChild, X(t, (() => {
					var e = W(() => !!I().length);
					return () => e() ? `${I().length} file${I().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), j), X(j, B(H, {
			get when() {
				return o();
			},
			keyed: !0,
			children: (t) => B(V, {
				get each() {
					return ee();
				},
				children: (r, i) => B(tf, {
					scope: t,
					get scopeKey() {
						return t.key;
					},
					get file() {
						return L(r);
					},
					get index() {
						return i();
					},
					get mode() {
						return ne();
					},
					get shown() {
						return ae(r);
					},
					get absolute() {
						return oe(r);
					},
					scroller: () => n,
					onShowInConversation: (t, n) => void n9(e.session, t, n),
					onOpenTurn: (e, t) => xi({
						scope: `t:${e}`,
						path: t
					}),
					onRendered: he
				})
			})
		})), X(A, B(V, {
			get each() {
				return Ce();
			},
			children: (t) => B(q9, {
				get session() {
					return e.session;
				},
				part: t,
				get mode() {
					return ne();
				},
				shown: ae,
				absolute: oe,
				scroller: () => n,
				onRendered: he
			})
		}), null), X(M, g), T((e) => {
			var n = !Qr(), r = !O(), i = pi(k() ?? "s") !== null, a = k() === "s", o = k() === "g:head", s = k() === "g:branch", c = !!re();
			return n !== e.e && t.classList.toggle("rv-flush", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && q(p, "aria-pressed", e.a = i), a !== e.o && q(_, "aria-pressed", e.o = a), o !== e.i && q(v, "aria-pressed", e.i = o), s !== e.n && q(y, "aria-pressed", e.n = s), c !== e.s && D.classList.toggle("with-list", e.s = c), e;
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
function q9(e) {
	let t = () => e.session.agents.state.agents[e.part.id], n = () => e.part.model.list(), r = () => n().files, i = D(() => r().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), a = (e) => r().find((t) => t.path === e) ?? { path: e }, o = D(() => {
		let t = 0, n = 0;
		for (let i of r()) {
			let r = e.part.model.file(i.path);
			t += r?.state === "ready" ? r.data.add : Math.max(0, i.add ?? 0), n += r?.state === "ready" ? r.data.del : i.del ?? 0;
		}
		return {
			add: t,
			del: n
		};
	});
	return (() => {
		var s = H9(), c = s.firstChild, l = c.firstChild.nextSibling.nextSibling, u = l.firstChild.nextSibling;
		u.nextSibling;
		var d = l.nextSibling;
		return X(c, () => y9(t()), l), X(l, () => r().length, u), X(l, () => r().length === 1 ? "" : "s", null), X(c, B(H, {
			get when() {
				return r().length;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = w9();
						return e.firstChild, X(e, () => o().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = T9();
						return e.firstChild, X(e, () => o().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), d), d.$$click = () => void my(e.session, e.part.id), X(s, B(ze, { get children() {
			return [B(U, {
				get when() {
					return n().state === "unavailable" || n().state === "error" && !r().length;
				},
				get children() {
					var t = B9(), r = t.firstChild, i = r.nextSibling;
					return X(t, (() => {
						var e = W(() => !!n().notServed);
						return () => e() ? "This agent's changes are not available through this app version." : n().message || "The agent's changes could not be loaded.";
					})(), r), i.$$click = () => void e.part.model.refresh(), t;
				}
			}), B(U, {
				get when() {
					return W(() => n().state === "loading")() && !r().length;
				},
				get children() {
					return V9();
				}
			})];
		} }), null), X(s, B(V, {
			get each() {
				return i();
			},
			children: (t, n) => B(tf, {
				get scope() {
					return e.part.model;
				},
				get scopeKey() {
					return e.part.model.key;
				},
				get file() {
					return a(t);
				},
				get index() {
					return n();
				},
				get mode() {
					return e.mode;
				},
				get shown() {
					return e.shown(t);
				},
				get absolute() {
					return e.absolute(t);
				},
				scroller: () => e.scroller(),
				onShowInConversation: (t, n) => void hy(e.session, e.part.id, n),
				onOpenTurn: () => {},
				get onRendered() {
					return e.onRendered;
				}
			})
		}), null), T((n) => {
			var r = e.part.id, i = `Changes by ${y9(t())}`, a = t()?.turn === void 0, o = t()?.turn === void 0 ? "not placed yet" : void 0, c = `Show ${y9(t())} in the conversation`;
			return r !== n.e && q(s, "data-agent-part", n.e = r), i !== n.t && q(s, "aria-label", n.t = i), a !== n.a && (d.disabled = n.a = a), o !== n.o && q(d, "title", n.o = o), c !== n.i && q(d, "aria-label", n.i = c), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), s;
	})();
}
K([
	"touchstart",
	"click",
	"keydown"
]);
var J9 = (e, t, n) => n <= 700 && Math.abs(e) >= 60 && Math.abs(e) >= 1.6 * Math.abs(t), Y9 = ".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer";
function X9(e, t = null, n = Y9) {
	for (let r = e; r && r !== t && r !== document.body; r = r.parentElement) {
		if (r.matches(n)) return !0;
		if (r.scrollWidth > r.clientWidth + 1) {
			let e = getComputedStyle(r).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function Z9() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		!hi() && !Mn() && n && r && r.contains(n) && !X9(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || mn() || Z() || hi() || Mn() || l0() || rn() || Ov() || u6()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x;
		J9(i, r.clientY - n.y, t.timeStamp - n.t) && (i > 0 ? t4() : n4());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/review/phone/swipe.ts
var Q9 = "input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu";
function $9(e, t) {
	let n = null, r = (t) => {
		if (n = null, t.touches.length !== 1) return;
		let r = t.target;
		r && !X9(r, e, Q9) && (n = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, i = (e) => {
		let r = n;
		if (n = null, !r || e.changedTouches.length !== 1 || e.touches.length) return;
		let i = e.changedTouches[0], a = i.clientX - r.x;
		J9(a, i.clientY - r.y, e.timeStamp - r.t) && (a < 0 ? t.next() : t.prev());
	}, a = () => {
		n = null;
	};
	return e.addEventListener("touchstart", r, { passive: !0 }), e.addEventListener("touchend", i, { passive: !0 }), e.addEventListener("touchcancel", a, { passive: !0 }), () => {
		e.removeEventListener("touchstart", r), e.removeEventListener("touchend", i), e.removeEventListener("touchcancel", a);
	};
}
// src/web/conversation/review/phone/ReviewPhone.tsx
var eS = /*#__PURE__*/ G("<h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: "), tS = /*#__PURE__*/ G("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), nS = /*#__PURE__*/ G("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), rS = /*#__PURE__*/ G("<span class=add>+"), iS = /*#__PURE__*/ G("<span class=del>−"), aS = /*#__PURE__*/ G("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), oS = /*#__PURE__*/ G("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), sS = /*#__PURE__*/ G("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), cS = /*#__PURE__*/ G("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), lS = /*#__PURE__*/ G("<button type=button role=menuitem data-testid=rvp-view>"), uS = /*#__PURE__*/ G("<div class=rvp-menu role=menu data-testid=rvp-menu><button type=button role=menuitem data-testid=rvp-copy-path></button><button type=button role=menuitemcheckbox data-testid=rvp-wrap></button><button type=button role=menuitemcheckbox data-testid=rvp-viewed>"), dS = /*#__PURE__*/ G("<div class=rvp-screen data-testid=rvp-file-screen><div class=rvp-bar><div class=rvp-row><button type=button class=rvp-back data-testid=rvp-back-list aria-label=\"Back to the files\">← Files</button><h2 class=rvp-path tabindex=-1 data-testid=rvp-path></h2><button type=button class=rvp-more data-testid=rvp-menu-btn aria-label=\"File actions\"aria-haspopup=menu>⋯</button></div></div><div class=\"rvp-scroll rvp-file\"data-testid=rvp-file></div><div class=rvp-pager role=group aria-label=\"Files and hunks\"data-testid=rvp-pager><button type=button data-testid=rvp-prev aria-label=\"Previous file\">‹ file</button><span class=rvp-pos data-testid=rvp-pos aria-live=polite> / </span><button type=button data-testid=rvp-next aria-label=\"Next file\">file ›</button><span class=rv-spacer></span><button type=button data-testid=rvp-hunk-prev aria-label=\"Previous hunk\">▲</button><button type=button data-testid=rvp-hunk-next aria-label=\"Next hunk\">▼"), fS = /*#__PURE__*/ G("<div class=\"review-view review-phone\"data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rvp-screen data-testid=rvp-list-screen><div class=rvp-bar data-testid=rv-bar><div class=rvp-row><button type=button class=rvp-back data-testid=review-back>← Conversation</button></div><div class=\"rv-seg rvp-scopes\"role=group aria-label=Scope data-testid=rvp-scopes><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><div class=rvp-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></div></div><div class=rvp-scroll data-testid=rvp-list></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), pS = /*#__PURE__*/ G("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), mS = /*#__PURE__*/ G("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable>"), hS = /*#__PURE__*/ G("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), gS = /*#__PURE__*/ G("<span class=rv-counts data-testid=rv-counts><span class=add>+</span> <span class=del>−"), _S = /*#__PURE__*/ G("<span class=rv-dim data-testid=rvp-viewed-mark>✓ viewed"), vS = /*#__PURE__*/ G("<section class=rvp-fbody data-testid=rv-file><div class=rvp-fhead>"), yS = /*#__PURE__*/ G("<span class=rv-marker tabindex=0 data-testid=rv-marker><span class=sr-only>: "), bS = /*#__PURE__*/ G("<div class=rv-note data-testid=rv-loading>Loading…"), xS = /*#__PURE__*/ G("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), SS = 1500, CS = (e) => e.toLocaleString("en-US");
function wS(e) {
	let t = yu(Et()), n, r, i, [a, o] = C(null), [s, c] = C(null), [l, u] = C(null), [d, f] = C(!1), [p, m] = C(null), [h, g] = C(""), [_, v] = C(!1), y = hi, b = () => y()?.scope ?? null, x = () => e.session.state.index?.meta?.workspace, S = () => a()?.list() ?? {
		state: "loading",
		files: []
	}, w = () => S().files, O = () => {
		let e = b();
		return e ? mi(e) : null;
	}, k = (e) => O() ? e : xr(x(), e), A = (e) => O() ? `${S().root ?? ""}/${e}` : e, F = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), I = () => {
		let e = l();
		return e ? z().find((t) => t.id === e)?.model ?? null : a();
	}, ee = () => I()?.key ?? b(), L = () => I()?.list().files ?? [], te = () => L().findIndex((e) => e.path === s()), ne = (e) => L().find((t) => t.path === e) ?? { path: e }, R = null, re = 0;
	function ie() {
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
	function ae() {
		if (!R || performance.now() > re || !r) {
			R = null;
			return;
		}
		let e = R.old === void 0 ? `tr.dl[data-new="${R.new}"]` : `tr.dl[data-old="${R.old}"]`, t = r.querySelector(e);
		if (!t) return;
		let n = t.getBoundingClientRect().top - r.getBoundingClientRect().top - R.offset;
		Math.abs(n) >= 1 && (r.scrollTop += n);
	}
	let oe = () => {
		(!R || performance.now() > re) && (R = ie()), re = performance.now() + SS, queueMicrotask(ae), requestAnimationFrame(ae);
	}, se = /* @__PURE__ */ new Set(), ce, le = (e) => {
		se.add(e), clearTimeout(ce), ce = setTimeout(() => {
			let e = se.size;
			se = /* @__PURE__ */ new Set(), g(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, ue = (e) => {
		e === j(s) && oe(), le(e);
	}, de = null;
	E(() => {
		let e = a(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = de?.m === e ? de.files : null;
		if (de = {
			m: e,
			files: t.files
		}, n) for (let e of ku(n, t.files)) le(e);
	}), P(() => clearTimeout(ce)), E(M(b, (r) => {
		if (j(a)?.dispose(), f(!1), !r) {
			o(null), c(null);
			return;
		}
		let i = Sd(r, {
			session: e.session,
			client: t,
			onChange: ue
		});
		o(i), i.refresh();
		let s = p9(i, e.session);
		P(() => {
			s(), i.dispose();
		});
		let l = j(y), d = zi(r), p = l?.agent ? null : l?.path ?? d.open ?? null;
		m(null), u(null), c(p), l?.agent ? fe(l.agent) : p || requestAnimationFrame(() => {
			n.scrollTop = d.scroll;
		});
	}));
	let z = v9(e.session, b, t, ue);
	function fe(e) {
		c(null), u(null), Q(() => n.querySelector(`[data-agent-part="${CSS.escape(e)}"]`), 8e3).then((e) => {
			e && (n.scrollTop += e.getBoundingClientRect().top - n.getBoundingClientRect().top);
		});
	}
	E(M(() => y()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && fe(e);
	}, { defer: !0 })), E(M(() => y()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !y()?.agent && pe(e);
	}, { defer: !0 })), E(M([s, I], ([e, t]) => {
		let n = j(b);
		n && !j(l) && (zi(n).open = e ?? void 0), e && t && (t.want(e), P(() => t.unwant(e)));
	})), E(M(() => !!y(), (e) => {
		zn().classList.toggle("review-open", e), e && queueMicrotask(() => i?.focus({ preventScroll: !0 }));
	})), P(() => zn().classList.remove("review-open")), N(() => P(Ti())), N(() => {
		let e = (e) => {
			y() && e.key === "Escape" && !l0() && (e.preventDefault(), d() ? f(!1) : s() ? me() : Si());
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	function pe(e, t = null, a = j(l)) {
		let o = b();
		o && !s() && (zi(o).scroll = n.scrollTop), R = null, f(!1), m(t), u(a), c(e), queueMicrotask(() => {
			r && (r.scrollTop = 0), i?.focus({ preventScroll: !0 });
		});
	}
	function me() {
		let e = b(), t = s();
		f(!1), c(null), requestAnimationFrame(() => {
			e && (n.scrollTop = zi(e).scroll), ((t ? n.querySelector(`.rv-li[data-path="${CSS.escape(t)}"]`) : null) ?? i)?.focus({ preventScroll: !0 });
		});
	}
	let he = (e) => {
		let t = L()[te() + e];
		t && pe(t.path, e > 0 ? "next" : "prev");
	};
	function ge(e) {
		if (!r) return;
		let t = r.getBoundingClientRect().top, n = [...r.querySelectorAll(".diff-hunk-head")], i = (e) => e.getBoundingClientRect().top - t, a = e > 0 ? n.find((e) => i(e) > 2) : [...n].reverse().find((e) => i(e) < -2);
		R = null, a ? r.scrollTop += i(a) : e < 0 && (r.scrollTop = 0);
	}
	let _e = (e) => {
		let t = pi(b());
		if (t === null) return;
		let n = F(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && xi({ scope: `t:${r}` });
	}, ve = () => {
		let e = b();
		return e && pi(e) !== null ? e : `t:${F().at(-1) ?? 1}`;
	}, ye = () => {
		let e = b();
		if (!e) return "";
		let t = pi(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, be = D(() => b9(x9(a(), b(), w(), z()))), xe = (e) => {
		let t = a()?.file(e);
		return t?.state === "ready" && Bi(Ii(b(), e), t.data.sig);
	}, Se = () => {
		let e = I(), t = s();
		return e && t ? e.file(t) : void 0;
	}, Ce = () => {
		let e = Se();
		return e?.state === "ready" ? e.data : void 0;
	}, we = () => Ii(ee(), s()), Te = () => Zd(Ce(), ee(), Li(we()).view), Ee = (e) => {
		let t = I()?.file(e);
		return t?.state === "ready" && Bi(Ii(ee(), e), t.data.sig);
	}, De = async () => {
		let e = s();
		if (e) {
			try {
				await navigator.clipboard.writeText(k(e));
			} catch {
				return;
			}
			v(!0), setTimeout(() => v(!1), 1500);
		}
	}, Oe = () => {
		let e = Ce();
		e && (Bi(we(), e.sig) ? Hi(we(), null) : Hi(we(), e.sig), f(!1));
	}, ke = () => {
		let e = s();
		if (!e) return "";
		let t = Ce(), n = ne(e), r = t?.status ?? n.status, i = t?.add ?? n.add, a = t?.del ?? n.del;
		return `${k(e)}, ${r ? zu[r] : "changed"}${i !== void 0 && i >= 0 ? `, ${i} added, ${a ?? 0} removed` : ""}`;
	}, Ae = (e) => {
		r = e;
		let t = $9(e, {
			next: () => he(1),
			prev: () => he(-1)
		});
		P(() => {
			t(), r === e && (r = void 0);
		});
	};
	return (() => {
		var t = fS(), o = t.firstChild, c = o.firstChild, u = c.firstChild, m = u.firstChild, g = u.nextSibling, v = g.firstChild;
		v.firstChild;
		var x = v.nextSibling, C = x.nextSibling, E = C.nextSibling, D = g.nextSibling, M = D.firstChild, N = M.nextSibling, P = N.firstChild.nextSibling, re = P.nextSibling.nextSibling;
		re.nextSibling;
		var ie = c.nextSibling, oe = o.nextSibling;
		J(m, "click", Si, !0), X(u, B(H, {
			get when() {
				return !s();
			},
			get children() {
				var e = eS();
				e.firstChild;
				var t = i;
				return typeof t == "function" ? Y(t, e) : i = e, X(e, ye, null), e;
			}
		}), null), v.$$click = () => xi({ scope: ve() }), X(v, () => pi(ve()), null), X(g, B(H, {
			get when() {
				return pi(b() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = tS();
					return e.$$click = () => _e(-1), T(() => e.disabled = !F().some((e) => e < pi(b()))), e;
				})(), (() => {
					var e = nS();
					return e.$$click = () => _e(1), T(() => e.disabled = !F().some((e) => e > pi(b()))), e;
				})()];
			}
		}), x), x.$$click = () => xi({ scope: "s" }), C.$$click = () => xi({ scope: "g:head" }), E.$$click = () => xi({ scope: "g:branch" }), X(D, () => be().files, M), X(D, () => be().files === 1 ? "" : "s", N), X(D, B(H, {
			get when() {
				return be().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = rS();
						return e.firstChild, X(e, () => CS(be().add), null), e;
					})(),
					" ",
					(() => {
						var e = iS();
						return e.firstChild, X(e, () => CS(be().del), null), e;
					})()
				];
			}
		}), N), X(N, () => be().viewed, P), X(N, () => be().files, re), X(c, B(H, {
			get when() {
				return W(() => !!O())() && S().base;
			},
			children: (e) => (() => {
				var t = pS();
				return t.firstChild, X(t, () => e().label, null), t;
			})()
		}), null), ie.addEventListener("scroll", () => {
			let e = b();
			e && !s() && (zi(e).scroll = n.scrollTop);
		});
		var se = n;
		return typeof se == "function" ? Y(se, ie) : n = ie, X(ie, B(ze, { get children() {
			return [
				B(U, {
					get when() {
						return S().state === "unavailable" || S().state === "error" && !w().length;
					},
					get children() {
						var e = aS(), t = e.firstChild, n = t.nextSibling;
						return X(e, (() => {
							var e = W(() => !!S().notServed);
							return () => e() ? "The review is not available through this app version." : S().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void a()?.refresh(), e;
					}
				}),
				B(U, {
					get when() {
						return W(() => S().state === "loading")() && !w().length;
					},
					get children() {
						return oS();
					}
				}),
				B(U, {
					get when() {
						return W(() => !w().length)() && !z().length;
					},
					get children() {
						var e = sS(), t = e.firstChild.nextSibling;
						return t.nextSibling, X(e, () => ye().toLowerCase(), t), e;
					}
				})
			];
		} }), null), X(ie, B(H, {
			get when() {
				return z().length;
			},
			get children() {
				var e = cS(), t = e.firstChild.nextSibling;
				return t.firstChild, X(t, (() => {
					var e = W(() => !!w().length);
					return () => e() ? `${w().length} file${w().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), null), X(ie, B(l9, {
			get files() {
				return w();
			},
			get current() {
				return W(() => !!l())() ? void 0 : s() ?? void 0;
			},
			shown: k,
			onPick: (e) => pe(e, null, null),
			get total() {
				return S().total;
			},
			get truncated() {
				return !!S().truncated;
			},
			viewed: xe
		}), null), X(ie, B(V, {
			get each() {
				return z();
			},
			children: (t) => {
				let n = () => t.model.list().files, r = (e) => {
					let n = t.model.file(e);
					return n?.state === "ready" && Bi(Ii(t.model.key, e), n.data.sig);
				};
				return (() => {
					var i = hS(), a = i.firstChild, o = a.firstChild.nextSibling.nextSibling, c = o.firstChild.nextSibling;
					c.nextSibling;
					var u = o.nextSibling;
					return X(a, () => y9(e.session.agents.state.agents[t.id]), o), X(o, () => n().length, c), X(o, () => n().length === 1 ? "" : "s", null), u.$$click = () => void my(e.session, t.id), X(i, B(H, {
						get when() {
							return t.model.list().state === "unavailable" || t.model.list().state === "error";
						},
						get children() {
							var e = mS();
							return X(e, () => t.model.list().notServed ? "This agent's changes are not available through this app version." : "The agent's changes could not be loaded."), e;
						}
					}), null), X(i, B(l9, {
						get files() {
							return n();
						},
						get current() {
							return W(() => l() === t.id)() ? s() ?? void 0 : void 0;
						},
						shown: k,
						onPick: (e) => pe(e, null, t.id),
						viewed: r
					}), null), T((n) => {
						var r = t.id, a = e.session.agents.state.agents[t.id]?.turn === void 0, o = `Show ${y9(e.session.agents.state.agents[t.id])} in the conversation`;
						return r !== n.e && q(i, "data-agent-part", n.e = r), a !== n.t && (u.disabled = n.t = a), o !== n.a && q(u, "aria-label", n.a = o), n;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), i;
				})();
			}
		}), null), X(t, B(H, {
			get when() {
				return W(() => !!I())() && s();
			},
			get children() {
				var t = dS(), n = t.firstChild, a = n.firstChild.firstChild, o = a.nextSibling, c = o.nextSibling, u = n.nextSibling, m = u.nextSibling.firstChild, h = m.nextSibling, g = h.firstChild, v = h.nextSibling, y = v.nextSibling.nextSibling, x = y.nextSibling;
				a.$$click = me;
				var S = i;
				return typeof S == "function" ? Y(S, o) : i = o, X(o, () => k(s())), c.$$click = () => f(!d()), X(n, B(H, {
					get when() {
						return d();
					},
					get children() {
						var e = uS(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return e.$$keydown = (e) => {
							e.key === "Escape" && (e.stopPropagation(), f(!1));
						}, t.$$click = () => void De(), X(t, () => _() ? "Copied" : "Copy path"), n.$$click = () => {
							Fi(!Pi()), f(!1);
						}, X(n, () => Pi() ? "Scroll long lines sideways" : "Wrap long lines"), X(e, B(H, {
							get when() {
								return Qd(Ce(), ee());
							},
							get children() {
								var e = lS();
								return e.$$click = () => {
									Ri(we(), { view: Te() === "net" ? "edits" : "net" }), f(!1);
								}, X(e, (() => {
									var e = W(() => Te() === "net");
									return () => e() ? b() === "s" ? "Show each turn’s change" : "Show the individual edits" : "Show the net change";
								})()), e;
							}
						}), r), r.$$click = Oe, X(r, () => Ee(s()) ? "Mark not viewed" : "Mark viewed"), T((e) => {
							var t = Pi(), i = Ee(s()), a = !Ce();
							return t !== e.e && q(n, "aria-checked", e.e = t), i !== e.t && q(r, "aria-checked", e.t = i), a !== e.a && (r.disabled = e.a = a), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), e;
					}
				}), null), u.$$touchstart = () => {
					R = null;
				}, Y(Ae, u), X(u, B(H, {
					get when() {
						return s();
					},
					keyed: !0,
					children: (t) => (() => {
						var n = vS(), i = n.firstChild;
						return q(n, "data-path", t), X(i, B(ef, { get status() {
							return Ce()?.status ?? ne(t).status;
						} }), null), X(i, B(H, {
							get when() {
								return (Ce()?.add ?? ne(t).add ?? -1) >= 0;
							},
							get children() {
								var e = gS(), n = e.firstChild;
								n.firstChild;
								var r = n.nextSibling.nextSibling;
								return r.firstChild, X(n, () => CS(Ce()?.add ?? ne(t).add ?? 0), null), X(r, () => CS(Ce()?.del ?? ne(t).del ?? 0), null), e;
							}
						}), null), X(i, B(H, {
							get when() {
								return Ee(t);
							},
							get children() {
								return _S();
							}
						}), null), X(i, B(V, {
							get each() {
								return Xd(Ce());
							},
							children: (e) => (() => {
								var t = yS(), n = t.firstChild;
								return n.firstChild, X(t, () => e.text, n), X(n, () => e.why, null), T(() => q(t, "title", e.why)), t;
							})()
						}), null), X(n, B(ze, {
							get fallback() {
								return bS();
							},
							get children() {
								return [B(U, {
									get when() {
										return W(() => Se()?.state === "error")() && Se();
									},
									children: (e) => (() => {
										var n = xS(), r = n.firstChild, i = r.nextSibling;
										return X(n, () => e().message, r), i.$$click = () => I()?.refreshFiles([t]), n;
									})()
								}), B(U, {
									get when() {
										return Ce();
									},
									children: (n) => B(nf, {
										get scope() {
											return I();
										},
										get scopeKey() {
											return ee();
										},
										get file() {
											return ne(t);
										},
										get index() {
											return te();
										},
										mode: "unified",
										get shown() {
											return k(t);
										},
										get absolute() {
											return A(t);
										},
										scroller: () => r,
										onShowInConversation: (t, n) => {
											let r = l();
											r ? hy(e.session, r, n) : n9(e.session, t, n);
										},
										onOpenTurn: (e, t) => xi({
											scope: `t:${e}`,
											path: t
										}),
										onRendered: ae,
										get data() {
											return n();
										},
										get view() {
											return Te();
										}
									})
								})];
							}
						}), null), T((e) => {
							var t = j(p) ?? void 0, r = ke();
							return t !== e.e && q(n, "data-slide", e.e = t), r !== e.t && q(n, "aria-label", e.t = r), e;
						}, {
							e: void 0,
							t: void 0
						}), n;
					})()
				})), m.$$click = () => he(-1), X(h, () => te() + 1, g), X(h, () => L().length, null), v.$$click = () => he(1), y.$$click = () => ge(-1), x.$$click = () => ge(1), T((e) => {
					var t = A(s()), n = d(), r = te() <= 0, i = te() < 0 || te() >= L().length - 1;
					return t !== e.e && q(o, "title", e.e = t), n !== e.t && q(c, "aria-expanded", e.t = n), r !== e.a && (m.disabled = e.a = r), i !== e.o && (v.disabled = e.o = i), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			}
		}), oe), X(oe, h), T((e) => {
			var n = !!Pi(), r = !y(), i = !!s(), a = pi(b() ?? "s") !== null, c = b() === "s", l = b() === "g:head", u = b() === "g:branch";
			return n !== e.e && t.classList.toggle("wrap", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && (o.hidden = e.a = i), a !== e.o && q(v, "aria-pressed", e.o = a), c !== e.i && q(x, "aria-pressed", e.i = c), l !== e.n && q(C, "aria-pressed", e.n = l), u !== e.s && q(E, "aria-pressed", e.s = u), e;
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
K([
	"click",
	"keydown",
	"touchstart"
]);
// src/web/conversation/asks/forms.tsx
var TS = /*#__PURE__*/ G("<div class=ask-tool>"), ES = /*#__PURE__*/ G("<pre class=ask-input>"), DS = /*#__PURE__*/ G("<div class=ask-qtext>"), OS = /*#__PURE__*/ G("<ul class=ask-opts-ro>"), kS = /*#__PURE__*/ G("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), AS = /*#__PURE__*/ G("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), jS = /*#__PURE__*/ G("<span class=ask-desc> "), MS = /*#__PURE__*/ G("<li>"), NS = /*#__PURE__*/ G("<li> <span class=ask-desc>"), PS = /*#__PURE__*/ G("<div class=ask-err role=alert>"), FS = /*#__PURE__*/ G("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), IS = /*#__PURE__*/ G("<div class=ask-qhead>"), LS = /*#__PURE__*/ G("<span class=ask-desc> (pick any)"), RS = /*#__PURE__*/ G("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), zS = /*#__PURE__*/ G("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), BS = /*#__PURE__*/ G("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), VS = /*#__PURE__*/ G("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), HS = /*#__PURE__*/ G("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), US = /*#__PURE__*/ G("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), WS = /*#__PURE__*/ G("<span class=ask-req title=required> *"), GS = /*#__PURE__*/ G("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), KS = /*#__PURE__*/ G("<input type=checkbox data-nav data-testid=ask-field>"), qS = /*#__PURE__*/ G("<select data-nav data-testid=ask-field><option value>—"), JS = /*#__PURE__*/ G("<option>"), YS = /*#__PURE__*/ G("<input data-nav data-testid=ask-field>"), XS = (e) => e && typeof e == "object" ? e : {}, ZS = (e) => typeof e == "string" ? e : e == null ? "" : String(e), QS = (e) => typeof e == "string" ? { label: e } : {
	label: ZS(XS(e).label),
	description: ZS(XS(e).description) || void 0
}, $S = (e) => {
	let t = XS(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: ZS(XS(e).question),
		header: ZS(XS(e).header) || void 0,
		multiSelect: !!XS(e).multiSelect,
		options: (Array.isArray(XS(e).options) ? XS(e).options : []).map(QS)
	}));
}, eC = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: ZS(XS(e).id) || ZS(XS(e).label),
		label: ZS(XS(e).label) || ZS(XS(e).id),
		description: ZS(XS(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, tC = (e) => {
	let t = XS(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = XS(e);
		return {
			name: ZS(t.name),
			label: ZS(t.label) || void 0,
			description: ZS(t.description) || void 0,
			type: [
				"string",
				"number",
				"boolean",
				"enum"
			].includes(ZS(t.type)) ? t.type : "string",
			required: !!t.required,
			options: Array.isArray(t.options) ? t.options : void 0,
			default: t.default
		};
	}).filter((e) => e.name);
};
function nC(e) {
	let t = XS(e.payload);
	if (e.kind === "question") {
		let t = $S(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [ZS(t.tool), ZS(t.summary) || ZS(t.input)].filter(Boolean).join(": ") || "Permission" : ZS(t.message) || "A form from an MCP server";
}
var rC = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], iC = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function aC(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (iC(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var oC = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function sC(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function cC(e) {
	return B(H, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return B(lC, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return W(() => e.ask.kind === "question")() ? B(uC, e) : W(() => e.ask.kind === "plan")() ? B(dC, e) : W(() => e.ask.kind === "permission")() ? B(fC, e) : B(pC, e);
		}
	});
}
function lC(e) {
	let t = XS(e.ask.payload);
	return (() => {
		var n = kS(), r = n.firstChild;
		return X(n, B(H, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return B(V, {
					get each() {
						return $S(e.ask.payload);
					},
					children: (e) => (() => {
						var t = AS(), n = t.firstChild, r = n.nextSibling;
						return X(n, () => e.question), X(r, B(V, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = MS();
								return X(t, () => e.label, null), X(t, B(H, {
									get when() {
										return e.description;
									},
									get children() {
										var t = jS();
										return t.firstChild, X(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), X(n, B(H, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return B(mu, {
					get text() {
						return ZS(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), X(n, B(H, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = TS();
					return X(e, () => ZS(t.tool)), e;
				})(), (() => {
					var e = ES();
					return X(e, () => ZS(t.summary) || ZS(t.input)), e;
				})()];
			}
		}), r), X(n, B(H, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = DS();
					return X(e, () => ZS(t.message)), e;
				})(), (() => {
					var t = OS();
					return X(t, B(V, {
						get each() {
							return tC(e.ask.payload);
						},
						children: (e) => (() => {
							var t = NS(), n = t.firstChild, r = n.nextSibling;
							return X(t, () => e.label ?? e.name, n), X(t, () => e.required ? " *" : "", n), X(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function uC(e) {
	let t, n = $S(e.ask.payload), [r, i] = C(n.map(() => [])), [a, o] = C(n.map(() => "")), [s, c] = C(n.map(() => !1)), [l, u] = C("");
	N(() => sC(t));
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
		if (e.isComposing || aC(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (iC(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = oC(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = FS(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !iC(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? Y(g, i) : t = i, X(i, B(V, {
			each: n,
			children: (t, n) => (() => {
				var i = RS(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return X(i, B(H, {
					get when() {
						return t.header;
					},
					get children() {
						var e = IS();
						return X(e, () => t.header), e;
					}
				}), c), X(c, () => t.question, null), X(c, B(H, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return LS();
					}
				}), null), X(i, B(V, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = zS(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), X(s, () => a() + 1), X(c, () => t.multiSelect ? "☐" : "○"), X(l, () => i.label, null), X(l, B(H, {
							get when() {
								return i.description;
							},
							get children() {
								var e = jS();
								return e.firstChild, X(e, () => i.description, null), e;
							}
						}), null), T((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && q(o, "data-q", i.e = s), c !== i.t && q(o, "data-o", i.t = c), l !== i.a && q(o, "role", i.a = l), u !== i.o && q(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), X(u, () => t.options.length + 1), X(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, T((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && q(i, "data-q", r.e = a), o !== r.t && q(i, "role", r.t = o), c !== r.a && q(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && q(l, "data-q", r.i = d), f !== r.n && q(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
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
		}), c), X(i, B(H, {
			get when() {
				return l();
			},
			get children() {
				var e = PS();
				return X(e, l), e;
			}
		}), c), u.$$click = m, T(() => u.disabled = e.busy), i;
	})();
}
function dC(e) {
	let t, n = XS(e.ask.payload), r = eC(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = C("");
	N(() => sC(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || aC(e, t) || iC(e.target)) return;
		let n = oC(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = BS(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? Y(_, l) : t = l, X(u, B(mu, {
			get text() {
				return ZS(n.plan);
			},
			class: "ask-plan"
		})), X(d, B(V, {
			each: r,
			children: (t, n) => (() => {
				var r = VS(), i = r.firstChild;
				return r.$$click = () => o(t), X(i, () => n() + 1), X(r, () => t.label, null), T((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, X(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), X(h, () => r.length + 1, g), T((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), T(() => m.value = i()), l;
	})();
}
function fC(e) {
	let t, n = XS(e.ask.payload), r = eC(n.choices, St);
	N(() => sC(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || aC(e, t)) return;
		let n = oC(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = HS(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? Y(f, o) : t = o, X(s, () => ZS(n.tool)), X(c, () => ZS(n.summary) || ZS(n.input)), X(l, B(V, {
			each: r,
			children: (t, n) => (() => {
				var r = VS(), a = r.firstChild;
				return r.$$click = () => i(t), X(a, () => n() + 1), X(r, () => t.label, null), T((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), X(u, () => r.length, d), o;
	})();
}
function pC(e) {
	let t, n = tC(e.ask.payload), [r, i] = C(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = C("");
	N(() => sC(t));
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
		e.isComposing || aC(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = US(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? Y(m, i) : t = i, X(o, () => ZS(XS(e.ask.payload).message)), X(i, B(V, {
			each: n,
			children: (t) => (() => {
				var n = GS(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, X(i, () => t.label ?? t.name, a), X(i, B(H, {
					get when() {
						return t.required;
					},
					get children() {
						return WS();
					}
				}), a), X(a, () => t.description, null), X(n, (() => {
					var n = W(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = KS();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && q(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.checked = r()[t.name]), n;
					})() : W(() => t.type === "enum")() ? (() => {
						var n = qS();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), X(n, B(V, {
							get each() {
								return (t.options ?? []).map(QS);
							},
							children: (e) => (() => {
								var t = JS();
								return X(t, () => e.label), T(() => t.value = e.label), t;
							})()
						}), null), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && q(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = YS();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), T((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && q(n, "type", r.e = i), a !== r.t && q(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), X(i, B(H, {
			get when() {
				return a();
			},
			get children() {
				var e = PS();
				return X(e, a), e;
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
K([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var mC = /*#__PURE__*/ G("<span class=ask-count data-testid=ask-count> asks"), hC = /*#__PURE__*/ G("<span class=ask-count>answer on the computer"), gC = /*#__PURE__*/ G("<kbd>Enter"), _C = /*#__PURE__*/ G("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open>"), vC = /*#__PURE__*/ G("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), yC = /*#__PURE__*/ G("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), bC = /*#__PURE__*/ G("<div class=ask-err role=alert data-testid=ask-error>"), xC = /*#__PURE__*/ G("<div class=ask-ended role=status data-testid=ask-ended>");
function SC(e) {
	let t = or();
	return N(() => P(z0(e.session, Et(), t() === "phone" ? "phone" : "desktop"))), [B(H, {
		get when() {
			return D0().length;
		},
		get children() {
			return B(CC, {});
		}
	}), B(H, {
		get when() {
			return W(() => !!l0())() && (O0() || d0());
		},
		get children() {
			return B(wC, {});
		}
	})];
}
function CC() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), xn() && Xn();
	});
	N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => D0()[0], r = () => A0() || l0() || mn() || Ov() || ro() || hi() || Ia() || !!Z(), [i, a] = C(!1), o = (t) => a(M0(t) && !e.contains(t));
	return N(() => {
		let e = (e) => o(e.target), t = (e) => o(e.relatedTarget);
		document.addEventListener("focusin", e), document.addEventListener("focusout", t), P(() => {
			document.removeEventListener("focusin", e), document.removeEventListener("focusout", t);
		});
	}), E(() => {
		r(), queueMicrotask(() => o(document.activeElement));
	}), (() => {
		var t = _C(), a = t.firstChild.nextSibling, o = a.firstChild.nextSibling.nextSibling, s = o.nextSibling.nextSibling, c = a.nextSibling;
		J(t, "click", N0, !0);
		var l = e;
		return typeof l == "function" ? Y(l, t) : e = t, X(a, () => rC(n()), o), X(s, () => nC(n())), X(t, B(H, {
			get when() {
				return D0().length > 1;
			},
			get children() {
				var e = mC();
				return X(e, () => D0().length, e.firstChild), e;
			}
		}), c), X(t, B(H, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return hC();
			}
		}), c), c.$$click = (e) => {
			e.stopPropagation(), N0();
		}, X(c, () => n().answerable ? "Answer" : "View", null), X(c, B(H, {
			get when() {
				return W(() => !r())() && !i();
			},
			get children() {
				return [" ", gC()];
			}
		}), null), t;
	})();
}
function wC() {
	let e = or(), t, n = () => d0()?.ask ?? O0(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), F0());
	};
	return N(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), P(() => document.removeEventListener("focusin", e));
	}), N(() => {
		let e = (e) => {
			e.key !== "Enter" || !e.repeat || e.target instanceof HTMLTextAreaElement || (e.preventDefault(), e.stopImmediatePropagation());
		};
		window.addEventListener("keydown", e, !0), P(() => window.removeEventListener("keydown", e, !0));
	}), (() => {
		var i = yC(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && F0();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? Y(l, a) : t = a, X(s, () => rC(n())), X(o, B(H, {
			get when() {
				return W(() => k0().n > 1)() && !d0();
			},
			get children() {
				var e = vC(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => I0(-1), X(n, () => k0().i + 1, r), X(n, () => k0().n, null), i.$$click = () => I0(1), e;
			}
		}), c), J(c, "click", F0, !0), X(a, B(H, {
			get when() {
				return d0();
			},
			get fallback() {
				return [B(H, {
					get when() {
						return O0();
					},
					keyed: !0,
					children: (e) => B(cC, {
						ask: e,
						get busy() {
							return p0();
						},
						onSubmit: (t) => void V0(e, t)
					})
				}), B(H, {
					get when() {
						return h0();
					},
					get children() {
						var e = bC();
						return X(e, h0), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = xC();
				return X(t, () => e().note), t;
			})()
		}), null), T(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
K([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/attachments/DropTarget.tsx
var TC = /*#__PURE__*/ G("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function EC() {
	let [e, t] = C(!1), n = () => B1() && s_();
	return N(() => {
		let e = 0, r = (r) => {
			Sb(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			Sb(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			Sb(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!Sb(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = wb(r.dataTransfer);
			(i.length || a.length) && (D_(i, { folders: a }), a0());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), P(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), B(H, {
		get when() {
			return W(() => !!e())() && n();
		},
		get children() {
			return TC();
		}
	});
}
// src/web/conversation/cursor/draw.ts
function DC() {
	let e = document.createElement("div");
	e.className = `${vx} cursor-box`, e.setAttribute("aria-hidden", "true"), e.dataset.testid = "cursor-box";
	let t = null, n = () => {
		e.remove(), t?.classList.remove("cursor-host"), t = null;
	};
	return {
		hide: n,
		show(r, i, a) {
			let o = a?.getBoundingClientRect();
			if (o && (i.left < o.left - 1 || i.left > o.right - 1)) return n();
			t !== r && (n(), t = r, r.classList.add("cursor-host")), e.parentElement !== r && r.appendChild(e);
			let s = r.getBoundingClientRect(), c = i.left - s.left - r.clientLeft + r.scrollLeft, l = i.top - s.top - r.clientTop + r.scrollTop, u = `translate(${Math.round(c * 4) / 4}px, ${Math.round(l * 4) / 4}px)`;
			e.style.transform !== u && (e.style.transform = u);
			let d = `${i.width || 8}px`, f = `${i.height}px`;
			e.style.width !== d && (e.style.width = d), e.style.height !== f && (e.style.height = f);
		}
	};
}
// src/web/conversation/cursor/motions.ts
var OC, kC = /* @__PURE__ */ new Map();
function AC(e) {
	let t = kC.get(e);
	if (!t) {
		OC ??= new Intl.Segmenter(), t = [];
		for (let n of OC.segment(e)) t.push(n.index);
		kC.set(e, t), kC.size > 500 && kC.delete(kC.keys().next().value);
	}
	return t;
}
var jC = (e, t) => AC(e).find((e) => e > t) ?? e.length, MC = (e, t) => AC(e).findLast((e) => e < t) ?? 0, NC = (e) => AC(e).at(-1) ?? 0, PC = (e) => {
	let t = e.search(/\S/);
	return t < 0 ? NC(e) : t;
}, FC = (e, t) => e.line - t.line || e.col - t.col;
function IC(e, t) {
	let n = e.text(t.line), r = jC(n, t.col);
	return r < n.length ? {
		line: t.line,
		col: r
	} : t.line + 1 < e.count ? {
		line: t.line + 1,
		col: 0
	} : null;
}
function LC(e, t) {
	return t.col > 0 ? {
		line: t.line,
		col: MC(e.text(t.line), t.col)
	} : t.line > 0 ? {
		line: t.line - 1,
		col: NC(e.text(t.line - 1))
	} : null;
}
function RC(e, t, n = !1) {
	let r = e.text(t.line).codePointAt(t.col);
	if (r === void 0) return 0;
	let i = String.fromCodePoint(r);
	return /\s/.test(i) ? 0 : n ? 1 : /[\p{L}\p{N}\p{M}_]/u.test(i) ? 2 : /\p{Extended_Pictographic}/u.test(i) ? 3 : 1;
}
var zC = (e, t) => e.text(t.line) === "";
function BC(e, t, n, r) {
	let i = RC(e, t, n), a = t;
	for (let o = r(e, a); o && o.line === t.line && RC(e, o, n) === i; o = r(e, a)) a = o;
	return a;
}
function VC(e, t, n) {
	let r = IC(e, RC(e, t, n) ? BC(e, t, n, IC) : t);
	for (; r && !zC(e, r) && !RC(e, r, n);) r = IC(e, r);
	return r;
}
function HC(e, t, n) {
	let r = IC(e, t);
	for (; r && !RC(e, r, n);) r = IC(e, r);
	return r && BC(e, r, n, IC);
}
function UC(e, t, n) {
	let r = LC(e, t);
	for (; r && !zC(e, r) && !RC(e, r, n);) r = LC(e, r);
	return r ? RC(e, r, n) ? BC(e, r, n, LC) : r : FC(t, {
		line: 0,
		col: 0
	}) > 0 ? {
		line: 0,
		col: 0
	} : null;
}
function WC(e, t, n) {
	let r = LC(e, RC(e, t, n) ? BC(e, t, n, LC) : t);
	for (; r && !zC(e, r) && !RC(e, r, n);) r = LC(e, r);
	return r;
}
function GC(e, t, n, r, i, a) {
	let o = e.text(t.line), s = n === "f" || n === "t", c = n === "t" || n === "T", l = s ? AC(o).filter((e) => e > t.col) : AC(o).filter((e) => e < t.col).reverse();
	c && a && l.shift();
	let u = i;
	for (let e of l) {
		if (!o.startsWith(r, e) || --u) continue;
		let n = c ? s ? MC(o, e) : jC(o, e) : e;
		return {
			line: t.line,
			col: n
		};
	}
	return null;
}
var KC = "([{", qC = ")]}";
function JC(e, t) {
	let n = e.group(t), r = t, i = t;
	for (; r > 0 && e.group(r - 1) === n;) r--;
	for (; i + 1 < e.count && e.group(i + 1) === n;) i++;
	return [r, i];
}
function YC(e, t, n, r, i) {
	let [a, o] = JC(e, t.line), s = i === 1 ? n : r, c = i === 1 ? r : n, l = 0;
	for (let n = t; n && n.line >= a && n.line <= o; n = i === 1 ? IC(e, n) : LC(e, n)) {
		let t = e.text(n.line)[n.col];
		if (t === s) l++;
		else if (t === c && --l === 0) return n;
	}
	return null;
}
function XC(e, t) {
	let n = e.text(t.line);
	for (let r = t.col; r < n.length; r++) {
		let i = KC.indexOf(n[r]), a = qC.indexOf(n[r]);
		if (i >= 0) return YC(e, {
			line: t.line,
			col: r
		}, KC[i], qC[i], 1);
		if (a >= 0) return YC(e, {
			line: t.line,
			col: r
		}, KC[a], qC[a], -1);
	}
	return null;
}
var ZC = (e) => ({
	line: e.count - 1,
	col: NC(e.text(e.count - 1))
});
function QC(e, t) {
	let n = t.line;
	for (; n < e.count - 1 && e.text(n) === "";) n++;
	for (; ++n < e.count;) if (e.text(n) === "" || e.blankBetween(n)) return {
		line: n,
		col: 0
	};
	return ZC(e);
}
function $C(e, t) {
	let n = t.line;
	for (; n > 0 && e.text(n) === "";) n--;
	for (; n > 0 && !(n < t.line && e.text(n) === "" || e.blankBetween(n) && (n < t.line || t.col > 0)); n--);
	return {
		line: Math.max(0, n),
		col: 0
	};
}
function ew(e, t, n) {
	if (!e.count) return null;
	let r = n.count ?? 1, i = n.motion;
	if (i === "gg" || i === "G") {
		let t = n.count === void 0 ? i === "gg" ? 0 : e.count - 1 : Math.min(n.count, e.count) - 1;
		return {
			line: t,
			col: PC(e.text(t))
		};
	}
	if (i === "f" || i === "F" || i === "t" || i === "T") return GC(e, t, i, n.char ?? "", r, !!n.repeat);
	if (i === "%") return XC(e, t);
	let a = (t) => {
		let n = e.text(t.line);
		switch (i) {
			case "h": return t.col > 0 ? {
				line: t.line,
				col: MC(n, t.col)
			} : null;
			case "l": return jC(n, t.col) < n.length ? {
				line: t.line,
				col: jC(n, t.col)
			} : null;
			case "w":
			case "W": {
				let n = VC(e, t, i === "W") ?? ZC(e);
				return FC(n, t) > 0 ? n : null;
			}
			case "b":
			case "B": return UC(e, t, i === "B");
			case "e":
			case "E": return HC(e, t, i === "E");
			case "ge": return WC(e, t, !1);
			case "{": {
				let n = $C(e, t);
				return FC(n, t) < 0 ? n : null;
			}
			case "}": {
				let n = QC(e, t);
				return FC(n, t) > 0 ? n : null;
			}
		}
	}, o = t;
	for (let e = 0; e < r; e++) {
		let e = a(o);
		if (!e) break;
		o = e;
	}
	return o === t ? null : o;
}
function tw(e) {
	return e.motion === "gg" || e.motion === "G" ? "linewise" : [
		"e",
		"E",
		"ge",
		"f",
		"t",
		"%"
	].includes(e.motion) ? "inclusive" : "exclusive";
}
function nw(e, t, n) {
	let [r, i] = t <= n ? [t, n] : [n, t];
	return {
		from: {
			line: r,
			col: 0
		},
		to: {
			line: i,
			col: e.text(i).length
		},
		linewise: !0
	};
}
function rw(e, t, n, r) {
	if (r === "linewise") return nw(e, t.line, n.line);
	let [i, a] = FC(t, n) <= 0 ? [t, n] : [n, t];
	if (r === "inclusive") return {
		from: i,
		to: {
			line: a.line,
			col: jC(e.text(a.line), a.col)
		},
		linewise: !1
	};
	if (a.col === 0 && a.line > i.line) {
		let t = a.line - 1;
		return i.col <= PC(e.text(i.line)) ? nw(e, i.line, t) : {
			from: i,
			to: {
				line: t,
				col: e.text(t).length
			},
			linewise: !1
		};
	}
	return {
		from: i,
		to: a,
		linewise: !1
	};
}
function iw(e, t, n) {
	if (!e.count) return null;
	let r = n.motion, i = n.count ?? 1;
	if (r === "w" || r === "W") {
		let n = t;
		for (let t = 1; t < i; t++) n = VC(e, n, r === "W") ?? n;
		let a = VC(e, n, r === "W");
		return a && a.line === n.line ? {
			from: t,
			to: a,
			linewise: !1
		} : {
			from: t,
			to: {
				line: n.line,
				col: e.text(n.line).length
			},
			linewise: !1
		};
	}
	if (r === "l") {
		let n = t.col;
		for (let r = 0; r < i; r++) n = jC(e.text(t.line), n);
		return n > t.col ? {
			from: t,
			to: {
				line: t.line,
				col: n
			},
			linewise: !1
		} : null;
	}
	let a = ew(e, t, n);
	return a ? r === "}" && (a.col !== 0 || e.text(a.line) !== "" && !e.blankBetween(a.line)) ? rw(e, t, a, "inclusive") : rw(e, t, a, tw(n)) : null;
}
function aw(e, t, n, r) {
	return rw(e, t, n, r === "line" ? "linewise" : "inclusive");
}
// src/web/conversation/cursor/objects.ts
function ow(e, t, n) {
	let r = e.text(t), i = [], a = -1;
	for (let o = 0; o < r.length; o = jC(r, o)) {
		let s = RC(e, {
			line: t,
			col: o
		}, n);
		s === a ? i[i.length - 1].b = jC(r, o) : i.push({
			a: o,
			b: jC(r, o),
			blank: s === 0
		}), a = s;
	}
	return i;
}
var sw = (e, t, n) => ({
	from: {
		line: e,
		col: t
	},
	to: {
		line: e,
		col: n
	},
	linewise: !1
});
function cw(e, t, n, r, i) {
	let a = e.findIndex((e) => t.col < e.b);
	if (a < 0) return null;
	let o = a;
	if (i) {
		if (a = e.findIndex((e) => i.to.col < e.b), a < 0) return null;
		o = a;
	}
	let s = o;
	if (!n) s = Math.min(e.length - 1, o + r - 1);
	else if (e[o].blank) for (let t = 0; t < r && s < e.length - 1; t++) s = Math.min(e.length - 1, s + (t ? 2 : 1));
	else for (let t = 0; t < r; t++) t && s < e.length - 1 && s++, e[s + 1]?.blank ? s++ : !t && r === 1 && e[o - 1]?.blank && !i && o--;
	return sw(t.line, i ? i.from.col : e[o].a, e[s].b);
}
function lw(e) {
	let t = [], n = /[.!?]+[)\]"']*(?=\s|$)/g, r = 0, i = (n) => {
		let i = r + /^\s*/.exec(e.slice(r, n))[0].length;
		i > r && t.push({
			a: r,
			b: i,
			blank: !0
		}), n > i && t.push({
			a: i,
			b: n,
			blank: !1
		}), r = n;
	};
	for (let t = n.exec(e); t; t = n.exec(e)) i(t.index + t[0].length);
	return r < e.length && i(e.length), t;
}
function uw(e, t) {
	let n = e.text(t) === "", r = (t, r) => e.text(t) === "" === n && !e.blankBetween(r), i = t, a = t;
	for (; i > 0 && r(i - 1, i);) i--;
	for (; a + 1 < e.count && r(a + 1, a + 1);) a++;
	return [i, a];
}
function dw(e, t, n, r, i) {
	let [a, o] = uw(e, t.line);
	if (i) {
		if (i.to.line + 1 >= e.count) return null;
		a = i.from.line, o = uw(e, i.to.line + 1)[1];
	}
	let s = () => {
		n && o + 1 < e.count && (e.text(o) === "" || e.text(o + 1) === "") && (o = uw(e, o + 1)[1]);
	};
	s();
	for (let t = 1; t < r && o + 1 < e.count; t++) o = uw(e, o + 1)[1], s();
	return n && !i && e.text(t.line) !== "" && e.text(o) !== "" && a > 0 && e.text(a - 1) === "" && (a = uw(e, a - 1)[0]), nw(e, a, o);
}
function fw(e, t, n, r, i, a) {
	let o = [];
	for (let t = 0; t < e.length; t++) e[t] === "\\" ? t++ : e[t] === n && o.push(t);
	let s, c, l = o.indexOf(t.col);
	if (l >= 0) {
		let e = l - l % 2;
		s = o[e], c = o[e + 1];
	} else s = o.findLast((e) => e < t.col) ?? o.find((e) => e > t.col), c = o.find((e) => s !== void 0 && e > s);
	if (s === void 0 || c === void 0) return null;
	let u = s + 1, d = c, f = !!a && a.from.col <= u && a.to.col >= d;
	if ((r || i > 1 || f) && (u = s, d = c + 1, r)) {
		let t = /^\s*/.exec(e.slice(d))[0].length;
		t ? d += t : u -= /\s*$/.exec(e.slice(0, u))[0].length;
	}
	return d > u ? sw(t.line, u, d) : null;
}
var pw = {
	"(": ["(", ")"],
	"[": ["[", "]"],
	"{": ["{", "}"],
	"<": ["<", ">"]
};
function mw(e, t, n, r, i) {
	let [a] = JC(e, t.line), o = 0, s = i;
	for (let i = t; i && i.line >= a; i = LC(e, i)) {
		let a = e.text(i.line)[i.col];
		if (a === r && FC(i, t) !== 0) o++;
		else if (a === n) {
			if (o) o--;
			else if (!--s) return i;
		}
	}
	return null;
}
function hw(e, t, n, r, i, a) {
	let [o, s] = pw[n];
	for (let n = i;; n++) {
		let i = mw(e, a ? a.from : t, o, s, n);
		if (!i) return null;
		let c = YC(e, i, o, s, 1);
		if (!c) return null;
		let l;
		if (r) l = {
			from: i,
			to: {
				line: c.line,
				col: c.col + 1
			},
			linewise: !1
		};
		else {
			let t = IC(e, i), n = c, r = !1, a = !1;
			jC(e.text(i.line), i.col) >= e.text(i.line).length && c.line > i.line && (t = {
				line: i.line + 1,
				col: 0
			}, r = !0), c.line > i.line && !e.text(c.line).slice(0, c.col).trim() && (n = {
				line: c.line - 1,
				col: e.text(c.line - 1).length
			}, a = !0), l = {
				from: t,
				to: n,
				linewise: r && a && t.line <= n.line
			};
		}
		if (!a || FC(l.from, a.from) <= 0 && FC(l.to, a.to) >= 0 && (FC(l.from, a.from) || FC(l.to, a.to))) return FC(l.from, l.to) < 0 ? l : null;
	}
}
function gw(e, t, n, r) {
	if (!e.count) return null;
	let { object: i, around: a } = n, o = n.count ?? 1, s = r ?? null;
	switch (s && s.from.line === s.to.line && s.to.col <= jC(e.text(s.from.line), s.from.col) && (s = null), i) {
		case "w":
		case "W": return e.text(t.line) === "" ? sw(t.line, 0, 0) : cw(ow(e, t.line, i === "W"), s ? s.from : t, a, o, s && s.to.line === t.line ? s : null);
		case "s": return cw(lw(e.text(t.line)), s ? s.from : t, a, o, s && s.to.line === t.line ? s : null);
		case "p": return dw(e, t, a, o, s);
		case "\"":
		case "'":
		case "`": return fw(e.text(t.line), t, i, a, o, s);
		default: return hw(e, t, i, a, o, s);
	}
}
// src/web/conversation/cursor/rows.ts
var _w = (e) => e.nodeType === 1 ? e : e.parentElement, vw = (e, t) => _w(e.at(t).node);
function yw(e, t) {
	let n = e.text(t.line), r;
	if (n) r = e.range(t, {
		line: t.line,
		col: jC(n, t.col)
	});
	else {
		let n = e.at(t);
		r = document.createRange(), r.setStart(n.node, n.offset), r.setEnd(n.node, n.node.nodeType === 3 ? Math.min(n.node.length, n.offset + 1) : n.offset);
	}
	let i = r.getClientRects();
	for (let e of i) if (e.width > 0 && e.height > 0) return e;
	if (i[0]?.height) return i[0];
	if (!n) {
		let n = vw(e, t), r = n.getBoundingClientRect();
		return !r.height && (n = n.closest("td, li, p") ?? n) && (r = n.getBoundingClientRect()), r.height ? new DOMRect(r.left + parseFloat(getComputedStyle(n).paddingLeft), r.top, 0, Math.min(r.height, 20)) : null;
	}
	return null;
}
var bw = (e) => e.top + e.height / 2;
function xw(e, t, n, r, i = 0) {
	let a = n.length;
	for (; i < a;) {
		let o = i + a >> 1, s = yw(e, {
			line: t,
			col: n[o]
		});
		s && r(s) ? a = o : i = o + 1;
	}
	return i;
}
var Sw = (e, t) => e.text(t) ? AC(e.text(t)) : [0];
function Cw(e, t) {
	let n = Sw(e, t.line), r = yw(e, t);
	if (!r || n.length === 1) return n;
	if (e.line(t.line).kind === "row") return n.filter((n) => {
		let i = yw(e, {
			line: t.line,
			col: n
		});
		return !!i && bw(i) > r.top && bw(i) < r.bottom;
	});
	let i = xw(e, t.line, n, (e) => bw(e) > r.top), a = xw(e, t.line, n, (e) => bw(e) > r.bottom, i);
	return a > i ? n.slice(i, a) : [t.col];
}
function ww(e, t, n, r) {
	if (r === 1e400) return n.at(-1);
	if (e.line(t).kind === "row") {
		let i = n[0], a = 1e400;
		for (let o of n) {
			let n = yw(e, {
				line: t,
				col: o
			}), s = n ? Math.abs(n.left - r) : 1e400;
			s < a && (i = o, a = s);
		}
		return i;
	}
	let i = xw(e, t, n, (e) => e.left + e.width > r + .5);
	return n[Math.min(i, n.length - 1)];
}
function Tw(e, t, n) {
	let r = Cw(e, t), i = e.text(t.line), a = i ? jC(i, r.at(-1)) : 0;
	return a < i.length ? {
		line: t.line,
		col: ww(e, t.line, Cw(e, {
			line: t.line,
			col: a
		}), n)
	} : t.line + 1 >= e.count ? null : {
		line: t.line + 1,
		col: ww(e, t.line + 1, Cw(e, {
			line: t.line + 1,
			col: 0
		}), n)
	};
}
function Ew(e, t, n) {
	let r = Sw(e, t.line), i = r.indexOf(Cw(e, t)[0]);
	if (i > 0) return {
		line: t.line,
		col: ww(e, t.line, Cw(e, {
			line: t.line,
			col: r[i - 1]
		}), n)
	};
	if (t.line === 0) return null;
	let a = t.line - 1;
	return {
		line: a,
		col: ww(e, a, Cw(e, {
			line: a,
			col: NC(e.text(a))
		}), n)
	};
}
function Dw(e, t) {
	let n = vw(e, {
		line: t,
		col: 0
	}), r = n.closest(".turn-items > .assistant-msg, .turn-items > details.tool-group")?.getBoundingClientRect();
	if (r && (r.bottom < 0 || r.top > window.innerHeight)) return r;
	if (e.line(t).kind === "row") return (n.closest("tr") ?? n).getBoundingClientRect();
	let i = yw(e, {
		line: t,
		col: 0
	}), a = yw(e, {
		line: t,
		col: NC(e.text(t))
	});
	return i && a ? {
		top: i.top,
		bottom: a.bottom
	} : n.getBoundingClientRect();
}
function Ow(e, t) {
	let n = 0, r = e.count;
	for (; n < r;) {
		let i = n + r >> 1;
		Dw(e, i).bottom > t ? r = i : n = i + 1;
	}
	return Math.min(n, e.count - 1);
}
function kw(e, t, n) {
	let r = Ow(e, n), i = Sw(e, r), a = i.length > 1 ? xw(e, r, i, (e) => e.bottom > n) : 0;
	return {
		line: r,
		col: ww(e, r, Cw(e, {
			line: r,
			col: i[Math.min(a, i.length - 1)]
		}), t)
	};
}
function Aw(e, t) {
	for (let n = Ow(e, t.top + 1); n < e.count; n++) {
		let r = Sw(e, n), i = xw(e, n, r, (e) => e.top >= t.top - 1);
		if (i === r.length) continue;
		let a = yw(e, {
			line: n,
			col: r[i]
		});
		return a && a.top < t.bottom ? {
			line: n,
			col: r[i]
		} : null;
	}
	return null;
}
function jw(e, t) {
	for (let n = Ow(e, t.bottom - 1); n >= 0; n--) {
		let r = Sw(e, n), i = xw(e, n, r, (e) => e.bottom > t.bottom + 1);
		if (i === 0) continue;
		let a = {
			line: n,
			col: r[i - 1]
		}, o = yw(e, a);
		return o && o.bottom > t.top ? {
			line: n,
			col: Cw(e, a)[0]
		} : null;
	}
	return null;
}
// src/web/conversation/cursor/state.ts
var [Mw, Nw] = C(null), Pw = (e) => {
	A(() => {
		Nw(e), Gh(e !== null);
	}), e === null && Ww();
}, [Fw, Iw] = C(""), Lw = (e, t) => ({
	...e.at(t),
	durable: Ax(e, t)
});
function Rw(e, t) {
	if (t.node.isConnected) {
		let n = e.posOf(t.node, t.offset);
		if (n) return {
			pos: {
				line: n.line,
				col: Math.min(n.col, Math.max(0, e.text(n.line).length ? MC(e.text(n.line), e.text(n.line).length) : 0))
			},
			exact: !0
		};
	}
	return jx(e, t.durable);
}
var $ = { now: null }, [zw, Bw] = C(0), Vw = () => {
	Bw((e) => e + 1);
}, Hw, Uw = /* @__PURE__ */ new Map();
function Ww() {
	for (let e of Uw.values()) e.dispose();
	Uw = /* @__PURE__ */ new Map();
}
var Gw = 0;
function Kw() {
	Gw ||= window.setTimeout(() => {
		Gw = 0, Mw() || Ww();
	});
}
var qw = (e) => {
	Hw = e, e || Ww();
};
function Jw() {
	let e = Hw?.(), t = e?.root();
	if (!e || !t) return null;
	let n = Uw.get(t);
	n || Uw.set(t, n = Dx(t)), Mw() || Kw();
	let r = n, i = $.now?.surface === e.id ? $.now.side : "r";
	return {
		surface: e,
		buffer: r,
		view: (e) => r.view(e ?? i),
		side: i,
		band: () => e.band()
	};
}
var Yw = (e, t, n, r) => ({
	...n,
	surface: e.surface.id,
	view: t,
	buffer: e.buffer,
	side: t.side,
	range: t.range(n.from, n.to),
	text: Nx(t, n.from, n.to),
	source: r
});
function Xw() {
	let e = Jw();
	if (!e) return null;
	let t = Mw(), n = $.now;
	if ((t === "visual" || t === "line") && n?.anchor && n.surface === e.surface.id) {
		let r = e.view(n.side), i = r.count ? Rw(r, n.anchor) : null, a = r.count ? Rw(r, n.cursor) : null;
		return i && a ? Yw(e, r, aw(r, i.pos, a.pos, t === "line" ? "line" : "char"), "cursor") : null;
	}
	let r = document.getSelection();
	if (!r || r.isCollapsed || !r.rangeCount) return null;
	let i = r.getRangeAt(0), a = e.surface.root();
	if (!a.contains(i.startContainer) || !a.contains(i.endContainer)) return null;
	let o = e.view(e.buffer.sideOf(i.startContainer) ?? "r");
	if (!o.count) return null;
	let s = o.posOf(i.startContainer, i.startOffset, "start"), c = o.posOf(i.endContainer, i.endOffset, "end");
	return !s || !c || s.line > c.line || s.line === c.line && s.col >= c.col ? null : Yw(e, o, {
		from: s,
		to: c,
		linewise: !1
	}, "mouse");
}
function Zw() {
	let e = Mw(), t = $.now && { ...$.now };
	return (n = {}) => {
		document.activeElement?.blur?.(), e && t && A(() => {
			$.now = n.keepSelection ? t : {
				...t,
				anchor: null
			}, Pw(n.keepSelection ? e : "cursor"), n.keepSelection || document.getSelection()?.removeAllRanges(), Vw();
		});
	};
}
var [Qw, $w] = C(null), eT;
function tT(e, t = !1) {
	clearTimeout(eT), $w({
		text: e,
		failed: t
	}), eT = setTimeout(() => $w(null), t ? 6e3 : 2500);
}
var nT, rT = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u";
function iT(e) {
	rT() && (clearTimeout(nT), CSS.highlights.set("cursor-yank", new Highlight(e)), nT = setTimeout(() => CSS.highlights.delete("cursor-yank"), 700));
}
var aT = {};
function oT(e, t) {
	return aT[e] = t, () => {
		aT[e] === t && delete aT[e];
	};
}
function sT() {
	clearTimeout(eT), clearTimeout(nT), rT() && CSS.highlights.delete("cursor-yank"), $.now = null, A(() => {
		Pw(null), Iw(""), $w(null);
	});
}
Gn(sT);
// src/web/conversation/cursor/surface.ts
function cT() {
	let e = window.innerHeight;
	for (let t of document.querySelectorAll(".composer, .status-strip, .ask-banner")) {
		let n = t.getBoundingClientRect();
		n.height && n.top < e && n.bottom > window.innerHeight / 2 && (e = n.top);
	}
	return e;
}
var lT = (e) => {
	let t = $i(e);
	return !!t && t.dataset.mounted === "true" && t.dataset.ready === "true";
};
async function uT(e, t, n) {
	return lT(e) ? !0 : ($i(e)?.dataset.mounted !== "true" && ($n(), Yn(e, { align: t })), !!await Q(() => lT(e), 6e3, n));
}
function dT(e) {
	return {
		id: "conversation",
		root: () => _x("conversation"),
		band(e) {
			let t = e?.closest("section.turn");
			return {
				top: t && !e.closest(".user-prompt") && t.getBoundingClientRect().top < Xi() || !e && document.querySelector("section.turn.stuck") ? Qi() : Yi(),
				bottom: cT()
			};
		},
		scrollBy(e) {
			$n(), window.scrollBy({
				top: e,
				behavior: "instant"
			});
		},
		scrollTop: () => window.scrollY,
		async ends(e, t) {
			let n = e === "first" ? 1 : nr();
			$n(), Yn(n, { align: e === "first" ? "start" : "end" }), e === "first" && Zn(!1), await Q(() => lT(n), 6e3, t);
		},
		step: (t, n) => X0(e.state.index?.turns ?? [], "code", t, n)
	};
}
function fT(e, t, n = () => {}) {
	let r = () => _x(e);
	return {
		id: e,
		root: r,
		band() {
			let e = r()?.getBoundingClientRect(), n = r()?.querySelector(t)?.getBoundingClientRect();
			return {
				top: n?.height ? n.bottom : e?.top ?? 0,
				bottom: Math.min(e?.bottom ?? window.innerHeight, cT())
			};
		},
		scrollBy(e) {
			n(), r()?.scrollBy({
				top: e,
				behavior: "instant"
			});
		},
		scrollTop: () => r()?.scrollTop ?? 0
	};
}
var pT = (e) => !!e.querySelector("tr.dl");
function mT() {
	let e = fT("review", ".rv-bar", () => M5()?.userMoved()), t = () => [...e.root()?.querySelectorAll("section.rv-file:not(.collapsed)") ?? []];
	async function n(t, n, r) {
		let i = e.band(), a = t.getBoundingClientRect();
		return (a.top > i.bottom || a.bottom < i.top) && e.scrollBy(n > 0 ? a.top - (i.top + (i.bottom - i.top) / 2) : a.bottom - (i.top + (i.bottom - i.top) / 2)), !!await Q(() => pT(t), 2e3, r);
	}
	return {
		...e,
		band(t) {
			let n = e.band(), r = t ? t.closest("section.rv-file") : [...e.root()?.querySelectorAll("section.rv-file") ?? []].find((e) => e.getBoundingClientRect().bottom > n.top), i = r?.querySelector(".rv-fhead");
			return i && r.getBoundingClientRect().top < n.top && (n.top += i.getBoundingClientRect().height), n;
		},
		async extend(e, r) {
			let i = t(), a = i.map(pT), o = e > 0 ? a.lastIndexOf(!0) : a.indexOf(!0);
			if (o < 0) return !1;
			for (o += e; o >= 0 && o < i.length; o += e) {
				if (await n(i[o], e, r)) return !0;
				if (r()) return !1;
			}
			return !1;
		},
		async ends(r, i) {
			let a = t();
			r === "last" && a.reverse();
			for (let t of a) if (e.scrollBy(r === "first" ? -1e7 : 1e7), await n(t, r === "first" ? 1 : -1, i) || i()) return;
		},
		step: async (e, t) => await M5()?.step(e, t) ?? null
	};
}
function hT(e) {
	let t = {
		conversation: dT(e),
		review: mT(),
		file: fT("file", ".fv-bar"),
		agent: fT("agent", ".av-bar")
	};
	return () => t[hx()];
}
var gT = 4, _T = 300, vT = 400, yT = /* @__PURE__ */ new Set([
	"w",
	"b",
	"e",
	"ge",
	"W",
	"B",
	"E",
	"{",
	"}"
]), bT = /* @__PURE__ */ new Set([
	"b",
	"B",
	"ge",
	"{"
]), xT = (e, t) => {
	let n = e.container(t);
	return n.startsWith("t:") ? Number(n.slice(2)) : 0;
}, ST = (e) => e.surface.id === "conversation", CT = () => Mw() === "visual" || Mw() === "line";
function wT(e, t) {
	return t.to.col > 0 ? {
		line: t.to.line,
		col: MC(e.text(t.to.line), t.to.col)
	} : t.to.line > t.from.line ? {
		line: t.to.line - 1,
		col: NC(e.text(t.to.line - 1))
	} : t.from;
}
function TT() {
	let e = DC(), t = /* @__PURE__ */ new Map(), n = null, r = 0, i = null, a = "", o = 0, s = 0, c = !1, l = !1, u = null, d, f = null, p = () => {
		if (!f) return;
		clearTimeout(d);
		let e = f;
		f = null, e();
	}, m = () => {
		f && (clearTimeout(d), d = setTimeout(p));
	};
	window.addEventListener("keyup", m, !0);
	let h = () => {
		let e = Jw(), t = $.now;
		if (!e || !t || t.surface !== e.surface.id) return null;
		let n = e.view(t.side);
		if (!n.count) return null;
		let r = Rw(n, t.cursor);
		return r ? {
			f: e,
			v: n,
			pos: r.pos,
			anchor: t.anchor ? Rw(n, t.anchor)?.pos ?? null : null
		} : null;
	};
	function g(e) {
		if (s) return;
		if (!ST(e.f) || !CT() || !e.anchor) {
			a && (a = "", tr());
			return;
		}
		let t = xT(e.v, e.anchor.line), n = xT(e.v, e.pos.line), r = `${Math.min(t, n)}-${Math.max(t, n)}`;
		r !== a && (a = r, er(t, n));
	}
	function _() {
		clearTimeout(d), f = null, u?.removeAttribute("data-sel"), u = null, l && document.getSelection()?.removeAllRanges(), l = !1;
	}
	function v(e) {
		if (!CT() || !e.anchor) return _();
		let t = aw(e.v, e.anchor, e.pos, Mw() === "line" ? "line" : "char"), n = e.v.range(t.from, t.to), r = vw(e.v, e.pos).closest(".diff-body");
		u !== r && u?.removeAttribute("data-sel"), u = r?.querySelector(".diff-table.split") ? r : null, u?.setAttribute("data-sel", e.v.side);
		let i = document.getSelection();
		if (!i) return;
		let a = FC(e.pos, e.anchor) < 0, o = () => {
			n.startContainer.isConnected && n.endContainer.isConnected && CT() && (a ? i.setBaseAndExtent(n.endContainer, n.endOffset, n.startContainer, n.startOffset) : i.setBaseAndExtent(n.startContainer, n.startOffset, n.endContainer, n.endOffset));
		};
		clearTimeout(d), f = null, t.to.line - t.from.line > _T ? (f = o, d = setTimeout(p, vT)) : o(), l = !0;
	}
	function y(t) {
		let n = t.f.surface.root(), r = yw(t.v, t.pos);
		if (!r) return e.hide();
		e.show(n, r, vw(t.v, t.pos).closest("pre, .diff-body, .table-wrap, table"));
	}
	function b() {
		let e = Jw(), t = $.now;
		if (!e || !t || t.surface !== e.surface.id) return;
		let n = (e) => !e.isConnected;
		if (!n(t.cursor.node) && !(t.anchor && n(t.anchor.node))) return;
		let r = e.view(t.side);
		if (!r.count) return;
		let i = !1, a = (e) => {
			if (!n(e.node)) return e;
			let t = Rw(r, e);
			return t ? (t.exact || (i = !0), Lw(r, t.pos)) : e;
		};
		t.cursor = a(t.cursor), t.anchor &&= a(t.anchor), i && t.anchor && (t.anchor = null, CT() && Pw("cursor"));
	}
	function x() {
		if (!Mw()) return;
		b();
		let t = h();
		if (!t) return e.hide();
		c || (v(t), g(t)), y(t);
	}
	function S(e, t) {
		e.surface.scrollBy(t), ST(e) && Zn(!1);
	}
	function C(e, t) {
		for (let n = e; n && n !== document.body; n = n.parentElement) {
			if (n.scrollWidth <= n.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(n).overflowX)) continue;
			let e = t(), r = n.getBoundingClientRect();
			if (!e) return;
			e.right > r.right - gT ? n.scrollLeft += e.right - r.right + 24 : e.left < r.left + gT && (n.scrollLeft -= r.left - e.left + 24);
		}
	}
	function w(e, t, n, r = !1) {
		let i = vw(t, n), a = yw(t, n);
		if (a ||= (S(e, i.getBoundingClientRect().top - e.surface.band(i).top - gT), yw(t, n)), !a) return;
		let o = e.surface.band(i), s = a.top < o.top + gT ? a.top - o.top - gT : a.bottom > o.bottom - gT ? a.bottom - o.bottom + gT : 0;
		s && (r ? e.surface.scrollBy(s) : S(e, s)), C(i, () => yw(t, n));
	}
	function T(e, t, n) {
		if (!ST(e.f) || !CT() || !e.anchor) return n;
		let r = xT(e.v, e.anchor.line), i = xT(t, n.line);
		if (Math.abs(i - r) < 30) return n;
		let a = r + Math.sign(i - r) * 29, o = n.line;
		for (; o > 0 && o < t.count - 1 && (i > r ? xT(t, o) > a : xT(t, o) < a);) o += i > r ? -1 : 1;
		return tT("A selection holds at most 30 turns"), {
			line: o,
			col: i > r ? NC(t.text(o)) : 0
		};
	}
	function E(e, t, n) {
		let r = $.now;
		r.surface = e.surface, r.side = t.side, r.cursor = Lw(t, n);
	}
	let D;
	function O(e, t = 0) {
		clearTimeout(D), D = setTimeout(() => {
			let n = e === r && Mw() ? h() : null;
			n && (w(n.f, n.v, n.pos), y(n), t < 3 && O(e, t + 1));
		}, 120 * (t + 1));
	}
	function k(e, t, n, a = {}) {
		a.keepX || (i = null);
		let o = T(e, t, n);
		E({ surface: e.f.surface.id }, t, o), w(e.f, t, o, a.follow), x(), ST(e.f) && !a.follow && O(r), document.activeElement?.matches?.("a, button, summary") && document.activeElement.blur();
	}
	async function A(e, t, n, r) {
		let i = $.now.cursor, a = n;
		for (let n = 0; n < 80; n++) {
			let n = Jw(), o = n.view($.now.side);
			a = Rw(o, i)?.pos ?? a;
			let s = t(o, a);
			if (i = Lw(o, a), !ST(n)) {
				if (!s && n.surface.extend && await n.surface.extend(e, r)) continue;
				return s && !r() ? {
					v: o,
					pos: s
				} : null;
			}
			let c = xT(o, a.line), l = !s || (e > 0 ? s.line === o.count - 1 : s.line === 0) ? e > 0 ? nr() : 1 : xT(o, s.line), u = 0;
			for (let t = c + e; e > 0 ? t <= l : t >= l; t += e) if (!lT(t)) {
				u = t;
				break;
			}
			if (!u) return s ? {
				v: o,
				pos: s
			} : null;
			if (!await uT(u, e > 0 ? "start" : "end", r) || r()) return null;
			Zn(!1);
		}
		return null;
	}
	let j = (e) => (t, n) => {
		let r = n.line + e;
		return r >= 0 && r < t.count ? {
			line: r,
			col: PC(t.text(r))
		} : null;
	};
	async function M(e, t, n) {
		let r = t.motion === "gg" ? "first" : "last", i = $.now.side;
		if (!ST(e.f)) {
			if (t.count === void 0 && await e.f.surface.ends?.(r, n), n()) return null;
			let a = Jw().view(i), o = t.count === void 0 ? r === "first" ? 0 : a.count - 1 : Math.min(t.count, a.count) - 1;
			return {
				v: a,
				pos: {
					line: o,
					col: PC(a.text(o))
				}
			};
		}
		let o = nr(), s = t.count === void 0 ? r === "first" ? 1 : o : Math.min(t.count, o), c = e.anchor && CT() ? xT(e.v, e.anchor.line) : xT(e.v, e.pos.line), l = !1;
		if (CT() && Math.abs(s - c) >= 30 && (s = c + Math.sign(s - c) * 29, l = !0, tT("A selection holds at most 30 turns")), CT()) {
			a = `${Math.min(c, s)}-${Math.max(c, s)}`, await er(c, s);
			for (let e = Math.min(c, s); e <= Math.max(c, s); e++) if (!await Q(() => lT(e), 6e3, n)) return null;
		} else t.count === void 0 ? await e.f.surface.ends(r, n) : await uT(s, "start", n);
		if (n()) return null;
		(CT() || r === "first") && Zn(!1);
		let u = Jw().view(i), d = (e) => xT(u, e) === s, f = -1, p = t.count === void 0 && r === "last" || l && s > c;
		for (let e = 0; e < u.count && !(d(e) && (f = e, !p)); e++);
		return f < 0 ? null : {
			v: u,
			pos: {
				line: f,
				col: l && p ? NC(u.text(f)) : PC(u.text(f))
			}
		};
	}
	async function N(e, t, n) {
		if (t.motion === "gg" || t.motion === "G") return M(e, t, n);
		if (!yT.has(t.motion)) {
			let n = ew(e.v, e.pos, t);
			return n ? {
				v: e.v,
				pos: n
			} : null;
		}
		let r = bT.has(t.motion) ? -1 : 1, i = null, a = e.pos;
		for (let e = 0; e < (t.count ?? 1); e++) {
			let o = await A(r, (e, n) => ew(e, n, {
				...t,
				count: 1
			}), a, n);
			if (n()) return null;
			if (!o) break;
			i = o, a = o.pos, e + 1 < (t.count ?? 1) && ($.now.cursor = Lw(o.v, o.pos));
		}
		return i;
	}
	function P(e) {
		return i ??= yw(e.v, e.pos)?.left ?? 0;
	}
	async function F(e, t, n, r) {
		let { v: a, pos: o, f: s } = e, c = n ?? 1, l = async (e, t, n) => {
			let i = null, a = e;
			for (let e = 0; e < c; e++) {
				let o = await A(t, (e, r) => (t > 0 ? Tw : Ew)(e, r, n), a, r);
				if (r()) return null;
				if (!o) break;
				i = o, a = o.pos, e + 1 < c && ($.now.cursor = Lw(o.v, o.pos));
			}
			return i;
		};
		switch (t) {
			case "j":
			case "k": {
				let n = P(e);
				yw(a, o) || w(s, a, o);
				let r = await l(o, t === "j" ? 1 : -1, n);
				return r && {
					...r,
					keepX: !0
				};
			}
			case "0": return {
				v: a,
				pos: {
					line: o.line,
					col: Cw(a, o)[0]
				}
			};
			case "^": {
				let e = Cw(a, o), t = a.text(o.line);
				return {
					v: a,
					pos: {
						line: o.line,
						col: e.find((e) => /\S/.test(t[e] ?? "")) ?? e[0]
					}
				};
			}
			case "$": {
				let e = o;
				for (let t = 1; t < c; t++) e = Tw(a, e, 0) ?? e;
				return i = 1e400, {
					v: a,
					pos: {
						line: e.line,
						col: Cw(a, e).at(-1)
					},
					keepX: !0
				};
			}
			case "H":
			case "M":
			case "L": {
				let e = s.surface.band(), n = t === "H" ? Aw(a, e) : t === "L" ? jw(a, e) : kw(a, 0, (e.top + Math.min(e.bottom, window.innerHeight)) / 2);
				for (let e = 1; n && e < c; e++) n = (t === "H" ? Tw(a, n, 0) : t === "L" ? Ew(a, n, 0) : n) ?? n;
				return n && {
					v: a,
					pos: {
						line: n.line,
						col: t === "M" ? Cw(a, n)[0] : n.col
					}
				};
			}
		}
	}
	async function I(e, t, n, r) {
		let { f: a, v: o, pos: s } = e;
		yw(o, s) || w(a, o, s);
		let c = yw(o, s), l = a.surface.band(), u = l.bottom - l.top, d = n * Math.round(t === "half" ? u / 2 : u - 40), f = i ??= c?.left ?? 0, p = a.surface.scrollTop();
		S(a, d);
		let m = a.surface.scrollTop() - p, g = (c ? c.top + c.height / 2 : (l.top + l.bottom) / 2) + (d - m), _ = kw(o, f, Math.max(l.top + 8, Math.min(l.bottom - 8, g)));
		if (_ && (E({ surface: a.surface.id }, o, _), y({
			...e,
			pos: _
		})), await new Promise((e) => requestAnimationFrame(() => requestAnimationFrame(e))), r()) return;
		let v = Jw(), b = v.view($.now.side), x = v.surface.band(), C = kw(b, f, Math.max(x.top + 8, Math.min(x.bottom - 8, g)));
		k({
			...e,
			f: v,
			v: b,
			anchor: h()?.anchor ?? e.anchor
		}, b, C, { keepX: !0 });
	}
	async function ee(e, t) {
		o++;
		let n = await px(e);
		return o--, n ? (tT("Copied"), iT(t), !0) : (tT("Could not copy", !0), !1);
	}
	async function L(e, t, n) {
		let r = Nx(t, n.from, n.to);
		if (!r) return x();
		let i = Lw(t, n.from);
		if (!await ee(r, t.range(n.from, n.to))) return x();
		let a = $.now;
		if (!a || !Mw()) return;
		if (CT()) te(), a.anchor = null, Pw("cursor"), a.cursor = i;
		else {
			let e = Rw(t, a.cursor);
			(!e || FC(n.from, e.pos) < 0) && (a.cursor = i);
		}
		_();
		let o = h();
		o && w(o.f, o.v, o.pos), x();
	}
	let te = () => {
		let e = $.now;
		e?.anchor && CT() && (n = {
			...e,
			mode: Mw()
		});
	}, ne = () => {
		te(), $.now.anchor = null, Pw("cursor"), _(), x();
	};
	function R(e, t) {
		$.now.anchor = Lw(e.v, t.from), Pw(t.linewise ? "line" : "visual"), k({
			...e,
			anchor: t.from
		}, e.v, wT(e.v, t));
	}
	function re(e) {
		let t = e.v.at(e.pos), n = vw(e.v, e.pos), r = n.closest("a[href]");
		if (r) return r.click();
		let i = n.closest("summary, button.ag-row");
		if (i) return i.click();
		let a = n.closest(".user-prompt.collapsed, .ag-prompt.collapsed, .collapsed.expandable")?.querySelector(".prompt-more");
		if (a) return a.click();
		aT.activateNote?.(t.node);
	}
	async function ie(e, t, n) {
		let r = vw(e.v, e.pos);
		if (e.f.surface.step) {
			let i = await e.f.surface.step(t, r);
			if (n()) return;
			if (e.f.surface.id === "conversation" && Zn(!1), !i) return x();
			let a = Jw(), o = $.now.side, s = a.view(o), c = s.posOf(i, 0, "start");
			c && k({
				...e,
				f: a,
				v: s,
				anchor: h()?.anchor ?? null
			}, s, c, { follow: !0 });
			return;
		}
		let i = e.v.line(e.pos.line).block;
		for (let n = e.pos.line + t; n >= 0 && n < e.v.count; n += t) {
			let t = e.v.line(n);
			if (t.kind === "code" && t.block !== i) {
				for (; n > 0 && e.v.line(n - 1).block === t.block;) n--;
				return k(e, e.v, {
					line: n,
					col: PC(e.v.text(n))
				});
			}
		}
	}
	function ae() {
		let e = Jo(), t = h() ?? oe();
		if (!e || !t) return;
		let n = Jw().view($.now.side), [r, i] = e instanceof Range ? [e.startContainer, e.startOffset] : [e.parentNode, Array.prototype.indexOf.call(e.parentNode.childNodes, e)], a = n.posOf(r, i, "start");
		a && k({
			...t,
			v: n
		}, n, a);
	}
	function oe() {
		let e = Jw(), t = $.now;
		if (!e || !t) return null;
		let n = e.view(t.side), r = Aw(n, e.surface.band());
		return r && {
			f: e,
			v: n,
			pos: r,
			anchor: t.anchor ? Rw(n, t.anchor)?.pos ?? null : null
		};
	}
	async function se(e) {
		Zn(!1);
		let t = Jo(), n = $.now;
		if (t && n) {
			if (n.anchor) {
				let r = Number(n.anchor.durable.container.slice(2)), i = t instanceof Range ? t.startContainer.parentElement : t, a = Number(i?.closest("section.turn")?.dataset.n);
				if (r && a && (await er(r, r + Math.sign(a - r) * Math.min(Math.abs(a - r), 29)), e())) return;
			}
			ae();
		}
	}
	async function ce(e) {
		let t = ++r;
		s++;
		try {
			await le(e, t);
		} finally {
			if (s--, !s) {
				let e = h();
				e && g(e);
			}
		}
	}
	async function le(e, t) {
		let a = () => t !== r || !Mw();
		if (e.type === "escape") return CT() ? ne() : z();
		if (e.type === "cancel") return;
		if (e.type === "composer") return a0();
		if (e.type === "labels") return aT.labels?.("annotate", !0);
		if (e.type === "annotate") {
			let e = Xw();
			e && aT.annotate?.(e);
			return;
		}
		if (e.type === "search") {
			Jw()?.surface.id === "conversation" && Do();
			return;
		}
		if (e.type === "searchStep") return Jw()?.surface.id !== "conversation" || !yn() ? void 0 : (await ss(e.dir), a() ? void 0 : se(a));
		let o = h();
		if (!o) {
			let e = $.now?.cursor.durable.container;
			if (!e?.startsWith("t:") || !await uT(Number(e.slice(2)), "start", a) || (Zn(!1), o = h(), !o)) return;
		}
		switch (e.type) {
			case "motion": {
				let t = {
					motion: e.motion,
					count: e.count,
					char: e.char,
					repeat: e.repeat
				}, n = $.now.cursor, r = await N(o, t, a);
				if (a()) return;
				let i = h() ?? o;
				if (!e.yank) {
					r ? k(i, r.v, r.pos) : x();
					return;
				}
				return r ? ue(o, n, r, t, a) : ($.now.cursor = n, x());
			}
			case "row": {
				let t = $.now.cursor, n = await F(o, e.motion, e.count, a);
				if (a()) return;
				if (!n) return $.now.cursor = t, x();
				if (!e.yank) return k(h() ?? o, n.v, n.pos, { keepX: n.keepX });
				$.now.cursor = t;
				let r = Rw(n.v, t)?.pos ?? o.pos, i = e.motion === "H" || e.motion === "M" || e.motion === "L" ? "linewise" : e.motion === "$" ? "inclusive" : "exclusive";
				return L(o, n.v, rw(n.v, r, n.pos, i));
			}
			case "object": {
				let t = CT() && o.anchor ? aw(o.v, o.anchor, o.pos, Mw() === "line" ? "line" : "char") : void 0, n = gw(o.v, o.pos, e, t);
				return n ? e.yank ? L(o, o.v, n) : R(o, n) : void 0;
			}
			case "yankLine": {
				let t = $.now.cursor, n = o.pos, r = o.v;
				for (let t = 1; t < e.count; t++) {
					let e = await A(1, j(1), n, a);
					if (a()) return;
					if (!e) break;
					$.now.cursor = Lw(e.v, e.pos), n = e.pos, r = e.v;
				}
				$.now.cursor = t;
				let i = Rw(r, t)?.pos ?? o.pos;
				return L(o, r, nw(r, i.line, n.line));
			}
			case "yank": return o.anchor ? L(o, o.v, aw(o.v, o.anchor, o.pos, Mw() === "line" ? "line" : "char")) : void 0;
			case "visual": {
				let t = e.kind === "line" ? "line" : "visual";
				return Mw() === t ? ne() : (Mw() === "cursor" && ($.now.anchor = Lw(o.v, o.pos)), Pw(t), x());
			}
			case "swap": {
				let e = $.now;
				if (!e.anchor) return;
				[e.anchor, e.cursor] = [e.cursor, e.anchor], i = null;
				let t = h();
				t && (w(t.f, t.v, t.pos), x());
				return;
			}
			case "reselect": {
				if (!n || n.surface !== o.f.surface.id) return;
				let e = o.f.view(n.side), t = n.anchor && Rw(e, n.anchor), r = Rw(e, n.cursor);
				return !t || !r ? void 0 : ($.now = {
					surface: n.surface,
					side: n.side,
					anchor: n.anchor,
					cursor: n.cursor
				}, Pw(n.mode), w(o.f, e, r.pos), x());
			}
			case "step": return ie(o, e.dir, a);
			case "enter": return re(o);
			case "scroll": return I(o, e.size, e.dir, a);
		}
	}
	async function ue(e, t, n, r, i) {
		let o = n.v, s = n.pos, c = Rw(o, t)?.pos, l = Number(t.durable.container.slice(2)), u = xT(o, s.line);
		if (ST(e.f) && l && u && l !== u) {
			let e = l + Math.sign(u - l) * Math.min(Math.abs(u - l), 29), n = Lw(o, s);
			await er(l, e), a = "yank";
			for (let t = Math.min(l, e); t <= Math.max(l, e); t++) if (!await Q(() => lT(t), 6e3, i)) return;
			if (o = Jw().view($.now.side), c = Rw(o, t)?.pos, s = Rw(o, n)?.pos ?? s, e !== u) {
				tT("A selection holds at most 30 turns");
				let t = [...Array(o.count).keys()].filter((t) => xT(o, t) === e), n = t[u > l ? t.length - 1 : 0];
				s = {
					line: n,
					col: u > l ? NC(o.text(n)) : 0
				};
			}
		}
		if (!c) return;
		$.now.cursor = t;
		let d = r.motion === "w" || r.motion === "W" || r.motion === "l" || r.motion === "}" ? iw(o, c, r) : rw(o, c, s, tw(r));
		d ? await L(e, o, d) : x();
	}
	function de() {
		let e = Jw();
		if (!e) return !1;
		let n = e.surface.root(), r = Xw(), a = null;
		if (r) a = {
			v: r.view,
			pos: wT(r.view, r),
			anchor: r.from
		};
		else {
			let n = t.get(e.surface.id);
			if (n) {
				let t = e.view(n.side), r = t.count ? Rw(t, n.cursor) : null, i = r && yw(t, r.pos), o = e.surface.band();
				r && i && i.top >= o.top - 1 && i.bottom <= o.bottom + 1 && (a = {
					v: t,
					pos: r.pos,
					anchor: null
				});
			}
			if (!a) {
				let t = e.view("r"), n = t.count ? Aw(t, e.surface.band()) : null;
				n && (a = {
					v: t,
					pos: n,
					anchor: null
				});
			}
		}
		if (!a) return tT("No text in view"), !1;
		Z2(), K0(), Zn(!1);
		let o = document.activeElement;
		return o && n.ownerDocument.body !== o && o.matches("a, button, summary, input") && o.blur(), j0(!0), i = null, l = !!r, $.now = {
			surface: e.surface.id,
			side: a.v.side,
			cursor: Lw(a.v, a.pos),
			anchor: a.anchor ? Lw(a.v, a.anchor) : null
		}, Pw(a.anchor ? "visual" : "cursor"), x(), !0;
	}
	function z() {
		r++, clearTimeout(D), Mw() && ($.now && t.set($.now.surface, {
			...$.now,
			anchor: null
		}), te(), Pw(null), Iw(""), _(), e.hide(), a && (a = "", tr()), A0() && j0(!1));
	}
	function fe(e) {
		if (!Mw() || e.button !== 0) return;
		let t = e.target;
		Jw()?.surface.root()?.contains(t) && !t.closest("a, button, input, select, textarea, label, .sticky-prompt") && (c = !0, r++, clearTimeout(d), l = !1);
	}
	function pe(e) {
		if (!c) return;
		c = !1;
		let { clientX: t, clientY: n } = e;
		setTimeout(() => {
			let e = Jw();
			if (!e || !Mw()) return;
			let r = e.surface.root(), a = document.getSelection(), o = a && a.rangeCount && !a.isCollapsed && a.anchorNode && r.contains(a.anchorNode) && r.contains(a.focusNode) ? a.getRangeAt(0) : null;
			if (i = null, o) {
				let t = e.view(e.buffer.sideOf(o.startContainer) ?? "r"), n = t.posOf(o.startContainer, o.startOffset, "start"), r = t.posOf(o.endContainer, o.endOffset, "end");
				if (n && r && FC(n, r) < 0) {
					let i = a.anchorNode === o.endContainer && a.anchorOffset === o.endOffset, s = wT(t, {
						from: n,
						to: r,
						linewise: !1
					});
					return l = !0, $.now = {
						surface: e.surface.id,
						side: t.side,
						anchor: Lw(t, i ? s : n),
						cursor: Lw(t, i ? n : s)
					}, Pw("visual"), x();
				}
			}
			let s = document.caretPositionFromPoint?.(t, n), c = s ? null : document.caretRangeFromPoint?.(t, n), u = s?.offsetNode ?? c?.startContainer;
			if (!u || !r.contains(u)) return x();
			let d = e.view(e.buffer.sideOf(u) ?? "r"), f = d.posOf(u, s?.offset ?? c.startOffset, "start");
			if (!f) return x();
			f = {
				line: f.line,
				col: Math.min(f.col, NC(d.text(f.line)))
			};
			let p = yw(d, f);
			p && t < p.left && f.col > 0 && (f = {
				line: f.line,
				col: ww(d, f.line, Cw(d, f), t)
			}), te(), $.now = {
				surface: e.surface.id,
				side: d.side,
				anchor: null,
				cursor: Lw(d, f)
			}, Pw("cursor"), x();
		});
	}
	async function me() {
		let e = ++r;
		await Yo(), e === r && Mw() && (document.activeElement?.blur?.(), await se(() => e !== r || !Mw()));
	}
	return {
		enter: de,
		leave: z,
		run: ce,
		refresh: x,
		cancel: () => {
			r++;
		},
		copy: ee,
		writing: () => o > 0,
		mouseDown: fe,
		mouseUp: pe,
		searchEnter: me,
		dispose() {
			window.removeEventListener("keyup", m, !0), z(), t.clear(), n = null, e.hide();
		}
	};
}
// src/web/conversation/cursor/grammar.ts
var ET = [
	"j",
	"k",
	"0",
	"^",
	"$",
	"H",
	"M",
	"L"
], DT = [
	"h",
	"l",
	"w",
	"b",
	"e",
	"W",
	"B",
	"E",
	"%",
	"{",
	"}",
	"G"
], OT = [
	"f",
	"F",
	"t",
	"T"
], kT = {
	ArrowLeft: "h",
	ArrowRight: "l",
	ArrowUp: "k",
	ArrowDown: "j"
}, AT = {
	w: "w",
	W: "W",
	s: "s",
	p: "p",
	"\"": "\"",
	"'": "'",
	"`": "`",
	"(": "(",
	")": "(",
	b: "(",
	"[": "[",
	"]": "[",
	"{": "{",
	"}": "{",
	B: "{",
	"<": "<",
	">": "<"
}, jT = {
	d: ["half", 1],
	u: ["half", -1],
	f: ["page", 1],
	b: ["page", -1]
}, MT = [
	"Shift",
	"Control",
	"Alt",
	"Meta",
	"CapsLock",
	"AltGraph",
	"Dead"
];
[
	...ET,
	...DT,
	...OT,
	...Object.keys(kT)
];
var NT = {
	f: "F",
	F: "f",
	t: "T",
	T: "t"
};
function PT() {
	let e = "", t = "", n = "", r = !1, i = "", a, o = () => {
		e = t = n = i = "", r = !1;
	}, s = () => t || n ? Number(t || 1) * Number(n || 1) : void 0, c = (e) => (o(), {
		type: "command",
		command: e
	}), l = () => (o(), { type: "none" }), u = (t) => (e += t, { type: "pending" }), d = () => {
		let e = s();
		return e === void 0 ? {} : { count: e };
	}, f = (e, t = {}) => c({
		type: "motion",
		motion: e,
		yank: r,
		...d(),
		...t
	});
	function p(o, p) {
		if (MT.includes(o.key)) return { type: "none" };
		if (o.metaKey || o.altKey) return l();
		if (o.ctrlKey) {
			let e = jT[o.key.toLowerCase()];
			return e ? c({
				type: "scroll",
				size: e[0],
				dir: e[1]
			}) : l();
		}
		if (o.key === "Escape") return c({ type: e ? "cancel" : "escape" });
		let m = p !== "cursor";
		if (i && OT.includes(i)) return [...o.key].length === 1 ? (a = {
			motion: i,
			char: o.key
		}, f(a.motion, { char: o.key })) : l();
		if (i === "i" || i === "a") {
			if (i === "a" && o.key === "a" && m && !r) return c({ type: "annotate" });
			let e = AT[o.key];
			return e ? c({
				type: "object",
				object: e,
				around: i === "a",
				yank: r,
				...d()
			}) : l();
		}
		let h = kT[o.key] ?? o.key;
		if (i === "g") return h === "g" ? f("gg") : h === "e" ? f("ge") : h === "v" && !r ? c({ type: "reselect" }) : l();
		if (/^[1-9]$/.test(h) || h === "0" && (r ? n : t)) return r ? n += h : t += h, u(h);
		if (ET.includes(h)) return c({
			type: "row",
			motion: h,
			yank: r,
			...d()
		});
		if (DT.includes(h)) return f(h);
		if (OT.includes(h) || h === "g") return i = h, u(h);
		if (h === ";" || h === ",") return a ? f(h === ";" ? a.motion : NT[a.motion], {
			char: a.char,
			repeat: !0
		}) : l();
		if ((h === "i" || h === "a") && (r || m)) return i = h, u(h);
		if (h === "y") return r ? c({
			type: "yankLine",
			count: s() ?? 1
		}) : m ? c({ type: "yank" }) : (r = !0, u(h));
		if (r) return l();
		let g = s() ?? 1;
		switch (h) {
			case "v": return c({
				type: "visual",
				kind: "char"
			});
			case "V": return c({
				type: "visual",
				kind: "line"
			});
			case "o": return m ? c({ type: "swap" }) : l();
			case "/": return c({ type: "search" });
			case "n": return c({
				type: "searchStep",
				dir: 1
			});
			case "N": return c({
				type: "searchStep",
				dir: -1
			});
			case "]": return c({
				type: "step",
				dir: 1
			});
			case "[": return c({
				type: "step",
				dir: -1
			});
			case "Enter": return c({ type: m ? "annotate" : "enter" });
			case "i": return g === 1 && !e ? c({ type: "composer" }) : l();
			case "a": return e ? l() : c({ type: "labels" });
			default: return l();
		}
	}
	return {
		get pending() {
			return e;
		},
		key: p,
		reset: o
	};
}
// src/web/conversation/cursor/label-layout.ts
var FT = (e, t) => e.left < t.left + t.width && t.left < e.left + e.width && e.top < t.top + t.height && t.top < e.top + e.height;
function IT(e, t) {
	let n = [];
	for (let r of e) {
		let e = {
			...r,
			left: Math.max(0, Math.min(r.left, t - r.width))
		};
		for (let i = n.find((t) => FT(e, t)); i; i = n.find((t) => FT(e, t))) {
			let n = i.left + i.width + 1;
			n + e.width <= t ? e.left = n : (e.left = Math.max(0, Math.min(r.left, t - r.width)), e.top = i.top + i.height + 1);
		}
		n.push(e);
	}
	return n;
}
var LT = (e, t, n) => e.map((e, r) => [r, (e.top - n) ** 2 + (e.left - t) ** 2 / 4]).sort((e, t) => e[1] - t[1]).map(([e]) => e), RT = /*#__PURE__*/ G("<div class=label-hint data-testid=label-hint><span class=label-glyph></span> "), zT = /*#__PURE__*/ G("<div data-testid=labels><div aria-hidden=true></div><div class=sr-only role=status aria-live=polite data-testid=label-status>"), BT = /*#__PURE__*/ G("<span class=label data-testid=label>");
function VT(e) {
	return (() => {
		var t = zT(), n = t.firstChild, r = n.nextSibling;
		return $e(t, `${vx} labels`), X(n, B(V, {
			get each() {
				return e.state.labels;
			},
			children: (e) => (() => {
				var t = BT();
				return X(t, () => e.rest), T((n) => {
					var r = e.key, i = `${e.left}px`, a = `${e.top}px`, o = `${e.width}px`;
					return r !== n.e && q(t, "data-key", n.e = r), i !== n.t && nt(t, "left", n.t = i), a !== n.a && nt(t, "top", n.a = a), o !== n.o && nt(t, "width", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()
		}), null), X(n, B(H, {
			get when() {
				return e.state.hint;
			},
			get children() {
				var t = RT(), n = t.firstChild;
				return n.nextSibling, X(n, () => e.state.purpose === "copy" ? "⧉" : "✎"), X(t, () => e.state.hint, null), T(() => q(t, "data-purpose", e.state.purpose)), t;
			}
		}), null), X(r, () => e.state.say), t;
	})();
}
// src/web/conversation/cursor/labels.ts
var HT = "asdfghjklqwertyuiopzxcvbnm", UT = {
	page: HT,
	cursor: "sdcmopqruvxz"
}, WT = (e) => UT[e].length * 26;
function GT(e, t, n) {
	let r = UT[t], i = Math.min(e, WT(t)), a;
	e > i && n && (a = new Set(n.slice(0, i)));
	let o = i > r.length, s = [], c = 0;
	for (let t = 0; t < e; t++) (a ? !a.has(t) : c >= i) ? s.push(null) : (s.push(o ? r[Math.floor(c / 26)] + HT[c % 26] : r[c]), c++);
	return s;
}
function KT(e, t) {
	let n = { shown: [] };
	return e.forEach((e, r) => {
		e !== null && e.startsWith(t) && (n.shown.push({
			index: r,
			rest: e.slice(t.length)
		}), e === t && (n.match = r));
	}), n;
}
function qT(e, t, n) {
	if (n === "Backspace") return t.slice(0, -1);
	if (n.length !== 1) return null;
	let r = t + n.toLowerCase();
	return e.some((e) => e?.startsWith(r)) ? r : null;
}
// src/web/conversation/cursor/label-session.ts
var JT = (e) => e * 8 + 6, YT = 16, XT;
function ZT() {
	if (XT?.el.isConnected) return XT;
	XT?.dispose();
	let e = document.createElement("div");
	zn().appendChild(e);
	let [t, n] = Yt({
		labels: [],
		hint: "",
		purpose: "copy",
		say: ""
	}), r = Xe(() => B(VT, { state: t }), e);
	return XT = {
		el: e,
		set: (e) => {
			e.labels && n("labels", $t(e.labels, { key: "key" }));
			let { labels: t, ...r } = e;
			n(r);
		},
		dispose: () => {
			r(), e.remove();
		}
	};
}
var QT;
function $T(e) {
	let t = ZT();
	t.set({ say: "" }), clearTimeout(QT), QT = setTimeout(() => t.set({ say: e }), 50);
}
var eE, [tE, nE] = C(!1), rE = tE;
function iE(e) {
	if (cE(), !e.targets.length) return !1;
	let t = e.order ?? LT(e.targets.map((e) => e.rect), innerWidth / 2, innerHeight / 2), n = GT(e.targets.length, e.alphabet, t), r = n.filter((e) => e !== null).length;
	return ZT().set({
		purpose: e.purpose,
		hint: e.purpose === "copy" ? "Copy: type a label · Esc" : "Note: type a label · Esc"
	}), $T(`${r} label${r === 1 ? "" : "s"} to ${e.purpose}`), eE = {
		options: e,
		letters: n,
		typed: "",
		stop: () => {}
	}, nE(!0), oE(), eE.stop = sE(), !0;
}
var aE = "";
function oE(e) {
	if (!eE || !XT) return;
	let { options: t, letters: n, typed: r } = eE;
	e ??= t.targets.map((e, t) => n[t] === null ? null : e.start());
	let i = KT(n, r).shown.filter((t) => e[t.index]), a = XT.el.firstElementChild.getBoundingClientRect(), o = IT(n.flatMap((t, n) => t !== null && e[n] ? [{
		left: e[n].left - 4,
		top: e[n].top + (e[n].height - YT) / 2,
		width: JT(t.length),
		height: YT,
		i: n
	}] : []), innerWidth), s = new Map(o.map((e) => [e.i, e]));
	XT.set({ labels: i.map((e) => {
		let t = s.get(e.index);
		return {
			key: e.index,
			rest: e.rest,
			left: Math.round(t.left - a.left),
			top: Math.round(t.top - a.top),
			width: JT(e.rest.length)
		};
	}) });
}
function sE() {
	let e = hx(), { targets: t } = eE.options, n = document.documentElement, r = () => [n, ...document.querySelectorAll(".review-view, .file-view, .agent-view")].map((e) => e.scrollHeight).join(), i = r(), a = 0, o = () => {
		if (a = requestAnimationFrame(o), hx() !== e || mn() || l0() || Ov() || ro()) return cE("view");
		if (t.every((e) => !e.el.isConnected)) return cE("gone");
		let n = t.map((e, t) => eE.letters[t] === null ? null : e.start()), r = JSON.stringify(n);
		r !== aE && (aE = r, oE(n));
	};
	a = requestAnimationFrame(o), aE = "";
	let s = (e) => {
		let t = e.target;
		if (!(t === document || t instanceof Element && t.matches(".review-view, .file-view, .agent-view"))) return;
		let n = r();
		n === i && cE("scroll"), i = n;
	}, c = () => cE("scroll"), l = () => cE("resize"), u = (e) => {
		e.preventDefault(), e.stopImmediatePropagation();
		let t = (e) => {
			e.preventDefault(), e.stopImmediatePropagation();
		};
		addEventListener("click", t, {
			capture: !0,
			once: !0
		}), addEventListener("pointerup", () => setTimeout(() => removeEventListener("click", t, !0)), {
			capture: !0,
			once: !0
		}), cE("pointer");
	}, d = setInterval(() => {
		requestAnimationFrame(() => setTimeout(() => {
			i = r();
		}));
	}, 100);
	return addEventListener("scroll", s, !0), addEventListener("wheel", c, {
		capture: !0,
		passive: !0
	}), addEventListener("touchmove", c, {
		capture: !0,
		passive: !0
	}), addEventListener("resize", l), addEventListener("pointerdown", u, !0), () => {
		cancelAnimationFrame(a), clearInterval(d), removeEventListener("scroll", s, !0), removeEventListener("wheel", c, !0), removeEventListener("touchmove", c, !0), removeEventListener("resize", l), removeEventListener("pointerdown", u, !0);
	};
}
function cE(e = "closed") {
	if (!eE) return;
	let { options: t, stop: n } = eE;
	eE = void 0, nE(!1), n(), XT?.set({
		labels: [],
		hint: ""
	}), e !== "pick" && t.onClose?.(e);
}
function lE(e) {
	return !eE || e === "Backspace" || eE.options.alphabet === "cursor" && e !== e.toLowerCase() ? !1 : qT(eE.letters, eE.typed, e) !== null;
}
function uE(e) {
	if (!eE || e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key)) return "passed";
	if (e.key === "Backspace") return eE.typed = eE.typed.slice(0, -1), oE(), "taken";
	if (!lE(e.key)) return cE("key"), "closed";
	eE.typed += e.key.toLowerCase();
	let t = KT(eE.letters, eE.typed).match;
	if (t === void 0) return oE(), "taken";
	let { options: n } = eE, r = n.targets[t];
	return cE("pick"), r.el.isConnected && n.onPick(r), n.onClose?.("pick"), "closed";
}
function dE() {
	cE(), clearTimeout(QT), XT?.dispose(), XT = void 0;
}
// src/web/conversation/cursor/keys.ts
var fE = ".notes-row, .agents-panel, .rv-dropdown, .diff-hunk-menu, .status-pop, [role=dialog], [role=menu], [role=listbox]", pE = /* @__PURE__ */ new Set([
	"Enter",
	"Escape",
	"v",
	"V",
	"y",
	"a",
	"i",
	"/",
	"]",
	"["
]), mE = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function hE(e) {
	let t = PT(), n = () => {
		t.reset(), Iw("");
	}, r = (e) => {
		e.preventDefault(), e.stopImmediatePropagation();
	}, i = (i) => {
		if (i.isComposing || mn() || l0() || Ov() || ro() || s5() || mE(i.target) || i.target?.closest?.(fE)) return;
		let a = !i.getModifierState?.("AltGraph") && (i.ctrlKey || i.metaKey || i.altKey);
		if (!a && i.repeat && rE()) {
			r(i);
			return;
		}
		if (!a && aT.intercept?.(i)) {
			r(i), n();
			return;
		}
		let o = Mw();
		if (!o) {
			if (n(), a || i.repeat) return;
			if (i.key === "v") {
				r(i), e.enter();
				return;
			}
			if (i.key !== "y" && i.key !== "a") return;
			let t = Xw();
			i.key === "a" && t && aT.annotate ? (r(i), aT.annotate(t)) : i.key === "y" && t ? (r(i), e.copy(t.text, t.range)) : !t && aT.labels && (r(i), aT.labels(i.key === "y" ? "copy" : "annotate", !1));
			return;
		}
		if (a && (!i.ctrlKey || i.metaKey || i.altKey || i.shiftKey || !"dufb".includes(i.key.toLowerCase())) || i.key === "Tab" || /^F\d+$/.test(i.key) || [
			"Shift",
			"Control",
			"Alt",
			"Meta",
			"CapsLock",
			"AltGraph"
		].includes(i.key) || (i.key === "Enter" || i.key === " ") && M0(i.target) && !i.target.matches?.("input[type=checkbox]") || (r(i), i.repeat && pE.has(i.key))) return;
		cE("key");
		let s = t.key(i, o);
		Iw(t.pending), s.type === "pending" && i.key === "y" ? aT.labels?.("copy", !0) : s.type === "command" ? e.run(s.command) : s.type === "pending" && e.cancel();
	};
	return window.addEventListener("keydown", i, !0), () => window.removeEventListener("keydown", i, !0);
}
// src/web/conversation/cursor/targets.ts
var gE = `[hidden], .sr-only, svg, .anchor-link, .${vx}, table.diff-table, textarea, input, select`, _E = ".md, .prompt-text";
function vE(e) {
	if (e.matches(".mermaid-block[data-source]")) return "diagram";
	if (e.matches(".user-prompt, .ag-task")) return "prompt";
	if (e.matches(".tool-call > summary")) return "tool";
	if (e.matches(".agent-call > .ag-row")) return "agent";
	if (e.matches(".rv-fpath > [data-testid=\"rv-fpath\"]")) return "path";
	if (e.matches(".diff-hunk") && e.closest(".review-view")) return "hunk";
	let t = e.tagName;
	return !/^(PRE|CODE|A|P|H[1-6]|LI|TR)$/.test(t) || !e.closest(_E) ? null : t === "PRE" ? "code" : t === "CODE" ? e.closest("pre") ? null : "inline-code" : t === "A" ? e.hasAttribute("href") ? "link" : null : t === "P" ? e.parentElement.tagName === "LI" || e.closest("tr") || e.matches(".markdown-alert-title") || yE(e) ? null : "paragraph" : t === "LI" ? "item" : t === "TR" ? "row" : yE(e) ? null : "heading";
}
function yE(e) {
	let t = e.closest(".prompt-text");
	if (!t?.closest(".user-prompt, .ag-task")) return !1;
	let n = t.querySelectorAll(":scope > .md-block > *, :scope > :not(.md-block)");
	return n.length === 1 && (n[0] === e || n[0].querySelector(":scope > pre") === e);
}
var bE = (e) => ({
	left: e.left,
	top: e.top,
	height: e.height
});
function xE(e) {
	let t = e.ownerDocument, n = t.createTreeWalker(e, 5, { acceptNode: (e) => e.nodeType === 1 ? e.matches(gE) ? 2 : e.tagName === "IMG" ? 1 : 3 : /\S/.test(e.data) ? 1 : 3 }).nextNode();
	if (!n) return e.getBoundingClientRect();
	if (n.nodeType === 1) return n.getBoundingClientRect();
	let r = t.createRange(), i = n.data.search(/\S/);
	return r.setStart(n, i), r.setEnd(n, i + 1), r.getClientRects()[0] ?? e.getBoundingClientRect();
}
function SE(e, t) {
	switch (t) {
		case "diagram": {
			let t = e.getBoundingClientRect();
			return new DOMRect(t.x, t.y, t.width, Math.min(t.height, 24));
		}
		case "tool":
		case "agent":
		case "path": return e.getBoundingClientRect();
		case "hunk": return (e.querySelector(".diff-hunk-head > .diff-hunk-btn") ?? e).getBoundingClientRect();
		case "prompt": return xE(e.querySelector(".prompt-body") ?? e);
		default: return xE(e);
	}
}
function CE(e, t, n) {
	let r = SE(e, t);
	if (!r.height || r.top + r.height / 2 < n.top || r.top + r.height / 2 > n.bottom) return null;
	let i = e.ownerDocument.elementFromPoint(r.left + Math.min(2, r.width / 2), r.top + r.height / 2);
	return i && e.contains(i) ? bE(r) : null;
}
function wE(e) {
	let t = Dx(e, { isHidden: () => !1 }), n = t.view(), r = n.count ? Nx(n, {
		line: 0,
		col: 0
	}, {
		line: n.count - 1,
		col: n.text(n.count - 1).length
	}) : "";
	return t.dispose(), r.trim();
}
function TE(e) {
	let t = e.cloneNode(!0);
	for (let e of t.querySelectorAll("ul, ol")) e.remove();
	return wE(t);
}
function EE(e) {
	let t = e.querySelector("table.diff-table.split"), n = e.querySelectorAll(t ? "td.dl-r:not(.empty) .dt" : "tr.dl:not([data-s=\"-\"]) .dt"), r = /\+\d+,(\d+) @@/.exec(e.querySelector(".diff-hunk-btn")?.textContent ?? ""), i = e.parentElement;
	return (r ? n.length < Number(r[1]) : i?.querySelector(":scope > .diff-more") && [...i.querySelectorAll(":scope > .diff-hunk")].at(-1) === e) ? null : [...n].map((e) => e.textContent ?? "").join("\n") + "\n";
}
function DE(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		return;
	}
	let n = t?.command ?? t?.file_path ?? t?.notebook_path ?? t?.pattern ?? t?.url ?? t?.query ?? t?.description ?? t?.skill ?? t?.prompt ?? t?.message ?? t?.path;
	return typeof n == "string" ? n : void 0;
}
function OE(e, t) {
	let n = [...Object.values(e.state.turns).map((e) => e?.state === "data" ? e.turn : void 0), ...Object.values(e.agents.state.runs).map((e) => e?.state === "data" ? e.value : void 0)];
	for (let e of n) for (let n of e?.items ?? []) {
		if (n.kind !== "tools") continue;
		let e = n.calls.find((e) => e.id === t);
		if (e) return e;
	}
}
function kE(e, t, n) {
	let r = e.parentElement.getAttribute(t === "tool" ? "data-call" : "data-agent-call") ?? "", i = OE(n.session, r), a = (e.querySelector(t === "tool" ? ".call-label" : ".ag-desc")?.textContent ?? "").replace(/^\s*— /, "") || i?.name || (e.textContent ?? "").trim();
	return async () => {
		if (!i) return a;
		try {
			let e = await Fr(n.transport, n.session.id, i.inRef);
			return e.truncated !== null && (e = await Fr(n.transport, n.session.id, i.inRef, !0)), DE(e.text) ?? a;
		} catch {
			throw Error("the call’s input could not be loaded");
		}
	};
}
function AE(e, t, n) {
	switch (t) {
		case "code": return () => (e.querySelector(":scope > code") ?? e).textContent.replace(/\n$/, "");
		case "diagram": return () => e.dataset.source.replace(/\n$/, "");
		case "inline-code":
		case "path": return () => e.textContent ?? "";
		case "link": return () => e.href;
		case "item": return () => TE(e);
		case "prompt": return () => wE(e.querySelector(".prompt-text") ?? e);
		case "tool":
		case "agent": return kE(e, t, n);
		case "hunk": {
			let t = e.newLines;
			if (t) return t;
			let n = EE(e);
			return n === null ? null : () => n;
		}
		default: return () => wE(e);
	}
}
function jE(e, t, n) {
	if (!e.count) return;
	let r = n === "item" ? t.querySelector("ul, ol") : null, i = e.posOf(t, 0, "start"), a = r ? e.posOf(r.parentNode, Array.prototype.indexOf.call(r.parentNode.childNodes, r), "end") : e.posOf(t, t.childNodes.length, "end");
	if (i && a) return a.line < i.line || a.line === i.line && a.col < i.col ? {
		from: i,
		to: i
	} : {
		from: i,
		to: a
	};
}
function ME(e, t, n, r) {
	let i = [], a = (e) => {
		if (e.matches(gE)) return;
		let n = e.getBoundingClientRect();
		if ((n.width || n.height) && (n.bottom < t.top || n.top > t.bottom)) return;
		let r = vE(e);
		if (r && o(e, r), r === "diagram" || r === "code" || r === "hunk" || r === "tool" || r === "agent") return;
		let i = e.tagName === "DETAILS" && !e.open;
		for (let t = e.firstElementChild; t; t = t.nextElementSibling) i && t.tagName !== "SUMMARY" || a(t);
	}, o = (e, a) => {
		let o = CE(e, a, t);
		if (!o) return;
		let s = AE(e, a, r);
		if (!s || a === "prompt" && !e.querySelector(".prompt-text")?.textContent?.trim()) return;
		let c = jE(n, e, a), l = a === "tool" || a === "agent" || a === "diagram" || a === "path" || a === "hunk" || a === "prompt" || a === "item" || !c ? s : () => Nx(n, c.from, c.to);
		i.push({
			kind: a,
			el: e,
			rect: o,
			start: () => e.isConnected ? CE(e, a, t) : null,
			copy: s,
			quote: l,
			...c
		});
	};
	return a(e), i;
}
// src/web/conversation/cursor/wire.ts
var NE = {
	code: "code",
	diagram: "diagram source",
	"inline-code": "code",
	link: "link address",
	paragraph: "paragraph",
	heading: "heading",
	item: "list item",
	row: "table row",
	prompt: "prompt",
	tool: "tool call",
	agent: "agent call",
	path: "path",
	hunk: "new lines"
};
function PE(e) {
	let t = document.createRange();
	t.selectNodeContents(e.el);
	let n = e.kind === "item" ? e.el.querySelector("ul, ol") : null;
	return n && t.setEndBefore(n), t;
}
function FE(e, t) {
	let n = !0, r = 0, i = !1, a = !1, o = (e) => {
		let t = PE(e);
		px(e.copy()).then((r) => {
			if (n) {
				if (!r) return tT("Could not copy", !0);
				tT(`Copied ${NE[e.kind]}`), iT(t);
			}
		});
	}, s = (e) => {
		let t = r, i = hx(), a = (a) => {
			if (!n || t !== r || hx() !== i || mn() || l0() || Ov() || ro() || !e.el.isConnected) return;
			let o = Zw(), s = {
				surface: i,
				quote: a,
				onDone: () => o()
			};
			(e.kind === "diagram" || e.kind === "path" ? E5(e.kind, e.el, s) : D5(PE(e), s)) || tT("Could not add a note here", !0);
		}, o = e.quote();
		typeof o == "string" ? a(o) : o.then(a, () => {
			n && t === r && tT("Could not load the text", !0);
		});
	}, c = [
		oT("labels", (n, c) => {
			let l = Jw(), u = l?.surface.root();
			if (!l || !u) return;
			Z2(), K0(), r++, i = c && n === "copy", a = !1;
			let d = ME(u, l.surface.band(), l.view(), {
				session: e,
				transport: t
			});
			!iE({
				purpose: n,
				alphabet: i ? "cursor" : "page",
				targets: d,
				onPick: n === "copy" ? o : s
			}) && !i && tT(n === "copy" ? "Nothing to copy" : "Nothing to annotate");
		}),
		oT("intercept", (e) => !rE() || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key) ? !1 : i && !a && !lE(e.key) ? (cE("key"), !1) : (lE(e.key) && (a = !0), uE(e) !== "passed")),
		oT("annotate", (e) => {
			let t = Zw(), n = e.range.cloneRange();
			T5(e.view, e.from, e.to, {
				surface: e.surface,
				onDone: (r) => {
					if (t({ keepSelection: !r }), e.source !== "mouse") return;
					let i = document.getSelection();
					i?.removeAllRanges(), r || i?.addRange(n);
				}
			});
		}),
		oT("activateNote", (e) => {
			let t = $.now?.cursor, n = Zw();
			return G5(e, t?.node === e ? t.offset : void 0, () => n());
		})
	];
	return () => {
		n = !1;
		for (let e of c) e();
		dE();
	};
}
// src/web/conversation/cursor/SelectionMenu.tsx
var IE = /*#__PURE__*/ G("<div class=sel-menu role=menu aria-label=\"Selected text\"data-testid=selmenu tabindex=-1><div class=sel-menu-hint aria-hidden=true>Shift+right-click: browser menu"), LE = /*#__PURE__*/ G("<button type=button role=menuitem class=sel-menu-item><span></span><kbd>"), RE = (e) => !!e && (e.isContentEditable || /^(TEXTAREA|SELECT|INPUT)$/.test(e.tagName));
function zE(e) {
	let [t, n] = C(null), r, i = null, a = (e) => {
		t() && (n(null), e && i?.isConnected && i.focus({ preventScroll: !0 }), i = null);
	}, o = [{
		label: "Add note",
		key: "a",
		testid: "selmenu-note",
		act: (e) => {
			a(!1), aT.annotate?.(e);
		}
	}, {
		label: "Copy",
		key: "y",
		testid: "selmenu-copy",
		act: (t) => {
			a(!0), e.copy(t.text, t.range);
		}
	}];
	N(() => {
		let e = (e) => {
			if (e.shiftKey) return a(!1);
			if (mn() || l0() || Ov() || ro() || s5() || rE()) return;
			let t = e.target instanceof Element ? e.target : null;
			if (!t || RE(t) || t.closest(".sel-menu") || !(Jw()?.surface.root())?.contains(t)) return;
			let o = Xw();
			o?.text && (e.preventDefault(), i = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null, n({
				x: e.clientX,
				y: e.clientY,
				sel: o
			}), queueMicrotask(() => {
				if (!r) return;
				let t = r.getBoundingClientRect();
				r.style.left = `${Math.max(4, Math.min(e.clientX, innerWidth - t.width - 4))}px`, r.style.top = `${Math.max(4, Math.min(e.clientY, innerHeight - t.height - 4))}px`, r.querySelector("[role=menuitem]")?.focus({ preventScroll: !0 });
			}));
		}, o = (e) => {
			t() && !(e.target instanceof Node && r?.contains(e.target)) && a(!1);
		}, s = () => a(!1);
		window.addEventListener("contextmenu", e, !0), window.addEventListener("pointerdown", o, !0), window.addEventListener("scroll", s, !0), window.addEventListener("resize", s), window.addEventListener("blur", s), P(() => {
			window.removeEventListener("contextmenu", e, !0), window.removeEventListener("pointerdown", o, !0), window.removeEventListener("scroll", s, !0), window.removeEventListener("resize", s), window.removeEventListener("blur", s), n(null);
		});
	});
	let s = (e) => {
		let n = t();
		if (!n) return;
		e.stopPropagation();
		let i = [...r?.querySelectorAll("[role=menuitem]") ?? []], s = i.indexOf(document.activeElement), c = (t) => {
			e.preventDefault(), i[(t + i.length) % i.length]?.focus();
		};
		if (e.key === "Escape") e.preventDefault(), a(!0);
		else if (e.key === "ArrowDown") c(s + 1);
		else if (e.key === "ArrowUp") c(s - 1);
		else if (e.key === "Home") c(0);
		else if (e.key === "End") c(-1);
		else if (e.key === "Tab") e.preventDefault(), c(s + (e.shiftKey ? -1 : 1));
		else {
			let t = o.find((t) => t.key === e.key);
			t && !e.ctrlKey && !e.metaKey && !e.altKey && (e.preventDefault(), t.act(n.sel));
		}
	};
	return B(H, {
		get when() {
			return t();
		},
		children: (e) => B(vt, { get children() {
			var t = IE(), n = t.firstChild;
			t.$$contextmenu = (e) => e.preventDefault(), t.$$keydown = s;
			var i = r;
			return typeof i == "function" ? Y(i, t) : r = t, X(t, B(V, {
				each: o,
				children: (t) => (() => {
					var n = LE(), r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => t.act(e().sel), n.$$mousedown = (e) => e.preventDefault(), X(r, () => t.label), X(i, () => t.key), T(() => q(n, "data-testid", t.testid)), n;
				})()
			}), n), T((n) => {
				var r = `${e().x}px`, i = `${e().y}px`;
				return r !== n.e && nt(t, "left", n.e = r), i !== n.t && nt(t, "top", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		} })
	});
}
K([
	"keydown",
	"contextmenu",
	"mousedown",
	"click"
]);
// src/web/conversation/cursor/Cursor.tsx
var BE = /*#__PURE__*/ G("<span class=cursor-pending data-testid=cursor-pending>"), VE = /*#__PURE__*/ G("<div class=cursor-indicator data-testid=cursor-indicator aria-hidden=true>"), HE = /*#__PURE__*/ G("<div class=sr-only role=status aria-live=polite data-testid=cursor-live>"), UE = /*#__PURE__*/ G("<span class=cursor-mode-name data-testid=cursor-mode>"), WE = /*#__PURE__*/ G("<span class=cursor-notice data-testid=cursor-notice>"), GE = {
	cursor: "Cursor",
	visual: "Visual",
	line: "Visual line"
};
function KE(e) {
	let t = Et(), [n, r] = C("");
	E(M(Mw, (e, t) => {
		e === "cursor" && t && Qw() || (e ? r(e === "cursor" && !t ? "Cursor mode" : `${GE[e]} mode`) : t && r("Cursor mode off"));
	})), E(M(Qw, (e) => {
		e && r(e.text);
	}));
	let i;
	return N(() => {
		qw(hT(e.session));
		let n = TT();
		i = n;
		let r = hE(n);
		Jh(() => void n.searchEnter());
		let a = FE(e.session, t);
		E(M(hx, () => n.leave(), { defer: !0 })), E(M(zw, () => n.refresh(), { defer: !0 }));
		let o = 0, s = () => {
			Mw() && (o ||= requestAnimationFrame(() => {
				o = 0, s5() || n.refresh();
			}));
		};
		E(M(s5, (e) => {
			e || s();
		}, { defer: !0 }));
		let c = null, l = new MutationObserver((e) => {
			e.some((e) => e.type !== "childList" || [...e.addedNodes, ...e.removedNodes].some((e) => !e.classList?.contains("cursor-layer"))) && s();
		}), u = new ResizeObserver(s);
		E(M(Mw, (e) => {
			let t = e ? Jw()?.surface.root() ?? null : null;
			if (t !== c && (l.disconnect(), u.disconnect(), c = t, t)) {
				l.observe(t, {
					subtree: !0,
					childList: !0,
					characterData: !0,
					attributes: !0,
					attributeFilter: ["open", "hidden"]
				}), u.observe(t);
				for (let e of t.children) u.observe(e);
			}
		}));
		let d = () => n.cancel(), f = (e) => {
			if (n.writing() || fx() || Mw() !== "visual" && Mw() !== "line" || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
			let t = Xw();
			t?.text && e.clipboardData && (e.clipboardData.setData("text/plain", t.text), e.preventDefault(), e.stopImmediatePropagation());
		}, p = (e) => n.mouseDown(e), m = (e) => n.mouseUp(e);
		window.addEventListener("wheel", d, { passive: !0 }), window.addEventListener("scroll", s, {
			passive: !0,
			capture: !0
		}), window.addEventListener("resize", s), window.addEventListener("copy", f, !0), window.addEventListener("mousedown", p, !0), window.addEventListener("mouseup", m, !0), P(() => {
			r(), a(), Jh(void 0), l.disconnect(), u.disconnect(), cancelAnimationFrame(o), window.removeEventListener("wheel", d), window.removeEventListener("scroll", s, !0), window.removeEventListener("resize", s), window.removeEventListener("copy", f, !0), window.removeEventListener("mousedown", p, !0), window.removeEventListener("mouseup", m, !0), n.dispose(), i = void 0, qw(void 0), sT();
		});
	}), [
		B(H, {
			get when() {
				return Mw() || Qw();
			},
			get children() {
				var e = VE();
				return X(e, B(H, {
					get when() {
						return Mw();
					},
					children: (e) => (() => {
						var t = UE();
						return X(t, () => GE[e()]), t;
					})()
				}), null), X(e, B(H, {
					get when() {
						return Fw();
					},
					get children() {
						var e = BE();
						return X(e, Fw), e;
					}
				}), null), X(e, B(H, {
					get when() {
						return Qw();
					},
					children: (e) => (() => {
						var t = WE();
						return X(t, () => e().text), T(() => t.classList.toggle("failed", !!e().failed)), t;
					})()
				}), null), e;
			}
		}),
		(() => {
			var e = HE();
			return X(e, n), e;
		})(),
		B(zE, { copy: (e, t) => i?.copy(e, t) ?? Promise.resolve(!1) })
	];
}
// src/web/conversation/notes/NotesLayer.tsx
var qE = /*#__PURE__*/ G("<div class=notes-alone data-testid=notes-alone>");
function JE(e) {
	return h1(e.session.id), h5(e.session), P(() => {
		h5(void 0), l5(), x5(null), v5(/* @__PURE__ */ new Set()), t5();
	}), [
		B(Y5, {}),
		B(f5, {}),
		B(H, {
			get when() {
				return W(() => !Tb())() && t1().length;
			},
			get children() {
				return B(YE, {});
			}
		})
	];
}
function YE() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--composer-h", `${e?.offsetHeight ?? 0}px`), xn() && Xn();
	});
	return N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	}), (() => {
		var t = qE(), n = e;
		return typeof n == "function" ? Y(n, t) : e = t, X(t, B(n7, {})), t;
	})();
}
// src/web/conversation/phone/PhoneHeader.tsx
var XE = /*#__PURE__*/ G("<button type=button class=\"btn btn-text ph-action\">"), ZE = /*#__PURE__*/ G("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), QE = /*#__PURE__*/ G("<span class=updated data-testid=conn>offline, reconnecting…"), $E = /*#__PURE__*/ G("<div class=ph-meta data-testid=meta>"), eD = /*#__PURE__*/ G("<button type=button class=\"btn btn-text\"data-testid=review-btn><span aria-hidden=true>±</span><span>Review changes"), tD = /*#__PURE__*/ G("<button type=button class=\"btn btn-text\"data-testid=more-agents><span aria-hidden=true>⚇</span><span>Agents · "), nD = /*#__PURE__*/ G("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), rD = /*#__PURE__*/ G("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function iD(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = C(!1);
	E(() => {
		Vn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => rr().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = XE();
		return J(t, "click", e.onClick, !0), X(t, () => e.label), T((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && q(t, "title", n.e = r), i !== n.t && q(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var l = rD(), u = l.firstChild, d = u.firstChild, f = d.firstChild, p = f.nextSibling, m = p.nextSibling, h = m.nextSibling;
		return X(d, B(V, {
			get each() {
				return o("start");
			},
			children: s
		}), f), f.$$click = () => an(!rn()), X(f, B(lc, {})), X(p, r), J(m, "click", ko, !0), X(m, B(pc, {})), X(d, B(H, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = ZE(), n = e.firstChild;
				return J(e, "click", vn, !0), X(e, B(fc, {}), n), X(n, () => t().files.length), T(() => e.classList.toggle("active", !!gn())), e;
			}
		}), h), X(d, B(V, {
			get each() {
				return o("end");
			},
			children: s
		}), h), h.$$click = () => a(!i()), X(u, B(H, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = $E();
				return X(e, B(H, {
					get when() {
						return n()?.branch;
					},
					children: (e) => B(qc, {
						cls: "meta-branch",
						get icon() {
							return B(vc, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return W(() => !!n().repoUrl)() ? Jc(n().repoUrl, e()) : void 0;
						}
					})
				}), null), X(e, B(H, {
					get when() {
						return W(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => B(qc, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return B(yc, {});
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
				}), null), X(e, B(H, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return QE();
					}
				}), null), e;
			}
		}), null), X(u, B(H, {
			get when() {
				return i();
			},
			get children() {
				var t = nD(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return X(t, B(H, {
					get when() {
						return yi(e.session.state);
					},
					get children() {
						var e = eD();
						return e.$$click = () => {
							a(!1), _n(!1), an(!1), bi();
						}, e;
					}
				}), n), X(t, B(H, {
					get when() {
						return W(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
					},
					get children() {
						var t = tD(), n = t.firstChild.nextSibling;
						return n.firstChild, t.$$click = () => {
							a(!1), _n(!1), an(!1), Qa(!0);
						}, X(n, (() => {
							var t = W(() => !!e.session.agents.running());
							return () => t() ? `${e.session.agents.running()} running` : e.session.agents.total();
						})(), null), t;
					}
				}), n), n.$$click = () => {
					pn(), a(!1);
				}, X(n, () => on() ? "Collapse tool calls" : "Expand tool calls"), r.$$click = () => {
					Gr(), a(!1);
				}, X(r, B(H, {
					get when() {
						return zr() === "dark";
					},
					get fallback() {
						return B(hc, {});
					},
					get children() {
						return B(mc, {});
					}
				}), i), X(i, () => zr() === "dark" ? "Light theme" : "Dark theme"), T(() => n.classList.toggle("active", !!on())), t;
			}
		}), null), T((e) => {
			var t = !!rn(), n = !!yn(), r = !!i(), a = i();
			return t !== e.e && f.classList.toggle("active", e.e = t), n !== e.t && m.classList.toggle("active", e.t = n), r !== e.a && h.classList.toggle("active", e.a = r), a !== e.o && q(h, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), l;
	})();
}
K(["click"]);
// src/web/conversation/agents/ChangesAction.tsx
var aD = /*#__PURE__*/ G("<button type=button class=ag-act data-testid=agent-changes>Changes · ");
function oD(e) {
	let t = () => e.summary.edits ?? 0;
	return B(H, {
		get when() {
			return W(() => !!(t() > 0 && yi(e.session.state)))() && e.summary.turn !== void 0;
		},
		get children() {
			var n = aD();
			return n.firstChild, n.$$click = () => {
				Qa(!1), bi({
					scope: `t:${e.summary.turn}`,
					agent: e.summary.id
				});
			}, X(n, t, null), T(() => q(n, "title", `Review this agent's ${t()} edit${t() === 1 ? "" : "s"} in turn ${e.summary.turn}`)), n;
		}
	});
}
wf(oD), K(["click"]);
// src/web/conversation/agents/announce.ts
var [sD, cD] = C(""), lD = sD, uD;
function dD(e) {
	clearTimeout(uD), cD(""), queueMicrotask(() => cD(e)), uD = setTimeout(() => cD(""), 7e3);
}
var fD = (e) => e ? [`Agent ${e.type}`.trim(), e.description].filter(Boolean).join(", ") : "Agent", pD = {
	completed: "completed",
	failed: "failed",
	stopped: "stopped"
}, mD = (e) => pD[e] ?? null;
Gn(() => {
	clearTimeout(uD), cD("");
});
// src/web/conversation/agents/StopAgent.tsx
var hD = /*#__PURE__*/ G("<button type=button class=\"ag-act ag-stop\"data-testid=agent-stop>"), gD = /*#__PURE__*/ G("<span class=ag-stop-wrap data-testid=agent-stop-wrap>"), _D = /*#__PURE__*/ G("<button type=button class=ag-link data-testid=agent-stop-retry>Try again"), vD = /*#__PURE__*/ G("<span class=ag-stop-note data-testid=agent-stop-note>"), yD = /*#__PURE__*/ G("<div class=\"ctl-confirm-backdrop ag-confirm-backdrop\"data-testid=agent-stop-backdrop><div class=\"ctl-confirm danger ag-confirm\"role=alertdialog aria-modal=true aria-labelledby=ag-confirm-title aria-describedby=ag-confirm-body data-testid=agent-stop-confirm><h2 id=ag-confirm-title>Stop this agent?</h2><p id=ag-confirm-body><span class=ctl-confirm-session data-testid=agent-stop-who></span><span data-testid=agent-stop-text></span></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=agent-stop-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok danger\"data-testid=agent-stop-ok>Stop the agent"), bD = 1e4, xD = (e, t) => !!t && !!e.state.controls?.available && $v.has(t.status) && !t.statusOnly && t.runs > 0, SD = "What the agent already did (edits, commands) stays.";
function CD(e, t) {
	return e.kind === "teammate" ? e.status === "idle" ? "The teammate is waiting for a message. Stopping removes it from the team. Claude and the other agents keep running." : "The teammate stops its current work and leaves the team; the engine drops it from its list. Claude and the other agents keep running. What it already did stays." : e.parent ? `The agent that started it, “${t ? t.description || t.type : "the agent that started it"}”, sees its call as interrupted and decides what to do. Claude's turn and the other agents keep running. ${SD}` : e.background ? `It stops now. Claude is told that it was stopped, which can start a new turn. The other agents keep running. ${SD}` : `Claude is waiting for this agent. If you stop it, Claude sees the Agent call as interrupted and may ask you what to do next. Claude's turn and the other agents keep running. ${SD}`;
}
function wD(e) {
	return e.code === "network" ? {
		text: "The viewer could not be reached: nothing was stopped.",
		retry: !0
	} : e.status === 503 || e.code === "unavailable" ? {
		text: "Claude Code is not reachable: nothing was stopped.",
		retry: !0
	} : e.status === 404 || e.code === "not_found" ? {
		text: "This agent is no longer known to the session.",
		retry: !1
	} : e.status === 504 || e.code === "timeout" ? {
		text: "Claude Code did not answer in time.",
		retry: !0
	} : e.code === "unsupported" ? {
		text: "This agent cannot be stopped from here.",
		retry: !1
	} : {
		text: `Could not stop it${e.status ? ` (${e.status})` : ""}: nothing was stopped.`,
		retry: !0
	};
}
var TD = "Stop was sent, but the agent still reports running.", ED = /* @__PURE__ */ new Map(), DD = (e) => {
	ED.get(e)?.(), ED.delete(e);
};
Gn(() => {
	for (let e of [...ED.keys()]) DD(e);
});
async function OD(e, t) {
	let n = oo(t);
	if (n === "sending" || n === "stopped") return;
	DD(t), so(t, "sending");
	let r = await e.agents.stop(t, ny(), lr() ? "phone" : "desktop");
	if (oo(t) !== "sending") return;
	let i = fD(e.agents.state.agents[t]);
	if (r.ok && r.result === "stopped") so(t, "stopped"), x((n) => {
		let r = setTimeout(() => {
			DD(t), oo(t) === "stopped" && (so(t, {
				error: TD,
				retry: !0
			}), dD(`${i}: ${TD}`));
		}, bD);
		ED.set(t, () => {
			clearTimeout(r), n();
		}), E(() => {
			let n = e.agents.state.agents[t];
			n && $v.has(n.status) || (DD(t), oo(t) === "stopped" && so(t, void 0));
		});
	});
	else if (r.ok) so(t, "not-running"), dD(`${i}: it had already finished.`);
	else {
		let e = wD(r);
		so(t, {
			error: e.text,
			status: r.status,
			retry: e.retry
		}), dD(`${i}: ${e.text}`);
	}
}
function kD(e) {
	return !e || e === "sending" || e === "stopped" ? null : e === "not-running" ? {
		text: "It had already finished.",
		retry: !1
	} : {
		text: e.error,
		retry: !!e.retry
	};
}
function AD(e) {
	let t = () => e.summary.id, n = () => oo(t()), r = () => n() === "sending" || n() === "stopped", i = () => xD(e.session, e.summary), a = () => kD(n()), o = (e) => {
		r() || to() || (n() && typeof n() == "object" && so(t(), void 0), no({
			agent: t(),
			opener: e
		}));
	};
	return B(H, {
		get when() {
			return i() || a();
		},
		get children() {
			var n = gD();
			return X(n, B(H, {
				get when() {
					return i();
				},
				get children() {
					var e = hD();
					return e.$$click = (e) => o(e.currentTarget), X(e, () => r() ? "Stopping…" : "Stop"), T((t) => {
						var n = r(), i = r() ? "true" : void 0, a = r() ? "Stopping this agent" : "Stop this agent (asks first)";
						return n !== t.e && (e.disabled = t.e = n), i !== t.t && q(e, "aria-busy", t.t = i), a !== t.a && q(e, "title", t.a = a), t;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), e;
				}
			}), null), X(n, B(H, {
				get when() {
					return a();
				},
				children: (n) => (() => {
					var r = vD();
					return X(r, () => n().text, null), X(r, B(H, {
						get when() {
							return W(() => !!n().retry)() && i();
						},
						get children() {
							return [" ", (() => {
								var n = _D();
								return n.$$click = () => void OD(e.session, t()), n;
							})()];
						}
					}), null), T(() => r.classList.toggle("ag-stop-err", n().text !== "It had already finished.")), r;
				})()
			}), null), n;
		}
	});
}
Tf(AD);
function jD(e) {
	return B(H, {
		get when() {
			return to();
		},
		keyed: !0,
		children: (t) => B(MD, {
			get session() {
				return e.session;
			},
			get agent() {
				return t.agent;
			},
			get opener() {
				return t.opener;
			}
		})
	});
}
function MD(e) {
	let t, n, r = () => e.session.agents.summary(e.agent), i = () => {
		let t = r()?.parent;
		return t ? e.session.agents.summary(t) : void 0;
	}, a = !1, o = (t) => {
		if (a) return;
		a = !0, no(null);
		let n = e.opener;
		n?.isConnected && queueMicrotask(() => {
			n.isConnected && !n.disabled ? n.focus({ preventScroll: !0 }) : n.closest(".ag-actions")?.querySelector("button:not(:disabled)")?.focus({ preventScroll: !0 });
		}), t && OD(e.session, e.agent);
	};
	N(() => t.focus());
	let s = performance.now();
	E(() => {
		xD(e.session, r()) || o(!1);
	}), P(() => {
		!a && to()?.agent === e.agent && no(null);
	});
	let c = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), o(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === t ? n : t).focus());
	};
	return B(vt, {
		get mount() {
			return zn();
		},
		get children() {
			var e = yD(), a = e.firstChild, l = a.firstChild.nextSibling, u = l.firstChild, d = u.nextSibling, f = l.nextSibling.firstChild, p = f.nextSibling;
			e.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), performance.now() - s > 500 && o(!1));
			}, a.$$keydown = c, X(u, () => [r()?.type, r()?.description].filter(Boolean).join(" · ")), X(d, (() => {
				var e = W(() => !!r());
				return () => e() ? CD(r(), i()) : "";
			})()), f.$$click = () => o(!1);
			var m = t;
			typeof m == "function" ? Y(m, f) : t = f, p.$$click = () => o(!0);
			var h = n;
			return typeof h == "function" ? Y(h, p) : n = p, e;
		}
	});
}
K([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/agents/Announcer.tsx
var ND = /*#__PURE__*/ G("<div class=sr-only role=status aria-live=polite aria-atomic=true data-testid=agents-live>");
function PD(e) {
	let t = /* @__PURE__ */ new Map();
	return E(() => {
		let n = e.session.agents.state, r = [];
		for (let e of n.order) {
			let i = n.agents[e];
			if (!i) continue;
			let a = t.get(e);
			if (t.set(e, i.status), a === void 0 || a === i.status) continue;
			let o = mD(i.status);
			o && !mD(a) && r.push(`${fD(i)}: ${o}`);
		}
		r.length && dD(r.join(". "));
	}), (() => {
		var e = ND();
		return X(e, lD), e;
	})();
}
// src/web/conversation/agents/AgentView.tsx
var FD = /*#__PURE__*/ G("<span class=ag-type>"), ID = /*#__PURE__*/ G("<span class=av-name>@"), LD = /*#__PURE__*/ G("<span class=av-time>started "), RD = /*#__PURE__*/ G("<span class=av-turn>turn "), zD = /*#__PURE__*/ G("<div class=av-bar data-testid=agent-view-bar><div class=av-row><button type=button class=\"btn btn-text av-back\"data-testid=agent-view-back title=\"Back (Esc)\">← </button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2></div><div class=\"av-row av-meta\">"), BD = /*#__PURE__*/ G("<span class=av-back-to>"), VD = /*#__PURE__*/ G("<span class=ag-mark>"), HD = /*#__PURE__*/ G("<span class=ag-model>"), UD = /*#__PURE__*/ G("<div class=av-menu role=menu data-testid=agent-view-menu><button type=button role=menuitem class=ag-act data-testid=agent-show-call>"), WD = /*#__PURE__*/ G("<div class=\"av-bar av-phone\"data-testid=agent-view-bar><div class=av-row><button type=button class=av-back-ph data-testid=agent-view-back>‹</button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2><button type=button class=av-more data-testid=agent-view-more aria-label=More aria-haspopup=menu>⋯</button></div><div class=\"av-row av-meta\"><span class=av-spacer>"), GD = /*#__PURE__*/ G("<button type=button class=av-latest data-testid=agent-view-latest>↓ Latest"), KD = /*#__PURE__*/ G("<div class=agent-view data-testid=agent-view role=region aria-label=Agent><div class=av-content>"), qD = /*#__PURE__*/ G("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), JD = 40, YD = (e) => e === void 0 ? "" : new Date(e).toLocaleTimeString([], {
	hour: "2-digit",
	minute: "2-digit"
});
function XD(e) {
	let t, n, r, [i, a] = C(!0), o = Fa, s = () => {
		let t = o();
		return t ? e.session.agents.summary(t) : void 0;
	}, c = () => {
		let t = Pa();
		return t.length > 1 ? e.session.agents.summary(t[t.length - 2].agent) : void 0;
	}, l = () => nh(s()), u = !0, d = 0, f = null, p = () => t.scrollHeight - t.clientHeight - t.scrollTop, m = () => {
		let e = p() <= JD;
		e ? u = !0 : performance.now() < d && (u = !1), a(u || e);
	}, h = () => {
		f = null, t.scrollTop = t.scrollHeight, u = !0, a(!0);
	}, g = () => {
		d = performance.now() + 800, f = null;
	};
	N(() => {
		let e = new ResizeObserver(() => {
			Ia() && (f && performance.now() < f.until ? Math.abs(t.scrollTop - f.top) >= 1 && (t.scrollTop = f.top) : (f = null, u && !Wh() ? t.scrollTop = t.scrollHeight : a(p() <= JD)));
		});
		e.observe(n), P(() => e.disconnect()), P(qa());
	}), E(M(() => Pa().map((e) => e.agent).join("/"), (e, n) => {
		if (!e) {
			f = null;
			return;
		}
		let i = !!n && n.startsWith(`${e}/`), o = Pa().at(-1).scrollTop;
		u = !i && o === 0 && l().ticking, f = i ? {
			top: o,
			until: performance.now() + 1500
		} : null, queueMicrotask(() => {
			u ? t.scrollTop = t.scrollHeight : t.scrollTop !== o && (t.scrollTop = o), a(u || p() <= JD), n || r?.focus({ preventScroll: !0 });
		});
	}));
	let _ = (e) => {
		b(!1), Ua(e, t.scrollTop);
	}, v = () => {
		b(!1), Wa();
	}, [y, b] = C(!1);
	E(M(Fa, () => b(!1))), N(() => {
		let e = (e) => {
			if (!Ia() || e.isComposing || mn() || l0() || Ov() || ro()) return;
			let n = e.target;
			if (n && (n.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), y() ? b(!1) : v();
				return;
			}
			if (e.ctrlKey || e.metaKey || e.altKey || e.key === " " && n && /^(BUTTON|SUMMARY|A)$/.test(n.tagName) || n && n.closest(".agents-panel")) return;
			let r = t.clientHeight - 56, i = (n) => {
				e.preventDefault(), t.scrollBy({
					top: n,
					behavior: "instant"
				});
			};
			switch (e.key) {
				case "j":
					g(), i(84);
					break;
				case "k":
					g(), i(-84);
					break;
				case "d":
					g(), i(t.clientHeight / 2);
					break;
				case "u":
					g(), i(-t.clientHeight / 2);
					break;
				case " ":
					g(), i(e.shiftKey ? -r : r);
					break;
				case "g":
					g(), e.preventDefault(), t.scrollTo({
						top: 0,
						behavior: "instant"
					});
					break;
				case "G":
				case "End":
					e.preventDefault(), h();
					break;
				case "e": e.repeat || (e.preventDefault(), pn());
			}
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	let x = () => (() => {
		var t = zD(), n = t.firstChild, i = n.firstChild;
		i.firstChild;
		var a = i.nextSibling, o = a.firstChild, u = n.nextSibling;
		i.$$click = v, X(i, B(H, {
			get when() {
				return c();
			},
			fallback: "Conversation",
			children: (e) => (() => {
				var t = BD();
				return X(t, () => e().description || e().type), t;
			})()
		}), null);
		var d = r;
		return typeof d == "function" ? Y(d, a) : r = a, X(a, B(H, {
			get when() {
				return s()?.type;
			},
			get children() {
				var e = FD();
				return X(e, () => s().type), e;
			}
		}), o), X(o, () => s()?.description ?? ""), X(u, B(s2, { get st() {
			return l();
		} }), null), X(u, () => eh(s()).map((e) => (() => {
			var t = VD();
			return X(t, e), t;
		})()), null), X(u, B(H, {
			get when() {
				return s()?.name;
			},
			get children() {
				var e = ID();
				return e.firstChild, X(e, () => s().name, null), e;
			}
		}), null), X(u, B(H, {
			get when() {
				return Xm(s()?.model);
			},
			children: (e) => (() => {
				var t = HD();
				return X(t, e), T(() => q(t, "title", s()?.model)), t;
			})()
		}), null), X(u, B(H, {
			get when() {
				return s()?.startedAt;
			},
			get children() {
				var e = LD();
				return e.firstChild, X(e, () => YD(s().startedAt), null), e;
			}
		}), null), X(u, B(H, {
			get when() {
				return s()?.turn !== void 0;
			},
			get children() {
				var e = RD();
				return e.firstChild, X(e, () => s().turn, null), e;
			}
		}), null), X(u, B(by, {
			get session() {
				return e.session;
			},
			get summary() {
				return s();
			},
			place: "view"
		}), null), t;
	})();
	return B(xy.Provider, {
		value: {
			push: _,
			scroller: () => t
		},
		get children() {
			var a = KD(), u = a.firstChild;
			a.addEventListener("scroll", m), a.$$keydown = (e) => {
				/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key) && g();
			}, a.$$pointerdown = (e) => {
				e.target === t && g();
			}, a.$$touchmove = g, a.addEventListener("wheel", (e) => {
				e.stopPropagation(), g();
			});
			var d = t;
			typeof d == "function" ? Y(d, a) : t = a, X(a, B(H, {
				get when() {
					return lr();
				},
				get fallback() {
					return x();
				},
				get children() {
					var t = WD(), n = t.firstChild, i = n.firstChild, a = i.nextSibling, o = a.firstChild, u = a.nextSibling, d = n.nextSibling, f = d.firstChild;
					i.$$click = v;
					var p = r;
					return typeof p == "function" ? Y(p, a) : r = a, X(a, B(H, {
						get when() {
							return s()?.type;
						},
						get children() {
							var e = FD();
							return X(e, () => s().type), e;
						}
					}), o), X(o, () => s()?.description ?? ""), u.$$click = () => b(!y()), X(d, B(s2, { get st() {
						return l();
					} }), f), X(d, B(H, {
						get when() {
							return Xm(s()?.model);
						},
						children: (e) => (() => {
							var t = HD();
							return X(t, e), T(() => q(t, "title", s()?.model)), t;
						})()
					}), f), X(d, B(H, {
						get when() {
							return W(() => !!s())() && Sf();
						},
						get children() {
							return B(bt, {
								get component() {
									return Sf();
								},
								get session() {
									return e.session;
								},
								get summary() {
									return s();
								},
								place: "view"
							});
						}
					}), null), X(t, B(H, {
						get when() {
							return W(() => !!y())() && s();
						},
						get children() {
							var t = UD(), n = t.firstChild;
							return n.$$click = () => {
								b(!1), dy(e.session, s().id);
							}, X(n, () => s().turn === void 0 ? "Show call (not placed yet)" : "Show call"), X(t, B(H, {
								get when() {
									return bf();
								},
								get children() {
									return B(bt, {
										get component() {
											return bf();
										},
										get session() {
											return e.session;
										},
										get summary() {
											return s();
										},
										place: "view"
									});
								}
							}), null), T(() => n.disabled = s().turn === void 0), t;
						}
					}), null), T((e) => {
						var t = c() ? `Back to ${c().description || c().type}` : "Back to the conversation", n = y();
						return t !== e.e && q(i, "aria-label", e.e = t), n !== e.t && q(u, "aria-expanded", e.t = n), e;
					}, {
						e: void 0,
						t: void 0
					}), t;
				}
			}), u);
			var f = n;
			return typeof f == "function" ? Y(f, u) : n = u, X(u, B(H, {
				get when() {
					return o();
				},
				keyed: !0,
				children: (t) => B(H, {
					get when() {
						return !s()?.statusOnly;
					},
					get fallback() {
						return qD();
					},
					get children() {
						return B(Ly, {
							get session() {
								return e.session;
							},
							agent: t,
							depth: 0
						});
					}
				})
			})), X(a, B(H, {
				get when() {
					return W(() => !!Ia())() && !i();
				},
				get children() {
					var e = GD();
					return e.$$click = h, e;
				}
			}), null), T((e) => {
				var t = !!Ia(), n = !Ia();
				return t !== e.e && a.classList.toggle("open", e.e = t), n !== e.t && (a.hidden = e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), a;
		}
	});
}
K([
	"click",
	"touchmove",
	"pointerdown",
	"keydown"
]);
// src/web/conversation/App.tsx
var ZD = /*#__PURE__*/ G("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function QD(e) {
	let t = or(), n = () => t() === "phone";
	return E(() => {
		zn().classList.toggle("turns-open", rn());
	}), E(() => {
		zn().classList.toggle("files-pinned", gn());
	}), E(() => {
		zn().classList.toggle("file-open", !!Z()), Z() && Oo();
	}), E(() => {
		zn().classList.toggle("agent-open", Ia());
	}), E(() => {
		zn().classList.toggle("agents-open", Xa() && e.session.agents.on());
	}), E(() => Ky(e.session.agents.clockOffset())), P(() => zn().classList.remove("turns-open", "files-pinned", "file-open", "agent-open", "agents-open")), P(Op), ps(e.session, Et()), N(() => P(n() ? Z9() : o4(e.session))), E(() => {
		n() && Z() && (_n(!1), an(!1));
	}), E(() => {
		n() && Xa() && an(!1);
	}), E(() => {
		n() && rn() && Qa(!1);
	}), E(() => {
		n() && (Z() || hi()) && Qa(!1);
	}), [
		B(H, {
			get when() {
				return n();
			},
			get fallback() {
				return B(Yc, { get session() {
					return e.session;
				} });
			},
			get children() {
				return B(iD, { get session() {
					return e.session;
				} });
			}
		}),
		B(Uh, { get session() {
			return e.session;
		} }),
		B(H, {
			get when() {
				return W(() => !!n())() && (rn() || gn() || Xa() && e.session.agents.on());
			},
			get children() {
				var e = ZD();
				return e.$$click = () => {
					an(!1), _n(!1), Qa(!1);
				}, e;
			}
		}),
		B(pg, {}),
		B(Z7, { get session() {
			return e.session;
		} }),
		B(M2, { get session() {
			return e.session;
		} }),
		B(t9, { get session() {
			return e.session;
		} }),
		B(H, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return B(XD, { get session() {
					return e.session;
				} });
			}
		}),
		B(H, {
			get when() {
				return n();
			},
			get fallback() {
				return B(K9, { get session() {
					return e.session;
				} });
			},
			get children() {
				return B(wS, { get session() {
					return e.session;
				} });
			}
		}),
		B(zh, { get session() {
			return e.session;
		} }),
		B(H, {
			get when() {
				return n() || !Tb();
			},
			get children() {
				return [B(ux, { get session() {
					return e.session;
				} }), B(ex, { get session() {
					return e.session;
				} })];
			}
		}),
		B(j7, { get session() {
			return e.session;
		} }),
		B(SC, { get session() {
			return e.session;
		} }),
		B(H, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return [B(jD, { get session() {
					return e.session;
				} }), B(PD, { get session() {
					return e.session;
				} })];
			}
		}),
		B(Em, {}),
		B(H, {
			get when() {
				return !n();
			},
			get children() {
				return B(KE, { get session() {
					return e.session;
				} });
			}
		}),
		B(H, {
			get when() {
				return !n();
			},
			get children() {
				return B(JE, { get session() {
					return e.session;
				} });
			}
		}),
		B(H, {
			get when() {
				return !n();
			},
			get children() {
				return B(EC, {});
			}
		})
	];
}
K(["click"]);
// src/web/conversation/data/controls.ts
function $D(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = eO(e), r = eO(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var eO = (e) => e.epoch ?? e.state?.epoch;
function tO(e, t) {
	return e?.available ? $D(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function nO(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !Ct.includes(e)) return;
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
				i !== "agent" && i !== "agents" && Number.isFinite(o) && r !== void 0 && r !== "" && (a = o);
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
var rO = { state: "unloaded" }, iO = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function aO(e, t = {}) {
	let n = t.transport ?? At(e), r = t.maxConcurrent ?? 6, [i, a] = Yt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: [],
		controls: null,
		protocol: null,
		sessionStatus: null
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), m = [], h, g = !1, _ = ry(n, {
		index: () => i.index,
		visibility: t.visibility
	}), v = /* @__PURE__ */ new Map(), y = [], b = 0, x = () => {
		for (; b < r && y.length;) b++, y.shift()();
	}, S = (e) => {
		let t = i.index?.turns[e - 1];
		return t && t.n === e && t.sealed ? t.rev : void 0;
	};
	function C(e, t) {
		let r = (v.get(e) ?? 0) + 1;
		v.set(e, r), y.push(async () => {
			try {
				let o = await n.fetch(`t/${e}${t === void 0 ? "" : `?rev=${t}`}`);
				if (!o.ok) throw Error(`turn ${e}: ${o.status}`);
				let s = await o.json();
				if (g || v.get(e) !== r) return;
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
					g || v.get(e) !== r || (i.turns[e]?.state === "data" ? w(e, !1) : a("turns", e, rO));
				}, 2e3);
			} finally {
				b--, x();
			}
		}), x();
	}
	let w = (e, t) => a("turns", e, nn((e) => {
		e.state === "data" && (e.stale = t);
	}));
	function T(e) {
		a("turns", e, {
			state: "loading",
			rev: S(e) ?? 0
		}), C(e, S(e));
	}
	function D(e) {
		let t = i.turns[e];
		t && t.state !== "unloaded" && (t.state === "data" && w(e, !0), C(e, S(e)));
	}
	let O = (e) => {
		e.ops && a("prompt", {
			reachable: Object.values(e.ops).some(Boolean),
			ops: e.ops
		});
		for (let t of c) t(e);
	}, k = (e) => {
		f.has(e.id) || e.state === "closed" || i.asks.findIndex((t) => t.id === e.id) < 0 && a("asks", i.asks.length, e);
	}, j = (e) => {
		let t = !f.has(e.id);
		if (f.add(e.id), t) for (let t of l) t(e);
		a("asks", i.asks.filter((t) => t.id !== e.id));
	}, M = (e) => {
		if (a("queued", $t(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, N = (e) => {
		let t = $D(i.controls, e);
		t !== i.controls && a("controls", $t(t));
	}, P = (e) => {
		a("sessionStatus", $t(e));
	}, F = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, status: s, ...c } = e;
		if (s && P(s), e.protocol && a("protocol", { ...e.protocol }), o && N(o), r && a("queued", $t(r, { key: "id" })), n) for (let e of n) k(e);
		t && a("prompt", t);
		let l = i.index?.turns.length;
		A(() => {
			a("index", $t(c, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = c.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (v.set(t, (v.get(t) ?? 0) + 1), a("turns", t, rO)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && D(t);
			}
		});
		let u = c.turns.at(-1);
		if (u && !u.sealed && (i.turns[u.n]?.state ?? "unloaded") === "unloaded" && T(u.n), l !== void 0 && c.turns.length > l) for (let e of m) e({
			n: c.turns.length,
			live: !1,
			added: c.turns.length - l
		});
	}, I = ({ n: e }) => {
		D(e);
		for (let t of m) t({
			n: e,
			live: !1,
			added: 0
		});
	}, ee = (e) => {
		let t = i.turns[e.n], n = iO(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - iO(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? D(e.n) : A(() => {
				a("turns", e.n, nn((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && C(e.n, void 0);
		for (let t of m) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, L;
	async function te(e = 0) {
		if (!g) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (g || (F(r), g)) return;
			h = nO(n, {
				since: r.seq,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => {
					e === "live" && i.status !== "live" && _.onReconnect(), a("status", e);
				},
				handlers: {
					index: F,
					turn: I,
					live: ee,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: O,
					prompt: (e) => a("prompt", e),
					ask: k,
					"ask-done": j,
					queue: M,
					controls: N,
					worktree: () => p.forEach((e) => e()),
					status: P,
					agents: _.applyAgents,
					agent: _.applyAgent
				}
			});
		} catch (t) {
			if (g) return;
			a("status", t.message === "missing" ? "missing" : "offline"), L = setTimeout(() => void te(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return te(), {
		id: e,
		state: i,
		ensureLoaded(e) {
			(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && T(e);
		},
		useTurn(e) {
			let t = typeof e == "function" ? e : () => e;
			return E(() => {
				let e = t();
				(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && T(e);
			}), () => i.turns[t()] ?? rO;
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
			let t = tO(i.controls, e);
			t && t !== i.controls && a("controls", $t(t));
		},
		agents: _,
		close() {
			g = !0, _.close(), clearTimeout(L), h?.close();
		}
	};
}
function oO(e, t) {
	return x((n) => {
		let r = aO(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function sO(e) {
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
function cO(e) {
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
				let c = new TextDecoder(), l = sO((e, t, r) => {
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
var lO = /*#__PURE__*/ G("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), uO = xt.major, dO;
function fO() {
	return lO();
}
var pO = (e) => !e || e.major === uO;
function mO(e) {
	let [t, n] = C("pending");
	E(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (pO(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: uO
		});
	});
	let r = e.options.on ?? {};
	return E(M([Cn, Tn], ([e, t]) => r.turn?.(e, t))), E(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: nC(e)
		}));
		r.ask?.(t);
	}), E(M(() => W1() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), E(M(() => e.session.state.status, (e) => r.status?.(e))), B(ze, { get children() {
		return [B(U, {
			get when() {
				return t() === "update";
			},
			get children() {
				return B(fO, {});
			}
		}), B(U, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return B(Tt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return B(ur, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return B(QD, { get session() {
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
function hO(e, t) {
	if (dO) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Hn(!0), Un(e), Rr(e), Kn(), ir(t.actions ?? []), Zr(), t.theme ? ni(t.theme) : Wr();
	let r = oO(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Xe(() => B(mO, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, dO = void 0, i(), r.close(), Gl(), Xl(), Jn(void 0), c0(), Yv(), Kn(), ir([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--status-h",
			"--header-h",
			"--bar-top",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "review-open", "mmd-locked", "agent-open", "agents-open"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		Un(void 0), Hn(!1), Rr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return dO = o, Object.assign(o, {
		unmount: o,
		openAsk: P0
	});
}
export { Ct as SSE_NAMES, uO as SUPPORTED_PROTOCOL_MAJOR, cO as fetchEvents, hO as mountConversation };
