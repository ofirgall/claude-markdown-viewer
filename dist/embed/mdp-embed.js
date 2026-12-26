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
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = typeof Proxy == "function", s = Symbol("solid-track"), c = { equals: i }, l = null, u = me, d = 1, f = 2, p = {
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
		return R(s, !0);
	} finally {
		_ = n, h = r;
	}
}
function S(e) {
	return () => j(() => ye(e));
}
function C(e, t) {
	t = t ? Object.assign({}, c, t) : c;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [se.bind(n), (e) => (typeof e == "function" && (e = g && g.running && g.sources.has(n) ? e(n.tValue) : e(n.value)), ce(n, e))];
}
function w(e, t, n) {
	le(de(e, t, !0, d));
}
function T(e, t, n) {
	le(de(e, t, !1, d));
}
function E(e, t, n) {
	u = he;
	let r = de(e, t, !1, d), i = ae && L(ae);
	i && (r.suspense = i), n && n.render || (r.user = !0), y ? y.push(r) : le(r);
}
function D(e, t, n) {
	n = n ? Object.assign({}, c, n) : c;
	let r = de(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, le(r), se.bind(r);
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
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = m, g && e && u ? (g.promises.delete(e), u = !1, R(() => {
			g.running = !0, N(t, n);
		}, !1)) : N(t, n)), t;
	}
	function N(e, t) {
		R(() => {
			t === void 0 && b(() => e), A(t === void 0 ? f ? "ready" : "unresolved" : "errored"), S(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function F() {
		let e = ae && L(ae), t = y(), n = x();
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
		if (n !== void 0) M(s, void 0, xe(n), t);
		else return O(r) ? (s = r, "v" in r ? (r.s === 1 ? M(s, r.v, void 0, t) : M(s, void 0, xe(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), R(() => {
			A(f ? "refreshing" : "pending"), E();
		}, !1), r.then((e) => M(r, e, void 0, t), (e) => M(r, void 0, xe(e), t)))) : (M(s, r, void 0, t), r);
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
	let te = h;
	return p ? w(() => (te = h, I(!1))) : I(!1), [F, {
		refetch: (e) => ee(te, () => I(e)),
		mutate: b
	}];
}
function A(e) {
	return R(e, !1);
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
		return R(t, !0);
	} catch (e) {
		Ce(e);
	} finally {
		h = n, _ = r;
	}
}
var [te, ne] = /*@__PURE__*/ C(!1);
function re(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: Te(n),
		defaultValue: e
	};
}
function L(e) {
	let t;
	return h && h.context && (t = h.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function ie(e) {
	let t = D(e), n = D(() => we(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var ae;
function oe(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function se() {
	let e = g && g.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === d) le(this);
		else {
			let e = v;
			v = null, R(() => ge(this), !1), v = e;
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
			if (e) this.observerSlots && this.observerSlots.length === e.length || oe(this), e.push(_), this.observerSlots.push(_.sources.length - 1);
			else {
				let e = [_], t = [_.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && g.sources.has(this) ? this.tValue : this.value;
}
function ce(e, t, n) {
	let r = g && g.running && g.sources.has(e) ? e.tValue : e.value;
	if (!e.comparator || !e.comparator(r, t)) {
		if (g) {
			let r = g.running;
			(r || !n && g.sources.has(e)) && (g.sources.add(e), e.tValue = t), r || (e.value = t);
		} else e.value = t;
		e.observers && e.observers.length && R(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = g && g.running;
				r && g.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? v.push(n) : y.push(n), n.observers && _e(n)), r ? n.tState = d : n.state = d);
			}
			if (v.length > 1e6) throw v = [], Error();
		}, !1);
	}
	return t;
}
function le(e) {
	if (!e.fn) return;
	ye(e, !0);
	let t = b;
	ue(e, g && g.running && g.sources.has(e) ? e.tValue : e.value, t), g && !g.running && g.sources.has(e) && queueMicrotask(() => {
		R(() => {
			g && (g.running = !0), _ = h = e, ue(e, e.tValue, t), _ = h = null;
		}, !1);
	});
}
function ue(e, t, n) {
	let r, i = h, a = _;
	_ = h = e;
	try {
		r = e.fn(t);
	} catch (t) {
		return e.pure && (g && g.running ? (e.tState = d, e.tOwned && e.tOwned.forEach((e) => ye(e)), e.tOwned = void 0) : (e.state = d, e.owned && e.owned.forEach((e) => ye(e)), e.owned = null)), e.updatedAt = n + 1, Ce(t);
	} finally {
		_ = a, h = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? ce(e, r, !0) : g && g.running && e.pure ? (g.sources.has(e) || (e.value = r), g.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
}
function de(e, t, n, r = d, i) {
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
function fe(e) {
	let t = g && g.running;
	if ((t ? e.tState : e.state) === 0) return;
	if ((t ? e.tState : e.state) === f) return ge(e);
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
		if ((t ? e.tState : e.state) === d) le(e);
		else if ((t ? e.tState : e.state) === f) {
			let t = v;
			v = null, R(() => ge(e, n[0]), !1), v = t;
		}
	}
}
function R(e, t) {
	if (v) return e();
	let n = !1;
	t || (v = []), y ? n = !0 : y = [], b++;
	try {
		let t = e();
		return pe(n), t;
	} catch (e) {
		n || (y = null), v = null, Ce(e);
	}
}
function pe(e) {
	if (v &&= (me(v), null), e) return;
	let t;
	if (g) {
		if (!g.promises.size && !g.queue.size) {
			let e = g.sources, n = g.disposed;
			y.push.apply(y, g.effects), t = g.resolve;
			for (let e of y) "tState" in e && (e.state = e.tState), delete e.tState;
			g = null, R(() => {
				for (let e of n) ye(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) ye(t.owned[e]);
					t.tOwned && (t.owned = t.tOwned), delete t.tValue, delete t.tOwned, t.tState = 0;
				}
				ne(!1);
			}, !1);
		} else if (g.running) {
			g.running = !1, g.effects.push.apply(g.effects, y), y = null, ne(!0);
			return;
		}
	}
	let n = y;
	y = null, n.length && R(() => u(n), !1), t && t();
}
function me(e) {
	for (let t = 0; t < e.length; t++) fe(e[t]);
}
function he(e) {
	let n, i = 0;
	for (n = 0; n < e.length; n++) {
		let t = e[n];
		t.user ? e[i++] = t : fe(t);
	}
	if (t.context) {
		if (t.count) {
			t.effects ||= [], t.effects.push(...e.slice(0, i));
			return;
		}
		r();
	}
	for (t.effects && (t.done || !t.count) && (e = [...t.effects, ...e], i += t.effects.length, delete t.effects), n = 0; n < i; n++) fe(e[n]);
}
function ge(e, t) {
	let n = g && g.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === d ? i !== t && (!i.updatedAt || i.updatedAt < b) && fe(i) : e === f && ge(i, t);
		}
	}
}
function _e(e) {
	let t = g && g.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = f : r.state = f, r.pure ? v.push(r) : y.push(r), r.observers && _e(r));
	}
}
function ve(e) {
	g && g.sources.has(e) && (g.sources.delete(e), delete e.tValue);
}
function ye(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || oe(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !g || ve(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) ye(e.tOwned[n]);
		delete e.tOwned;
	}
	if (g && g.running && e.pure) be(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) ye(e.owned[n]);
		e.owned = null;
	}
	if (t || ve(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	g && g.running ? e.tState = 0 : e.state = 0;
}
function be(e, t) {
	if (t || (e.tState = 0, g.disposed.add(e), ve(e)), e.owned) for (let t = 0; t < e.owned.length; t++) be(e.owned[t]);
}
function xe(e) {
	return e instanceof Error ? e : Error(typeof e == "string" ? e : "Unknown error", { cause: e });
}
function Se(e, t, n) {
	try {
		for (let n of t) n(e);
	} catch (e) {
		Ce(e, n && n.owner || null);
	}
}
function Ce(e, t = h) {
	let n = l && t && t.context && t.context[l], r = xe(e);
	if (!n) throw r;
	y ? y.push({
		fn() {
			Se(r, n, t);
		},
		state: d
	}) : Se(r, n, t);
}
function we(e) {
	if (typeof e == "function" && !e.length) return we(e());
	if (Array.isArray(e)) {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = we(e[n]);
			if (Array.isArray(r)) {
				if (r.length < 32768) t.push.apply(t, r);
				else for (let e = 0; e < r.length; e++) t.push(r[e]);
			} else t.push(r);
		}
		return t;
	}
	return e;
}
function Te(e, t) {
	return function(t) {
		let n;
		return T(() => n = j(() => (h.context = {
			...h.context,
			[e]: t.value
		}, ie(() => t.children))), void 0), n;
	};
}
var Ee = Symbol("fallback");
function De(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function Oe(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0, c = t.length > 1 ? [] : null;
	return P(() => De(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[s], j(() => {
			let e, t, s, m, h, g, _, v, y;
			if (u === 0) o !== 0 && (De(a), a = [], r = [], i = [], o = 0, c &&= []), n.fallback && (r = [Ee], i[0] = x((e) => (a[0] = e, n.fallback())), o = 1);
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
function ke(e, t, n = {}) {
	let r = [], i = [], a = [], o = [], c = 0, l;
	return P(() => De(a)), () => {
		let u = e() || [], d = u.length;
		return u[s], j(() => {
			if (d === 0) return c !== 0 && (De(a), a = [], r = [], i = [], c = 0, o = []), n.fallback && (r = [Ee], i[0] = x((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === Ee && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? o[l](() => u[l]) : l >= r.length && (i[l] = x(f));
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
function z(e, t) {
	return j(() => e(t || {}));
}
function Ae() {
	return !0;
}
var je = {
	get(e, t, n) {
		return t === a ? n : e.get(t);
	},
	has(e, t) {
		return t === a || e.has(t);
	},
	set: Ae,
	deleteProperty: Ae,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: Ae,
			deleteProperty: Ae
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function Me(e) {
	return (e = typeof e == "function" ? e() : e) ? e : {};
}
function Ne() {
	for (let e = 0, t = this.length; e < t; ++e) {
		let t = this[e]();
		if (t !== void 0) return t;
	}
}
function Pe(...e) {
	let t = !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t ||= !!r && a in r, e[n] = typeof r == "function" ? (t = !0, D(r)) : r;
	}
	if (o && t) return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = Me(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in Me(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(Me(e[n])));
			return [...new Set(t)];
		}
	}, je);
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
				get: Ne.bind(n[t] = [o.get.bind(i)])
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
function Fe(e, ...t) {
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
			}, je);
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
		}, je)), a;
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
var Ie = 0;
function Le() {
	return t.context ? t.getNextContextId() : `cl-${Ie++}`;
}
var Re = (e) => `Stale read from <${e}>.`;
function B(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(Oe(() => e.each, e.children, t || void 0));
}
function ze(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(ke(() => e.each, e.children, t || void 0));
}
function V(e) {
	let t = e.keyed, n = D(() => e.when, void 0, void 0), r = t ? n : D(n, void 0, { equals: (e, t) => !e == !t });
	return D(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? j(() => a(t ? i : () => {
				if (!j(r)) throw Re("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function Be(e) {
	let t = ie(() => e.children), n = D(() => {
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
			if (j(n)()?.[0] !== r) throw Re("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function H(e) {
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
]), qe = /*#__PURE__*/ new Set(/* @__PURE__ */ "altGlyph.altGlyphDef.altGlyphItem.animate.animateColor.animateMotion.animateTransform.circle.clipPath.color-profile.cursor.defs.desc.ellipse.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feDropShadow.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.filter.font.font-face.font-face-format.font-face-name.font-face-src.font-face-uri.foreignObject.g.glyph.glyphRef.hkern.image.line.linearGradient.marker.mask.metadata.missing-glyph.mpath.path.pattern.polygon.polyline.radialGradient.rect.set.stop.svg.switch.symbol.text.textPath.tref.tspan.use.view.vkern".split(".")), Je = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, U = (e) => D(() => e());
function Ye(e, t, n) {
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
var Xe = "_$DX_DELEGATE";
function Ze(e, t, n, r = {}) {
	let i;
	return x((r) => {
		i = r, t === document ? e() : Y(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function W(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => j(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function G(e, t = window.document) {
	let n = t[Xe] || (t[Xe] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, dt));
	}
}
function K(e, t, n) {
	st(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function Qe(e, t, n, r) {
	st(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function $e(e, t, n) {
	st(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function et(e, t) {
	st(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function q(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function tt(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (lt(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (lt(e, i, !0), n[i] = o);
	}
	return n;
}
function nt(e, t, n) {
	if (!t) return n ? K(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function rt(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function it(e, t = {}, n, r) {
	let i = {};
	return r || T(() => i.children = ft(e, t.children, i.children)), T(() => typeof t.ref == "function" && J(t.ref, e)), T(() => at(e, t, n, !0, i, !0)), i;
}
function J(e, t, n) {
	return j(() => e(t, n));
}
function Y(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return ft(e, t, r, n);
	T((r) => ft(e, t(), r, n), r);
}
function at(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = ut(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || ft(e, t.children) : i[o] = ut(e, o, t[o], i[o], n, a, t);
}
function ot(e) {
	let n, r;
	return !st() || !(n = t.registry.get(r = gt())) ? e() : (t.completed && t.completed.add(n), t.registry.delete(r), n);
}
function st(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function ct(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function lt(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function ut(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return nt(e, n, r);
	if (t === "classList") return tt(e, n, r);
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
		(a || n) && (q(e, i, n, a), a && G([i]));
	} else if (t.slice(0, 5) === "attr:") K(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") $e(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = He.has(t)) || !i && ((u = Ge(t, e.tagName)) || (c = Ve.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (st(e)) return n;
		t === "class" || t === "className" ? et(e, n) : s && !c && !l ? e[ct(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && Je[t.split(":")[0]];
		r ? Qe(e, r, t, n) : K(e, Ue[t] || t, n);
	}
	return n;
}
function dt(e) {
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
function ft(e, t, n, r, i) {
	let a = st(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = ht(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = ht(e, n, r);
	} else if (o === "function") return T(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = ft(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (pt(o, t, n, i)) return T(() => n = ft(e, o, n, r, !0)), () => n;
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
			if (n = ht(e, n, r), s) return n;
		} else c ? n.length === 0 ? mt(e, o, r) : Ye(e, n, o) : (n && ht(e), mt(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = ht(e, n, r, t);
			ht(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function pt(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = pt(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = pt(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function mt(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function ht(e, t, n, r) {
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
function gt() {
	return t.getNextContextId();
}
var _t = "http://www.w3.org/2000/svg";
function vt(e, t = !1, n = void 0) {
	return t ? document.createElementNS(_t, e) : document.createElement(e, { is: n });
}
function yt(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = I(), o, s = !!t.context;
	return E(() => {
		s && (I().user = s = !1), o ||= ee(a, () => D(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = C(!1);
			x((n) => Y(t, () => e() ? n() : o(), null)), P(() => n(!0));
		} else {
			let i = vt(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), Y(a, o), t.appendChild(i), e.ref && e.ref(i), P(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
function bt(e, n) {
	let r = D(e);
	return D(() => {
		let e = r();
		switch (typeof e) {
			case "function": return j(() => e(n));
			case "string":
				let r = qe.has(e), i = t.context ? ot() : vt(e, r, j(() => n.is));
				return it(i, n, r), i;
		}
	});
}
function xt(e) {
	let [, t] = Fe(e, ["component"]);
	return bt(() => e.component, t);
}
// src/shared/ask-protocol.ts
var St = {
	major: 1,
	minor: 7
}, Ct = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], wt = [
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
	"agents",
	"nvim"
], Tt = re(), Et = Tt.Provider;
function Dt() {
	let e = L(Tt);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
var Ot = () => new DOMException("The upload was aborted.", "AbortError");
function kt(e) {
	let t = new Headers();
	for (let n of e.trim().split(/[\r\n]+/)) {
		let e = n.indexOf(":");
		if (e > 0) try {
			t.append(n.slice(0, e).trim(), n.slice(e + 1).trim());
		} catch {}
	}
	return t;
}
function At(e, t, n, r = {}, i = {}) {
	return new Promise((a, o) => {
		if (r.signal?.aborted) return o(Ot());
		let s = new e(), c = () => s.abort(), l = () => r.signal?.removeEventListener("abort", c);
		s.open("POST", t), s.withCredentials = !1;
		for (let [e, t] of Object.entries(i)) s.setRequestHeader(e, t);
		n.type && s.setRequestHeader("content-type", n.type), s.responseType = "text", s.upload.onprogress = (e) => r.onProgress?.(e.loaded, e.lengthComputable ? e.total : n.size), s.onload = () => {
			l();
			let e = s.status >= 200 && s.status <= 599 ? s.status : 500;
			a(new Response(e === 204 || e === 205 || e === 304 ? null : s.responseText, {
				status: e,
				statusText: s.statusText,
				headers: kt(s.getAllResponseHeaders())
			}));
		}, s.onerror = () => {
			l(), o(/* @__PURE__ */ TypeError("The upload failed: the viewer is not reachable."));
		}, s.ontimeout = s.onerror, s.onabort = () => {
			l(), o(Ot());
		}, r.signal?.addEventListener("abort", c, { once: !0 }), s.send(n);
	});
}
function jt(e, t = {}) {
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
			for (let e of wt) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		},
		upload(e, n, i) {
			return At(t.XMLHttpRequest ?? XMLHttpRequest, r(e), n, i, { "x-mdp": "1" });
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var Mt = Symbol("store-raw"), Nt = Symbol("store-node"), Pt = Symbol("store-has"), Ft = Symbol("store-self");
function It(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, Wt) }), !Array.isArray(e))) {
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
function Lt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function Rt(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[Mt]) return n;
	if (!Lt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = Rt(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = Rt(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function zt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function Bt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = C(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Vt(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Nt || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Ht(e) {
	F() && Bt(zt(e, Nt), Ft)();
}
function Ut(e) {
	return Ht(e), Reflect.ownKeys(e);
}
var Wt = {
	get(e, t, n) {
		if (t === Mt) return e;
		if (t === a) return n;
		if (t === s) return Ht(e), n;
		let r = zt(e, Nt), i = r[t], o = i ? i() : e[t];
		if (t === Nt || t === Pt || t === "__proto__") return o;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			F() && (typeof o != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (o = Bt(r, t, o)());
		}
		return Lt(o) ? It(o) : o;
	},
	has(e, t) {
		return t === Mt || t === a || t === s || t === Nt || t === Pt || t === "__proto__" || (F() && Bt(zt(e, Pt), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Ut,
	getOwnPropertyDescriptor: Vt
};
function Gt(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[Pt] && e[Pt][t] && i !== void 0 && e[Pt][t].$()) : (e[t] = n, e[Pt] && e[Pt][t] && i === void 0 && e[Pt][t].$());
	let o = zt(e, Nt), s;
	if ((s = Bt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = Bt(o, "length", a)) && s.$(e.length);
	}
	(s = o[Ft]) && s.$();
}
function Kt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		qt(i) || Gt(e, i, t[i]);
	}
}
function qt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Jt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = Rt(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && Gt(e, n, r);
		}
		Gt(e, "length", r);
	} else Kt(e, t);
}
function Yt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && qt(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Yt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Yt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Yt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Yt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = Rt(a), r === void 0 || Lt(i) && Lt(a) && !Array.isArray(a) ? Kt(i, a) : Gt(e, r, a));
}
function Xt(...[e, t]) {
	let n = Rt(e || {}), r = Array.isArray(n), i = It(n);
	function a(...e) {
		A(() => {
			r && e.length === 1 ? Jt(n, e[0]) : Yt(n, e);
		});
	}
	return [i, a];
}
var Zt = Symbol("store-root");
function Qt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function $t(e, t, n, r, i) {
	if (Qt(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Zt && (!Lt(e) || !Lt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		Gt(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) $t(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) Gt(a, n, e[n]);
				for (; n < e.length; n++) Gt(a, n, f[n]), $t(e[n], a, n, r, i);
				a.length !== e.length && Gt(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (Gt(a, n, f[n]), $t(e[n], a, n, r, i)) : Gt(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) $t(e[t], a, t, r, i);
		a.length !== e.length && Gt(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) Qt(s[t]) || $t(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && Gt(a, c[t], void 0);
}
function en(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = Rt(e);
	return (e) => {
		if (!Lt(e) || !Lt(i)) return i;
		let t = $t(i, { [Zt]: e }, Zt, n, r);
		return t === void 0 ? e : t;
	};
}
var tn = /* @__PURE__ */ new WeakMap(), nn = {
	get(e, t) {
		if (t === Mt) return e;
		let n = e[t];
		if (t === a || t === s || t === Nt || t === Pt || t === "__proto__") return n;
		let r;
		return Lt(n) ? tn.get(n) || (tn.set(n, r = new Proxy(n, nn)), r) : n;
	},
	set(e, t, n) {
		return Gt(e, t, Rt(n)), !0;
	},
	deleteProperty(e, t) {
		return Gt(e, t, void 0, !0), !0;
	}
};
function rn(e) {
	return (t) => {
		if (Lt(t)) {
			let n;
			(n = tn.get(t)) || tn.set(t, n = new Proxy(t, nn)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [an, on] = C(!1), [sn, cn] = C(!1), [ln, un] = Xt({}), dn = (e) => ln[e] ?? sn();
function fn(e, t) {
	dn(e) !== t && un(e, t);
}
function pn(e) {
	A(() => {
		cn(e), un(en({}));
	});
}
var mn = () => pn(!sn()), [hn, gn] = C(!1), [_n, vn] = C(!1), yn = () => {
	vn(!_n());
}, [bn, xn] = C(!1), [Sn, Cn] = C(!0), [wn, Tn] = C(0), [En, Dn] = C(0), [On, kn] = C(0), [X, An] = C(null), [jn, Mn] = C(!1), [Nn, Pn] = C(!1), Fn, In = (e) => {
	Fn = e;
}, Ln = () => {
	Nn() && Fn?.();
}, Rn = { backAt: -1e9 }, zn, Z = () => zn ?? document.body, Bn = !1, Vn = () => Bn, Hn = (e) => {
	Bn = e;
}, Un = (e) => {
	zn = e;
}, Wn = [], Gn = (e) => {
	Wn.push(e);
};
function Kn() {
	A(() => {
		for (let e of Wn) e();
		on(!1), cn(!1), gn(!1), vn(!1), xn(!1), Cn(!0), Tn(0), Dn(0), kn(0), An(null), Mn(!1), Pn(!1), un(en({}));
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
	e ? Xn() : qn ? qn.stopFollow() : Cn(!1);
}
var Qn = () => Zn(!Sn()), $n = () => qn?.userScroll(), er = (e, t) => qn?.hold(e, t) ?? Promise.resolve(), tr = () => qn?.release(), nr = () => qn?.count() ?? 0, [rr, ir] = C([]), ar = re(() => "desktop"), or = () => L(ar), [sr, cr] = C("desktop"), lr = () => sr() === "phone";
function ur(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return E(() => {
		let e = t();
		cr(e), Z().classList.toggle("layout-phone", e === "phone");
	}), P(() => {
		cr("desktop"), Z().classList.remove("layout-phone");
	}), z(ar.Provider, {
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
}, gr = () => _n() || !lr() && dr(), [_r, vr] = C(!1), [yr, br] = C("s");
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
		Ln(), An(e);
		return;
	}
	let t = Nn();
	Ln(), X() === null && !t ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href), An(e);
}
function Er() {
	X() !== null && (!Vn() && history.state?.mdpFile ? history.back() : (Rn.backAt = performance.now(), An(null)));
}
function Dr() {
	if (Vn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (Rn.backAt = performance.now()), An(e);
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
var di = (e) => e === "s" || e === "g:head" || e === "g:branch" || /^t:\d+$/.test(e), fi = (e) => e.startsWith("a:") ? e.slice(2) : null, pi = (e) => e.startsWith("t:") ? Number(e.slice(2)) : null, mi = (e) => e === "g:head" ? "head" : e === "g:branch" ? "branch" : null, [hi, gi] = C(null), _i = "g:head", vi = null, yi = (e) => !!e.protocol && e.protocol.major === St.major && e.protocol.minor >= 3;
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
	if (Ao(), !Vn()) {
		let e = { mdpReview: t };
		n || X() !== null || Nn() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		Ln(), X() !== null && An(null), gi(t);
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
		gi(null), An(e);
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
var [Ei, Di] = Xt({}), [Oi, ki] = Xt({}), Ai = /* @__PURE__ */ new Map(), ji = /* @__PURE__ */ new Map(), [Mi, Ni] = C(!0), [Pi, Fi] = C(!0), Ii = (e, t) => `${e}|${t}`, Li = (e) => Ei[e] ?? {};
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
	gi(null), vi = null, _i = "g:head", Di(en({})), ki(en({})), Ai.clear(), ji.clear(), Ni(!0), Fi(!0);
}
Gn(Gi);
var Ki = 44, qi = (e, t, n) => Math.min(n, Math.max(t, e));
function Ji(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = (e) => i()?.classList.contains("pinned") ? e : 0, s = o(a), c = li(e.id, (() => {
		let e = r(), t = e ? null : Z().appendChild(Object.assign(document.createElement("main"), { id: "content" }));
		e ??= t;
		let n = getComputedStyle(e), i = e.clientWidth - parseFloat(n.paddingLeft) - parseFloat(n.paddingRight);
		return t?.remove(), i;
	})()), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = !1, m = window.scrollY, h = 0, g = !1, _ = !1, v = null, y, b = !1, x = !1, S = () => performance.now(), C = (e) => {
		h = S() + (e ? 2500 : 150);
	}, w = () => {
		Sn() && Cn(!1);
	}, T = () => {
		A(() => {
			Cn(!0), kn(0);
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
		f.set(e.n, e.height()), e.mount(), ye.observe(e.el);
	}
	function P(e, t) {
		ye.unobserve(e.el), c.set(e.entry(), t), f.set(e.n, t), e.unmount(t);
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
	}, { rootMargin: "400% 0px" }), ee = /* @__PURE__ */ new Set(), te = 0, ne = () => {
		let e = te || +!!l.size;
		e !== wn() && re(e);
	}, re = (e) => {
		l.get(wn())?.el.classList.remove("reading"), l.get(e)?.el.classList.add("reading"), Tn(e), B();
	}, L, ie;
	function ae() {
		L?.disconnect(), ie?.disconnect();
		let e = (e) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - e))}px 0px` });
		L = new IntersectionObserver((e) => {
			for (let t of e) d.get(t.target)?.el.classList.toggle("stuck", t.isIntersecting);
		}, e(s + -1)), ie = new IntersectionObserver((e) => {
			let t = !1;
			for (let n of e) {
				let e = d.get(n.target);
				if (e) {
					if (n.isIntersecting) ee.has(e.n) || (ee.add(e.n), t = !0, e.n > te && (te = e.n));
					else if (ee.delete(e.n) && (t = !0, e.n === te)) {
						te = 0;
						for (let e of ee) e > te && (te = e);
					}
				}
			}
			t && ne();
		}, e(s + Ki));
		for (let e of l.values()) L.observe(e.sentinel), ie.observe(e.sentinel);
	}
	let oe, se = () => {
		clearTimeout(oe), oe = setTimeout(ae, 150);
	};
	window.addEventListener("resize", se), ae();
	let ce = document.createElement("div");
	ce.className = "end-sentinel", ce.setAttribute("aria-hidden", "true");
	let le = new IntersectionObserver((e) => {
		for (let t of e) _ = t.isIntersecting && ce.getBoundingClientRect().top <= window.innerHeight + 1, _ && g && !Sn() && T();
	}), ue = null, de = null;
	function fe() {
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
		ue = t ? {
			el: t,
			top: t.getBoundingClientRect().top,
			y: r
		} : null;
		let i = t?.closest("section.turn");
		de = i ? {
			el: i,
			top: i.getBoundingClientRect().top,
			y: r
		} : null;
	}
	function R() {
		let e = ue?.el.isConnected ? ue : de;
		if (!e) return;
		let t = e.el.getBoundingClientRect().top - (e.top - (window.scrollY - e.y));
		Math.abs(t) < .5 || (C(!1), window.scrollBy({
			top: t,
			behavior: "auto"
		}), m = window.scrollY);
	}
	let pe = null, me, he = [], ge = !1, _e = () => {
		ge || (ge = !0, requestAnimationFrame(() => {
			ge = !1, !Sn() && !ve() && fe();
		}));
	};
	function ve() {
		let e = ue;
		if (pe || !e || !e.el.isConnected || e.el.classList.contains("turn")) return !1;
		let t = e.el.getBoundingClientRect();
		if (t.height >= 500 || t.bottom < a + 3 || t.top > a + 180) return !1;
		let n = window.scrollY;
		ue = {
			el: e.el,
			top: t.top,
			y: n
		};
		let r = e.el.closest("section.turn");
		return de = r ? {
			el: r,
			top: r.getBoundingClientRect().top,
			y: n
		} : null, !0;
	}
	let ye = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = u.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			f.set(e.n, r), c.set(e.entry(), r), v && v.n === e.n && (t = !0);
		}
		Sn() || R(), t && v && Fe(v.n, v.align, !1), Sn() || fe();
		for (let e of he) e();
	}), be = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && c.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < Ce - .5 && (we = S()), Ce = r, Sn() && E();
	}), xe = (e) => {
		let n = o(e);
		t.style.setProperty("--header-h", `${e}px`), t.style.setProperty("--bar-top", `${n}px`), a = e, Math.abs(n - s) >= 1 && (s = n, ae());
	}, Se = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		xe(t?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a);
	}), Ce = n().scrollHeight, we = -1e9, Te = () => {
		let e = window.scrollY, t = e - m;
		if (m = e, Math.abs(t) < .5) return;
		_e();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && Sn() && !Oe && S() >= Ee && (r < Ce - .5 || S() - we < 500 || i);
		if (Ce = r, !(S() < h)) {
			if (v && (v = null, clearTimeout(y)), pe = null, t < 0) {
				if (a) return;
				if (Sn() && S() < De && S() >= Ee) {
					E();
					return;
				}
				w(), g = !1;
			} else !Sn() && (Oe || S() < Ee) && (g = !0, _ && T());
		}
	}, Ee = 0, De = 0, Oe = !1, ke = () => {
		h = 0, Ee = S() + 800;
	}, z = ke, Ae = (e) => {
		X() || Nn() || (ke(), pe = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (w(), g = !1, v = null));
	}, je = (e) => {
		if (X() || Nn() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (ke(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (w(), g = !1, v = null));
	};
	window.addEventListener("wheel", Ae, { passive: !0 }), window.addEventListener("keydown", je, { passive: !0 }), window.addEventListener("touchmove", z, { passive: !0 });
	let Me = (e) => {
		e.target === t && (ke(), Oe = !0);
	}, Ne = () => {
		Oe = !1;
	};
	window.addEventListener("pointerdown", Me, { passive: !0 }), window.addEventListener("pointerup", Ne, { passive: !0 }), window.addEventListener("pointercancel", Ne, { passive: !0 });
	let Pe = () => {
		h = Math.min(h, S() + 60);
	};
	window.addEventListener("scroll", Te, { passive: !0 }), window.addEventListener("scrollend", Pe, { passive: !0 });
	function Fe(e, t, n) {
		let r = l.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), a = window.scrollY, o = t === "end" ? i.bottom + a - window.innerHeight + 24 : i.top + a - s - 6;
		C(n), window.scrollTo({
			top: Math.max(0, o),
			behavior: n ? "smooth" : "auto"
		}), n || (m = window.scrollY, requestAnimationFrame(fe)), _e();
	}
	function Ie(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		w(), g = n, clearTimeout(y), v = !i && r === "end" ? {
			n: e,
			align: r
		} : null, v && (y = setTimeout(() => {
			v = null;
		}, 1500)), clearTimeout(me), pe = l.get(e) ?? null, me = setTimeout(() => {
			pe = null;
		}, 2e3), Fe(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			g && !Sn() && ce.getBoundingClientRect().top <= window.innerHeight + 1 && T();
		}));
	}
	let Le = {
		heights: c,
		register(e) {
			return l.set(e.n, e), u.set(e.el, e), d.set(e.sentinel, e), f.set(e.n, e.height()), Dn(l.size), F.observe(e.el), I.observe(e.el), L.observe(e.sentinel), ie.observe(e.sentinel), wn() || ne(), () => {
				if (F.unobserve(e.el), I.unobserve(e.el), L.unobserve(e.sentinel), ie.unobserve(e.sentinel), ye.unobserve(e.el), l.delete(e.n), u.delete(e.el), d.delete(e.sentinel), f.delete(e.n), ee.delete(e.n) && e.n === te) {
					te = 0;
					for (let e of ee) e > te && (te = e);
				}
				Dn(l.size), ne();
			};
		},
		start() {
			history.scrollRestoration = "manual", x = !0;
			let e = r();
			e && (e.append(ce), le.observe(ce), be.observe(e));
			let t = i();
			t && (xe(t.getBoundingClientRect().height), Se.observe(t));
			let n = Vn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= l.size ? Ie(a, { align: "start" }, !1) : (T(), E()), requestAnimationFrame(() => requestAnimationFrame(() => {
				b = !0, B();
			}));
		},
		scrollToTurn: (e, t = {}) => Ie(e, t, !0),
		scrollToEnd(e = {}) {
			v = null, Ee = 0, De = S() + 600, T(), E(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			w(), g = !0, v = null;
			let t = e.behavior === "smooth";
			C(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (m = window.scrollY);
		},
		scheduleHash: B,
		count: () => l.size,
		userScroll: ke,
		hold: j,
		release: M,
		stopFollow() {
			w(), g = !1, v = null, Ee = 0;
		},
		onLayout: (e) => void he.push(e),
		started: () => x,
		mountedTurns: () => [...l.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			p = !0;
			for (let e of [
				F,
				I,
				L,
				ie,
				le,
				ye,
				be,
				Se
			]) e.disconnect();
			window.removeEventListener("scroll", Te), window.removeEventListener("scrollend", Pe), window.removeEventListener("wheel", Ae), window.removeEventListener("keydown", je), window.removeEventListener("touchmove", z), window.removeEventListener("pointerdown", Me), window.removeEventListener("pointerup", Ne), window.removeEventListener("pointercancel", Ne), window.removeEventListener("hashchange", ze), window.removeEventListener("resize", se), Jn(void 0);
		}
	}, Re;
	function B() {
		Vn() || !b || Re || (Re = setTimeout(() => {
			if (Re = void 0, p || X() || Nn() || hi()) return;
			let e = Sn() || !wn() ? "" : `#turn-${wn()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let ze = () => {
		if (performance.now() - Rn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== wn() && Ie(qi(Number(e[1]), 1, l.size), { align: "start" }, !0);
	};
	return Vn() || window.addEventListener("hashchange", ze), Jn(Le), Le;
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
function sa(e, t) {
	let n = (e) => e.parentElement?.classList.contains("img-chip") ? e.parentElement : e, r = n(e), i = n(t);
	return (r !== e || i !== t) && r.nextSibling === i;
}
function ca(e, t, n) {
	let r = 0;
	for (; r < e.length - 1 && (n ? t > e[r].length : t >= e[r].length);) t -= e[r++].length;
	return [e[r], t];
}
async function la(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(ia) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(), s = null; e; e = s) {
		let c = [e];
		for (s = a.nextNode(); s && sa(c[c.length - 1], s); s = a.nextNode()) c.push(s);
		if (performance.now() - o > oa) {
			if (await ea(), r()) return i;
			o = performance.now();
		}
		let l = c.map((e) => e.data).join("");
		if (l.length < t.length) continue;
		let u = l.toLowerCase();
		if (u.length !== l.length) continue;
		let d = u.indexOf(t);
		if (d < 0) continue;
		let f = e.parentElement && aa(e.parentElement);
		if (f && n.has(f)) for (; d >= 0; d = u.indexOf(t, d + t.length)) {
			let e = document.createRange();
			e.setStart(...ca(c, d, !1)), e.setEnd(...ca(c, d + t.length, !0)), i.push({
				kind: f,
				range: e
			});
		}
	}
	if (n.has("diagrams")) {
		for (let n of e.querySelectorAll(".mermaid-block[data-source]")) n.closest("details.tool-group, .ag-runs") || (n.dataset.source ?? "").toLowerCase().includes(t) && i.push({
			kind: "diagrams",
			block: n
		});
		i.sort((e, t) => da(e).compareBoundaryPoints(Range.START_TO_START, da(t)));
	}
	return i;
}
var ua = /* @__PURE__ */ new WeakMap();
function da(e) {
	if (e.range) return e.range;
	let t = ua.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), ua.set(e, t)), t;
}
var fa = (e) => (e.block ?? e.range).getBoundingClientRect(), pa = [];
function ma() {
	for (let e of pa) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	pa.length = 0;
}
function ha() {
	na() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), ma();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function ga(e, t) {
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
		pa.push(i);
	}
}
var [_a, va] = Xt({}), ya = (e) => _a[`a:${e}`] ?? !1, ba = (e, t) => {
	va(`a:${e}`, t);
}, [xa, Sa] = Xt({}), Ca = (e) => xa[e] ?? !1, wa = (e, t) => {
	Sa(e, t);
}, [Ta, Ea] = Xt({}), Da = (e, t, n) => Ta[`${e}/${t}`] ?? n, Oa = (e, t, n) => {
	Ea(`${e}/${t}`, n);
}, [ka, Aa] = Xt({}), ja = (e, t, n) => ka[`${e}/${t}`] ?? Math.max(0, n - 40), Ma = (e, t, n) => {
	ka[`${e}/${t}`] === void 0 && Aa(`${e}/${t}`, Math.max(0, n - 40));
}, Na = (e, t, n) => {
	Aa(`${e}/${t}`, Math.max(0, ja(e, t, n) - 40));
}, [Pa, Fa] = C([]), Ia = Pa, La = () => Pa().at(-1)?.agent ?? null, Ra = () => Pa().length > 0, za = null, Ba = (e) => {
	if (typeof document > "u") return null;
	let t = e ?? document.activeElement;
	return t instanceof HTMLElement && t !== document.body ? t : null;
}, Va = () => !Vn() && typeof history < "u", Ha = () => Va() && Array.isArray(history.state?.mdpAgent);
function Ua(e) {
	A(() => {
		Fa(e), Pn(e.length > 0);
	});
}
function Wa(e, t) {
	let n = Ra();
	n || (za = Ba(t)), Ao();
	let r = [{
		agent: e,
		scrollTop: 0
	}];
	if (Va()) {
		let e = { mdpAgent: r.map((e) => e.agent) };
		n || X() !== null || hi() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		X() !== null && An(null), hi() && gi(null), Ua(r);
	});
}
function Ga(e, t) {
	let n = Pa();
	if (!n.length) return Wa(e);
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
	Ha() && history.replaceState({ mdpAgent: r.map((e) => e.agent) }, "", location.href), Ua(r);
}
function Ka() {
	let e = Pa();
	if (e.length <= 1) return qa(), null;
	let t = e.slice(0, -1);
	return Ha() && history.replaceState({ mdpAgent: t.map((e) => e.agent) }, "", location.href), Ua(t), t.at(-1).scrollTop;
}
function qa() {
	Ra() && (Ha() ? history.back() : Ja());
}
function Ja() {
	Rn.backAt = performance.now(), Ua([]);
	let e = za;
	za = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
In(() => {
	za = null, Ua([]);
});
function Ya() {
	if (!Va()) return () => {};
	let e = () => {
		let e = history.state?.mdpAgent;
		if (Array.isArray(e) && e.length) {
			let t = Pa();
			Ua(e.map((e, n) => ({
				agent: e,
				scrollTop: t[n]?.agent === e ? t[n].scrollTop : 0
			})));
		} else Ra() && Ja();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Xa, Za] = C(!1), Qa = Xa, $a = null;
function eo(e, t) {
	e !== Xa() && (e && ($a = Ba(t)), A(() => {
		Za(e), e && _n() && vn(!1);
	}));
}
var to = () => eo(!Xa());
function no() {
	let e = $a;
	$a = null, eo(!1), e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
x(() => E(M(_n, (e) => {
	e && Xa() && Za(!1);
}, { defer: !0 })));
var [ro, io] = C(null), ao = () => ro() !== null, [oo, so] = Xt({}), co = (e) => oo[e], lo = (e, t) => {
	so(e, t);
}, [uo, fo] = C(null);
function po() {
	A(() => {
		va(en({})), Sa(en({})), Ea(en({})), Aa(en({})), Ua([]), Za(!1), io(null), so(en({})), fo(null);
	}), za = null, $a = null;
}
Gn(po);
// src/web/conversation/search/state.ts
var mo = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function ho() {
	let e = Object.fromEntries(mo.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(ti.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [go, _o] = C(""), [vo, yo] = C(ti.get("cp-search-all") === "1" ? "all" : "turn"), [bo, xo] = C(ho()), [So, Co] = C({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [wo, To] = C(0);
function Eo(e) {
	ti.set("cp-search-all", e === "all" ? "1" : "0"), yo(e);
}
function Do(e) {
	let t = {
		...bo(),
		[e]: !bo()[e]
	};
	ti.set("cp-search-in", JSON.stringify(t)), xo(t);
}
var Oo = () => (Mo?.state.index?.agents?.total ?? 0) > 0;
function ko() {
	X() || (xn(!0), To((e) => e + 1));
}
function Ao() {
	xn(!1);
}
var jo = () => bn() ? Ao() : ko(), Mo, No, Po = 0, Fo = 0, Io = 0, Lo = [], Ro = 0, zo = null, Bo = /* @__PURE__ */ new Map(), Vo = Promise.resolve(), Ho, Uo, Wo = () => go().toLowerCase(), Go = () => new Set(mo.filter((e) => bo()[e])), Ko = () => bn() && !!go().trim() && Go().size > 0, qo = () => Lo.map((e) => e.turn);
function Jo(e = !1, t = !1) {
	if (!Ko()) {
		Co({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => vo() === "turn" ? Bo.get(e.turn)?.length ?? 0 : zo?.turn === e.turn && Bo.has(e.turn) ? Bo.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Lo) zo && e.turn < zo.turn && (i += n(e)), r += n(e);
	Co({
		cur: zo ? i + zo.i + 1 : 0,
		total: r,
		turns: Lo.length,
		busy: e,
		error: t
	});
}
var Yo = () => zo ? Bo.get(zo.turn)?.[zo.i] : void 0, Xo = () => Yo()?.range ?? Yo()?.block ?? null;
async function Zo() {
	if (fs) return ls(1);
	await Vo, zo || await ls(1);
}
var Qo = Promise.resolve();
function $o() {
	let e = ++Io;
	return Qo = es(e), Qo.then(() => e === Io ? void 0 : Qo);
}
async function es(e) {
	if (!Ko()) return;
	let t = Wo(), n = Go();
	na() || ma();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => vo() === "all" || Number(e.dataset.n) === Ro);
	for (let a of i) {
		let i = await la(a, t, n, () => e !== Io);
		if (e !== Io) return;
		r.set(Number(a.dataset.n), i);
	}
	Bo = r;
	let a = zo ? Bo.get(zo.turn)?.length : void 0;
	zo && a !== void 0 && zo.i >= a && (zo.i = Math.max(0, a - 1)), ga([...Bo.values()].flat(), Yo()), Uo?.takeRecords(), Jo();
}
var ts, ns = () => {
	clearTimeout(ts), ts = setTimeout(() => void $o(), 150);
};
async function rs(e, t, n) {
	if (!bo().tools || !Mo) return;
	Mo.ensureLoaded(e);
	let r = await Q(() => {
		let t = Mo.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== Fo);
	if (!r || n !== Fo) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await Fr(No, Mo.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1, o = !!Mo.state.index?.agents;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== Fo) return;
		let s = e.calls.filter((e, t) => r[t]);
		if (s.length) {
			for (let t of s) o && t.agent ? (ba(t.id, !0), wa(t.id, !0)) : (fn(`g:${e.calls[0].id}`, !0), fn(`c:${t.id}`, !0));
			a = !0;
		}
	}
	a && await Q(() => {
		let t = $i(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part, .ag-raw[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== Fo);
}
async function is(e, t) {
	let n = $i(e);
	return n && n.dataset.mounted === "true" || Yn(e, { align: "start" }), n = await Q(() => {
		let t = $i(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== Fo), !n || t !== Fo || (await rs(e, Wo(), t), t !== Fo) || (await ta(n, () => t !== Fo), t !== Fo) ? [] : (await $o(), Bo.get(e) ?? []);
}
function as(e, t) {
	let n = (e) => {
		let t = Yo();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = fa(t), a = Qi(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - Xi() - 6)), Math.abs(s) < 2 ? !1 : ($n(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === Fo && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function os(e, t = !1) {
	na() ? ga([...Bo.values()].flat(), Yo()) : await $o(), e === Fo && (Jo(), as(e, t));
}
async function ss(e, t, n, r = qo().length) {
	let i = await is(e, n);
	if (n === Fo) {
		if (i.length) zo = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await os(n, !0);
		else {
			let i = qo(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return ss(a, t, n, r - 1);
			zo = null, Jo();
		}
	}
}
function cs() {
	let e = qo();
	return e.find((e) => e >= wn()) ?? e[0];
}
async function ls(e) {
	if (!Ko()) return;
	if (fs) {
		clearTimeout(ds), fs = !1, Vo = us(!0), await Vo;
		return;
	}
	if (await Vo, fs) return;
	let t = ++Fo, n = qo();
	if (!n.length) return;
	if (!zo) {
		let n = cs();
		n !== void 0 && await ss(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Bo.get(zo.turn) ?? [], i = zo.i + e;
	if (i >= 0 && i < r.length) {
		zo = {
			turn: zo.turn,
			i
		}, await os(t);
		return;
	}
	let a = n.indexOf(zo.turn);
	await ss(a < 0 ? cs() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function us(e) {
	let t = ++Po;
	if (++Fo, ++Io, Ho?.abort(), zo = null, Bo = /* @__PURE__ */ new Map(), Lo = [], !Ko()) ha(), Jo();
	else {
		if (Ro = wn(), Jo(!0), vo() === "turn") Lo = [{
			turn: Ro,
			count: 0,
			kinds: {}
		}];
		else {
			Ho = new AbortController();
			let e = mo.filter((e) => bo()[e]).join(",");
			try {
				let n = await No.fetch(`search?q=${encodeURIComponent(go().slice(0, 200))}&in=${e}`, { signal: Ho.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Po) return;
				Lo = r.hits;
			} catch (e) {
				t === Po && e.name !== "AbortError" && (ha(), Jo(!1, !0));
				return;
			}
		}
		if (t === Po) {
			if (await $o(), e) {
				let e = vo() === "turn" ? Ro : cs(), t = ++Fo;
				e !== void 0 && Lo.length ? await ss(e, "first", t) : Jo();
			}
			Jo();
		}
	}
}
var ds, fs = !1;
function ps(e, t = 180) {
	clearTimeout(ds), fs = e, ds = setTimeout(() => {
		fs = !1, Vo = us(e);
	}, t);
}
function ms() {
	clearTimeout(ds), Po++, Fo++, Io++, Ho?.abort(), zo = null, Bo = /* @__PURE__ */ new Map(), Lo = [], ha(), _o(""), Jo();
}
function hs(e, t) {
	Mo = e, No = t, E(M([
		go,
		vo,
		bo
	], () => {
		bn() && ps(!0);
	}, { defer: !0 })), E(M(wn, () => {
		bn() && vo() === "turn" && go().trim() && ps(!1, 250);
	}, { defer: !0 })), E(M(bn, (e) => {
		if (!e) {
			Uo?.disconnect(), Uo = void 0, ms();
			return;
		}
		let t = document.getElementById("content");
		t && !Uo && (Uo = new MutationObserver(() => {
			Ko() && ns();
		}), Uo.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), P(() => {
		Uo?.disconnect(), clearTimeout(ds), clearTimeout(ts);
	});
}
// src/web/conversation/icons.tsx
var gs = /*#__PURE__*/ W("<svg viewBox=\"0 0 24 24\"fill=none>"), _s = /*#__PURE__*/ W("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), vs = /*#__PURE__*/ W("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), ys = /*#__PURE__*/ W("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), bs = /*#__PURE__*/ W("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), xs = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), Ss = /*#__PURE__*/ W("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), Cs = /*#__PURE__*/ W("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), ws = /*#__PURE__*/ W("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), Ts = /*#__PURE__*/ W("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), Es = /*#__PURE__*/ W("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), Ds = /*#__PURE__*/ W("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Os = /*#__PURE__*/ W("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), ks = /*#__PURE__*/ W("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), As = /*#__PURE__*/ W("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), js = /*#__PURE__*/ W("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), Ms = /*#__PURE__*/ W("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), Ns = /*#__PURE__*/ W("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), Ps = /*#__PURE__*/ W("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), Fs = /*#__PURE__*/ W("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), Is = /*#__PURE__*/ W("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), Ls = /*#__PURE__*/ W("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), Rs = /*#__PURE__*/ W("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), zs = /*#__PURE__*/ W("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Bs = /*#__PURE__*/ W("<svg><path d=\"M12 19V5M6 11l6-6 6 6\"></svg>", !1, !0, !1), Vs = /*#__PURE__*/ W("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Hs = /*#__PURE__*/ W("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), Us = /*#__PURE__*/ W("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), Ws = /*#__PURE__*/ W("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), Gs = /*#__PURE__*/ W("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Ks = /*#__PURE__*/ W("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), qs = /*#__PURE__*/ W("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Js = /*#__PURE__*/ W("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Ys = /*#__PURE__*/ W("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), Xs = /*#__PURE__*/ W("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Zs = /*#__PURE__*/ W("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), Qs = /*#__PURE__*/ W("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), $s = /*#__PURE__*/ W("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), ec = /*#__PURE__*/ W("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), tc = /*#__PURE__*/ W("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), nc = /*#__PURE__*/ W("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), rc = /*#__PURE__*/ W("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), ic = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), ac = /*#__PURE__*/ W("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), oc = /*#__PURE__*/ W("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), sc = /*#__PURE__*/ W("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), cc = /*#__PURE__*/ W("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), lc = (e, t, n = {}) => (() => {
	var r = gs();
	return K(r, "width", e), K(r, "height", e), it(r, n, !0, !0), Y(r, t), r;
})(), uc = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, dc = (e) => lc(e.size ?? 16, _s()), fc = (e) => lc(e.size ?? 14, (() => {
	var e = vs();
	return it(e, uc, !0, !1), e;
})()), pc = (e) => lc(e.size ?? 15, (() => {
	var e = ys();
	return it(e, uc, !0, !1), e;
})()), mc = (e) => lc(e.size ?? 14, [bs(), (() => {
	var e = xs();
	return it(e, uc, !0, !1), e;
})()]), hc = (e) => lc(e.size ?? 15, [Ss(), Cs()]), gc = (e) => lc(e.size ?? 16, ws()), _c = (e) => lc(e.size ?? 16, [Ts(), Es()]), vc = (e) => (() => {
	var t = Ds();
	return Y(t, e), t;
})(), yc = () => vc(Os()), bc = () => vc([
	ks(),
	As(),
	js(),
	Ms()
]), xc = () => vc([
	ks(),
	As(),
	Ns(),
	Ps()
]), Sc = () => vc(Fs()), Cc = (e) => lc(e.size ?? 15, [Is(), Ls()]), wc = (e, t, n = !1) => (() => {
	var r = Rs();
	return K(r, "width", e), K(r, "height", e), K(r, "fill", n ? "currentColor" : "none"), K(r, "stroke", n ? "none" : "currentColor"), Y(r, t), r;
})(), Tc = (e) => wc(e.size ?? 12, zs(), !0), Ec = (e) => wc(e.size ?? 16, Bs()), Dc = (e) => wc(e.size ?? 12, Vs()), Oc = (e) => wc(e.size ?? 12, Hs()), kc = (e) => wc(e.size ?? 12, Us()), Ac = (e) => wc(e.size ?? 12, [Ws(), Gs()]), jc = (e) => wc(e.size ?? 12, [Ks(), qs()]), Mc = (e) => wc(e.size ?? 10, Js()), Nc = (e) => wc(e.size ?? 11, [Ys(), Xs()]), Pc = (e) => wc(e.size ?? 12, Zs()), Fc = (e) => wc(e.size ?? 11, Qs()), Ic = (e) => wc(e.size ?? 16, $s()), Lc = (e) => wc(e.size ?? 16, [ec(), tc()]), Rc = (e) => wc(e.size ?? 10, nc()), zc = (e) => wc(e.size ?? 18, e.kind === "pdf" ? [
	rc(),
	ic(),
	ac()
] : e.kind === "image" ? [
	oc(),
	sc(),
	cc()
] : [rc(), xs()]), Bc = /*#__PURE__*/ W("<span>"), Vc = /*#__PURE__*/ W("<a target=_blank rel=\"noopener noreferrer\">"), Hc = /*#__PURE__*/ W("<button>"), Uc = /*#__PURE__*/ W("<span class=updated data-testid=conn>"), Wc = /*#__PURE__*/ W("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Gc = /*#__PURE__*/ W("<button class=\"btn btn-text agents-btn\"title=\"Agents (A)\"data-testid=agents-btn><span aria-hidden=true>⚇</span><span>"), Kc = /*#__PURE__*/ W("<button class=\"btn btn-text review-btn\"title=\"Review changes (c)\"aria-label=\"Review changes\"data-testid=review-btn>±"), qc = /*#__PURE__*/ W("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Jc = /*#__PURE__*/ W("<button class=\"btn btn-text\">");
function Yc(e) {
	let t = [U(() => e.icon), (() => {
		var t = Bc();
		return Y(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Vc();
		return Y(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && et(n, t.e = r), i !== t.t && K(n, "href", t.t = i), a !== t.a && K(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Hc();
		return q(n, "click", e.onClick, !0), Y(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && et(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && K(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Bc();
		return Y(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && et(n, t.e = r), i !== t.t && K(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Xc = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Zc(e) {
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
		var o = qc(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => on(!an()), Y(l, z(dc, {})), Y(u, i), Y(d, z(V, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => z(Yc, {
				cls: "meta-ws",
				get icon() {
					return z(yc, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), Y(d, z(V, {
			get when() {
				return n()?.branch;
			},
			children: (e) => z(Yc, {
				cls: "meta-branch",
				get icon() {
					return z(bc, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return U(() => !!n().repoUrl)() ? Xc(n().repoUrl, e()) : void 0;
				}
			})
		}), null), Y(d, z(V, {
			get when() {
				return U(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return z(Yc, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return z(xc, {});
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
		}), null), Y(d, z(Yc, {
			cls: "meta-id",
			get icon() {
				return z(Sc, {});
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
		}), null), Y(c, z(V, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Uc();
				return Y(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), q(f, "click", mn, !0), q(m, "click", Xr, !0), Y(m, z(fc, {}), h), Y(h, qr, g), _.$$input = (e) => Yr(Number(e.currentTarget.value)), q(v, "click", Qn, !0), Y(v, z(pc, {})), Y(c, z(V, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Wc(), n = e.firstChild, r = n.firstChild;
				return q(e, "mouseleave", hr), q(e, "mouseenter", mr), q(n, "click", yn, !0), Y(n, z(mc, {}), r), Y(r, () => t().files.length), T(() => n.classList.toggle("active", !!_n())), e;
			}
		}), y), Y(c, z(V, {
			get when() {
				return U(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
			},
			get children() {
				var t = Gc(), n = t.firstChild.nextSibling;
				return q(t, "click", to, !0), Y(n, () => e.session.agents.total()), T((n) => {
					var r = !!Qa(), i = `Agents: ${e.session.agents.total()}`, a = Qa();
					return r !== n.e && t.classList.toggle("active", n.e = r), i !== n.t && K(t, "aria-label", n.t = i), a !== n.a && K(t, "aria-expanded", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), t;
			}
		}), y), Y(c, z(V, {
			get when() {
				return yi(e.session.state);
			},
			get children() {
				var e = Kc();
				return e.$$click = () => bi(), e;
			}
		}), y), q(y, "click", jo, !0), Y(y, z(hc, {})), q(b, "click", Gr, !0), Y(b, z(V, {
			get when() {
				return zr() === "dark";
			},
			get fallback() {
				return z(_c, {});
			},
			get children() {
				return z(gc, {});
			}
		})), Y(c, z(B, {
			get each() {
				return rr();
			},
			children: (e) => (() => {
				var t = Jc();
				return q(t, "click", e.onClick, !0), Y(t, () => e.label), T((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && K(t, "title", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), q(x, "click", ei, !0), Y(x, z(Cc, {})), T((e) => {
			var t = !!Qr(), n = !!an(), r = !!sn(), i = qr() > 50, a = !!Sn(), s = !!bn(), c = !!Qr(), u = Qr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && K(x, "title", e.h = u), e;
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
G(["click", "input"]);
// src/web/render/enhance.ts
var Qc = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", $c = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", el = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function tl(e, t = document) {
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
function nl(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = Qc, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = $c, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = Qc, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function rl(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function il(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = el(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function al(e) {
	tl(e, e.ownerDocument), nl(e, e.ownerDocument), rl(e);
}
// src/web/diagrams/contrast.ts
var ol;
function sl(e) {
	if (!e || e === "none" || (ol === void 0 && (ol = document.createElement("canvas").getContext("2d")), !ol)) return null;
	ol.fillStyle = "#010203", ol.fillStyle = e;
	let t = ol.fillStyle;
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
function cl(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(sl(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && sl(getComputedStyle(t).fill);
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
var ll = .2, ul = 8, dl = 1.25, fl = /* @__PURE__ */ new Map(), pl = /* @__PURE__ */ new WeakMap();
function ml(e) {
	pl.get(e)?.(), pl.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function hl(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		gl(e, t, "Mermaid produced no SVG");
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
	}, u = fl.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? fl.delete(s) : fl.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(ul, Math.max(ll, u.k * e)), i = r / u.k;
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
		f(1 / dl, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(dl, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", wl) : l("⛶", "Full screen (or double-click)", () => Cl(e));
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
				let { a: e, b: t } = k(), n = Math.min(ul, Math.max(ll, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = O({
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
			}, d(), El(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", A, b), e.addEventListener("pointercancel", A, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || Cl(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? wl() : Cl(e));
	}, b), pl.set(e, () => y.abort());
}
function gl(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = Qc, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = $c, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = Qc, s.classList.remove("copied");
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
var _l = null, vl = null, yl = "", bl = 0, xl = 0;
function Sl(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function Cl(e) {
	let t = e.dataset.source ?? "", n = Ul(t);
	if (!n) return;
	let r = !_l;
	Tl(!0), vl = e, yl = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, fl.delete(`full:${t}`), hl(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && wl();
	}), r && (xl = window.scrollY, addEventListener("keydown", Dl, !0)), Z().append(i), Z().classList.add("mmd-locked"), _l = i, gn(!0);
	let o = Sl(e), s = o.indexOf(e);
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
				e.stopPropagation(), El(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var wl = () => Tl(!1);
function Tl(e) {
	_l && (_l.remove(), _l = null, vl = null, e || (removeEventListener("keydown", Dl, !0), Z().classList.remove("mmd-locked"), gn(!1), Math.abs(window.scrollY - xl) > 1 && window.scrollTo({
		top: xl,
		behavior: "instant"
	})));
}
async function El(e) {
	if (!_l || !vl) return;
	let t = ++bl, n = Sl(vl.isConnected ? vl : document.body), r = n.indexOf(vl);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === yl)), r += e; n[r]; r += e) {
		let e = await Hl(n[r]);
		if (t !== bl || !_l) return;
		if (e) {
			Cl(n[r]);
			return;
		}
	}
}
function Dl(e) {
	if (!(!_l || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") wl();
		else if (e.key === "ArrowLeft") El(-1);
		else if (e.key === "ArrowRight") El(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var Ol = /* @__PURE__ */ new Map(), kl = /* @__PURE__ */ new WeakMap(), Al = (e, t) => `${e ? "d" : "l"}\n${t}`, jl = () => zr() === "dark", Ml, Nl = () => Ml ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), Pl = Promise.resolve(), Fl = () => new Promise((e) => requestAnimationFrame(() => e()));
function Il(e) {
	let t = Pl.then(e);
	return Pl = t.then(Fl, Fl), t;
}
var Ll;
function Rl(e, t) {
	Ll || (Ll = document.createElement("div"), Ll.setAttribute("aria-hidden", "true"), Ll.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(Ll), Ll.innerHTML = e;
	let n = Ll.querySelector("svg");
	n && cl(n, t);
	let r = Ll.innerHTML;
	return Ll.replaceChildren(), Ll.remove(), r;
}
var zl = /* @__PURE__ */ new Map();
function Bl(e, t) {
	let n = Al(t, e), r = Ol.get(n);
	if (r) return Promise.resolve(r);
	let i = zl.get(n);
	return i || (i = Il(async () => {
		let r = Ol.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await Nl();
			i = { svg: Rl(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return Ol.set(n, i), i;
	}).finally(() => zl.delete(n)), zl.set(n, i)), i;
}
function Vl(e, t, n, r) {
	return t.shown = Al(r, t.source), ml(e), n.error === void 0 ? hl(e, t.source, n.svg) : gl(e, t.source, n.error), n.error === void 0;
}
function Hl(e) {
	let t = kl.get(e);
	if (!t) return Promise.resolve(!1);
	let n = jl(), r = Al(n, t.source), i = Ol.get(r);
	if (i) return t.shown !== r && Vl(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = Bl(t.source, n).then((r) => (t.pending = null, !e.isConnected || jl() !== n ? r.error === void 0 : Vl(e, t, r, n)));
	return t.pending = a, a;
}
var Ul = (e) => Ol.get(Al(jl(), e))?.svg, Wl;
function Gl() {
	return Wl || typeof IntersectionObserver > "u" ? Wl : Wl = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = kl.get(e);
			!n || !e.isConnected ? Wl.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== Al(jl(), n.source) && Hl(e));
		}
	}, { rootMargin: "200% 0px" });
}
function Kl(e) {
	let t = e.dataset.source ?? "", n = kl.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, kl.set(e, n);
		let r = Ol.get(Al(jl(), t));
		r && Vl(e, n, r, jl()), Gl()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : Ol.get(n.shown);
		t && Vl(e, n, t, n.shown.startsWith("d"));
	}
}
x(() => {
	E(M(zr, () => {
		wl(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = kl.get(e);
			t?.near && t.shown !== Al(jl(), t.source) && Hl(e);
		});
	}, { defer: !0 }));
});
function ql() {
	Wl?.disconnect(), Wl = void 0, wl();
}
// src/web/render/md.ts
var Jl, Yl = 1, Xl = /* @__PURE__ */ new Map();
function Zl() {
	if (Jl) return Jl;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-bTmSATi3.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Xl.get(e.data.id);
		t && (Xl.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.kind === "diff" ? e.data.rows : e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Xl.values()) t.reject(Error(e.message || "markdown worker failed"));
		Xl.clear(), Jl = void 0;
	}, Jl = e, e;
}
function Ql() {
	Jl?.terminate(), Jl = void 0;
	for (let e of Xl.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Xl.clear();
}
function $l(e, t = { demote: !1 }) {
	let n = Yl++;
	return new Promise((r, i) => {
		Xl.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Zl().postMessage(a);
	});
}
function eu(e, t, n) {
	let r = Yl++;
	return new Promise((i, a) => {
		Xl.set(r, {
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
		Zl().postMessage(s);
	});
}
var tu = (t) => e.sanitize(t), nu = "data-key", ru = /* @__PURE__ */ new Set(["heading"]);
function iu(t) {
	return e.sanitize(t);
}
function au(e) {
	return e.querySelector("pre > code");
}
function ou(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(nu, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), al(r), r;
}
function su(e, t, n, r) {
	let i = au(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", iu(t[e]));
}
async function cu(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(nu);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await lu(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= ou(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await lu(), c = performance.now()), su(t, a.more, e, e + 1), e++;
		}
	}
	return du(e, o, t), o;
}
function lu() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function uu(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function du(e, t, n) {
	il(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (ru.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? uu(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, Kl(t));
		}
	});
}
// src/web/conversation/Md.tsx
var fu = /*#__PURE__*/ W("<div>"), pu = 300, mu = /* @__PURE__ */ new Map();
function hu(e) {
	let t = mu.get(e);
	return t ? (mu.delete(e), mu.set(e, t), Promise.resolve(t)) : $l(e, { demote: !0 }).then((t) => (mu.set(e, t), mu.size > pu && mu.delete(mu.keys().next().value), t));
}
function gu(e) {
	let t, n = 0;
	return E(() => {
		let r = e.text, i = ++n;
		hu(r).then(async (r) => {
			i === n && (await cu(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), P(() => {
		n++;
	}), (() => {
		var n = fu(), r = t;
		return typeof r == "function" ? J(r, n) : t = n, T(() => et(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/data/changes.ts
var _u = encodeURIComponent, vu = () => ({
	ok: !1,
	kind: "cancelled",
	message: "cancelled"
});
function yu(e, t = {}) {
	let n = t.parallel ?? 4, r = t.lru ?? 30, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = [], s = 0, c = () => {
		for (; s < n && o.length;) {
			let e = o.shift();
			s++, e.started = !0, e.run();
		}
	};
	function l(t, n, l, u) {
		if (l?.aborted) return Promise.resolve(vu());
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
					}).catch((e) => e?.name === "AbortError" ? vu() : {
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
				if (!t && (t = !0, e(vu()), !(--f.waiters > 0) && !f.started)) {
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
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${_u(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/t/${e}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		agentChanges(e, t, n = {}) {
			let r = [];
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${_u(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/a/${_u(e)}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		fileChanges(e, t = {}) {
			return l(`changes/file?path=${_u(e)}${t.full ? "&full=1" : ""}${t.ctx ? "&ctx=all" : ""}`, u, t.signal, !1);
		},
		gitSummary(e, t = {}) {
			return l(`git?base=${e}`, u, t.signal, !1);
		},
		gitFile(e, t, n = {}) {
			return l(`git/file?base=${e}&path=${_u(t)}${n.full ? "&full=1" : ""}${n.ctx ? "&ctx=all" : ""}`, u, n.signal, !1);
		}
	};
}
var bu = /* @__PURE__ */ new WeakMap();
function xu(e) {
	let t = bu.get(e);
	return t || (t = yu(e), bu.set(e, t)), t;
}
// src/web/conversation/review/collapse.ts
var Su = [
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
function Cu(e, t, n = !0) {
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
function wu(e) {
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
var Tu = (e) => `@@ -${e.oldStart},${e.oldLines} +${e.newStart},${e.newLines} @@`;
function Eu(e) {
	let t;
	for (let n of e.lines) if (n[0] === "\\") {
		if (t === " " || t === "+") return !0;
	} else t = n[0];
	return !1;
}
function Du(e) {
	let t = e.at(-1);
	return t ? t.newStart + t.newLines - 1 : 0;
}
function Ou(e, t) {
	let n = [];
	e.forEach((t, r) => {
		let i = e[r - 1];
		if (!i) {
			let e = Math.max(0, Math.min(t.oldStart, t.newStart) - 1);
			e > 0 && n.push({
				key: `^>${Tu(t)}`,
				before: 0,
				oldFrom: t.oldStart - e,
				newFrom: t.newStart - e,
				count: e
			});
			return;
		}
		let a = i.oldStart + i.oldLines, o = i.newStart + i.newLines, s = Math.max(0, t.oldStart - a);
		s > 0 && n.push({
			key: `${Tu(i)}>${Tu(t)}`,
			before: r,
			oldFrom: a,
			newFrom: o,
			count: s
		});
	});
	let r = e.at(-1);
	if (t && r && !Eu(r)) {
		let i = r.oldStart + r.oldLines, a = r.newStart + r.newLines, o = t.end === void 0 ? 1e400 : Math.max(0, t.end - a + 1);
		o > 0 && n.push({
			key: `${Tu(r)}>$`,
			before: e.length,
			oldFrom: i,
			newFrom: a,
			count: o,
			trailing: !0
		});
	}
	return n;
}
function ku(e) {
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
function Au(e, t, n, r) {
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
function ju(e, t) {
	let n = new Map(e.map((e) => [e.path, e])), r = [], i = (e, t) => e !== void 0 && t !== void 0 && e !== t;
	for (let e of t) {
		let t = n.get(e.path);
		n.delete(e.path), t ? (i(t.status, e.status) || i(t.add, e.add) || i(t.del, e.del) || i(t.edits, e.edits) || i(t.turns?.join(), e.turns?.join())) && r.push(e.path) : r.push(e.path);
	}
	return [...r, ...n.keys()];
}
function Mu(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
function Nu(e) {
	return [
		e.status ?? "",
		e.add,
		e.del,
		...(e.hunks ?? []).map((e) => `${Tu(e)}#${Mu(e.lines.join("\n"))}`)
	].join("|");
}
var Pu = (e) => e.lines.filter((e) => e[0] === " " || e[0] === "+").map((e) => e.slice(1)).join("\n") + "\n", Fu = (e, t = !0) => `${t ? Tu(e) : "@@ @@"}\n${e.lines.join("\n")}\n`, Iu = (e) => Su.some((t) => t.test(e));
function Lu(e) {
	return e.status === "deleted" || Math.max(0, e.add) + Math.max(0, e.del) > 400 || Iu(e.path);
}
var Ru = (e) => e.reduce((e, t) => e + t.lines.filter((e) => e[0] !== "\\").length, 0);
function zu(e) {
	let t = e.lastIndexOf("/");
	return t < 0 ? ["", e] : [e.slice(0, t + 1), e.slice(t + 1)];
}
var Bu = {
	added: "A",
	modified: "M",
	deleted: "D",
	renamed: "R",
	untracked: "U"
}, Vu = {
	added: "added",
	modified: "modified",
	deleted: "deleted",
	renamed: "renamed",
	untracked: "untracked"
}, Hu = {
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
}, Uu = {
	dockerfile: "dockerfile",
	makefile: "bash",
	gemfile: "ruby",
	rakefile: "ruby"
};
function Wu(e) {
	let t = (e.split("/").pop() ?? "").toLowerCase();
	if (Uu[t]) return Uu[t];
	if (t.startsWith("dockerfile")) return "dockerfile";
	let n = t.lastIndexOf(".");
	return n > 0 ? Hu[t.slice(n + 1)] : void 0;
}
// src/web/conversation/review/DiffBody.tsx
var Gu = /*#__PURE__*/ W("<div data-testid=diff-body>"), Ku = () => new Promise((e) => {
	let t = !1, n = () => {
		t || (t = !0, e());
	};
	requestAnimationFrame(n), setTimeout(n, 50);
}), qu = (e, t) => globalThis.__diffHook?.(e, t), Ju = 1500, Yu = 200, Xu = 8, Zu = 2e3, Qu = 20, $u = {
	"+": "added",
	"-": "removed",
	" ": "unchanged"
}, ed = /* @__PURE__ */ new Map(), td = (e, t) => {
	ed.set(e, t), ed.size > 60 && ed.delete(ed.keys().next().value);
};
function nd(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
function rd(e, t) {
	let n = nd("td", "dn");
	return e !== void 0 && (n.dataset.n = String(e)), t && (n.dataset.s = t), n;
}
function id(e, t, n, r) {
	let i = nd("td", t);
	if (!e) return i.classList.add("empty"), i;
	i.dataset.s = e.s;
	let a = e.s === "-" ? e.old : e.new;
	i.appendChild(nd("span", "sr-only", `${$u[e.s]}${r && a !== void 0 ? `, line ${a}` : ""}: `));
	let o = nd("span", "dt", e.text);
	if (e.h >= 0) {
		let t = `${e.h}:${e.i}`, r = n.get(t);
		r ? r.push(o) : n.set(t, [o]);
	} else e.new !== void 0 && (o.dataset.new = String(e.new));
	return i.appendChild(o), i;
}
function ad(e) {
	let t = nd("tr", "dnote"), n = nd("td", void 0, "No newline at end of file");
	return n.colSpan = e, t.appendChild(n), t;
}
function od(e, t, n, r) {
	let i = [];
	if (t === "unified") {
		for (let t of e) {
			let e = nd("tr", "dl");
			e.dataset.s = t.s, t.old !== void 0 && (e.dataset.old = String(t.old)), t.new !== void 0 && (e.dataset.new = String(t.new)), e.append(rd(t.old, t.s), rd(t.new, t.s), id(t, "dc", n, r)), i.push(e), t.noNl && i.push(ad(3));
		}
		return i;
	}
	for (let t of wu(e)) {
		let e = nd("tr", "dl");
		t.l?.old !== void 0 && (e.dataset.old = String(t.l.old)), t.r?.new !== void 0 && (e.dataset.new = String(t.r.new)), e.dataset.s = t.l === t.r ? " " : t.l && t.r ? "~" : t.l ? "-" : "+", e.append(rd(t.l?.old, t.l?.s), id(t.l, "dc dl-l", n, r), rd(t.r?.new, t.r?.s), id(t.r, "dc dl-r", n, r)), i.push(e), (t.l?.noNl || t.r?.noNl && t.r !== t.l) && i.push(ad(4));
	}
	return i;
}
function sd(e, t) {
	let n = nd("table", `diff-table ${e}`);
	n.appendChild(nd("caption", "sr-only", t));
	let r = nd("colgroup"), i = e === "unified" ? [
		"cn",
		"cn",
		"cc"
	] : [
		"cn",
		"cc",
		"cn",
		"cc"
	];
	for (let e of i) r.appendChild(nd("col", e));
	n.appendChild(r);
	let a = nd("tbody");
	return n.appendChild(a), {
		table: n,
		body: a
	};
}
async function cd(e, t, n) {
	try {
		await navigator.clipboard.writeText(t);
	} catch {
		return;
	}
	e.textContent = "Copied", e.classList.add("copied"), setTimeout(() => {
		e.textContent = n, e.classList.remove("copied");
	}, 1500);
}
function ld(e, t, n) {
	let r = nd("div", "diff-hunk-head"), i = nd("button", "diff-hunk-btn", t ? Tu(e) : "Position in file not known");
	i.type = "button", i.setAttribute("aria-haspopup", "menu"), i.setAttribute("aria-expanded", "false"), i.title = t ? "Copy this hunk" : "This edit was reconstructed from its input: its lines are right, their place in the file is not known", i.dataset.testid = "hunk-btn";
	let a = nd("div", "diff-hunk-menu");
	a.setAttribute("role", "menu"), a.hidden = !0;
	let o = (e, t, n) => {
		let r = nd("button", "diff-menu-item", e);
		r.type = "button", r.setAttribute("role", "menuitem"), r.dataset.testid = n, r.onclick = (n) => {
			n.stopPropagation(), cd(r, t(), e);
		}, a.appendChild(r);
	};
	o("Copy new lines", () => Pu(e), "copy-new"), o("Copy as patch", () => Fu(e, t), "copy-patch");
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
function ud(e, t) {
	let n = !0, r = /* @__PURE__ */ new Map();
	e.replaceChildren(), e.dataset.mode = t.mode, t.mode;
	let i = { ...t.gaps ?? {} }, a = null, o = null, s = t.expandable && t.located && !!t.loadFull, c = s && t.status !== "deleted", l = t.located && t.hunks.length ? Ou(t.hunks, c ? {} : void 0) : [], u = new Map(l.map((e) => [e.before, e]));
	async function d() {
		if (a) return !0;
		let r = await t.loadFull?.();
		if (!n || !r) return !1;
		a = ku(r);
		let i = l.find((e) => e.trailing);
		if (i) {
			i.count = Math.max(0, Du(r) - i.newFrom + 1);
			let t = [...e.querySelectorAll(".diff-gap-wrap")].find((e) => e.dataset.gap === i.key);
			t && p(t, i);
		}
		let s = Wu(t.path);
		return s && a.size <= 5e3 && eu(r, s, 6e3).then((t) => {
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
			e && !t.dataset.hl && (t.innerHTML = tu(e), t.dataset.hl = "1");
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
			let i = sd(t.mode, `${n.length} unchanged lines`);
			for (let e of od(n, t.mode, r, !0)) i.body.appendChild(e);
			let a = nd("div", "diff-scroll");
			a.appendChild(i.table), e.appendChild(a);
		};
		if (a && c && m(Au(n, 0, c, a)), u > 0) {
			let r = nd("div", "diff-gap");
			if (r.dataset.testid = "diff-gap", r.appendChild(nd("span", "diff-gap-text", u === 1e400 ? "More lines below" : `⋯ ${u} unchanged line${u === 1 ? "" : "s"}`)), n.trailing && (r.dataset.trailing = "1"), s) {
				let a = (a, o, s, c) => {
					let l = nd("button", "diff-gap-btn", a);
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
				}, o = Math.min(Qu, u);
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
		a && l && m(Au(n, n.count - l, l, a));
	}
	let m = s && l.some((e) => (i[e.key]?.top ?? 0) + (i[e.key]?.bottom ?? 0) > 0);
	async function h() {
		if (m && await d(), !n) return;
		let i = 0, a = 0, o = performance.now(), s = !1;
		for (let c = 0; c < t.hunks.length; c++) {
			let l = t.hunks[c], d = u.get(c);
			if (d) {
				let t = nd("div", "diff-gap-wrap");
				t.dataset.gap = d.key, p(t, d), e.appendChild(t);
			}
			let f = nd("div", "diff-hunk");
			f.dataset.h = String(c), f.newLines = () => Pu(l), f.appendChild(ld(l, t.located, c));
			let m = Cu(l, c, t.located), h = sd(t.mode, `Hunk ${c + 1} of ${t.hunks.length}${t.located ? `, ${Tu(l)}` : ", position in file not known"}`), g = nd("div", "diff-scroll");
			g.appendChild(h.table), f.appendChild(g), e.appendChild(f);
			for (let e = 0; e < m.length; e += 50) {
				let c = m.slice(e, e + 50);
				i + c.length > t.rows && (c = c.slice(0, Math.max(0, t.rows - i)), s = !0);
				let l = document.createDocumentFragment();
				for (let e of od(c, t.mode, r, t.located)) l.appendChild(e);
				if (h.body.appendChild(l), i += c.length, a += c.length, s) break;
				if (a >= Yu || performance.now() - o > Xu) {
					if (a = 0, await Ku(), !n) return;
					o = performance.now();
				}
			}
			if (s) break;
		}
		let c = u.get(t.hunks.length);
		if (c && !s) {
			let t = nd("div", "diff-gap-wrap");
			t.dataset.gap = c.key, p(t, c), e.appendChild(t);
		}
		if (s) {
			let n = t.hunks.reduce((e, t) => e + t.lines.length, 0), r = nd("button", "diff-more", `Show ${Math.min(Ju, n - i).toLocaleString("en-US")} more lines`);
			r.type = "button", r.dataset.testid = "diff-more", r.onclick = () => t.onMore?.(), e.appendChild(r);
		}
		t.onRendered?.(), qu(e, "built"), g();
	}
	async function g() {
		let i = Wu(t.path), a = t.sig ? `${t.sig}|${i ?? ""}` : void 0, o = a ? ed.get(a) : void 0;
		if (!o) {
			try {
				o = await eu(t.hunks, i, Zu);
			} catch {
				return;
			}
			a && td(a, o);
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
			let r = tu(t);
			for (let t of e) t.innerHTML = r, t.dataset.hl = "1";
			if (performance.now() - c > Xu) {
				if (await Ku(), !n) return;
				c = performance.now();
			}
		}
		e.dataset.hl = "1", t.onRendered?.(), qu(e, "highlighted");
	}
	return h(), () => {
		n = !1;
	};
}
function dd(e) {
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
function fd(e) {
	let t, n = () => {};
	E(() => {
		let r = e.input;
		n(), n = ud(t, r);
	}), P(() => n());
	let r = (e) => {
		let n = dd(t);
		n !== null && e.clipboardData && (e.clipboardData.setData("text/plain", n), e.preventDefault());
	}, i = (e) => {
		let n = e.target.closest?.(".dl-l, .dl-r");
		n ? t.dataset.sel = n.classList.contains("dl-l") ? "l" : "r" : delete t.dataset.sel;
	};
	return (() => {
		var n = Gu();
		n.$$mousedown = i, n.addEventListener("copy", r);
		var a = t;
		return typeof a == "function" ? J(a, n) : t = n, T(() => et(n, `diff-body ${e.class ?? ""}`)), n;
	})();
}
G(["mousedown"]);
// src/web/conversation/review/scopes.ts
var pd = (e) => !e.ok && e.kind === "unavailable", md = (e) => e.ok ? "" : e.kind === "unavailable" ? "The review is not available through this app version." : e.message, hd = {
	unknown: "the file’s content before or after was not recorded",
	"too-large": "the file is larger than the 1 MB the daemon keeps",
	"too-different": "the change is too large to compute"
}, gd = (e) => hd[e ?? "unknown"], _d = (e, t, n = {}) => ({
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
}), vd = (e, t, n) => ({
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
}), yd = (e) => [
	Nu({
		status: e.status,
		add: e.add,
		del: e.del,
		hunks: e.net?.hunks ?? null
	}),
	e.netWhy ?? "",
	e.outside ? "o" : "",
	...e.edits.map((e) => `${e.key}:${e.omitted ? "x" : ""}${Nu(e)}`)
].join("§");
function bd(e, t) {
	let n = {
		path: e.path,
		status: e.status,
		add: e.add,
		del: e.del,
		net: e.net ? _d("net", e.net) : null,
		...e.netWhy ? { netWhy: e.netWhy } : {},
		...e.outside ? { outside: !0 } : {},
		edits: e.edits.map((n) => vd(n, e.status, t))
	};
	return {
		...n,
		beyondCap: !!e.net?.truncated,
		sig: yd(n)
	};
}
function xd(e) {
	let t = e.turns[0], n = e.session?.status ?? t?.status ?? "modified", r = [];
	for (let t of e.turns) if (t.net) r.push(_d(`t:${t.n}`, t.net, {
		label: `Turn ${t.n}`,
		n: t.n,
		...t.edits[0] ? { call: t.edits[0].call } : {}
	}));
	else for (let e of t.edits) r.push({
		...vd(e, t.status, t.n),
		label: `Turn ${t.n} · ${e.tool}`
	});
	let i = e.session?.add ?? e.turns.reduce((e, t) => e + t.add, 0), a = e.session?.del ?? e.turns.reduce((e, t) => e + t.del, 0), o = {
		path: e.path,
		status: n,
		add: i,
		del: a,
		net: e.session ? _d("net", e.session) : null,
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
		sig: yd(o)
	};
}
function Sd(e, t) {
	let n = {
		path: e.path,
		...e.oldPath ? { oldPath: e.oldPath } : {},
		status: e.status,
		add: e.add,
		del: e.del,
		...e.binary ? { binary: !0 } : {},
		net: _d("git", e),
		edits: []
	};
	return t && t.add === -1 && (n.add = -1), {
		...n,
		beyondCap: !!e.truncated,
		sig: yd(n)
	};
}
function Cd(e) {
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
function wd(e, t) {
	let { session: n, client: r } = t, i = pi(e), a = mi(e), o = fi(e), s = i !== null || o !== null, [c, l] = C(Ui(`list|${e}`) ?? {
		state: "loading",
		files: []
	}), [u, d] = Xt(Ui(`files|${e}`) ?? {}), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Map(), h = 0, g = !1, _ = () => {
		Wi(`list|${e}`, c()), Wi(`files|${e}`, { ...u });
	};
	function v(n, r) {
		let i = u[n];
		if (i?.state === "ready" && i.data.sig === r.sig) return;
		let a = Ii(e, n), o = Vi(a);
		o && o !== r.sig && Hi(a, null);
		for (let e of [...m.keys()]) e.startsWith(`${n}|`) && m.delete(e);
		i?.state === "ready" && t.onChange?.(n), d(n, en({
			state: "ready",
			data: r
		})), _();
	}
	let y = (t, n) => {
		(n.ok || n.kind !== "cancelled") && (e === "s" && pd(n) && !Object.values(u).some((e) => e?.state === "ready") && l((e) => ({
			...e,
			state: "unavailable",
			message: md(n),
			notServed: !0
		})), u[t]?.state !== "ready" && d(t, {
			state: "error",
			message: md(n) || "Could not load this file.",
			unavailable: pd(n)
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
		return n.ok ? Cd(n.data).find((t) => t.path === e) : void 0;
	};
	async function T() {
		let e = ++h, t = x(), n = await r.agentChanges(o, t);
		if (g || e !== h) return;
		if (!n.ok) {
			if (n.kind === "cancelled") return;
			l((e) => ({
				...e,
				state: pd(n) ? "unavailable" : "error",
				message: md(n),
				notServed: pd(n)
			}));
			return;
		}
		let i = Cd(n.data), a = await Promise.all(i.filter((e) => p.has(e.path)).map((e) => w(e.path, { full: !0 })));
		if (g || e !== h) return;
		let s = /* @__PURE__ */ new Map();
		for (let e of a) e && s.set(e.path, e);
		let c = S();
		A(() => {
			for (let e of i) v(e.path, bd(s.get(e.path) ?? e, c));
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
				state: pd(o) ? "unavailable" : "error",
				message: md(o),
				notServed: pd(o)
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
			for (let e of o.data.files) v(e.path, bd(c.get(e.path) ?? e, t));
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
			v(e, xd(n.data)), D();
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
				state: e.files.length && !pd(t) ? "ready" : pd(t) ? "unavailable" : "error",
				message: md(t),
				notServed: pd(t)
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
			k && n.data.base?.sha && n.data.base.sha !== k && (k = n.data.base.sha, M()), v(e, Sd(n.data, c().files.find((t) => t.path === e)));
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
				t && v(e, bd(t, S()));
			} else if (i !== null) {
				let t = await r.turnChanges(i, b(i), {
					path: e,
					full: !0
				});
				t.ok && t.data.files[0] && v(e, bd(t.data.files[0], i));
			} else await P(e);
		},
		async loadOmitted(e) {
			if (o) {
				let t = await w(e);
				t && v(e, bd(t, S()));
				return;
			}
			if (i === null) return void await P(e);
			let t = await r.turnChanges(i, b(i), { path: e });
			t.ok && t.data.files[0] && v(e, bd(t.data.files[0], i));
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
var Td = /*#__PURE__*/ W("<span class=rv-marker tabindex=0><span class=sr-only>: "), Ed = /*#__PURE__*/ W("<span data-testid=rv-status>"), Dd = /*#__PURE__*/ W("<span class=add>+"), Od = /*#__PURE__*/ W("<span class=del>−"), kd = /*#__PURE__*/ W("<div class=rv-seg role=group aria-label=\"Net change or individual edits\"><button type=button class=rv-seg-btn data-testid=rv-view-net>Net</button><button type=button class=rv-seg-btn data-testid=rv-view-edits>"), Ad = /*#__PURE__*/ W("<div class=rv-fbody>"), jd = /*#__PURE__*/ W("<section class=rv-file data-testid=rv-file><div class=rv-sentinel></div><div class=rv-fhead data-testid=rv-fhead><button type=button class=\"rv-icon rv-collapse\"data-testid=rv-collapse></button><span class=rv-fpath><span data-testid=rv-fpath></span></span><span class=rv-counts data-testid=rv-counts></span><span class=rv-markers></span><span class=rv-spacer></span><button type=button class=rv-btn data-testid=rv-copy-path></button><label class=rv-viewed title=\"Mark viewed (m)\"><input type=checkbox data-testid=rv-viewed><span aria-hidden=true>Viewed"), Md = /*#__PURE__*/ W("<span class=rv-old>"), Nd = /*#__PURE__*/ W("<span class=rv-dim> edit"), Pd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-loading>Loading…"), Fd = /*#__PURE__*/ W("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), Id = /*#__PURE__*/ W("<div class=rv-byturn role=group aria-label=\"By turn\"data-testid=rv-byturn><span class=rv-dim>By turn"), Ld = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-binary>Binary file"), Rd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-too-large>New file, too large to show."), zd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-renamed>Renamed without changes: <!> → "), Bd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-net-why>Net change not available: <!>. The edits show in order."), Vd = /*#__PURE__*/ W("<button type=button class=rv-chip data-testid=rv-byturn-btn>Turn <!> <span class=add>+</span> <span class=del>−"), Hd = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-show-in-conv>Show in conversation"), Ud = /*#__PURE__*/ W("<div class=rv-edit data-testid=rv-edit><div class=rv-ehead><span class=rv-elabel></span><span class=rv-counts><span class=add>+</span> <span class=del>−</span></span><span class=rv-spacer>"), Wd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-omitted>This <!> was left out of the answer to keep it small (+<!> −<!>). <button type=button class=rv-btn data-testid=rv-load-omitted>"), Gd = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-unlocated>Position in file not known: the lines show without line numbers."), Kd = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-show-full>"), qd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-truncated>Showing <!> of <!> lines. "), Jd = /*#__PURE__*/ W("<span data-testid=rv-beyond-cap>The rest is too large to show."), Yd = (e) => e.toLocaleString("en-US");
function Xd(e) {
	return (() => {
		var t = Td(), n = t.firstChild;
		return n.firstChild, Y(t, () => e.text, n), Y(n, () => e.why, null), T((n) => {
			var r = e.why, i = e.testid ?? "rv-marker";
			return r !== n.e && K(t, "title", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function Zd(e) {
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
function Qd(e) {
	let t = [];
	e?.outside && t.push({
		text: "also changed outside Claude’s edits",
		why: "The file changed between Claude’s edits (a command, a formatter or the person); the net change includes that."
	});
	let n = /* @__PURE__ */ new Set();
	for (let r of e?.edits ?? []) for (let e of Zd(r.edit)) n.has(e.text) || (n.add(e.text), t.push(e));
	return t;
}
function $d(e, t, n) {
	return !e || !e.edits.length || t.startsWith("g:") ? "net" : e.net ? n ?? "net" : "edits";
}
var ef = (e, t) => !!e && !!e.net && e.edits.length > 0 && !t.startsWith("g:") && (e.edits.length > 1 || t === "s"), tf = [
	"added",
	"modified",
	"deleted",
	"renamed",
	"untracked"
];
function nf(e) {
	let t = () => e.status && tf.includes(e.status) ? e.status : void 0;
	return (() => {
		var e = Ed();
		return Y(e, (() => {
			var e = U(() => !!t());
			return () => e() ? Bu[t()] : "•";
		})()), T((n) => {
			var r = `rv-status st-${t() ?? "unknown"}`, i = t() ? Vu[t()] : "changed", a = t() ? Vu[t()] : "changed";
			return r !== n.e && et(e, n.e = r), i !== n.t && K(e, "title", n.t = i), a !== n.a && K(e, "aria-label", n.a = a), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
function rf(e) {
	let t, n = () => Ii(e.scopeKey, e.file.path), r = () => Li(n()), i = () => e.scope.file(e.file.path), a = () => {
		let e = i();
		return e?.state === "ready" ? e.data : void 0;
	}, o = () => a()?.sig, s = () => Bi(n(), o()), c = () => r().collapsed ?? (s() || Lu({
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
	}, v = () => $d(a(), e.scopeKey, r().view), y = () => ef(a(), e.scopeKey), b = D(() => Qd(a())), x = () => a()?.add ?? e.file.add, S = () => a()?.del ?? e.file.del, w = () => a()?.status ?? e.file.status, O = () => `${e.shown}, ${w() ? Vu[w()] : "changed"}${x() !== void 0 && x() >= 0 ? `, ${x()} added, ${S() ?? 0} removed` : ""}`, k = () => {
		let t = a();
		if (!t) {
			let t = Math.max(0, e.file.add ?? 0) + Math.max(0, e.file.del ?? 0);
			return t ? 24 + Math.min(t + 6, Ju) * 20 : 64;
		}
		let n = Ru(v() === "net" ? t.net?.hunks ?? [] : t.edits.flatMap((e) => e.hunks));
		return 40 + Math.min(n, r().rows ?? 1500) * 20;
	};
	return (() => {
		var r = jd(), u = r.firstChild, f = u.nextSibling, m = f.firstChild, C = m.nextSibling, E = C.firstChild, D = C.nextSibling, A = D.nextSibling, j = A.nextSibling.nextSibling, M = j.nextSibling.firstChild, N = t;
		return typeof N == "function" ? J(N, r) : t = r, m.$$click = h, Y(m, () => c() ? "▸" : "▾"), Y(f, z(nf, { get status() {
			return w();
		} }), C), Y(C, z(V, {
			get when() {
				return a()?.oldPath ?? e.file.oldPath;
			},
			children: (e) => [(() => {
				var t = Md();
				return Y(t, e), t;
			})(), " → "]
		}), E), Y(E, () => e.shown), Y(D, z(V, {
			get when() {
				return U(() => x() !== void 0)() && x() >= 0;
			},
			get fallback() {
				return z(V, {
					get when() {
						return e.file.edits;
					},
					children: (e) => (() => {
						var t = Nd();
						return Y(t, e, t.firstChild), Y(t, () => e() === 1 ? "" : "s", null), t;
					})()
				});
			},
			get children() {
				return [
					(() => {
						var e = Dd();
						return e.firstChild, Y(e, () => Yd(x()), null), e;
					})(),
					" ",
					(() => {
						var e = Od();
						return e.firstChild, Y(e, () => Yd(S() ?? 0), null), e;
					})()
				];
			}
		})), Y(A, z(B, {
			get each() {
				return b();
			},
			children: (e) => z(Xd, {
				get text() {
					return e.text;
				},
				get why() {
					return e.why;
				}
			})
		})), j.$$click = _, Y(j, () => p() ? "Copied" : "Copy path"), M.addEventListener("change", (e) => g(e.currentTarget.checked)), Y(f, z(V, {
			get when() {
				return y();
			},
			get children() {
				var t = kd(), r = t.firstChild, i = r.nextSibling;
				return r.$$click = () => Ri(n(), { view: "net" }), i.$$click = () => Ri(n(), { view: "edits" }), Y(i, (() => {
					var t = U(() => e.scopeKey === "s");
					return () => t() ? `${a().byTurn?.length ?? 0} turns` : `${a().edits.length} edits`;
				})()), T((e) => {
					var t = v() === "net", n = v() === "edits";
					return t !== e.e && K(r, "aria-pressed", e.e = t), n !== e.t && K(i, "aria-pressed", e.t = n), e;
				}, {
					e: void 0,
					t: void 0
				}), t;
			}
		}), null), Y(r, z(V, {
			get when() {
				return !c();
			},
			get children() {
				var t = Ad();
				return Y(t, z(V, {
					get when() {
						return l();
					},
					get children() {
						return z(Be, {
							get fallback() {
								return (() => {
									var e = Pd();
									return T((t) => rt(e, "height", `${k()}px`)), e;
								})();
							},
							get children() {
								return [z(H, {
									get when() {
										return U(() => i()?.state === "error")() && i();
									},
									children: (t) => (() => {
										var n = Fd(), r = n.firstChild, i = r.nextSibling;
										return Y(n, () => t().message, r), i.$$click = () => e.scope.refreshFiles([e.file.path]), n;
									})()
								}), z(H, {
									get when() {
										return a();
									},
									children: (t) => z(af, Pe(e, {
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
				})), T((e) => nt(t, l() ? void 0 : { height: `${k()}px` }, e)), t;
			}
		}), null), T((t) => {
			var n = !!c(), i = !!s(), a = e.file.path, l = O(), f = d() === null ? void 0 : { "min-height": `${d()}px` }, p = e.file.path, h = !c(), g = `${c() ? "Expand" : "Collapse"} ${e.shown}`, _ = c() ? "Expand (x)" : "Collapse (x)", v = e.absolute, y = `Copy the path ${e.shown}`, b = e.absolute, x = !o(), S = `Viewed ${e.shown}`;
			return n !== t.e && r.classList.toggle("collapsed", t.e = n), i !== t.t && r.classList.toggle("viewed", t.t = i), a !== t.a && K(r, "data-path", t.a = a), l !== t.o && K(r, "aria-label", t.o = l), t.i = nt(r, f, t.i), p !== t.n && K(u, "data-path", t.n = p), h !== t.s && K(m, "aria-expanded", t.s = h), g !== t.h && K(m, "aria-label", t.h = g), _ !== t.r && K(m, "title", t.r = _), v !== t.d && K(C, "title", t.d = v), y !== t.l && K(j, "aria-label", t.l = y), b !== t.u && K(j, "title", t.u = b), x !== t.c && (M.disabled = t.c = x), S !== t.w && K(M, "aria-label", t.w = S), t;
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
function af(e) {
	let t = () => e.data;
	return [z(V, {
		get when() {
			return U(() => e.scopeKey === "s")() && t().byTurn?.length;
		},
		get children() {
			var n = Id();
			return n.firstChild, Y(n, z(B, {
				get each() {
					return t().byTurn;
				},
				children: (t) => (() => {
					var n = Vd(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling;
					i.firstChild;
					var a = i.nextSibling.nextSibling;
					return a.firstChild, n.$$click = () => e.onOpenTurn(t.n, e.file.path), Y(n, () => t.n, r), Y(i, () => t.add, null), Y(a, () => t.del, null), n;
				})()
			}), null), n;
		}
	}), z(Be, { get children() {
		return [
			z(H, {
				get when() {
					return t().binary;
				},
				get children() {
					return Ld();
				}
			}),
			z(H, {
				get when() {
					return t().add === -1;
				},
				get children() {
					return Rd();
				}
			}),
			z(H, {
				get when() {
					return U(() => !(t().status !== "renamed" || t().net?.hunks.length))() && !t().edits.length;
				},
				get children() {
					var e = zd(), n = e.firstChild.nextSibling;
					return n.nextSibling, Y(e, () => t().oldPath, n), Y(e, () => t().path, null), e;
				}
			}),
			z(H, {
				get when() {
					return U(() => e.view === "net")() && t().net;
				},
				children: (t) => z(of, Pe(e, { get part() {
					return t();
				} }))
			}),
			z(H, {
				when: !0,
				get children() {
					return [z(V, {
						get when() {
							return U(() => !t().net)() && !e.scopeKey.startsWith("g:");
						},
						get children() {
							var e = Bd(), n = e.firstChild.nextSibling;
							return n.nextSibling, Y(e, () => gd(t().netWhy), n), e;
						}
					}), z(B, {
						get each() {
							return t().edits;
						},
						children: (t) => (() => {
							var n = Ud(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild;
							o.firstChild;
							var s = o.nextSibling.nextSibling;
							s.firstChild;
							var c = a.nextSibling;
							return Y(i, () => t.label), Y(o, () => t.add, null), Y(s, () => t.del, null), Y(r, z(B, {
								get each() {
									return Zd(t.edit);
								},
								children: (e) => z(Xd, {
									get text() {
										return e.text;
									},
									get why() {
										return e.why;
									}
								})
							}), c), Y(r, z(V, {
								get when() {
									return U(() => !!t.call)() && t.n !== void 0;
								},
								get children() {
									var n = Hd();
									return n.$$click = () => e.onShowInConversation(t.n, t.call), n;
								}
							}), null), Y(n, z(of, Pe(e, { part: t })), null), T(() => K(n, "data-call", t.edit?.call)), n;
						})()
					})];
				}
			})
		];
	} })];
}
function of(e) {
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
		onMore: () => Ri(t(), { rows: (n().rows ?? 1500) + Ju }),
		sig: `${e.data.sig}#${e.part.key}`,
		scroller: e.scroller,
		onRendered: e.onRendered
	}), void 0, { equals: (e, t) => e.hunks === t.hunks && e.located === t.located && e.path === t.path && e.mode === t.mode && e.expandable === t.expandable && e.status === t.status && e.rows === t.rows && e.sig === t.sig }), s = () => e.part.hunks.reduce((e, t) => e + t.lines.length, 0);
	return z(Be, { get children() {
		return [z(H, {
			get when() {
				return e.part.omitted;
			},
			get children() {
				var t = Wd(), n = t.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling, s = o.nextSibling.nextSibling;
				return Y(t, () => e.part.edit ? "edit" : "diff", n), Y(t, () => e.part.add, a), Y(t, () => e.part.del, o), s.$$click = () => {
					i(!0), e.scope.loadOmitted(e.file.path).finally(() => i(!1));
				}, Y(s, () => r() ? "Loading…" : "Load"), T(() => s.disabled = r()), t;
			}
		}), z(H, {
			when: !0,
			get children() {
				return [
					z(V, {
						get when() {
							return U(() => !e.part.located)() && e.part.hunks.length;
						},
						get children() {
							return Gd();
						}
					}),
					z(fd, { get input() {
						return o();
					} }),
					z(V, {
						get when() {
							return e.part.truncated;
						},
						children: (a) => (() => {
							var o = qd(), c = o.firstChild.nextSibling, l = c.nextSibling.nextSibling;
							return l.nextSibling, Y(o, () => Yd(s()), c), Y(o, () => Yd(a().lines), l), Y(o, z(V, {
								get when() {
									return !n().full;
								},
								get fallback() {
									return Jd();
								},
								get children() {
									var n = Kd();
									return n.$$click = () => {
										i(!0), Ri(t(), { full: !0 }), e.scope.showFull(e.file.path).finally(() => i(!1));
									}, Y(n, () => r() ? "Loading…" : "Show full"), T(() => n.disabled = r()), n;
								}
							}), null), o;
						})()
					})
				];
			}
		})];
	} });
}
G(["click"]);
// src/web/conversation/review/InlineDiff.tsx
var sf = /*#__PURE__*/ W("<button type=button class=call-review data-testid=call-open-review>"), cf = /*#__PURE__*/ W("<div class=inline-diff data-testid=inline-diff>"), lf = /*#__PURE__*/ W("<div class=call-loading>Loading…"), uf = /*#__PURE__*/ W("<div class=call-loading data-testid=inline-diff-failed> "), df = /*#__PURE__*/ W("<div class=inline-markers>"), ff = /*#__PURE__*/ W("<span data-testid=inline-more> more line<!> · "), pf = /*#__PURE__*/ W("<div class=inline-foot>"), mf = /*#__PURE__*/ W("<span class=rv-marker data-testid=rv-marker>"), hf = /*#__PURE__*/ W("<div class=call-loading>No lines changed.");
function gf(e, t) {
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
var _f = (e) => {
	let t = e;
	return !!t && t.v === 1 && typeof t.path == "string" && Array.isArray(t.hunks) && t.hunks.every((e) => Array.isArray(e?.lines));
};
function vf(e) {
	let t = Dt(), n = async () => {
		let n = xu(t), r = e.ctx.agent ? await n.agentChanges(e.ctx.agent, e.ctx.agentRev).then((e) => e.ok ? {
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
			return _f(a) ? {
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
		return e?.ok ? gf(e.v.hunks, 120) : null;
	}), a = () => {
		let e = r();
		return e ? e.ok ? e.v.path : e.path : void 0;
	}, o = () => bi({
		scope: `t:${e.ctx.n}`,
		...a() ? { path: a() } : {},
		call: e.call.id,
		...e.ctx.agent ? { agent: e.ctx.agent } : {}
	}), s = (t = "Open in review") => (() => {
		var n = sf();
		return n.$$click = o, Y(n, t), T(() => K(n, "title", a() ? `Review ${xr(e.ctx.workspace, a())} in this turn's changes` : "Review this turn's changes")), n;
	})();
	return (() => {
		var t = cf();
		return Y(t, z(Be, {
			get fallback() {
				return lf();
			},
			get children() {
				return [z(H, {
					get when() {
						return U(() => !(!r() || r().ok))() && r();
					},
					children: (e) => (() => {
						var t = uf();
						return Y(t, () => e().why, t.firstChild), Y(t, s, null), t;
					})()
				}), z(H, {
					get when() {
						return U(() => !!r()?.ok)() && r().v;
					},
					children: (t) => [
						z(V, {
							get when() {
								return Zd(t().edit).length;
							},
							get children() {
								var e = df();
								return Y(e, z(B, {
									get each() {
										return Zd(t().edit);
									},
									children: (e) => (() => {
										var t = mf();
										return Y(t, () => e.text), T(() => K(t, "title", e.why)), t;
									})()
								})), e;
							}
						}),
						z(V, {
							get when() {
								return t().hunks.length;
							},
							get fallback() {
								return hf();
							},
							get children() {
								return z(fd, {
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
							var e = pf();
							return Y(e, z(V, {
								get when() {
									return i().more > 0;
								},
								get children() {
									var e = ff(), t = e.firstChild, n = t.nextSibling;
									return n.nextSibling, Y(e, () => i().more.toLocaleString("en-US"), t), Y(e, () => i().more === 1 ? "" : "s", n), e;
								}
							}), null), Y(e, s, null), e;
						})()
					]
				})];
			}
		})), t;
	})();
}
G(["click"]);
// src/web/conversation/agents/slot.ts
var [yf, bf] = C(), xf = (e) => {
	bf(() => e);
}, [Sf, Cf] = C(), [wf, Tf] = C(), Ef = (e) => {
	Cf(() => e);
}, Df = (e) => {
	Tf(() => e);
}, Of = /*#__PURE__*/ W("<div class=call-part><div class=call-part-title>"), kf = /*#__PURE__*/ W("<div class=call-loading>Loading…"), Af = /*#__PURE__*/ W("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), jf = /*#__PURE__*/ W("<div class=call-loading>(empty)"), Mf = /*#__PURE__*/ W("<span class=call-counts><span class=add>+</span> <span class=del>−"), Nf = /*#__PURE__*/ W("<div class=call-loading data-testid=call-running>Running…"), Pf = /*#__PURE__*/ W("<span class=call-status>"), Ff = /*#__PURE__*/ W("<div class=call-body><details class=call-raw data-testid=call-raw><summary>Raw input and output"), If = /*#__PURE__*/ W("<details data-testid=tool-call><summary><b></b> "), Lf = /*#__PURE__*/ W("<span class=call-label>"), Rf = /*#__PURE__*/ W("<span class=call-label data-testid=call-att-name>"), zf = /*#__PURE__*/ W("<span class=call-att data-testid=call-att>attachment"), Bf = /*#__PURE__*/ W("<div class=call-body>"), Vf = /*#__PURE__*/ W("<span class=tg-failed data-testid=tg-failed> · <!> failed"), Hf = /*#__PURE__*/ W("<div class=tool-calls>"), Uf = /*#__PURE__*/ W("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), Wf = /*#__PURE__*/ W("<span class=tg-running data-testid=tg-running> · running: "), Gf = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function Kf(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var qf = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Jf(e) {
	let t = Dt(), [n, r] = C(!1), [i] = k(() => ({
		h: e.hash,
		f: n()
	}), (n) => Fr(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = Of();
		return Y(t.firstChild, () => e.title), Y(t, z(V, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return kf();
			},
			children: (t) => [z(V, {
				get when() {
					return t().text;
				},
				get fallback() {
					return jf();
				},
				get children() {
					return z(gu, { get text() {
						return Kf(t().text, e.lang);
					} });
				}
			}), z(V, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = Af(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return Y(e, () => Gf(new Blob([t().text]).size), n), Y(e, () => Gf(t().truncated), a), o.$$click = () => r(!0), Y(o, () => i.loading ? "Loading…" : "Load full"), T(() => o.disabled = i.loading), e;
				}
			})]
		}), null), T(() => K(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var Yf = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function Xf(e) {
	return (() => {
		var t = Mf(), n = t.firstChild;
		n.firstChild;
		var r = n.nextSibling.nextSibling;
		return r.firstChild, Y(n, () => e.add.toLocaleString("en-US"), null), Y(r, () => e.del.toLocaleString("en-US"), null), T((n) => {
			var r = e.testid, i = `${e.add} added, ${e.del} removed`;
			return r !== n.e && K(t, "data-testid", n.e = r), i !== n.t && K(t, "aria-label", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
var Zf = (e, t) => !!t && e.status === "done" && Cr.has(e.name);
function Qf(e) {
	let t = () => `c:${e.call.id}`, n = () => dn(t()), [r, i] = C(!1), a, o, s = () => [z(Jf, {
		get session() {
			return e.session;
		},
		title: "Input",
		get hash() {
			return e.call.inRef;
		},
		lang: "json"
	}), z(Be, { get children() {
		return [z(H, {
			get when() {
				return e.call.outRef;
			},
			children: (t) => z(Jf, {
				get session() {
					return e.session;
				},
				title: "Output",
				get hash() {
					return t();
				},
				lang: "text"
			})
		}), z(H, {
			get when() {
				return e.call.status === "running";
			},
			get children() {
				return Nf();
			}
		})];
	} })];
	return (() => {
		var c = If(), l = c.firstChild, u = l.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => fn(t(), a.open));
		var d = a;
		return typeof d == "function" ? J(d, c) : a = c, Y(u, () => e.call.name), Y(l, z(V, {
			get when() {
				return U(() => !!(e.review && e.call.status === "done"))() && e.call.change;
			},
			children: (e) => [z(Xf, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "call-counts"
			}), " "]
		}), null), Y(l, z(V, {
			get when() {
				return Yf(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = Lf();
					return Y(t, (() => {
						var t = U(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = Rf();
				return Y(t, () => e().name), t;
			})(), zf()]
		}), null), Y(l, z(V, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = Pf();
				return Y(t, () => e.call.status), t;
			}
		}), null), Y(c, z(V, {
			get when() {
				return n();
			},
			get children() {
				return z(V, {
					get when() {
						return Zf(e.call, e.review);
					},
					get fallback() {
						return (() => {
							var e = Bf();
							return Y(e, s), e;
						})();
					},
					get children() {
						var t = Ff(), n = t.firstChild;
						n.firstChild, Y(t, z(vf, {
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
						return typeof a == "function" ? J(a, n) : o = n, Y(n, z(V, {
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
			return r !== t.e && et(c, t.e = r), i !== t.t && K(c, "data-call", t.t = i), a !== t.a && (c.open = t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), c;
	})();
}
function $f(e, t) {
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
function ep(e) {
	let t = () => !!e.sess?.agents.on() && !!yf(), n = D(() => $f(e.calls, t())), r = D(() => n().map((e) => e.key), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) });
	return z(B, {
		get each() {
			return r();
		},
		children: (t) => {
			let r = () => n().find((e) => e.key === t) ?? {
				key: t,
				agent: !1,
				calls: []
			};
			return z(V, {
				get when() {
					return r().agent;
				},
				get fallback() {
					return z(tp, {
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
					return z(xt, {
						get component() {
							return yf();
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
function tp(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => dn(t()), r = () => {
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
		var c = Uf(), l = c.firstChild, u = l.firstChild, d = u.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => fn(t(), s.open));
		var f = s;
		return typeof f == "function" ? J(f, c) : s = c, Y(u, () => e.calls.length, d), Y(u, () => e.calls.length === 1 ? "" : "s", null), Y(l, r, null), Y(l, z(V, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = Vf(), t = e.firstChild.nextSibling;
				return t.nextSibling, Y(e, i, t), e;
			}
		}), null), Y(l, z(V, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = Wf();
				return t.firstChild, Y(t, () => qf(e()), null), t;
			})()
		}), null), Y(l, z(V, {
			get when() {
				return o();
			},
			children: (e) => z(Xf, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "tg-counts"
			})
		}), null), Y(c, z(V, {
			get when() {
				return n();
			},
			get children() {
				var t = Hf();
				return Y(t, z(B, {
					get each() {
						return e.calls;
					},
					children: (t) => z(Qf, {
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
G(["click"]);
// src/web/conversation/attachments/glyphs.tsx
var np = /*#__PURE__*/ W("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), rp = /*#__PURE__*/ W("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), ip = /*#__PURE__*/ W("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), ap = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), op = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), sp = /*#__PURE__*/ W("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), cp = /*#__PURE__*/ W("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), lp = /*#__PURE__*/ W("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), up = /*#__PURE__*/ W("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), dp = /*#__PURE__*/ W("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), fp = /*#__PURE__*/ W("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), pp = /*#__PURE__*/ W("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), mp = (e, t) => (() => {
	var n = np();
	return K(n, "width", e), K(n, "height", e), Y(n, t), n;
})(), hp = (e) => mp(e.size ?? 12, rp()), gp = (e) => mp(e.size ?? 18, [ip(), ap()]), _p = (e) => mp(e.size ?? 18, [
	ip(),
	op(),
	sp()
]), vp = (e) => mp(e.size ?? 18, [cp(), lp()]), yp = (e) => mp(e.size ?? 16, up()), bp = (e) => mp(e.size ?? 16, dp()), xp = (e) => mp(e.size ?? 20, fp()), Sp = (e) => mp(e.size ?? 20, pp()), Cp = /* @__PURE__ */ new Map(), wp = /* @__PURE__ */ new Set(), Tp = /* @__PURE__ */ new Map(), Ep = 0;
function Dp(e, t) {
	let n = URL.createObjectURL(t);
	for (Cp.set(e, {
		url: n,
		blob: t
	}); Cp.size > 24;) {
		let [e, t] = Cp.entries().next().value;
		Cp.delete(e), URL.revokeObjectURL(t.url);
	}
	return {
		state: "ready",
		url: n,
		blob: t
	};
}
function Op(e) {
	if (wp.has(e)) return { state: "missing" };
	let t = Cp.get(e);
	if (t) return Cp.delete(e), Cp.set(e, t), {
		state: "ready",
		...t
	};
}
function kp(e, t) {
	let n = Op(t);
	if (n) return Promise.resolve(n);
	let r = Tp.get(t);
	if (r) return r;
	let i = Ep, a = e.fetch(`attachments/${t}`).then(async (e) => {
		if (e.status === 404) return i === Ep && wp.add(t), { state: "missing" };
		if (!e.ok) throw Error(`attachment ${e.status}`);
		let n = await e.blob();
		return i === Ep ? Dp(t, n) : {
			state: "ready",
			url: URL.createObjectURL(n),
			blob: n
		};
	}).finally(() => {
		Tp.get(t) === a && Tp.delete(t);
	});
	return Tp.set(t, a), a;
}
function Ap() {
	Ep++;
	for (let e of Cp.values()) URL.revokeObjectURL(e.url);
	Cp.clear(), wp.clear(), Tp.clear();
}
var jp = 8, Mp = 2, Np = (e, t) => ({
	below: t - 12 - e.bottom - jp,
	above: e.top - jp - 12
});
function Pp(e, t, n) {
	let r = Math.max(1, Math.min(480, t - 24 - Mp)), i = Math.max(1, Math.min(360, n - Mp));
	if (!e) return {
		w: r + Mp,
		h: i + Mp
	};
	let a = Math.min(1, r / e.w, i / e.h);
	return {
		w: Math.max(1, Math.round(e.w * a)) + Mp,
		h: Math.max(1, Math.round(e.h * a)) + Mp
	};
}
function Fp(e, t, n, r) {
	let { below: i, above: a } = Np(e, r), o = t.h <= i || t.h > a && i >= a, s = (e, t) => Math.round(Math.max(12, Math.min(e, t)));
	return {
		...t,
		left: s((e.left + e.right - t.w) / 2, n - 12 - t.w),
		top: s(o ? e.bottom + jp : e.top - jp - t.h, r - 12 - t.h)
	};
}
function Ip(e, t, n, r) {
	let { below: i, above: a } = Np(e, r), o = Pp(t, n, r - 24);
	return o.h > i && o.h > a && (o = Pp(t, n, Math.max(i, a))), Fp(e, o, n, r);
}
// src/web/conversation/attachments/ImagePreview.tsx
var Lp = 150, Rp = 300, [zp, Bp] = C(null), Vp = {
	pointer: null,
	focus: null
}, Hp, Up = 0, Wp = -1e400, Gp = null, Kp = !1, qp = () => {
	clearTimeout(Hp), Hp = void 0, cancelAnimationFrame(Up);
};
function Jp(e) {
	if (qp(), !e.el.isConnected || lr()) return;
	let t = e.el.getBoundingClientRect();
	Gp = {
		left: t.left,
		top: t.top
	}, Bp(e);
}
function Yp(e, t, n = 30) {
	Up = requestAnimationFrame(() => {
		let r = e.el.getBoundingClientRect();
		n && (!t || r.left !== t.left || r.top !== t.top) ? Yp(e, r, n - 1) : Jp(e);
	});
}
function Xp() {
	zp() && (Wp = performance.now()), Bp(null);
}
function Zp(e, t, n) {
	if (lr() || n === "focus" && (Kp || !e.matches(":focus-visible"))) return;
	let r = {
		el: e,
		a: t
	};
	Vp[n] = r, qp(), zp()?.el !== e && (n === "focus" ? Yp(r) : zp() || performance.now() - Wp < Rp ? Jp(r) : Hp = setTimeout(() => Jp(r), Lp));
}
function Qp(e) {
	let t = Vp.pointer;
	Hp !== void 0 && t?.el === e && (clearTimeout(Hp), Hp = setTimeout(() => Jp(t), Lp));
}
function $p(e, t) {
	if (Vp[t]?.el !== e) return;
	Vp[t] = null, qp();
	let n = Vp[t === "pointer" ? "focus" : "pointer"];
	n?.el !== e && (n ? Jp(n) : Xp());
}
function em() {
	Vp.pointer = Vp.focus = null, qp(), Xp(), Wp = -1e400;
}
function tm() {
	let e = zp()?.el ?? Vp.pointer?.el ?? Vp.focus?.el;
	e && !e.isConnected && em();
}
function nm(e) {
	Kp = !0;
	try {
		e.focus({ preventScroll: !0 });
	} finally {
		Kp = !1;
	}
}
function rm() {
	let e = Dt(), t = document.createElement("div");
	t.className = "img-preview", t.dataset.testid = "img-preview", t.setAttribute("aria-hidden", "true");
	let n = 0, r = (e) => {
		Object.assign(t.style, {
			left: `${e.left}px`,
			top: `${e.top}px`,
			width: `${e.w}px`,
			height: `${e.h}px`
		});
		let n = t.getBoundingClientRect();
		(Math.abs(n.left - e.left) > .5 || Math.abs(n.top - e.top) > .5) && (t.style.left = `${e.left * 2 - n.left}px`, t.style.top = `${e.top * 2 - n.top}px`);
	}, i = () => [document.documentElement.clientWidth, window.innerHeight], a = (e, t) => r(Ip(e.getBoundingClientRect(), t, ...i())), o = (e, n, a) => {
		let o = (e, t) => {
			let n = document.createElement("span");
			return n.className = e, n.textContent = t, n;
		};
		t.className = "img-preview note", t.replaceChildren(o("img-preview-name", n), o("img-preview-note", a)), t.style.width = t.style.height = "", r(Fp(e.getBoundingClientRect(), {
			w: t.offsetWidth,
			h: t.offsetHeight
		}, ...i()));
	};
	E(M(zp, (r) => {
		let i = ++n;
		if (!r) return t.remove();
		t.className = "img-preview loading", t.replaceChildren(), Z().append(t), a(r.el, null);
		let s = () => {
			i === n && o(r.el, r.a.name, "Could not load");
		};
		kp(e, r.a.id).then((e) => {
			if (i !== n) return;
			if (e.state === "missing") return o(r.el, r.a.name, "No longer available");
			let c = document.createElement("img");
			c.alt = "", c.onload = () => {
				i === n && (t.className = "img-preview", t.replaceChildren(c), a(r.el, {
					w: c.naturalWidth || 1,
					h: c.naturalHeight || 1
				}));
			}, c.onerror = s, c.src = e.url;
		}, s);
	}));
	let s = (e) => {
		if (!(e.key !== "Escape" || e.isComposing)) {
			if (!zp()) return qp();
			e.preventDefault(), e.stopImmediatePropagation(), em();
		}
	}, c = () => {
		let e = zp();
		if (!e) return;
		let t = e.el.getBoundingClientRect();
		(!Gp || !e.el.isConnected || Math.abs(t.left - Gp.left) > 1 || Math.abs(t.top - Gp.top) > 1) && em();
	};
	return addEventListener("keydown", s, !0), addEventListener("scroll", c, {
		capture: !0,
		passive: !0
	}), addEventListener("resize", em), P(() => {
		removeEventListener("keydown", s, !0), removeEventListener("scroll", c, !0), removeEventListener("resize", em), n++, em(), t.remove();
	}), null;
}
// src/web/conversation/attachments/names.ts
function im(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var am = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function om(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var sm = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${im(e.size)}`, cm = {
	k: 1,
	x: 0,
	y: 0
}, lm = 2.5, um = 300, dm = 30, fm = 10, pm = 60, mm = 120, hm = .6, gm = 1.01;
function _m(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function vm(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function ym(e) {
	let t = { ...cm }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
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
		t = i ? _m(n, i, l()) : { ...cm }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > gm, m = (o) => {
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
			d(vm(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > fm && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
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
			} : null, p() || d(cm, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= fm && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > pm && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > hm;
			if (c = 0, f > mm || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < um && Math.hypot(n.clientX - o.x, n.clientY - o.y) < dm ? (clearTimeout(s), o = null, p() ? d(cm, !0) : d(vm(t, lm, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, um));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(cm);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var bm = /*#__PURE__*/ W("<span class=att-v-count data-testid=att-viewer-count> / "), xm = /*#__PURE__*/ W("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), Sm = /*#__PURE__*/ W("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), Cm = /*#__PURE__*/ W("<div class=att-text-box>"), wm = /*#__PURE__*/ W("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), Tm = /*#__PURE__*/ W("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), Em = /*#__PURE__*/ W("<div class=att-v-note>Loading…"), Dm = /*#__PURE__*/ W("<img class=att-v-img data-testid=att-viewer-img>"), Om = /*#__PURE__*/ W("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), km = /*#__PURE__*/ W("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), Am = /*#__PURE__*/ W("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), jm = /*#__PURE__*/ W("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), Mm = /*#__PURE__*/ W("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), Nm = /*#__PURE__*/ W("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), Pm = /*#__PURE__*/ W("<div class=att-stage data-testid=att-viewer-stage>"), Fm = 262144, [Im, Lm] = C(null), Rm, zm = null, Bm = "", Vm, Hm = 0;
async function Um(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !Rm ? { state: "missing" } : kp(Rm, e.id);
}
var Wm = 6e4;
async function Gm(e) {
	Rm = e.transport;
	let { item: t } = e;
	if (em(), t.kind === "pdf") return lr() ? Xm(t, e.opener) : Km(t);
	if (Im() || (zm = e.opener ?? document.activeElement, Bm = t.id ?? "", Vm = e.back, Hm = window.scrollY), t.kind === "text") Lm({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t], r = n.indexOf(t);
		Lm({
			mode: "image",
			items: n,
			index: r >= 0 ? r : Math.max(0, n.findIndex((e) => !!t.id && e.id === t.id))
		});
	}
	return gn(!0), "ok";
}
async function Km(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), Wm), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Op(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await Um(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var qm = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), Jm = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function Ym(e, t) {
	let n = qm(e, t);
	if (!Jm(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function Xm(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Op(e.id)) : void 0);
	if (!n) {
		let t = await Um(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await Ym(e, n) === "shared" || (Im() || (zm = t ?? document.activeElement, Bm = e.id ?? "", Vm = void 0, Hm = window.scrollY), Lm({
		mode: "pdf",
		item: e,
		blob: n
	}), gn(!0)), "ok";
}
function Zm() {
	if (!Im()) return;
	Lm(null), gn(!1), Math.abs(window.scrollY - Hm) > 1 && window.scrollTo({
		top: Hm,
		behavior: "instant"
	});
	let e = zm;
	e?.isConnected || (e = Vm?.() ?? e), Vm = void 0, !e?.isConnected && Bm && (e = Z().querySelector(`[data-att-id="${Bm}"]`)), zm = null, e && nm(e);
}
function Qm(e) {
	let t = Im();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && Lm({
		...t,
		index: n
	});
}
var $m = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), eh = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), th = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function nh() {
	let e, t = (t) => {
		if (Im() && !t.isComposing) {
			if (t.key === "Escape") Zm();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) Qm(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) Qm(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(th)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (eh.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		$m(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	E(() => {
		Im() && (addEventListener("keydown", t, !0), P(() => removeEventListener("keydown", t, !0)));
	}), E(() => {
		if (!Im()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), P(() => document.removeEventListener("focusin", t));
	}), P(() => Zm());
	let r = () => {
		let e = Im();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = k(r, (e) => {
		let t = Im();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : Um(e).catch(() => ({ state: "missing" }));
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
		let e = Im(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, Fm).text(),
		more: e.size > Fm
	})), l = () => lr(), [u, d] = C(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	P(() => clearTimeout(f)), E(M(Im, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && Zm();
	};
	return z(V, {
		get when() {
			return Im();
		},
		children: (t) => z(yt, {
			get mount() {
				return Z();
			},
			get children() {
				var a = wm(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, J((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), Y(f, () => r()?.name), Y(o, z(V, {
					get when() {
						return U(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = bm();
						return Y(e, () => t().index + 1, e.firstChild), Y(e, () => t().items.length, null), e;
					}
				}), p), Y(p, () => im(r()?.size ?? 0)), Y(o, z(V, {
					get when() {
						return s();
					},
					get children() {
						var e = xm(), t = e.firstChild;
						return Y(e, z(bp, {}), t), T((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && K(e, "href", t.e = n), i !== t.t && K(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = Zm, Y(g, z(yp, {})), Y(a, z(Be, { get children() {
					return [
						z(H, {
							get when() {
								return U(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => z(rh, {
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
										z(V, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = Tm();
												return e.$$click = () => Qm(-1), Y(e, z(xp, {})), T(() => e.disabled = t().index === 0), e;
											}
										}),
										z(Be, { get children() {
											return [
												z(H, {
													get when() {
														return U(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return Em();
													}
												}),
												z(H, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return Sm();
													}
												}),
												z(H, {
													get when() {
														return s();
													},
													get children() {
														var e = Dm();
														return K(e, "draggable", !1), T((t) => {
															var n = s(), i = r()?.name ?? "";
															return n !== t.e && K(e, "src", t.e = n), i !== t.t && K(e, "alt", t.t = i), t;
														}, {
															e: void 0,
															t: void 0
														}), e;
													}
												})
											];
										} }),
										z(V, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = Om();
												return e.$$click = () => Qm(1), Y(e, z(Sp, {})), T(() => e.disabled = t().index === t().items.length - 1), e;
											}
										})
									];
								}
							})
						}),
						z(H, {
							get when() {
								return U(() => t().mode === "pdf")() ? t() : void 0;
							},
							children: (e) => (() => {
								var t = jm(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return Y(t, z(_p, { size: 48 }), n), Y(n, () => e().item.name), Y(r, () => im(e().blob.size), null), Y(i, z(V, {
									get when() {
										return Jm(qm(e().item, e().blob));
									},
									get children() {
										var t = km();
										return t.$$click = () => void Ym(e().item, e().blob).then((e) => {
											e === "shared" && Zm();
										}), t;
									}
								}), null), Y(i, z(V, {
									get when() {
										return s();
									},
									get children() {
										var t = Am(), n = t.firstChild;
										return Y(t, z(bp, {}), n), T((n) => {
											var r = s(), i = e().item.name;
											return r !== n.e && K(t, "href", n.e = r), i !== n.t && K(t, "download", n.t = i), n;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})()
						}),
						z(H, {
							get when() {
								return t().mode === "text";
							},
							get children() {
								var e = Cm();
								return Y(e, z(Be, {
									get fallback() {
										return Em();
									},
									get children() {
										return [z(H, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return Sm();
											}
										}), z(H, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = Mm();
												return Y(t, () => e().text), t;
											})(), z(V, {
												get when() {
													return e().more;
												},
												get children() {
													var e = Nm(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return Y(e, () => im(Fm), t), T((e) => {
														var t = s(), i = r()?.name;
														return t !== e.e && K(n, "href", e.e = t), i !== e.t && K(n, "download", e.t = i), e;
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
					return n !== e.e && et(a, e.e = n), i !== e.t && a.classList.toggle("chrome-off", e.t = i), o !== e.a && K(a, "aria-label", e.a = o), s !== e.o && K(f, "title", e.o = s), e;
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
function rh(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return N(() => {
		if (!e.phone) return;
		let a = ym({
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
			step: Qm,
			dismiss: Zm,
			tap: e.onTap,
			reducedMotion: r
		});
		E(M(() => e.index, () => a.reset(), { defer: !0 })), P(() => a.dispose());
	}), (() => {
		var n = Pm(), r = t;
		return typeof r == "function" ? J(r, n) : t = n, Y(n, () => e.children), T(() => K(n, "data-zoom", cm.k.toFixed(2))), n;
	})();
}
G(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var ih = /*#__PURE__*/ W("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), ah = /*#__PURE__*/ W("<img alt>"), oh = /*#__PURE__*/ W("<button type=button role=listitem class=att-tile>"), sh = /*#__PURE__*/ W("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), ch = /*#__PURE__*/ W("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function lh(e) {
	let [t, n] = C(Op(e.a.id) ?? "loading");
	N(() => {
		t() === "loading" && kp(e.transport, e.a.id).then(n, () => n("error"));
	});
	let r = () => {
		let e = t();
		return typeof e == "object" && e.state === "missing";
	}, i = () => {
		let e = t();
		return typeof e == "object" && e.state === "ready" ? e.url : "";
	}, a, o = () => {
		r() || Gm({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	}, s = () => !lr() && !r();
	return P(() => queueMicrotask(tm)), (() => {
		var n = oh();
		n.addEventListener("blur", () => $p(a, "focus")), n.addEventListener("focus", () => {
			s() && Zp(a, e.a, "focus");
		}), n.addEventListener("pointerleave", () => $p(a, "pointer")), n.$$pointermove = () => Qp(a), n.addEventListener("pointerenter", (t) => {
			s() && t.pointerType !== "touch" && Zp(a, e.a, "pointer");
		}), n.$$click = o;
		var c = a;
		return typeof c == "function" ? J(c, n) : a = n, Y(n, z(Be, { get children() {
			return [z(H, {
				get when() {
					return r();
				},
				get children() {
					var t = ih(), n = t.firstChild;
					return Y(t, z(vp, {}), n), Y(n, () => e.a.name), t;
				}
			}), z(H, {
				get when() {
					return i();
				},
				get children() {
					var e = ah();
					return K(e, "draggable", !1), T(() => K(e, "src", i())), e;
				}
			})];
		} })), T((i) => {
			var a = !!r(), o = t() === "loading", c = e.a.mark !== void 0 && e.a.mark === e.marked, l = r() ? "att-missing" : "att-tile", u = e.a.id, d = r() || void 0, f = r() ? `${e.a.name}, no longer available` : sm(e.a), p = r() ? `${e.a.name} is no longer available` : s() ? void 0 : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), c !== i.a && n.classList.toggle("marked", i.a = c), l !== i.o && K(n, "data-testid", i.o = l), u !== i.i && K(n, "data-att-id", i.i = u), d !== i.n && K(n, "aria-disabled", i.n = d), f !== i.s && K(n, "aria-label", i.s = f), p !== i.h && K(n, "title", i.h = p), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), n;
	})();
}
function uh(e) {
	let [t, n] = C(!1), [r, i] = C(!1), a, o = () => {
		t() || r() || (i(!0), Gm({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => om(e.a.name);
	return (() => {
		var n = sh(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? J(d, n) : a = n, Y(r, (() => {
			var t = U(() => e.a.kind === "pdf");
			return () => t() ? z(_p, {}) : z(gp, {});
		})()), Y(c, () => s().head), Y(l, () => s().tail), Y(u, (() => {
			var n = U(() => !!t());
			return () => n() ? "No longer available" : `${am(e.a)} · ${im(e.a.size)}`;
		})()), T((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${sm(e.a)}${e.a.kind === "pdf" ? lr() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
			return i !== r.e && et(n, r.e = i), a !== r.t && n.classList.toggle("missing", r.t = a), o !== r.a && K(n, "data-testid", r.a = o), s !== r.o && K(n, "data-att-id", r.o = s), c !== r.i && K(n, "aria-disabled", r.i = c), l !== r.n && K(n, "aria-label", r.n = l), u !== r.s && K(n, "title", r.s = u), r;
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
function dh(e) {
	let t = Dt(), n = () => e.attachments.filter((e) => e.kind === "image");
	return z(V, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = ch();
			return Y(r, z(B, {
				get each() {
					return e.attachments;
				},
				children: (r) => r.kind === "image" ? z(lh, {
					a: r,
					images: n,
					get marked() {
						return e.marked;
					},
					transport: t
				}) : z(uh, {
					a: r,
					transport: t
				})
			})), r;
		}
	});
}
G(["click", "pointermove"]);
// src/web/conversation/attachments/chips.ts
var fh = /\[Image #(\d+)\]/g, ph = "code, pre, a, button, svg, .mermaid-block, .img-chip";
function mh(e, t) {
	let n = [];
	for (let r of e.matchAll(fh)) {
		let e = Number(r[1]);
		t(e) && n.push({
			start: r.index,
			end: r.index + r[0].length,
			mark: e
		});
	}
	return n;
}
function hh(e, t) {
	let n = e.ownerDocument;
	for (let n of e.querySelectorAll(".img-chip")) {
		let e = t.get(Number(n.dataset.mark));
		if (e === void 0) {
			let e = n.parentNode;
			n.replaceWith(...n.childNodes), e.normalize();
		} else n.dataset.chipId !== e && (n.dataset.chipId = e);
	}
	if (!t.size) return;
	let r = n.createTreeWalker(e, 4), i = [];
	for (let e = r.nextNode(); e; e = r.nextNode()) e.data.includes("[Image #") && !e.parentElement?.closest(ph) && i.push(e);
	for (let e of i) for (let r of mh(e.data, (e) => t.has(e)).reverse()) {
		r.end < e.length && e.splitText(r.end);
		let i = r.start ? e.splitText(r.start) : e, a = n.createElement("span");
		a.className = "img-chip", a.setAttribute("role", "button"), a.setAttribute("tabindex", "0"), a.setAttribute("aria-label", `Image ${r.mark}, open`), a.dataset.testid = "img-chip", a.dataset.mark = String(r.mark), a.dataset.chipId = t.get(r.mark), i.replaceWith(a), a.append(i);
	}
}
// src/web/conversation/attachments/useImageChips.ts
function gh(e) {
	let t = Dt(), n, [r, i] = C(), [a, o] = C(), s = () => (e() ?? []).filter((e) => e.kind === "image"), c = (e) => s().find((t) => t.mark === e), l = () => {
		let e = n?.querySelector(".md.prompt-text");
		e && (hh(e, new Map(s().flatMap((e) => e.mark === void 0 ? [] : [[e.mark, e.id]]))), tm());
	};
	E(l), P(() => queueMicrotask(tm));
	let u = (e) => e instanceof Element ? e.closest(".img-chip") : null, d = (e) => {
		let n = c(Number(e.dataset.mark));
		if (!n || Op(n.id)?.state === "missing") return;
		let r = e.closest("section.turn")?.getAttribute("data-n"), i = () => [...Z().querySelectorAll(`section.turn[data-n="${r}"] .user-prompt .img-chip`)], a = i().indexOf(e);
		Gm({
			item: n,
			items: s(),
			opener: e,
			back: () => i()[a] ?? null,
			transport: t
		}).catch(() => {});
	}, f = null, p = {
		pointerover(e) {
			let t = u(e.target);
			if (!t || e.pointerType === "touch" || t.contains(e.relatedTarget)) return;
			let n = c(Number(t.dataset.mark));
			n && (i(n.mark), Zp(t, n, "pointer"));
		},
		pointermove(e) {
			let t = u(e.target);
			t && Qp(t);
		},
		pointerout(e) {
			let t = u(e.target);
			t && !t.contains(e.relatedTarget) && (i(void 0), $p(t, "pointer"));
		},
		focusin(e) {
			let t = u(e.target), n = t && c(Number(t.dataset.mark));
			t && n && (o(n.mark), Zp(t, n, "focus"));
		},
		focusout(e) {
			let t = u(e.target);
			t && (o(void 0), $p(t, "focus"));
		},
		click(e) {
			let t = u(e.target), n = document.getSelection();
			t && !(n && !n.isCollapsed && n.containsNode(t, !0)) && d(t);
		},
		keydown(e) {
			let t = u(e.target);
			!t || e.key !== "Enter" && e.key !== " " || e.metaKey || e.ctrlKey || e.altKey || (e.preventDefault(), e.stopPropagation(), e.key === " " ? f = t : e.repeat || d(t));
		},
		keyup(e) {
			let t = u(e.target);
			e.key === " " && t && t === f && d(t), e.key === " " && (f = null);
		}
	};
	return {
		ref(e) {
			n = e;
			for (let [t, n] of Object.entries(p)) e.addEventListener(t, n);
		},
		pass: l,
		marked: () => r() ?? a()
	};
}
// src/web/conversation/review/TurnChanges.tsx
var _h = /*#__PURE__*/ W("<li><button type=button class=\"tc-path tc-more\"data-testid=tc-more>+<!> more"), vh = /*#__PURE__*/ W("<div class=turn-changes data-testid=turn-changes><button type=button class=tc-open data-testid=tc-open title=\"Review this turn's changes\"><span class=tc-icon aria-hidden=true>±</span><span data-testid=tc-summary> file<!> changed</span></button><ul class=tc-files aria-label=\"Changed files\">"), yh = /*#__PURE__*/ W("<span class=add>+"), bh = /*#__PURE__*/ W("<span class=del>−"), xh = /*#__PURE__*/ W("<span class=tc-edits aria-hidden=true>in <!> edit"), Sh = /*#__PURE__*/ W("<li><button type=button class=tc-path data-testid=tc-path>"), Ch = 6, wh = (e) => e.toLocaleString("en-US");
function Th(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e.items) if (i.kind === "tools") for (let e of i.calls) e.change && (t += e.change.add, n += e.change.del, r++);
	return r ? {
		add: t,
		del: n,
		edits: r
	} : null;
}
function Eh(e) {
	let t = () => e.session.state.index?.meta?.workspace, n = D(() => (e.session.state.index?.files ?? []).filter((t) => t.turns.includes(e.n)).map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), r = D(() => Th(e.turn), void 0, { equals: (e, t) => e?.add === t?.add && e?.del === t?.del && e?.edits === t?.edits }), i = () => `t:${e.n}`, a = () => {
		let e = n().length, t = r(), i = `${e} file${e === 1 ? "" : "s"} changed`;
		return t ? `${i}, ${t.add} line${t.add === 1 ? "" : "s"} added and ${t.del} removed in ${t.edits} edit${t.edits === 1 ? "" : "s"}: review the changes` : `${i}: review the changes`;
	};
	return z(V, {
		get when() {
			return U(() => !!yi(e.session.state))() && n().length;
		},
		get children() {
			var e = vh(), o = e.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling;
			l.nextSibling;
			var u = o.nextSibling;
			return o.$$click = () => bi({ scope: i() }), Y(s, () => n().length, c), Y(s, () => n().length === 1 ? "" : "s", l), Y(s, z(V, {
				get when() {
					return r();
				},
				children: (e) => [
					" ",
					(() => {
						var t = yh();
						return t.firstChild, Y(t, () => wh(e().add), null), t;
					})(),
					" ",
					(() => {
						var t = bh();
						return t.firstChild, Y(t, () => wh(e().del), null), t;
					})()
				]
			}), null), Y(o, z(V, {
				get when() {
					return r();
				},
				children: (e) => (() => {
					var t = xh(), n = t.firstChild.nextSibling;
					return n.nextSibling, Y(t, () => e().edits, n), Y(t, () => e().edits === 1 ? "" : "s", null), t;
				})()
			}), null), Y(u, z(B, {
				get each() {
					return n().slice(0, Ch);
				},
				children: (e) => (() => {
					var n = Sh(), r = n.firstChild;
					return r.$$click = () => bi({
						scope: i(),
						path: e
					}), K(r, "title", e), Y(r, () => xr(t(), e)), T(() => K(r, "aria-label", `Review ${xr(t(), e)}`)), n;
				})()
			}), null), Y(u, z(V, {
				get when() {
					return n().length > Ch;
				},
				get children() {
					var e = _h(), t = e.firstChild, r = t.firstChild.nextSibling;
					return r.nextSibling, t.$$click = () => bi({ scope: i() }), Y(t, () => n().length - Ch, r), e;
				}
			}), null), T(() => K(o, "aria-label", a())), e;
		}
	});
}
G(["click"]);
// src/web/conversation/agents/format.ts
var Dh = (e) => String(e).padStart(2, "0");
function Oh(e) {
	let t = Math.max(0, Math.floor((Number.isFinite(e) ? e : 0) / 1e3));
	if (t < 60) return `${t}s`;
	let n = Math.floor(t / 60);
	return n < 60 ? `${n}m ${Dh(t % 60)}s` : `${Math.floor(n / 60)}h ${Dh(n % 60)}m`;
}
function kh(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
	if (t < 60) return n(t, "second");
	let r = Math.floor(t / 60);
	return r < 60 ? t % 60 ? `${n(r, "minute")} ${n(t % 60, "second")}` : n(r, "minute") : r % 60 ? `${n(Math.floor(r / 60), "hour")} ${n(r % 60, "minute")}` : n(Math.floor(r / 60), "hour");
}
var Ah = (e) => e.charAt(0).toUpperCase() + e.slice(1);
function jh(e) {
	if (!e) return "";
	let t = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(?:\[.*\])?$/.exec(e);
	if (t) return `${Ah(t[1])} ${t[2]}${t[3] ? `.${t[3]}` : ""}`;
	let n = /^claude-(\d+)(?:-(\d))?-([a-z]+)(?:-\d{8})?$/.exec(e);
	return n ? `${Ah(n[3])} ${n[1]}${n[2] ? `.${n[2]}` : ""}` : /^[a-z]+$/.test(e) ? Ah(e) : e;
}
var Mh = {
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
}, Nh = (e) => e === "SendMessage" ? "Message to" : "Agent";
function Ph(e) {
	let t = [
		`${e.word ?? "Agent"} ${e.type}`.trim(),
		e.description,
		e.status
	].filter(Boolean);
	return e.durationMs !== void 0 && e.durationMs >= 0 && t.push(kh(e.durationMs)), t.join(", ");
}
function Fh(e) {
	if (!e) return [];
	let t = [];
	return e.kind === "teammate" ? t.push("teammate") : e.kind === "workflow" ? t.push("workflow") : e.background && t.push("background"), t;
}
var Ih = (e, t = 80) => {
	let n = (e.split("\n").find((e) => e.trim()) ?? "").trim();
	return n.length > t ? `${n.slice(0, t - 1)}…` : n;
};
// src/web/conversation/agents/status.ts
function Lh(e, t) {
	if (!e) {
		let e = t?.status === "failed" ? Mh.failed : t?.status === "running" ? Mh.running : Mh.unknown;
		return {
			...e,
			ticking: !1,
			status: e.word
		};
	}
	let n = Mh[e.status] ?? Mh.unknown, r = {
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
			durationMs: Rh(e)
		};
		default: return {
			...r,
			ticking: !1
		};
	}
}
function Rh(e) {
	return e.endedAt !== void 0 && Number.isFinite(e.endedAt) && Number.isFinite(e.startedAt) ? Math.max(0, e.endedAt - e.startedAt) : e.durationMs;
}
function zh(e, t) {
	return e.ticking && e.since !== void 0 ? Oh(t - e.since) : e.durationMs === void 0 ? "" : Oh(e.durationMs);
}
// src/web/conversation/agents/NoticePrompt.tsx
var Bh = /*#__PURE__*/ W("<span class=ag-notice-mark data-testid=agent-notice-mark role=img aria-label=\"agent notice\"title=\"Agent notice\">⚇"), Vh = /*#__PURE__*/ W("<button type=button class=\"ag-act ag-np-open\"data-testid=notice-open>Open agent"), Hh = /*#__PURE__*/ W("<div class=\"user-prompt ag-notice\"data-testid=notice-prompt><div class=ag-np-line><span class=\"ag-np-label prompt-text\"data-testid=notice-label>"), Uh = /*#__PURE__*/ W("<span class=ag-np-time data-testid=notice-time>");
function Wh() {
	return Bh();
}
var Gh = {
	completed: "finished",
	failed: "failed",
	stopped: "was stopped"
};
function Kh(e) {
	let t = () => e.turn?.notice?.agent ?? e.entry.agent, n = () => e.session.agents.on() ? e.session.agents.summary(t()) : void 0, r = () => e.turn?.prompt || e.entry.prompt, i = () => e.turn?.notice?.text, a = () => e.turn?.notice?.status, o = () => {
		let e = n(), t = e ? Rh(e) : void 0;
		return t !== void 0 && a() ? Oh(t) : "";
	}, s = !1, c = () => {
		s || (s = !0, e.onSettled());
	};
	return E(() => {
		e.turn && !i() && c();
	}), (() => {
		var n = Hh(), s = n.firstChild, l = s.firstChild;
		return Y(s, z(Wh, {}), l), Y(l, r), Y(s, z(V, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = Uh();
				return Y(t, e), T(() => K(t, "title", a() ? `It ${Gh[a()]} after ${e()}` : void 0)), t;
			})()
		}), null), Y(s, z(V, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				var e = Vh();
				return e.$$click = (e) => Wa(t(), e.currentTarget), e;
			}
		}), null), Y(n, z(V, {
			get when() {
				return i();
			},
			children: (t) => z(rg, {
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
			return e.e = tt(n, r, e.e), i !== e.t && K(n, "data-agent", e.t = i), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
G(["click"]);
// src/web/conversation/TurnView.tsx
var qh = /*#__PURE__*/ W("<button type=button class=prompt-more data-testid=prompt-more>"), Jh = /*#__PURE__*/ W("<div><div class=prompt-body>"), Yh = /*#__PURE__*/ W("<div class=prompt-text>"), Xh = /*#__PURE__*/ W("<span class=att-count data-testid=att-count role=img>"), Zh = /*#__PURE__*/ W("<div class=assistant-msg>"), Qh = /*#__PURE__*/ W("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), $h = /*#__PURE__*/ W("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), eg = /*#__PURE__*/ W("<div class=turn-items>"), tg = /* @__PURE__ */ new Set();
function ng(e) {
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
function rg(e) {
	let [t, n] = C(null), [r, i] = C(tg.has(e.key)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(ng(a));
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
		t ? tg.add(e.key) : tg.delete(e.key), i(t);
	};
	return (() => {
		var n = Jh(), i = n.firstChild;
		return J((t) => {
			a = t, e.bodyRef?.(t);
		}, i), Y(i, z(V, {
			get when() {
				return e.md !== void 0;
			},
			get fallback() {
				return (() => {
					var t = Yh();
					return Y(t, () => e.fallback), t;
				})();
			},
			get children() {
				return z(gu, {
					class: "prompt-text",
					get text() {
						return e.md;
					},
					onSettled: l
				});
			}
		})), Y(n, z(V, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = qh();
				return e.$$click = u, Y(e, () => r() ? "Show less" : "Read more"), T(() => K(e, "aria-expanded", r())), e;
			}
		}), null), Y(n, () => e.children, null), T((a) => {
			var o = e.class, s = {
				collapsed: t() !== null && !r(),
				expandable: t() !== null,
				...e.classList
			}, c = e.testid, l = t() === null ? void 0 : `${t()}px`;
			return o !== a.e && et(n, a.e = o), a.t = tt(n, s, a.t), c !== a.a && K(n, "data-testid", a.a = c), l !== a.o && rt(i, "--prompt-cut", a.o = l), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function ig(e) {
	let t = gh(() => e.turn?.attachments);
	return z(rg, {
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
		get bodyRef() {
			return t.ref;
		},
		onSettled: () => {
			t.pass(), e.onSettled();
		},
		get children() {
			return z(V, {
				get when() {
					return e.turn?.attachments;
				},
				children: (e) => z(dh, {
					get attachments() {
						return e();
					},
					get marked() {
						return t.marked();
					}
				})
			});
		}
	});
}
function ag(e) {
	return z(V, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = Xh();
			return Y(t, z(hp, {}), null), Y(t, (() => {
				var t = U(() => e() > 1);
				return () => t() ? e() : "";
			})(), null), T((n) => {
				var r = `${e()} attachment${e() === 1 ? "" : "s"}`, i = `${e()} attachment${e() === 1 ? "" : "s"}`;
				return r !== n.e && K(t, "aria-label", n.e = r), i !== n.t && K(t, "title", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		})()
	});
}
function og(e) {
	return z(ze, {
		get each() {
			return e.items;
		},
		children: (t, n) => z(V, {
			get when() {
				return n >= (e.from ?? 0);
			},
			get children() {
				return z(Be, { get children() {
					return [z(H, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var n = Zh();
							return Y(n, z(gu, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return e.onText?.();
								}
							})), n;
						}
					}), z(H, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return z(ep, {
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
function sg(e) {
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
			var t = Qh(), n = t.firstChild, r = n.nextSibling;
			return q(t, "click", e.onBar, !0), Y(n, () => e.entry.n), Y(t, z(V, {
				get when() {
					return e.entry.agent;
				},
				get children() {
					return z(Wh, {});
				}
			}), r), Y(r, () => e.entry.prompt), Y(t, z(ag, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		z(V, {
			get when() {
				return e.entry.agent || n()?.notice;
			},
			get fallback() {
				return z(ig, {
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
				return z(Kh, {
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
			var t = eg();
			return Y(t, z(V, {
				get when() {
					return !n();
				},
				get children() {
					var e = $h();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), Y(t, z(og, {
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
		z(V, {
			get when() {
				return n();
			},
			children: (t) => z(Eh, {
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
G(["click"]);
// src/web/conversation/ConversationList.tsx
var cg = /*#__PURE__*/ W("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), lg = /*#__PURE__*/ W("<button type=button class=new-pill data-testid=new-pill>"), ug = /*#__PURE__*/ W("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), dg = /*#__PURE__*/ W("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), fg = /*#__PURE__*/ W("<div class=status-msg>No messages yet."), pg = /*#__PURE__*/ W("<main id=content data-testid=conversation>"), mg = /*#__PURE__*/ W("<div class=status-msg>");
function hg(e) {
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
		var n = cg(), o = n.firstChild, d = s;
		typeof d == "function" ? J(d, n) : s = n, K(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? J(f, o) : c = o, Y(n, z(V, {
			get when() {
				return t();
			},
			get children() {
				return z(sg, {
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
			return o !== i.e && K(n, "data-mounted", i.e = o), s !== i.t && K(n, "data-state", i.t = s), c !== i.a && K(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && rt(n, "height", i.i = d), f !== i.n && rt(n, "min-height", i.n = f), p !== i.s && rt(n, "--ih", i.s = p), i;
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
function gg() {
	let e = or(), t = () => !Sn() && (On() > 0 || e() === "phone");
	return (() => {
		var e = lg();
		return e.$$click = () => Xn(), Y(e, z(V, {
			get when() {
				return On() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					U(() => On()),
					" new"
				];
			}
		})), T((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && K(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function _g() {
	return (() => {
		var e = ug(), t = e.firstChild.nextSibling;
		return t.nextSibling, Y(e, wn, t), Y(e, En, null), T(() => e.classList.toggle("shown", En() > 0)), e;
	})();
}
function vg(e) {
	return z(V, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return dg();
		}
	});
}
function yg(e) {
	let t = Ji(e.session);
	return P(() => t.dispose()), N(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!Sn() && e.added > 0 && kn((t) => t + e.added);
	}), E(M(Sn, () => t.scheduleHash(), { defer: !0 })), E(() => {
		document.documentElement.dataset.currentTurn = String(wn());
	}), window.__list = { ctrl: t }, [
		z(B, {
			get each() {
				return e.turns;
			},
			children: (n) => z(hg, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		z(vg, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return fg();
			}
		})
	];
}
function bg(e) {
	return [
		(() => {
			var t = pg();
			return Y(t, z(V, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = mg();
						return Y(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => z(xg, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		z(gg, {}),
		z(_g, {})
	];
}
function xg(e) {
	return z(V, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return fg();
		},
		get children() {
			return z(yg, {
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
G(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Sg = /*#__PURE__*/ W("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Cg = /*#__PURE__*/ W("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function wg(e) {
	let t;
	return E(M([wn, an], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), z(V, {
		get when() {
			return an();
		},
		get children() {
			var n = Sg(), r = n.firstChild, i = t;
			return typeof i == "function" ? J(i, r) : t = r, Y(r, z(B, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Cg(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Yn(e.n, { align: "start" }), lr() && on(!1);
					}, Y(r, () => e.n), Y(n, z(V, {
						get when() {
							return e.agent;
						},
						get children() {
							return z(Wh, {});
						}
					}), i), Y(i, () => e.prompt), Y(n, z(ag, { get n() {
						return e.attachments;
					} }), null), T((r) => {
						var i = e.n, a = wn() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && K(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && K(n, "title", r.o = s), r;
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
G(["click"]);
// src/web/conversation/cursor/flags.ts
var [Tg, Eg] = C(!1), Dg, Og = () => !Tg() || !Dg ? !1 : (Dg(), !0), kg = (e) => {
	Dg = e;
}, Ag = /*#__PURE__*/ W("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), jg = /*#__PURE__*/ W("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), Mg = /*#__PURE__*/ W("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), Ng = /*#__PURE__*/ W("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), Pg = /*#__PURE__*/ W("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), Fg = /*#__PURE__*/ W("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), Ig = /*#__PURE__*/ W("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), Lg = /*#__PURE__*/ W("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), Rg = /*#__PURE__*/ W("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), zg = /*#__PURE__*/ W("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), Bg = /*#__PURE__*/ W("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), Vg = /*#__PURE__*/ W("<div class=search-note data-testid=search-agents-note>Agents' steps are not searched."), Hg = /*#__PURE__*/ W("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), Ug = /*#__PURE__*/ W("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), Wg = /*#__PURE__*/ W("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), Gg = (e) => (() => {
	var t = Ag();
	return Y(t, e), t;
})(), Kg = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => Gg([jg(), Mg()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => Gg(Ng())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => Gg(Pg())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => Gg([
			Fg(),
			Ig(),
			Lg()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => Gg([
			Rg(),
			zg(),
			Bg()
		])
	}
], qg = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function Jg() {
	let e, [t, n] = C(null);
	E(M(wo, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), E(M(bn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: vo() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: qg,
		focus: vo() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), Ao();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), Eo(vo() === "all" ? "turn" : "all");
				return;
			}
			let t = Kg.find((t) => t.code === e.code);
			t && (e.preventDefault(), Do(t.kind));
		}
	}, o = () => {
		let e = So();
		return go().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return z(V, {
		get when() {
			return bn();
		},
		get children() {
			var s = Hg(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, Y(l, z(hc, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), (e.shiftKey || e.repeat || !Og()) && ls(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => _o(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? J(y, u) : e = u, Y(d, o), f.$$click = () => void ls(-1), p.$$click = () => void ls(1), q(m, "click", Ao, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				Eo(e.currentTarget.checked ? "all" : "turn"), i();
			}), Y(v, z(B, {
				each: Kg,
				children: (e) => (() => {
					var t = Ug(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						Do(e.kind), r(e);
					}), Y(t, () => e.icon(), i), Y(i, () => e.label), Y(a, () => e.key, null), T(() => K(n, "data-testid", `search-kind-${e.kind}`)), T(() => n.checked = bo()[e.kind]), t;
				})()
			})), Y(s, z(V, {
				get when() {
					return Oo();
				},
				get children() {
					return Vg();
				}
			}), null), Y(s, z(V, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = Wg(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return Y(r, () => e().title), Y(n, () => e().text, null), T(() => K(i, "data-focus", e().focus)), t;
				})()
			}), null), T((e) => {
				var t = vo() === "all" ? "Search all turns…" : "Search this turn…", n = So().turns ? `${So().turns} turn${So().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && K(u, "placeholder", e.e = t), n !== e.t && K(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), T(() => u.value = go()), T(() => _.checked = vo() === "all"), s;
		}
	});
}
G([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/attachments/process.ts
var Yg = 2048, Xg = .85;
function Zg(e, t, n = Yg) {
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
var Qg = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, $g = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(Qg(e.name)), e_ = (e) => !$g(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(Qg(e.name))), t_ = (e) => e.type === "image/png" || !e.type && Qg(e.name) === "png";
function n_(e, t) {
	return t_(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function r_(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var i_ = (e) => String(e).padStart(2, "0"), a_ = (e, t) => `Pasted image ${i_(e.getHours())}.${i_(e.getMinutes())}.${i_(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function o_(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function s_(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function c_(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var l_ = (e) => {
	e.width = 0, e.height = 0;
};
async function u_(e, t = e.name) {
	if ($g(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || Qg(t) === "gif" ? { thumb: e } : {}
	};
	if (!e_(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await o_(e);
		let { img: i } = n, { width: a, height: o } = Zg(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = n_(e);
		if (l === "image/png") {
			let t = c_(s, a, o, !1), n = await s_(t, "image/png");
			l_(t), l = n_(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = c_(s, a, o, !0);
			c = await s_(e, "image/jpeg", Xg), l_(e);
		}
		let u = Zg(a, o, 192), d = c_(s, u.width, u.height, !0), f = await s_(d, "image/jpeg", .8).catch(() => void 0);
		return l_(d), {
			blob: c,
			name: r_(t, l),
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
var d_ = [1e3, 3e3], f_ = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, p_ = "the viewer couldn't be reached", m_ = "attaching isn't available here";
function h_(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: m_,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && f_[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var g_ = (e) => e instanceof DOMException && e.name === "AbortError", __ = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function v_(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: m_,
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
			a = h_(i.status, o);
		} catch (e) {
			if (g_(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: p_,
				retryable: !0
			};
		}
		if (!a.retryable || i >= d_.length) return a;
		try {
			await __(d_[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var y_ = 8e3, b_ = {
	prepare: u_,
	upload: v_,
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
}, [x_, S_] = Xt({ chips: [] }), C_ = () => x_.chips, [w_, T_] = C([]), [E_, D_] = C(""), [O_, k_] = C(!1), [A_, j_] = C(null), [M_, N_] = C(!1), P_ = /* @__PURE__ */ new Map(), F_, I_, L_ = 0, R_ = !1, z_;
function B_(e) {
	e && !A_() && j_(e);
}
var V_ = () => {
	let e = A_();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, H_ = () => M_() && V_() && !O_(), U_ = () => x_.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), W_ = () => x_.chips.length, G_ = () => x_.chips.some((e) => e.state === "preparing" || e.state === "uploading"), K_ = () => x_.chips.some((e) => e.state === "failed"), q_ = !1;
function J_(e) {
	q_ = !q_, D_(q_ ? e : `${e}\u00a0`);
}
var Y_ = (e, t) => S_("chips", (t) => t.key === e, t), X_ = (e) => x_.chips.find((t) => t.key === e), Z_ = () => I_ ? `mdp:att:${I_}` : void 0;
function Q_() {
	let e = Z_(), t = b_.storage();
	if (!e || !t) return;
	let n = x_.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function $_(e) {
	clearTimeout(z_), T_(e), e.length && (z_ = setTimeout(() => T_([]), y_));
}
var e1 = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, t1 = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), n1 = /* @__PURE__ */ new Set([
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
]), r1 = /* @__PURE__ */ new Set([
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
]), i1 = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), a1 = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function o1(e) {
	let t = e1(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || i1.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || a1.has(t)) return "audio can't be attached";
	if (t1.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (n1.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (r1.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !e_(e)) return "larger than the 20 MB limit";
}
var s1 = (e) => e_(e) || e.type === "image/gif" || e1(e.name) === "gif" ? "image" : e.type === "application/pdf" || e1(e.name) === "pdf" ? "pdf" : "text";
function c1(e, t = {}) {
	if (!H_()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - x_.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = o1(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++L_}`, l = t.pasted && (s.type.startsWith("image/") || e_(s)) ? a_(b_.now(), s.type) : s.name || "file";
		P_.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: s1(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), A(() => {
		o.length && S_("chips", (e) => [...e, ...o]), (n.length || a) && $_(n);
	}), o.length && J_(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), l1(), a;
}
function l1() {
	if (!F_) return;
	if (!R_) {
		let e = x_.chips.find((e) => e.state === "preparing" && P_.get(e.key)?.file);
		e && u1(e.key);
	}
	let e = [...P_.values()].filter((e) => e.running).length;
	for (let t of x_.chips) {
		if (e >= 3) break;
		let n = P_.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (d1(t.key), e++);
	}
}
async function u1(e) {
	let t = P_.get(e), n = X_(e);
	if (!t?.file || !n) return;
	R_ = !0;
	let r = t.file, i;
	try {
		i = await b_.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (R_ = !1, P_.get(e) !== t) l1();
	else {
		if (t.file = void 0, i.blob.size > 20971520) p1(e), $_([...w_(), `${n.name} — larger than the 20 MB limit`]), J_(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			Y_(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: b_.objectUrl(i.thumb) } : {}
			});
		}
		l1();
	}
}
async function d1(e) {
	let t = P_.get(e), n = X_(e);
	if (!t?.prep || !n || !F_) return;
	t.running = !0, t.ctrl = new AbortController(), Y_(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await b_.upload(F_, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			P_.get(e) === t && Y_(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			P_.get(e) === t && Y_(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, P_.get(e) !== t || "aborted" in r) {
		l1();
		return;
	}
	let i = X_(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, Y_(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), Q_(), J_(`${n.name} uploaded`), n.kind === "image" && !X_(e)?.thumb && h1(e, n.id);
	} else r.unavailable && k_(!0), r.retryable || (t.prep = void 0), Y_(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), J_(`${i} failed: ${r.reason}`);
	l1();
}
function f1(e) {
	let t = X_(e), n = P_.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !O_() && (Y_(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), J_(`${t.name} retrying`), l1());
}
function p1(e) {
	let t = X_(e);
	return P_.get(e)?.ctrl?.abort(), P_.delete(e), t?.thumb && b_.revoke(t.thumb), S_("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function m1(e) {
	let t = p1(e);
	t && (Q_(), J_(`${t.name} removed`), l1());
}
async function h1(e, t, n = !1) {
	if (F_) try {
		let r = await F_.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && X_(e) && (p1(e), Q_());
			return;
		}
		if (!r.ok) return;
		let i = X_(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		X_(e) && !X_(e).thumb && Y_(e, { thumb: b_.objectUrl(a) });
	} catch {}
}
function g1(e, t = !1) {
	let n = 10 - x_.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !x_.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++L_}`;
		return P_.set(t, {}), {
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
		S_("chips", (e) => [...e, ...r]), Q_();
		for (let e of r) (t || e.kind === "image") && h1(e.key, e.att.id, t);
	}
}
function _1() {
	let e = Z_(), t = b_.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && g1(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function v1(e, t) {
	N_(typeof t.upload == "function"), (I_ !== e || F_ !== t) && (I_ !== void 0 && b1(), I_ = e, F_ = t, _1());
}
function y1() {
	A(() => {
		for (let e of [...x_.chips]) p1(e.key);
	}), Q_();
}
function b1() {
	for (let e of P_.values()) e.ctrl?.abort();
	for (let e of x_.chips) e.thumb && b_.revoke(e.thumb);
	P_.clear(), clearTimeout(z_), A(() => {
		S_("chips", []), T_([]), D_(""), k_(!1), j_(null), N_(!1);
	}), F_ = void 0, I_ = void 0, R_ = !1;
}
function x1(e) {
	return e.state === "uploading" ? `uploading ${S1(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var S1 = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, C1 = 1500, w1 = ([e, t]) => e === t ? `line ${e}` : `lines ${e}-${t}`;
function T1(e) {
	switch (e.kind) {
		case "conversation": return `Turn ${e.turn}, ${e.part === "tool" ? `${e.tool} call` : e.part}`;
		case "agent": return e.description ? `Subagent "${e.description}" (agent ${e.agentId})` : `Subagent ${e.agentId}`;
		case "file": return e.path;
		case "diff": return `${e.path}${e.lines ? `, ${w1(e.lines)}` : ""}${e.side ? `, ${e.side} side` : ""} (${e.scope})`;
	}
}
var E1 = /[\ud800-\udbff]$/, D1 = /^[\udc00-\udfff]/;
function O1(e) {
	if (e.length <= 1500) return e;
	let t = e.slice(0, C1 / 2), n = e.slice(-750);
	return E1.test(t) && (t = t.slice(0, -1)), D1.test(n) && (n = n.slice(1)), `${t}\n[… ${(e.length - t.length - n.length).toLocaleString("en-US")} characters left out …]\n${n}`;
}
var k1 = (e) => O1(e.replace(/\r\n?/g, "\n").replace(/\n+$/, "")).split("\n").map((e) => `> ${e}`).join("\n");
function A1(e) {
	return e.length ? `Notes:\n\n${e.map((e, t) => `${t + 1}. ${T1(e.place)}\n${k1(e.quote)}\n${e.text}`).join("\n\n")}` : "";
}
function j1(e, t) {
	let n = A1(t);
	return n ? e.trim() ? `${e.trimEnd()}\n\n${n}` : n : e;
}
var M1 = 8e4, N1 = {
	storage: () => {
		try {
			return sessionStorage;
		} catch {
			return;
		}
	},
	now: () => Date.now()
}, [P1, F1] = Xt({ list: [] }), I1 = () => P1.list, L1, R1 = 0, z1 = () => L1 ? `mdp:notes:${L1}` : void 0;
function B1() {
	let e = z1(), t = N1.storage();
	if (e && t) try {
		P1.list.length ? t.setItem(e, JSON.stringify(Rt(P1).list)) : t.removeItem(e);
	} catch {}
}
function V1(e) {
	F1("list", e), B1();
}
function H1(e) {
	if (A1(e).length + 2 > 8e4) return `Notes can add at most ${M1.toLocaleString("en-US")} characters to a prompt: send or delete some first`;
}
function U1(e) {
	let t = e.text.trim();
	if (!t) return {
		ok: !1,
		reason: "An empty note is not saved"
	};
	if (P1.list.length >= 50) return {
		ok: !1,
		reason: "At most 50 notes: send or delete some first"
	};
	let n = N1.now(), r = {
		id: `n${n.toString(36)}-${++R1}`,
		place: e.place,
		quote: e.quote,
		text: t,
		at: n,
		...e.anchor ? { anchor: e.anchor } : {}
	}, i = [...P1.list, r], a = H1(i);
	return a ? {
		ok: !1,
		reason: a
	} : (V1(i), {
		ok: !0,
		note: r
	});
}
function W1(e, t) {
	let n = P1.list.find((t) => t.id === e);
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
	}, a = P1.list.map((t) => t.id === e ? i : t), o = r.length > n.text.length ? H1(a) : void 0;
	return o ? {
		ok: !1,
		reason: o
	} : (V1(a), {
		ok: !0,
		note: i
	});
}
function G1(e) {
	V1(P1.list.filter((t) => t.id !== e));
}
function K1(e) {
	e.length && V1(P1.list.filter((t) => !e.some((e) => e.id === t.id && e.text === t.text)));
}
var q1 = (e) => !!e && typeof e == "object";
function J1(e) {
	if (!q1(e)) return !1;
	switch (e.kind) {
		case "conversation": return typeof e.turn == "number" && (e.part === "reply" || e.part === "prompt" || e.part === "tool" && typeof e.tool == "string");
		case "agent": return typeof e.agentId == "string" && typeof e.description == "string";
		case "file": return typeof e.path == "string";
		case "diff": return typeof e.path == "string" && typeof e.scope == "string" && (e.lines === void 0 || Array.isArray(e.lines) && e.lines.length === 2);
		default: return !1;
	}
}
var Y1 = (e) => q1(e) && typeof e.id == "string" && typeof e.quote == "string" && typeof e.text == "string" && typeof e.at == "number" && J1(e.place);
function X1(e) {
	if (L1 === e) return;
	L1 = e;
	let t;
	try {
		t = JSON.parse(N1.storage()?.getItem(z1()) ?? "[]");
	} catch {
		t = [];
	}
	F1("list", Array.isArray(t) ? t.filter(Y1).slice(0, 50) : []);
}
function Z1() {
	L1 = void 0, F1("list", []);
}
// src/web/conversation/draft.ts
var [Q1, $1] = C(""), [e0, t0] = C(!1), [n0, r0] = C(!1), [i0, a0] = C(null), [o0, s0] = C(null), [c0, l0] = C(!1), [u0, d0] = C([]), f0 = (e) => {
	d0((t) => t.filter((t) => t.id !== e));
}, p0, m0, h0 = 0, g0 = "", _0 = null, v0, y0 = (e) => {
	v0 = e;
}, b0 = () => v0, x0 = (e) => {
	$1(e), v0?.setAll(e);
}, S0 = (e, t = {}) => m0.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), C0 = () => !D0() && !!p0?.state.prompt?.reachable, w0 = () => !!p0?.state.prompt?.ops.steer, T0;
function E0(e, t) {
	p0 = e, m0 = t, T0?.(), T0 = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && W_() ? n.length : 0;
		A(() => {
			d0((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !Q1().trim() && (x0(e.text), r0(!1)), n.length && !r && g1(n);
		});
	}), e.onDraft((e) => {
		O0(!1), i0() || _0 !== null || (e0() ? e.rev <= h0 || (e.text === Q1() ? (h0 = e.rev, g0 = e.text, r0(!1)) : r0(!0)) : e.rev >= h0 && A(() => {
			h0 = e.rev, g0 = e.text, x0(e.text), r0(!1);
		}));
	});
}
var [D0, O0] = C(!1);
function k0(e) {
	return e === 404 && (O0(!0), !0);
}
async function A0() {
	if (!p0) return;
	let e;
	try {
		e = await S0("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		k0(e.status);
		return;
	}
	let t = await e.json(), n = v0?.settle();
	n && await n, i0() || A(() => {
		Q1() === g0 ? (h0 = t.rev, g0 = t.text, x0(t.text), r0(!1)) : t.text === g0 ? h0 = t.rev : r0(!0);
	});
}
async function j0(e = !1) {
	let t = () => !!p0 && !c0() && (!i0() || e);
	if (!t()) return;
	let n = v0?.settle();
	if (n && (await n, !t())) return;
	let r = e ? i0().mine : Q1();
	if (e || r !== g0 && _0 !== r) {
		_0 = r;
		try {
			let t = await S0("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: r,
					base: e ? i0().rev : h0,
					...e ? { force: !0 } : {}
				})
			}), n = await t.json().catch(() => ({})), i = () => {
				(e || !v0?.owns) && x0(r);
			};
			t.ok ? A(() => {
				h0 = n.rev, g0 = r, i(), a0(null), r0(!1), s0(null);
			}) : t.status === 409 ? A(() => {
				i(), a0({
					mine: r,
					theirs: n.text ?? "",
					rev: n.rev
				}), r0(!1);
			}) : k0(t.status) || s0(`Could not save the draft (${n.message ?? t.status}).`);
		} catch {
			s0("Could not save the draft: the viewer is not reachable.");
		} finally {
			_0 = null;
		}
	}
}
var M0 = () => h0;
function N0(e, t) {
	"error" in e ? e.error === "conflict" && a0({
		mine: t,
		theirs: e.text ?? "",
		rev: e.rev ?? h0
	}) : A(() => {
		h0 = e.rev, g0 = t, a0(null), r0(!1);
	});
}
function P0(e) {
	p0 && !i0() && e !== g0 && S0("draft", {
		method: "POST",
		keepalive: !0,
		body: JSON.stringify({
			text: e,
			base: h0
		})
	}).catch(() => {});
}
var F0 = () => j0(!0);
function I0() {
	let e = i0();
	e && A(() => {
		h0 = e.rev, g0 = e.theirs, x0(e.theirs), a0(null), r0(!1);
	});
}
var L0 = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, R0 = (e) => e.trimStart().startsWith("/");
function z0() {
	return W_() ? K_() ? "Remove or retry the failed attachment to send" : R0(Q1()) ? "Commands can't take attachments" : null : null;
}
var B0 = () => !!Q1().trim() || W_() > 0 || I1().length > 0, V0 = () => I1().length > 0 && R0(Q1()), [H0, U0] = C(null);
async function W0(e) {
	if (!p0 || c0()) return;
	let t = v0?.settle();
	if (t && (await t, !p0 || c0()) || e === "steer" && !w0()) return;
	let n = Q1(), r = W_();
	if (!B0() || z0()) return;
	if (r && G_()) {
		U0(e);
		return;
	}
	U0(null);
	let i = U_(), a = R0(n) ? [] : I1().map((e) => ({ ...e })), o = j1(n, a);
	l0(!0), s0(null);
	try {
		let t = await S0("submit", {
			method: "POST",
			body: JSON.stringify(i.length ? {
				text: o,
				mode: e,
				attachments: i
			} : {
				text: o,
				mode: e
			})
		}), n = await t.json().catch(() => ({}));
		t.ok ? A(() => {
			h0 = n.rev ?? h0, g0 = n.text ?? "", x0(g0), a0(null), r0(!1), i.length && y1(), K1(a);
		}) : n.reason && n.message ? s0(String(n.message)) : s0(`${L0[n.error] ?? `Failed (${t.status})`}${n.message ? `: ${n.message}` : ""}`);
	} catch {
		s0("Could not send: the viewer is not reachable.");
	} finally {
		l0(!1);
	}
}
function G0() {
	v0?.focus();
}
function K0() {
	let e = () => !!v0 && document.activeElement === v0.el, t = () => {
		e() && (document.hidden ? j0() : A0());
	}, n = () => {
		e() && j0();
	}, r = () => {
		e() && A0();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function q0() {
	A(() => {
		$1(""), t0(!1), r0(!1), a0(null), s0(null), l0(!1), O0(!1), d0([]), U0(null);
	}), b1(), Z1(), T0?.(), T0 = void 0, p0 = void 0, m0 = void 0, v0 = void 0, h0 = 0, g0 = "", _0 = null;
}
// src/web/conversation/asks/state.ts
var [J0, Y0] = C(!1), [X0, Z0] = C(null), [Q0, $0] = C(!1), [ev, tv] = C(null), [nv, rv] = C(null), [iv, av] = C(/* @__PURE__ */ new Set()), [ov, sv] = C(), cv, lv = "desktop", uv = /* @__PURE__ */ new Map(), dv = 1500, fv = () => (ov()?.state.asks ?? []).filter((e) => !iv().has(e.id)), pv = () => {
	let e = fv();
	return e.find((e) => e.id === nv()) ?? e[0];
}, mv = () => ({
	i: Math.max(0, fv().findIndex((e) => e.id === pv()?.id)),
	n: fv().length
}), [hv, gv] = C(!1), _v = (e) => e instanceof HTMLElement && (e.isContentEditable || !!e.closest("a,button,summary,input,select,textarea,[role=button],[role=link],[role=checkbox],[role=radio]"));
function vv() {
	fv().length && (tv(null), Y0(!0));
}
function yv(e) {
	return fv().some((t) => t.id === e) ? (rv(e), vv(), !0) : !1;
}
function bv() {
	Y0(!1), Z0(null), tv(null);
}
function xv(e) {
	let t = fv(), n = t[(t.findIndex((e) => e.id === pv()?.id) + e + t.length) % t.length];
	n && (rv(n.id), tv(null));
}
var Sv = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function Cv(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${Sv[e.by]}`;
}
function wv(e, t, n = "desktop") {
	sv(e), lv = n, cv = t, E(() => {
		for (let t of e.state.asks) uv.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = J0() && pv()?.id === e.id ? uv.get(e.id) : void 0;
		uv.delete(e.id), t && e.by !== lv ? (Z0({
			ask: t,
			note: Cv(e)
		}), setTimeout(() => {
			X0()?.ask.id === e.id && (Z0(null), fv().length || Y0(!1));
		}, dv)) : fv().length || Y0(!1);
	});
	return () => {
		r(), sv(void 0), cv = void 0, uv.clear(), Y0(!1), Z0(null), av(/* @__PURE__ */ new Set()), rv(null);
	};
}
var Tv = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function Ev(e, t) {
	if (cv && !Q0()) {
		$0(!0), tv(null);
		try {
			let n = await cv.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: lv
				})
			});
			n.ok ? (av(/* @__PURE__ */ new Set([...iv(), e.id])), fv().length === 0 ? bv() : tv(null)) : tv(Tv[n.status] ?? `Failed (${n.status}).`);
		} catch {
			tv("Could not send: the viewer is not reachable.");
		} finally {
			$0(!1);
		}
	}
}
// src/web/conversation/steps.ts
var Dv = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, Ov = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, kv = 0, Av = null;
function jv() {
	kv++, Av = null;
}
var Mv = (e, t) => [...e.querySelectorAll(Dv[t])], Nv = (e) => !!e && e.dataset.ready === "true";
function Pv(e, t, n) {
	Av = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : ($n(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== kv || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	return setTimeout(a, 120), e;
}
async function Fv(e, t, n, r) {
	let i = ++kv, a = Qi() + 6, o = nr();
	if (!o) return null;
	let s = Math.min(Math.max(1, wn() || 1), o), c = (e) => $i(e)?.getBoundingClientRect().top ?? 1e400;
	for (; s < o && c(s + 1) <= a;) s++;
	for (; s > 1 && c(s) > a;) s--;
	let l = r && (r.nodeType === 1 ? r : r.parentElement)?.closest("section.turn");
	l && (s = Number(l.dataset.n));
	let u = (e) => !!r && !e.contains(r) && !!(r.compareDocumentPosition(e) & (n > 0 ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), d = $i(s);
	if (d && d.dataset.mounted === "true" && !Nv(d) && await Q(() => Nv(d), 3e3, () => i !== kv), i !== kv) return null;
	if (Nv(d)) {
		let e = Mv(d, t), o = r ? n > 0 ? e.find(u) : e.findLast(u) : n > 0 ? e.find((e) => e !== Av && e.getBoundingClientRect().top > a + 2) : e.findLast((e) => e !== Av && e.getBoundingClientRect().top < a - 2);
		if (o) return Pv(o, i, a);
	}
	for (let r = s + n; r >= 1 && r <= o; r += n) {
		let o = Ov(e[r - 1], t);
		if (o === 0) continue;
		Yn(r, { align: "start" });
		let s = await Q(() => {
			let e = $i(r);
			return Nv(e) && Mv(e, t).length >= o ? e : null;
		}, 6e3, () => i !== kv);
		if (i !== kv) return null;
		let c = s ?? $i(r), l = c ? Mv(c, t) : [];
		if (l.length) return Pv(n > 0 ? l[0] : l.at(-1), i, a);
	}
	return null;
}
// src/shared/controls-protocol.ts
var Iv = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], Lv = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], Rv = (e) => Lv.indexOf(e), zv = (e) => e === "bypassPermissions" || e === "auto";
function Bv(e, t, n, r) {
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
	let i = Iv.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(Rv(e), Rv(t));
	return o.every((e) => Rv(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var Vv = {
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
}, Hv = Lv, Uv = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function Wv(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: Uv.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: Uv.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: Uv.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: Uv.planOnly
	};
	let o = Bv(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? Uv.waiting : Uv.busy
	};
}
var Gv = (e) => e == null ? "" : String(e);
function Kv(e) {
	let t = Gv(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var qv = "Model and effort are saved as your default for new sessions, as in the terminal.";
function Jv(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return Uv.busy;
		case "confirm_required": return `${t.target ? Vv[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? Vv[t.target].name : "that mode"}.${t.reported ? ` The mode is ${Vv[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return Uv.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [Yv, Xv] = C(), Zv, Qv = "desktop", [$v, ey] = Xt({}), [ty, ny] = C(null), ry, iy = 8e3;
function ay(e) {
	clearTimeout(ry), ny(e), e && (ry = setTimeout(() => ny(null), iy));
}
var oy = () => ay(null), [sy, cy] = C(!1), [ly, uy] = C(null), [dy, fy] = C(null), py = () => !!ly() || !!dy();
function my(e, t, n) {
	Xv(e), Zv = t, Qv = n;
}
var hy = () => Yv()?.state.controls ?? null, gy = () => {
	let e = hy();
	return e?.available ? e.state : void 0;
}, _y = () => !!gy(), vy = () => !!gy()?.turn || !!Yv()?.state.index?.working, yy = () => !!hy()?.available && vy(), by = 0, xy = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++by).toString(36)}`;
async function Sy(e, t) {
	if (!Zv) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await Zv.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": xy()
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
var Cy = (e) => {
	e && Yv()?.applyControlsState(e);
};
async function wy() {
	if ($v.stop || !yy()) return null;
	A(() => {
		ey("stop", !0), cy(!0);
	});
	let e = await Sy("stop", { from: Qv });
	return A(() => {
		ey("stop", void 0), e.ok ? (ay(null), e.body.result === "idle" && cy(!1)) : (cy(!1), ay({
			key: "stop",
			text: `Could not stop: ${Jv(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function Ty(e, t, n) {
	let r = e.key;
	if ($v[r] !== void 0) return !1;
	t();
	let i = await Sy("controls", {
		...e,
		from: Qv
	});
	return A(() => {
		i.ok ? Cy(i.body.state) : Cy(i.state), ey(r, void 0), i.ok ? ay(null) : ay({
			key: r,
			text: Jv(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function Ey(e, t = !1) {
	let n = gy()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : Ty({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => ey("mode", {
		from: n,
		to: e
	}), e);
}
var Dy = (e) => Ty({
	key: "model",
	value: e
}, () => ey("model", e)), Oy = (e) => Ty({
	key: "effort",
	value: e
}, () => ey("effort", e)), ky = (e) => Ty({
	key: "thinking",
	value: e
}, () => ey("thinking", e));
function Ay(e, t) {
	return !_y() || e === "mode" && gy().mode.switchable === "no" ? !1 : (fy(null), uy({
		kind: e,
		anchor: t
	}), !0);
}
var jy = () => {
	uy(null);
}, My = [], Ny = (e) => {
	My.push(e);
};
function Py() {
	for (let e of My) e();
	A(() => {
		ey(en({})), ay(null), cy(!1), uy(null), fy(null), Xv(void 0);
	}), Zv = void 0, Qv = "desktop";
}
// src/web/conversation/data/agents.ts
var Fy = { state: "unloaded" }, Iy = () => {
	if (typeof document < "u") return {
		hidden: () => document.visibilityState === "hidden",
		listen(e) {
			return document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e);
		}
	};
}, Ly = /* @__PURE__ */ new Set(["running", "waiting"]), Ry = /* @__PURE__ */ new Set([
	"running",
	"waiting",
	"idle"
]), zy = (e) => `a/${encodeURIComponent(e)}`, By = 0, Vy = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++By).toString(36)}`;
function Hy(e, t) {
	let n = t.visibility ?? Iy(), r = t.maxRuns ?? 30, [i, a] = Xt({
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
			i.agents[e.id] || a("order", i.order.length, e.id), a("agents", e.id, en(e));
		});
	}, h = (e) => {
		let t = e.agents ?? [];
		A(() => {
			let n = {};
			for (let e of t) n[e.id] = e;
			a("agents", en(n, { merge: !0 }));
			let r = t.map((e) => e.id);
			(r.length !== i.order.length || r.some((e, t) => i.order[t] !== e)) && a("order", r), i.truncated !== !!e.truncated && a("truncated", !!e.truncated), i.loaded || a("loaded", !0);
		});
	}, g = (e) => {
		let t = i.agents[e.id];
		t && e.rev < t.rev || m(e);
	}, _ = /* @__PURE__ */ new Set(), v = async (e) => {
		try {
			let t = await p(zy(e));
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
		i.index[e]?.state === "data" ? a("index", e, rn((e) => {
			e.state === "data" && (e.stale = !0);
		})) : a("index", e, { state: "loading" });
		try {
			let r = await p(`${zy(e)}${n?.sealed ? `?rev=${n.rev}` : ""}`);
			if (u || S.get(e) !== t) return;
			if (r.status === 404) return void a("index", e, { state: "missing" });
			if (!r.ok) throw Error(String(r.status));
			let o = await r.json();
			if (u || S.get(e) !== t) return;
			a("index", e, en({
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
			i.index[e]?.state === "data" ? a("index", e, rn((e) => {
				e.state === "data" && (e.stale = !1);
			})) : a("index", e, { state: "error" });
		}
	}, T = (e) => e ? `${e.runs}/${e.live?.k ?? ""}/${e.sealed}/${+!!e.statusOnly}` : "", D = /* @__PURE__ */ new Map(), O = (e, t) => `${e}/${t}`, k = [], M = /* @__PURE__ */ new Map(), N = (e) => {
		let t = k.indexOf(e);
		for (t >= 0 && k.splice(t, 1), k.push(e); k.length > r;) {
			let e = k.find((e) => !M.get(e));
			if (!e) break;
			k.splice(k.indexOf(e), 1), a("runs", rn((t) => {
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
	}, ee = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
	async function ne(e, t) {
		if (ee.get(e)) {
			te.set(e, { k: t });
			return;
		}
		ee.set(e, !0);
		let n = O(e, t), r = I(e, t);
		i.runs[n]?.state === "data" ? a("runs", n, rn((e) => {
			e.state === "data" && (e.stale = !0);
		})) : a("runs", n, { state: "loading" });
		try {
			let o = !!r?.sealed, s = await p(`${zy(e)}/r/${t}${o ? `?rev=${r.rev}` : ""}`, o ? void 0 : { cache: "no-store" });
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
				a("runs", n, "value", en(c, {
					key: "id",
					merge: !0
				})), a("runs", n, rn((e) => {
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
			i.runs[n]?.state === "data" ? a("runs", n, rn((e) => {
				e.state === "data" && (e.stale = !1);
			})) : a("runs", n, { state: "error" });
		} finally {
			ee.set(e, !1);
			let t = te.get(e);
			te.delete(e), t && !u && re(e, t.k);
		}
	}
	function re(e, t) {
		let n = O(e, t);
		if (!M.get(n) || !o()) return;
		let r = i.runs[n], a = I(e, t);
		if (!r || r.state === "unloaded") {
			if (!a && i.index[e]?.state !== "data") return;
			ne(e, t);
		} else if (r.state === "data" && a && a.rev > r.rev) {
			if (r.value.sealed) return;
			ne(e, t);
		} else if (r.state === "data" && a?.sealed && !r.value.sealed) return void ne(e, t);
	}
	let L = 0, [ie, ae] = C(0), oe = {
		state: i,
		on: () => t.index()?.agents !== void 0,
		running() {
			if (i.loaded) {
				let e = 0;
				for (let t of i.order) Ly.has(i.agents[t]?.status ?? "") && e++;
				return e;
			}
			return t.index()?.agents?.running ?? 0;
		},
		total: () => i.loaded ? i.order.length : t.index()?.agents?.total ?? 0,
		summary(e) {
			let t = i.agents[e];
			return !t && !_.has(e) && oe.on() && (_.add(e), queueMicrotask(() => {
				i.agents[e] || v(e);
			})), t;
		},
		ensureList: b,
		useAgent(e, t = () => !0) {
			return E(() => {
				let n = e(), r = i.agents[n], a = T(r);
				if (!t() || !o()) return;
				ie(), i.index[n]?.state;
				let s = j(() => i.index[n]);
				r?.statusOnly || s?.state === "loading" || s?.state === "data" && s.stale || (!s || s.state === "unloaded" || s.state === "data" && D.get(n) !== a && a ? (D.set(n, a), w(n)) : D.has(n) || D.set(n, a));
			}), () => i.index[e()] ?? Fy;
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
				ie();
				let s = i.agents[r];
				s?.live?.rev, s?.live?.k, F(r, a)?.rev, F(r, a)?.sealed, i.runs[O(r, a)]?.state, j(() => re(r, a));
			}), () => i.runs[O(e(), t())] ?? Fy;
		},
		retryAgent(e) {
			D.delete(e), w(e);
		},
		retryRun(e, t) {
			a("runs", O(e, t), Fy);
		},
		async stop(t, n = Vy(), r) {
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
			L++, ae(L);
		},
		close() {
			u = !0, d?.();
		}
	};
	return oe;
}
// src/web/conversation/agents/reveal.ts
var Uy = 1200, Wy = 0, Gy;
function Ky(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i = e[t]; i && !r.has(i.id); i = i.parent ? e[i.parent] : void 0) r.add(i.id), n.unshift(i);
	return n;
}
var qy = (e) => Z().querySelector(`#content [data-agent-call="${CSS.escape(e)}"]`);
function Jy(e) {
	if (fo(e), clearTimeout(Gy), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
		let e = () => {
			fo(null), removeEventListener("keydown", e), removeEventListener("pointerdown", e);
		};
		addEventListener("keydown", e, { once: !0 }), addEventListener("pointerdown", e, { once: !0 });
	} else Gy = setTimeout(() => fo(null), Uy);
}
async function Yy(e, t) {
	let n = Qi() + 6;
	for (let r = 0; r < 6 && t === Wy && e.isConnected; r++) {
		let r = e.getBoundingClientRect().top - n;
		if (Math.abs(r) < 2) {
			if (await ta(e, () => t !== Wy, 3, 600), Math.abs(e.getBoundingClientRect().top - n) < 2) return;
		} else $n(), window.scrollBy({
			top: r,
			behavior: "instant"
		}), await ta(e, () => t !== Wy, 3, 600);
	}
}
async function Xy(e, t) {
	let n = ++Wy, r = Ky(e.agents.state.agents, t), i = r[0];
	if (!i || i.turn === void 0) return !1;
	qa(), lr() && eo(!1);
	let a = lr() ? 0 : 2, o = r.slice(0, Math.min(r.length - 1, a));
	for (let e of o) ba(e.call, !0);
	Yn(i.turn, { align: "start" });
	let s = i.turn, c = await Q(() => $i(s)?.dataset.ready === "true" ? qy(i.call) : null, 6e3, () => n !== Wy);
	if (!c || n !== Wy || (await Yy(c, n), n !== Wy)) return !1;
	let l = i.call, u = c;
	for (let t = 1; t <= Math.min(a, r.length - 1); t++) {
		let i = r[t];
		await Qy(e, r[t - 1].id, i.call, () => n !== Wy);
		let a = await Q(() => qy(i.call), 2e3, () => n !== Wy);
		if (!a) break;
		l = i.call, u = a;
	}
	if (n !== Wy) return !1;
	if (Jy(l), u !== c) {
		let e = u.getBoundingClientRect();
		(e.top < Qi() || e.top > innerHeight * .75) && await Yy(u, n);
	}
	return !0;
}
function Zy(e) {
	return x((t) => ({
		value: e(),
		dispose: t
	}));
}
async function Qy(e, t, n, r) {
	let i = Zy(() => e.agents.useAgent(() => t)), a = await Q(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, r);
	if (i.dispose(), !a || a.runList.length <= 1 || r()) return;
	let o = a.runList.at(-1).n, s = (e) => e.items.some((e) => e.kind === "tools" && e.calls.some((e) => e.id === n));
	for (let n of [...a.runList].reverse()) {
		let i = `${t}/${n.n}`, a = Zy(() => e.agents.useRun(() => t, () => n.n)), c = await Q(() => {
			let t = e.agents.state.runs[i];
			return t?.state === "data" || t?.state === "error" || t?.state === "missing" ? t : null;
		}, 4e3, r);
		if (a.dispose(), r()) return;
		if (c?.state === "data" && s(c.value)) {
			Da(t, n.n, n.n === o) || Oa(t, n.n, !0);
			return;
		}
	}
}
async function $y(e, t) {
	return Si(), await Q(() => !hi(), 2e3) ? Xy(e, t) : !1;
}
async function e2(e, t, n) {
	let r = Wy + 1;
	if (Si(), await Q(() => !hi(), 2e3), !await Xy(e, t)) return;
	let i = e.agents.state.agents[t];
	if (!i || r !== Wy) return;
	let a = qy(i.call);
	a && !a.classList.contains("deep") && !lr() ? ba(i.call, !0) : Wa(t);
	let o = await Q(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, () => r !== Wy);
	if (!o) return;
	for (let e of o.runList) Oa(t, e.n, !0);
	let s = await Q(() => {
		for (let r of o.runList) {
			let i = e.agents.state.runs[`${t}/${r.n}`];
			if (i?.state === "data") {
				for (let e of i.value.items) if (e.kind === "tools" && e.calls.some((e) => e.id === n)) return e.calls[0].id;
			}
		}
		return null;
	}, 4e3, () => r !== Wy);
	if (!s) return;
	fn(`g:${s}`, !0), fn(`c:${n}`, !0);
	let c = await Q(() => Z().querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3, () => r !== Wy);
	c && (await ta(c, () => r !== Wy, 3, 600), c.scrollIntoView({
		block: "center",
		behavior: "instant"
	}), c.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/agents/ActionBar.tsx
var t2 = /*#__PURE__*/ W("<button type=button class=ag-act data-testid=agent-open title=\"Show this agent over the conversation\">"), n2 = /*#__PURE__*/ W("<div class=ag-actions data-testid=agent-actions>"), r2 = /*#__PURE__*/ W("<button type=button class=ag-act data-testid=agent-show-call>Show call"), i2 = /*#__PURE__*/ W("<span class=ag-act-gap>");
function a2(e) {
	return (() => {
		var t = n2();
		return Y(t, z(V, {
			get when() {
				return U(() => !!(e.place === "row" && e.onOpen))() && !e.summary?.statusOnly;
			},
			get children() {
				var t = t2();
				return t.$$click = (t) => e.onOpen(t.currentTarget), Y(t, () => lr() ? "Full screen" : "Open"), t;
			}
		}), null), Y(t, z(V, {
			get when() {
				return U(() => e.place !== "row")() && e.summary;
			},
			children: (t) => (() => {
				var n = r2();
				return n.$$click = () => void Xy(e.session, t().id), T((e) => {
					var r = t().turn === void 0, i = t().turn === void 0 ? "Not placed yet: the call that started it is not known" : `Show the call that started it, in turn ${t().turn}`;
					return r !== e.e && (n.disabled = e.e = r), i !== e.t && K(n, "title", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), n;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return e.summary;
			},
			children: (t) => [z(V, {
				get when() {
					return Sf();
				},
				get children() {
					return z(xt, {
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
					});
				}
			}), z(V, {
				get when() {
					return wf();
				},
				get children() {
					return [i2(), z(xt, {
						get component() {
							return wf();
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
G(["click"]);
// src/web/conversation/agents/ctx.ts
var o2 = re(), s2 = () => L(o2);
// src/web/conversation/agents/keep.ts
function c2(e, t, n, r = 1500) {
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
var l2 = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), u2 = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-retry-line>Could not load these steps. <button type=button class=ag-link data-testid=agent-retry>Try again"), d2 = /*#__PURE__*/ W("<div class=call-loading data-testid=agent-loading>Loading…"), f2 = /*#__PURE__*/ W("<div class=ag-run-body data-testid=agent-run>"), p2 = /*#__PURE__*/ W("<button type=button class=ag-earlier data-testid=agent-earlier>Show <!> earlier step"), m2 = /*#__PURE__*/ W("<div class=ag-steps>");
function h2(e) {
	let t = s2(), n = e.session.agents.useRun(() => e.agent, () => e.k, e.active), r = () => {
		let e = n();
		return e.state === "data" ? e.value : void 0;
	}, i = () => r()?.items.length ?? 0;
	E(() => {
		r() && Ma(e.agent, e.k, i());
	});
	let a = () => ja(e.agent, e.k, i()), o = () => {
		let t = e.session.agents.state.agents[e.agent];
		if (yi(e.session.state) && t?.turn !== void 0) return {
			n: t.turn,
			workspace: e.session.state.index?.meta?.workspace,
			agent: e.agent,
			...t.sealed ? { agentRev: t.rev } : {}
		};
	}, s, c = () => {
		let n = s.querySelector(":scope > .ag-steps > :not(.ag-earlier)"), r = n && (t || !Sn()) ? c2(n, t?.scroller() ?? window, s) : void 0;
		Na(e.agent, e.k, i()), r?.();
	};
	return (() => {
		var t = f2(), i = s;
		return typeof i == "function" ? J(i, t) : s = t, Y(t, z(Be, { get children() {
			return [
				z(H, {
					get when() {
						return r();
					},
					children: (t) => [z(V, {
						get when() {
							return t().prompt;
						},
						get children() {
							return z(rg, {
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
						var n = m2();
						return Y(n, z(V, {
							get when() {
								return a() > 0;
							},
							get children() {
								var e = p2(), t = e.firstChild.nextSibling;
								return t.nextSibling, e.$$click = c, Y(e, () => Math.min(40, a()), t), Y(e, () => Math.min(40, a()) === 1 ? "" : "s", null), e;
							}
						}), null), Y(n, z(og, {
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
				z(H, {
					get when() {
						return n().state === "missing";
					},
					get children() {
						return l2();
					}
				}),
				z(H, {
					get when() {
						return n().state === "error";
					},
					get children() {
						var t = u2(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryRun(e.agent, e.k), t;
					}
				}),
				z(H, {
					when: !0,
					get children() {
						return d2();
					}
				})
			];
		} })), T(() => K(t, "data-k", e.k)), t;
	})();
}
G(["click"]);
// src/web/conversation/agents/AgentRuns.tsx
var g2 = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), _2 = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-retry-line>Could not load this agent. <button type=button class=ag-link data-testid=agent-retry>Try again"), v2 = /*#__PURE__*/ W("<div class=call-loading data-testid=agent-loading>Loading…"), y2 = /*#__PURE__*/ W("<div class=ag-runs data-testid=agent-runs>"), b2 = /*#__PURE__*/ W("<div class=ag-runblock data-testid=agent-run-block><button type=button class=ag-run-head data-testid=agent-run-head><span class=ag-caret aria-hidden=true></span>Run <span class=ag-run-n> · <!> step"), x2 = /*#__PURE__*/ W("<span class=ag-run-line> · ");
function S2(e) {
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
		var n = y2(), o = r;
		return typeof o == "function" ? J(o, n) : r = n, Y(n, z(Be, { get children() {
			return [
				z(H, {
					get when() {
						return a();
					},
					children: (n) => z(V, {
						get when() {
							return n().runList.length > 1;
						},
						get fallback() {
							return z(V, {
								get when() {
									return n().runList[0];
								},
								children: (n) => z(h2, {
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
							return z(B, {
								get each() {
									return n().runList;
								},
								children: (r) => {
									let i = () => r.n === n().runList.at(-1)?.n, a = () => Da(e.agent, r.n, i());
									return (() => {
										var n = b2(), i = n.firstChild, o = i.firstChild, s = o.nextSibling.nextSibling, c = s.firstChild.nextSibling;
										return c.nextSibling, i.$$click = () => Oa(e.agent, r.n, !a()), Y(o, () => a() ? "▾" : "▸"), Y(i, () => r.n, s), Y(i, z(V, {
											get when() {
												return Ih(r.prompt);
											},
											children: (e) => (() => {
												var t = x2();
												return t.firstChild, Y(t, e, null), t;
											})()
										}), s), Y(s, () => r.items, c), Y(s, () => r.items === 1 ? "" : "s", null), Y(n, z(V, {
											get when() {
												return a();
											},
											get children() {
												return z(h2, {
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
											return t !== e.e && n.classList.toggle("open", e.e = t), r !== e.t && K(i, "aria-expanded", e.t = r), e;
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
				z(H, {
					get when() {
						return i().state === "missing";
					},
					get children() {
						return g2();
					}
				}),
				z(H, {
					get when() {
						return i().state === "error";
					},
					get children() {
						var t = _2(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryAgent(e.agent), t;
					}
				}),
				z(H, {
					when: !0,
					get children() {
						return v2();
					}
				})
			];
		} })), n;
	})();
}
G(["click"]);
// src/web/conversation/agents/clock.ts
var [C2, w2] = C(Date.now()), [T2, E2] = C(0), D2 = 0, O2, k2 = typeof document < "u" && document.visibilityState === "hidden", A2 = () => {
	let e = D2 > 0 && !k2;
	e && !O2 ? (w2(Date.now()), O2 = setInterval(() => w2(Date.now()), 1e3)) : !e && O2 && (clearInterval(O2), O2 = void 0);
};
typeof document < "u" && document.addEventListener("visibilitychange", () => {
	k2 = document.visibilityState === "hidden", A2();
});
var j2 = (e) => {
	E2(e);
}, M2 = () => C2() + T2();
function N2(e) {
	return E(() => {
		e() && (D2++, A2(), P(() => {
			D2--, A2();
		}));
	}), M2;
}
// src/web/conversation/agents/AgentCall.tsx
var P2 = /*#__PURE__*/ W("<span class=ag-spin aria-hidden=true>"), F2 = /*#__PURE__*/ W("<span class=ag-time data-testid=agent-time>"), I2 = /*#__PURE__*/ W("<span data-testid=agent-status><span class=ag-word>"), L2 = /*#__PURE__*/ W("<span class=ag-glyph aria-hidden=true>"), R2 = /*#__PURE__*/ W("<span class=ag-type data-testid=agent-type>"), z2 = /*#__PURE__*/ W("<div class=ag-body role=group data-testid=agent-body><details class=\"call-raw ag-raw\"data-testid=agent-raw><summary>Task and report (raw)"), B2 = /*#__PURE__*/ W("<div role=group class=agent-call data-testid=agent-call><button type=button class=ag-row data-testid=agent-row><span class=ag-caret aria-hidden=true></span><span class=ag-kind></span><span class=ag-desc data-testid=agent-desc></span><span class=ag-right>"), V2 = /*#__PURE__*/ W("<span class=ag-mark data-testid=agent-mark>"), H2 = /*#__PURE__*/ W("<span class=ag-model>"), U2 = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), W2 = /*#__PURE__*/ W("<div class=call-loading>"), G2 = () => lr() ? 1 : 2;
function K2(e) {
	let t = N2(() => e.st.ticking), n = () => zh(e.st, t());
	return (() => {
		var t = I2(), r = t.firstChild;
		return Y(t, z(V, {
			get when() {
				return e.st.tone === "run";
			},
			get fallback() {
				return (() => {
					var t = L2();
					return Y(t, () => e.st.glyph), t;
				})();
			},
			get children() {
				return P2();
			}
		}), r), Y(r, () => e.st.word), Y(t, z(V, {
			get when() {
				return n();
			},
			get children() {
				var e = F2();
				return Y(e, n), e;
			}
		}), null), T((n) => {
			var r = `ag-status ag-${e.st.tone}`, i = e.st.word;
			return r !== n.e && et(t, n.e = r), i !== n.t && K(t, "data-status", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function q2(e) {
	let t = s2(), n = () => e.call.agent, r = () => e.session.agents.summary(n()), i = D(() => Lh(r(), e.call)), a = () => e.depth >= G2() || !!t && lr(), o = () => !a() && ya(e.call.id), s = () => r()?.type ?? "", c = () => r()?.description ?? e.call.label, l = () => Nh(e.call.name), u = () => Ph({
		word: l(),
		type: s(),
		description: c(),
		status: i().status,
		durationMs: i().durationMs
	}), d = Le(), f = (e) => {
		t ? t.push(n()) : Wa(n(), e);
	}, p = (t) => {
		if (a()) return f(t.currentTarget);
		ba(e.call.id, !o());
	};
	return (() => {
		var t = B2(), m = t.firstChild, h = m.firstChild, g = h.nextSibling, _ = g.nextSibling, v = _.nextSibling;
		return K(t, "aria-labelledby", `agb-${d}`), m.$$click = p, K(m, "id", `agb-${d}`), Y(h, (() => {
			var e = U(() => !!a());
			return () => e() ? "›" : o() ? "▾" : "▸";
		})()), Y(g, l), Y(m, z(V, {
			get when() {
				return s();
			},
			get children() {
				var e = R2();
				return Y(e, s), e;
			}
		}), _), Y(_, c), Y(v, () => Fh(r()).map((e) => (() => {
			var t = V2();
			return Y(t, e), t;
		})()), null), Y(v, z(V, {
			get when() {
				return jh(r()?.model);
			},
			children: (e) => (() => {
				var t = H2();
				return Y(t, e), T(() => K(t, "title", r()?.model)), t;
			})()
		}), null), Y(v, z(K2, { get st() {
			return i();
		} }), null), Y(t, z(V, {
			get when() {
				return o();
			},
			get children() {
				var t = z2(), i = t.firstChild;
				return i.firstChild, K(t, "id", `agp-${d}`), K(t, "aria-labelledby", `agb-${d}`), Y(t, z(a2, {
					get session() {
						return e.session;
					},
					get summary() {
						return r();
					},
					place: "row",
					onOpen: (e) => f(e)
				}), i), Y(t, z(V, {
					get when() {
						return !r()?.statusOnly;
					},
					get fallback() {
						return U2();
					},
					get children() {
						return z(S2, {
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
				}), i), i.addEventListener("toggle", (t) => wa(e.call.id, t.currentTarget.open)), Y(i, z(V, {
					get when() {
						return Ca(e.call.id) || !!r()?.statusOnly;
					},
					get children() {
						return [z(Jf, {
							get session() {
								return e.session.id;
							},
							title: "Input",
							get hash() {
								return e.call.inRef;
							},
							lang: "json"
						}), z(V, {
							get when() {
								return e.call.outRef;
							},
							get fallback() {
								return (() => {
									var t = W2();
									return Y(t, () => e.call.status === "running" ? "Running…" : "(no output)"), t;
								})();
							},
							children: (t) => z(Jf, {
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
				}), null), T(() => i.open = Ca(e.call.id) || !!r()?.statusOnly), t;
			}
		}), null), T((r) => {
			var i = !!o(), s = !!a(), c = uo() === e.call.id, l = e.call.id, f = n(), p = e.depth, h = a() ? void 0 : o(), g = a() ? void 0 : `agp-${d}`, _ = u(), v = a() ? "Open this agent" : void 0;
			return i !== r.e && t.classList.toggle("open", r.e = i), s !== r.t && t.classList.toggle("deep", r.t = s), c !== r.a && t.classList.toggle("ag-jumped", r.a = c), l !== r.o && K(t, "data-agent-call", r.o = l), f !== r.i && K(t, "data-agent", r.i = f), p !== r.n && K(t, "data-depth", r.n = p), h !== r.s && K(m, "aria-expanded", r.s = h), g !== r.h && K(m, "aria-controls", r.h = g), _ !== r.r && K(m, "aria-label", r.r = _), v !== r.d && K(m, "title", r.d = v), r;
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
xf(q2), G(["click"]);
// src/web/conversation/agents/AgentsPanel.tsx
var J2 = /*#__PURE__*/ W("<span>@"), Y2 = /*#__PURE__*/ W("<span>turn "), X2 = /*#__PURE__*/ W("<span class=ag-e2>"), Z2 = /*#__PURE__*/ W("<span class=ag-mark>"), Q2 = /*#__PURE__*/ W("<span>"), $2 = /*#__PURE__*/ W("<span> edit"), e4 = /*#__PURE__*/ W("<span class=ag-in>in "), t4 = /*#__PURE__*/ W("<span class=ag-e1><span class=ag-type></span><span class=ag-desc>"), n4 = /*#__PURE__*/ W("<button type=button class=\"ag-entry-body ag-entry-open\"data-testid=agent-entry-open>"), r4 = /*#__PURE__*/ W("<div class=ag-entry data-testid=agent-entry>"), i4 = /*#__PURE__*/ W("<div class=ag-entry-body><span class=\"ag-e2 ag-note-line\"data-testid=agent-entry-note>Steps are not recorded for this agent."), a4 = /*#__PURE__*/ W("<section class=ag-group><h3 class=ag-group-title> <span class=ag-count></span></h3><ul class=ag-list>"), o4 = /*#__PURE__*/ W("<ul class=\"ag-list ag-nested\">"), s4 = /*#__PURE__*/ W("<li>"), c4 = /*#__PURE__*/ W("<span class=ag-running-n data-testid=agents-running> running"), l4 = /*#__PURE__*/ W("<div class=fp-empty>Only the newest 1,000 agents are listed."), u4 = /*#__PURE__*/ W("<aside class=agents-panel data-testid=agents-panel aria-label=Agents><div class=ag-head><span class=ag-title>Agents</span><button type=button class=fp-btn data-testid=agents-close title=\"Close (A)\">Close"), d4 = /*#__PURE__*/ W("<div class=fp-empty>"), f4 = (e) => e.status === "running" || e.status === "waiting" ? 0 : 1;
function p4(e) {
	let t = new Set(e.map((e) => e.id)), n = new Map(e.map((e) => [e.id, {
		a: e,
		kids: []
	}])), r = [], i = (e, t) => t.a.startedAt - e.a.startedAt;
	for (let e of n.values()) {
		let i = e.a.parent && t.has(e.a.parent) ? n.get(e.a.parent) : void 0;
		i && i !== e ? i.kids.push(e) : r.push(e);
	}
	for (let e of n.values()) e.kids.sort(i);
	return r.sort((e, t) => f4(e.a) - f4(t.a) || i(e, t));
}
var m4 = (e, t = 1, n = []) => {
	for (let r of e.kids) n.push({
		a: r.a,
		depth: t
	}), m4(r, t + 1, n);
	return n;
};
function h4(e) {
	let t = () => Lh(e.a), n = () => e.depth > 1 && e.a.parent ? e.session.agents.state.agents[e.a.parent]?.description : void 0, r = () => (() => {
		var t = X2();
		return Y(t, z(V, {
			get when() {
				return e.a.name;
			},
			get children() {
				var t = J2();
				return t.firstChild, Y(t, () => e.a.name, null), t;
			}
		}), null), Y(t, () => Fh(e.a).map((e) => (() => {
			var t = Z2();
			return Y(t, e), t;
		})()), null), Y(t, z(V, {
			get when() {
				return jh(e.a.model);
			},
			children: (e) => (() => {
				var t = Q2();
				return Y(t, e), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return e.a.turn !== void 0;
			},
			get children() {
				var t = Y2();
				return t.firstChild, Y(t, () => e.a.turn, null), t;
			}
		}), null), Y(t, z(V, {
			get when() {
				return e.a.edits;
			},
			children: (e) => (() => {
				var t = $2();
				return Y(t, e, t.firstChild), Y(t, () => e() === 1 ? "" : "s", null), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return n();
			},
			children: (e) => (() => {
				var t = e4();
				return t.firstChild, Y(t, e, null), t;
			})()
		}), null), t;
	})(), i = () => (() => {
		var n = t4(), r = n.firstChild, i = r.nextSibling;
		return Y(n, z(K2, { get st() {
			return t();
		} }), r), Y(r, () => e.a.type), Y(i, () => e.a.description), n;
	})();
	return (() => {
		var n = r4();
		return Y(n, z(V, {
			get when() {
				return !e.a.statusOnly;
			},
			get fallback() {
				return (() => {
					var e = i4(), t = e.firstChild;
					return Y(e, i, t), Y(e, r, t), e;
				})();
			},
			get children() {
				return [(() => {
					var n = n4();
					return n.$$click = (t) => {
						lr() && eo(!1), Wa(e.a.id, t.currentTarget);
					}, Y(n, i, null), Y(n, r, null), T(() => K(n, "aria-label", `${e.a.type}, ${e.a.description}, ${t().status}`)), n;
				})(), z(a2, {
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
			return r !== t.e && n.classList.toggle("status-only", t.e = r), i !== t.t && K(n, "data-agent", t.t = i), a !== t.a && K(n, "data-status", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function g4(e) {
	let t = D(() => p4(e.list));
	return z(V, {
		get when() {
			return e.list.length;
		},
		get children() {
			var n = a4(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = r.nextSibling;
			return Y(r, () => e.title, i), Y(a, () => e.list.length), Y(o, z(B, {
				get each() {
					return t();
				},
				children: (t) => (() => {
					var n = s4();
					return Y(n, z(h4, {
						get session() {
							return e.session;
						},
						get a() {
							return t.a;
						},
						depth: 0
					}), null), Y(n, z(V, {
						get when() {
							return t.kids.length;
						},
						get children() {
							var n = o4();
							return Y(n, z(B, {
								get each() {
									return m4(t);
								},
								children: (t) => (() => {
									var n = s4();
									return Y(n, z(h4, {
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
			})), T(() => K(n, "data-testid", e.testid)), n;
		}
	});
}
function _4(e) {
	let t = e.session.agents, n, r = () => t.state.order.map((e) => t.state.agents[e]).filter((e) => !!e), i = () => r().filter((e) => Ry.has(e.status)), a = () => r().filter((e) => !Ry.has(e.status));
	E(M(Qa, (e) => {
		e && t.ensureList();
	}));
	let o = () => [...n.querySelectorAll(".ag-entry-open")], s = (e) => {
		if (e.key === "Escape") {
			e.preventDefault(), e.stopPropagation(), no();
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
	return z(V, {
		get when() {
			return t.on();
		},
		get children() {
			var o = u4(), c = o.firstChild, l = c.firstChild.nextSibling;
			o.$$keydown = s;
			var u = n;
			return typeof u == "function" ? J(u, o) : n = o, Y(c, z(V, {
				get when() {
					return t.running();
				},
				get children() {
					var e = c4();
					return Y(e, () => t.running(), e.firstChild), e;
				}
			}), l), l.$$click = () => eo(!1), Y(o, z(V, {
				get when() {
					return r().length;
				},
				get fallback() {
					return (() => {
						var e = d4();
						return Y(e, () => t.total() ? "Loading…" : "No agents in this session."), e;
					})();
				},
				get children() {
					return [
						z(g4, {
							get session() {
								return e.session;
							},
							title: "Running",
							testid: "agents-running-group",
							get list() {
								return i();
							}
						}),
						z(g4, {
							get session() {
								return e.session;
							},
							title: "Finished",
							testid: "agents-finished-group",
							get list() {
								return a();
							}
						}),
						z(V, {
							get when() {
								return t.state.truncated;
							},
							get children() {
								return l4();
							}
						})
					];
				}
			}), null), T((e) => {
				var t = !!Qa(), n = !Qa(), r = !Qa();
				return t !== e.e && o.classList.toggle("open", e.e = t), n !== e.t && K(o, "aria-hidden", e.t = n), r !== e.a && (o.inert = e.a = r), e;
			}, {
				e: void 0,
				t: void 0,
				a: void 0
			}), o;
		}
	});
}
function v4() {
	queueMicrotask(() => requestAnimationFrame(() => document.querySelector(".agents-panel .ag-entry-open")?.focus()));
}
G(["click", "keydown"]);
// src/web/conversation/keys.ts
var y4 = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, b4 = 1700, x4 = 2400, S4 = 84, C4 = 0, w4 = !1, T4 = 0, E4 = 0, D4 = null, O4 = 0, k4 = 0, A4 = 0, j4 = [], M4 = () => document.documentElement.scrollHeight - window.innerHeight;
function N4(e) {
	let t = e + O4, n = Math.round(t);
	O4 = t - n, n !== 0 && ($n(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function P4(e) {
	k4 = 0;
	let t = Math.min(.05, Math.max(.001, (e - A4) / 1e3));
	if (A4 = e, C4) {
		T4 = Math.min(b4, T4 + x4 * t);
		let e = T4 * t;
		w4 || (e = Math.min(e, E4)), E4 = Math.max(0, E4 - e), N4(C4 * e), !w4 && E4 <= 0 && (C4 = 0, T4 = 0);
	}
	if (D4 !== null) {
		let e = D4 - window.scrollY;
		N4(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(D4 - window.scrollY) < 1 && (D4 = null);
	}
	(C4 || D4 !== null) && (k4 = requestAnimationFrame(P4));
}
function F4() {
	k4 ||= (A4 = performance.now(), requestAnimationFrame(P4));
}
function I4() {
	C4 = 0, w4 = !1, T4 = 0, E4 = 0, D4 = null, O4 = 0, j4.length = 0, cancelAnimationFrame(k4), k4 = 0;
}
function L4(e, t) {
	j4.includes(e) || j4.push(e), C4 === t && w4 || (T4 = 0, O4 = 0), C4 = t, w4 = !0, E4 = S4, D4 = null, F4();
}
function R4(e) {
	let t = j4.indexOf(e);
	if (t < 0) return;
	j4.splice(t, 1);
	let n = j4.at(-1);
	n ? C4 = n === "j" ? 1 : -1 : w4 = !1;
}
function z4(e) {
	C4 = 0, w4 = !1, D4 = Math.min(Math.max(0, (D4 ?? window.scrollY) + e), Math.max(0, M4())), F4();
}
function B4() {
	let e = wn();
	e && (($i(e)?.getBoundingClientRect().top ?? 0) < Xi() + 6 - 4 ? Yn(e, { align: "start" }) : e > 1 && Yn(e - 1, { align: "start" }));
}
function V4() {
	let e = wn();
	e && (e >= nr() ? Xn() : Yn(e + 1, { align: "start" }));
}
var H4 = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, U4 = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function W4() {
	if (Qa()) return no();
	eo(!0), v4();
}
function G4(e) {
	let t = (t) => {
		if (t.isComposing || hn() || J0() || py() || ao()) return;
		if (y4(t)) {
			t.preventDefault(), yy() && wy();
			return;
		}
		if (hi()) {
			if (t.ctrlKey || t.metaKey || t.altKey || H4(t.target)) return;
			t.key === "w" && !t.repeat && (t.preventDefault(), Xr());
			return;
		}
		if (Ra()) {
			if (t.ctrlKey || t.metaKey || t.altKey || H4(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Xr()) : t.key === "A" && !t.repeat && e.agents.on() && (t.preventDefault(), W4());
			return;
		}
		if (X()) {
			if (t.ctrlKey || t.metaKey || t.altKey || H4(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Xr()) : t.key === "F" && !t.repeat && (t.preventDefault(), yn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), ko();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || H4(t.target) || t.key === " " && U4(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || jv(), i) {
			case "h":
			case "ArrowLeft":
				r(), I4(), B4();
				break;
			case "l":
			case "ArrowRight":
				r(), I4(), V4();
				break;
			case "j":
				r(), L4("j", 1);
				break;
			case "k":
				r(), L4("k", -1);
				break;
			case "d":
				r(), z4(window.innerHeight / 2);
				break;
			case "u":
				r(), z4(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - Qi() - 24);
				z4(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), I4(), Yn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), I4(), Xn());
				break;
			case "t":
				n && (r(), on(!an()));
				break;
			case "f":
				n && (r(), I4(), Qn());
				break;
			case "e":
				n && (r(), mn());
				break;
			case "w":
				n && (r(), Xr());
				break;
			case "F":
				n && (r(), yn());
				break;
			case "H":
				n && (r(), ei());
				break;
			case "Enter":
				n && !t.shiftKey && !t.defaultPrevented && fv().length && !hv() && !_v(t.target) && (r(), vv());
				break;
			case "i":
				n && (r(), G0());
				break;
			case "c":
				n && yi(e.state) && (r(), I4(), bi());
				break;
			case "m":
				n && _y() && (r(), Ay("mode", Z().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && _y() && (r(), Ay("model", Z().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), ko());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && Fv(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && Fv(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && Fv(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && Fv(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "A":
				n && e.agents.on() && (r(), W4());
				break;
			case "s":
				n && e.state.sessionStatus && (r(), Mn(!jn()));
				break;
			case "Escape": jn() ? (r(), Mn(!1)) : bn() ? (r(), Ao()) : Qa() && (r(), no());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && R4(e.key);
	}, r = () => {
		D4 = null, jv();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", I4), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", I4), () => {
		I4(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", I4), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", I4);
	};
}
// src/web/conversation/field.ts
function K4(e, t) {
	return {
		el: e,
		text: () => e.value,
		caret: () => document.activeElement === e && e.selectionStart === e.selectionEnd ? e.selectionStart : null,
		edit({ text: n, caret: r }) {
			$1(n), e.value !== n && (e.value = n), e.setSelectionRange(r, r), t();
		},
		setAll: () => {},
		key: () => !1,
		input() {
			$1(e.value), t();
		},
		grow(t) {
			e.style.height = "auto", e.style.maxHeight = `${t}px`, e.style.height = `${Math.min(e.scrollHeight, t)}px`;
		},
		settle: () => {},
		focus: () => e.focus()
	};
}
// src/web/conversation/nvim/ModeRow.tsx
var q4 = /*#__PURE__*/ W("<span class=nv-cmd data-testid=nvim-cmdline><span class=nv-cmd-first></span><span class=nv-cmd-cursor data-testid=nvim-cmd-cursor>"), J4 = /*#__PURE__*/ W("<span class=nv-menu data-testid=nvim-wildmenu>"), Y4 = /*#__PURE__*/ W("<span class=nv-menu-item>"), X4 = /*#__PURE__*/ W("<div class=nv-line>"), Z4 = /*#__PURE__*/ W("<div class=nv-panel data-testid=nvim-panel><div class=nv-panel-body tabindex=-1></div><button type=button class=queue-x aria-label=Close title=Close data-testid=nvim-panel-close>×"), Q4 = /*#__PURE__*/ W("<div class=nv-modes data-testid=nvim-moderow>"), $4 = /*#__PURE__*/ W("<span class=nv-mode data-testid=nvim-mode>"), e3 = /*#__PURE__*/ W("<span class=nv-rec data-testid=nvim-recording>recording @"), t3 = /*#__PURE__*/ W("<span class=nv-pending data-testid=nvim-pending>"), n3 = /*#__PURE__*/ W("<span class=nv-hint data-testid=nvim-hint>"), r3 = /*#__PURE__*/ W("<span data-testid=nvim-message>"), i3 = /*#__PURE__*/ W("<div>"), a3 = {
	normal: "Normal",
	insert: "Insert",
	replace: "Replace",
	visual: "Visual",
	"visual-line": "V-Line",
	"visual-block": "V-Block",
	select: "Select",
	operator: "Pending",
	cmdline: "Command",
	prompt: "Prompt"
}, o3 = (e) => a3[e];
function s3(e) {
	let t, n = D(() => {
		let { text: t, cursor: n, first: r, prompt: i } = e.line, a = t.lastIndexOf("\n", n - 1) + 1, o = String.fromCodePoint(t.codePointAt(n) ?? 32);
		return {
			head: i || r,
			before: t.slice(a, n),
			at: o,
			after: t.slice(n + o.length)
		};
	});
	return E(() => {
		n(), queueMicrotask(() => t.scrollIntoView({
			block: "nearest",
			inline: "nearest"
		}));
	}), (() => {
		var e = q4(), r = e.firstChild, i = r.nextSibling;
		Y(r, () => n().head), Y(e, () => n().before, i);
		var a = t;
		return typeof a == "function" ? J(a, i) : t = i, Y(i, () => n().at), Y(e, () => n().after, null), e;
	})();
}
function c3(e) {
	let t;
	return E(() => {
		let n = e.menu.selected;
		queueMicrotask(() => {
			let e = t?.children[Math.max(0, n)];
			if (!e) return;
			let r = e.offsetLeft, i = r + e.offsetWidth;
			if (r - 24 < t.scrollLeft) t.scrollLeft = r - 24;
			else if (i + 24 > t.scrollLeft + t.clientWidth) {
				let e = i + 24 - t.clientWidth;
				t.scrollLeft = [...t.children].find((t) => t.offsetLeft >= e)?.offsetLeft ?? e;
			}
		});
	}), (() => {
		var n = J4(), r = t;
		return typeof r == "function" ? J(r, n) : t = n, Y(n, z(B, {
			get each() {
				return e.menu.items;
			},
			children: (t, n) => (() => {
				var r = Y4();
				return Y(r, t), T(() => r.classList.toggle("on", n() === e.menu.selected)), r;
			})()
		})), n;
	})();
}
function l3(e) {
	let t = () => e.state(), n = () => t()?.messages.at(-1), r = () => t()?.cmdline, i, [a, o] = C(!1), [s, c] = C(0), [l, u] = C(""), d = D(() => (t()?.messages ?? []).map((e) => `${e.id}:${e.text.length}`).join()), f = "", p;
	E(() => {
		let e = d(), n = t()?.text;
		e === f ? e && n !== p && u(e) : (f = e, p = n);
	}), E(() => {
		n(), s(), r(), queueMicrotask(() => o(!!i && i.scrollWidth > i.clientWidth));
	});
	let m = () => {
		let e = r(), t = e ? e.text.lastIndexOf("\n") : -1;
		return t < 0 ? "" : e.text.slice(0, t);
	}, h = () => {
		let e = t()?.messages ?? [];
		return e.length > 1 || !!e[0]?.text.includes("\n") || !r() && a();
	}, g = () => h() && l() !== d() || !!m(), _;
	N(() => {
		let e = new ResizeObserver(() => c(_.clientWidth));
		e.observe(_), P(() => e.disconnect());
	});
	let v;
	return E(() => {
		d(), g() && queueMicrotask(() => {
			v && (v.scrollTop = (t()?.messages.length ?? 0) > 1 ? v.scrollHeight : 0);
		});
	}), (() => {
		var a = Q4(), o = _;
		return typeof o == "function" ? J(o, a) : _ = a, Y(a, z(V, {
			get when() {
				return t();
			},
			children: (t) => [
				(() => {
					var e = $4();
					return Y(e, () => o3(t().mode)), T(() => K(e, "data-mode", t().mode)), e;
				})(),
				z(V, {
					get when() {
						return t().recording;
					},
					get children() {
						var e = e3();
						return e.firstChild, Y(e, () => t().recording, null), e;
					}
				}),
				z(V, {
					get when() {
						return r();
					},
					get fallback() {
						return z(V, {
							get when() {
								return n();
							},
							get fallback() {
								return (() => {
									var t = n3();
									return Y(t, () => e.hint), t;
								})();
							},
							children: (e) => (() => {
								var t = r3(), n = i;
								return typeof n == "function" ? J(n, t) : i = t, Y(t, () => e().text.split("\n").findLast((e) => e.trim())), T((n) => {
									var r = `nv-msg nv-${e().kind}`, i = e().text;
									return r !== n.e && et(t, n.e = r), i !== n.t && K(t, "title", n.t = i), n;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						});
					},
					children: (e) => [z(s3, { get line() {
						return e();
					} }), z(V, {
						get when() {
							return e().menu;
						},
						children: (e) => z(c3, { get menu() {
							return e();
						} })
					})]
				}),
				z(V, {
					get when() {
						return U(() => !r())() && t().pending;
					},
					get children() {
						var e = t3();
						return Y(e, () => t().pending), e;
					}
				})
			]
		}), null), Y(a, z(V, {
			get when() {
				return g();
			},
			get children() {
				var e = Z4(), n = e.firstChild, r = n.nextSibling;
				e.$$mousedown = (e) => e.preventDefault();
				var i = v;
				return typeof i == "function" ? J(i, n) : v = n, Y(n, z(B, {
					get each() {
						return U(() => !!(h() && l() !== d()))() ? t().messages : [];
					},
					children: (e) => (() => {
						var t = i3();
						return Y(t, () => e.text), T(() => et(t, `nv-line nv-${e.kind}`)), t;
					})()
				}), null), Y(n, z(V, {
					get when() {
						return m();
					},
					get children() {
						var e = X4();
						return Y(e, m), e;
					}
				}), null), r.$$click = () => u(d()), e;
			}
		}), null), a;
	})();
}
G(["mousedown", "click"]);
// src/web/conversation/nvim/geometry.ts
var u3 = (e, t) => e.cells?.[t] ?? t, d3 = /^[\u2502\u2503\u2506\u2507\u250a-\u254b\u254e\u254f\u2551-\u2570\u258f\u2595]+$/;
function f3(e) {
	let t = [], { text: n, spans: r } = e, i = 0;
	for (let a = 0; a < n.length;) {
		let o = a + 1;
		for (; o < n.length && u3(e, o) === u3(e, a);) o++;
		let s = e.cells ? u3(e, o) - u3(e, a) : o - a;
		for (; i < r.length && r[i].to <= a;) i++;
		let c = r[i] && r[i].from <= a ? r[i] : void 0, l = n.slice(a, o), u = e.cells && s > 1 ? s : void 0, d = d3.test(l) || void 0, f = t.at(-1);
		f && !u && !f.wide && f.span === c && f.tall === d ? (f.to = o, f.text += l) : t.push({
			from: a,
			to: o,
			text: l,
			...c && { span: c },
			...u && { wide: u },
			...d && { tall: d }
		}), a = o;
	}
	return t;
}
function p3(e, t, n) {
	if (!t.length) return Math.max(0, Math.floor(e / n));
	let r = t[0], i = 1e400, a = -1e400, o = 0;
	for (let n of t) {
		if (e >= n.left && e < n.right) return n.cell + Math.min(n.width - 1, Math.floor((e - n.left) / ((n.right - n.left) / n.width)));
		let t = e < n.left ? n.left - e : e - n.right;
		t < i && (i = t, r = n), a = Math.max(a, n.right), o = Math.max(o, n.cell + n.width);
	}
	return e >= a ? o + Math.floor((e - a) / n) : e < 0 ? 0 : r.cell;
}
function m3(e, t, n) {
	let r = (Math.sign(e) === -Math.sign(t) ? 0 : e) + t, i = n * 3, a = Math.trunc(r / i);
	return {
		steps: a,
		rest: r - a * i
	};
}
var h3 = 6, g3 = (e, t, n) => Math.max(t, Math.min(e, n));
function _3(e, t, n, r) {
	let i = e.corner[0] === "N", a = e.corner[1] === "W", o = n.view.w - 12, s = Math.min(t.w, o), c = (e, r, i) => {
		let a = Math.min(t.h, i);
		return {
			x: Math.round(g3(e, h3, n.view.w - h3 - s)),
			y: Math.round(g3(r, h3, n.view.h - h3 - a)),
			maxW: o,
			maxH: i
		};
	}, l = n.view.h - 12;
	if (e.to === "float" && r) {
		let o = r.x + e.cell * n.cell, u = r.y + e.row * n.line;
		return c(a ? o : o - s, i ? u : u - t.h, l);
	}
	if (e.to === "editor") {
		if (e.lower) {
			let r = Math.max(n.line, n.composerTop - n.top - 12), i = n.origin.x + e.cell * n.cell;
			return c(a ? i : i - s, n.composerTop - h3 - Math.min(t.h, r), r);
		}
		let r = Math.max(0, i ? e.row : e.row - t.h / n.line), o = n.top + h3 + r * n.line;
		return c(n.view.w - h3 - s, o, Math.max(n.line, n.view.h - o - h3));
	}
	let u = n.origin.x + e.cell * n.cell, d = n.origin.y + e.row * n.line, f = i ? d : d + n.line, p = i ? d - n.line : d, m = n.view.h - h3 - f, h = p - n.top - h3, g = i;
	t.h > (g ? m : h) && (g ? h : m) > (g ? m : h) && (g = !g);
	let _ = Math.max(n.line, g ? m : h);
	return c(a ? u : u - s, g ? f : p - Math.min(t.h, _), _);
}
// src/web/conversation/nvim/paint.ts
var v3 = [
	"bold",
	"italic",
	"underline",
	"undercurl",
	"strike"
], y3 = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
function b3(e, t) {
	let n = [], r = [];
	for (let t of f3(e)) {
		let e = document.createTextNode(t.text), i = t.span;
		if (!i && !t.wide && !t.tall) {
			r.push(e), n.push({
				from: t.from,
				to: t.to,
				node: e
			});
			continue;
		}
		let a = document.createElement("span");
		if (i) {
			let e = i.role ? `nv-${i.role}` : "";
			for (let t of v3) i[t] && (e += ` nv-${t}`);
			a.className = e.trim(), i.fg && (a.style.color = i.fg), i.bg && (a.style.backgroundColor = i.bg);
		}
		t.wide && (a.classList.add("nv-wide"), a.style.width = `calc(var(--nv-cell) * ${t.wide})`), t.tall && a.classList.add("nv-tall"), a.append(e), r.push(a), n.push({
			from: t.from,
			to: t.to,
			node: e,
			...t.wide && { wide: a }
		});
	}
	return t.replaceChildren(...r), n;
}
var x3 = class {
	el;
	drawn = [];
	range = document.createRange();
	constructor(e) {
		this.el = e;
	}
	get count() {
		return this.drawn.length;
	}
	draw(e) {
		let t = e.length !== this.drawn.length;
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = JSON.stringify(r), a = this.drawn[n];
			if (a?.key !== i) {
				if (!a) {
					let e = document.createElement("div");
					e.className = "nv-row", this.el.append(e), a = this.drawn[n] = {
						key: i,
						row: r,
						el: e,
						pieces: []
					};
				}
				a.key = i, a.row = r, a.pieces = b3(r, a.el), t = !0;
			}
		}
		for (; this.drawn.length > e.length;) this.drawn.pop().el.remove();
		return t;
	}
	measure(e, t, n) {
		return e.wide ? e.wide.getBoundingClientRect() : (this.range.setStart(e.node, t - e.from), this.range.setEnd(e.node, n - e.from), this.range.getBoundingClientRect());
	}
	rect(e, t) {
		let n = this.drawn[e.row];
		if (!n) return null;
		let r = this.el.getBoundingClientRect(), i = n.el.offsetTop, a = n.pieces.find((t) => e.from >= t.from && e.from < t.to);
		if (!a || e.from === e.to) {
			let e = r.left;
			for (let t of n.pieces) e = Math.max(e, this.measure(t, t.from, t.to).right);
			return {
				x: e - r.left,
				y: i,
				w: t,
				rtl: !1,
				text: ""
			};
		}
		let o = this.measure(a, e.from, Math.min(e.to, a.to)), s = n.row.text.slice(e.from, e.to), c = (u3(n.row, e.to) - u3(n.row, e.from)) * t;
		return {
			x: o.left - r.left,
			y: i,
			w: Math.abs(o.width - c) < 1.5 ? c : o.width || t,
			rtl: y3.test(s),
			text: s
		};
	}
	boxes(e) {
		let t = this.drawn[e];
		if (!t) return [];
		let n = this.el.getBoundingClientRect().left, r = [];
		for (let e of t.pieces) for (let i = e.from; i < e.to;) {
			let a = u3(t.row, i), o = i + 1;
			for (; o < e.to && u3(t.row, o) === a;) o++;
			let s = this.measure(e, i, o);
			r.push({
				cell: a,
				width: Math.max(1, u3(t.row, o) - a),
				left: s.left - n,
				right: s.right - n
			}), i = o;
		}
		return r;
	}
};
function S3(e, t, n) {
	e.hidden = !t, t && (e.dataset.shape = n, e.textContent = n === "block" ? t.text : "", e.style.transform = `translate(${n === "bar" && t.rtl ? t.x + t.w - 2 : t.x}px,${t.y}px)`, e.style.width = n === "bar" ? "" : `${t.w}px`);
}
// src/web/conversation/nvim/Floats.tsx
var C3 = /*#__PURE__*/ W("<div class=nv-floats aria-hidden=true data-testid=nvim-floats>");
function w3(e) {
	let t, n = /* @__PURE__ */ new Map(), r, i = (e) => {
		let r = document.createElement("div");
		r.className = "nv-float", r.dataset.id = String(e), r.dataset.testid = "nvim-float";
		let i = document.createElement("div");
		i.className = "nv-float-body";
		let a = document.createElement("div");
		a.className = "nv-text";
		let o = document.createElement("div");
		o.className = "nv-cursor", i.append(a, o), r.append(i), t.append(r);
		let s = {
			el: r,
			rows: new x3(a),
			cursor: o
		};
		return n.set(e, s), s;
	}, a = (t) => {
		let n = e.input.getBoundingClientRect(), r = getComputedStyle(e.input);
		return {
			cell: t.cell,
			line: t.line,
			origin: {
				x: n.left + parseFloat(r.borderLeftWidth) + parseFloat(r.paddingLeft),
				y: n.top + parseFloat(r.borderTopWidth) + parseFloat(r.paddingTop)
			},
			composerTop: (e.input.closest(".composer") ?? e.input).getBoundingClientRect().top,
			top: Yi(),
			view: {
				w: document.documentElement.clientWidth,
				h: window.innerHeight
			}
		};
	}, o = () => {
		if (!r) return;
		let { floats: e, shape: t, m: o } = r, s = e.length ? a(o) : void 0, c = /* @__PURE__ */ new Map(), l = [...e].sort((e, t) => Number(e.anchor.to === "float") - Number(t.anchor.to === "float"));
		for (let e of l) {
			let r = n.get(e.id) ?? i(e.id);
			r.rows.draw(e.rows), r.el.style.color = e.fg ?? "", r.el.style.backgroundColor = e.bg ?? "", r.el.style.zIndex = String(e.z), r.el.style.width = `${e.cols * o.cell}px`;
			let a = _3(e.anchor, {
				w: e.cols * o.cell,
				h: e.rows.length * o.line
			}, s, e.anchor.id === void 0 ? void 0 : c.get(e.anchor.id));
			c.set(e.id, a), r.el.style.left = `${a.x}px`, r.el.style.top = `${a.y}px`, r.el.style.maxWidth = `${a.maxW}px`, r.el.style.maxHeight = `${a.maxH}px`, S3(r.cursor, e.at ? r.rows.rect(e.at, o.cell) : null, t), e.at && r.cursor.scrollIntoView({
				block: "nearest",
				inline: "nearest"
			});
		}
		for (let [e, t] of n) c.has(e) || (t.el.remove(), n.delete(e));
	};
	return E(() => {
		let i = e.state(), a = e.metrics();
		r = i && a ? {
			floats: i.floats,
			shape: i.mode === "insert" ? "bar" : i.mode === "replace" ? "under" : "block",
			m: a
		} : void 0, r && (t.style.setProperty("--nv-cell", `${r.m.cell}px`), t.style.setProperty("--nv-line", `${r.m.line}px`)), r ? (r.floats.length || n.size) && queueMicrotask(o) : (n.clear(), t.replaceChildren());
	}), N(() => {
		let t = () => {
			n.size && o();
		}, r = new ResizeObserver(t);
		r.observe(e.input.closest(".composer") ?? e.input), window.addEventListener("resize", t), P(() => {
			r.disconnect(), window.removeEventListener("resize", t);
		});
	}), (() => {
		var e = C3();
		e.$$mousedown = (e) => e.preventDefault();
		var n = t;
		return typeof n == "function" ? J(n, e) : t = e, e;
	})();
}
G(["mousedown"]);
// src/web/conversation/nvim/NvimView.tsx
var T3 = /*#__PURE__*/ W("<div class=nv-view aria-hidden=true data-testid=nvim-view><div class=nv-clip><div class=nv-text></div><div class=nv-cursor data-testid=nvim-cursor hidden></div><span class=nv-ime hidden></span></div><div class=nv-scroll data-testid=nvim-scroll hidden></div><span class=nv-probe>00000000000000000000000000000000000000000000000000"), E3 = /*#__PURE__*/ W("<div class=\"sr-only nv-live\"aria-live=polite data-testid=nvim-live-mode>"), D3 = /*#__PURE__*/ W("<div class=\"sr-only nv-live\"aria-live=polite data-testid=nvim-live-error>"), O3 = (e) => e === "insert" ? "bar" : e === "replace" || e === "operator" ? "under" : "block", k3 = ["left", "middle"], A3 = /Mac|iPhone|iPad/.test(navigator.platform), j3 = (e) => (e.ctrlKey ? "C" : "") + (e.shiftKey ? "S" : "") + (e.altKey ? "A" : "") + (e.metaKey ? "D" : "");
function M3(e) {
	let t, n, r, i, a, o, s, c, l = e.input, [u, d] = C(null), [f, p] = C(!1), m = {
		left: 0,
		top: 0,
		x: 0,
		y: 0
	}, h = "", g = 0, _ = () => {
		t.style.left = `${l.offsetLeft}px`, t.style.top = `${l.offsetTop}px`, t.style.width = `${l.offsetWidth}px`, t.style.height = `${l.offsetHeight}px`;
	}, v = () => {
		if (!e.state() || !l.clientWidth) return;
		let r = getComputedStyle(l), i = (e) => parseFloat(r.getPropertyValue(e)) || 0, a = i("padding-left"), s = i("padding-right"), c = i("padding-top"), f = i("padding-bottom"), p = i("border-left-width"), h = i("border-top-width");
		m = {
			left: p + a,
			top: h + c,
			x: p + a + s + i("border-right-width"),
			y: h + c + f + i("border-bottom-width")
		}, n.style.left = `${m.left}px`, n.style.top = `${m.top}px`, n.style.right = `${m.x - m.left}px`, n.style.bottom = `${m.y - m.top}px`;
		let _ = o.getBoundingClientRect();
		if (g = _.width / o.textContent.length, !g) return;
		let v = Math.round(i("font-size") * 1.4), y = Math.max(1, Math.floor((l.clientWidth - a - s) / g));
		t.style.setProperty("--nv-cell", `${g}px`), t.style.setProperty("--nv-line", `${v}px`), t.style.setProperty("--nv-pad", `${Math.max(0, (v - _.height) / 2)}px`);
		let b = j(u);
		if (b && b.cols === y && b.cell === g && b.line === v) return;
		let x = {
			cols: y,
			cell: g,
			line: v
		};
		d(x), e.onMetrics(x);
	}, y = (t, n) => {
		let r = `${Math.max(1, Math.min(t.rows.length, e.maxRows())) * n.line + m.y}px`;
		r !== l.style.getPropertyValue("--nv-h") && (l.style.setProperty("--nv-h", r), _());
	}, b = (e, t, n) => {
		let r = O3(e.mode), a = e.at ? `${e.at.row} ${e.at.from} ${e.at.to} ${r} ${t.cell}` : "";
		(n || a !== h) && (h = a, S3(i, e.at && c.rect(e.at, t.cell), r));
	}, x = (e, t) => {
		let n = e.rows.length;
		if (a.hidden = e.scroll.total <= n, a.hidden) return;
		let r = n * t.line, i = Math.max(8, r * n / e.scroll.total);
		a.style.height = `${i}px`, a.style.transform = `translateY(${m.top + Math.min(r - i, r * e.scroll.top / e.scroll.total)}px)`;
	}, S = () => {
		l.classList.remove("nv-input"), l.style.removeProperty("--nv-h");
	};
	N(() => {
		c = new x3(r);
		let e = new ResizeObserver(() => {
			_(), v();
		});
		e.observe(l), e.observe(o), l.parentElement && e.observe(l.parentElement);
		let n = () => v();
		document.fonts.ready.then(n), document.fonts.addEventListener("loadingdone", n);
		let a = () => t.classList.toggle("nv-focused", document.activeElement === l);
		l.addEventListener("focus", a), l.addEventListener("blur", a), a();
		let u = (e) => {
			s.textContent = e.type === "compositionend" ? "" : e.data, s.hidden = !s.textContent, s.style.transform = i.style.transform;
		}, d = [
			"compositionstart",
			"compositionupdate",
			"compositionend"
		];
		for (let e of d) l.addEventListener(e, u);
		P(() => {
			e.disconnect(), document.fonts.removeEventListener("loadingdone", n), l.removeEventListener("focus", a), l.removeEventListener("blur", a);
			for (let e of d) l.removeEventListener(e, u);
			S();
		}), p(!0);
	}), E(() => {
		if (!f()) return;
		let n = e.state();
		if (t.hidden = !n, !n) {
			S(), d(null);
			return;
		}
		l.classList.contains("nv-input") || (l.classList.add("nv-input"), j(_));
		let r = u();
		if (r ||= (j(v), j(u)), !r) return;
		let i = c.draw(n.rows);
		j(() => y(n, r)), b(n, r, i), x(n, r);
	});
	let w = (e, t) => {
		let n = u(), i = r.getBoundingClientRect(), a = Math.floor((e.clientY - i.top) / n.line), o = Math.max(t ? -1 : 0, Math.min(a, c.count - +!t)), s = Math.max(0, Math.min(o, c.count - 1));
		return {
			row: o,
			cell: Math.min(p3(e.clientX - i.left, c.boxes(s), n.cell), n.cols - 1)
		};
	}, T, O, k = () => {
		O?.(), t.style.pointerEvents = "none";
		let e = () => setTimeout(() => O?.()), n = [
			"contextmenu",
			"mouseup",
			"keydown"
		];
		O = () => {
			for (let t of n) window.removeEventListener(t, e, !0);
			t.style.pointerEvents = "", O = void 0;
		};
		for (let t of n) window.addEventListener(t, e, !0);
	}, A = (t) => {
		if (t.preventDefault(), document.activeElement !== l && l.focus({ preventScroll: !0 }), t.button === 2 || A3 && t.button === 0 && t.ctrlKey) return k();
		let n = k3[t.button];
		if (!n || !u()) return;
		T?.();
		let r = w(t, !1);
		e.onMouse({
			t: "mouse",
			button: n,
			action: "press",
			mods: j3(t),
			...r
		});
		let i = (t) => {
			if (!(t.buttons & (n === "left" ? 1 : 4))) return a(t);
			let i = w(t, !0);
			(i.row !== r.row || i.cell !== r.cell) && (r = i, e.onMouse({
				t: "mouse",
				button: n,
				action: "drag",
				mods: j3(t),
				...i
			}));
		}, a = (t) => {
			T?.(), e.onMouse({
				t: "mouse",
				button: n,
				action: "release",
				mods: j3(t),
				...w(t, !0)
			});
		};
		T = () => {
			window.removeEventListener("mousemove", i), window.removeEventListener("mouseup", a), T = void 0;
		}, window.addEventListener("mousemove", i), window.addEventListener("mouseup", a);
	};
	P(() => {
		T?.(), O?.();
	});
	let M = 0, F = (t) => {
		let n = e.state(), r = u();
		if (!n || !r || !t.deltaY || t.ctrlKey) return;
		let i = t.deltaY < 0;
		if (i ? n.scroll.top <= 0 : n.scroll.top + n.rows.length >= n.scroll.total) {
			M = 0;
			return;
		}
		t.preventDefault();
		let a = t.deltaY * (t.deltaMode === 1 ? r.line : t.deltaMode === 2 ? r.line * n.rows.length : 1), o = m3(M, a, r.line);
		if (M = o.rest, !o.steps) return;
		let s = w(t, !1);
		for (let n = 0; n < Math.abs(o.steps); n++) e.onMouse({
			t: "mouse",
			button: "wheel",
			action: i ? "up" : "down",
			mods: j3(t),
			...s
		});
	}, I = D((t) => {
		let n = e.state();
		return n ? n.mode === "operator" ? t : o3(n.mode) : "";
	}, ""), ee = () => e.state()?.messages.findLast((e) => e.kind === "error")?.text ?? "";
	return [
		(() => {
			var e = T3(), c = e.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = c.nextSibling, p = f.nextSibling;
			q(e, "wheel", {
				handleEvent: F,
				passive: !1
			}), e.$$mousedown = A;
			var m = t;
			typeof m == "function" ? J(m, e) : t = e;
			var h = n;
			typeof h == "function" ? J(h, c) : n = c;
			var g = r;
			typeof g == "function" ? J(g, l) : r = l;
			var _ = i;
			typeof _ == "function" ? J(_, u) : i = u;
			var v = s;
			typeof v == "function" ? J(v, d) : s = d;
			var y = a;
			typeof y == "function" ? J(y, f) : a = f;
			var b = o;
			return typeof b == "function" ? J(b, p) : o = p, e;
		})(),
		z(w3, {
			get state() {
				return e.state;
			},
			input: l,
			metrics: u
		}),
		U(() => U(() => e.announce !== !1)() && [(() => {
			var e = E3();
			return Y(e, I), e;
		})(), (() => {
			var e = D3();
			return Y(e, ee), e;
		})()])
	];
}
G(["mousedown"]);
// src/web/conversation/attachments/intake.ts
var N3 = (e) => !!e && [...e.types].includes("Files");
function P3(e) {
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
function F3(e) {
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
// src/web/conversation/nvim/client.ts
var I3 = 6e4, L3 = { "content-type": "application/json" }, R3 = {
	setTimeout: (e, t) => setTimeout(e, t),
	clearTimeout: (e) => clearTimeout(e)
};
function z3(e, t, n) {
	let r = Math.max(0, Math.min(t, e.length)), i = (t) => {
		e = e.slice(0, r) + t + e.slice(r), r += t.length;
	}, a = {
		lt: "<",
		CR: "\n",
		"S-CR": "\n",
		kEnter: "\n",
		Tab: "	",
		Space: " ",
		Bslash: "\\"
	};
	for (let { item: t, typed: o } of n) if (o) {
		if (t.t === "text" || t.t === "paste") i(t.text.replace(/\r\n?/g, "\n"));
		else if (t.t === "replace") {
			let n = Math.min(t.to, e.length), i = Math.min(t.from, n);
			e = e.slice(0, i) + t.text + e.slice(n), r = i + t.text.length;
		} else if (t.t === "key") {
			for (let [n, o] of t.keys.matchAll(/<([^<>]+)>|[\s\S]/gu)) if (!o) i(n);
			else if (a[o] !== void 0) i(a[o]);
			else if (o === "BS") {
				let t = r >= 2 && (e.charCodeAt(r - 1) & 64512) == 56320 ? 2 : Math.min(1, r);
				e = e.slice(0, r - t) + e.slice(r), r -= t;
			} else if (o === "Esc" || o === "C-[" || o === "C-c") return {
				text: e,
				cursor: r
			};
		}
	}
	return {
		text: e,
		cursor: r
	};
}
function B3(e) {
	let t = e.clock ?? R3, { hooks: n, transport: r } = e, i = null, a = null, o = -1, s = 0, c = [], l = null, u = 0, d = !1, f = !1, p = null, m = !1, h = !1, g, _, v = [], y = () => d || !a ? "insert" : a.mode, b = () => !l && !c.length && !u, x = () => {
		let e = v;
		v = [];
		for (let t of e) t();
	};
	function S(e) {
		t.clearTimeout(g), g = t.setTimeout(() => {
			if (!f) {
				if (m || a?.blocking || n.online?.() === !1) return S(e);
				h = !0, n.status("stuck");
			}
		}, e);
	}
	function C() {
		t.clearTimeout(g), m = !1, h && (h = !1, n.status("on"));
	}
	function w(e) {
		e.rev <= o || (o = e.rev, a = e, n.state(e));
	}
	function T() {
		let t = a?.text ?? e.start.text;
		return z3(t, a?.cursor ?? t.length, [...l?.entries ?? [], ...c]);
	}
	function E(t, r) {
		if (f) return;
		let i = t ? {
			text: a?.text ?? e.start.text,
			cursor: a?.cursor ?? 0
		} : T();
		D(), n.gone({
			left: t,
			message: r,
			...i
		}), x();
	}
	function D() {
		f = !0, c = [], l = null, t.clearTimeout(g), t.clearTimeout(_);
	}
	async function O(e) {
		let t = await e.json().catch(() => ({}));
		e.status === 410 ? E(!!t.left, String(t.message ?? "nvim exited")) : p ? E(p.left, p.message) : E(!1, String(t.message ?? t.error ?? `the viewer answered ${e.status}`));
	}
	async function k() {
		S(e.startStuckMs ?? 15e3);
		try {
			let t = await r.fetch("nvim", {
				method: "POST",
				headers: L3,
				body: JSON.stringify(e.start)
			});
			if (f) {
				t.ok && N((await t.json()).id);
				return;
			}
			if (!t.ok) return O(t);
			let a = await t.json();
			if (f) return N(a.id);
			i = a.id, C(), w(a.state), n.status("on"), A();
		} catch {
			E(!1, "the viewer is not reachable");
		}
	}
	function A() {
		f || !i || l || (c.length ? (l = {
			seq: ++s,
			entries: c
		}, c = [], S(e.stuckMs ?? 2e3), j(l, 0)) : u || (d = !1, x()));
	}
	async function j(e, n) {
		let a;
		try {
			a = await r.fetch(`nvim/${i}/input`, {
				method: "POST",
				headers: L3,
				body: JSON.stringify({
					seq: e.seq,
					items: e.entries.map((e) => e.item)
				})
			});
		} catch {
			if (f || l !== e) return;
			m = !0, _ = t.setTimeout(() => void j(e, n + 1), Math.min(2e3, 100 * 2 ** n));
			return;
		}
		if (f || l !== e) return;
		if (!a.ok) return O(a);
		let o;
		try {
			o = await a.json();
		} catch {
			_ = t.setTimeout(() => void j(e, n + 1), 200);
			return;
		}
		f || l !== e || (l = null, C(), M(o.state, o.leave, o.write));
	}
	function M(e, t, r) {
		if (c.length || (d = !1), w(e), r && n.write(), t && n.leave(), p && !l) return E(p.left, p.message);
		A();
	}
	function N(e) {
		r.fetch(`nvim/${e}`, {
			method: "DELETE",
			keepalive: !0
		}).catch(() => {});
	}
	return k(), {
		push(e) {
			if (f) return;
			let t = y() === "insert" || y() === "replace";
			e.t === "enter" && (d = !0);
			let n = c.at(-1);
			e.t === "key" && n?.item.t === "key" && n.typed === t ? n.item = {
				t: "key",
				keys: n.item.keys + e.keys
			} : e.t === "resize" && n?.item.t === "resize" || e.t === "mouse" && e.action === "drag" && n?.item.t === "mouse" && n.item.action === "drag" ? n.item = e : c.push({
				item: e,
				typed: t
			}), A();
		},
		settle() {
			if (!(f || b())) return new Promise((e) => v.push(e));
		},
		event(e) {
			f || e.id !== i || (e.type === "state" ? (w(e.state), e.write && n.write(), e.leave && n.leave()) : l ? p = e : E(e.left, e.message));
		},
		resync() {
			!f && i && r.fetch(`nvim/${i}`).then(async (e) => {
				if (f) return;
				if (!e.ok) return O(e);
				let t = await e.json();
				C(), w(t.state ?? t);
			}).catch(() => {});
		},
		save(e) {
			if (f || !i) return !1;
			let t = JSON.stringify({
				seq: s + 1,
				items: c.map((e) => e.item),
				save: e
			});
			if (new TextEncoder().encode(t).length > I3) return !1;
			let a = c, o = T().text;
			return s++, c = [], u++, r.fetch(`nvim/${i}/input`, {
				method: "POST",
				headers: L3,
				body: t,
				keepalive: !0
			}).then(async (e) => {
				if (e.status === 410) n.lost?.(o), f || await O(e);
				else if (!f) {
					if (e.ok) {
						let t = await e.json();
						t.saved && n.saved?.(t.saved, t.state.text), w(t.state);
					}
					u--, A();
				}
			}).catch(() => {
				f || (u--, c = [...a, ...c], A());
			}), !0;
		},
		state: () => a,
		mode: y,
		projected: T,
		dispose() {
			f || (D(), i && N(i), x());
		}
	};
}
// src/web/conversation/nvim/keys.ts
var V3 = (e, t) => !t && (e === "insert" || e === "replace"), H3 = {
	Escape: "Esc",
	Enter: "CR",
	Tab: "Tab",
	Backspace: "BS",
	Delete: "Del",
	Insert: "Insert",
	Home: "Home",
	End: "End",
	PageUp: "PageUp",
	PageDown: "PageDown",
	ArrowUp: "Up",
	ArrowDown: "Down",
	ArrowLeft: "Left",
	ArrowRight: "Right"
}, U3 = {
	NumpadAdd: "kPlus",
	NumpadSubtract: "kMinus",
	NumpadMultiply: "kMultiply",
	NumpadDivide: "kDivide",
	NumpadDecimal: "kPoint",
	NumpadComma: "kComma",
	NumpadEqual: "kEqual",
	NumpadEnter: "kEnter"
}, W3 = {
	Minus: ["-", "_"],
	Equal: ["=", "+"],
	BracketLeft: ["[", "{"],
	BracketRight: ["]", "}"],
	Backslash: ["\\", "|"],
	Semicolon: [";", ":"],
	Quote: ["'", "\""],
	Backquote: ["`", "~"],
	Comma: [",", "<"],
	Period: [".", ">"],
	Slash: ["/", "?"]
}, G3 = ")!@#$%^&*(";
function K3(e, t) {
	return /^Key[A-Z]$/.test(e) ? t ? e[3] : e[3].toLowerCase() : /^Digit\d$/.test(e) ? t ? G3[+e[5]] : e[5] : W3[e]?.[+!!t];
}
var q3 = (e) => e === "<" ? "<lt>" : e, J3 = (e) => e.replaceAll("<", "<lt>").replace(/\r\n?|\n/g, "<CR>");
function Y3(e, t) {
	let n = (e.c ? "C-" : "") + (e.s ? "S-" : "") + (e.m ? "M-" : "");
	return n ? `<${n}${t === "<" ? "lt" : t === "\\" ? "Bslash" : t}>` : t.length === 1 ? q3(t) : `<${t}>`;
}
var X3 = (e) => [...e].length === 1;
function Z3(e, t) {
	if (e.isComposing || e.keyCode === 229) return { do: "browser" };
	let { key: n, code: r } = e, i = !!e.ctrlKey, a = !!e.metaKey, o = !!e.altKey, s = !!e.shiftKey;
	if ([
		"Shift",
		"Control",
		"Alt",
		"Meta",
		"CapsLock",
		"NumLock",
		"ScrollLock",
		"AltGraph",
		"Fn"
	].includes(n)) return { do: "browser" };
	if (n === "Enter" && (i || a || o && !s) || n === "." && (i || a) && !o && !s) return { do: "page" };
	let c = (X3(n) && /[a-z]/i.test(n) ? n : K3(r, !1) ?? n).toLowerCase();
	if (a) {
		if (!t.mac || i || o) return { do: "browser" };
		if (c === "z") return {
			do: "command",
			name: s ? "redo" : "undo"
		};
		if (c === "a" && !s) return {
			do: "command",
			name: "selectAll"
		};
		let e = {
			ArrowLeft: "<Home>",
			ArrowRight: "<End>",
			ArrowUp: "<C-Home>",
			ArrowDown: "<C-End>",
			...V3(t.mode, t.blocking) ? { Backspace: "<C-u>" } : {}
		};
		return e[n] ? {
			do: "send",
			keys: e[n]
		} : { do: "browser" };
	}
	if (!t.mac && i && s && !o) {
		if (c === "c") return {
			do: "command",
			name: "copy"
		};
		if (c === "v") return { do: "browser" };
	}
	if (e.getModifierState?.("AltGraph") && X3(n)) return V3(t.mode, t.blocking) ? { do: "browser" } : {
		do: "send",
		keys: q3(n)
	};
	let l = r.startsWith("Numpad") ? /^Numpad\d$/.test(r) && /^\d$/.test(n) ? `k${n}` : U3[r] : void 0, u = H3[n] ?? (/^F([1-9]|1\d|2[0-4])$/.test(n) ? n : void 0);
	if (o) {
		let e = t.mode === "insert" || t.mode === "replace" || t.mode === "cmdline" ? t.alt.insert : t.mode === "normal" || t.mode === "operator" ? t.alt.normal : t.alt.visual, a = u ?? (r === "Space" ? "Space" : K3(r, s) ?? (X3(n) ? n : void 0));
		if (!a) return { do: "browser" };
		let o = (i ? "C-" : "") + (s && (u || a === "Space") ? "S-" : "") + (i ? a.toLowerCase() : a);
		return e.includes(o) ? {
			do: "send",
			keys: Y3({
				c: i,
				s: s && (!!u || a === "Space"),
				m: !0
			}, a)
		} : u ? {
			do: "send",
			keys: Y3({
				c: i,
				s
			}, u)
		} : i ? {
			do: "send",
			keys: Y3({
				c: !0,
				m: !0
			}, a)
		} : V3(t.mode, t.blocking) || !X3(n) ? { do: "browser" } : {
			do: "send",
			keys: q3(n)
		};
	}
	if (i) {
		if (r === "Space" || n === " ") return {
			do: "send",
			keys: "<C-Space>"
		};
		if (u) return {
			do: "send",
			keys: Y3({
				c: !0,
				s
			}, u)
		};
		if (l) return {
			do: "send",
			keys: Y3({
				c: !0,
				s
			}, l)
		};
		let e = X3(n) && n.charCodeAt(0) < 128 ? n : K3(r, s);
		return e ? {
			do: "send",
			keys: /[a-z]/i.test(e) ? Y3({
				c: !0,
				s
			}, e.toLowerCase()) : Y3({ c: !0 }, e)
		} : { do: "browser" };
	}
	return u ? {
		do: "send",
		keys: Y3({ s }, u)
	} : !X3(n) || V3(t.mode, t.blocking) ? { do: "browser" } : l ? {
		do: "send",
		keys: Y3({ s }, l)
	} : {
		do: "send",
		keys: q3(n)
	};
}
// src/web/conversation/nvim/field.ts
var Q3 = /Mac|iPhone|iPad/.test(navigator.platform);
function $3(e, t, n) {
	let r = n.text, i = Math.min(e.length, r.length), a = 0;
	for (; a < i && e[a] === r[a];) a++;
	let o = 0;
	for (; o < i - a && e[e.length - 1 - o] === r[r.length - 1 - o];) o++;
	let s = (e, t) => t > 0 && t < e.length && (e.charCodeAt(t) & 64512) == 56320;
	s(e, a) && a--, s(e, e.length - o) && o--;
	let c = Math.min(a, t), l = Math.max(e.length - o, t), u = e.length - (r.length - n.caret);
	return u > l && !e.slice(t, u).includes("\n") && (l = u), {
		from: c,
		to: l,
		text: r.slice(c, r.length - (e.length - l))
	};
}
function e6(e) {
	return e?.selection ? e.mode === "visual-block" ? e.selected ?? e.rows.flatMap((e) => e.spans.filter((e) => e.role === "visual").map((t) => e.text.slice(t.from, t.to))).join("\n") : e.text.slice(e.selection.from, e.selection.to) + (e.mode === "visual-line" ? "\n" : "") : "";
}
var t6 = (e) => e.startsWith("visual") || e === "select";
function n6(e, t, n = Q3) {
	let r = !1, i = (e) => t.push({
		t: "key",
		keys: e
	}), a = () => V3(t.mode(), !!t.state()?.blocking);
	function o(e) {
		e && (a() ? i(J3(e)) : t.push({
			t: "text",
			text: e
		}));
	}
	function s() {
		if (r) return;
		let n = t.state(), i = n?.text ?? t.text();
		if (e.value !== i && (e.value = i), !n) return;
		let a = n.selection?.from ?? n.cursor, o = n.selection?.to ?? n.cursor;
		(e.selectionStart !== a || e.selectionEnd !== o) && e.setSelectionRange(a, o);
	}
	function c(e) {
		let n = t.mode();
		if (e === "copy") {
			let e = e6(t.state());
			e && navigator.clipboard?.writeText(e).catch(() => {});
			return;
		}
		if (n === "cmdline" || n === "prompt") return;
		if (e === "selectAll") return i("<C-\\><C-N>ggVG");
		let r = e === "undo" ? "u" : "<C-r>";
		i(n === "insert" || n === "replace" ? `<C-o>${r}` : n === "normal" ? r : `<Esc>${r}`);
	}
	function l(n) {
		let s = n.inputType;
		if (!(r || /Composition/.test(s))) {
			if (n.preventDefault(), s === "insertText") o(n.data ?? "");
			else if (s === "insertReplacementText") {
				let r = n.data ?? n.dataTransfer?.getData("text/plain") ?? "", i = t.state();
				if (!r || !i) return;
				let a = e.selectionStart, o = e.selectionEnd, s = n.getTargetRanges?.()[0];
				s && s.startContainer === e && (a = s.startOffset, o = s.endOffset), a === o && (a = Math.max(0, o - 1)), t.push({
					t: "replace",
					from: a,
					to: o,
					text: r
				});
			} else if (s === "insertLineBreak" || s === "insertParagraph") i("<CR>");
			else if (s === "deleteContentBackward") a() && i("<BS>");
			else if (s === "historyUndo") c("undo");
			else if (s === "historyRedo") c("redo");
			else if (s === "insertFromDrop" || s === "insertFromPaste") {
				let e = n.data ?? n.dataTransfer?.getData("text/plain") ?? "";
				e && t.push({
					t: "paste",
					text: e
				});
			}
		}
	}
	function u() {
		r = !0;
	}
	function d(e) {
		r = !1;
		let n = e.data;
		if (!n) return s();
		!a() && /^[\x20-\x7e]$/.test(n) ? i(J3(n)) : t.push({
			t: "text",
			text: n
		});
	}
	function f(e) {
		if (t.isAttachment(e.clipboardData)) return;
		e.preventDefault();
		let n = e.clipboardData?.getData("text/plain");
		n && t.push({
			t: "paste",
			text: n
		});
	}
	function p(e) {
		e.preventDefault();
		let n = e6(t.state());
		n && (e.clipboardData?.setData("text/plain", n), e.type === "cut" && t6(t.mode()) && i("\"_d"));
	}
	let m = () => {
		document.activeElement === e && s();
	}, h = {
		beforeinput: l,
		compositionstart: u,
		compositionend: d,
		paste: f,
		copy: p,
		cut: p
	};
	for (let [t, n] of Object.entries(h)) e.addEventListener(t, n);
	return document.addEventListener("selectionchange", m), {
		el: e,
		owns: !0,
		text: () => t.state()?.text ?? t.text(),
		caret() {
			let n = t.state();
			return !n || document.activeElement !== e || n.selection || n.mode !== "insert" && n.mode !== "replace" ? null : n.cursor;
		},
		edit(e) {
			let n = t.state();
			n && t.push({
				t: "replace",
				...$3(n.text, n.cursor, e)
			});
		},
		setAll(e) {
			e !== (t.state()?.text ?? null) && t.push({
				t: "set",
				text: e
			});
		},
		key(e) {
			let r = t.state(), a = Z3(e, {
				mac: n,
				mode: t.mode(),
				blocking: !!r?.blocking,
				alt: r?.alt ?? {
					normal: [],
					insert: [],
					visual: []
				}
			});
			return a.do !== "page" && (a.do === "browser" || (e.preventDefault(), e.stopPropagation(), a.do === "send" ? i(a.keys) : c(a.name)), !0);
		},
		input: s,
		grow() {
			e.style.height = "", e.style.maxHeight = "";
		},
		settle: () => t.settle(),
		focus() {
			e.focus(), t.push({ t: "enter" });
		},
		apply(e) {
			r || (t.show(e.text), s());
		},
		detach() {
			for (let [t, n] of Object.entries(h)) e.removeEventListener(t, n);
			document.removeEventListener("selectionchange", m), r = !1;
		}
	};
}
// src/web/conversation/nvim/store.ts
var [r6, i6] = C("off"), [a6, o6] = C(null), [s6, c6] = C(null), l6, u6, d6, f6, p6, m6 = null, h6 = {
	cols: 0,
	maxRows: 0
}, g6 = /^nvim was closed/, _6 = () => !!l6 && document.activeElement === l6;
function v6(e) {
	let t = getComputedStyle(e), n = document.createElement("span");
	n.textContent = "0".repeat(50), n.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:.9rem var(--mono);font-variant-ligatures:none;font-kerning:none", e.parentElement.append(n);
	let r = n.getBoundingClientRect().width / 50;
	n.remove();
	let i = e.clientWidth - (parseFloat(t.paddingLeft) || 0) - (parseFloat(t.paddingRight) || 0);
	return {
		cols: r ? Math.max(1, Math.floor(i / r)) : 80,
		line: Math.round((parseFloat(t.fontSize) || 14.4) * 1.4)
	};
}
var y6 = (e) => Math.max(1, Math.min(200, Math.floor(window.innerHeight / 3 / e))), b6 = () => y6(m6?.line ?? (l6 ? v6(l6).line : 20));
function x6() {
	if (f6 || !l6 || !u6?.page || !d6 || r6() === "failed") return;
	let e = v6(l6);
	h6 = {
		cols: Math.min(500, m6?.cols ?? e.cols),
		maxRows: y6(m6?.line ?? e.line)
	}, i6("starting");
	let t = B3({
		transport: d6,
		start: {
			...h6,
			text: Q1(),
			page: u6.page
		},
		hooks: {
			state: (e) => {
				f6 === t && A(() => {
					o6(e), p6?.apply(e);
				});
			},
			status: (e) => {
				f6 === t && i6(e);
			},
			leave: () => {
				_6() && l6.blur();
			},
			write: () => void j0(),
			gone: (e) => {
				f6 === t && w6(e);
			},
			saved: N0,
			lost: P0,
			online: () => u6?.state.status === "live"
		}
	});
	f6 = t;
}
function S6(e) {
	if (!f6) {
		if (e.t === "set" || e.t === "resize") return;
		x6();
	}
	f6?.push(e);
}
function C6() {
	f6 = void 0, o6(null);
}
function w6(e) {
	let t = _6();
	C6(), $1(e.text), e.left ? (i6("off"), t && l6.blur()) : g6.test(e.message) ? (i6("off"), t && S6({ t: "enter" })) : T6(e.message, e.cursor);
}
function T6(e, t) {
	A(() => {
		c6(e), i6("failed");
	}), queueMicrotask(() => l6?.setSelectionRange(t, t));
}
function E6() {
	if (!f6) return;
	let e = f6.projected(), t = f6;
	C6(), $1(e.text), T6("nvim was not answering.", e.cursor), t.dispose();
}
function D6() {
	A(() => {
		c6(null), i6("off");
	}), p6?.focus();
}
function O6() {
	p6 && x6();
}
function k6(e) {
	S6(e);
}
function A6() {
	if (!f6 || !m6) return;
	let e = {
		cols: Math.min(500, m6.cols),
		maxRows: b6()
	};
	(e.cols !== h6.cols || e.maxRows !== h6.maxRows) && (h6 = e, S6({
		t: "resize",
		...e
	}));
}
function j6(e) {
	m6 = e, A6();
}
function M6(e) {
	return l6 = e, p6 = n6(e, {
		state: () => a6(),
		mode: () => f6?.mode() ?? "insert",
		push: S6,
		settle: () => f6?.settle(),
		text: Q1,
		show: $1,
		isAttachment: (e) => H_() && !!P3(e)
	});
}
function N6() {
	p6?.detach(), p6 = void 0;
}
function P6(e, t) {
	u6 = e, d6 = t;
	let n = e.onNvim((e) => f6?.event(e)), r = e.onReconnect(() => f6?.resync()), i = () => {
		f6?.settle() && !f6.save({ base: M0() }) && P0(f6.projected().text);
	};
	window.addEventListener("pagehide", i), window.addEventListener("resize", A6);
	let a = setInterval(() => {
		_6() && !document.hidden && f6?.push({
			t: "resize",
			...h6
		});
	}, 6e5);
	return () => {
		clearInterval(a), n(), r(), window.removeEventListener("pagehide", i), window.removeEventListener("resize", A6);
		let e = f6;
		C6(), e?.dispose(), A(() => {
			i6("off"), c6(null);
		}), u6 = d6 = l6 = void 0, m6 = null;
	};
}
// src/web/conversation/controls/ControlChips.tsx
var F6 = /*#__PURE__*/ W("<span class=ctl-spin aria-hidden=true>"), I6 = /*#__PURE__*/ W("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), L6 = /*#__PURE__*/ W("<span data-testid=mode-chip><span class=ctl-chip-text>"), R6 = /*#__PURE__*/ W("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), z6 = /*#__PURE__*/ W("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), B6 = /*#__PURE__*/ W("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), V6 = /*#__PURE__*/ W("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function H6(e) {
	return U(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return z(Dc, { size: t });
			case "acceptEdits": return z(kc, { size: t });
			case "auto": return z(Ac, { size: t });
			case "bypassPermissions": return z(jc, { size: t });
			default: return z(Oc, { size: t });
		}
	});
}
var U6 = () => $v.mode?.from ?? gy().mode.value, W6 = (e) => e.preventDefault(), G6 = (e, t) => {
	ly()?.kind === e ? uy(null) : Ay(e, t);
};
function K6(e) {
	let t = () => Vv[U6()], n = (t) => e.short ? Vv[t].short : Vv[t].name, r = () => $v.mode ? `${n($v.mode.from)} → ${n($v.mode.to)}` : n(U6()), i = () => gy().mode.switchable === "no";
	return z(V, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = L6(), n = e.firstChild;
				return Y(e, z(H6, { get mode() {
					return U6();
				} }), n), Y(n, r), T((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = U6(), a = Uv.no;
					return r !== n.e && et(e, n.e = r), i !== n.t && K(e, "data-mode", n.t = i), a !== n.a && K(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = I6(), n = e.firstChild;
			return e.$$click = (e) => G6("mode", e.currentTarget), e.$$mousedown = W6, e.$$pointerdown = W6, Y(e, z(H6, { get mode() {
				return U6();
			} }), n), Y(n, r), Y(e, z(V, {
				get when() {
					return $v.mode;
				},
				get fallback() {
					return z(Mc, {});
				},
				get children() {
					return F6();
				}
			}), null), T((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!$v.mode, a = U6(), o = ly()?.kind === "mode", s = $v.mode ? "true" : void 0, c = `Permission mode: ${$v.mode ? `switching from ${Vv[$v.mode.from].name} to ${Vv[$v.mode.to].name}` : t().name}`;
				return r !== n.e && et(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && K(e, "data-mode", n.a = a), o !== n.o && K(e, "aria-expanded", n.o = o), s !== n.i && K(e, "aria-busy", n.i = s), c !== n.n && K(e, "aria-label", n.n = c), n;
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
function q6() {
	let e = () => gy(), t = () => !!e().effort.pending && e().effort.pending !== Gv(e().effort.value), n = () => $v.model !== void 0 || $v.effort !== void 0 || $v.thinking !== void 0;
	return (() => {
		var r = B6(), i = r.firstChild;
		return r.$$click = (e) => G6("model", e.currentTarget), r.$$mousedown = W6, r.$$pointerdown = W6, Y(i, () => Kv(e())), Y(r, z(V, {
			get when() {
				return t();
			},
			get children() {
				var e = R6();
				return Y(e, z(Nc, {})), e;
			}
		}), null), Y(r, z(V, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = z6();
				return Y(e, z(Fc, {})), e;
			}
		}), null), Y(r, z(V, {
			get when() {
				return n();
			},
			get fallback() {
				return z(Mc, {});
			},
			get children() {
				return F6();
			}
		}), null), T((i) => {
			var a = !!n(), o = ly()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${Kv(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && K(r, "aria-expanded", i.t = o), s !== i.a && K(r, "aria-busy", i.a = s), c !== i.o && K(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function J6() {
	let e = () => Vv[U6()];
	return (() => {
		var t = V6(), n = t.firstChild;
		return t.$$click = (e) => G6("mode", e.currentTarget), t.$$mousedown = W6, t.$$pointerdown = W6, Y(n, z(H6, {
			get mode() {
				return U6();
			},
			size: 14
		})), T((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!$v.mode, a = U6(), o = gy().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && et(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && K(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && K(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var Y6 = /*#__PURE__*/ W("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), X6 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span class=stop-word>"), Z6 = (e) => e ? "⌘." : "Ctrl+.";
function Q6(e) {
	let t = (e) => e.preventDefault();
	return z(V, {
		get when() {
			return yy();
		},
		get children() {
			return z(V, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = X6(), r = n.firstChild;
						return n.$$click = () => void wy(), n.$$mousedown = t, Y(n, z(Tc, { size: 14 }), r), Y(r, () => sy() ? "Stopping…" : "Stop"), T((t) => {
							var r = sy(), i = sy() ? "true" : void 0, a = `Stop Claude's turn (${Z6(e.isMac)}). A subagent Claude is waiting for stops with it; background agents keep running.`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && K(n, "aria-busy", t.t = i), a !== t.a && K(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = Y6(), n = e.firstChild;
					return e.$$click = () => void wy(), e.$$mousedown = t, e.$$pointerdown = t, Y(n, z(Tc, { size: 14 })), T((t) => {
						var n = sy(), r = sy() ? "true" : void 0, i = sy() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && K(e, "aria-busy", t.t = r), i !== t.a && K(e, "aria-label", t.a = i), t;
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
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var $6 = /*#__PURE__*/ W("<div class=ctl-backdrop data-testid=ctl-backdrop>"), eb = /*#__PURE__*/ W("<div role=menu tabindex=-1>"), tb = !1, nb = () => Z().querySelector(".composer textarea");
function rb(e, t) {
	tb ? (tb = !1, G0()) : ab(e, t)?.focus();
}
var ib = (e) => [...e.querySelectorAll("[data-item]")];
function ab(e, t) {
	return t?.isConnected ? t : Z().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function ob(e) {
	let t, n = ly()?.anchor, r = (t) => {
		jy(), (t || tb) && rb(e.kind, n);
	}, i = () => {
		if (lr() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = i.width ? i : r, o = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - a.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(a.left - r.left, window.innerWidth - 8 - o - r.left)))}px`;
	};
	if (lr()) {
		let e = nb();
		tb = !!e && document.activeElement === e, tb && e.blur();
	} else tb = !1;
	N(() => {
		i();
		let e = ib(t);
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
		let n = ib(t), i = n.indexOf(document.activeElement), a = (t) => {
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
	return [z(V, {
		get when() {
			return lr();
		},
		get children() {
			var e = $6();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = eb();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? J(r, n) : t = n, Y(n, () => e.children), T((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && et(n, t.e = r), i !== t.t && K(n, "aria-label", t.t = i), a !== t.a && K(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
G(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var sb = /*#__PURE__*/ W("<span class=ctl-opt-check>"), cb = /*#__PURE__*/ W("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), lb = /*#__PURE__*/ W("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), ub = /*#__PURE__*/ W("<div class=ctl-group-title>Permission mode"), db = /*#__PURE__*/ W("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), fb = /*#__PURE__*/ W("<span class=ctl-confirm-session>"), pb = /*#__PURE__*/ W("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function mb(e) {
	let t = () => gy(), n = () => Wv(t(), e.mode, !!$v.mode), r = () => Vv[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = cb(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, K(t, "aria-describedby", a), Y(o, z(H6, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), K(s, "id", a), Y(c, () => r().name), Y(l, () => r().desc), Y(s, z(V, {
			get when() {
				return n().reason ?? (e.unseen ? Uv.unseen : void 0);
			},
			children: (e) => (() => {
				var t = lb();
				return Y(t, e), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return i();
			},
			get children() {
				var e = sb();
				return Y(e, z(Pc, {})), e;
			}
		}), null), T((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && et(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && K(t, "data-testid", a.o = l), u !== a.i && K(t, "aria-checked", a.i = u), d !== a.n && K(t, "aria-disabled", a.n = d), a;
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
function hb() {
	let e = () => gy(), t = () => Hv.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => Hv.filter((e) => !t().includes(e)), r = ly()?.anchor, i = (t) => {
		t === e().mode.value ? (jy(), rb("mode", r)) : zv(t) ? (jy(), fy(t)) : (jy(), rb("mode", r), Ey(t));
	};
	return [
		ub(),
		z(B, {
			get each() {
				return t();
			},
			children: (e) => z(mb, {
				mode: e,
				pick: i
			})
		}),
		z(V, {
			get when() {
				return n().length;
			},
			get children() {
				return [db(), z(B, {
					get each() {
						return n();
					},
					children: (e) => z(mb, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var gb = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function _b(e) {
	let t = dy(), n = Vv[t], r, i, a = (e) => {
		fy(null), rb("mode"), e && Ey(t, !0);
	};
	N(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return P(() => {
		dy() === t && fy(null);
	}), z(yt, {
		get mount() {
			return Z();
		},
		get children() {
			var s = pb(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), Y(l, z(H6, {
				mode: t,
				size: 16
			}), u), Y(l, () => n.name.toLowerCase(), d), Y(f, z(V, {
				get when() {
					return e.title;
				},
				get children() {
					var t = fb();
					return Y(t, () => e.title), t;
				}
			}), null), Y(f, () => gb[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? J(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? J(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), Y(m, () => n.short, null), T(() => et(l, n.cls)), s;
		}
	});
}
G([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var vb = /*#__PURE__*/ W("<span class=ctl-opt-desc>"), yb = /*#__PURE__*/ W("<span class=ctl-opt-reason>"), bb = /*#__PURE__*/ W("<span class=ctl-spin aria-hidden=true>"), xb = /*#__PURE__*/ W("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), Sb = /*#__PURE__*/ W("<span class=ctl-opt-check>"), Cb = /*#__PURE__*/ W("<div class=ctl-group-title id=ctl-g-model>Model"), wb = /*#__PURE__*/ W("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), Tb = /*#__PURE__*/ W("<span class=ctl-group-note> · now "), Eb = /*#__PURE__*/ W("<div class=ctl-group-title id=ctl-g-effort>Effort"), Db = /*#__PURE__*/ W("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), Ob = /*#__PURE__*/ W("<div class=ctl-foot data-testid=model-default-note>"), kb = /*#__PURE__*/ W("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), Ab = /*#__PURE__*/ W("<div class=ctl-group-title>Thinking"), jb = /*#__PURE__*/ W("<span class=ctl-opt-reason data-testid=thinking-locked>"), Mb = /*#__PURE__*/ W("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), Nb = /*#__PURE__*/ W("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function Pb(e) {
	return (() => {
		var t = xb(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, Y(r, () => e.label), Y(n, z(V, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = vb();
				return Y(t, () => e.sub), t;
			}
		}), null), Y(n, z(V, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = yb();
				return Y(t, () => e.reason), t;
			}
		}), null), Y(t, z(V, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return z(V, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = Sb();
						return Y(e, z(Pc, {})), e;
					}
				});
			},
			get children() {
				return bb();
			}
		}), null), T((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && K(t, "data-testid", n.a = a), o !== n.o && K(t, "aria-checked", n.o = o), s !== n.i && K(t, "aria-disabled", n.i = s), c !== n.n && K(t, "aria-busy", n.n = c), n;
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
function Fb() {
	let e = () => gy(), t = () => e().effort.pending && e().effort.pending !== Gv(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		Cb(),
		(() => {
			var t = wb();
			return Y(t, z(B, {
				get each() {
					return e().model.options;
				},
				children: (t) => z(Pb, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return U(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || $v.model !== void 0;
					},
					get reason() {
						return U(() => !!e().model.locked)() ? Uv.locked : void 0;
					},
					get busy() {
						return $v.model === t;
					},
					onPick: () => {
						t !== e().model.value && Dy(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = Eb();
			return r.firstChild, Y(r, z(V, {
				get when() {
					return n();
				},
				get children() {
					var t = Tb();
					return t.firstChild, Y(t, () => String(e().effort.value), null), t;
				}
			}), null), Y(r, z(V, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = kb(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, Y(n, () => Gv(e().effort.value) || "—", r), Y(n, t, i), Y(n, z(Nc, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = Db();
			return Y(n, z(B, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => z(Pb, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return $v.effort !== void 0;
					},
					get busy() {
						return $v.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && Oy(n);
					}
				})
			})), n;
		})(),
		z(V, {
			get when() {
				return e().thinking;
			},
			children: (e) => [Ab(), (() => {
				var t = Mb(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && $v.thinking === void 0 && ky(!e().value);
				}, Y(r, () => e().value ? "on" : "off", null), Y(n, z(V, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = jb();
						return Y(e, () => Uv.locked), e;
					}
				}), null), Y(t, z(V, {
					get when() {
						return $v.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = Nb();
							return T(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return bb();
					}
				}), null), T((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || $v.thinking !== void 0 ? "true" : void 0, o = $v.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && K(t, "aria-checked", n.t = i), a !== n.a && K(t, "aria-disabled", n.a = a), o !== n.o && K(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = Ob();
			return Y(e, qv), e;
		})()
	];
}
G(["click"]);
function Ib(e, t, n = 50) {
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
function Lb(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function Rb(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function zb(e, t = Date.now) {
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
function Bb(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function Vb(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function Hb(e, t, n = !1) {
	let { name: r, dir: i } = Vb(e, n), a = t.replace(/^"/, ""), o = Bb(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = Bb(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function Ub(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function Wb(e, t, n, r, i = !0) {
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
var Gb = (e, t, n) => Wb(e, 0, t, `/${n}`);
function Kb(e, t, n, r, i) {
	return i ? Wb(e, t, n, Ub(r, !0, !0), !1) : Wb(e, t, n, Ub(r));
}
// src/web/conversation/complete/command-source.ts
function qb(e) {
	return {
		kind: "command",
		passive: !1,
		label: "Commands",
		query: (t, n) => {
			e.ensure(n);
		},
		rows: (t) => Ib(e.list(), t.query).map((e) => ({
			kind: "command",
			c: e
		})),
		open: (t) => Ib(e.list(), t.query, 1).length > 0,
		insert: (e, t, n) => Gb(e, t.to, n.c.name),
		announce: (e) => `${e} command${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var Jb = 3e4;
function Yb(e) {
	let t = e.now ?? Date.now, [n, r] = C(null), [i, a] = C(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < Jb;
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
var Xb = /\s/, Zb = /[\p{L}\p{N}_$]/u, Qb = /[./-]/;
function $b(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !Xb.test(e[r]);) r++;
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
		if (r > 0 && !Xb.test(e[r - 1])) continue;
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
	for (; r > 0 && !Xb.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !Xb.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
function e8(e, t) {
	let n = $b(e, t);
	if (n || t < 0 || t > e.length) return n;
	let r = t;
	for (; r > 0 && !Xb.test(e[r - 1]);) r--;
	if (r < t && e[r] === "@") return null;
	if (r < t && e[r] === "/") {
		let n = t;
		for (; n < e.length && !Xb.test(e[n]);) n++;
		if (/\S/.test(e.slice(0, r)) && !e.slice(r + 1, n).includes("/")) return {
			kind: "skill",
			query: e.slice(r + 1, t),
			from: r,
			to: n
		};
	}
	return r8(e, t);
}
function t8(e, t) {
	if (t <= 0) return "";
	let n = e.charCodeAt(t - 1);
	return n >= 56320 && n <= 57343 && t >= 2 ? String.fromCodePoint(e.codePointAt(t - 2)) : e[t - 1];
}
var n8 = (e, t) => t < e.length ? String.fromCodePoint(e.codePointAt(t)) : "";
function r8(e, t) {
	let n = t;
	for (; n < e.length && Qb.test(e[n]);) n++;
	if (Zb.test(n8(e, n))) return null;
	let r = t, i = t;
	for (let t = t8(e, r); t && (Zb.test(t) || Qb.test(t)); t = t8(e, r)) r -= t.length, Zb.test(t) && (i = r);
	let a = e.slice(i, t);
	return [...a].length < 3 ? null : {
		kind: "word",
		query: a,
		from: i,
		to: t
	};
}
var i8 = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from;
// src/web/conversation/complete/file-source.ts
function a8(e) {
	let t = Yb({ transport: e }), n = null, r = (e) => {
		let n = t.result();
		if (!n) return [];
		if (e === n.q || !e.startsWith(n.q)) return n.items;
		let r = n.items.filter((t) => Bb(t.path, e));
		return r.length ? r : n.items;
	};
	return {
		kind: "file",
		passive: !1,
		label: "Files",
		empty: "No files match",
		query(e, r) {
			let i = r ? null : n;
			n = e, i8(i, e) || t.clear(), i && i.query === e.query && i.from === e.from || t.query(e.query);
		},
		rows: (e) => r(e.query).map((e) => ({
			kind: "file",
			item: e
		})),
		open: () => !!t.result() && !t.unavailable(),
		insert(e, t, n) {
			let { item: r } = n;
			return Kb(e, t.from, t.to, r.path, r.dir);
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
function o8(e, t, n, r) {
	return e === "Escape" ? "close" : n && !r ? e === "Tab" && !t ? "next" : null : e === "ArrowDown" ? "next" : e === "ArrowUp" ? "prev" : e === "Enter" ? t ? null : "choose" : e === "Tab" ? n ? t ? "prev" : "next" : t ? null : "choose" : null;
}
// src/web/conversation/complete/source.ts
var s8 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
// src/web/conversation/complete/skill-source.ts
function c8(e) {
	let t = (t) => {
		let n = t.toLowerCase();
		return Ib(e.list().filter((e) => e.source !== "builtin" && e.name.toLowerCase().includes(n)), t);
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
		insert: (e, t, n) => Wb(e, t.from, t.to, `/${n.c.name}`),
		announce: (e) => `${e} skill${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var l8 = /[_$./-]/, u8 = /\p{Lu}/u;
function d8(e) {
	let t = new Intl.Collator();
	return e.map((e) => {
		let t = [];
		for (let n = 1; n < e.length; n++) !l8.test(e[n]) && (l8.test(e[n - 1]) || u8.test(e[n])) && t.push(n);
		return {
			word: e,
			lower: e.toLowerCase(),
			parts: t
		};
	}).sort((e, n) => e.word.length - n.word.length || t.compare(e.word, n.word));
}
var f8 = (e, t) => Array.from({ length: t }, (t, n) => e + n);
function p8(e, t) {
	if (e[0] !== t[0]) return null;
	let n = [0];
	for (let r = 1, i = 1; r < t.length; r++, i++) {
		if (i = e.indexOf(t[r], i), i < 0) return null;
		n.push(i);
	}
	return n;
}
function m8(e, t, n = 10) {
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
				marks: f8(0, r.length)
			}), a.length === n) break;
			continue;
		}
		if (o.length === n) continue;
		let e = i.parts.find((e) => i.lower.startsWith(r, e));
		if (e !== void 0) {
			o.push({
				word: i.word,
				marks: f8(e, r.length)
			});
			continue;
		}
		if (s.length === n) continue;
		let l = i.lower.indexOf(r);
		if (l >= 0) {
			s.push({
				word: i.word,
				marks: f8(l, r.length)
			});
			continue;
		}
		if (c.length === n) continue;
		let u = p8(i.lower, r);
		u && c.push({
			word: i.word,
			marks: u
		});
	}
	return i.flat().slice(0, n);
}
function h8(e, t = Date.now) {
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
				i = e.headers.get("etag") ?? (n.rev ? `"${n.rev}"` : ""), r(d8(Array.isArray(n.words) ? n.words : []));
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
			rows: m8(t, e.query).map((e) => ({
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
		insert: (e, t, n) => Wb(e, t.from, t.to, n.word, !1),
		announce: (e) => `${e} word${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset() {
			f++, i = "", a = -1e400, o = -1e400, s = !1, c = !1, l = !1, u = 0, d = 0, r([]);
		}
	};
}
// src/web/conversation/complete/state.ts
var g8, _8 = zb(() => g8), v8 = h8(() => g8), y8 = {
	command: qb(_8),
	file: a8(() => g8),
	skill: c8(_8),
	word: v8
}, b8 = (e) => e ? y8[e.kind] : void 0, x8 = () => {
	for (let e of Object.values(y8)) e.cancel();
}, S8 = 8, [C8, w8] = C(null), [T8, E8] = C(null), [D8, O8] = C(0), k8 = !1;
function A8(e) {
	k8 = !0, O8(e);
}
var j8 = () => !1;
function M8(e, t = () => !1) {
	g8 = e, j8 = t;
}
function N8() {
	if (F8()) for (let e of Object.values(y8)) e.focus?.();
}
var P8 = () => v8.changed(), F8 = () => _y(), { rows: I8, open: L8 } = x(() => {
	let e = D(() => {
		let e = C8(), t = e && F8() ? b8(e)?.rows(e) ?? [] : [];
		return e?.kind === "word" && j8() ? t.slice(0, S8) : t;
	}), t = D(() => {
		let e = C8();
		return !e || !F8() || i8(e, T8()) ? !1 : !!b8(e)?.open(e);
	});
	return w((t) => {
		let n = e(), r = C8();
		return j(() => {
			let e = D8(), i = e >= 0 ? t.rows[e] : void 0;
			if (!k8 || !i || !r || !t.w || !i8(r, t.w) || r.query !== t.w.query) return;
			let a = n.findIndex((e) => s8(e) === s8(i));
			a < 0 && (k8 = !1), a !== e && O8(a >= 0 ? a : B8() ? -1 : 0);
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
}), R8 = L8, z8 = () => C8()?.kind ?? null;
function B8() {
	return !!b8(C8())?.passive;
}
var V8 = () => b8(C8())?.label, H8 = () => b8(C8())?.empty, U8 = () => {
	let e = C8();
	return e ? b8(e)?.foot?.(e) : void 0;
}, W8 = () => C8()?.kind === "file" ? C8().query : "", G8 = () => D8() >= 0 && D8() < I8().length, K8 = () => L8() && (!B8() || G8()) ? D8() : void 0, q8 = () => B8() && !G8();
function J8(e, t) {
	let n = t === null || !F8() ? null : e8(e, t), r = b8(n), i = r ? n : null, a = C8();
	!i || !r ? (A(() => {
		w8(null), E8(null);
	}), x8()) : (A(() => {
		i8(i, T8()) || E8(null), (!a || a.kind !== i.kind || a.query !== i.query || r.passive && a.from !== i.from) && (k8 = !1, O8(r.passive ? -1 : 0)), w8(i);
	}), i8(i, T8()) || r.query(i, !a || a.kind !== i.kind));
}
function Y8(e) {
	if (!F8()) return null;
	let t = Rb(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (_8.ensure(), _8.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	_8.ensure();
	let n = _8.find(t);
	return n ? {
		name: t,
		entry: n
	} : _8.loaded() ? { name: t } : null;
}
function X8(e) {
	let t = I8().length;
	t && (k8 = !0, O8((n) => n < 0 ? e > 0 ? 0 : t - 1 : (n + e + t) % t));
}
function Z8() {
	E8(C8()), x8();
}
function Q8(e, t) {
	if (!L8()) return null;
	let n = o8(e, t, B8(), G8());
	return n === "next" || n === "prev" ? X8(n === "next" ? 1 : -1) : n === "close" && Z8(), n;
}
function $8(e, t = D8()) {
	let n = C8(), r = I8()[t];
	if (n && r) return b8(n)?.insert(e, n, r);
}
function ex() {
	return L8() ? b8(C8())?.announce(I8().length) ?? "" : "";
}
function tx() {
	A(() => {
		w8(null), E8(null), O8(0);
	}), k8 = !1;
	for (let e of Object.values(y8)) e.reset();
	_8.reset(), g8 = void 0;
}
Ny(tx);
// src/web/conversation/complete/CompleteList.tsx
var nx = /*#__PURE__*/ W("<b class=cl-mark>"), rx = /*#__PURE__*/ W("<span class=cl-name data-testid=cl-name>"), ix = /*#__PURE__*/ W("<span class=cl-dir data-testid=cl-dir><bdi>"), ax = /*#__PURE__*/ W("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), ox = /*#__PURE__*/ W("<span class=cl-name data-testid=cl-name>/"), sx = /*#__PURE__*/ W("<span class=cl-desc data-testid=cl-desc>"), cx = /*#__PURE__*/ W("<span class=cl-tag data-testid=cl-source>"), lx = /*#__PURE__*/ W("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), ux = /*#__PURE__*/ W("<div role=option class=cl-row data-testid=complete-row>"), dx = /*#__PURE__*/ W("<div class=cl-empty data-testid=complete-empty>"), fx = /*#__PURE__*/ W("<div class=cl-foot data-testid=complete-truncated>"), px = /*#__PURE__*/ W("<div class=sr-only aria-live=polite data-testid=complete-live>"), mx = "cl-list", hx = (e) => `cl-opt-${e}`, gx = {
	desktop: 32,
	phone: 44
}, _x = {
	desktop: 8,
	phone: 4.5
}, vx = 640;
function yx(e) {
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
	return z(B, {
		get each() {
			return t();
		},
		children: (e) => e.m ? (() => {
			var t = nx();
			return Y(t, () => e.t), t;
		})() : U(() => e.t)
	});
}
function bx(e) {
	let t = () => Hb(e.item.path, W8(), e.item.dir);
	return [
		(() => {
			var e = rx();
			return Y(e, z(yx, {
				get text() {
					return t().name;
				},
				get at() {
					return t().nameMarks;
				}
			})), e;
		})(),
		z(V, {
			get when() {
				return t().dir;
			},
			get children() {
				var e = ix();
				return Y(e.firstChild, z(yx, {
					get text() {
						return t().dir;
					},
					get at() {
						return t().dirMarks;
					}
				})), e;
			}
		}),
		z(V, {
			get when() {
				return e.item.edited;
			},
			get children() {
				return ax();
			}
		})
	];
}
var xx = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
function Sx(e) {
	if (e.kind === "word") return e.word;
	if (e.kind === "command") return `/${e.c.name}, ${e.c.description}${Lb(e.c) ? `, ${Lb(e.c)}` : ""}`;
	let { path: t, dir: n, edited: r } = e.item;
	return `${t}${n ? "/" : ""}${n ? ", folder" : ""}${r ? ", edited" : ""}`;
}
function Cx(e) {
	let t = e.row;
	return t.kind === "word" ? (() => {
		var e = rx();
		return Y(e, z(yx, {
			get text() {
				return t.word;
			},
			get at() {
				return t.marks;
			}
		})), e;
	})() : t.kind === "file" ? z(bx, { get item() {
		return t.item;
	} }) : [
		(() => {
			var e = ox();
			return e.firstChild, Y(e, () => t.c.name, null), e;
		})(),
		(() => {
			var e = sx();
			return Y(e, () => t.c.description), e;
		})(),
		z(V, {
			get when() {
				return Lb(t.c);
			},
			get children() {
				var e = cx();
				return Y(e, () => Lb(t.c)), e;
			}
		})
	];
}
function wx(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, vx))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - Yi() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(gx[s], Math.min(gx[s] * _x[s] + 8, o))}px`;
	};
	N(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), P(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), E(() => {
		let e = D8();
		R8() && (e < 0 ? (I8(), t.scrollTop = 0) : queueMicrotask(() => t?.querySelector(`#${hx(e)}`)?.scrollIntoView({ block: "nearest" })));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = lx();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? J(r, n) : t = n, Y(n, z(B, {
			get each() {
				return I8();
			},
			children: (t, n) => (() => {
				var r = ux();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => {
					B8() || A8(n());
				}), r.$$mousedown = i, r.$$pointerdown = i, Y(r, z(Cx, { row: t })), T((e) => {
					var i = hx(n()), a = D8() === n(), o = !!(t.kind === "file" && t.item.dir), s = D8() === n() ? "true" : "false", c = xx(t), l = Sx(t);
					return i !== e.e && K(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && K(r, "aria-selected", e.o = s), c !== e.i && K(r, "data-value", e.i = c), l !== e.n && K(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), Y(n, z(V, {
			get when() {
				return U(() => !I8().length)() && H8();
			},
			children: (e) => (() => {
				var t = dx();
				return Y(t, e), t;
			})()
		}), null), Y(n, z(V, {
			get when() {
				return U8();
			},
			children: (e) => (() => {
				var t = fx();
				return Y(t, e), t;
			})()
		}), null), T((e) => {
			var t = z8() === "file", r = z8() === "word", i = !!B8(), a = V8();
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && n.classList.toggle("cl-words", e.t = r), i !== e.a && n.classList.toggle("cl-passive", e.a = i), a !== e.o && K(n, "aria-label", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function Tx() {
	return (() => {
		var e = px();
		return Y(e, ex), e;
	})();
}
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/WordChips.tsx
var Ex = /*#__PURE__*/ W("<div class=word-chips role=listbox aria-orientation=horizontal data-testid=word-chips>"), Dx = /*#__PURE__*/ W("<div role=option class=wc-chip data-testid=word-chip><span class=wc-text>"), Ox = 6;
function kx(e) {
	let t, n = D(() => I8().map(s8).join("\n"));
	E(() => {
		n(), t.scrollLeft = 0;
	}), E(() => {
		let e = D8();
		n(), e < 0 || queueMicrotask(() => {
			let n = t.querySelector(`#${hx(e)}`);
			n && (n.offsetLeft - Ox < t.scrollLeft ? t.scrollLeft = n.offsetLeft - Ox : n.offsetLeft + n.offsetWidth + Ox > t.scrollLeft + t.clientWidth && (t.scrollLeft = n.offsetLeft + n.offsetWidth + Ox - t.clientWidth));
		});
	});
	let r = (e) => e.preventDefault();
	return (() => {
		var n = Ex();
		n.$$mousedown = r, n.$$pointerdown = r;
		var i = t;
		return typeof i == "function" ? J(i, n) : t = n, K(n, "id", mx), Y(n, z(B, {
			get each() {
				return I8();
			},
			children: (t, n) => (() => {
				var r = Dx(), i = r.firstChild;
				return r.$$click = () => e.onChoose(t.word), Y(i, z(yx, {
					get text() {
						return t.word;
					},
					get at() {
						return t.marks;
					}
				})), T((e) => {
					var i = hx(n()), a = D8() === n(), o = D8() === n() ? "true" : "false", s = t.word, c = t.word;
					return i !== e.e && K(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && K(r, "aria-selected", e.a = o), s !== e.o && K(r, "aria-label", e.o = s), c !== e.i && K(r, "data-value", e.i = c), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0
				}), r;
			})()
		})), T(() => K(n, "aria-label", V8())), n;
	})();
}
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/compose-tap.ts
function Ax({ before: e, edit: t, from: n, typed: r }, i, a) {
	let { text: o, caret: s } = t;
	return i === o ? !1 : i === e || [r, a].some((e) => !!e && (i === o.slice(0, s) + e + o.slice(s) || i === o.slice(0, n) + e + o.slice(n + e.length)));
}
function jx() {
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
			return t = null, i && Ax(i, n, r) ? i.edit : void 0;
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
var Mx = /*#__PURE__*/ W("<span class=atc-pct>%"), Nx = /*#__PURE__*/ W("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), Px = /*#__PURE__*/ W("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), Fx = /*#__PURE__*/ W("<img class=atc-img alt>"), Ix = /*#__PURE__*/ W("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), Lx = /*#__PURE__*/ W("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), Rx = /*#__PURE__*/ W("<span class=atc-bar><span>"), zx = /*#__PURE__*/ W("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), Bx = /*#__PURE__*/ W("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), Vx = /*#__PURE__*/ W("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), Hx = (e) => e.preventDefault();
function Ux(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = Nx(), r = n.firstChild.firstChild.nextSibling;
		return Y(n, z(V, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = Mx();
				return Y(t, () => S1(e.c), t.firstChild), t;
			}
		}), null), T((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - S1(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && K(r, "stroke-dasharray", i.t = o), s !== i.a && K(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function Wx(e) {
	let t = Dt(), [n, r] = C(0), i, a = D(() => Math.max(0, Math.min(n(), C_().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = C_()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		m1(n.key), r && queueMicrotask(() => {
			C_().length ? s(t < C_().length ? t : C_().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : C_().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => C_().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		Gm({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = Px();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? J(t, e) : i = e, Y(e, z(B, {
			get each() {
				return C_();
			},
			children: (e, t) => {
				let n = () => om(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = Lx(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = Hx, Y(s, z(V, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = zx(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return Y(t, z(zc, { get kind() {
									return e.kind;
								} }), r), Y(a, () => n().head), Y(s, () => n().tail), Y(c, () => am(e), l), Y(c, () => im(e.size), null), Y(t, z(V, {
									get when() {
										return o();
									},
									get children() {
										var t = Rx(), n = t.firstChild;
										return T((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? S1(e) : 30}%`;
											return i !== r.e && t.classList.toggle("spin", r.e = i), a !== r.t && rt(n, "width", r.t = a), r;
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
								var t = Fx();
								return K(t, "draggable", !1), T(() => K(t, "src", e.thumb)), t;
							})(), z(V, {
								get when() {
									return o();
								},
								get children() {
									return z(Ux, { c: e });
								}
							})];
						}
					})), Y(a, z(V, {
						get when() {
							return U(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = Ix();
							return t.$$click = () => f1(e.key), t.$$mousedown = Hx, Y(t, z(Lc, { get size() {
								return e.thumb ? 18 : 14;
							} })), T((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && K(t, "tabindex", n.e = r), a !== n.t && K(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = Hx, Y(l, z(Rc, {})), T((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${sm(e)}, ${x1(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
						return t.e = tt(a, n, t.e), r !== t.t && K(a, "data-state", t.t = r), o !== t.a && K(a, "data-name", t.a = o), c !== t.o && K(s, "tabindex", t.o = c), u !== t.i && K(s, "aria-label", t.i = u), d !== t.n && K(s, "title", t.n = d), f !== t.s && K(l, "tabindex", t.s = f), p !== t.h && K(l, "aria-label", t.h = p), t;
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
function Gx() {
	let e = () => C_().filter((e) => e.state === "failed");
	return [z(B, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = Bx();
			return Y(t, () => e.name, t.firstChild), Y(t, () => e.reason, null), t;
		})()
	}), z(B, {
		get each() {
			return w_();
		},
		children: (e) => (() => {
			var t = Vx();
			return Y(t, e), t;
		})()
	})];
}
G([
	"keydown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachButton.tsx
var Kx = /*#__PURE__*/ W("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), qx = (e) => e.preventDefault(), Jx = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function Yx(e) {
	let t;
	return (() => {
		var n = Kx(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = qx, Y(r, z(Ic, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && c1(t);
		});
		var a = t;
		return typeof a == "function" ? J(a, i) : t = i, T(() => K(i, "accept", e.phone ? Jx : void 0)), n;
	})();
}
G(["mousedown", "click"]);
// src/web/conversation/composer-shown.ts
var Xx = () => C0() || _y() || yy(), Zx = 3e4;
function Qx(e = {}) {
	let t = e.doc ?? (typeof document < "u" ? document : void 0), n = e.setInterval ?? ((e, t) => setInterval(e, t)), r = e.clearInterval ?? ((e) => clearInterval(e)), i = e.now ?? (() => Date.now()), [a, o] = C(i()), s, c = 0, l = () => o(i()), u = () => {
		s === void 0 && !t?.hidden && (s = n(l, Zx));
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
var $x;
function e5() {
	return $x ??= Qx(), I() && P($x.use()), $x.now;
}
// src/web/conversation/status/Meter.tsx
var t5 = /*#__PURE__*/ W("<span class=meter-own>"), n5 = /*#__PURE__*/ W("<span><span class=meter-fill>");
function r5(e) {
	let t = () => Math.min(100, Math.max(0, e.value || 0)), n = () => e.own && e.own > 0 ? Math.min(t(), e.own) : 0;
	return (() => {
		var r = n5(), i = r.firstChild;
		return it(r, Pe({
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
		} : { "aria-hidden": "true" }), !1, !0), Y(i, z(V, {
			get when() {
				return n() > 0;
			},
			get children() {
				var r = t5();
				return T((i) => {
					var a = e.testid ? `${e.testid}-own` : void 0, o = `${n() / t() * 100}%`;
					return a !== i.e && K(r, "data-testid", i.e = a), o !== i.t && rt(r, "width", i.t = o), i;
				}, {
					e: void 0,
					t: void 0
				}), r;
			}
		})), T((n) => {
			var r = e.testid ? `${e.testid}-fill` : void 0, a = `${t()}%`, o = String(Math.max(t(), .01)), s = t() > 0 ? void 0 : "hidden";
			return r !== n.e && K(i, "data-testid", n.e = r), a !== n.t && rt(i, "width", n.t = a), o !== n.a && rt(i, "--v", n.a = o), s !== n.o && rt(i, "visibility", n.o = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
// src/web/conversation/status/StatusDetails.tsx
var i5 = /*#__PURE__*/ W("<dt>"), a5 = /*#__PURE__*/ W("<dd>"), o5 = /*#__PURE__*/ W("<span class=st-quiet>· "), s5 = /*#__PURE__*/ W("<code class=st-sel>"), c5 = /*#__PURE__*/ W("<span>"), l5 = /*#__PURE__*/ W("<dl>"), u5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Limits><h3>Limits"), d5 = /*#__PURE__*/ W("<p class=st-note>Part of it was priced at another model's rates."), f5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Cost><h3>Cost</h3><dl>"), p5 = /*#__PURE__*/ W("<span class=st-sel>"), m5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Account><h3>Account</h3><dl>"), h5 = /*#__PURE__*/ W("<span class=\"st-sel st-path\">"), g5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Worktree><h3>Worktree</h3><dl>"), _5 = /*#__PURE__*/ W("<div class=st-details data-testid=status-details-body><section class=st-sec aria-label=Model><h3>Model <span class=st-sub>last request</span></h3><dl></dl></section><section class=st-sec aria-label=Context><h3>Context</h3><dl></dl></section><p class=st-asof-line data-testid=status-d-asof>Figures as of "), v5 = /*#__PURE__*/ W("<div class=st-limit><dl>");
function y5(e) {
	return [(() => {
		var t = i5();
		return Y(t, () => e.label), t;
	})(), (() => {
		var t = a5();
		return Y(t, () => e.children), T((n) => {
			var r = e.testid, i = !!e.muted;
			return r !== n.e && K(t, "data-testid", n.e = r), i !== n.t && t.classList.toggle("muted", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})()];
}
function b5(e) {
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
		var e = _5(), r = e.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling, o = a.firstChild.nextSibling, s = a.nextSibling;
		return s.firstChild, Y(i, z(y5, {
			label: "Model",
			testid: "status-d-model",
			get children() {
				return [U(() => t().model.name), z(V, {
					get when() {
						return n();
					},
					get children() {
						return [" ", (() => {
							var e = o5();
							return e.firstChild, Y(e, n, null), e;
						})()];
					}
				})];
			}
		}), null), Y(i, z(y5, {
			label: "Id",
			get children() {
				var e = s5();
				return Y(e, () => t().modelId), e;
			}
		}), null), Y(a, z(r5, {
			kind: "context",
			wide: !0,
			get value() {
				return t().context.value;
			},
			label: "Context",
			testid: "status-d-context-meter",
			get valueText() {
				return U(() => !!t().context.known)() ? `${t().context.text} of ${t().context.acOff ? "the model window" : "the auto-compact point"}` : "not known yet";
			}
		}), o), Y(o, z(y5, {
			label: "Used",
			testid: "status-d-context",
			get children() {
				return [(() => {
					var e = c5();
					return Y(e, () => t().context.text), T(() => et(e, `st-pct${t().context.known ? ` tone-${t().context.tone}` : ""}`)), e;
				})(), U(() => U(() => !!t().context.used)() ? ` · ${t().context.used}` : " · no reading yet")];
			}
		}), null), Y(o, z(y5, {
			label: "Auto-compact",
			testid: "status-d-compact",
			get children() {
				return [
					U(() => U(() => !!t().context.acOff)() ? "off" : t().context.compactsAt),
					" · ",
					U(() => t().context.window)
				];
			}
		}), null), Y(o, z(y5, {
			label: "Model",
			testid: "status-d-model-window",
			get children() {
				return t().context.modelWindow;
			}
		}), null), Y(e, z(V, {
			get when() {
				return t().limits.length || t().others.length;
			},
			get children() {
				var e = u5();
				return e.firstChild, Y(e, z(ze, {
					get each() {
						return t().limits;
					},
					children: (e) => (() => {
						var t = v5(), n = t.firstChild;
						return Y(t, z(r5, {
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
								return U(() => !!e().reset)() ? "reset" : `${e().text}${e().share ? `, this session ${e().share}` : ""}`;
							}
						}), n), Y(n, z(y5, {
							get label() {
								return e().long;
							},
							get children() {
								return e().text;
							}
						}), null), Y(n, z(V, {
							get when() {
								return !e().reset;
							},
							get children() {
								return z(y5, {
									label: "This session",
									get testid() {
										return `status-d-${e().kind}-share`;
									},
									get children() {
										return e().share || "not known yet";
									}
								});
							}
						}), null), Y(n, z(V, {
							get when() {
								return e().left;
							},
							get children() {
								return z(y5, {
									label: "Resets",
									get children() {
										return [
											U(() => e().resetsAt),
											" (in ",
											U(() => e().left),
											")"
										];
									}
								});
							}
						}), null), Y(n, z(y5, {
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
							return r !== n.e && t.classList.toggle("muted", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
						}, {
							e: void 0,
							t: void 0
						}), t;
					})()
				}), null), Y(e, z(V, {
					get when() {
						return t().others.length;
					},
					get children() {
						var e = l5();
						return Y(e, z(B, {
							get each() {
								return t().others;
							},
							children: (e) => z(y5, {
								get label() {
									return e.kind;
								},
								get muted() {
									return e.muted;
								},
								get children() {
									return [
										U(() => e.text),
										" · read ",
										U(() => e.read)
									];
								}
							})
						})), e;
					}
				}), null), e;
			}
		}), s), Y(e, z(V, {
			get when() {
				return t().cost;
			},
			get children() {
				var e = f5();
				return Y(e.firstChild.nextSibling, z(y5, {
					label: "Estimate",
					testid: "status-d-cost",
					get children() {
						return t().cost.text;
					}
				})), Y(e, z(V, {
					get when() {
						return t().cost.partly;
					},
					get children() {
						return d5();
					}
				}), null), e;
			}
		}), s), Y(e, z(V, {
			get when() {
				return t().email;
			},
			get children() {
				var e = m5();
				return Y(e.firstChild.nextSibling, z(y5, {
					label: "Email",
					testid: "status-d-email",
					get children() {
						var e = p5();
						return Y(e, () => t().email), e;
					}
				})), e;
			}
		}), s), Y(e, z(V, {
			get when() {
				return t().worktree;
			},
			get children() {
				var e = g5(), n = e.firstChild.nextSibling;
				return Y(n, z(y5, {
					label: "Name",
					testid: "status-d-wt-name",
					get children() {
						return t().worktree.name;
					}
				}), null), Y(n, z(y5, {
					label: "Path",
					testid: "status-d-wt-path",
					get children() {
						var e = h5();
						return Y(e, () => t().worktree.path), e;
					}
				}), null), Y(n, z(y5, {
					label: "Branch",
					testid: "status-d-wt-branch",
					get children() {
						return t().worktree.branch ?? "detached";
					}
				}), null), e;
			}
		}), s), Y(s, () => t().asOf, null), e;
	})();
}
// src/web/conversation/status/StatusPanel.tsx
var x5 = /*#__PURE__*/ W("<div class=\"sheet-backdrop st-backdrop\"data-testid=status-backdrop>"), S5 = /*#__PURE__*/ W("<div class=st-handle data-testid=status-handle><span>"), C5 = /*#__PURE__*/ W("<div id=status-details role=dialog aria-label=\"Session status details\"tabindex=-1 data-testid=status-details><div class=st-head><h2>Session status</h2><button type=button class=\"btn st-close\"data-testid=status-close aria-label=\"Close the status details\">×"), w5 = "status-details", T5 = 48;
function E5(e) {
	let t = or()() === "phone", n, r = document.activeElement, i = () => Mn(!1), a = () => {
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
		s = void 0, n.style.transform = "", t > T5 && i();
	};
	return z(yt, {
		get mount() {
			return Z();
		},
		get children() {
			return [z(V, {
				when: t,
				get children() {
					var e = x5();
					return e.$$click = i, e;
				}
			}), (() => {
				var r = C5(), a = r.firstChild, s = a.firstChild.nextSibling;
				r.$$keydown = o;
				var d = n;
				return typeof d == "function" ? J(d, r) : n = r, et(r, t ? "status-sheet" : "status-pop"), Y(r, z(V, {
					when: t,
					get children() {
						var e = S5();
						return e.addEventListener("touchcancel", u), e.$$touchend = u, e.$$touchmove = l, e.$$touchstart = c, e;
					}
				}), a), s.$$click = i, Y(r, z(b5, { get view() {
					return e.view;
				} }), null), r;
			})()];
		}
	});
}
G([
	"click",
	"keydown",
	"touchstart",
	"touchmove",
	"touchend"
]);
// src/web/conversation/status/format.ts
var D5 = 6e4, O5 = 60 * D5, k5 = 24 * O5, A5 = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], j5 = [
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
], M5 = (e) => e.toFixed(1).replace(/\.0$/, "");
function N5(e) {
	let t = Math.max(0, Math.round(e));
	return t < 1e3 ? String(t) : t < 1e4 ? `${M5(t / 1e3)}K` : Math.round(t / 1e3) < 1e3 ? `${Math.round(t / 1e3)}K` : `${M5(t / 1e6)}M`;
}
var P5 = (e) => e >= 1e6 && e % 1e6 == 0 ? `${e / 1e6}M` : `${Math.floor(e / 1e3)}K`, F5 = (e) => e === void 0 || !Number.isFinite(e) ? "—" : `${Math.min(100, Math.max(0, Math.floor(e)))}%`, I5 = (e) => `${Math.max(0, Math.floor(e))}%`;
function L5(e) {
	if (e == null || !Number.isFinite(e)) return "";
	let t = Math.max(0, e);
	return t < 10 ? `${t.toFixed(1)}%` : `${Math.round(t)}%`;
}
var R5 = (e) => `≈ $${e.usd.toFixed(2)}${e.hasUnknownPrice ? "+" : ""}`;
function z5(e, t) {
	let n = (typeof e == "number" ? e : Date.parse(e)) - t;
	return !Number.isFinite(n) || n <= 0 ? "reset" : n >= k5 ? `${Math.floor(n / k5)}d ${Math.floor(n % k5 / O5)}h` : n >= O5 ? `${Math.floor(n / O5)}h ${Math.floor(n % O5 / D5)}m` : n >= D5 ? `${Math.floor(n / D5)}m` : "<1m";
}
function B5(e, t) {
	let n = z5(e, t);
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
var V5 = (e) => String(e).padStart(2, "0"), H5 = (e) => `${V5(e.getHours())}:${V5(e.getMinutes())}`, U5 = (e) => {
	let t = new Date(e);
	return t.setHours(0, 0, 0, 0), t.getTime();
}, W5 = (e, t) => Math.round((U5(t) - U5(e)) / k5);
function G5(e, t) {
	let n = typeof e == "number" ? e : Date.parse(e), r = new Date(n), i = -W5(n, t);
	return i === 0 ? H5(r) : i > 0 && i < 7 ? `${A5[r.getDay()]} ${H5(r)}` : `${j5[r.getMonth()]} ${r.getDate()} ${H5(r)}`;
}
function K5(e, t) {
	let n = new Date(e), r = W5(e, t);
	return r <= 0 ? H5(n) : r === 1 ? `yesterday ${H5(n)}` : `${j5[n.getMonth()]} ${n.getDate()} ${H5(n)}`;
}
function q5(e, t) {
	let n = t - e;
	return n < D5 ? "just now" : n < O5 ? `${Math.floor(n / D5)}m ago` : W5(e, t) <= 0 ? `${Math.floor(n / O5)}h ago` : K5(e, t);
}
var J5 = (e) => {
	let t = String(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
};
function Y5(e) {
	let t = e.compact.enabled ? e.compact.window : e.context.window;
	return {
		name: e.model.name || e.model.id,
		thinking: e.thinking === !0,
		fast: e.fast === !0,
		...e.effort !== void 0 && e.effort !== "" ? { effort: J5(e.effort) } : {},
		...t > 0 ? { window: P5(t) } : {}
	};
}
function X5(e) {
	if (e === void 0 || !Number.isFinite(e)) return "ok";
	let t = Math.ceil(Math.min(100, Math.max(0, Math.floor(e))) / 10);
	return t <= 2 ? "ok" : t <= 4 ? "warn" : t <= 7 ? "hot" : "crit";
}
// src/web/conversation/status/view.ts
var Z5 = 9e5, Q5 = {
	five_hour: {
		short: "5h",
		long: "5-hour limit"
	},
	seven_day: {
		short: "wk",
		long: "Weekly limit"
	}
}, $5 = (e) => e in Q5;
function e7(e) {
	let t = !e.compact.enabled || e.compact.threshold === null, n = t ? e.context.window : e.compact.threshold, r = e.context.fill !== void 0 && Number.isFinite(e.context.fill), i = r ? Math.min(100, Math.max(0, e.context.fill)) : 0, a = e.context.tokens === void 0 ? void 0 : `${N5(e.context.tokens)} of ${N5(n)} tokens`, o = t ? void 0 : `compacts at ${N5(e.compact.threshold)}`, s = a ? t ? `${a}; auto-compact off` : `${a}; ${o}` : "No context reading yet";
	return {
		text: F5(e.context.fill),
		value: i,
		known: r,
		tone: X5(e.context.fill),
		acOff: t,
		title: s,
		used: a,
		compactsAt: o,
		window: `window ${P5(t ? e.context.window : e.compact.window)}`,
		modelWindow: `model window ${N5(e.context.window)}`
	};
}
function t7(e, t) {
	let n = Q5[e.kind], r = !!e.resetsAt && z5(e.resetsAt, t) === "reset", i = r ? 0 : Math.min(100, Math.max(0, e.percentUsed)), a = typeof e.share == "number" && Number.isFinite(e.share), o = !r && a && e.share > 0 ? Math.min(i, e.share) : void 0, s = e.resetsAt && !r ? z5(e.resetsAt, t) : void 0, c = r ? "reset" : I5(e.percentUsed), l = !r && t - e.readAt > 9e5, u = q5(e.readAt, t), d = r ? "" : L5(e.share), f = r ? `${n.long}: the window has reset` : `${n.long} ${c}${d ? `, this session ${d}` : ""}${s ? `; resets ${G5(e.resetsAt, t)} (in ${s})` : ""}; read ${u}`;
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
			resetsAt: G5(e.resetsAt, t)
		} : {},
		read: u,
		muted: l,
		title: f
	};
}
function n7(e, t, n) {
	let r = e7(e), i = [], a = [];
	for (let n of Object.keys(Q5)) {
		let r = e.limits.find((e) => e.kind === n);
		r && i.push(t7(r, t));
	}
	for (let n of e.limits) $5(n.kind) || a.push({
		kind: n.kind,
		text: I5(n.percentUsed),
		read: q5(n.readAt, t),
		muted: t - n.readAt > Z5
	});
	let o = e.cost ? {
		text: R5(e.cost),
		partly: !!e.cost.hasUnknownPrice
	} : void 0, s = Y5(e), c = !n && t - e.at > 9e5, l = K5(e.at, t), u = [`${s.name}${s.effort ? `, ${s.effort}` : ""}.`];
	u.push(r.known ? `Context ${r.text} of ${r.acOff ? "the model window, auto-compact off" : "the auto-compact point"}.` : "Context not known yet.");
	for (let n of i) u.push(n.reset ? `${n.long} has reset.` : `${n.long} ${n.text}${n.share ? `, this session ${n.share}` : ""}${n.countdown ? `, resets in ${B5(e.limits.find((e) => e.kind === n.kind).resetsAt, t)}` : ""}.`);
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
function r7() {
	let e;
	return { next(t, n) {
		let r = n7(t, n, !0), i = /* @__PURE__ */ new Map(), a = [];
		i.set("context", r.context.known && r.context.value >= 90);
		for (let e of r.limits) i.set(e.kind, !e.reset && e.value >= 90);
		if (e) {
			i.get("context") && !e.get("context") && a.push(`Context at ${r.context.text} of ${r.context.acOff ? "the model window" : "the auto-compact point"}`);
			for (let o of r.limits) {
				if (!i.get(o.kind) || e.get(o.kind)) continue;
				let r = t.limits.find((e) => e.kind === o.kind);
				a.push(`${o.long} at ${o.text}${r.resetsAt ? `, resets in ${B5(r.resetsAt, n)}` : ""}`);
			}
		}
		return e = i, a.length ? a.join(". ") + "." : "";
	} };
}
// src/web/conversation/status/StatusStrip.tsx
var i7 = /*#__PURE__*/ W("<span class=isl-model data-testid=status-model-name>"), a7 = /*#__PURE__*/ W("<span class=isl-cost data-testid=status-cost title=\"Estimated cost of this session\">"), o7 = /*#__PURE__*/ W("<span class=isl-asof data-testid=status-asof>as of "), s7 = /*#__PURE__*/ W("<div class=status-gauge role=group aria-label=\"Session status\"data-testid=status-strip><button type=button class=isl-gauge data-testid=status-open aria-haspopup=dialog><span class=isl-ctx data-testid=status-context><span data-testid=status-context-pct></span></span></button><div class=sr-only role=status aria-live=polite data-testid=status-live>"), c7 = /*#__PURE__*/ W("<span class=isl-cd>"), l7 = /*#__PURE__*/ W("<span class=isl-lim><span class=st-k></span> <span class=isl-pct>"), u7 = /*#__PURE__*/ W("<svg><circle class=isl-ring-arc cx=8 cy=8 r=6></svg>", !1, !0, !1), d7 = /*#__PURE__*/ W("<svg width=16 height=16 viewBox=\"0 0 16 16\"aria-hidden=true data-testid=status-context-ring><circle class=isl-ring-track cx=8 cy=8 r=6>"), f7 = /*#__PURE__*/ W("<span class=\"st-tag st-tf\">Thinking"), p7 = /*#__PURE__*/ W("<span class=\"st-tag st-tf\">Fast"), m7 = /*#__PURE__*/ W("<span class=\"st-tag st-effort\"data-testid=status-effort>"), h7 = /*#__PURE__*/ W("<span class=\"st-tag st-win\">"), g7 = /*#__PURE__*/ W("<span class=st-acoff data-testid=status-acoff>AC off"), _7 = /*#__PURE__*/ W("<span class=\"st-part st-cost\"data-testid=status-cost title=\"Estimated cost of this session\">"), v7 = /*#__PURE__*/ W("<span class=\"st-part st-wt\"data-testid=status-worktree>⑂ "), y7 = /*#__PURE__*/ W("<span class=\"st-part st-email\"data-testid=status-email>"), b7 = /*#__PURE__*/ W("<span class=\"st-part st-asof\"data-testid=status-asof>as of "), x7 = /*#__PURE__*/ W("<div class=status-strip role=group aria-label=\"Session status\"data-testid=status-strip><div class=st-inner><div class=st-row><button type=button class=st-model data-testid=status-model aria-haspopup=dialog><span class=st-name data-testid=status-model-name></span></button><button type=button class=st-main data-testid=status-open aria-haspopup=dialog><span class=\"st-part st-ctx\"data-testid=status-context><span data-testid=status-context-pct></span></span><span class=st-chev aria-hidden=true>›</span></button></div></div><div class=sr-only role=status aria-live=polite data-testid=status-live>"), S7 = /*#__PURE__*/ W("<span class=st-share>· <!> here"), C7 = /*#__PURE__*/ W("<span class=st-cd>"), w7 = /*#__PURE__*/ W("<span class=\"st-part st-lim\"><span class=st-k></span> <span class=\"st-pct st-lim-pct\">");
function T7(e) {
	return z(V, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return z(j7, { get session() {
				return e.session;
			} });
		}
	});
}
var E7 = (e) => e.preventDefault();
function D7(e) {
	let t = r7(), [n, r] = C("");
	return E(M(() => JSON.stringify(e.state.sessionStatus), () => {
		let n = e.state.sessionStatus;
		if (!n) return;
		let i = t.next(n, Date.now());
		i && r(i);
	})), n;
}
function O7(e) {
	return z(V, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return z(k7, {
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
function k7(e) {
	let t = e5(), n = D(() => n7(e.session.state.sessionStatus, t(), !!e.session.state.index?.working)), r = D7(e.session), i;
	P(() => Mn(!1));
	let a = () => n().limits.some((e) => e.value >= 80);
	return (() => {
		var t = s7(), o = t.firstChild, s = o.firstChild, c = s.firstChild, l = o.nextSibling;
		o.$$click = () => Mn(!jn()), o.$$mousedown = E7, o.$$pointerdown = E7;
		var u = i;
		return typeof u == "function" ? J(u, o) : i = o, K(o, "aria-controls", w5), Y(o, z(V, {
			get when() {
				return e.model;
			},
			get children() {
				var e = i7();
				return Y(e, () => n().model.name), e;
			}
		}), s), Y(o, z(ze, {
			get each() {
				return n().limits;
			},
			children: (e) => (() => {
				var t = l7(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return Y(n, () => e().short), Y(r, () => e().text), Y(t, z(V, {
					get when() {
						return e().countdown;
					},
					get children() {
						return [" ", (() => {
							var t = c7();
							return Y(t, () => e().countdown), T(() => K(t, "data-testid", `status-${e().kind}-cd`)), t;
						})()];
					}
				}), null), T((n) => {
					var i = e().value >= 80, a = e().value >= 90, o = !!e().muted, s = e().title, c = `status-${e().kind}`, l = `status-${e().kind}-pct`;
					return i !== n.e && t.classList.toggle("hot", n.e = i), a !== n.t && t.classList.toggle("crit", n.t = a), o !== n.a && t.classList.toggle("muted", n.a = o), s !== n.o && K(t, "title", n.o = s), c !== n.i && K(t, "data-testid", n.i = c), l !== n.n && K(r, "data-testid", n.n = l), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), t;
			})()
		}), s), Y(o, z(V, {
			get when() {
				return n().stripCost;
			},
			get children() {
				var e = a7();
				return Y(e, () => n().stripCost), e;
			}
		}), s), Y(s, z(A7, {
			get value() {
				return n().context.value;
			},
			get tone() {
				return U(() => !!n().context.known)() ? n().context.tone : void 0;
			}
		}), c), Y(c, () => n().context.text), Y(o, z(V, {
			get when() {
				return n().muted;
			},
			get children() {
				var e = o7();
				return e.firstChild, Y(e, () => n().asOf, null), e;
			}
		}), null), Y(l, r), Y(t, z(V, {
			get when() {
				return jn();
			},
			get children() {
				return z(E5, {
					view: n,
					anchor: () => i,
					toggle: () => i
				});
			}
		}), null), T((e) => {
			var r = !!n().muted, i = !!a(), s = n().summary, l = `${n().context.title}. Session status (s)`, u = jn(), d = `isl-pct${n().context.known ? ` tone-${n().context.tone}` : ""}`;
			return r !== e.e && t.classList.toggle("muted", e.e = r), i !== e.t && t.classList.toggle("lim-hot", e.t = i), s !== e.a && K(o, "aria-label", e.a = s), l !== e.o && K(o, "title", e.o = l), u !== e.i && K(o, "aria-expanded", e.i = u), d !== e.n && et(c, e.n = d), e;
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
function A7(e) {
	let t = 2 * Math.PI * 6;
	return (() => {
		var n = d7();
		return n.firstChild, Y(n, z(V, {
			get when() {
				return e.value > 0;
			},
			get children() {
				var n = u7();
				return T((r) => {
					var i = String(t), a = String(t * (1 - e.value / 100));
					return i !== r.e && K(n, "stroke-dasharray", r.e = i), a !== r.t && K(n, "stroke-dashoffset", r.t = a), r;
				}, {
					e: void 0,
					t: void 0
				}), n;
			}
		}), null), T(() => K(n, "class", `isl-ring${e.tone ? ` tone-${e.tone}` : ""}`)), n;
	})();
}
function j7(e) {
	let t = or(), n = () => t() === "phone", r = e5(), i = () => !!e.session.state.index?.working, a = D(() => n7(e.session.state.sessionStatus, r(), i())), o, s, c, l = D7(e.session), u = () => n() && (e0() || J0() || !!X() || hn() || !!hi());
	E(() => {
		u() && jn() && Mn(!1);
	});
	let d = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--status-h", `${o?.offsetHeight ?? 0}px`), Sn() && Xn();
	});
	N(() => d.observe(o)), P(() => {
		d.disconnect(), document.documentElement.style.removeProperty("--status-h"), Mn(!1);
	});
	let f = () => Mn(!jn()), p = () => {
		let e = a().model;
		return `Model: ${e.name}${e.effort ? `, ${e.effort}` : ""}`;
	};
	return (() => {
		var e = x7(), t = e.firstChild, n = t.firstChild.firstChild, r = n.firstChild, i = n.nextSibling, d = i.firstChild, m = d.firstChild, h = d.nextSibling, g = t.nextSibling, _ = o;
		typeof _ == "function" ? J(_, e) : o = e;
		var v = s;
		typeof v == "function" ? J(v, t) : s = t, n.$$click = f, n.$$mousedown = E7, n.$$pointerdown = E7, Y(r, () => a().model.name), Y(n, z(V, {
			get when() {
				return a().model.thinking;
			},
			get children() {
				return f7();
			}
		}), null), Y(n, z(V, {
			get when() {
				return a().model.fast;
			},
			get children() {
				return p7();
			}
		}), null), Y(n, z(V, {
			get when() {
				return a().model.effort;
			},
			get children() {
				var e = m7();
				return Y(e, () => a().model.effort), e;
			}
		}), null), Y(n, z(V, {
			get when() {
				return a().model.window;
			},
			get children() {
				var e = h7();
				return Y(e, () => a().model.window), e;
			}
		}), null), i.$$click = f, i.$$mousedown = E7, i.$$pointerdown = E7;
		var y = c;
		return typeof y == "function" ? J(y, i) : c = i, K(i, "aria-controls", w5), Y(d, z(r5, {
			kind: "context",
			get value() {
				return a().context.value;
			},
			testid: "status-context-meter"
		}), m), Y(m, () => a().context.text), Y(d, z(V, {
			get when() {
				return a().context.acOff;
			},
			get children() {
				return g7();
			}
		}), null), Y(i, z(ze, {
			get each() {
				return a().limits;
			},
			children: (e) => (() => {
				var t = w7(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return Y(n, () => e().short), Y(t, z(r5, {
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
				}), r), Y(r, () => e().text), Y(t, z(V, {
					get when() {
						return e().share;
					},
					get children() {
						var t = S7(), n = t.firstChild.nextSibling;
						return n.nextSibling, Y(t, () => e().share, n), T(() => K(t, "data-testid", `status-${e().kind}-share`)), t;
					}
				}), null), Y(t, z(V, {
					get when() {
						return e().countdown;
					},
					get children() {
						var t = C7();
						return Y(t, () => e().countdown), T(() => K(t, "data-testid", `status-${e().kind}-cd`)), t;
					}
				}), null), T((n) => {
					var i = !!e().muted, a = !!e().countdown, o = !!e().reset, s = e().kind, c = e().title, l = `status-${e().kind}`, u = `status-${e().kind}-pct`;
					return i !== n.e && t.classList.toggle("muted", n.e = i), a !== n.t && t.classList.toggle("st-has-cd", n.t = a), o !== n.a && t.classList.toggle("reset", n.a = o), s !== n.o && K(t, "data-kind", n.o = s), c !== n.i && K(t, "title", n.i = c), l !== n.n && K(t, "data-testid", n.n = l), u !== n.s && K(r, "data-testid", n.s = u), n;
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
		}), h), Y(i, z(V, {
			get when() {
				return a().stripCost;
			},
			get children() {
				var e = _7();
				return Y(e, () => a().stripCost), e;
			}
		}), h), Y(i, z(V, {
			get when() {
				return a().worktree;
			},
			get children() {
				var e = v7();
				return e.firstChild, Y(e, () => a().worktree.name, null), T(() => K(e, "title", `Worktree ${a().worktree.path}${a().worktree.branch ? ` on ${a().worktree.branch}` : ""}`)), e;
			}
		}), h), Y(i, z(V, {
			get when() {
				return a().email;
			},
			get children() {
				var e = y7();
				return Y(e, () => a().email), T(() => K(e, "title", `Signed in as ${a().email}`)), e;
			}
		}), h), Y(i, z(V, {
			get when() {
				return a().muted;
			},
			get children() {
				var e = b7();
				return e.firstChild, Y(e, () => a().asOf, null), e;
			}
		}), h), Y(g, l), Y(e, z(V, {
			get when() {
				return U(() => !!jn())() && !u();
			},
			get children() {
				return z(E5, {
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
			].filter(Boolean).join(" · ")} — model of the last request (${a().modelId})`, l = `${p()}. Opens the status details.`, f = jn(), h = a().summary, g = jn(), _ = a().context.title, v = `st-pct${a().context.known ? ` tone-${a().context.tone}` : ""}`;
			return r !== t.e && e.classList.toggle("muted", t.e = r), o !== t.t && e.classList.toggle("st-yield", t.t = o), s !== t.a && e.classList.toggle("st-tight", t.a = s), c !== t.o && K(n, "title", t.o = c), l !== t.i && K(n, "aria-label", t.i = l), f !== t.n && K(n, "aria-expanded", t.n = f), h !== t.s && K(i, "aria-label", t.s = h), g !== t.h && K(i, "aria-expanded", t.h = g), _ !== t.r && K(d, "title", t.r = _), v !== t.d && et(m, t.d = v), t;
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
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/agents/AgentsChip.tsx
var M7 = /*#__PURE__*/ W("<span><span class=ag-word>"), N7 = /*#__PURE__*/ W("<button type=button data-testid=agents-chip title=\"Agents (A)\"><span class=ag-spin aria-hidden=true>"), P7 = /*#__PURE__*/ W("<span>");
function F7(e) {
	let t = () => e.session.agents.on() ? e.session.agents.running() : 0, n = () => lr() ? `${t()} agent${t() === 1 ? "" : "s"}` : `${t()} agent${t() === 1 ? "" : "s"} running`;
	return z(V, {
		get when() {
			return U(() => t() > 0)() && !(lr() && e0());
		},
		get children() {
			var r = N7();
			return r.firstChild, r.$$click = (e) => eo(!Qa(), e.currentTarget), r.$$mousedown = (t) => {
				e.inline && t.preventDefault();
			}, Y(r, z(V, {
				get when() {
					return e.inline;
				},
				get fallback() {
					return (() => {
						var e = P7();
						return Y(e, n), e;
					})();
				},
				get children() {
					var e = M7(), n = e.firstChild;
					return Y(e, t, n), Y(n, () => ` agent${t() === 1 ? "" : "s"}`), e;
				}
			}), null), T((n) => {
				var i = e.inline ? "ctl-chip agents-inline" : "agents-chip", a = Qa(), o = `${t()} agent${t() === 1 ? "" : "s"} running: show the agents`;
				return i !== n.e && et(r, n.e = i), a !== n.t && K(r, "aria-expanded", n.t = a), o !== n.a && K(r, "aria-label", n.a = o), n;
			}, {
				e: void 0,
				t: void 0,
				a: void 0
			}), r;
		}
	});
}
G(["mousedown", "click"]);
// src/web/conversation/cursor/clipboard.ts
var I7 = !1, L7 = () => I7;
async function R7(e) {
	if (typeof e != "string") {
		if (typeof ClipboardItem < "u" && navigator.clipboard?.write) {
			let t = e.then((e) => new Blob([e], { type: "text/plain" }));
			t.catch(() => {});
			try {
				return await navigator.clipboard.write([new ClipboardItem({ "text/plain": t })]), !0;
			} catch {}
		}
		try {
			return await R7(await e);
		} catch {
			return !1;
		}
	}
	try {
		return await navigator.clipboard.writeText(e), !0;
	} catch {
		return z7(e);
	}
}
function z7(e) {
	let t = !1, n = (n) => {
		let r = n.clipboardData;
		r && (r.setData("text/plain", e), n.preventDefault(), n.stopImmediatePropagation(), t = !0);
	};
	addEventListener("copy", n, !0), I7 = !0;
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
		I7 = !1, removeEventListener("copy", n, !0);
	}
}
// src/web/conversation/cursor/front.ts
var B7 = () => hi() ? "review" : Ra() ? "agent" : X() ? "file" : "conversation", V7 = {
	conversation: "#content",
	review: ".review-view",
	file: ".file-view",
	agent: ".agent-view"
}, H7 = (e) => document.querySelector(V7[e]), U7 = "cursor-layer", W7 = `${ra}, [hidden], .sr-only, .anchor-link, svg, input, textarea, select, .${U7}, .call-counts, .call-status, .call-att, .att-count, .ag-notice-mark, .ag-np-time, .ag-note, .rv-bar, .rv-side, .rv-dropdown, .rv-fhead, .rv-note, .rv-byturn, .rv-ehead, .diff-hunk-head, .diff-hunk-menu, .diff-gap, .dnote, .inline-markers, .inline-foot, .turn-changes, .av-bar, .av-latest, .fv-bar, .fv-msg`, G7 = "section.turn, section.rv-file", K7 = /^(P|H[1-6]|LI|UL|OL|TABLE|THEAD|TBODY|TFOOT|TR|PRE|DIV|BLOCKQUOTE|DETAILS|SUMMARY|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|DL|DT|DD|FIGURE|FIGCAPTION|CAPTION|HR)$/, q7 = (e, t) => {
	let n = e.parentElement?.closest(".prompt-body");
	if (!n?.parentElement?.classList.contains("collapsed")) return !1;
	let r = e.ownerDocument.createRange();
	r.setStart(e, t), r.setEnd(e, Math.min(e.length, t + 1));
	let i = r.getClientRects?.()[0];
	return !!i && i.top >= n.getBoundingClientRect().bottom - 1;
}, J7 = (e) => e.nodeType === 1 && e.classList.contains("cursor-layer");
function Y7(e) {
	return e.matches("section.turn") ? `t:${e.getAttribute("data-n")}` : e.matches("section.rv-file") ? `f:${e.closest("[data-agent-part]")?.getAttribute("data-agent-part") ?? ""}${e.closest("[data-agent-part]") ? "/" : ""}${e.getAttribute("data-path")}` : "doc";
}
function X7(e, t) {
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
		if (e.matches(W7)) return;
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
		if (!K7.test(n)) return h(e, r === t.keep ? t : {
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
function Z7(e, t) {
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
		container: (t) => Y7(e[t].container),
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
function Q7(e, t = {}) {
	let n = t.isHidden ?? q7, r = /* @__PURE__ */ new Map(), i = {}, a = [], o = null, s = (t) => {
		for (let n of t) {
			if (n.attributeName === "class" && n.target.tagName === "SECTION") continue;
			let t = n.target.nodeType === 1 ? n.target : n.target.parentElement;
			if (!(t?.closest(".cursor-layer") || n.type === "childList" && [...n.addedNodes, ...n.removedNodes].every(J7))) {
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
		s(c.takeRecords()), o || (o = [...e.querySelectorAll(G7)], o.length || (o = [e]));
		let t = o, l = /* @__PURE__ */ new Map(), u = t.map((e) => {
			let t = r.get(e) ?? X7(e, n);
			return l.set(e, t), t;
		});
		return r = l, (u.length !== a.length || u.some((e, t) => e !== a[t])) && (a = u, i = {}), u;
	};
	return {
		view(e = "r") {
			let t = l();
			return i[e] ??= Z7(t.flat().filter((t) => !t.side || t.side === e), e);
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
var $7 = 8;
function e9(e, t) {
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
function t9(e, t) {
	let n = e.container(t.line), { first: r, starts: i, text: a } = e9(e, n), o = i[t.line - r] + t.col;
	return {
		container: n,
		line: t.line - r,
		col: t.col,
		before: a.slice(Math.max(0, o - 32), o),
		after: a.slice(o, o + 32)
	};
}
function n9(e, t) {
	let { first: n, starts: r, text: i } = e9(e, t.container);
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
	}, s = t.before + t.after, c = (s ? o(s, t.before.length) : null) ?? (t.after.length >= $7 ? o(t.after, 0) : null) ?? (t.before.length >= $7 ? o(t.before, t.before.length) : null);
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
function r9(e, t) {
	return e.kind === t.kind && (e.kind === "diff" || e.kind === "call" || e.kind !== "prose" && e.block === t.block) ? "\n" : "\n\n";
}
function i9(e, t, n) {
	let r = "";
	for (let i = t.line; i <= n.line && i < e.count; i++) {
		let a = e.text(i);
		i > t.line && (r += r9(e.line(i - 1), e.line(i))), r += a.slice(i === t.line ? t.col : 0, i === n.line ? n.col : a.length);
	}
	return r;
}
// src/web/conversation/notes/anchor.ts
var a9 = (e) => {
	let t = e.anchor;
	return t && typeof t.surface == "string" && t.from && t.to ? t : void 0;
}, o9 = {
	s: "session",
	"g:head": "working tree",
	"g:branch": "branch"
}, s9 = (e) => o9[e] ?? (e.startsWith("t:") ? `turn ${e.slice(2)}` : e), c9 = (e, t) => {
	let n = e.line(t), r = n.segs[0]?.node ?? n.anchor.node;
	return r.nodeType === 1 ? r : r.parentElement;
};
function l9(e, t) {
	let n = [];
	for (let r = e.closest(t); r; r = r.parentElement?.closest(t) ?? null) n.push(r);
	return n;
}
function u9(e) {
	let t = [];
	for (let n of l9(e, "details.tool-group, details.tool-call")) {
		let e = n.matches(".tool-call") ? n.dataset.call : n.querySelector("[data-call]")?.dataset.call;
		e && t.unshift(`${n.matches(".tool-call") ? "c" : "g"}:${e}`);
	}
	let n = [], r = [];
	for (let t of l9(e, "[data-agent-call]")) {
		let i = t.dataset.agentCall;
		t.querySelector(":scope > .ag-body")?.contains(e) && n.unshift(i), e.closest(".ag-raw") && t.contains(e.closest(".ag-raw")) && r.push(i);
	}
	let i = [];
	for (let t of l9(e, "[data-testid=agent-run]")) {
		let e = t.closest("[data-agent]")?.dataset.agent ?? La();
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
var d9 = (e, t) => t.col === 0 && t.line > e.line ? t.line - 1 : t.line;
function f9(e, t, n, r) {
	let i = [];
	if (!e) return {
		kind: "diff",
		path: xr(r.workspace, t),
		scope: s9(n)
	};
	let a = (e) => e.closest("section.rv-file, .inline-diff"), o = a(c9(e.view, e.from.line));
	for (let t = e.from.line; t <= d9(e.from, e.to); t++) {
		let n = c9(e.view, t).closest("tr.dl");
		n && a(n) === o && i.push(n);
	}
	let s = e.view.line(e.from.line).side, c = s ? s === "l" ? "old" : "new" : i.length ? i.every((e) => e.dataset.s === "-") ? "old" : "new" : void 0, l = i.map((e) => c === "old" ? e.dataset.old : e.dataset.new).filter((e) => e !== void 0).map(Number);
	return {
		kind: "diff",
		path: xr(r.workspace, t),
		scope: s9(n),
		...l.length ? { lines: [Math.min(...l), Math.max(...l)] } : {},
		...c ? { side: c } : {}
	};
}
function p9(e, t, n) {
	let { view: r, from: i, to: a } = e;
	if (!r.count) return null;
	let o = i9(r, i, a);
	if (!o.trim()) return null;
	let s = c9(r, i.line), c = r.line(i.line).side, l = {
		surface: t,
		from: t9(r, i),
		to: t9(r, a),
		...c ? { side: c } : {},
		...u9(s)
	}, u = h9(s, l, n, e);
	return u && {
		place: u,
		quote: o,
		anchor: l
	};
}
function m9(e, t, n, r, i) {
	let a = t.closest("section.rv-file, section.turn"), o = {
		container: a ? Y7(a) : "doc",
		line: 0,
		col: 0,
		before: "",
		after: ""
	}, s = {
		surface: n,
		from: o,
		to: o,
		thing: e,
		...u9(t)
	}, c = i.trim() ? h9(t, s, r, null) : null;
	return c && {
		place: c,
		quote: i,
		anchor: s
	};
}
function h9(e, t, n, r) {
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
		c && (t.edit = c), e.closest(".diff-gap-wrap") && (t.gap = !0), s = f9(r, t.path, a, n);
	} else if (i === "file") {
		let e = X();
		if (!e) return null;
		t.file = e, s = {
			kind: "file",
			path: xr(n.workspace, e)
		};
	} else if (i === "agent") {
		let e = a?.dataset.agent ?? La();
		if (!e) return null;
		t.agent = La() ?? e, s = o(e);
	} else {
		let i = Number(e.closest("section.turn")?.getAttribute("data-n"));
		if (!i) return null;
		let c = e.closest("details.tool-call"), l = e.closest(".diff-table") ? e.closest(".inline-diff")?.querySelector("[data-testid=call-open-review]") : null, u = /^Review (.+) in this turn's changes$/.exec(l?.title ?? "")?.[1];
		if (a?.dataset.agent) t.agent = a.dataset.agent, s = o(t.agent);
		else if (u) s = f9(r, u, `t:${i}`, n);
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
function g9(e, t, n, r) {
	let i = t.split("\n"), a = i[0], o = i.at(-1), s = null, c = 1e400, l = -1, u = (n, i) => {
		let a = Math.abs(n.line - l - r.line) * 1e6 + Math.abs(n.col - r.col);
		a < c && i9(e, n, i) === t && (s = {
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
function _9(e, t, n) {
	let r = e.view(t.side ?? "r");
	if (!r.count) return null;
	let i = t.seen ?? n, a = n9(r, t.from), o = n9(r, t.to);
	return a?.exact && o?.exact && i9(r, a.pos, o.pos) === i ? {
		view: r,
		from: a.pos,
		to: o.pos
	} : g9(r, i, (e) => r.container(e) === t.from.container, t.from);
}
function v9(e, t, n) {
	if (!t.agent) return null;
	let r = e.view(t.side ?? "r"), i = `[data-agent="${CSS.escape(t.agent)}"]`;
	return g9(r, t.seen ?? n, (e) => r.container(e) === "doc" || !!c9(r, e).closest(i), t.from);
}
function y9(e, t, n) {
	let r;
	if (r = t.thing === "path" ? e.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"] .rv-fpath > [data-testid=rv-fpath]`) : [...(t.surface === "conversation" ? e.querySelector(`section.turn[data-n="${t.from.container.slice(2)}"]`) : t.surface === "review" ? e.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"]`) : e)?.querySelectorAll(".mermaid-block[data-source]") ?? []].find((e) => e.dataset.source.replace(/\n$/, "") === n && (!t.agent || La() === t.agent || !!e.closest(`[data-agent="${CSS.escape(t.agent)}"]`))), !r) return null;
	let i = r.ownerDocument.createRange();
	return i.selectNodeContents(r), i;
}
function b9(e, t, n, r, i = "own") {
	if (n.thing) return y9(e, n, r);
	let a = i === "own" ? _9(t, n, r) : v9(t, n, r);
	return a && a.view.range(a.from, a.to);
}
function x9(e, t) {
	let n = e.view(t.side ?? "r"), r = n.count ? n9(n, t.from) : null;
	return r ? {
		view: n,
		pos: r.pos
	} : null;
}
function S9(e, t) {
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
function C9(e, t) {
	return e.surface === "review" ? t === "review" && hi()?.scope === e.scope ? "own" : null : e.surface === "file" ? t === "file" && X() === e.file ? "own" : null : e.surface === "agent" ? t === "agent" && La() === e.agent ? "own" : t === "conversation" ? "other" : null : t === "conversation" ? "own" : t === "agent" && e.agent && La() === e.agent ? "other" : null;
}
var w9 = /* @__PURE__ */ new Map();
function T9(e) {
	let t = w9.get(e);
	return t || w9.set(e, t = Q7(e)), t;
}
function E9() {
	for (let e of w9.values()) e.dispose();
	w9.clear();
}
// src/web/conversation/notes/NoteField.tsx
var D9 = /*#__PURE__*/ W("<div class=note-error id=note-error role=alert data-testid=note-error>"), O9 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"data-testid=note-field-delete>Delete"), k9 = /*#__PURE__*/ W("<div class=note-field role=dialog aria-modal=true data-testid=note-field><div class=note-quote data-testid=note-field-quote></div><textarea rows=3 aria-label=Note placeholder=\"Your note\"data-testid=note-input></textarea><div class=note-actions><span class=note-hint id=note-hint>Enter save · Shift+Enter new line · Esc close</span><button type=button class=\"btn btn-text\"data-testid=note-field-cancel>Cancel</button><button type=button class=\"btn btn-text\"data-testid=note-field-save>Save"), [A9, j9] = C(null), M9 = () => A9() !== null;
function N9(e) {
	return !A9() && (j9(e), !0);
}
var P9 = () => {
	j9(null);
}, F9 = (e) => parseFloat(document.documentElement.style.getPropertyValue(e)) || 0, I9 = () => ({
	top: Yi(),
	bottom: window.innerHeight - F9("--composer-h") - F9("--status-h") - F9("--ask-h")
});
function L9() {
	return z(V, {
		get when() {
			return A9();
		},
		keyed: !0,
		children: (e) => z(R9, { r: e })
	});
}
function R9(e) {
	let t, n, [r, i] = C(null), a = document.activeElement, o = (t) => {
		A9() === e.r && (j9(null), a?.isConnected && a !== document.body && a.focus({ preventScroll: !0 }), e.r.onDone(t));
	}, s = () => {
		let t = n.value.trim();
		if (!t) return o(null);
		let r = e.r.save?.(t);
		r ? (i(r), n.focus()) : o(t);
	}, c = () => {
		let n = I9(), r = e.r.rect, i = t.offsetHeight, a = t.offsetWidth, o = r.bottom + 8, s = r.top - 8 - i, c = o + i <= n.bottom - 4 ? o : s >= n.top + 4 ? s : o;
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
		var a = k9(), c = a.firstChild, u = c.nextSibling, d = u.nextSibling, f = d.firstChild.nextSibling, p = f.nextSibling;
		a.$$keydown = l;
		var m = t;
		typeof m == "function" ? J(m, a) : t = a, Y(c, () => e.r.quote), u.$$input = () => i(null);
		var h = n;
		return typeof h == "function" ? J(h, u) : n = u, Y(a, z(V, {
			get when() {
				return r();
			},
			get children() {
				var e = D9();
				return Y(e, r), e;
			}
		}), d), Y(d, z(V, {
			get when() {
				return e.r.remove;
			},
			get children() {
				var t = O9();
				return t.$$click = () => {
					e.r.remove(), o(null);
				}, t;
			}
		}), f), f.$$click = () => o(null), p.$$click = s, T((t) => {
			var n = e.r.remove ? "Edit note" : "New note", i = r() ? "note-error" : "note-hint";
			return n !== t.e && K(a, "aria-label", t.e = n), i !== t.t && K(u, "aria-describedby", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), a;
	})();
}
G([
	"keydown",
	"input",
	"click"
]);
// src/web/conversation/notes/actions.ts
var z9, B9 = (e) => {
	z9 = e;
}, V9 = () => z9, [H9, U9] = C(/* @__PURE__ */ new Set());
function W9(e, t) {
	if (H9().has(e) === t) return;
	let n = new Set(H9());
	t ? n.add(e) : n.delete(e), U9(n);
}
var [G9, K9] = C(null), q9 = (e) => {
	let t = e.getClientRects();
	return t.length ? t[t.length - 1] : e.getBoundingClientRect();
}, J9 = () => ({
	workspace: z9?.state.index?.meta?.workspace,
	agentDescription: (e) => z9?.agents.summary(e)?.description
});
function Y9(e, t, n) {
	let r = n.quote ?? t.quote, i = r === t.quote ? t.anchor : {
		...t.anchor,
		seen: t.quote
	}, a = N9({
		rect: q9(e),
		quote: r,
		save: (e) => {
			let n = U1({
				place: t.place,
				quote: r,
				text: e,
				anchor: i
			});
			return n.ok ? void 0 : n.reason;
		},
		onDone: (e) => {
			K9(null), n.onDone?.(e !== null);
		}
	});
	return a && K9(e), a;
}
function X9(e, t, n, r = {}) {
	let i = p9({
		view: e,
		from: t,
		to: n
	}, r.surface ?? B7(), J9());
	return !!i && Y9(e.range(t, n), i, r);
}
function Z9(e, t, n) {
	let r = m9(e, t, n.surface ?? B7(), J9(), n.quote);
	if (!r) return !1;
	let i = document.createRange();
	return i.selectNodeContents(t), Y9(i, r, n);
}
function Q9(e, t = {}) {
	let n = H7(t.surface ?? B7());
	if (!n || e.collapsed || !e.intersectsNode(n)) return !1;
	let r = T9(n), i = r.view(r.sideOf(e.startContainer) ?? "r"), a = i.posOf(e.startContainer, e.startOffset, "start"), o = i.posOf(e.endContainer, e.endOffset, "end");
	return !a || !o || a.line > o.line || a.line === o.line && a.col >= o.col ? !1 : X9(i, a, o, t);
}
function $9(e, t, n) {
	let r = !1;
	N9({
		rect: t,
		quote: e.quote,
		initial: e.text,
		save: (t) => {
			let n = W1(e.id, t);
			return n.ok ? void 0 : n.reason;
		},
		remove: () => {
			r = !0, eS(e.id);
		},
		onDone: (e) => n(r ? "deleted" : e === null ? "closed" : "saved")
	});
}
function eS(e) {
	W9(e, !1), G1(e);
}
var tS = (e) => I1().findIndex((t) => t.id === e) + 1, nS, rS = () => nS;
function iS(e) {
	return nS = e, () => {
		nS === e && (nS = void 0);
	};
}
// src/web/conversation/notes/goto.ts
var aS = 0;
async function oS(e, t) {
	if (e.surface === "review") {
		let t = hi();
		t && t.scope === e.scope || bi({
			scope: e.scope,
			path: e.path,
			...e.part ? { agent: e.part } : {}
		});
	} else if (e.surface === "file") X() !== e.file && (hi() && (Si(), await Q(() => !hi(), 2e3, t)), Tr(e.file));
	else if (e.surface === "agent") (hi() || La() !== e.agent) && Wa(e.agent);
	else {
		hi() ? Si() : La() ? qa() : X() && Er(), await Q(() => B7() === "conversation", 2e3, t);
		let n = Number(e.from.container.slice(2)), r = V9();
		if (!r?.state.index?.turns[n - 1] || (r.ensureLoaded(n), await new Promise((e) => requestAnimationFrame(() => requestAnimationFrame(() => e()))), t()) || (Yn(n, { align: "start" }), !await Q(() => document.querySelector(`#content section.turn[data-n="${n}"][data-ready="true"]`), 6e3, t))) return !1;
	}
	return !t();
}
function sS(e, t, n) {
	let r = (t) => e.querySelector(t)?.click();
	for (let e of t.opens ?? []) fn(e, !0);
	for (let e of t.rows ?? []) ba(e, !0);
	for (let e of t.raw ?? []) wa(e, !0);
	for (let [e, n] of t.runs ?? []) Da(e, n, !1) || Oa(e, n, !0);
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
		i && !i.querySelector(".diff-table") && (rS()?.userMoved(), e.scrollTop += i.getBoundingClientRect().top - e.getBoundingClientRect().top - 60), i?.querySelector("[data-testid=diff-more], [data-testid=rv-load-omitted]:not(:disabled)")?.click(), t.gap && i && !b9(e, T9(e), t, n) && i.querySelector("[data-testid=gap-all]:not(:disabled)")?.click();
	}
}
async function cS(e, t, n, r) {
	for (let i = 0; i < 6 && !r(); i++) {
		let a = n(), o = a?.startContainer.parentElement;
		if (!a || !o) return;
		i === 0 && (e === "conversation" && $n(), o.scrollIntoView({
			block: "nearest",
			inline: "nearest",
			behavior: "instant"
		}));
		let s = a.getBoundingClientRect(), c = I9(), l = e === "conversation" ? Qi() : c.top + 90, u = Math.max(l + 8, (l + c.bottom) / 2 - Math.min(s.height, c.bottom - l) / 2), d = s.top - u;
		Math.abs(d) >= 2 && (e === "review" && rS()?.userMoved(), e === "conversation" ? ($n(), window.scrollBy({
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
async function lS(e) {
	let t = a9(e);
	if (!t) return "unreachable";
	let n = ++aS, r = () => n !== aS;
	if (!await oS(t, r)) return "unreachable";
	let i = null, a = 0;
	await Q(() => (i = H7(t.surface), !i || t.surface !== "conversation" && B7() !== t.surface ? null : (sS(i, t, e.quote), b9(i, T9(i), t, e.quote) ? !0 : S9(i, t) ? (a ||= performance.now(), performance.now() - a > 600) : (a = 0, null))), 6e3, r);
	let o = i;
	if (r() || !o) return "unreachable";
	let s = () => {
		let n = b9(o, T9(o), t, e.quote);
		if (n) return n;
		let r = x9(T9(o), t);
		return r ? r.view.range(r.pos, {
			line: r.pos.line,
			col: r.view.text(r.pos.line).length
		}) : null;
	}, c = b9(o, T9(o), t, e.quote) ? "found" : "changed";
	return W9(e.id, c === "changed"), await ta(o, r, 4, 800), await cS(t.surface, o, s, r), c;
}
// src/web/conversation/notes/Marks.tsx
var uS = /* @__PURE__ */ new Map(), dS = (e) => uS.get(e), fS = () => {}, pS = () => fS(), mS = [], hS = (e, t, n) => {
	if (n === void 0 || t.nodeType !== 3 || n >= t.length) return e.intersectsNode(t);
	try {
		return e.comparePoint(t, n) === 0 && e.comparePoint(t, n + 1) === 0;
	} catch {
		return !1;
	}
};
function gS(e, t, n) {
	let r = mS.find((n) => hS(n.range, e, t)), i = r && uS.get(r.id);
	return i && vS(r.id, i, n), !!i;
}
var _S = (e) => e.getBoundingClientRect();
function vS(e, t, n) {
	let r = I1().find((t) => t.id === e);
	r && $9(r, t.getBoundingClientRect(), (t) => {
		if (n) return n();
		t !== "deleted" && queueMicrotask(() => uS.get(e)?.focus({ preventScroll: !0 }));
	});
}
function yS(e) {
	let t = uS.get(e);
	if (!t) {
		t = document.createElement("button"), t.type = "button", t.className = "note-mark", t.dataset.testid = "note-mark", t.dataset.note = e;
		let n = t;
		t.onclick = (t) => {
			t.stopPropagation(), vS(e, n);
		}, uS.set(e, t);
	}
	return t;
}
function bS() {
	let e, t = null, n = 0, r = () => {
		n = 0;
		let t = B7(), r = H7(t);
		u(r);
		let i = I1(), a = [];
		if (r && i.length) {
			let e = T9(r);
			for (let n of i) {
				let i = a9(n), o = i ? C9(i, t) : null;
				if (!i || !o) continue;
				let s = b9(r, e, i, n.quote, o);
				s && a.push({
					id: n.id,
					range: s
				}), o === "own" && (s ? W9(n.id, !1) : S9(r, i) && W9(n.id, !0));
			}
		}
		let o = a.map((e) => e.range);
		mS = a;
		let s = G9();
		if (na()) {
			let e = s ? [...o, s] : o;
			e.length ? CSS.highlights.set("note", new Highlight(...e)) : CSS.highlights.delete("note");
		}
		let c = /* @__PURE__ */ new Set();
		if (r && a.length) {
			e || (e = document.createElement("div"), e.className = `${U7} note-layer`), e.parentElement !== r && r.appendChild(e);
			let t = _S(e), n = a.map((e, t) => {
				let n = o[t].getClientRects();
				return {
					id: e.id,
					r: n.length ? n[n.length - 1] : null
				};
			}), s = r.clientWidth;
			for (let { id: r, r: a } of n) {
				if (!a) continue;
				let n = yS(r), o = i.find((e) => e.id === r), l = String(tS(r));
				n.textContent !== l && (n.textContent = l);
				let u = `Note ${l}: ${o.text.slice(0, 80)}. Edit or delete`;
				n.getAttribute("aria-label") !== u && (n.setAttribute("aria-label", u), n.title = o.text), n.style.left = `${Math.round(Math.max(0, Math.min(a.right - t.left, s - 20)))}px`, n.style.top = `${Math.round(a.top - t.top - 7)}px`, n.parentElement !== e && e.appendChild(n), c.add(r);
			}
		}
		for (let [e, t] of uS) c.has(e) || (t.remove(), i.some((t) => t.id === e) || uS.delete(e));
		e && !c.size && e.remove();
	}, i = () => {
		n ||= requestAnimationFrame(() => j(r));
	};
	fS = i;
	let a = (e) => e.nodeType === 1 && e.classList.contains("cursor-layer"), o = new MutationObserver((e) => {
		for (let t of e) if (!(t.target.nodeType === 1 ? t.target : t.target.parentElement)?.closest(".cursor-layer") && !(t.type === "childList" && [...t.addedNodes, ...t.removedNodes].every(a))) return c(), i();
	}), s = new ResizeObserver(i), c = () => {
		if (t) for (let e of t.children) a(e) || s.observe(e);
	}, l = [
		["scroll", (e) => {
			e.target !== t && I1().length && i();
		}],
		["toggle", i],
		["contentvisibilityautostatechange", i]
	];
	function u(e) {
		let n = I1().length ? e : null;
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
		B7(), X(), La(), hi(), G9();
		for (let e of I1()) e.text;
		i();
	}), P(() => {
		fS = () => {}, cancelAnimationFrame(n), removeEventListener("resize", i), d(), e?.remove();
	});
	function d() {
		o.disconnect(), s.disconnect();
		for (let [e, n] of l) t?.removeEventListener(e, n, !0);
		t = null, uS.clear(), mS = [], na() && CSS.highlights.delete("note");
	}
	return null;
}
// src/web/conversation/notes/NotesRow.tsx
var xS = /*#__PURE__*/ W("<ul class=notes-list data-testid=notes-list aria-label=Notes>"), SS = /*#__PURE__*/ W("<div class=notes-row data-testid=notes-row role=group aria-label=Notes><button type=button class=notes-toggle data-testid=notes-toggle><span aria-hidden=true></span> </button><span class=notes-said role=status data-testid=notes-said></span><button type=button class=notes-act data-testid=notes-copy title=\"Copy every note as a send would add them\">Copy all"), CS = /*#__PURE__*/ W("<span class=notes-changed data-testid=notes-changed> · its text has changed"), wS = /*#__PURE__*/ W("<li data-testid=notes-item><span class=notes-n aria-hidden=true></span><div class=notes-body><div class=notes-place data-testid=notes-place></div><div class=notes-quote data-testid=notes-quote></div><div class=notes-text data-testid=notes-text></div></div><div class=notes-actions><button type=button class=notes-act data-do=go data-testid=notes-go>Go to</button><button type=button class=notes-act data-do=edit data-testid=notes-edit>Edit</button><button type=button class=notes-act data-do=delete data-testid=notes-delete>Delete"), [TS, ES] = C(!1);
function DS() {
	return z(V, {
		get when() {
			return I1().length;
		},
		get children() {
			return z(OS, {});
		}
	});
}
function OS() {
	let e, t, [n, r] = C(null), i;
	P(() => clearTimeout(i));
	let a = (e, t) => {
		clearTimeout(i), r({
			text: e,
			...t ? { err: t } : {}
		}), t || (i = setTimeout(() => r(null), 3e3));
	}, o = () => `${I1().length} note${I1().length === 1 ? "" : "s"}`, s = (t, n) => e?.querySelector(`[data-note="${CSS.escape(t)}"] [data-do="${n}"]`), c = (t) => {
		ES(t), t && queueMicrotask(() => e.querySelector("[data-do=\"go\"]")?.focus());
	}, l = () => {
		ES(!1), t.focus();
	}, u = async () => {
		let e = await R7(A1(I1()));
		a(e ? `Copied ${o()}` : "Could not copy the notes", !e);
	}, d = async (e) => {
		ES(!1);
		let n = await lS(e);
		n === "unreachable" ? a("Could not open the passage", !0) : (n === "changed" && a("Its text has changed"), pS(), requestAnimationFrame(() => requestAnimationFrame(() => (dS(e.id)?.isConnected ? dS(e.id) : t?.isConnected ? t : null)?.focus({ preventScroll: !0 }))));
	}, f = (e, t) => {
		$9(e, t.getBoundingClientRect(), (t) => {
			t !== "deleted" && queueMicrotask(() => s(e.id, "edit")?.focus());
		});
	}, p = (e) => {
		let t = I1().findIndex((t) => t.id === e);
		eS(e), a("Note deleted");
		let n = I1()[Math.min(t, I1().length - 1)];
		queueMicrotask(() => {
			n ? s(n.id, "delete")?.focus() : (ES(!1), G0());
		});
	}, m = (t) => {
		if (!(t.ctrlKey || t.metaKey || t.altKey) && t.key !== "Tab") {
			if (t.key === "Escape") {
				if (!TS()) return;
				t.preventDefault(), t.stopPropagation(), l();
			} else if (t.stopPropagation(), (t.key === "ArrowDown" || t.key === "ArrowUp") && TS()) {
				t.preventDefault();
				let n = [...e.querySelectorAll("li[data-note]")], r = n.findIndex((e) => e.contains(document.activeElement)), i = document.activeElement?.dataset.do ?? "go";
				n[r < 0 ? 0 : (r + (t.key === "ArrowDown" ? 1 : -1) + n.length) % n.length]?.querySelector(`[data-do="${i}"]`)?.focus();
			}
		}
	}, h = (t) => {
		TS() && !e.contains(t.target) && !t.target.closest?.(".note-field") && ES(!1);
	};
	return document.addEventListener("pointerdown", h, !0), P(() => {
		document.removeEventListener("pointerdown", h, !0), ES(!1);
	}), (() => {
		var r = SS(), i = r.firstChild, a = i.firstChild;
		a.nextSibling;
		var s = i.nextSibling, l = s.nextSibling;
		r.$$keydown = m;
		var h = e;
		typeof h == "function" ? J(h, r) : e = r, i.$$click = () => c(!TS());
		var g = t;
		return typeof g == "function" ? J(g, i) : t = i, Y(a, () => TS() ? "▾" : "▸"), Y(i, o, null), Y(s, () => n()?.text), l.$$click = () => void u(), Y(r, z(V, {
			get when() {
				return TS();
			},
			get children() {
				var e = xS();
				return Y(e, z(B, {
					get each() {
						return I1();
					},
					children: (e, t) => (() => {
						var n = wS(), r = n.firstChild, i = r.nextSibling, a = i.firstChild, o = a.nextSibling, s = o.nextSibling, c = i.nextSibling.firstChild, l = c.nextSibling, u = l.nextSibling;
						return Y(r, () => t() + 1), Y(a, () => T1(e.place), null), Y(a, z(V, {
							get when() {
								return H9().has(e.id);
							},
							get children() {
								return CS();
							}
						}), null), Y(o, () => e.quote.slice(0, 160)), Y(s, () => e.text), c.$$click = () => void d(e), l.$$click = (t) => f(e, t.currentTarget.closest("li")), u.$$click = () => p(e.id), T((r) => {
							var i = e.id, a = `Go to the passage of note ${t() + 1}`, o = `Edit note ${t() + 1}`, s = `Delete note ${t() + 1}`;
							return i !== r.e && K(n, "data-note", r.e = i), a !== r.t && K(c, "aria-label", r.t = a), o !== r.a && K(l, "aria-label", r.a = o), s !== r.o && K(u, "aria-label", r.o = s), r;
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
			var t = TS(), r = `${o()}. ${TS() ? "Hide" : "Show"} the list`, a = !!n()?.err;
			return t !== e.e && K(i, "aria-expanded", e.e = t), r !== e.t && K(i, "aria-label", e.t = r), a !== e.a && s.classList.toggle("err", e.a = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), r;
	})();
}
G(["keydown", "click"]);
// src/web/conversation/Composer.tsx
var kS = /*#__PURE__*/ W("<div class=composer-queue data-testid=composer-queued>"), AS = /*#__PURE__*/ W("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), jS = /*#__PURE__*/ W("<div class=composer-queue data-testid=composer-unsent>"), MS = /*#__PURE__*/ W("<span class=queue-more data-testid=queued-more>+"), NS = /*#__PURE__*/ W("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), PS = /*#__PURE__*/ W("<span class=queue-att role=img data-testid=queued-attachments>"), FS = /*#__PURE__*/ W("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), IS = /*#__PURE__*/ W("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), LS = /*#__PURE__*/ W("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), RS = /*#__PURE__*/ W("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), zS = /*#__PURE__*/ W("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), BS = /*#__PURE__*/ W("<div class=composer-fade aria-hidden=true>"), VS = /*#__PURE__*/ W("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), HS = /*#__PURE__*/ W("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), US = /*#__PURE__*/ W("<div class=\"composer-note err\"role=alert data-testid=nvim-stuck>nvim is not answering. <button type=button class=\"btn btn-text composer-btn\"data-testid=nvim-use-plain>Use the plain box"), WS = /*#__PURE__*/ W("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), GS = /*#__PURE__*/ W("<div class=composer-note data-testid=notes-wait>A command is sent without your <!> for the next prompt"), KS = /*#__PURE__*/ W("<div class=sr-only aria-live=polite data-testid=attach-live>"), qS = /*#__PURE__*/ W("<span class=isl-key aria-hidden=true><kbd>i"), JS = /*#__PURE__*/ W("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), YS = /*#__PURE__*/ W("<span class=send-word>"), XS = /*#__PURE__*/ W("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), ZS = /*#__PURE__*/ W("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), QS = /*#__PURE__*/ W("<div class=composer data-testid=composer><div class=composer-shelf></div><div class=composer-row><div class=composer-tools>"), $S = /*#__PURE__*/ W("<div class=\"composer-note err\"role=alert data-testid=nvim-failed>Vim mode is off here: <!> <button type=button class=\"btn btn-text composer-btn\"data-testid=nvim-retry>Try again"), eC = /*#__PURE__*/ W("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), tC = /*#__PURE__*/ W("<div class=composer-hint data-testid=composer-hint>"), nC = /*#__PURE__*/ W("<span class=key-hint>+Enter send<!> · Esc leave"), rC = /*#__PURE__*/ W("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 placeholder=\"Write the next prompt\"aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), iC = /Mac|iPhone|iPad/.test(navigator.platform);
function aC(e) {
	let t = Dt(), n = or();
	return E0(e.session, t), my(e.session, t, n() === "phone" ? "phone" : "desktop"), M8(t, () => n() === "phone"), e.session.onActivity(P8), v1(e.session.id, t), n() !== "phone" && X1(e.session.id), E(() => B_(e.session.state.index?.protocol)), z(V, {
		get when() {
			return Xx();
		},
		get children() {
			return z(mC, {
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
var oC = 400, sC = 2;
function cC(e) {
	let [t, n] = C(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	E(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, oC));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), P(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return E(() => e.onWaiting(i().length)), [z(V, {
		get when() {
			return i().length;
		},
		get children() {
			var e = kS();
			return Y(e, z(B, {
				get each() {
					return i().slice(0, sC);
				},
				children: (e, t) => (() => {
					var n = NS(), r = n.firstChild;
					return r.firstChild, Y(r, z(V, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = PS();
							return Y(t, z(Ic, { size: 11 }), null), Y(t, e, null), T(() => K(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), Y(r, () => e.preview, null), Y(n, z(V, {
						get when() {
							return U(() => t() === 1)() && i().length > sC;
						},
						get children() {
							var e = MS();
							return e.firstChild, Y(e, () => i().length - sC, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), z(V, {
		get when() {
			return u0().length;
		},
		get children() {
			var e = jS();
			return Y(e, z(B, {
				get each() {
					return u0().slice(-2);
				},
				children: (e) => (() => {
					var t = FS(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return Y(n, () => e.reason, null), Y(n, (() => {
						var t = U(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), Y(n, (() => {
						var t = U(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => f0(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), Y(e, z(V, {
				get when() {
					return u0().length > sC;
				},
				get children() {
					var e = AS(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, Y(t, () => u0().length - sC, n), e;
				}
			}), null), e;
		}
	})];
}
function lC() {
	return [
		z(V, {
			get when() {
				return i0();
			},
			children: (e) => (() => {
				var t = RS(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return Y(i, () => e().mine), Y(a, () => e().theirs), o.$$click = () => void F0(), q(s, "click", I0, !0), t;
			})()
		}),
		z(V, {
			get when() {
				return U(() => !!n0())() && !i0();
			},
			get children() {
				return IS();
			}
		}),
		z(V, {
			get when() {
				return o0();
			},
			get children() {
				var e = LS();
				return Y(e, o0), e;
			}
		}),
		z(V, {
			get when() {
				return ty();
			},
			children: (e) => (() => {
				var t = zS(), n = t.firstChild, r = n.nextSibling;
				return Y(n, () => e().text), q(r, "click", oy, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function uC(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
var dC = 280, fC = (e) => e < 470 ? "s" : e < 620 ? "m" : e < 820 ? "l" : "xl";
function pC(e) {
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
	let c = () => !!Q1() || W_() > 0 || B0();
	return {
		open: D((e) => e0() || C0() && c() || e && (t() || py() || !!dy() || jn()), !1),
		onFocusIn: () => n(!0),
		onFocusOut: a
	};
}
function mC(e) {
	let t = Dt(), [n, r] = C(0), i, a, o = () => C0(), s = pC(() => i), c = () => !e.phone && s.open(), [l, u] = C(window.innerWidth), d = () => {
		u(window.innerWidth), queueMicrotask(m);
	};
	e.phone || (window.addEventListener("resize", d), P(() => window.removeEventListener("resize", d)));
	let f = () => fC(l() - (an() ? dC : 0)), p = () => yy() || !!e.session.state.index?.working || n() > 0, m = () => {
		let t = b0();
		if (!a || !t) return;
		let n;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, t = i?.querySelector(".composer-tray")?.offsetHeight ?? 0, r = i ? i.offsetHeight - a.offsetHeight : 0;
			n = Math.max(36, Math.min(e * .4 - t, e * 2 / 3 - r));
		} else n = window.innerHeight / 3;
		t.grow(n);
	};
	E(() => {
		e.phone && P(uC(() => queueMicrotask(m)));
	}), E(() => {
		Q1(), e0(), W_(), c(), f(), queueMicrotask(m);
	}), E(() => {
		yy() || cy(!1);
	}), E(() => {
		_y() || (uy(null), fy(null));
	});
	let h = 0, g = new ResizeObserver(() => {
		i && !e.phone && i.offsetWidth !== h && (h = i.offsetWidth, m());
		let t = i ? i.offsetHeight + (e.phone ? 0 : parseFloat(getComputedStyle(i).bottom) || 0) : 0;
		document.documentElement.style.setProperty("--composer-h", `${t}px`), Sn() && Xn();
	});
	N(() => g.observe(i)), P(() => {
		g.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let _ = () => {
		let e = b0();
		e && J8(e.text(), e.caret());
	}, v = () => {
		m(), _();
	}, y = D(() => !e.phone && !!e.session.page && !!e.session.state.index?.vim);
	E(() => {
		y() && P(P6(e.session, t));
	});
	let b = () => {
		let e = a6();
		return !!e && e.mode === "normal" && !e.pending && !e.recording && !e.blocking;
	};
	E(M(a6, (e) => {
		e && _();
	}));
	let x = (e) => b0()?.edit(e), S = (e) => {
		let t = b0();
		if (!t) return;
		let n = $8(t.text(), e);
		n && x(n);
	}, w = jx();
	E(() => w.changed(Q1()));
	let O = (e) => {
		let t = b0();
		if (!t) return;
		_();
		let n = I8().findIndex((t) => s8(t) === e), r = t.text(), i = w.composing(), a = n < 0 ? void 0 : $8(r, n);
		if (!a) return;
		w.drop(), x(a);
		let o = a.caret - e.length;
		i && w.arm({
			before: r,
			edit: a,
			from: o,
			typed: r.slice(o, r.length - (a.text.length - a.caret))
		});
	}, k = {
		start: () => w.start(),
		end: (e) => {
			let t = a && w.end(a.value, e.data);
			t && x(t);
		},
		input: (e) => w.input(a.value, e.inputType ?? ""),
		blur: () => w.blur()
	}, A = () => e.phone && z8() === "word", j = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), F = (e) => {
		if (!e.isComposing) {
			if (y4(e)) e.preventDefault(), e.stopPropagation(), wy();
			else {
				if (!e.altKey && !e.metaKey && !e.ctrlKey) {
					let t = Q8(e.key, e.shiftKey);
					if (t) {
						e.preventDefault(), t === "close" && e.stopPropagation(), t === "choose" && S();
						return;
					}
				}
				b0()?.key(e) || (e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), j0(), a?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), W0("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), w0() && W0("steer")));
			}
		}
	}, I = async (t) => {
		w.drop(), await W0(t), !e.phone || o0() || Q1() || W_() || H0() || (a?.blur(), Xn());
	};
	E(() => {
		let e = H0();
		e && (K_() || !B0() || !o() ? U0(null) : G_() || (U0(null), queueMicrotask(() => void I(e))));
	});
	let ee = () => o() ? z0() : null, te = (t) => {
		if (e.phone || !H_()) return;
		let n = P3(t.clipboardData);
		n && (t.preventDefault(), c1(n, { pasted: !0 }));
	}, ne = iC ? "⌘" : "Ctrl", re = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", L = () => o() ? Y8(Q1()) : null, ie = () => !!L()?.entry, ae = () => H0() ? e.phone ? "Waiting…" : "Sending when uploaded…" : ie() ? "Run" : n() ? "Queue" : "Send", oe = () => R8() && !B8();
	return [z(V, {
		get when() {
			return !e.phone;
		},
		get children() {
			return BS();
		}
	}), (() => {
		var t = QS(), l = t.firstChild, u = l.nextSibling, d = u.firstChild;
		t.$$mousedown = (t) => {
			!e.phone && o() && t.target === t.currentTarget && (t.preventDefault(), a?.focus());
		}, q(t, "focusout", s.onFocusOut, !0), q(t, "focusin", s.onFocusIn, !0);
		var m = i;
		return typeof m == "function" ? J(m, t) : i = t, Y(l, z(lC, {}), null), Y(l, z(V, {
			get when() {
				return U(() => !(!L() || L().entry))() && !oe();
			},
			get children() {
				var e = VS(), t = e.firstChild;
				return t.firstChild, Y(t, () => L().name, null), e;
			}
		}), null), Y(l, z(V, {
			get when() {
				return U(() => !!(e.phone && e0() && ie()))() && !oe();
			},
			get children() {
				var e = HS();
				return Y(e, () => L().entry.description), e;
			}
		}), null), Y(l, z(cC, {
			get session() {
				return e.session;
			},
			onWaiting: r
		}), null), Y(l, z(V, {
			get when() {
				return !e.phone;
			},
			get children() {
				return z(DS, {});
			}
		}), null), Y(l, z(V, {
			get when() {
				return o();
			},
			get children() {
				return [
					z(Gx, {}),
					z(V, {
						get when() {
							return U(() => !!y())() && r6() === "stuck";
						},
						get children() {
							var e = US(), t = e.firstChild.nextSibling;
							return q(t, "click", E6, !0), t.$$mousedown = (e) => e.preventDefault(), e;
						}
					}),
					z(V, {
						get when() {
							return U(() => !!y())() && s6();
						},
						children: (e) => (() => {
							var t = $S(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
							return Y(t, e, n), q(r, "click", D6, !0), r.$$mousedown = (e) => e.preventDefault(), t;
						})()
					}),
					z(V, {
						get when() {
							return ee();
						},
						get children() {
							var e = WS();
							return Y(e, ee), e;
						}
					}),
					z(V, {
						get when() {
							return V0();
						},
						get children() {
							var e = GS(), t = e.firstChild.nextSibling;
							return t.nextSibling, Y(e, (() => {
								var e = U(() => I1().length === 1);
								return () => e() ? "note, which waits" : `${I1().length} notes, which wait`;
							})(), t), e;
						}
					}),
					z(V, {
						get when() {
							return W_();
						},
						get children() {
							return z(Wx, { onEmpty: () => a?.focus() });
						}
					})
				];
			}
		}), null), Y(t, z(V, {
			get when() {
				return o();
			},
			get children() {
				return [
					z(hC, {
						get phone() {
							return e.phone;
						},
						changed: v,
						onKey: F,
						sync: _,
						nav: j,
						onPaste: te,
						setRef: (e) => {
							a = e;
						},
						composition: k,
						get vim() {
							return y();
						},
						get children() {
							return z(V, {
								get when() {
									return U(() => !!R8())() && A();
								},
								get children() {
									return z(kx, { onChoose: O });
								}
							});
						}
					}),
					z(V, {
						get when() {
							return U(() => !!R8())() && !A();
						},
						get children() {
							return z(wx, {
								composer: i,
								field: () => a?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: S
							});
						}
					}),
					z(Tx, {}),
					(() => {
						var e = KS();
						return Y(e, E_), e;
					})()
				];
			}
		}), u), Y(d, z(V, {
			get when() {
				return U(() => !(e.phone || !o()))() && H_();
			},
			get children() {
				return z(Yx, { phone: !1 });
			}
		}), null), Y(d, z(V, {
			get when() {
				return _y();
			},
			get children() {
				return [z(K6, { get short() {
					return e.phone || !c() || f() === "s" || f() === "m";
				} }), z(q6, {})];
			}
		}), null), Y(d, z(V, {
			get when() {
				return !e.phone;
			},
			get children() {
				return z(F7, {
					get session() {
						return e.session;
					},
					inline: !0
				});
			}
		}), null), Y(u, z(V, {
			get when() {
				return U(() => !!(y() && o() && e0()))() && a6();
			},
			get fallback() {
				return (() => {
					var t = tC();
					return Y(t, z(V, {
						get when() {
							return U(() => !!o())() && e0();
						},
						get children() {
							return z(V, {
								get when() {
									return ie();
								},
								get fallback() {
									return (() => {
										var t = nC(), n = t.firstChild, r = n.nextSibling;
										return r.nextSibling, Y(t, ne, n), Y(t, () => w0() && (e.phone || p()) ? " · Alt+Enter steer" : "", r), t;
									})();
								},
								get children() {
									var e = eC(), t = e.firstChild;
									return t.firstChild, t.nextSibling, Y(t, () => L().name, null), Y(e, () => L().entry.description, null), e;
								}
							});
						}
					})), t;
				})();
			},
			get children() {
				return z(l3, {
					state: a6,
					get hint() {
						return U(() => !!L()?.entry)() ? L().entry.description : `${ne}+Enter send${w0() && p() ? " · Alt+Enter steer" : ""}${b() ? " · Esc leave" : ""}`;
					}
				});
			}
		}), null), Y(u, z(V, {
			get when() {
				return U(() => !e.phone)() && o();
			},
			get children() {
				return qS();
			}
		}), null), Y(u, z(V, {
			get when() {
				return !e.phone;
			},
			get children() {
				return z(O7, {
					get session() {
						return e.session;
					},
					get model() {
						return !_y();
					}
				});
			}
		}), null), Y(u, z(V, {
			get when() {
				return !e.phone || !o();
			},
			get children() {
				return z(Q6, {
					isMac: iC,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), Y(u, z(V, {
			get when() {
				return o();
			},
			get children() {
				return [
					z(V, {
						get when() {
							return U(() => !!w0())() && (e.phone || p());
						},
						get children() {
							var e = JS();
							return e.$$click = () => void I("steer"), e.$$mousedown = (e) => e.preventDefault(), T((t) => {
								var n = c0() || !B0() || !!ee(), r = ee() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && K(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var t = XS();
						return t.$$click = () => void I("submit"), t.$$mousedown = (e) => e.preventDefault(), Y(t, z(V, {
							get when() {
								return !e.phone;
							},
							get fallback() {
								return ae();
							},
							get children() {
								return [(() => {
									var e = YS();
									return Y(e, ae), T(() => e.classList.toggle("plain", ae() === "Send")), e;
								})(), z(Ec, {})];
							}
						})), T((e) => {
							var r = ee() ?? (H0() ? "Sends once the attachments are uploaded" : ie() ? `Run /${L().name} (${ne}+Enter)` : n() ? `Claude is busy: this will wait for its turn (${ne}+Enter)` : `Send (${ne}+Enter)`), i = H0() ? "Sending when uploaded" : ie() ? `Run /${L().name}` : n() ? "Send: waits for Claude" : void 0, a = n() ? "" : void 0, o = H0() ? "" : void 0, s = ee() ? "composer-blocked" : void 0, c = c0() || !B0() || !!ee();
							return r !== e.e && K(t, "title", e.e = r), i !== e.t && K(t, "aria-label", e.t = i), a !== e.a && K(t, "data-waiting", e.a = a), o !== e.o && K(t, "data-armed", e.o = o), s !== e.i && K(t, "aria-describedby", e.i = s), c !== e.n && (t.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), t;
					})(),
					z(V, {
						get when() {
							return H0();
						},
						get children() {
							var e = ZS();
							return e.$$click = () => U0(null), e.$$mousedown = (e) => e.preventDefault(), Y(e, z(Rc, { size: 12 })), e;
						}
					})
				];
			}
		}), null), Y(t, z(V, {
			get when() {
				return U(() => !!_y())() && ly();
			},
			keyed: !0,
			children: (e) => z(ob, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: i,
				get children() {
					return z(V, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return z(Fb, {});
						},
						get children() {
							return z(hb, {});
						}
					});
				}
			})
		}), null), Y(t, z(V, {
			get when() {
				return U(() => !!_y())() && dy();
			},
			keyed: !0,
			children: (e) => z(_b, { get title() {
				return re();
			} })
		}), null), T((n) => {
			var r = !e.phone, i = !!c(), a = !(e.phone || f() !== "s"), s = !(e.phone || f() !== "s" && f() !== "m"), l = !(e.phone || f() !== "xl"), d = !!e0(), p = !!c0(), m = !!e.phone, h = !o(), g = !!(py() || R8()), _ = !!(o() && W_() > 0), v = !!(_y() || !e.phone && o() && H_());
			return r !== n.e && t.classList.toggle("island", n.e = r), i !== n.t && t.classList.toggle("open", n.t = i), a !== n.a && t.classList.toggle("isl-s", n.a = a), s !== n.o && t.classList.toggle("isl-m", n.o = s), l !== n.i && t.classList.toggle("isl-xl", n.i = l), d !== n.n && t.classList.toggle("focused", n.n = d), p !== n.s && t.classList.toggle("sending", n.s = p), m !== n.h && t.classList.toggle("phone", n.h = m), h !== n.r && t.classList.toggle("no-field", n.r = h), g !== n.d && t.classList.toggle("pop-open", n.d = g), _ !== n.l && t.classList.toggle("has-att", n.l = _), v !== n.u && u.classList.toggle("has-tools", n.u = v), n;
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
		}), t;
	})()];
}
function hC(e) {
	let t;
	return N(() => {
		e.setRef(t);
		let n = K4(t, e.changed), r = D(() => e.vim && r6() !== "failed");
		y0(n), E(() => {
			r() && (y0(M6(t)), document.activeElement === t && O6(), P(() => {
				N6(), y0(n), queueMicrotask(e.changed);
			}));
		}), P(K0()), P(() => {
			y0(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = rC(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		Y(r, z(V, {
			get when() {
				return U(() => !!e.phone)() && H_();
			},
			get children() {
				return z(Yx, { phone: !0 });
			}
		})), q(i, "compositionend", e.composition.end), q(i, "compositionstart", e.composition.start), q(i, "click", e.sync, !0), i.$$keyup = (t) => {
			(!e.nav.has(t.key) || t.key.startsWith("Arrow") && q8()) && e.sync();
		}, q(i, "paste", e.onPaste), q(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			e.composition.blur(), t0(!1), e.sync(), j0();
		}), i.addEventListener("focus", () => {
			t0(!0), O6(), A0(), N8(), e.sync();
		}), i.$$input = (t) => {
			e.composition.input(t), b0()?.input();
		};
		var o = t;
		return typeof o == "function" ? J(o, i) : t = i, K(i, "spellcheck", !1), Y(n, z(V, {
			get when() {
				return U(() => !!e.vim)() && r6() !== "failed";
			},
			get children() {
				return z(M3, {
					state: a6,
					input: t,
					maxRows: b6,
					onMouse: k6,
					onMetrics: j6
				});
			}
		}), a), Y(n, () => e.children, a), Y(a, z(V, {
			get when() {
				return e.phone;
			},
			get children() {
				return [z(V, {
					get when() {
						return U(() => !!_y())() && !e0();
					},
					get children() {
						return z(J6, {});
					}
				}), z(Q6, {
					isMac: iC,
					phone: !0
				})];
			}
		})), T((e) => {
			var t = _y() ? "combobox" : void 0, n = _y() ? "true" : void 0, r = _y() ? "list" : void 0, a = _y() ? R8() ? "true" : "false" : void 0, o = _y() ? mx : void 0, s = K8() === void 0 ? void 0 : hx(K8());
			return t !== e.e && K(i, "role", e.e = t), n !== e.t && K(i, "aria-multiline", e.t = n), r !== e.a && K(i, "aria-autocomplete", e.a = r), a !== e.o && K(i, "aria-expanded", e.o = a), o !== e.i && K(i, "aria-controls", e.i = o), s !== e.n && K(i, "aria-activedescendant", e.n = s), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0
		}), T(() => i.value = Q1()), n;
	})();
}
G([
	"mousedown",
	"click",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var gC = /*#__PURE__*/ W("<div class=files-edge data-testid=files-edge>"), _C = /*#__PURE__*/ W("<button type=button class=fp-review data-testid=files-review title=\"Review every change of the session\">Review changes"), vC = /*#__PURE__*/ W("<ul>"), yC = /*#__PURE__*/ W("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), bC = /*#__PURE__*/ W("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), xC = /*#__PURE__*/ W("<span class=fp-nomd>not Markdown"), SC = /*#__PURE__*/ W("<button type=button class=fp-diff data-testid=files-diff>Diff"), CC = /*#__PURE__*/ W("<li class=fp-row><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function wC(e, t) {
	let n = Dt(), r = e.useTurn(t), [i] = k(() => {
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
function TC(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = D(() => Sr(t(), wn(), _r())), i = wC(e.session, wn), a = () => t()?.files.length ?? 0;
	E(() => {
		Z().classList.toggle("files-visible", gr());
	});
	let o = () => yi(e.session.state), s = () => _r() ? "s" : `t:${wn()}`, c = (e) => {
		lr() && vn(!1), bi({
			scope: e ? s() : "s",
			...e ? { path: e } : {}
		});
	}, l = (e) => {
		if (o() && !e.isMarkdown) return c(e.path);
		br(s()), Tr(e.path);
	};
	return z(V, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = gC();
				return q(e, "mouseleave", hr), q(e, "mouseenter", mr), e;
			})(), (() => {
				var e = yC(), t = e.firstChild.firstChild, a = t.nextSibling, s = a.nextSibling;
				return q(e, "mouseleave", hr), q(e, "mouseenter", mr), Y(t, (() => {
					var e = U(() => !!_r());
					return () => e() ? "All edited files" : `Edited in turn ${wn()}`;
				})()), a.$$click = () => vr(!_r()), q(s, "click", yn, !0), Y(e, z(V, {
					get when() {
						return o();
					},
					get children() {
						var e = _C();
						return e.$$click = () => c(), e;
					}
				}), null), Y(e, z(V, {
					get when() {
						return r().length;
					},
					get fallback() {
						return bC();
					},
					get children() {
						var e = vC();
						return Y(e, z(B, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = CC(), r = t.firstChild, a = r.firstChild, s = a.nextSibling;
								return r.$$click = () => l(e), Y(a, () => xr(n(), e.path)), Y(s, z(V, {
									get when() {
										return !_r();
									},
									get fallback() {
										return [
											U(() => e.edits),
											"x, turn",
											U(() => e.turns.length > 1 ? "s" : ""),
											" ",
											U(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), Y(s, z(V, {
									get when() {
										return U(() => !e.isMarkdown)() && !o();
									},
									get children() {
										return xC();
									}
								}), null), Y(t, z(V, {
									get when() {
										return o();
									},
									get children() {
										var t = SC();
										return t.$$click = () => c(e.path), T((r) => {
											var i = `Diff of ${xr(n(), e.path)}`, a = _r() ? "Its change over the session" : `Its change in turn ${wn()}`;
											return i !== r.e && K(t, "aria-label", r.e = i), a !== r.t && K(t, "title", r.t = a), r;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), T((t) => {
									var n = X() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && K(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), T((t) => {
					var n = !!gr(), r = !!_n(), i = !gr(), o = !!_r(), c = !!_n();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && K(e, "aria-hidden", t.a = i), o !== t.o && a.classList.toggle("active", t.o = o), c !== t.i && s.classList.toggle("active", t.i = c), t;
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
G(["click"]);
// src/web/conversation/FileView.tsx
var EC = /*#__PURE__*/ W("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), DC = /*#__PURE__*/ W("<div class=\"rv-seg fv-switch\"role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=true data-testid=fv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=false data-testid=fv-diff>Diff"), OC = /*#__PURE__*/ W("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function kC(e) {
	let t = Dt(), n, r, [i, a] = C(null), [o, s] = C(null), c = 0, l = 0;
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
		let e = X();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), N(() => {
		P(e.session.onFile((e) => {
			let t = X();
			t && e.path === t && u(t);
		})), P(Dr());
	});
	let d = e.session.state.status;
	E(() => {
		let t = e.session.state.status, n = X();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), E(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		$l(e, { demote: !1 }).then(async (e) => {
			t === c && (await cu(r, e), t === c && (il(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), N(() => {
		let e = (e) => {
			if (!X() || hn() || e.isComposing) return;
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
		var t = EC(), i = t.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
		t.addEventListener("wheel", (e) => e.stopPropagation());
		var u = n;
		typeof u == "function" ? J(u, t) : n = t, q(a, "click", Er, !0), Y(s, (() => {
			var e = U(() => !!X());
			return () => e() ? xr(f(), X()) : "";
		})()), Y(i, z(V, {
			get when() {
				return U(() => !!yi(e.session.state))() && X();
			},
			children: (e) => (() => {
				var t = DC(), n = t.firstChild.nextSibling;
				return n.$$click = () => bi({
					scope: yr(),
					path: e(),
					fromFile: !0
				}), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = OC(), n = t.firstChild;
				return Y(t, e, n), Y(n, X), t;
			})()
		}), c);
		var d = r;
		return typeof d == "function" ? J(d, l) : r = l, T((e) => {
			var n = !!X(), r = !X(), i = X() ?? "";
			return n !== e.e && t.classList.toggle("open", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && K(s, "title", e.a = i), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), t;
	})();
}
G(["click"]);
// src/web/conversation/review/goto.ts
async function AC(e, t, n) {
	Si(), await Q(() => !hi(), 2e3), e.ensureLoaded(t), Yn(t, { align: "start" });
	let r = await Q(() => {
		let n = e.state.turns[t];
		return n?.state === "data" ? n : null;
	}, 4e3);
	if (!r) return;
	for (let e of r.turn.items) e.kind === "tools" && e.calls.some((e) => e.id === n) && (fn(`g:${e.calls[0].id}`, !0), fn(`c:${n}`, !0));
	let i = await Q(() => document.querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3);
	i && (await ta(i), $n(), window.scrollBy({
		top: i.getBoundingClientRect().top - Qi() - 8,
		behavior: "instant"
	}), i.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/review/FileList.tsx
var jC = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-list-cut>Showing <!> of <!> files: not all are listed."), MC = /*#__PURE__*/ W("<nav class=rv-list aria-label=\"Changed files\"data-testid=rv-list><ul>"), NC = /*#__PURE__*/ W("<span class=add>+"), PC = /*#__PURE__*/ W("<span class=del>−"), FC = /*#__PURE__*/ W("<li><button type=button class=rv-li data-testid=rv-li><span class=rv-li-path><span class=rv-li-dir></span><span class=rv-li-name></span></span><span class=rv-li-counts></span><span class=rv-tick aria-hidden=true>"), IC = /*#__PURE__*/ W("<span class=rv-dim> edit<!> · turn<!> ");
function LC(e) {
	return (() => {
		var t = MC(), n = t.firstChild;
		return Y(t, z(V, {
			get when() {
				return e.truncated;
			},
			get children() {
				var t = jC(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
				return r.nextSibling, Y(t, () => e.files.length.toLocaleString("en-US"), n), Y(t, () => (e.total ?? 0).toLocaleString("en-US"), r), t;
			}
		}), n), Y(n, z(B, {
			get each() {
				return e.files;
			},
			children: (t) => {
				let [n, r] = zu(e.shown(t.path)), i = () => t.add !== void 0 && t.add >= 0;
				return (() => {
					var a = FC(), o = a.firstChild, s = o.firstChild, c = s.firstChild, l = c.nextSibling, u = s.nextSibling, d = u.nextSibling;
					return o.$$click = () => e.onPick(t.path), Y(o, z(nf, { get status() {
						return t.status;
					} }), s), Y(c, n), Y(l, r), Y(u, z(V, {
						get when() {
							return i();
						},
						get fallback() {
							return z(V, {
								get when() {
									return t.edits;
								},
								children: (e) => (() => {
									var n = IC(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling.nextSibling;
									return a.nextSibling, Y(n, e, r), Y(n, () => e() === 1 ? "" : "s", i), Y(n, () => t.turns.length === 1 ? "" : "s", a), Y(n, () => t.turns.join(", "), null), n;
								})()
							});
						},
						get children() {
							return [
								(() => {
									var e = NC();
									return e.firstChild, Y(e, () => t.add, null), e;
								})(),
								" ",
								(() => {
									var e = PC();
									return e.firstChild, Y(e, () => t.del ?? 0, null), e;
								})()
							];
						}
					})), Y(d, () => e.viewed(t.path) ? "✓" : ""), T((n) => {
						var r = e.current === t.path, a = !!e.viewed(t.path), s = t.path, c = e.current === t.path ? "true" : void 0, l = `${e.shown(t.path)}, ${t.status ? Vu[t.status] : "changed"}${i() ? `, ${t.add} added, ${t.del ?? 0} removed` : ""}${e.viewed(t.path) ? ", viewed" : ""}`;
						return r !== n.e && o.classList.toggle("current", n.e = r), a !== n.t && o.classList.toggle("viewed", n.t = a), s !== n.a && K(o, "data-path", n.a = s), c !== n.o && K(o, "aria-current", n.o = c), l !== n.i && K(o, "aria-label", n.i = l), n;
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
G(["click"]);
// src/web/conversation/review/live.ts
var RC = 300;
function zC(e, t) {
	let n = e.state.turns[t];
	if (n?.state !== "data") return "";
	let r = [];
	for (let e of n.turn.items) if (e.kind === "tools") for (let t of e.calls) (t.change || t.status !== "running") && r.push(`${t.id}:${t.change?.ref ?? t.status}`);
	return r.join(",");
}
var BC = (e) => {
	let t = e.state.index?.turns.at(-1);
	return t && !t.sealed ? t.n : null;
};
function VC(e, t) {
	return x((n) => {
		let r = pi(e.key), i = mi(e.key), a = fi(e.key), o, s = (e) => {
			clearTimeout(o), o = setTimeout(e, RC);
		};
		if (r !== null) E(M(() => BC(t) === r ? zC(t, r) : null, (t, n) => {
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
			let e = BC(t);
			return e === null ? null : zC(t, e);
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
var HC = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function UC(e) {
	let t = (t) => {
		if (t.isComposing || hn() || J0() || py() || HC(t.target)) return;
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
function WC(e, t) {
	if (!e.agents.on()) return [];
	let n = e.agents.state, r = /* @__PURE__ */ new Set(), i = e.state.turns[t];
	if (i?.state === "data") {
		for (let e of i.turn.items) if (e.kind === "tools") for (let t of e.calls) t.agent && r.add(t.agent);
	}
	for (let e of n.order) n.agents[e]?.turn === t && r.add(e);
	return [...r].map((e) => n.agents[e]).filter((e) => !!e && (e.edits ?? 0) > 0).sort((e, t) => e.startedAt - t.startedAt).map((e) => e.id);
}
var GC = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]);
function KC(e, t, n, r) {
	let i = D(() => {
		let n = t(), r = n ? pi(n) : null;
		return r === null ? [] : WC(e, r);
	}, [], { equals: GC }), a = /* @__PURE__ */ new Map(), [o, s] = C([]);
	return E(M(i, (t) => {
		for (let [e, n] of a) t.includes(e) || (n.stop(), a.delete(e));
		for (let i of t) {
			if (a.has(i)) continue;
			let t = wd(`a:${i}`, {
				session: e,
				client: n,
				onChange: r
			});
			t.refresh();
			let o = VC(t, e);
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
var qC = (e) => e ? `${e.type}${e.description ? `: ${e.description}` : ""}` : "Agent";
function JC(e) {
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
var YC = (e, t, n, r) => [{
	model: e,
	key: t,
	files: n
}, ...r.map((e) => ({
	model: e.model,
	key: e.model.key,
	files: e.model.list().files
}))], XC = /*#__PURE__*/ W("<button type=button class=rv-icon data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), ZC = /*#__PURE__*/ W("<button type=button class=rv-icon data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), QC = /*#__PURE__*/ W("<span class=add>+"), $C = /*#__PURE__*/ W("<span class=del>−"), ew = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-list-btn title=\"Files (t)\">Files"), tw = /*#__PURE__*/ W("<div class=rv-seg role=group aria-label=\"Diff view\"><button type=button class=rv-seg-btn data-testid=rv-unified>Unified</button><button type=button class=rv-seg-btn data-testid=rv-split>Split"), nw = /*#__PURE__*/ W("<span class=\"rv-dim rv-ago\"data-testid=rv-ago>"), rw = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-refresh title=\"Refresh (r)\">"), iw = /*#__PURE__*/ W("<div class=rv-dropdown data-testid=rv-dropdown>"), aw = /*#__PURE__*/ W("<div class=rv-side>"), ow = /*#__PURE__*/ W("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), sw = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), cw = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), lw = /*#__PURE__*/ W("<div class=\"rv-note rv-err\"data-testid=rv-refresh-failed> <button type=button class=rv-btn>Retry"), uw = /*#__PURE__*/ W("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), dw = /*#__PURE__*/ W("<div class=review-view data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rv-bar data-testid=rv-bar><div class=rv-bar-row><button type=button class=\"btn btn-text\"data-testid=review-back title=\"Back to the conversation (Esc)\">← Conversation</button><h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: </h2><div class=\"rv-seg rv-scopes\"role=group aria-label=Scope><span class=rv-turn-step><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button></span><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><span class=rv-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></span><span class=rv-spacer></span></div></div><div class=rv-body><div class=rv-col data-testid=rv-col><div class=rv-files></div></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), fw = /*#__PURE__*/ W("<div class=rv-seg role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=false data-testid=rv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=true data-testid=rv-diff>Diff"), pw = /*#__PURE__*/ W("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), mw = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable> <button type=button class=rv-btn>Retry"), hw = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\">Loading…"), gw = /*#__PURE__*/ W("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), _w = 900, vw = 1e3, yw = 1500;
function bw(e) {
	let t = xu(Dt()), n, r, i, a, [o, s] = C(null), [c, l] = C(), [u, d] = C(0), [f, p] = C(1200), [m, h] = C(!1), [g, _] = C(""), [v, y] = C(Date.now()), [b, x] = C(!1), [S, w] = C(48), O = hi, k = () => O()?.scope ?? null, A = () => e.session.state.index?.meta?.workspace, F = () => o()?.list() ?? {
		state: "loading",
		files: []
	}, I = () => F().files, ee = D(() => I().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), te = (e) => I().find((t) => t.path === e) ?? { path: e }, ne = () => u() >= _w, re = () => ri() === "split" && ne() ? "split" : "unified", L = () => f() < vw, ie = () => Mi() && !L(), ae = () => {
		let e = k();
		return e ? mi(e) : null;
	}, oe = (e) => ae() ? e : xr(A(), e), se = (e) => ae() ? `${F().root ?? ""}/${e}` : e, ce = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), le = () => n.getBoundingClientRect().top + r.getBoundingClientRect().height, ue = () => [...i.querySelectorAll(".rv-files section.rv-file")], de = (e) => ue().find((t) => t.dataset.path === e), fe = null, R = 0, pe = 0;
	function me() {
		let e = le();
		for (let t of ue()) {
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
	function he(e) {
		let t = de(e.path);
		if (!t) return;
		if (e.old === void 0 && e.new === void 0) return t;
		let n = `tr.dl${e.old === void 0 ? "" : `[data-old="${e.old}"]`}${e.new === void 0 ? "" : `[data-new="${e.new}"]`}`;
		return t.querySelector(n) ?? t;
	}
	function ge() {
		if (!fe || performance.now() > pe) {
			fe = null;
			return;
		}
		let e = he(fe);
		if (!e) return;
		let t = e.matches("section") && (fe.old !== void 0 || fe.new !== void 0) ? 0 : fe.offset, r = e.getBoundingClientRect().top - le() - t;
		Math.abs(r) >= 1 && (n.scrollTop += r);
	}
	function _e(e) {
		(!fe || performance.now() > pe) && (fe = me()), pe = performance.now() + yw, e?.(), queueMicrotask(ge), requestAnimationFrame(ge);
	}
	let ve = () => {
		fe = null, R++;
	}, ye = /* @__PURE__ */ new Set(), be, xe = (e) => {
		ye.add(e), clearTimeout(be), be = setTimeout(() => {
			let e = ye.size;
			ye = /* @__PURE__ */ new Set(), _(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, Se = (e) => {
		_e(), xe(e);
	}, Ce = null;
	E(() => {
		let e = o(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = Ce?.m === e ? Ce.files : null;
		if (Ce = {
			m: e,
			files: t.files
		}, n) for (let e of ju(n, t.files)) xe(e);
	}), E(M(k, (r) => {
		if (j(o)?.dispose(), !r) {
			s(null);
			return;
		}
		let a = wd(r, {
			session: e.session,
			client: t,
			onChange: Se
		});
		s(a), l(zi(r).current), a.refresh();
		let c = VC(a, e.session);
		P(() => {
			c(), a.dispose();
		});
		let u = j(O);
		Q(() => (a.list().state !== "loading" || a.list().files.length) && i.isConnected, 8e3).then(() => {
			k() === r && (u?.agent ? ke(u.agent, u.path) : u?.path ? Oe(u.path) : n.scrollTop = zi(r).scroll);
		});
	})), E(M(() => O()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !O()?.agent && Oe(e);
	}, { defer: !0 })), E(M(() => O()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && ke(e, O()?.path);
	}, { defer: !0 }));
	let we = KC(e.session, k, t, Se);
	E(M(() => !!O(), (e) => {
		Z().classList.toggle("review-open", e), e && queueMicrotask(() => a?.focus({ preventScroll: !0 }));
	})), P(() => Z().classList.remove("review-open"));
	let Te = () => {
		let e = k();
		e && (zi(e).scroll = n.scrollTop);
	};
	N(() => {
		P(Ti());
		let e = new ResizeObserver(() => {
			d(i.clientWidth), p(n.clientWidth);
			let e = r.getBoundingClientRect().height;
			n.style.setProperty("--rv-bar-h", `${e}px`), w(e), ge();
		});
		e.observe(i), e.observe(n), e.observe(r);
		let t = new ResizeObserver(() => ge());
		t.observe(i.querySelector(".rv-files")), P(() => {
			e.disconnect(), t.disconnect();
		});
		let a = setInterval(() => y(Date.now()), 5e3);
		P(() => clearInterval(a));
	});
	let Ee, De = /* @__PURE__ */ new Set();
	E(() => {
		if (I(), !O()) return;
		Ee?.disconnect(), De.clear();
		let e = Math.ceil(S());
		Ee = new IntersectionObserver((e) => {
			for (let t of e) {
				let e = t.target.dataset.path;
				!t.isIntersecting && t.boundingClientRect.top < (t.rootBounds?.top ?? 0) ? De.add(e) : De.delete(e);
			}
			let t = I().map((e) => e.path), n = t[0];
			for (let e of t) De.has(e) && (n = e);
			l(n);
			let r = k();
			r && (zi(r).current = n);
		}, {
			root: n,
			rootMargin: `-${e + 2}px 0px 0px 0px`,
			threshold: [0, 1]
		}), queueMicrotask(() => {
			for (let e of i.querySelectorAll(".rv-files .rv-sentinel")) Ee.observe(e);
		});
	}), P(() => Ee?.disconnect());
	function Oe(e) {
		ve(), h(!1);
		let t = ++R, r = 0, i = () => {
			if (t !== R) return;
			let a = de(e);
			if (!a) return r++ < 30 ? requestAnimationFrame(i) : void 0;
			let o = a.getBoundingClientRect().top - le();
			Math.abs(o) >= 1 && (n.scrollTop += o), l(e), r++ < 20 && setTimeout(i, 50);
		};
		i();
	}
	function ke(e, t) {
		ve();
		let r = ++R, a = () => {
			let n = i.querySelector(`[data-agent-part="${CSS.escape(e)}"]`);
			return !n || !t ? n : [...n.querySelectorAll("section.rv-file")].find((e) => e.dataset.path === t) ?? null;
		};
		Q(() => (r === R ? a() : null) || (r === R ? null : "gone"), 8e3).then((e) => {
			if (!e || e === "gone" || r !== R) return;
			let t = 0, i = () => {
				if (r !== R) return;
				let e = a();
				if (!e) return;
				let o = e.getBoundingClientRect().top - le();
				Math.abs(o) >= 1 && (n.scrollTop += o), t++ < 20 && setTimeout(i, 50);
			};
			i();
		});
	}
	function Ae() {
		let e = le() + 2, t = I()[0]?.path;
		for (let n of ue()) if (n.getBoundingClientRect().top <= e) t = n.dataset.path;
		else break;
		return t && t !== c() && l(t), t;
	}
	let je = () => Math.max(0, I().findIndex((e) => e.path === Ae())), Me = 0;
	async function Ne(e, t) {
		let r = ++Me, i = le(), a = (e) => {
			let t = e.closest("section")?.querySelector(".rv-fhead");
			return e.getBoundingClientRect().top - i - (t?.getBoundingClientRect().height ?? 36);
		}, s = (e) => {
			R++, n.scrollTop += a(e);
			let t = e.closest("section")?.getAttribute("data-path");
			return t && l(t), e;
		}, c = I(), u = t?.closest(".rv-files section.rv-file"), d = u ? Math.max(0, c.findIndex((e) => e.path === u.dataset.path)) : je(), f = de(c[d]?.path ?? ""), p = f ? [...f.querySelectorAll(".diff-hunk-head")] : [], m = t ? p.filter((e) => e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) : [], h = t ? e > 0 ? p.find((e) => t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) : m.at(-2) : e > 0 ? p.find((e) => a(e) > 2) : [...p].reverse().find((e) => a(e) < -2);
		if (h) return s(h);
		for (let t = d + e; t >= 0 && t < c.length; t += e) {
			let i = c[t], a = Ii(k(), i.path);
			(Li(a).collapsed ?? Lu({
				path: i.path,
				status: i.status,
				add: i.add ?? 0,
				del: i.del ?? 0
			})) && Ri(a, { collapsed: !1 }), R++;
			let l = de(i.path);
			l && (n.scrollTop += l.getBoundingClientRect().top - le());
			let u = await Q(() => {
				let t = de(i.path), n = o()?.file(i.path);
				if (!t || !n || n.state === "loading") return null;
				let r = [...t.querySelectorAll(".diff-hunk-head")];
				return r.length ? e > 0 ? r[0] : r.at(-1) : n.state === "ready" && !n.data.net?.hunks.length && !n.data.edits.some((e) => e.hunks.length) ? "none" : null;
			}, 4e3, () => r !== Me);
			if (r !== Me || !u) return null;
			if (u !== "none") return await new Promise((e) => requestAnimationFrame(e)), s(u);
		}
		return null;
	}
	P(iS({
		step: Ne,
		userMoved: ve
	})), N(() => {
		let e;
		E(M(() => !!O(), (t) => {
			e?.(), e = void 0, t && (e = UC({
				close: Si,
				file: (e) => {
					let t = I()[je() + e];
					t && Oe(t.path);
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
				toggleSplit: () => _e(oi),
				collapseCurrent: () => {
					let e = Ae();
					if (!e) return;
					let t = Ii(k(), e), n = I().find((t) => t.path === e), r = Li(t).collapsed ?? Lu({
						path: e,
						status: n?.status,
						add: n?.add ?? 0,
						del: n?.del ?? 0
					});
					Ri(t, { collapsed: !r }), r || Oe(e);
				},
				toggleAll: () => {
					let e = k(), t = I().some((t) => !(Li(Ii(e, t.path)).collapsed ?? Lu({
						path: t.path,
						status: t.status,
						add: t.add ?? 0,
						del: t.del ?? 0
					})));
					_e(() => {
						for (let n of I()) Ri(Ii(e, n.path), { collapsed: t });
					});
				},
				markViewed: () => {
					let e = Ae(), t = e ? o()?.file(e) : void 0;
					if (!e || t?.state !== "ready") return;
					let n = Ii(k(), e);
					Bi(n, t.data.sig) ? (Hi(n, null), Ri(n, { collapsed: !1 })) : (Hi(n, t.data.sig), Ri(n, { collapsed: !0 }), Oe(e));
				},
				toggleList: () => {
					L() ? h(!m()) : Ni(!Mi());
				},
				switchBase: () => xi({ scope: k() === "g:head" ? "g:branch" : "g:head" }),
				refresh: () => void Pe(),
				userMoved: ve
			}));
		})), P(() => e?.());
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
	let Fe = D(() => JC(YC(o(), k(), I(), we()))), Ie = () => {
		let e = F().fetchedAt;
		if (!e) return "";
		let t = Math.max(0, Math.round((v() - e) / 1e3));
		return t < 5 ? "fetched just now" : t < 60 ? `fetched ${t} s ago` : `fetched ${Math.round(t / 60)} min ago`;
	}, Le = (e) => {
		let t = pi(k());
		if (t === null) return;
		let n = ce(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && xi({ scope: `t:${r}` });
	}, Re = () => {
		let e = k();
		return e && pi(e) !== null ? e : `t:${ce().at(-1) ?? 1}`;
	}, ze = () => {
		let e = k();
		if (!e) return "";
		let t = pi(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, Ve = () => z(LC, {
		get files() {
			return I();
		},
		get current() {
			return c();
		},
		shown: oe,
		onPick: Oe,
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
		var t = dw(), s = t.firstChild, c = s.firstChild, l = c.firstChild, u = l.nextSibling;
		u.firstChild;
		var d = u.nextSibling, f = d.firstChild, p = f.firstChild;
		p.firstChild;
		var _ = f.nextSibling, v = _.nextSibling, y = v.nextSibling, x = d.nextSibling, S = x.firstChild, C = S.nextSibling, w = C.firstChild.nextSibling, E = w.nextSibling.nextSibling;
		E.nextSibling, x.nextSibling;
		var D = s.nextSibling, A = D.firstChild, j = A.firstChild, M = D.nextSibling;
		t.$$touchstart = ve, t.addEventListener("wheel", (e) => {
			e.stopPropagation(), ve();
		}), t.addEventListener("scroll", Te);
		var N = n;
		typeof N == "function" ? J(N, t) : n = t;
		var P = r;
		typeof P == "function" ? J(P, s) : r = s, q(l, "click", Si, !0);
		var le = a;
		typeof le == "function" ? J(le, u) : a = u, Y(u, ze, null), Y(c, z(V, {
			get when() {
				return U(() => !!O()?.fromFile)() && O()?.path;
			},
			children: (e) => (() => {
				var t = fw(), n = t.firstChild;
				return n.$$click = () => Ci(e()), t;
			})()
		}), d), p.$$click = () => xi({ scope: Re() }), Y(p, () => pi(Re()), null), Y(f, z(V, {
			get when() {
				return pi(k() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = XC();
					return e.$$click = () => Le(-1), T(() => e.disabled = !ce().some((e) => e < pi(k()))), e;
				})(), (() => {
					var e = ZC();
					return e.$$click = () => Le(1), T(() => e.disabled = !ce().some((e) => e > pi(k()))), e;
				})()];
			}
		}), null), _.$$click = () => xi({ scope: "s" }), v.$$click = () => xi({ scope: "g:head" }), y.$$click = () => xi({ scope: "g:branch" }), Y(x, () => Fe().files, S), Y(x, () => Fe().files === 1 ? "" : "s", C), Y(x, z(V, {
			get when() {
				return Fe().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = QC();
						return e.firstChild, Y(e, () => Fe().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = $C();
						return e.firstChild, Y(e, () => Fe().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), C), Y(C, () => Fe().viewed, w), Y(C, () => Fe().files, E), Y(c, z(V, {
			get when() {
				return L() || !Mi();
			},
			get children() {
				var e = ew();
				return e.$$click = () => L() ? h(!m()) : Ni(!0), T(() => K(e, "aria-expanded", m())), e;
			}
		}), null), Y(c, z(V, {
			get when() {
				return ne();
			},
			get children() {
				var e = tw(), t = e.firstChild, n = t.nextSibling;
				return t.$$click = () => {
					ri() !== "unified" && _e(oi);
				}, n.$$click = () => {
					ri() !== "split" && _e(oi);
				}, T((e) => {
					var r = re() === "unified", i = re() === "split";
					return r !== e.e && K(t, "aria-pressed", e.e = r), i !== e.t && K(n, "aria-pressed", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), e;
			}
		}), null), Y(c, z(V, {
			get when() {
				return ae();
			},
			get children() {
				return [(() => {
					var e = nw();
					return Y(e, Ie), e;
				})(), (() => {
					var e = rw();
					return e.$$click = () => void Pe(), Y(e, () => b() ? "Refreshing…" : "Refresh"), T(() => e.disabled = b()), e;
				})()];
			}
		}), null), Y(s, z(V, {
			get when() {
				return U(() => !!ae())() && F().base;
			},
			children: (e) => (() => {
				var t = pw();
				return t.firstChild, Y(t, () => e().label, null), t;
			})()
		}), null), Y(s, z(V, {
			get when() {
				return U(() => !!m())() && L();
			},
			get children() {
				var e = iw();
				return e.$$keydown = (e) => {
					e.key === "Escape" && (e.stopPropagation(), h(!1));
				}, Y(e, Ve), e;
			}
		}), null), Y(D, z(V, {
			get when() {
				return ie();
			},
			get children() {
				var e = aw();
				return Y(e, Ve), e;
			}
		}), A);
		var ue = i;
		return typeof ue == "function" ? J(ue, A) : i = A, Y(A, z(Be, { get children() {
			return [
				z(H, {
					get when() {
						return F().state === "unavailable" || F().state === "error" && !I().length;
					},
					get children() {
						var e = ow(), t = e.firstChild, n = t.nextSibling;
						return Y(e, (() => {
							var e = U(() => !!F().notServed);
							return () => e() ? "The review is not available through this app version." : F().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void Pe(), e;
					}
				}),
				z(H, {
					get when() {
						return U(() => F().state === "loading")() && !I().length;
					},
					get children() {
						return sw();
					}
				}),
				z(H, {
					get when() {
						return U(() => !I().length)() && !we().length;
					},
					get children() {
						var e = cw(), t = e.firstChild.nextSibling;
						return t.nextSibling, Y(e, () => ze().toLowerCase(), t), e;
					}
				})
			];
		} }), j), Y(A, z(V, {
			get when() {
				return U(() => F().state === "error")() && I().length;
			},
			get children() {
				var e = lw(), t = e.firstChild, n = t.nextSibling;
				return Y(e, () => F().message, t), n.$$click = () => void Pe(), e;
			}
		}), j), Y(A, z(V, {
			get when() {
				return we().length;
			},
			get children() {
				var e = uw(), t = e.firstChild.nextSibling;
				return t.firstChild, Y(t, (() => {
					var e = U(() => !!I().length);
					return () => e() ? `${I().length} file${I().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), j), Y(j, z(V, {
			get when() {
				return o();
			},
			keyed: !0,
			children: (t) => z(B, {
				get each() {
					return ee();
				},
				children: (r, i) => z(rf, {
					scope: t,
					get scopeKey() {
						return t.key;
					},
					get file() {
						return te(r);
					},
					get index() {
						return i();
					},
					get mode() {
						return re();
					},
					get shown() {
						return oe(r);
					},
					get absolute() {
						return se(r);
					},
					scroller: () => n,
					onShowInConversation: (t, n) => void AC(e.session, t, n),
					onOpenTurn: (e, t) => xi({
						scope: `t:${e}`,
						path: t
					}),
					onRendered: ge
				})
			})
		})), Y(A, z(B, {
			get each() {
				return we();
			},
			children: (t) => z(xw, {
				get session() {
					return e.session;
				},
				part: t,
				get mode() {
					return re();
				},
				shown: oe,
				absolute: se,
				scroller: () => n,
				onRendered: ge
			})
		}), null), Y(M, g), T((e) => {
			var n = !Qr(), r = !O(), i = pi(k() ?? "s") !== null, a = k() === "s", o = k() === "g:head", s = k() === "g:branch", c = !!ie();
			return n !== e.e && t.classList.toggle("rv-flush", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && K(p, "aria-pressed", e.a = i), a !== e.o && K(_, "aria-pressed", e.o = a), o !== e.i && K(v, "aria-pressed", e.i = o), s !== e.n && K(y, "aria-pressed", e.n = s), c !== e.s && D.classList.toggle("with-list", e.s = c), e;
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
function xw(e) {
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
		var s = gw(), c = s.firstChild, l = c.firstChild.nextSibling.nextSibling, u = l.firstChild.nextSibling;
		u.nextSibling;
		var d = l.nextSibling;
		return Y(c, () => qC(t()), l), Y(l, () => r().length, u), Y(l, () => r().length === 1 ? "" : "s", null), Y(c, z(V, {
			get when() {
				return r().length;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = QC();
						return e.firstChild, Y(e, () => o().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = $C();
						return e.firstChild, Y(e, () => o().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), d), d.$$click = () => void $y(e.session, e.part.id), Y(s, z(Be, { get children() {
			return [z(H, {
				get when() {
					return n().state === "unavailable" || n().state === "error" && !r().length;
				},
				get children() {
					var t = mw(), r = t.firstChild, i = r.nextSibling;
					return Y(t, (() => {
						var e = U(() => !!n().notServed);
						return () => e() ? "This agent's changes are not available through this app version." : n().message || "The agent's changes could not be loaded.";
					})(), r), i.$$click = () => void e.part.model.refresh(), t;
				}
			}), z(H, {
				get when() {
					return U(() => n().state === "loading")() && !r().length;
				},
				get children() {
					return hw();
				}
			})];
		} }), null), Y(s, z(B, {
			get each() {
				return i();
			},
			children: (t, n) => z(rf, {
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
				onShowInConversation: (t, n) => void e2(e.session, e.part.id, n),
				onOpenTurn: () => {},
				get onRendered() {
					return e.onRendered;
				}
			})
		}), null), T((n) => {
			var r = e.part.id, i = `Changes by ${qC(t())}`, a = t()?.turn === void 0, o = t()?.turn === void 0 ? "not placed yet" : void 0, c = `Show ${qC(t())} in the conversation`;
			return r !== n.e && K(s, "data-agent-part", n.e = r), i !== n.t && K(s, "aria-label", n.t = i), a !== n.a && (d.disabled = n.a = a), o !== n.o && K(d, "title", n.o = o), c !== n.i && K(d, "aria-label", n.i = c), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), s;
	})();
}
G([
	"touchstart",
	"click",
	"keydown"
]);
var Sw = (e, t, n) => n <= 700 && Math.abs(e) >= 60 && Math.abs(e) >= 1.6 * Math.abs(t), Cw = ".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer";
function ww(e, t = null, n = Cw) {
	for (let r = e; r && r !== t && r !== document.body; r = r.parentElement) {
		if (r.matches(n)) return !0;
		if (r.scrollWidth > r.clientWidth + 1) {
			let e = getComputedStyle(r).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function Tw() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		!hi() && !Nn() && n && r && r.contains(n) && !ww(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || hn() || X() || hi() || Nn() || J0() || an() || py() || R8()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x;
		Sw(i, r.clientY - n.y, t.timeStamp - n.t) && (i > 0 ? B4() : V4());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/review/phone/swipe.ts
var Ew = "input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu";
function Dw(e, t) {
	let n = null, r = (t) => {
		if (n = null, t.touches.length !== 1) return;
		let r = t.target;
		r && !ww(r, e, Ew) && (n = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, i = (e) => {
		let r = n;
		if (n = null, !r || e.changedTouches.length !== 1 || e.touches.length) return;
		let i = e.changedTouches[0], a = i.clientX - r.x;
		Sw(a, i.clientY - r.y, e.timeStamp - r.t) && (a < 0 ? t.next() : t.prev());
	}, a = () => {
		n = null;
	};
	return e.addEventListener("touchstart", r, { passive: !0 }), e.addEventListener("touchend", i, { passive: !0 }), e.addEventListener("touchcancel", a, { passive: !0 }), () => {
		e.removeEventListener("touchstart", r), e.removeEventListener("touchend", i), e.removeEventListener("touchcancel", a);
	};
}
// src/web/conversation/review/phone/ReviewPhone.tsx
var Ow = /*#__PURE__*/ W("<h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: "), kw = /*#__PURE__*/ W("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), Aw = /*#__PURE__*/ W("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), jw = /*#__PURE__*/ W("<span class=add>+"), Mw = /*#__PURE__*/ W("<span class=del>−"), Nw = /*#__PURE__*/ W("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), Pw = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), Fw = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), Iw = /*#__PURE__*/ W("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), Lw = /*#__PURE__*/ W("<button type=button role=menuitem data-testid=rvp-view>"), Rw = /*#__PURE__*/ W("<div class=rvp-menu role=menu data-testid=rvp-menu><button type=button role=menuitem data-testid=rvp-copy-path></button><button type=button role=menuitemcheckbox data-testid=rvp-wrap></button><button type=button role=menuitemcheckbox data-testid=rvp-viewed>"), zw = /*#__PURE__*/ W("<div class=rvp-screen data-testid=rvp-file-screen><div class=rvp-bar><div class=rvp-row><button type=button class=rvp-back data-testid=rvp-back-list aria-label=\"Back to the files\">← Files</button><h2 class=rvp-path tabindex=-1 data-testid=rvp-path></h2><button type=button class=rvp-more data-testid=rvp-menu-btn aria-label=\"File actions\"aria-haspopup=menu>⋯</button></div></div><div class=\"rvp-scroll rvp-file\"data-testid=rvp-file></div><div class=rvp-pager role=group aria-label=\"Files and hunks\"data-testid=rvp-pager><button type=button data-testid=rvp-prev aria-label=\"Previous file\">‹ file</button><span class=rvp-pos data-testid=rvp-pos aria-live=polite> / </span><button type=button data-testid=rvp-next aria-label=\"Next file\">file ›</button><span class=rv-spacer></span><button type=button data-testid=rvp-hunk-prev aria-label=\"Previous hunk\">▲</button><button type=button data-testid=rvp-hunk-next aria-label=\"Next hunk\">▼"), Bw = /*#__PURE__*/ W("<div class=\"review-view review-phone\"data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rvp-screen data-testid=rvp-list-screen><div class=rvp-bar data-testid=rv-bar><div class=rvp-row><button type=button class=rvp-back data-testid=review-back>← Conversation</button></div><div class=\"rv-seg rvp-scopes\"role=group aria-label=Scope data-testid=rvp-scopes><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><div class=rvp-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></div></div><div class=rvp-scroll data-testid=rvp-list></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), Vw = /*#__PURE__*/ W("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), Hw = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable>"), Uw = /*#__PURE__*/ W("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), Ww = /*#__PURE__*/ W("<span class=rv-counts data-testid=rv-counts><span class=add>+</span> <span class=del>−"), Gw = /*#__PURE__*/ W("<span class=rv-dim data-testid=rvp-viewed-mark>✓ viewed"), Kw = /*#__PURE__*/ W("<section class=rvp-fbody data-testid=rv-file><div class=rvp-fhead>"), qw = /*#__PURE__*/ W("<span class=rv-marker tabindex=0 data-testid=rv-marker><span class=sr-only>: "), Jw = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-loading>Loading…"), Yw = /*#__PURE__*/ W("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), Xw = 1500, Zw = (e) => e.toLocaleString("en-US");
function Qw(e) {
	let t = xu(Dt()), n, r, i, [a, o] = C(null), [s, c] = C(null), [l, u] = C(null), [d, f] = C(!1), [p, m] = C(null), [h, g] = C(""), [_, v] = C(!1), y = hi, b = () => y()?.scope ?? null, x = () => e.session.state.index?.meta?.workspace, S = () => a()?.list() ?? {
		state: "loading",
		files: []
	}, w = () => S().files, O = () => {
		let e = b();
		return e ? mi(e) : null;
	}, k = (e) => O() ? e : xr(x(), e), A = (e) => O() ? `${S().root ?? ""}/${e}` : e, F = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), I = () => {
		let e = l();
		return e ? R().find((t) => t.id === e)?.model ?? null : a();
	}, ee = () => I()?.key ?? b(), te = () => I()?.list().files ?? [], ne = () => te().findIndex((e) => e.path === s()), re = (e) => te().find((t) => t.path === e) ?? { path: e }, L = null, ie = 0;
	function ae() {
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
	function oe() {
		if (!L || performance.now() > ie || !r) {
			L = null;
			return;
		}
		let e = L.old === void 0 ? `tr.dl[data-new="${L.new}"]` : `tr.dl[data-old="${L.old}"]`, t = r.querySelector(e);
		if (!t) return;
		let n = t.getBoundingClientRect().top - r.getBoundingClientRect().top - L.offset;
		Math.abs(n) >= 1 && (r.scrollTop += n);
	}
	let se = () => {
		(!L || performance.now() > ie) && (L = ae()), ie = performance.now() + Xw, queueMicrotask(oe), requestAnimationFrame(oe);
	}, ce = /* @__PURE__ */ new Set(), le, ue = (e) => {
		ce.add(e), clearTimeout(le), le = setTimeout(() => {
			let e = ce.size;
			ce = /* @__PURE__ */ new Set(), g(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, de = (e) => {
		e === j(s) && se(), ue(e);
	}, fe = null;
	E(() => {
		let e = a(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = fe?.m === e ? fe.files : null;
		if (fe = {
			m: e,
			files: t.files
		}, n) for (let e of ju(n, t.files)) ue(e);
	}), P(() => clearTimeout(le)), E(M(b, (r) => {
		if (j(a)?.dispose(), f(!1), !r) {
			o(null), c(null);
			return;
		}
		let i = wd(r, {
			session: e.session,
			client: t,
			onChange: de
		});
		o(i), i.refresh();
		let s = VC(i, e.session);
		P(() => {
			s(), i.dispose();
		});
		let l = j(y), d = zi(r), p = l?.agent ? null : l?.path ?? d.open ?? null;
		m(null), u(null), c(p), l?.agent ? pe(l.agent) : p || requestAnimationFrame(() => {
			n.scrollTop = d.scroll;
		});
	}));
	let R = KC(e.session, b, t, de);
	function pe(e) {
		c(null), u(null), Q(() => n.querySelector(`[data-agent-part="${CSS.escape(e)}"]`), 8e3).then((e) => {
			e && (n.scrollTop += e.getBoundingClientRect().top - n.getBoundingClientRect().top);
		});
	}
	E(M(() => y()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && pe(e);
	}, { defer: !0 })), E(M(() => y()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !y()?.agent && me(e);
	}, { defer: !0 })), E(M([s, I], ([e, t]) => {
		let n = j(b);
		n && !j(l) && (zi(n).open = e ?? void 0), e && t && (t.want(e), P(() => t.unwant(e)));
	})), E(M(() => !!y(), (e) => {
		Z().classList.toggle("review-open", e), e && queueMicrotask(() => i?.focus({ preventScroll: !0 }));
	})), P(() => Z().classList.remove("review-open")), N(() => P(Ti())), N(() => {
		let e = (e) => {
			y() && e.key === "Escape" && !J0() && (e.preventDefault(), d() ? f(!1) : s() ? he() : Si());
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	function me(e, t = null, a = j(l)) {
		let o = b();
		o && !s() && (zi(o).scroll = n.scrollTop), L = null, f(!1), m(t), u(a), c(e), queueMicrotask(() => {
			r && (r.scrollTop = 0), i?.focus({ preventScroll: !0 });
		});
	}
	function he() {
		let e = b(), t = s();
		f(!1), c(null), requestAnimationFrame(() => {
			e && (n.scrollTop = zi(e).scroll), ((t ? n.querySelector(`.rv-li[data-path="${CSS.escape(t)}"]`) : null) ?? i)?.focus({ preventScroll: !0 });
		});
	}
	let ge = (e) => {
		let t = te()[ne() + e];
		t && me(t.path, e > 0 ? "next" : "prev");
	};
	function _e(e) {
		if (!r) return;
		let t = r.getBoundingClientRect().top, n = [...r.querySelectorAll(".diff-hunk-head")], i = (e) => e.getBoundingClientRect().top - t, a = e > 0 ? n.find((e) => i(e) > 2) : [...n].reverse().find((e) => i(e) < -2);
		L = null, a ? r.scrollTop += i(a) : e < 0 && (r.scrollTop = 0);
	}
	let ve = (e) => {
		let t = pi(b());
		if (t === null) return;
		let n = F(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && xi({ scope: `t:${r}` });
	}, ye = () => {
		let e = b();
		return e && pi(e) !== null ? e : `t:${F().at(-1) ?? 1}`;
	}, be = () => {
		let e = b();
		if (!e) return "";
		let t = pi(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, xe = D(() => JC(YC(a(), b(), w(), R()))), Se = (e) => {
		let t = a()?.file(e);
		return t?.state === "ready" && Bi(Ii(b(), e), t.data.sig);
	}, Ce = () => {
		let e = I(), t = s();
		return e && t ? e.file(t) : void 0;
	}, we = () => {
		let e = Ce();
		return e?.state === "ready" ? e.data : void 0;
	}, Te = () => Ii(ee(), s()), Ee = () => $d(we(), ee(), Li(Te()).view), De = (e) => {
		let t = I()?.file(e);
		return t?.state === "ready" && Bi(Ii(ee(), e), t.data.sig);
	}, Oe = async () => {
		let e = s();
		if (e) {
			try {
				await navigator.clipboard.writeText(k(e));
			} catch {
				return;
			}
			v(!0), setTimeout(() => v(!1), 1500);
		}
	}, ke = () => {
		let e = we();
		e && (Bi(Te(), e.sig) ? Hi(Te(), null) : Hi(Te(), e.sig), f(!1));
	}, Ae = () => {
		let e = s();
		if (!e) return "";
		let t = we(), n = re(e), r = t?.status ?? n.status, i = t?.add ?? n.add, a = t?.del ?? n.del;
		return `${k(e)}, ${r ? Vu[r] : "changed"}${i !== void 0 && i >= 0 ? `, ${i} added, ${a ?? 0} removed` : ""}`;
	}, je = (e) => {
		r = e;
		let t = Dw(e, {
			next: () => ge(1),
			prev: () => ge(-1)
		});
		P(() => {
			t(), r === e && (r = void 0);
		});
	};
	return (() => {
		var t = Bw(), o = t.firstChild, c = o.firstChild, u = c.firstChild, m = u.firstChild, g = u.nextSibling, v = g.firstChild;
		v.firstChild;
		var x = v.nextSibling, C = x.nextSibling, E = C.nextSibling, D = g.nextSibling, M = D.firstChild, N = M.nextSibling, P = N.firstChild.nextSibling, ie = P.nextSibling.nextSibling;
		ie.nextSibling;
		var ae = c.nextSibling, se = o.nextSibling;
		q(m, "click", Si, !0), Y(u, z(V, {
			get when() {
				return !s();
			},
			get children() {
				var e = Ow();
				e.firstChild;
				var t = i;
				return typeof t == "function" ? J(t, e) : i = e, Y(e, be, null), e;
			}
		}), null), v.$$click = () => xi({ scope: ye() }), Y(v, () => pi(ye()), null), Y(g, z(V, {
			get when() {
				return pi(b() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = kw();
					return e.$$click = () => ve(-1), T(() => e.disabled = !F().some((e) => e < pi(b()))), e;
				})(), (() => {
					var e = Aw();
					return e.$$click = () => ve(1), T(() => e.disabled = !F().some((e) => e > pi(b()))), e;
				})()];
			}
		}), x), x.$$click = () => xi({ scope: "s" }), C.$$click = () => xi({ scope: "g:head" }), E.$$click = () => xi({ scope: "g:branch" }), Y(D, () => xe().files, M), Y(D, () => xe().files === 1 ? "" : "s", N), Y(D, z(V, {
			get when() {
				return xe().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = jw();
						return e.firstChild, Y(e, () => Zw(xe().add), null), e;
					})(),
					" ",
					(() => {
						var e = Mw();
						return e.firstChild, Y(e, () => Zw(xe().del), null), e;
					})()
				];
			}
		}), N), Y(N, () => xe().viewed, P), Y(N, () => xe().files, ie), Y(c, z(V, {
			get when() {
				return U(() => !!O())() && S().base;
			},
			children: (e) => (() => {
				var t = Vw();
				return t.firstChild, Y(t, () => e().label, null), t;
			})()
		}), null), ae.addEventListener("scroll", () => {
			let e = b();
			e && !s() && (zi(e).scroll = n.scrollTop);
		});
		var ce = n;
		return typeof ce == "function" ? J(ce, ae) : n = ae, Y(ae, z(Be, { get children() {
			return [
				z(H, {
					get when() {
						return S().state === "unavailable" || S().state === "error" && !w().length;
					},
					get children() {
						var e = Nw(), t = e.firstChild, n = t.nextSibling;
						return Y(e, (() => {
							var e = U(() => !!S().notServed);
							return () => e() ? "The review is not available through this app version." : S().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void a()?.refresh(), e;
					}
				}),
				z(H, {
					get when() {
						return U(() => S().state === "loading")() && !w().length;
					},
					get children() {
						return Pw();
					}
				}),
				z(H, {
					get when() {
						return U(() => !w().length)() && !R().length;
					},
					get children() {
						var e = Fw(), t = e.firstChild.nextSibling;
						return t.nextSibling, Y(e, () => be().toLowerCase(), t), e;
					}
				})
			];
		} }), null), Y(ae, z(V, {
			get when() {
				return R().length;
			},
			get children() {
				var e = Iw(), t = e.firstChild.nextSibling;
				return t.firstChild, Y(t, (() => {
					var e = U(() => !!w().length);
					return () => e() ? `${w().length} file${w().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), null), Y(ae, z(LC, {
			get files() {
				return w();
			},
			get current() {
				return U(() => !!l())() ? void 0 : s() ?? void 0;
			},
			shown: k,
			onPick: (e) => me(e, null, null),
			get total() {
				return S().total;
			},
			get truncated() {
				return !!S().truncated;
			},
			viewed: Se
		}), null), Y(ae, z(B, {
			get each() {
				return R();
			},
			children: (t) => {
				let n = () => t.model.list().files, r = (e) => {
					let n = t.model.file(e);
					return n?.state === "ready" && Bi(Ii(t.model.key, e), n.data.sig);
				};
				return (() => {
					var i = Uw(), a = i.firstChild, o = a.firstChild.nextSibling.nextSibling, c = o.firstChild.nextSibling;
					c.nextSibling;
					var u = o.nextSibling;
					return Y(a, () => qC(e.session.agents.state.agents[t.id]), o), Y(o, () => n().length, c), Y(o, () => n().length === 1 ? "" : "s", null), u.$$click = () => void $y(e.session, t.id), Y(i, z(V, {
						get when() {
							return t.model.list().state === "unavailable" || t.model.list().state === "error";
						},
						get children() {
							var e = Hw();
							return Y(e, () => t.model.list().notServed ? "This agent's changes are not available through this app version." : "The agent's changes could not be loaded."), e;
						}
					}), null), Y(i, z(LC, {
						get files() {
							return n();
						},
						get current() {
							return U(() => l() === t.id)() ? s() ?? void 0 : void 0;
						},
						shown: k,
						onPick: (e) => me(e, null, t.id),
						viewed: r
					}), null), T((n) => {
						var r = t.id, a = e.session.agents.state.agents[t.id]?.turn === void 0, o = `Show ${qC(e.session.agents.state.agents[t.id])} in the conversation`;
						return r !== n.e && K(i, "data-agent-part", n.e = r), a !== n.t && (u.disabled = n.t = a), o !== n.a && K(u, "aria-label", n.a = o), n;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), i;
				})();
			}
		}), null), Y(t, z(V, {
			get when() {
				return U(() => !!I())() && s();
			},
			get children() {
				var t = zw(), n = t.firstChild, a = n.firstChild.firstChild, o = a.nextSibling, c = o.nextSibling, u = n.nextSibling, m = u.nextSibling.firstChild, h = m.nextSibling, g = h.firstChild, v = h.nextSibling, y = v.nextSibling.nextSibling, x = y.nextSibling;
				a.$$click = he;
				var S = i;
				return typeof S == "function" ? J(S, o) : i = o, Y(o, () => k(s())), c.$$click = () => f(!d()), Y(n, z(V, {
					get when() {
						return d();
					},
					get children() {
						var e = Rw(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return e.$$keydown = (e) => {
							e.key === "Escape" && (e.stopPropagation(), f(!1));
						}, t.$$click = () => void Oe(), Y(t, () => _() ? "Copied" : "Copy path"), n.$$click = () => {
							Fi(!Pi()), f(!1);
						}, Y(n, () => Pi() ? "Scroll long lines sideways" : "Wrap long lines"), Y(e, z(V, {
							get when() {
								return ef(we(), ee());
							},
							get children() {
								var e = Lw();
								return e.$$click = () => {
									Ri(Te(), { view: Ee() === "net" ? "edits" : "net" }), f(!1);
								}, Y(e, (() => {
									var e = U(() => Ee() === "net");
									return () => e() ? b() === "s" ? "Show each turn’s change" : "Show the individual edits" : "Show the net change";
								})()), e;
							}
						}), r), r.$$click = ke, Y(r, () => De(s()) ? "Mark not viewed" : "Mark viewed"), T((e) => {
							var t = Pi(), i = De(s()), a = !we();
							return t !== e.e && K(n, "aria-checked", e.e = t), i !== e.t && K(r, "aria-checked", e.t = i), a !== e.a && (r.disabled = e.a = a), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), e;
					}
				}), null), u.$$touchstart = () => {
					L = null;
				}, J(je, u), Y(u, z(V, {
					get when() {
						return s();
					},
					keyed: !0,
					children: (t) => (() => {
						var n = Kw(), i = n.firstChild;
						return K(n, "data-path", t), Y(i, z(nf, { get status() {
							return we()?.status ?? re(t).status;
						} }), null), Y(i, z(V, {
							get when() {
								return (we()?.add ?? re(t).add ?? -1) >= 0;
							},
							get children() {
								var e = Ww(), n = e.firstChild;
								n.firstChild;
								var r = n.nextSibling.nextSibling;
								return r.firstChild, Y(n, () => Zw(we()?.add ?? re(t).add ?? 0), null), Y(r, () => Zw(we()?.del ?? re(t).del ?? 0), null), e;
							}
						}), null), Y(i, z(V, {
							get when() {
								return De(t);
							},
							get children() {
								return Gw();
							}
						}), null), Y(i, z(B, {
							get each() {
								return Qd(we());
							},
							children: (e) => (() => {
								var t = qw(), n = t.firstChild;
								return n.firstChild, Y(t, () => e.text, n), Y(n, () => e.why, null), T(() => K(t, "title", e.why)), t;
							})()
						}), null), Y(n, z(Be, {
							get fallback() {
								return Jw();
							},
							get children() {
								return [z(H, {
									get when() {
										return U(() => Ce()?.state === "error")() && Ce();
									},
									children: (e) => (() => {
										var n = Yw(), r = n.firstChild, i = r.nextSibling;
										return Y(n, () => e().message, r), i.$$click = () => I()?.refreshFiles([t]), n;
									})()
								}), z(H, {
									get when() {
										return we();
									},
									children: (n) => z(af, {
										get scope() {
											return I();
										},
										get scopeKey() {
											return ee();
										},
										get file() {
											return re(t);
										},
										get index() {
											return ne();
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
											r ? e2(e.session, r, n) : AC(e.session, t, n);
										},
										onOpenTurn: (e, t) => xi({
											scope: `t:${e}`,
											path: t
										}),
										onRendered: oe,
										get data() {
											return n();
										},
										get view() {
											return Ee();
										}
									})
								})];
							}
						}), null), T((e) => {
							var t = j(p) ?? void 0, r = Ae();
							return t !== e.e && K(n, "data-slide", e.e = t), r !== e.t && K(n, "aria-label", e.t = r), e;
						}, {
							e: void 0,
							t: void 0
						}), n;
					})()
				})), m.$$click = () => ge(-1), Y(h, () => ne() + 1, g), Y(h, () => te().length, null), v.$$click = () => ge(1), y.$$click = () => _e(-1), x.$$click = () => _e(1), T((e) => {
					var t = A(s()), n = d(), r = ne() <= 0, i = ne() < 0 || ne() >= te().length - 1;
					return t !== e.e && K(o, "title", e.e = t), n !== e.t && K(c, "aria-expanded", e.t = n), r !== e.a && (m.disabled = e.a = r), i !== e.o && (v.disabled = e.o = i), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			}
		}), se), Y(se, h), T((e) => {
			var n = !!Pi(), r = !y(), i = !!s(), a = pi(b() ?? "s") !== null, c = b() === "s", l = b() === "g:head", u = b() === "g:branch";
			return n !== e.e && t.classList.toggle("wrap", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && (o.hidden = e.a = i), a !== e.o && K(v, "aria-pressed", e.o = a), c !== e.i && K(x, "aria-pressed", e.i = c), l !== e.n && K(C, "aria-pressed", e.n = l), u !== e.s && K(E, "aria-pressed", e.s = u), e;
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
G([
	"click",
	"keydown",
	"touchstart"
]);
// src/web/conversation/asks/forms.tsx
var $w = /*#__PURE__*/ W("<div class=ask-tool>"), eT = /*#__PURE__*/ W("<pre class=ask-input>"), tT = /*#__PURE__*/ W("<div class=ask-qtext>"), nT = /*#__PURE__*/ W("<ul class=ask-opts-ro>"), rT = /*#__PURE__*/ W("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), iT = /*#__PURE__*/ W("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), aT = /*#__PURE__*/ W("<span class=ask-desc> "), oT = /*#__PURE__*/ W("<li>"), sT = /*#__PURE__*/ W("<li> <span class=ask-desc>"), cT = /*#__PURE__*/ W("<div class=ask-err role=alert>"), lT = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), uT = /*#__PURE__*/ W("<div class=ask-qhead>"), dT = /*#__PURE__*/ W("<span class=ask-desc> (pick any)"), fT = /*#__PURE__*/ W("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), pT = /*#__PURE__*/ W("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), mT = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), hT = /*#__PURE__*/ W("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), gT = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), _T = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), vT = /*#__PURE__*/ W("<span class=ask-req title=required> *"), yT = /*#__PURE__*/ W("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), bT = /*#__PURE__*/ W("<input type=checkbox data-nav data-testid=ask-field>"), xT = /*#__PURE__*/ W("<select data-nav data-testid=ask-field><option value>—"), ST = /*#__PURE__*/ W("<option>"), CT = /*#__PURE__*/ W("<input data-nav data-testid=ask-field>"), wT = (e) => e && typeof e == "object" ? e : {}, TT = (e) => typeof e == "string" ? e : e == null ? "" : String(e), ET = (e) => typeof e == "string" ? { label: e } : {
	label: TT(wT(e).label),
	description: TT(wT(e).description) || void 0
}, DT = (e) => {
	let t = wT(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: TT(wT(e).question),
		header: TT(wT(e).header) || void 0,
		multiSelect: !!wT(e).multiSelect,
		options: (Array.isArray(wT(e).options) ? wT(e).options : []).map(ET)
	}));
}, OT = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: TT(wT(e).id) || TT(wT(e).label),
		label: TT(wT(e).label) || TT(wT(e).id),
		description: TT(wT(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, kT = (e) => {
	let t = wT(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = wT(e);
		return {
			name: TT(t.name),
			label: TT(t.label) || void 0,
			description: TT(t.description) || void 0,
			type: [
				"string",
				"number",
				"boolean",
				"enum"
			].includes(TT(t.type)) ? t.type : "string",
			required: !!t.required,
			options: Array.isArray(t.options) ? t.options : void 0,
			default: t.default
		};
	}).filter((e) => e.name);
};
function AT(e) {
	let t = wT(e.payload);
	if (e.kind === "question") {
		let t = DT(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [TT(t.tool), TT(t.summary) || TT(t.input)].filter(Boolean).join(": ") || "Permission" : TT(t.message) || "A form from an MCP server";
}
var jT = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], MT = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function NT(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (MT(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var PT = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function FT(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function IT(e) {
	return z(V, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return z(LT, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return U(() => e.ask.kind === "question")() ? z(RT, e) : U(() => e.ask.kind === "plan")() ? z(zT, e) : U(() => e.ask.kind === "permission")() ? z(BT, e) : z(VT, e);
		}
	});
}
function LT(e) {
	let t = wT(e.ask.payload);
	return (() => {
		var n = rT(), r = n.firstChild;
		return Y(n, z(V, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return z(B, {
					get each() {
						return DT(e.ask.payload);
					},
					children: (e) => (() => {
						var t = iT(), n = t.firstChild, r = n.nextSibling;
						return Y(n, () => e.question), Y(r, z(B, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = oT();
								return Y(t, () => e.label, null), Y(t, z(V, {
									get when() {
										return e.description;
									},
									get children() {
										var t = aT();
										return t.firstChild, Y(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), Y(n, z(V, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return z(gu, {
					get text() {
						return TT(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), Y(n, z(V, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = $w();
					return Y(e, () => TT(t.tool)), e;
				})(), (() => {
					var e = eT();
					return Y(e, () => TT(t.summary) || TT(t.input)), e;
				})()];
			}
		}), r), Y(n, z(V, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = tT();
					return Y(e, () => TT(t.message)), e;
				})(), (() => {
					var t = nT();
					return Y(t, z(B, {
						get each() {
							return kT(e.ask.payload);
						},
						children: (e) => (() => {
							var t = sT(), n = t.firstChild, r = n.nextSibling;
							return Y(t, () => e.label ?? e.name, n), Y(t, () => e.required ? " *" : "", n), Y(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function RT(e) {
	let t, n = DT(e.ask.payload), [r, i] = C(n.map(() => [])), [a, o] = C(n.map(() => "")), [s, c] = C(n.map(() => !1)), [l, u] = C("");
	N(() => FT(t));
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
		if (e.isComposing || NT(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (MT(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = PT(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = lT(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !MT(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? J(g, i) : t = i, Y(i, z(B, {
			each: n,
			children: (t, n) => (() => {
				var i = fT(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return Y(i, z(V, {
					get when() {
						return t.header;
					},
					get children() {
						var e = uT();
						return Y(e, () => t.header), e;
					}
				}), c), Y(c, () => t.question, null), Y(c, z(V, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return dT();
					}
				}), null), Y(i, z(B, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = pT(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), Y(s, () => a() + 1), Y(c, () => t.multiSelect ? "☐" : "○"), Y(l, () => i.label, null), Y(l, z(V, {
							get when() {
								return i.description;
							},
							get children() {
								var e = aT();
								return e.firstChild, Y(e, () => i.description, null), e;
							}
						}), null), T((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && K(o, "data-q", i.e = s), c !== i.t && K(o, "data-o", i.t = c), l !== i.a && K(o, "role", i.a = l), u !== i.o && K(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), Y(u, () => t.options.length + 1), Y(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, T((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && K(i, "data-q", r.e = a), o !== r.t && K(i, "role", r.t = o), c !== r.a && K(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && K(l, "data-q", r.i = d), f !== r.n && K(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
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
		}), c), Y(i, z(V, {
			get when() {
				return l();
			},
			get children() {
				var e = cT();
				return Y(e, l), e;
			}
		}), c), u.$$click = m, T(() => u.disabled = e.busy), i;
	})();
}
function zT(e) {
	let t, n = wT(e.ask.payload), r = OT(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = C("");
	N(() => FT(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || NT(e, t) || MT(e.target)) return;
		let n = PT(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = mT(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? J(_, l) : t = l, Y(u, z(gu, {
			get text() {
				return TT(n.plan);
			},
			class: "ask-plan"
		})), Y(d, z(B, {
			each: r,
			children: (t, n) => (() => {
				var r = hT(), i = r.firstChild;
				return r.$$click = () => o(t), Y(i, () => n() + 1), Y(r, () => t.label, null), T((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, Y(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), Y(h, () => r.length + 1, g), T((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), T(() => m.value = i()), l;
	})();
}
function BT(e) {
	let t, n = wT(e.ask.payload), r = OT(n.choices, Ct);
	N(() => FT(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || NT(e, t)) return;
		let n = PT(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = gT(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? J(f, o) : t = o, Y(s, () => TT(n.tool)), Y(c, () => TT(n.summary) || TT(n.input)), Y(l, z(B, {
			each: r,
			children: (t, n) => (() => {
				var r = hT(), a = r.firstChild;
				return r.$$click = () => i(t), Y(a, () => n() + 1), Y(r, () => t.label, null), T((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), Y(u, () => r.length, d), o;
	})();
}
function VT(e) {
	let t, n = kT(e.ask.payload), [r, i] = C(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = C("");
	N(() => FT(t));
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
		e.isComposing || NT(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = _T(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? J(m, i) : t = i, Y(o, () => TT(wT(e.ask.payload).message)), Y(i, z(B, {
			each: n,
			children: (t) => (() => {
				var n = yT(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, Y(i, () => t.label ?? t.name, a), Y(i, z(V, {
					get when() {
						return t.required;
					},
					get children() {
						return vT();
					}
				}), a), Y(a, () => t.description, null), Y(n, (() => {
					var n = U(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = bT();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && K(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.checked = r()[t.name]), n;
					})() : U(() => t.type === "enum")() ? (() => {
						var n = xT();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), Y(n, z(B, {
							get each() {
								return (t.options ?? []).map(ET);
							},
							children: (e) => (() => {
								var t = ST();
								return Y(t, () => e.label), T(() => t.value = e.label), t;
							})()
						}), null), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && K(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = CT();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), T((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && K(n, "type", r.e = i), a !== r.t && K(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), Y(i, z(V, {
			get when() {
				return a();
			},
			get children() {
				var e = cT();
				return Y(e, a), e;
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
G([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var HT = /*#__PURE__*/ W("<span class=ask-count data-testid=ask-count> asks"), UT = /*#__PURE__*/ W("<span class=ask-count>answer on the computer"), WT = /*#__PURE__*/ W("<kbd>Enter"), GT = /*#__PURE__*/ W("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open>"), KT = /*#__PURE__*/ W("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), qT = /*#__PURE__*/ W("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), JT = /*#__PURE__*/ W("<div class=ask-err role=alert data-testid=ask-error>"), YT = /*#__PURE__*/ W("<div class=ask-ended role=status data-testid=ask-ended>");
function XT(e) {
	let t = or();
	return N(() => P(wv(e.session, Dt(), t() === "phone" ? "phone" : "desktop"))), [z(V, {
		get when() {
			return fv().length;
		},
		get children() {
			return z(ZT, {});
		}
	}), z(V, {
		get when() {
			return U(() => !!J0())() && (pv() || X0());
		},
		get children() {
			return z(QT, {});
		}
	})];
}
function ZT() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), Sn() && Xn();
	});
	N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => fv()[0], r = () => hv() || J0() || hn() || py() || ao() || hi() || Ra() || !!X(), [i, a] = C(!1), o = (t) => a(_v(t) && !e.contains(t));
	return N(() => {
		let e = (e) => o(e.target), t = (e) => o(e.relatedTarget);
		document.addEventListener("focusin", e), document.addEventListener("focusout", t), P(() => {
			document.removeEventListener("focusin", e), document.removeEventListener("focusout", t);
		});
	}), E(() => {
		r(), queueMicrotask(() => o(document.activeElement));
	}), (() => {
		var t = GT(), a = t.firstChild.nextSibling, o = a.firstChild.nextSibling.nextSibling, s = o.nextSibling.nextSibling, c = a.nextSibling;
		q(t, "click", vv, !0);
		var l = e;
		return typeof l == "function" ? J(l, t) : e = t, Y(a, () => jT(n()), o), Y(s, () => AT(n())), Y(t, z(V, {
			get when() {
				return fv().length > 1;
			},
			get children() {
				var e = HT();
				return Y(e, () => fv().length, e.firstChild), e;
			}
		}), c), Y(t, z(V, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return UT();
			}
		}), c), c.$$click = (e) => {
			e.stopPropagation(), vv();
		}, Y(c, () => n().answerable ? "Answer" : "View", null), Y(c, z(V, {
			get when() {
				return U(() => !r())() && !i();
			},
			get children() {
				return [" ", WT()];
			}
		}), null), t;
	})();
}
function QT() {
	let e = or(), t, n = () => X0()?.ask ?? pv(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), bv());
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
		var i = qT(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && bv();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? J(l, a) : t = a, Y(s, () => jT(n())), Y(o, z(V, {
			get when() {
				return U(() => mv().n > 1)() && !X0();
			},
			get children() {
				var e = KT(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => xv(-1), Y(n, () => mv().i + 1, r), Y(n, () => mv().n, null), i.$$click = () => xv(1), e;
			}
		}), c), q(c, "click", bv, !0), Y(a, z(V, {
			get when() {
				return X0();
			},
			get fallback() {
				return [z(V, {
					get when() {
						return pv();
					},
					keyed: !0,
					children: (e) => z(IT, {
						ask: e,
						get busy() {
							return Q0();
						},
						onSubmit: (t) => void Ev(e, t)
					})
				}), z(V, {
					get when() {
						return ev();
					},
					get children() {
						var e = JT();
						return Y(e, ev), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = YT();
				return Y(t, () => e().note), t;
			})()
		}), null), T(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
G([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/attachments/DropTarget.tsx
var $T = /*#__PURE__*/ W("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function eE() {
	let [e, t] = C(!1), n = () => C0() && H_();
	return N(() => {
		let e = 0, r = (r) => {
			N3(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			N3(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			N3(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!N3(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = F3(r.dataTransfer);
			(i.length || a.length) && (c1(i, { folders: a }), G0());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), P(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), z(V, {
		get when() {
			return U(() => !!e())() && n();
		},
		get children() {
			return $T();
		}
	});
}
// src/web/conversation/cursor/draw.ts
function tE() {
	let e = document.createElement("div");
	e.className = `${U7} cursor-box`, e.setAttribute("aria-hidden", "true"), e.dataset.testid = "cursor-box";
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
var nE, rE = /* @__PURE__ */ new Map();
function iE(e) {
	let t = rE.get(e);
	if (!t) {
		nE ??= new Intl.Segmenter(), t = [];
		for (let n of nE.segment(e)) t.push(n.index);
		rE.set(e, t), rE.size > 500 && rE.delete(rE.keys().next().value);
	}
	return t;
}
var aE = (e, t) => iE(e).find((e) => e > t) ?? e.length, oE = (e, t) => iE(e).findLast((e) => e < t) ?? 0, sE = (e) => iE(e).at(-1) ?? 0, cE = (e) => {
	let t = e.search(/\S/);
	return t < 0 ? sE(e) : t;
}, lE = (e, t) => e.line - t.line || e.col - t.col;
function uE(e, t) {
	let n = e.text(t.line), r = aE(n, t.col);
	return r < n.length ? {
		line: t.line,
		col: r
	} : t.line + 1 < e.count ? {
		line: t.line + 1,
		col: 0
	} : null;
}
function dE(e, t) {
	return t.col > 0 ? {
		line: t.line,
		col: oE(e.text(t.line), t.col)
	} : t.line > 0 ? {
		line: t.line - 1,
		col: sE(e.text(t.line - 1))
	} : null;
}
function fE(e, t, n = !1) {
	let r = e.text(t.line).codePointAt(t.col);
	if (r === void 0) return 0;
	let i = String.fromCodePoint(r);
	return /\s/.test(i) ? 0 : n ? 1 : /[\p{L}\p{N}\p{M}_]/u.test(i) ? 2 : /\p{Extended_Pictographic}/u.test(i) ? 3 : 1;
}
var pE = (e, t) => e.text(t.line) === "";
function mE(e, t, n, r) {
	let i = fE(e, t, n), a = t;
	for (let o = r(e, a); o && o.line === t.line && fE(e, o, n) === i; o = r(e, a)) a = o;
	return a;
}
function hE(e, t, n) {
	let r = uE(e, fE(e, t, n) ? mE(e, t, n, uE) : t);
	for (; r && !pE(e, r) && !fE(e, r, n);) r = uE(e, r);
	return r;
}
function gE(e, t, n) {
	let r = uE(e, t);
	for (; r && !fE(e, r, n);) r = uE(e, r);
	return r && mE(e, r, n, uE);
}
function _E(e, t, n) {
	let r = dE(e, t);
	for (; r && !pE(e, r) && !fE(e, r, n);) r = dE(e, r);
	return r ? fE(e, r, n) ? mE(e, r, n, dE) : r : lE(t, {
		line: 0,
		col: 0
	}) > 0 ? {
		line: 0,
		col: 0
	} : null;
}
function vE(e, t, n) {
	let r = dE(e, fE(e, t, n) ? mE(e, t, n, dE) : t);
	for (; r && !pE(e, r) && !fE(e, r, n);) r = dE(e, r);
	return r;
}
function yE(e, t, n, r, i, a) {
	let o = e.text(t.line), s = n === "f" || n === "t", c = n === "t" || n === "T", l = s ? iE(o).filter((e) => e > t.col) : iE(o).filter((e) => e < t.col).reverse();
	c && a && l.shift();
	let u = i;
	for (let e of l) {
		if (!o.startsWith(r, e) || --u) continue;
		let n = c ? s ? oE(o, e) : aE(o, e) : e;
		return {
			line: t.line,
			col: n
		};
	}
	return null;
}
var bE = "([{", xE = ")]}";
function SE(e, t) {
	let n = e.group(t), r = t, i = t;
	for (; r > 0 && e.group(r - 1) === n;) r--;
	for (; i + 1 < e.count && e.group(i + 1) === n;) i++;
	return [r, i];
}
function CE(e, t, n, r, i) {
	let [a, o] = SE(e, t.line), s = i === 1 ? n : r, c = i === 1 ? r : n, l = 0;
	for (let n = t; n && n.line >= a && n.line <= o; n = i === 1 ? uE(e, n) : dE(e, n)) {
		let t = e.text(n.line)[n.col];
		if (t === s) l++;
		else if (t === c && --l === 0) return n;
	}
	return null;
}
function wE(e, t) {
	let n = e.text(t.line);
	for (let r = t.col; r < n.length; r++) {
		let i = bE.indexOf(n[r]), a = xE.indexOf(n[r]);
		if (i >= 0) return CE(e, {
			line: t.line,
			col: r
		}, bE[i], xE[i], 1);
		if (a >= 0) return CE(e, {
			line: t.line,
			col: r
		}, bE[a], xE[a], -1);
	}
	return null;
}
var TE = (e) => ({
	line: e.count - 1,
	col: sE(e.text(e.count - 1))
});
function EE(e, t) {
	let n = t.line;
	for (; n < e.count - 1 && e.text(n) === "";) n++;
	for (; ++n < e.count;) if (e.text(n) === "" || e.blankBetween(n)) return {
		line: n,
		col: 0
	};
	return TE(e);
}
function DE(e, t) {
	let n = t.line;
	for (; n > 0 && e.text(n) === "";) n--;
	for (; n > 0 && !(n < t.line && e.text(n) === "" || e.blankBetween(n) && (n < t.line || t.col > 0)); n--);
	return {
		line: Math.max(0, n),
		col: 0
	};
}
function OE(e, t, n) {
	if (!e.count) return null;
	let r = n.count ?? 1, i = n.motion;
	if (i === "gg" || i === "G") {
		let t = n.count === void 0 ? i === "gg" ? 0 : e.count - 1 : Math.min(n.count, e.count) - 1;
		return {
			line: t,
			col: cE(e.text(t))
		};
	}
	if (i === "f" || i === "F" || i === "t" || i === "T") return yE(e, t, i, n.char ?? "", r, !!n.repeat);
	if (i === "%") return wE(e, t);
	let a = (t) => {
		let n = e.text(t.line);
		switch (i) {
			case "h": return t.col > 0 ? {
				line: t.line,
				col: oE(n, t.col)
			} : null;
			case "l": return aE(n, t.col) < n.length ? {
				line: t.line,
				col: aE(n, t.col)
			} : null;
			case "w":
			case "W": {
				let n = hE(e, t, i === "W") ?? TE(e);
				return lE(n, t) > 0 ? n : null;
			}
			case "b":
			case "B": return _E(e, t, i === "B");
			case "e":
			case "E": return gE(e, t, i === "E");
			case "ge": return vE(e, t, !1);
			case "{": {
				let n = DE(e, t);
				return lE(n, t) < 0 ? n : null;
			}
			case "}": {
				let n = EE(e, t);
				return lE(n, t) > 0 ? n : null;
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
function kE(e) {
	return e.motion === "gg" || e.motion === "G" ? "linewise" : [
		"e",
		"E",
		"ge",
		"f",
		"t",
		"%"
	].includes(e.motion) ? "inclusive" : "exclusive";
}
function AE(e, t, n) {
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
function jE(e, t, n, r) {
	if (r === "linewise") return AE(e, t.line, n.line);
	let [i, a] = lE(t, n) <= 0 ? [t, n] : [n, t];
	if (r === "inclusive") return {
		from: i,
		to: {
			line: a.line,
			col: aE(e.text(a.line), a.col)
		},
		linewise: !1
	};
	if (a.col === 0 && a.line > i.line) {
		let t = a.line - 1;
		return i.col <= cE(e.text(i.line)) ? AE(e, i.line, t) : {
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
function ME(e, t, n) {
	if (!e.count) return null;
	let r = n.motion, i = n.count ?? 1;
	if (r === "w" || r === "W") {
		let n = t;
		for (let t = 1; t < i; t++) n = hE(e, n, r === "W") ?? n;
		let a = hE(e, n, r === "W");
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
		for (let r = 0; r < i; r++) n = aE(e.text(t.line), n);
		return n > t.col ? {
			from: t,
			to: {
				line: t.line,
				col: n
			},
			linewise: !1
		} : null;
	}
	let a = OE(e, t, n);
	return a ? r === "}" && (a.col !== 0 || e.text(a.line) !== "" && !e.blankBetween(a.line)) ? jE(e, t, a, "inclusive") : jE(e, t, a, kE(n)) : null;
}
function NE(e, t, n, r) {
	return jE(e, t, n, r === "line" ? "linewise" : "inclusive");
}
// src/web/conversation/cursor/objects.ts
function PE(e, t, n) {
	let r = e.text(t), i = [], a = -1;
	for (let o = 0; o < r.length; o = aE(r, o)) {
		let s = fE(e, {
			line: t,
			col: o
		}, n);
		s === a ? i[i.length - 1].b = aE(r, o) : i.push({
			a: o,
			b: aE(r, o),
			blank: s === 0
		}), a = s;
	}
	return i;
}
var FE = (e, t, n) => ({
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
function IE(e, t, n, r, i) {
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
	return FE(t.line, i ? i.from.col : e[o].a, e[s].b);
}
function LE(e) {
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
function RE(e, t) {
	let n = e.text(t) === "", r = (t, r) => e.text(t) === "" === n && !e.blankBetween(r), i = t, a = t;
	for (; i > 0 && r(i - 1, i);) i--;
	for (; a + 1 < e.count && r(a + 1, a + 1);) a++;
	return [i, a];
}
function zE(e, t, n, r, i) {
	let [a, o] = RE(e, t.line);
	if (i) {
		if (i.to.line + 1 >= e.count) return null;
		a = i.from.line, o = RE(e, i.to.line + 1)[1];
	}
	let s = () => {
		n && o + 1 < e.count && (e.text(o) === "" || e.text(o + 1) === "") && (o = RE(e, o + 1)[1]);
	};
	s();
	for (let t = 1; t < r && o + 1 < e.count; t++) o = RE(e, o + 1)[1], s();
	return n && !i && e.text(t.line) !== "" && e.text(o) !== "" && a > 0 && e.text(a - 1) === "" && (a = RE(e, a - 1)[0]), AE(e, a, o);
}
function BE(e, t, n, r, i, a) {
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
	return d > u ? FE(t.line, u, d) : null;
}
var VE = {
	"(": ["(", ")"],
	"[": ["[", "]"],
	"{": ["{", "}"],
	"<": ["<", ">"]
};
function HE(e, t, n, r, i) {
	let [a] = SE(e, t.line), o = 0, s = i;
	for (let i = t; i && i.line >= a; i = dE(e, i)) {
		let a = e.text(i.line)[i.col];
		if (a === r && lE(i, t) !== 0) o++;
		else if (a === n) {
			if (o) o--;
			else if (!--s) return i;
		}
	}
	return null;
}
function UE(e, t, n, r, i, a) {
	let [o, s] = VE[n];
	for (let n = i;; n++) {
		let i = HE(e, a ? a.from : t, o, s, n);
		if (!i) return null;
		let c = CE(e, i, o, s, 1);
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
			let t = uE(e, i), n = c, r = !1, a = !1;
			aE(e.text(i.line), i.col) >= e.text(i.line).length && c.line > i.line && (t = {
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
		if (!a || lE(l.from, a.from) <= 0 && lE(l.to, a.to) >= 0 && (lE(l.from, a.from) || lE(l.to, a.to))) return lE(l.from, l.to) < 0 ? l : null;
	}
}
function WE(e, t, n, r) {
	if (!e.count) return null;
	let { object: i, around: a } = n, o = n.count ?? 1, s = r ?? null;
	switch (s && s.from.line === s.to.line && s.to.col <= aE(e.text(s.from.line), s.from.col) && (s = null), i) {
		case "w":
		case "W": return e.text(t.line) === "" ? FE(t.line, 0, 0) : IE(PE(e, t.line, i === "W"), s ? s.from : t, a, o, s && s.to.line === t.line ? s : null);
		case "s": return IE(LE(e.text(t.line)), s ? s.from : t, a, o, s && s.to.line === t.line ? s : null);
		case "p": return zE(e, t, a, o, s);
		case "\"":
		case "'":
		case "`": return BE(e.text(t.line), t, i, a, o, s);
		default: return UE(e, t, i, a, o, s);
	}
}
// src/web/conversation/cursor/rows.ts
var GE = (e) => e.nodeType === 1 ? e : e.parentElement, KE = (e, t) => GE(e.at(t).node);
function qE(e, t) {
	let n = e.text(t.line), r;
	if (n) r = e.range(t, {
		line: t.line,
		col: aE(n, t.col)
	});
	else {
		let n = e.at(t);
		r = document.createRange(), r.setStart(n.node, n.offset), r.setEnd(n.node, n.node.nodeType === 3 ? Math.min(n.node.length, n.offset + 1) : n.offset);
	}
	let i = r.getClientRects();
	for (let e of i) if (e.width > 0 && e.height > 0) return e;
	if (i[0]?.height) return i[0];
	if (!n) {
		let n = KE(e, t), r = n.getBoundingClientRect();
		return !r.height && (n = n.closest("td, li, p") ?? n) && (r = n.getBoundingClientRect()), r.height ? new DOMRect(r.left + parseFloat(getComputedStyle(n).paddingLeft), r.top, 0, Math.min(r.height, 20)) : null;
	}
	return null;
}
var JE = (e) => e.top + e.height / 2;
function YE(e, t, n, r, i = 0) {
	let a = n.length;
	for (; i < a;) {
		let o = i + a >> 1, s = qE(e, {
			line: t,
			col: n[o]
		});
		s && r(s) ? a = o : i = o + 1;
	}
	return i;
}
var XE = (e, t) => e.text(t) ? iE(e.text(t)) : [0];
function ZE(e, t) {
	let n = XE(e, t.line), r = qE(e, t);
	if (!r || n.length === 1) return n;
	if (e.line(t.line).kind === "row") return n.filter((n) => {
		let i = qE(e, {
			line: t.line,
			col: n
		});
		return !!i && JE(i) > r.top && JE(i) < r.bottom;
	});
	let i = YE(e, t.line, n, (e) => JE(e) > r.top), a = YE(e, t.line, n, (e) => JE(e) > r.bottom, i);
	return a > i ? n.slice(i, a) : [t.col];
}
function QE(e, t, n, r) {
	if (r === 1e400) return n.at(-1);
	if (e.line(t).kind === "row") {
		let i = n[0], a = 1e400;
		for (let o of n) {
			let n = qE(e, {
				line: t,
				col: o
			}), s = n ? Math.abs(n.left - r) : 1e400;
			s < a && (i = o, a = s);
		}
		return i;
	}
	let i = YE(e, t, n, (e) => e.left + e.width > r + .5);
	return n[Math.min(i, n.length - 1)];
}
function $E(e, t, n) {
	let r = ZE(e, t), i = e.text(t.line), a = i ? aE(i, r.at(-1)) : 0;
	return a < i.length ? {
		line: t.line,
		col: QE(e, t.line, ZE(e, {
			line: t.line,
			col: a
		}), n)
	} : t.line + 1 >= e.count ? null : {
		line: t.line + 1,
		col: QE(e, t.line + 1, ZE(e, {
			line: t.line + 1,
			col: 0
		}), n)
	};
}
function eD(e, t, n) {
	let r = XE(e, t.line), i = r.indexOf(ZE(e, t)[0]);
	if (i > 0) return {
		line: t.line,
		col: QE(e, t.line, ZE(e, {
			line: t.line,
			col: r[i - 1]
		}), n)
	};
	if (t.line === 0) return null;
	let a = t.line - 1;
	return {
		line: a,
		col: QE(e, a, ZE(e, {
			line: a,
			col: sE(e.text(a))
		}), n)
	};
}
function tD(e, t) {
	let n = KE(e, {
		line: t,
		col: 0
	}), r = n.closest(".turn-items > .assistant-msg, .turn-items > details.tool-group")?.getBoundingClientRect();
	if (r && (r.bottom < 0 || r.top > window.innerHeight)) return r;
	if (e.line(t).kind === "row") return (n.closest("tr") ?? n).getBoundingClientRect();
	let i = qE(e, {
		line: t,
		col: 0
	}), a = qE(e, {
		line: t,
		col: sE(e.text(t))
	});
	return i && a ? {
		top: i.top,
		bottom: a.bottom
	} : n.getBoundingClientRect();
}
function nD(e, t) {
	let n = 0, r = e.count;
	for (; n < r;) {
		let i = n + r >> 1;
		tD(e, i).bottom > t ? r = i : n = i + 1;
	}
	return Math.min(n, e.count - 1);
}
function rD(e, t, n) {
	let r = nD(e, n), i = XE(e, r), a = i.length > 1 ? YE(e, r, i, (e) => e.bottom > n) : 0;
	return {
		line: r,
		col: QE(e, r, ZE(e, {
			line: r,
			col: i[Math.min(a, i.length - 1)]
		}), t)
	};
}
function iD(e, t) {
	for (let n = nD(e, t.top + 1); n < e.count; n++) {
		let r = XE(e, n), i = YE(e, n, r, (e) => e.top >= t.top - 1);
		if (i === r.length) continue;
		let a = qE(e, {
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
function aD(e, t) {
	for (let n = nD(e, t.bottom - 1); n >= 0; n--) {
		let r = XE(e, n), i = YE(e, n, r, (e) => e.bottom > t.bottom + 1);
		if (i === 0) continue;
		let a = {
			line: n,
			col: r[i - 1]
		}, o = qE(e, a);
		return o && o.bottom > t.top ? {
			line: n,
			col: ZE(e, a)[0]
		} : null;
	}
	return null;
}
// src/web/conversation/cursor/state.ts
var [oD, sD] = C(null), cD = (e) => {
	A(() => {
		sD(e), Eg(e !== null);
	}), e === null && vD();
}, [lD, uD] = C(""), dD = (e, t) => ({
	...e.at(t),
	durable: t9(e, t)
});
function fD(e, t) {
	if (t.node.isConnected) {
		let n = e.posOf(t.node, t.offset);
		if (n) return {
			pos: {
				line: n.line,
				col: Math.min(n.col, Math.max(0, e.text(n.line).length ? oE(e.text(n.line), e.text(n.line).length) : 0))
			},
			exact: !0
		};
	}
	return n9(e, t.durable);
}
var $ = { now: null }, [pD, mD] = C(0), hD = () => {
	mD((e) => e + 1);
}, gD, _D = /* @__PURE__ */ new Map();
function vD() {
	for (let e of _D.values()) e.dispose();
	_D = /* @__PURE__ */ new Map();
}
var yD = 0;
function bD() {
	yD ||= window.setTimeout(() => {
		yD = 0, oD() || vD();
	});
}
var xD = (e) => {
	gD = e, e || vD();
};
function SD() {
	let e = gD?.(), t = e?.root();
	if (!e || !t) return null;
	let n = _D.get(t);
	n || _D.set(t, n = Q7(t)), oD() || bD();
	let r = n, i = $.now?.surface === e.id ? $.now.side : "r";
	return {
		surface: e,
		buffer: r,
		view: (e) => r.view(e ?? i),
		side: i,
		band: () => e.band()
	};
}
var CD = (e, t, n, r) => ({
	...n,
	surface: e.surface.id,
	view: t,
	buffer: e.buffer,
	side: t.side,
	range: t.range(n.from, n.to),
	text: i9(t, n.from, n.to),
	source: r
});
function wD() {
	let e = SD();
	if (!e) return null;
	let t = oD(), n = $.now;
	if ((t === "visual" || t === "line") && n?.anchor && n.surface === e.surface.id) {
		let r = e.view(n.side), i = r.count ? fD(r, n.anchor) : null, a = r.count ? fD(r, n.cursor) : null;
		return i && a ? CD(e, r, NE(r, i.pos, a.pos, t === "line" ? "line" : "char"), "cursor") : null;
	}
	let r = document.getSelection();
	if (!r || r.isCollapsed || !r.rangeCount) return null;
	let i = r.getRangeAt(0), a = e.surface.root();
	if (!a.contains(i.startContainer) || !a.contains(i.endContainer)) return null;
	let o = e.view(e.buffer.sideOf(i.startContainer) ?? "r");
	if (!o.count) return null;
	let s = o.posOf(i.startContainer, i.startOffset, "start"), c = o.posOf(i.endContainer, i.endOffset, "end");
	return !s || !c || s.line > c.line || s.line === c.line && s.col >= c.col ? null : CD(e, o, {
		from: s,
		to: c,
		linewise: !1
	}, "mouse");
}
function TD() {
	let e = oD(), t = $.now && { ...$.now };
	return (n = {}) => {
		document.activeElement?.blur?.(), e && t && A(() => {
			$.now = n.keepSelection ? t : {
				...t,
				anchor: null
			}, cD(n.keepSelection ? e : "cursor"), n.keepSelection || document.getSelection()?.removeAllRanges(), hD();
		});
	};
}
var [ED, DD] = C(null), OD;
function kD(e, t = !1) {
	clearTimeout(OD), DD({
		text: e,
		failed: t
	}), OD = setTimeout(() => DD(null), t ? 6e3 : 2500);
}
var AD, jD = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u";
function MD(e) {
	jD() && (clearTimeout(AD), CSS.highlights.set("cursor-yank", new Highlight(e)), AD = setTimeout(() => CSS.highlights.delete("cursor-yank"), 700));
}
var ND = {};
function PD(e, t) {
	return ND[e] = t, () => {
		ND[e] === t && delete ND[e];
	};
}
function FD() {
	clearTimeout(OD), clearTimeout(AD), jD() && CSS.highlights.delete("cursor-yank"), $.now = null, A(() => {
		cD(null), uD(""), DD(null);
	});
}
Gn(FD);
// src/web/conversation/cursor/surface.ts
function ID() {
	let e = window.innerHeight;
	for (let t of document.querySelectorAll(".composer, .status-strip, .ask-banner")) {
		let n = t.getBoundingClientRect();
		n.height && n.top < e && n.bottom > window.innerHeight / 2 && (e = n.top);
	}
	return e;
}
var LD = (e) => {
	let t = $i(e);
	return !!t && t.dataset.mounted === "true" && t.dataset.ready === "true";
};
async function RD(e, t, n) {
	return LD(e) ? !0 : ($i(e)?.dataset.mounted !== "true" && ($n(), Yn(e, { align: t })), !!await Q(() => LD(e), 6e3, n));
}
function zD(e) {
	return {
		id: "conversation",
		root: () => H7("conversation"),
		band(e) {
			let t = e?.closest("section.turn");
			return {
				top: t && !e.closest(".user-prompt") && t.getBoundingClientRect().top < Xi() || !e && document.querySelector("section.turn.stuck") ? Qi() : Yi(),
				bottom: ID()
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
			$n(), Yn(n, { align: e === "first" ? "start" : "end" }), e === "first" && Zn(!1), await Q(() => LD(n), 6e3, t);
		},
		step: (t, n) => Fv(e.state.index?.turns ?? [], "code", t, n)
	};
}
function BD(e, t, n = () => {}) {
	let r = () => H7(e);
	return {
		id: e,
		root: r,
		band() {
			let e = r()?.getBoundingClientRect(), n = r()?.querySelector(t)?.getBoundingClientRect();
			return {
				top: n?.height ? n.bottom : e?.top ?? 0,
				bottom: Math.min(e?.bottom ?? window.innerHeight, ID())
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
var VD = (e) => !!e.querySelector("tr.dl");
function HD() {
	let e = BD("review", ".rv-bar", () => rS()?.userMoved()), t = () => [...e.root()?.querySelectorAll("section.rv-file:not(.collapsed)") ?? []];
	async function n(t, n, r) {
		let i = e.band(), a = t.getBoundingClientRect();
		return (a.top > i.bottom || a.bottom < i.top) && e.scrollBy(n > 0 ? a.top - (i.top + (i.bottom - i.top) / 2) : a.bottom - (i.top + (i.bottom - i.top) / 2)), !!await Q(() => VD(t), 2e3, r);
	}
	return {
		...e,
		band(t) {
			let n = e.band(), r = t ? t.closest("section.rv-file") : [...e.root()?.querySelectorAll("section.rv-file") ?? []].find((e) => e.getBoundingClientRect().bottom > n.top), i = r?.querySelector(".rv-fhead");
			return i && r.getBoundingClientRect().top < n.top && (n.top += i.getBoundingClientRect().height), n;
		},
		async extend(e, r) {
			let i = t(), a = i.map(VD), o = e > 0 ? a.lastIndexOf(!0) : a.indexOf(!0);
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
		step: async (e, t) => await rS()?.step(e, t) ?? null
	};
}
function UD(e) {
	let t = {
		conversation: zD(e),
		review: HD(),
		file: BD("file", ".fv-bar"),
		agent: BD("agent", ".av-bar")
	};
	return () => t[B7()];
}
var WD = 4, GD = 300, KD = 400, qD = /* @__PURE__ */ new Set([
	"w",
	"b",
	"e",
	"ge",
	"W",
	"B",
	"E",
	"{",
	"}"
]), JD = /* @__PURE__ */ new Set([
	"b",
	"B",
	"ge",
	"{"
]), YD = (e, t) => {
	let n = e.container(t);
	return n.startsWith("t:") ? Number(n.slice(2)) : 0;
}, XD = (e) => e.surface.id === "conversation", ZD = () => oD() === "visual" || oD() === "line";
function QD(e, t) {
	return t.to.col > 0 ? {
		line: t.to.line,
		col: oE(e.text(t.to.line), t.to.col)
	} : t.to.line > t.from.line ? {
		line: t.to.line - 1,
		col: sE(e.text(t.to.line - 1))
	} : t.from;
}
function $D() {
	let e = tE(), t = /* @__PURE__ */ new Map(), n = null, r = 0, i = null, a = "", o = 0, s = 0, c = !1, l = !1, u = null, d, f = null, p = () => {
		if (!f) return;
		clearTimeout(d);
		let e = f;
		f = null, e();
	}, m = () => {
		f && (clearTimeout(d), d = setTimeout(p));
	};
	window.addEventListener("keyup", m, !0);
	let h = () => {
		let e = SD(), t = $.now;
		if (!e || !t || t.surface !== e.surface.id) return null;
		let n = e.view(t.side);
		if (!n.count) return null;
		let r = fD(n, t.cursor);
		return r ? {
			f: e,
			v: n,
			pos: r.pos,
			anchor: t.anchor ? fD(n, t.anchor)?.pos ?? null : null
		} : null;
	};
	function g(e) {
		if (s) return;
		if (!XD(e.f) || !ZD() || !e.anchor) {
			a && (a = "", tr());
			return;
		}
		let t = YD(e.v, e.anchor.line), n = YD(e.v, e.pos.line), r = `${Math.min(t, n)}-${Math.max(t, n)}`;
		r !== a && (a = r, er(t, n));
	}
	function _() {
		clearTimeout(d), f = null, u?.removeAttribute("data-sel"), u = null, l && document.getSelection()?.removeAllRanges(), l = !1;
	}
	function v(e) {
		if (!ZD() || !e.anchor) return _();
		let t = NE(e.v, e.anchor, e.pos, oD() === "line" ? "line" : "char"), n = e.v.range(t.from, t.to), r = KE(e.v, e.pos).closest(".diff-body");
		u !== r && u?.removeAttribute("data-sel"), u = r?.querySelector(".diff-table.split") ? r : null, u?.setAttribute("data-sel", e.v.side);
		let i = document.getSelection();
		if (!i) return;
		let a = lE(e.pos, e.anchor) < 0, o = () => {
			n.startContainer.isConnected && n.endContainer.isConnected && ZD() && (a ? i.setBaseAndExtent(n.endContainer, n.endOffset, n.startContainer, n.startOffset) : i.setBaseAndExtent(n.startContainer, n.startOffset, n.endContainer, n.endOffset));
		};
		clearTimeout(d), f = null, t.to.line - t.from.line > GD ? (f = o, d = setTimeout(p, KD)) : o(), l = !0;
	}
	function y(t) {
		let n = t.f.surface.root(), r = qE(t.v, t.pos);
		if (!r) return e.hide();
		e.show(n, r, KE(t.v, t.pos).closest("pre, .diff-body, .table-wrap, table"));
	}
	function b() {
		let e = SD(), t = $.now;
		if (!e || !t || t.surface !== e.surface.id) return;
		let n = (e) => !e.isConnected;
		if (!n(t.cursor.node) && !(t.anchor && n(t.anchor.node))) return;
		let r = e.view(t.side);
		if (!r.count) return;
		let i = !1, a = (e) => {
			if (!n(e.node)) return e;
			let t = fD(r, e);
			return t ? (t.exact || (i = !0), dD(r, t.pos)) : e;
		};
		t.cursor = a(t.cursor), t.anchor &&= a(t.anchor), i && t.anchor && (t.anchor = null, ZD() && cD("cursor"));
	}
	function x() {
		if (!oD()) return;
		b();
		let t = h();
		if (!t) return e.hide();
		c || (v(t), g(t)), y(t);
	}
	function S(e, t) {
		e.surface.scrollBy(t), XD(e) && Zn(!1);
	}
	function C(e, t) {
		for (let n = e; n && n !== document.body; n = n.parentElement) {
			if (n.scrollWidth <= n.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(n).overflowX)) continue;
			let e = t(), r = n.getBoundingClientRect();
			if (!e) return;
			e.right > r.right - WD ? n.scrollLeft += e.right - r.right + 24 : e.left < r.left + WD && (n.scrollLeft -= r.left - e.left + 24);
		}
	}
	function w(e, t, n, r = !1) {
		let i = KE(t, n), a = qE(t, n);
		if (a ||= (S(e, i.getBoundingClientRect().top - e.surface.band(i).top - WD), qE(t, n)), !a) return;
		let o = e.surface.band(i), s = a.top < o.top + WD ? a.top - o.top - WD : a.bottom > o.bottom - WD ? a.bottom - o.bottom + WD : 0;
		s && (r ? e.surface.scrollBy(s) : S(e, s)), C(i, () => qE(t, n));
	}
	function T(e, t, n) {
		if (!XD(e.f) || !ZD() || !e.anchor) return n;
		let r = YD(e.v, e.anchor.line), i = YD(t, n.line);
		if (Math.abs(i - r) < 30) return n;
		let a = r + Math.sign(i - r) * 29, o = n.line;
		for (; o > 0 && o < t.count - 1 && (i > r ? YD(t, o) > a : YD(t, o) < a);) o += i > r ? -1 : 1;
		return kD("A selection holds at most 30 turns"), {
			line: o,
			col: i > r ? sE(t.text(o)) : 0
		};
	}
	function E(e, t, n) {
		let r = $.now;
		r.surface = e.surface, r.side = t.side, r.cursor = dD(t, n);
	}
	let D;
	function O(e, t = 0) {
		clearTimeout(D), D = setTimeout(() => {
			let n = e === r && oD() ? h() : null;
			n && (w(n.f, n.v, n.pos), y(n), t < 3 && O(e, t + 1));
		}, 120 * (t + 1));
	}
	function k(e, t, n, a = {}) {
		a.keepX || (i = null);
		let o = T(e, t, n);
		E({ surface: e.f.surface.id }, t, o), w(e.f, t, o, a.follow), x(), XD(e.f) && !a.follow && O(r), document.activeElement?.matches?.("a, button, summary, .img-chip") && document.activeElement.blur();
	}
	async function A(e, t, n, r) {
		let i = $.now.cursor, a = n;
		for (let n = 0; n < 80; n++) {
			let n = SD(), o = n.view($.now.side);
			a = fD(o, i)?.pos ?? a;
			let s = t(o, a);
			if (i = dD(o, a), !XD(n)) {
				if (!s && n.surface.extend && await n.surface.extend(e, r)) continue;
				return s && !r() ? {
					v: o,
					pos: s
				} : null;
			}
			let c = YD(o, a.line), l = !s || (e > 0 ? s.line === o.count - 1 : s.line === 0) ? e > 0 ? nr() : 1 : YD(o, s.line), u = 0;
			for (let t = c + e; e > 0 ? t <= l : t >= l; t += e) if (!LD(t)) {
				u = t;
				break;
			}
			if (!u) return s ? {
				v: o,
				pos: s
			} : null;
			if (!await RD(u, e > 0 ? "start" : "end", r) || r()) return null;
			Zn(!1);
		}
		return null;
	}
	let j = (e) => (t, n) => {
		let r = n.line + e;
		return r >= 0 && r < t.count ? {
			line: r,
			col: cE(t.text(r))
		} : null;
	};
	async function M(e, t, n) {
		let r = t.motion === "gg" ? "first" : "last", i = $.now.side;
		if (!XD(e.f)) {
			if (t.count === void 0 && await e.f.surface.ends?.(r, n), n()) return null;
			let a = SD().view(i), o = t.count === void 0 ? r === "first" ? 0 : a.count - 1 : Math.min(t.count, a.count) - 1;
			return {
				v: a,
				pos: {
					line: o,
					col: cE(a.text(o))
				}
			};
		}
		let o = nr(), s = t.count === void 0 ? r === "first" ? 1 : o : Math.min(t.count, o), c = e.anchor && ZD() ? YD(e.v, e.anchor.line) : YD(e.v, e.pos.line), l = !1;
		if (ZD() && Math.abs(s - c) >= 30 && (s = c + Math.sign(s - c) * 29, l = !0, kD("A selection holds at most 30 turns")), ZD()) {
			a = `${Math.min(c, s)}-${Math.max(c, s)}`, await er(c, s);
			for (let e = Math.min(c, s); e <= Math.max(c, s); e++) if (!await Q(() => LD(e), 6e3, n)) return null;
		} else t.count === void 0 ? await e.f.surface.ends(r, n) : await RD(s, "start", n);
		if (n()) return null;
		(ZD() || r === "first") && Zn(!1);
		let u = SD().view(i), d = (e) => YD(u, e) === s, f = -1, p = t.count === void 0 && r === "last" || l && s > c;
		for (let e = 0; e < u.count && !(d(e) && (f = e, !p)); e++);
		return f < 0 ? null : {
			v: u,
			pos: {
				line: f,
				col: l && p ? sE(u.text(f)) : cE(u.text(f))
			}
		};
	}
	async function N(e, t, n) {
		if (t.motion === "gg" || t.motion === "G") return M(e, t, n);
		if (!qD.has(t.motion)) {
			let n = OE(e.v, e.pos, t);
			return n ? {
				v: e.v,
				pos: n
			} : null;
		}
		let r = JD.has(t.motion) ? -1 : 1, i = null, a = e.pos;
		for (let e = 0; e < (t.count ?? 1); e++) {
			let o = await A(r, (e, n) => OE(e, n, {
				...t,
				count: 1
			}), a, n);
			if (n()) return null;
			if (!o) break;
			i = o, a = o.pos, e + 1 < (t.count ?? 1) && ($.now.cursor = dD(o.v, o.pos));
		}
		return i;
	}
	function P(e) {
		return i ??= qE(e.v, e.pos)?.left ?? 0;
	}
	async function F(e, t, n, r) {
		let { v: a, pos: o, f: s } = e, c = n ?? 1, l = async (e, t, n) => {
			let i = null, a = e;
			for (let e = 0; e < c; e++) {
				let o = await A(t, (e, r) => (t > 0 ? $E : eD)(e, r, n), a, r);
				if (r()) return null;
				if (!o) break;
				i = o, a = o.pos, e + 1 < c && ($.now.cursor = dD(o.v, o.pos));
			}
			return i;
		};
		switch (t) {
			case "j":
			case "k": {
				let n = P(e);
				qE(a, o) || w(s, a, o);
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
					col: ZE(a, o)[0]
				}
			};
			case "^": {
				let e = ZE(a, o), t = a.text(o.line);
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
				for (let t = 1; t < c; t++) e = $E(a, e, 0) ?? e;
				return i = 1e400, {
					v: a,
					pos: {
						line: e.line,
						col: ZE(a, e).at(-1)
					},
					keepX: !0
				};
			}
			case "H":
			case "M":
			case "L": {
				let e = s.surface.band(), n = t === "H" ? iD(a, e) : t === "L" ? aD(a, e) : rD(a, 0, (e.top + Math.min(e.bottom, window.innerHeight)) / 2);
				for (let e = 1; n && e < c; e++) n = (t === "H" ? $E(a, n, 0) : t === "L" ? eD(a, n, 0) : n) ?? n;
				return n && {
					v: a,
					pos: {
						line: n.line,
						col: t === "M" ? ZE(a, n)[0] : n.col
					}
				};
			}
		}
	}
	async function I(e, t, n, r) {
		let { f: a, v: o, pos: s } = e;
		qE(o, s) || w(a, o, s);
		let c = qE(o, s), l = a.surface.band(), u = l.bottom - l.top, d = n * Math.round(t === "half" ? u / 2 : u - 40), f = i ??= c?.left ?? 0, p = a.surface.scrollTop();
		S(a, d);
		let m = a.surface.scrollTop() - p, g = (c ? c.top + c.height / 2 : (l.top + l.bottom) / 2) + (d - m), _ = rD(o, f, Math.max(l.top + 8, Math.min(l.bottom - 8, g)));
		if (_ && (E({ surface: a.surface.id }, o, _), y({
			...e,
			pos: _
		})), await new Promise((e) => requestAnimationFrame(() => requestAnimationFrame(e))), r()) return;
		let v = SD(), b = v.view($.now.side), x = v.surface.band(), C = rD(b, f, Math.max(x.top + 8, Math.min(x.bottom - 8, g)));
		k({
			...e,
			f: v,
			v: b,
			anchor: h()?.anchor ?? e.anchor
		}, b, C, { keepX: !0 });
	}
	async function ee(e, t) {
		o++;
		let n = await R7(e);
		return o--, n ? (kD("Copied"), MD(t), !0) : (kD("Could not copy", !0), !1);
	}
	async function te(e, t, n) {
		let r = i9(t, n.from, n.to);
		if (!r) return x();
		let i = dD(t, n.from);
		if (!await ee(r, t.range(n.from, n.to))) return x();
		let a = $.now;
		if (!a || !oD()) return;
		if (ZD()) ne(), a.anchor = null, cD("cursor"), a.cursor = i;
		else {
			let e = fD(t, a.cursor);
			(!e || lE(n.from, e.pos) < 0) && (a.cursor = i);
		}
		_();
		let o = h();
		o && w(o.f, o.v, o.pos), x();
	}
	let ne = () => {
		let e = $.now;
		e?.anchor && ZD() && (n = {
			...e,
			mode: oD()
		});
	}, re = () => {
		ne(), $.now.anchor = null, cD("cursor"), _(), x();
	};
	function L(e, t) {
		$.now.anchor = dD(e.v, t.from), cD(t.linewise ? "line" : "visual"), k({
			...e,
			anchor: t.from
		}, e.v, QD(e.v, t));
	}
	function ie(e) {
		let t = e.v.at(e.pos), n = KE(e.v, e.pos), r = n.closest("a[href], .img-chip");
		if (r) return r.click();
		let i = n.closest("summary, button.ag-row");
		if (i) return i.click();
		let a = n.closest(".user-prompt.collapsed, .ag-prompt.collapsed, .collapsed.expandable")?.querySelector(".prompt-more");
		if (a) return a.click();
		ND.activateNote?.(t.node);
	}
	async function ae(e, t, n) {
		let r = KE(e.v, e.pos);
		if (e.f.surface.step) {
			let i = await e.f.surface.step(t, r);
			if (n()) return;
			if (e.f.surface.id === "conversation" && Zn(!1), !i) return x();
			let a = SD(), o = $.now.side, s = a.view(o), c = s.posOf(i, 0, "start");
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
					col: cE(e.v.text(n))
				});
			}
		}
	}
	function oe() {
		let e = Xo(), t = h() ?? se();
		if (!e || !t) return;
		let n = SD().view($.now.side), [r, i] = e instanceof Range ? [e.startContainer, e.startOffset] : [e.parentNode, Array.prototype.indexOf.call(e.parentNode.childNodes, e)], a = n.posOf(r, i, "start");
		a && k({
			...t,
			v: n
		}, n, a);
	}
	function se() {
		let e = SD(), t = $.now;
		if (!e || !t) return null;
		let n = e.view(t.side), r = iD(n, e.surface.band());
		return r && {
			f: e,
			v: n,
			pos: r,
			anchor: t.anchor ? fD(n, t.anchor)?.pos ?? null : null
		};
	}
	async function ce(e) {
		Zn(!1);
		let t = Xo(), n = $.now;
		if (t && n) {
			if (n.anchor) {
				let r = Number(n.anchor.durable.container.slice(2)), i = t instanceof Range ? t.startContainer.parentElement : t, a = Number(i?.closest("section.turn")?.dataset.n);
				if (r && a && (await er(r, r + Math.sign(a - r) * Math.min(Math.abs(a - r), 29)), e())) return;
			}
			oe();
		}
	}
	async function le(e) {
		let t = ++r;
		s++;
		try {
			await ue(e, t);
		} finally {
			if (s--, !s) {
				let e = h();
				e && g(e);
			}
		}
	}
	async function ue(e, t) {
		let a = () => t !== r || !oD();
		if (e.type === "escape") return ZD() ? re() : R();
		if (e.type === "cancel") return;
		if (e.type === "composer") return G0();
		if (e.type === "labels") return ND.labels?.("annotate", !0);
		if (e.type === "annotate") {
			let e = wD();
			e && ND.annotate?.(e);
			return;
		}
		if (e.type === "search") {
			SD()?.surface.id === "conversation" && ko();
			return;
		}
		if (e.type === "searchStep") return SD()?.surface.id !== "conversation" || !bn() ? void 0 : (await ls(e.dir), a() ? void 0 : ce(a));
		let o = h();
		if (!o) {
			let e = $.now?.cursor.durable.container;
			if (!e?.startsWith("t:") || !await RD(Number(e.slice(2)), "start", a) || (Zn(!1), o = h(), !o)) return;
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
				return r ? de(o, n, r, t, a) : ($.now.cursor = n, x());
			}
			case "row": {
				let t = $.now.cursor, n = await F(o, e.motion, e.count, a);
				if (a()) return;
				if (!n) return $.now.cursor = t, x();
				if (!e.yank) return k(h() ?? o, n.v, n.pos, { keepX: n.keepX });
				$.now.cursor = t;
				let r = fD(n.v, t)?.pos ?? o.pos, i = e.motion === "H" || e.motion === "M" || e.motion === "L" ? "linewise" : e.motion === "$" ? "inclusive" : "exclusive";
				return te(o, n.v, jE(n.v, r, n.pos, i));
			}
			case "object": {
				let t = ZD() && o.anchor ? NE(o.v, o.anchor, o.pos, oD() === "line" ? "line" : "char") : void 0, n = WE(o.v, o.pos, e, t);
				return n ? e.yank ? te(o, o.v, n) : L(o, n) : void 0;
			}
			case "yankLine": {
				let t = $.now.cursor, n = o.pos, r = o.v;
				for (let t = 1; t < e.count; t++) {
					let e = await A(1, j(1), n, a);
					if (a()) return;
					if (!e) break;
					$.now.cursor = dD(e.v, e.pos), n = e.pos, r = e.v;
				}
				$.now.cursor = t;
				let i = fD(r, t)?.pos ?? o.pos;
				return te(o, r, AE(r, i.line, n.line));
			}
			case "yank": return o.anchor ? te(o, o.v, NE(o.v, o.anchor, o.pos, oD() === "line" ? "line" : "char")) : void 0;
			case "visual": {
				let t = e.kind === "line" ? "line" : "visual";
				return oD() === t ? re() : (oD() === "cursor" && ($.now.anchor = dD(o.v, o.pos)), cD(t), x());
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
				let e = o.f.view(n.side), t = n.anchor && fD(e, n.anchor), r = fD(e, n.cursor);
				return !t || !r ? void 0 : ($.now = {
					surface: n.surface,
					side: n.side,
					anchor: n.anchor,
					cursor: n.cursor
				}, cD(n.mode), w(o.f, e, r.pos), x());
			}
			case "step": return ae(o, e.dir, a);
			case "enter": return ie(o);
			case "scroll": return I(o, e.size, e.dir, a);
		}
	}
	async function de(e, t, n, r, i) {
		let o = n.v, s = n.pos, c = fD(o, t)?.pos, l = Number(t.durable.container.slice(2)), u = YD(o, s.line);
		if (XD(e.f) && l && u && l !== u) {
			let e = l + Math.sign(u - l) * Math.min(Math.abs(u - l), 29), n = dD(o, s);
			await er(l, e), a = "yank";
			for (let t = Math.min(l, e); t <= Math.max(l, e); t++) if (!await Q(() => LD(t), 6e3, i)) return;
			if (o = SD().view($.now.side), c = fD(o, t)?.pos, s = fD(o, n)?.pos ?? s, e !== u) {
				kD("A selection holds at most 30 turns");
				let t = [...Array(o.count).keys()].filter((t) => YD(o, t) === e), n = t[u > l ? t.length - 1 : 0];
				s = {
					line: n,
					col: u > l ? sE(o.text(n)) : 0
				};
			}
		}
		if (!c) return;
		$.now.cursor = t;
		let d = r.motion === "w" || r.motion === "W" || r.motion === "l" || r.motion === "}" ? ME(o, c, r) : jE(o, c, s, kE(r));
		d ? await te(e, o, d) : x();
	}
	function fe() {
		let e = SD();
		if (!e) return !1;
		let n = e.surface.root(), r = wD(), a = null;
		if (r) a = {
			v: r.view,
			pos: QD(r.view, r),
			anchor: r.from
		};
		else {
			let n = t.get(e.surface.id);
			if (n) {
				let t = e.view(n.side), r = t.count ? fD(t, n.cursor) : null, i = r && qE(t, r.pos), o = e.surface.band();
				r && i && i.top >= o.top - 1 && i.bottom <= o.bottom + 1 && (a = {
					v: t,
					pos: r.pos,
					anchor: null
				});
			}
			if (!a) {
				let t = e.view("r"), n = t.count ? iD(t, e.surface.band()) : null;
				n && (a = {
					v: t,
					pos: n,
					anchor: null
				});
			}
		}
		if (!a) return kD("No text in view"), !1;
		I4(), jv(), Zn(!1);
		let o = document.activeElement;
		return o && n.ownerDocument.body !== o && o.matches("a, button, summary, input, .img-chip") && o.blur(), gv(!0), i = null, l = !!r, $.now = {
			surface: e.surface.id,
			side: a.v.side,
			cursor: dD(a.v, a.pos),
			anchor: a.anchor ? dD(a.v, a.anchor) : null
		}, cD(a.anchor ? "visual" : "cursor"), x(), !0;
	}
	function R() {
		r++, clearTimeout(D), oD() && ($.now && t.set($.now.surface, {
			...$.now,
			anchor: null
		}), ne(), cD(null), uD(""), _(), e.hide(), a && (a = "", tr()), hv() && gv(!1));
	}
	function pe(e) {
		if (!oD() || e.button !== 0) return;
		let t = e.target;
		SD()?.surface.root()?.contains(t) && !t.closest("a, button, input, select, textarea, label, .sticky-prompt, .img-chip") && (c = !0, r++, clearTimeout(d), l = !1);
	}
	function me(e) {
		if (!c) return;
		c = !1;
		let { clientX: t, clientY: n } = e;
		setTimeout(() => {
			let e = SD();
			if (!e || !oD()) return;
			let r = e.surface.root(), a = document.getSelection(), o = a && a.rangeCount && !a.isCollapsed && a.anchorNode && r.contains(a.anchorNode) && r.contains(a.focusNode) ? a.getRangeAt(0) : null;
			if (i = null, o) {
				let t = e.view(e.buffer.sideOf(o.startContainer) ?? "r"), n = t.posOf(o.startContainer, o.startOffset, "start"), r = t.posOf(o.endContainer, o.endOffset, "end");
				if (n && r && lE(n, r) < 0) {
					let i = a.anchorNode === o.endContainer && a.anchorOffset === o.endOffset, s = QD(t, {
						from: n,
						to: r,
						linewise: !1
					});
					return l = !0, $.now = {
						surface: e.surface.id,
						side: t.side,
						anchor: dD(t, i ? s : n),
						cursor: dD(t, i ? n : s)
					}, cD("visual"), x();
				}
			}
			let s = document.caretPositionFromPoint?.(t, n), c = s ? null : document.caretRangeFromPoint?.(t, n), u = s?.offsetNode ?? c?.startContainer;
			if (!u || !r.contains(u)) return x();
			let d = e.view(e.buffer.sideOf(u) ?? "r"), f = d.posOf(u, s?.offset ?? c.startOffset, "start");
			if (!f) return x();
			f = {
				line: f.line,
				col: Math.min(f.col, sE(d.text(f.line)))
			};
			let p = qE(d, f);
			p && t < p.left && f.col > 0 && (f = {
				line: f.line,
				col: QE(d, f.line, ZE(d, f), t)
			}), ne(), $.now = {
				surface: e.surface.id,
				side: d.side,
				anchor: null,
				cursor: dD(d, f)
			}, cD("cursor"), x();
		});
	}
	async function he() {
		let e = ++r;
		await Zo(), e === r && oD() && (document.activeElement?.blur?.(), await ce(() => e !== r || !oD()));
	}
	return {
		enter: fe,
		leave: R,
		run: le,
		refresh: x,
		cancel: () => {
			r++;
		},
		copy: ee,
		writing: () => o > 0,
		mouseDown: pe,
		mouseUp: me,
		searchEnter: he,
		dispose() {
			window.removeEventListener("keyup", m, !0), R(), t.clear(), n = null, e.hide();
		}
	};
}
// src/web/conversation/cursor/grammar.ts
var eO = [
	"j",
	"k",
	"0",
	"^",
	"$",
	"H",
	"M",
	"L"
], tO = [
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
], nO = [
	"f",
	"F",
	"t",
	"T"
], rO = {
	ArrowLeft: "h",
	ArrowRight: "l",
	ArrowUp: "k",
	ArrowDown: "j"
}, iO = {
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
}, aO = {
	d: ["half", 1],
	u: ["half", -1],
	f: ["page", 1],
	b: ["page", -1]
}, oO = [
	"Shift",
	"Control",
	"Alt",
	"Meta",
	"CapsLock",
	"AltGraph",
	"Dead"
];
[
	...eO,
	...tO,
	...nO,
	...Object.keys(rO)
];
var sO = {
	f: "F",
	F: "f",
	t: "T",
	T: "t"
};
function cO() {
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
		if (oO.includes(o.key)) return { type: "none" };
		if (o.metaKey || o.altKey) return l();
		if (o.ctrlKey) {
			let e = aO[o.key.toLowerCase()];
			return e ? c({
				type: "scroll",
				size: e[0],
				dir: e[1]
			}) : l();
		}
		if (o.key === "Escape") return c({ type: e ? "cancel" : "escape" });
		let m = p !== "cursor";
		if (i && nO.includes(i)) return [...o.key].length === 1 ? (a = {
			motion: i,
			char: o.key
		}, f(a.motion, { char: o.key })) : l();
		if (i === "i" || i === "a") {
			if (i === "a" && o.key === "a" && m && !r) return c({ type: "annotate" });
			let e = iO[o.key];
			return e ? c({
				type: "object",
				object: e,
				around: i === "a",
				yank: r,
				...d()
			}) : l();
		}
		let h = rO[o.key] ?? o.key;
		if (i === "g") return h === "g" ? f("gg") : h === "e" ? f("ge") : h === "v" && !r ? c({ type: "reselect" }) : l();
		if (/^[1-9]$/.test(h) || h === "0" && (r ? n : t)) return r ? n += h : t += h, u(h);
		if (eO.includes(h)) return c({
			type: "row",
			motion: h,
			yank: r,
			...d()
		});
		if (tO.includes(h)) return f(h);
		if (nO.includes(h) || h === "g") return i = h, u(h);
		if (h === ";" || h === ",") return a ? f(h === ";" ? a.motion : sO[a.motion], {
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
var lO = (e, t) => e.left < t.left + t.width && t.left < e.left + e.width && e.top < t.top + t.height && t.top < e.top + e.height;
function uO(e, t) {
	let n = [];
	for (let r of e) {
		let e = {
			...r,
			left: Math.max(0, Math.min(r.left, t - r.width))
		};
		for (let i = n.find((t) => lO(e, t)); i; i = n.find((t) => lO(e, t))) {
			let n = i.left + i.width + 1;
			n + e.width <= t ? e.left = n : (e.left = Math.max(0, Math.min(r.left, t - r.width)), e.top = i.top + i.height + 1);
		}
		n.push(e);
	}
	return n;
}
var dO = (e, t, n) => e.map((e, r) => [r, (e.top - n) ** 2 + (e.left - t) ** 2 / 4]).sort((e, t) => e[1] - t[1]).map(([e]) => e), fO = /*#__PURE__*/ W("<div class=label-hint data-testid=label-hint><span class=label-glyph></span> "), pO = /*#__PURE__*/ W("<div data-testid=labels><div aria-hidden=true></div><div class=sr-only role=status aria-live=polite data-testid=label-status>"), mO = /*#__PURE__*/ W("<span class=label data-testid=label>");
function hO(e) {
	return (() => {
		var t = pO(), n = t.firstChild, r = n.nextSibling;
		return et(t, `${U7} labels`), Y(n, z(B, {
			get each() {
				return e.state.labels;
			},
			children: (e) => (() => {
				var t = mO();
				return Y(t, () => e.rest), T((n) => {
					var r = e.key, i = `${e.left}px`, a = `${e.top}px`, o = `${e.width}px`;
					return r !== n.e && K(t, "data-key", n.e = r), i !== n.t && rt(t, "left", n.t = i), a !== n.a && rt(t, "top", n.a = a), o !== n.o && rt(t, "width", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()
		}), null), Y(n, z(V, {
			get when() {
				return e.state.hint;
			},
			get children() {
				var t = fO(), n = t.firstChild;
				return n.nextSibling, Y(n, () => e.state.purpose === "copy" ? "⧉" : "✎"), Y(t, () => e.state.hint, null), T(() => K(t, "data-purpose", e.state.purpose)), t;
			}
		}), null), Y(r, () => e.state.say), t;
	})();
}
// src/web/conversation/cursor/labels.ts
var gO = "asdfghjklqwertyuiopzxcvbnm", _O = {
	page: gO,
	cursor: "sdcmopqruvxz"
}, vO = (e) => _O[e].length * 26;
function yO(e, t, n) {
	let r = _O[t], i = Math.min(e, vO(t)), a;
	e > i && n && (a = new Set(n.slice(0, i)));
	let o = i > r.length, s = [], c = 0;
	for (let t = 0; t < e; t++) (a ? !a.has(t) : c >= i) ? s.push(null) : (s.push(o ? r[Math.floor(c / 26)] + gO[c % 26] : r[c]), c++);
	return s;
}
function bO(e, t) {
	let n = { shown: [] };
	return e.forEach((e, r) => {
		e !== null && e.startsWith(t) && (n.shown.push({
			index: r,
			rest: e.slice(t.length)
		}), e === t && (n.match = r));
	}), n;
}
function xO(e, t, n) {
	if (n === "Backspace") return t.slice(0, -1);
	if (n.length !== 1) return null;
	let r = t + n.toLowerCase();
	return e.some((e) => e?.startsWith(r)) ? r : null;
}
// src/web/conversation/cursor/label-session.ts
var SO = (e) => e * 8 + 6, CO = 16, wO;
function TO() {
	if (wO?.el.isConnected) return wO;
	wO?.dispose();
	let e = document.createElement("div");
	Z().appendChild(e);
	let [t, n] = Xt({
		labels: [],
		hint: "",
		purpose: "copy",
		say: ""
	}), r = Ze(() => z(hO, { state: t }), e);
	return wO = {
		el: e,
		set: (e) => {
			e.labels && n("labels", en(e.labels, { key: "key" }));
			let { labels: t, ...r } = e;
			n(r);
		},
		dispose: () => {
			r(), e.remove();
		}
	};
}
var EO;
function DO(e) {
	let t = TO();
	t.set({ say: "" }), clearTimeout(EO), EO = setTimeout(() => t.set({ say: e }), 50);
}
var OO, [kO, AO] = C(!1), jO = kO;
function MO(e) {
	if (IO(), !e.targets.length) return !1;
	let t = e.order ?? dO(e.targets.map((e) => e.rect), innerWidth / 2, innerHeight / 2), n = yO(e.targets.length, e.alphabet, t), r = n.filter((e) => e !== null).length;
	return TO().set({
		purpose: e.purpose,
		hint: e.purpose === "copy" ? "Copy: type a label · Esc" : "Note: type a label · Esc"
	}), DO(`${r} label${r === 1 ? "" : "s"} to ${e.purpose}`), OO = {
		options: e,
		letters: n,
		typed: "",
		stop: () => {}
	}, AO(!0), PO(), OO.stop = FO(), !0;
}
var NO = "";
function PO(e) {
	if (!OO || !wO) return;
	let { options: t, letters: n, typed: r } = OO;
	e ??= t.targets.map((e, t) => n[t] === null ? null : e.start());
	let i = bO(n, r).shown.filter((t) => e[t.index]), a = wO.el.firstElementChild.getBoundingClientRect(), o = uO(n.flatMap((t, n) => t !== null && e[n] ? [{
		left: e[n].left - 4,
		top: e[n].top + (e[n].height - CO) / 2,
		width: SO(t.length),
		height: CO,
		i: n
	}] : []), innerWidth), s = new Map(o.map((e) => [e.i, e]));
	wO.set({ labels: i.map((e) => {
		let t = s.get(e.index);
		return {
			key: e.index,
			rest: e.rest,
			left: Math.round(t.left - a.left),
			top: Math.round(t.top - a.top),
			width: SO(e.rest.length)
		};
	}) });
}
function FO() {
	let e = B7(), { targets: t } = OO.options, n = document.documentElement, r = () => [n, ...document.querySelectorAll(".review-view, .file-view, .agent-view")].map((e) => e.scrollHeight).join(), i = r(), a = 0, o = () => {
		if (a = requestAnimationFrame(o), B7() !== e || hn() || J0() || py() || ao()) return IO("view");
		if (t.every((e) => !e.el.isConnected)) return IO("gone");
		let n = t.map((e, t) => OO.letters[t] === null ? null : e.start()), r = JSON.stringify(n);
		r !== NO && (NO = r, PO(n));
	};
	a = requestAnimationFrame(o), NO = "";
	let s = (e) => {
		let t = e.target;
		if (!(t === document || t instanceof Element && t.matches(".review-view, .file-view, .agent-view"))) return;
		let n = r();
		n === i && IO("scroll"), i = n;
	}, c = () => IO("scroll"), l = () => IO("resize"), u = (e) => {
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
		}), IO("pointer");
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
function IO(e = "closed") {
	if (!OO) return;
	let { options: t, stop: n } = OO;
	OO = void 0, AO(!1), n(), wO?.set({
		labels: [],
		hint: ""
	}), e !== "pick" && t.onClose?.(e);
}
function LO(e) {
	return !OO || e === "Backspace" || OO.options.alphabet === "cursor" && e !== e.toLowerCase() ? !1 : xO(OO.letters, OO.typed, e) !== null;
}
function RO(e) {
	if (!OO || e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key)) return "passed";
	if (e.key === "Backspace") return OO.typed = OO.typed.slice(0, -1), PO(), "taken";
	if (!LO(e.key)) return IO("key"), "closed";
	OO.typed += e.key.toLowerCase();
	let t = bO(OO.letters, OO.typed).match;
	if (t === void 0) return PO(), "taken";
	let { options: n } = OO, r = n.targets[t];
	return IO("pick"), r.el.isConnected && n.onPick(r), n.onClose?.("pick"), "closed";
}
function zO() {
	IO(), clearTimeout(EO), wO?.dispose(), wO = void 0;
}
// src/web/conversation/cursor/keys.ts
var BO = ".notes-row, .agents-panel, .rv-dropdown, .diff-hunk-menu, .status-pop, [role=dialog], [role=menu], [role=listbox]", VO = /* @__PURE__ */ new Set([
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
]), HO = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function UO(e) {
	let t = cO(), n = () => {
		t.reset(), uD("");
	}, r = (e) => {
		e.preventDefault(), e.stopImmediatePropagation();
	}, i = (i) => {
		if (i.isComposing || hn() || J0() || py() || ao() || M9() || HO(i.target) || i.target?.closest?.(BO)) return;
		let a = !i.getModifierState?.("AltGraph") && (i.ctrlKey || i.metaKey || i.altKey);
		if (!a && i.repeat && jO()) {
			r(i);
			return;
		}
		if (!a && ND.intercept?.(i)) {
			r(i), n();
			return;
		}
		let o = oD();
		if (!o) {
			if (n(), a || i.repeat) return;
			if (i.key === "v") {
				r(i), e.enter();
				return;
			}
			if (i.key !== "y" && i.key !== "a") return;
			let t = wD();
			i.key === "a" && t && ND.annotate ? (r(i), ND.annotate(t)) : i.key === "y" && t ? (r(i), e.copy(t.text, t.range)) : !t && ND.labels && (r(i), ND.labels(i.key === "y" ? "copy" : "annotate", !1));
			return;
		}
		if (a && (!i.ctrlKey || i.metaKey || i.altKey || i.shiftKey || !"dufb".includes(i.key.toLowerCase())) || i.key === "Tab" || /^F\d+$/.test(i.key) || [
			"Shift",
			"Control",
			"Alt",
			"Meta",
			"CapsLock",
			"AltGraph"
		].includes(i.key) || (i.key === "Enter" || i.key === " ") && _v(i.target) && !i.target.matches?.("input[type=checkbox]") || (r(i), i.repeat && VO.has(i.key))) return;
		IO("key");
		let s = t.key(i, o);
		uD(t.pending), s.type === "pending" && i.key === "y" ? ND.labels?.("copy", !0) : s.type === "command" ? e.run(s.command) : s.type === "pending" && e.cancel();
	};
	return window.addEventListener("keydown", i, !0), () => window.removeEventListener("keydown", i, !0);
}
// src/web/conversation/cursor/targets.ts
var WO = `[hidden], .sr-only, svg, .anchor-link, .${U7}, table.diff-table, textarea, input, select`, GO = ".md, .prompt-text";
function KO(e) {
	if (e.matches(".mermaid-block[data-source]")) return "diagram";
	if (e.matches(".user-prompt, .ag-task")) return "prompt";
	if (e.matches(".tool-call > summary")) return "tool";
	if (e.matches(".agent-call > .ag-row")) return "agent";
	if (e.matches(".rv-fpath > [data-testid=\"rv-fpath\"]")) return "path";
	if (e.matches(".diff-hunk") && e.closest(".review-view")) return "hunk";
	let t = e.tagName;
	return !/^(PRE|CODE|A|P|H[1-6]|LI|TR)$/.test(t) || !e.closest(GO) ? null : t === "PRE" ? "code" : t === "CODE" ? e.closest("pre") ? null : "inline-code" : t === "A" ? e.hasAttribute("href") ? "link" : null : t === "P" ? e.parentElement.tagName === "LI" || e.closest("tr") || e.matches(".markdown-alert-title") || qO(e) ? null : "paragraph" : t === "LI" ? "item" : t === "TR" ? "row" : qO(e) ? null : "heading";
}
function qO(e) {
	let t = e.closest(".prompt-text");
	if (!t?.closest(".user-prompt, .ag-task")) return !1;
	let n = t.querySelectorAll(":scope > .md-block > *, :scope > :not(.md-block)");
	return n.length === 1 && (n[0] === e || n[0].querySelector(":scope > pre") === e);
}
var JO = (e) => ({
	left: e.left,
	top: e.top,
	height: e.height
});
function YO(e) {
	let t = e.ownerDocument, n = t.createTreeWalker(e, 5, { acceptNode: (e) => e.nodeType === 1 ? e.matches(WO) ? 2 : e.tagName === "IMG" ? 1 : 3 : /\S/.test(e.data) ? 1 : 3 }).nextNode();
	if (!n) return e.getBoundingClientRect();
	if (n.nodeType === 1) return n.getBoundingClientRect();
	let r = t.createRange(), i = n.data.search(/\S/);
	return r.setStart(n, i), r.setEnd(n, i + 1), r.getClientRects()[0] ?? e.getBoundingClientRect();
}
function XO(e, t) {
	switch (t) {
		case "diagram": {
			let t = e.getBoundingClientRect();
			return new DOMRect(t.x, t.y, t.width, Math.min(t.height, 24));
		}
		case "tool":
		case "agent":
		case "path": return e.getBoundingClientRect();
		case "hunk": return (e.querySelector(".diff-hunk-head > .diff-hunk-btn") ?? e).getBoundingClientRect();
		case "prompt": return YO(e.querySelector(".prompt-body") ?? e);
		default: return YO(e);
	}
}
function ZO(e, t, n) {
	let r = XO(e, t);
	if (!r.height || r.top + r.height / 2 < n.top || r.top + r.height / 2 > n.bottom) return null;
	let i = e.ownerDocument.elementFromPoint(r.left + Math.min(2, r.width / 2), r.top + r.height / 2);
	return i && e.contains(i) ? JO(r) : null;
}
function QO(e) {
	let t = Q7(e, { isHidden: () => !1 }), n = t.view(), r = n.count ? i9(n, {
		line: 0,
		col: 0
	}, {
		line: n.count - 1,
		col: n.text(n.count - 1).length
	}) : "";
	return t.dispose(), r.trim();
}
function $O(e) {
	let t = e.cloneNode(!0);
	for (let e of t.querySelectorAll("ul, ol")) e.remove();
	return QO(t);
}
function ek(e) {
	let t = e.querySelector("table.diff-table.split"), n = e.querySelectorAll(t ? "td.dl-r:not(.empty) .dt" : "tr.dl:not([data-s=\"-\"]) .dt"), r = /\+\d+,(\d+) @@/.exec(e.querySelector(".diff-hunk-btn")?.textContent ?? ""), i = e.parentElement;
	return (r ? n.length < Number(r[1]) : i?.querySelector(":scope > .diff-more") && [...i.querySelectorAll(":scope > .diff-hunk")].at(-1) === e) ? null : [...n].map((e) => e.textContent ?? "").join("\n") + "\n";
}
function tk(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		return;
	}
	let n = t?.command ?? t?.file_path ?? t?.notebook_path ?? t?.pattern ?? t?.url ?? t?.query ?? t?.description ?? t?.skill ?? t?.prompt ?? t?.message ?? t?.path;
	return typeof n == "string" ? n : void 0;
}
function nk(e, t) {
	let n = [...Object.values(e.state.turns).map((e) => e?.state === "data" ? e.turn : void 0), ...Object.values(e.agents.state.runs).map((e) => e?.state === "data" ? e.value : void 0)];
	for (let e of n) for (let n of e?.items ?? []) {
		if (n.kind !== "tools") continue;
		let e = n.calls.find((e) => e.id === t);
		if (e) return e;
	}
}
function rk(e, t, n) {
	let r = e.parentElement.getAttribute(t === "tool" ? "data-call" : "data-agent-call") ?? "", i = nk(n.session, r), a = (e.querySelector(t === "tool" ? ".call-label" : ".ag-desc")?.textContent ?? "").replace(/^\s*— /, "") || i?.name || (e.textContent ?? "").trim();
	return async () => {
		if (!i) return a;
		try {
			let e = await Fr(n.transport, n.session.id, i.inRef);
			return e.truncated !== null && (e = await Fr(n.transport, n.session.id, i.inRef, !0)), tk(e.text) ?? a;
		} catch {
			throw Error("the call’s input could not be loaded");
		}
	};
}
function ik(e, t, n) {
	switch (t) {
		case "code": return () => (e.querySelector(":scope > code") ?? e).textContent.replace(/\n$/, "");
		case "diagram": return () => e.dataset.source.replace(/\n$/, "");
		case "inline-code":
		case "path": return () => e.textContent ?? "";
		case "link": return () => e.href;
		case "item": return () => $O(e);
		case "prompt": return () => QO(e.querySelector(".prompt-text") ?? e);
		case "tool":
		case "agent": return rk(e, t, n);
		case "hunk": {
			let t = e.newLines;
			if (t) return t;
			let n = ek(e);
			return n === null ? null : () => n;
		}
		default: return () => QO(e);
	}
}
function ak(e, t, n) {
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
function ok(e, t, n, r) {
	let i = [], a = (e) => {
		if (e.matches(WO)) return;
		let n = e.getBoundingClientRect();
		if ((n.width || n.height) && (n.bottom < t.top || n.top > t.bottom)) return;
		let r = KO(e);
		if (r && o(e, r), r === "diagram" || r === "code" || r === "hunk" || r === "tool" || r === "agent") return;
		let i = e.tagName === "DETAILS" && !e.open;
		for (let t = e.firstElementChild; t; t = t.nextElementSibling) i && t.tagName !== "SUMMARY" || a(t);
	}, o = (e, a) => {
		let o = ZO(e, a, t);
		if (!o) return;
		let s = ik(e, a, r);
		if (!s || a === "prompt" && !e.querySelector(".prompt-text")?.textContent?.trim()) return;
		let c = ak(n, e, a), l = a === "tool" || a === "agent" || a === "diagram" || a === "path" || a === "hunk" || a === "prompt" || a === "item" || !c ? s : () => i9(n, c.from, c.to);
		i.push({
			kind: a,
			el: e,
			rect: o,
			start: () => e.isConnected ? ZO(e, a, t) : null,
			copy: s,
			quote: l,
			...c
		});
	};
	return a(e), i;
}
// src/web/conversation/cursor/wire.ts
var sk = {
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
function ck(e) {
	let t = document.createRange();
	t.selectNodeContents(e.el);
	let n = e.kind === "item" ? e.el.querySelector("ul, ol") : null;
	return n && t.setEndBefore(n), t;
}
function lk(e, t) {
	let n = !0, r = 0, i = !1, a = !1, o = (e) => {
		let t = ck(e);
		R7(e.copy()).then((r) => {
			if (n) {
				if (!r) return kD("Could not copy", !0);
				kD(`Copied ${sk[e.kind]}`), MD(t);
			}
		});
	}, s = (e) => {
		let t = r, i = B7(), a = (a) => {
			if (!n || t !== r || B7() !== i || hn() || J0() || py() || ao() || !e.el.isConnected) return;
			let o = TD(), s = {
				surface: i,
				quote: a,
				onDone: () => o()
			};
			(e.kind === "diagram" || e.kind === "path" ? Z9(e.kind, e.el, s) : Q9(ck(e), s)) || kD("Could not add a note here", !0);
		}, o = e.quote();
		typeof o == "string" ? a(o) : o.then(a, () => {
			n && t === r && kD("Could not load the text", !0);
		});
	}, c = [
		PD("labels", (n, c) => {
			let l = SD(), u = l?.surface.root();
			if (!l || !u) return;
			I4(), jv(), r++, i = c && n === "copy", a = !1;
			let d = ok(u, l.surface.band(), l.view(), {
				session: e,
				transport: t
			});
			!MO({
				purpose: n,
				alphabet: i ? "cursor" : "page",
				targets: d,
				onPick: n === "copy" ? o : s
			}) && !i && kD(n === "copy" ? "Nothing to copy" : "Nothing to annotate");
		}),
		PD("intercept", (e) => !jO() || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key) ? !1 : i && !a && !LO(e.key) ? (IO("key"), !1) : (LO(e.key) && (a = !0), RO(e) !== "passed")),
		PD("annotate", (e) => {
			let t = TD(), n = e.range.cloneRange();
			X9(e.view, e.from, e.to, {
				surface: e.surface,
				onDone: (r) => {
					if (t({ keepSelection: !r }), e.source !== "mouse") return;
					let i = document.getSelection();
					i?.removeAllRanges(), r || i?.addRange(n);
				}
			});
		}),
		PD("activateNote", (e) => {
			let t = $.now?.cursor, n = TD();
			return gS(e, t?.node === e ? t.offset : void 0, () => n());
		})
	];
	return () => {
		n = !1;
		for (let e of c) e();
		zO();
	};
}
// src/web/conversation/cursor/SelectionMenu.tsx
var uk = /*#__PURE__*/ W("<div class=sel-menu role=menu aria-label=\"Selected text\"data-testid=selmenu tabindex=-1><div class=sel-menu-hint aria-hidden=true>Shift+right-click: browser menu"), dk = /*#__PURE__*/ W("<button type=button role=menuitem class=sel-menu-item><span></span><kbd>"), fk = (e) => !!e && (e.isContentEditable || /^(TEXTAREA|SELECT|INPUT)$/.test(e.tagName));
function pk(e) {
	let [t, n] = C(null), r, i = null, a = (e) => {
		t() && (n(null), e && i?.isConnected && i.focus({ preventScroll: !0 }), i = null);
	}, o = [{
		label: "Add note",
		key: "a",
		testid: "selmenu-note",
		act: (e) => {
			a(!1), ND.annotate?.(e);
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
			if (hn() || J0() || py() || ao() || M9() || jO()) return;
			let t = e.target instanceof Element ? e.target : null;
			if (!t || fk(t) || t.closest(".sel-menu") || !(SD()?.surface.root())?.contains(t)) return;
			let o = wD();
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
	return z(V, {
		get when() {
			return t();
		},
		children: (e) => z(yt, { get children() {
			var t = uk(), n = t.firstChild;
			t.$$contextmenu = (e) => e.preventDefault(), t.$$keydown = s;
			var i = r;
			return typeof i == "function" ? J(i, t) : r = t, Y(t, z(B, {
				each: o,
				children: (t) => (() => {
					var n = dk(), r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => t.act(e().sel), n.$$mousedown = (e) => e.preventDefault(), Y(r, () => t.label), Y(i, () => t.key), T(() => K(n, "data-testid", t.testid)), n;
				})()
			}), n), T((n) => {
				var r = `${e().x}px`, i = `${e().y}px`;
				return r !== n.e && rt(t, "left", n.e = r), i !== n.t && rt(t, "top", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		} })
	});
}
G([
	"keydown",
	"contextmenu",
	"mousedown",
	"click"
]);
// src/web/conversation/cursor/Cursor.tsx
var mk = /*#__PURE__*/ W("<span class=cursor-pending data-testid=cursor-pending>"), hk = /*#__PURE__*/ W("<div class=cursor-indicator data-testid=cursor-indicator aria-hidden=true>"), gk = /*#__PURE__*/ W("<div class=sr-only role=status aria-live=polite data-testid=cursor-live>"), _k = /*#__PURE__*/ W("<span class=cursor-mode-name data-testid=cursor-mode>"), vk = /*#__PURE__*/ W("<span class=cursor-notice data-testid=cursor-notice>"), yk = {
	cursor: "Cursor",
	visual: "Visual",
	line: "Visual line"
};
function bk(e) {
	let t = Dt(), [n, r] = C("");
	E(M(oD, (e, t) => {
		e === "cursor" && t && ED() || (e ? r(e === "cursor" && !t ? "Cursor mode" : `${yk[e]} mode`) : t && r("Cursor mode off"));
	})), E(M(ED, (e) => {
		e && r(e.text);
	}));
	let i;
	return N(() => {
		xD(UD(e.session));
		let n = $D();
		i = n;
		let r = UO(n);
		kg(() => void n.searchEnter());
		let a = lk(e.session, t);
		E(M(B7, () => n.leave(), { defer: !0 })), E(M(pD, () => n.refresh(), { defer: !0 }));
		let o = 0, s = () => {
			oD() && (o ||= requestAnimationFrame(() => {
				o = 0, M9() || n.refresh();
			}));
		};
		E(M(M9, (e) => {
			e || s();
		}, { defer: !0 }));
		let c = null, l = new MutationObserver((e) => {
			e.some((e) => e.type !== "childList" || [...e.addedNodes, ...e.removedNodes].some((e) => !e.classList?.contains("cursor-layer"))) && s();
		}), u = new ResizeObserver(s);
		E(M(oD, (e) => {
			let t = e ? SD()?.surface.root() ?? null : null;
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
			if (n.writing() || L7() || oD() !== "visual" && oD() !== "line" || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
			let t = wD();
			t?.text && e.clipboardData && (e.clipboardData.setData("text/plain", t.text), e.preventDefault(), e.stopImmediatePropagation());
		}, p = (e) => n.mouseDown(e), m = (e) => n.mouseUp(e);
		window.addEventListener("wheel", d, { passive: !0 }), window.addEventListener("scroll", s, {
			passive: !0,
			capture: !0
		}), window.addEventListener("resize", s), window.addEventListener("copy", f, !0), window.addEventListener("mousedown", p, !0), window.addEventListener("mouseup", m, !0), P(() => {
			r(), a(), kg(void 0), l.disconnect(), u.disconnect(), cancelAnimationFrame(o), window.removeEventListener("wheel", d), window.removeEventListener("scroll", s, !0), window.removeEventListener("resize", s), window.removeEventListener("copy", f, !0), window.removeEventListener("mousedown", p, !0), window.removeEventListener("mouseup", m, !0), n.dispose(), i = void 0, xD(void 0), FD();
		});
	}), [
		z(V, {
			get when() {
				return oD() || ED();
			},
			get children() {
				var e = hk();
				return Y(e, z(V, {
					get when() {
						return oD();
					},
					children: (e) => (() => {
						var t = _k();
						return Y(t, () => yk[e()]), t;
					})()
				}), null), Y(e, z(V, {
					get when() {
						return lD();
					},
					get children() {
						var e = mk();
						return Y(e, lD), e;
					}
				}), null), Y(e, z(V, {
					get when() {
						return ED();
					},
					children: (e) => (() => {
						var t = vk();
						return Y(t, () => e().text), T(() => t.classList.toggle("failed", !!e().failed)), t;
					})()
				}), null), e;
			}
		}),
		(() => {
			var e = gk();
			return Y(e, n), e;
		})(),
		z(pk, { copy: (e, t) => i?.copy(e, t) ?? Promise.resolve(!1) })
	];
}
// src/web/conversation/notes/NotesLayer.tsx
var xk = /*#__PURE__*/ W("<div class=notes-alone data-testid=notes-alone>");
function Sk(e) {
	return X1(e.session.id), B9(e.session), P(() => {
		B9(void 0), P9(), K9(null), U9(/* @__PURE__ */ new Set()), E9();
	}), [
		z(bS, {}),
		z(L9, {}),
		z(V, {
			get when() {
				return U(() => !Xx())() && I1().length;
			},
			get children() {
				return z(Ck, {});
			}
		})
	];
}
function Ck() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--composer-h", `${e?.offsetHeight ?? 0}px`), Sn() && Xn();
	});
	return N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	}), (() => {
		var t = xk(), n = e;
		return typeof n == "function" ? J(n, t) : e = t, Y(t, z(DS, {})), t;
	})();
}
// src/web/conversation/phone/PhoneHeader.tsx
var wk = /*#__PURE__*/ W("<button type=button class=\"btn btn-text ph-action\">"), Tk = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), Ek = /*#__PURE__*/ W("<span class=updated data-testid=conn>offline, reconnecting…"), Dk = /*#__PURE__*/ W("<div class=ph-meta data-testid=meta>"), Ok = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"data-testid=review-btn><span aria-hidden=true>±</span><span>Review changes"), kk = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"data-testid=more-agents><span aria-hidden=true>⚇</span><span>Agents · "), Ak = /*#__PURE__*/ W("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), jk = /*#__PURE__*/ W("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function Mk(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = C(!1);
	E(() => {
		Vn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => rr().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = wk();
		return q(t, "click", e.onClick, !0), Y(t, () => e.label), T((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && K(t, "title", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var l = jk(), u = l.firstChild, d = u.firstChild, f = d.firstChild, p = f.nextSibling, m = p.nextSibling, h = m.nextSibling;
		return Y(d, z(B, {
			get each() {
				return o("start");
			},
			children: s
		}), f), f.$$click = () => on(!an()), Y(f, z(dc, {})), Y(p, r), q(m, "click", jo, !0), Y(m, z(hc, {})), Y(d, z(V, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Tk(), n = e.firstChild;
				return q(e, "click", yn, !0), Y(e, z(mc, {}), n), Y(n, () => t().files.length), T(() => e.classList.toggle("active", !!_n())), e;
			}
		}), h), Y(d, z(B, {
			get each() {
				return o("end");
			},
			children: s
		}), h), h.$$click = () => a(!i()), Y(u, z(V, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = Dk();
				return Y(e, z(V, {
					get when() {
						return n()?.branch;
					},
					children: (e) => z(Yc, {
						cls: "meta-branch",
						get icon() {
							return z(bc, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return U(() => !!n().repoUrl)() ? Xc(n().repoUrl, e()) : void 0;
						}
					})
				}), null), Y(e, z(V, {
					get when() {
						return U(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => z(Yc, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return z(xc, {});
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
				}), null), Y(e, z(V, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return Ek();
					}
				}), null), e;
			}
		}), null), Y(u, z(V, {
			get when() {
				return i();
			},
			get children() {
				var t = Ak(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return Y(t, z(V, {
					get when() {
						return yi(e.session.state);
					},
					get children() {
						var e = Ok();
						return e.$$click = () => {
							a(!1), vn(!1), on(!1), bi();
						}, e;
					}
				}), n), Y(t, z(V, {
					get when() {
						return U(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
					},
					get children() {
						var t = kk(), n = t.firstChild.nextSibling;
						return n.firstChild, t.$$click = () => {
							a(!1), vn(!1), on(!1), eo(!0);
						}, Y(n, (() => {
							var t = U(() => !!e.session.agents.running());
							return () => t() ? `${e.session.agents.running()} running` : e.session.agents.total();
						})(), null), t;
					}
				}), n), n.$$click = () => {
					mn(), a(!1);
				}, Y(n, () => sn() ? "Collapse tool calls" : "Expand tool calls"), r.$$click = () => {
					Gr(), a(!1);
				}, Y(r, z(V, {
					get when() {
						return zr() === "dark";
					},
					get fallback() {
						return z(_c, {});
					},
					get children() {
						return z(gc, {});
					}
				}), i), Y(i, () => zr() === "dark" ? "Light theme" : "Dark theme"), T(() => n.classList.toggle("active", !!sn())), t;
			}
		}), null), T((e) => {
			var t = !!an(), n = !!bn(), r = !!i(), a = i();
			return t !== e.e && f.classList.toggle("active", e.e = t), n !== e.t && m.classList.toggle("active", e.t = n), r !== e.a && h.classList.toggle("active", e.a = r), a !== e.o && K(h, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), l;
	})();
}
G(["click"]);
// src/web/conversation/agents/ChangesAction.tsx
var Nk = /*#__PURE__*/ W("<button type=button class=ag-act data-testid=agent-changes>Changes · ");
function Pk(e) {
	let t = () => e.summary.edits ?? 0;
	return z(V, {
		get when() {
			return U(() => !!(t() > 0 && yi(e.session.state)))() && e.summary.turn !== void 0;
		},
		get children() {
			var n = Nk();
			return n.firstChild, n.$$click = () => {
				eo(!1), bi({
					scope: `t:${e.summary.turn}`,
					agent: e.summary.id
				});
			}, Y(n, t, null), T(() => K(n, "title", `Review this agent's ${t()} edit${t() === 1 ? "" : "s"} in turn ${e.summary.turn}`)), n;
		}
	});
}
Ef(Pk), G(["click"]);
// src/web/conversation/agents/announce.ts
var [Fk, Ik] = C(""), Lk = Fk, Rk;
function zk(e) {
	clearTimeout(Rk), Ik(""), queueMicrotask(() => Ik(e)), Rk = setTimeout(() => Ik(""), 7e3);
}
var Bk = (e) => e ? [`Agent ${e.type}`.trim(), e.description].filter(Boolean).join(", ") : "Agent", Vk = {
	completed: "completed",
	failed: "failed",
	stopped: "stopped"
}, Hk = (e) => Vk[e] ?? null;
Gn(() => {
	clearTimeout(Rk), Ik("");
});
// src/web/conversation/agents/StopAgent.tsx
var Uk = /*#__PURE__*/ W("<button type=button class=\"ag-act ag-stop\"data-testid=agent-stop>"), Wk = /*#__PURE__*/ W("<span class=ag-stop-wrap data-testid=agent-stop-wrap>"), Gk = /*#__PURE__*/ W("<button type=button class=ag-link data-testid=agent-stop-retry>Try again"), Kk = /*#__PURE__*/ W("<span class=ag-stop-note data-testid=agent-stop-note>"), qk = /*#__PURE__*/ W("<div class=\"ctl-confirm-backdrop ag-confirm-backdrop\"data-testid=agent-stop-backdrop><div class=\"ctl-confirm danger ag-confirm\"role=alertdialog aria-modal=true aria-labelledby=ag-confirm-title aria-describedby=ag-confirm-body data-testid=agent-stop-confirm><h2 id=ag-confirm-title>Stop this agent?</h2><p id=ag-confirm-body><span class=ctl-confirm-session data-testid=agent-stop-who></span><span data-testid=agent-stop-text></span></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=agent-stop-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok danger\"data-testid=agent-stop-ok>Stop the agent"), Jk = 1e4, Yk = (e, t) => !!t && !!e.state.controls?.available && Ry.has(t.status) && !t.statusOnly && t.runs > 0, Xk = "What the agent already did (edits, commands) stays.";
function Zk(e, t) {
	return e.kind === "teammate" ? e.status === "idle" ? "The teammate is waiting for a message. Stopping removes it from the team. Claude and the other agents keep running." : "The teammate stops its current work and leaves the team; the engine drops it from its list. Claude and the other agents keep running. What it already did stays." : e.parent ? `The agent that started it, “${t ? t.description || t.type : "the agent that started it"}”, sees its call as interrupted and decides what to do. Claude's turn and the other agents keep running. ${Xk}` : e.background ? `It stops now. Claude is told that it was stopped, which can start a new turn. The other agents keep running. ${Xk}` : `Claude is waiting for this agent. If you stop it, Claude sees the Agent call as interrupted and may ask you what to do next. Claude's turn and the other agents keep running. ${Xk}`;
}
function Qk(e) {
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
var $k = "Stop was sent, but the agent still reports running.", eA = /* @__PURE__ */ new Map(), tA = (e) => {
	eA.get(e)?.(), eA.delete(e);
};
Gn(() => {
	for (let e of [...eA.keys()]) tA(e);
});
async function nA(e, t) {
	let n = co(t);
	if (n === "sending" || n === "stopped") return;
	tA(t), lo(t, "sending");
	let r = await e.agents.stop(t, Vy(), lr() ? "phone" : "desktop");
	if (co(t) !== "sending") return;
	let i = Bk(e.agents.state.agents[t]);
	if (r.ok && r.result === "stopped") lo(t, "stopped"), x((n) => {
		let r = setTimeout(() => {
			tA(t), co(t) === "stopped" && (lo(t, {
				error: $k,
				retry: !0
			}), zk(`${i}: ${$k}`));
		}, Jk);
		eA.set(t, () => {
			clearTimeout(r), n();
		}), E(() => {
			let n = e.agents.state.agents[t];
			n && Ry.has(n.status) || (tA(t), co(t) === "stopped" && lo(t, void 0));
		});
	});
	else if (r.ok) lo(t, "not-running"), zk(`${i}: it had already finished.`);
	else {
		let e = Qk(r);
		lo(t, {
			error: e.text,
			status: r.status,
			retry: e.retry
		}), zk(`${i}: ${e.text}`);
	}
}
function rA(e) {
	return !e || e === "sending" || e === "stopped" ? null : e === "not-running" ? {
		text: "It had already finished.",
		retry: !1
	} : {
		text: e.error,
		retry: !!e.retry
	};
}
function iA(e) {
	let t = () => e.summary.id, n = () => co(t()), r = () => n() === "sending" || n() === "stopped", i = () => Yk(e.session, e.summary), a = () => rA(n()), o = (e) => {
		r() || ro() || (n() && typeof n() == "object" && lo(t(), void 0), io({
			agent: t(),
			opener: e
		}));
	};
	return z(V, {
		get when() {
			return i() || a();
		},
		get children() {
			var n = Wk();
			return Y(n, z(V, {
				get when() {
					return i();
				},
				get children() {
					var e = Uk();
					return e.$$click = (e) => o(e.currentTarget), Y(e, () => r() ? "Stopping…" : "Stop"), T((t) => {
						var n = r(), i = r() ? "true" : void 0, a = r() ? "Stopping this agent" : "Stop this agent (asks first)";
						return n !== t.e && (e.disabled = t.e = n), i !== t.t && K(e, "aria-busy", t.t = i), a !== t.a && K(e, "title", t.a = a), t;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), e;
				}
			}), null), Y(n, z(V, {
				get when() {
					return a();
				},
				children: (n) => (() => {
					var r = Kk();
					return Y(r, () => n().text, null), Y(r, z(V, {
						get when() {
							return U(() => !!n().retry)() && i();
						},
						get children() {
							return [" ", (() => {
								var n = Gk();
								return n.$$click = () => void nA(e.session, t()), n;
							})()];
						}
					}), null), T(() => r.classList.toggle("ag-stop-err", n().text !== "It had already finished.")), r;
				})()
			}), null), n;
		}
	});
}
Df(iA);
function aA(e) {
	return z(V, {
		get when() {
			return ro();
		},
		keyed: !0,
		children: (t) => z(oA, {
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
function oA(e) {
	let t, n, r = () => e.session.agents.summary(e.agent), i = () => {
		let t = r()?.parent;
		return t ? e.session.agents.summary(t) : void 0;
	}, a = !1, o = (t) => {
		if (a) return;
		a = !0, io(null);
		let n = e.opener;
		n?.isConnected && queueMicrotask(() => {
			n.isConnected && !n.disabled ? n.focus({ preventScroll: !0 }) : n.closest(".ag-actions")?.querySelector("button:not(:disabled)")?.focus({ preventScroll: !0 });
		}), t && nA(e.session, e.agent);
	};
	N(() => t.focus());
	let s = performance.now();
	E(() => {
		Yk(e.session, r()) || o(!1);
	}), P(() => {
		!a && ro()?.agent === e.agent && io(null);
	});
	let c = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), o(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === t ? n : t).focus());
	};
	return z(yt, {
		get mount() {
			return Z();
		},
		get children() {
			var e = qk(), a = e.firstChild, l = a.firstChild.nextSibling, u = l.firstChild, d = u.nextSibling, f = l.nextSibling.firstChild, p = f.nextSibling;
			e.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), performance.now() - s > 500 && o(!1));
			}, a.$$keydown = c, Y(u, () => [r()?.type, r()?.description].filter(Boolean).join(" · ")), Y(d, (() => {
				var e = U(() => !!r());
				return () => e() ? Zk(r(), i()) : "";
			})()), f.$$click = () => o(!1);
			var m = t;
			typeof m == "function" ? J(m, f) : t = f, p.$$click = () => o(!0);
			var h = n;
			return typeof h == "function" ? J(h, p) : n = p, e;
		}
	});
}
G([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/agents/Announcer.tsx
var sA = /*#__PURE__*/ W("<div class=sr-only role=status aria-live=polite aria-atomic=true data-testid=agents-live>");
function cA(e) {
	let t = /* @__PURE__ */ new Map();
	return E(() => {
		let n = e.session.agents.state, r = [];
		for (let e of n.order) {
			let i = n.agents[e];
			if (!i) continue;
			let a = t.get(e);
			if (t.set(e, i.status), a === void 0 || a === i.status) continue;
			let o = Hk(i.status);
			o && !Hk(a) && r.push(`${Bk(i)}: ${o}`);
		}
		r.length && zk(r.join(". "));
	}), (() => {
		var e = sA();
		return Y(e, Lk), e;
	})();
}
// src/web/conversation/agents/AgentView.tsx
var lA = /*#__PURE__*/ W("<span class=ag-type>"), uA = /*#__PURE__*/ W("<span class=av-name>@"), dA = /*#__PURE__*/ W("<span class=av-time>started "), fA = /*#__PURE__*/ W("<span class=av-turn>turn "), pA = /*#__PURE__*/ W("<div class=av-bar data-testid=agent-view-bar><div class=av-row><button type=button class=\"btn btn-text av-back\"data-testid=agent-view-back title=\"Back (Esc)\">← </button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2></div><div class=\"av-row av-meta\">"), mA = /*#__PURE__*/ W("<span class=av-back-to>"), hA = /*#__PURE__*/ W("<span class=ag-mark>"), gA = /*#__PURE__*/ W("<span class=ag-model>"), _A = /*#__PURE__*/ W("<div class=av-menu role=menu data-testid=agent-view-menu><button type=button role=menuitem class=ag-act data-testid=agent-show-call>"), vA = /*#__PURE__*/ W("<div class=\"av-bar av-phone\"data-testid=agent-view-bar><div class=av-row><button type=button class=av-back-ph data-testid=agent-view-back>‹</button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2><button type=button class=av-more data-testid=agent-view-more aria-label=More aria-haspopup=menu>⋯</button></div><div class=\"av-row av-meta\"><span class=av-spacer>"), yA = /*#__PURE__*/ W("<button type=button class=av-latest data-testid=agent-view-latest>↓ Latest"), bA = /*#__PURE__*/ W("<div class=agent-view data-testid=agent-view role=region aria-label=Agent><div class=av-content>"), xA = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), SA = 40, CA = (e) => e === void 0 ? "" : new Date(e).toLocaleTimeString([], {
	hour: "2-digit",
	minute: "2-digit"
});
function wA(e) {
	let t, n, r, [i, a] = C(!0), o = La, s = () => {
		let t = o();
		return t ? e.session.agents.summary(t) : void 0;
	}, c = () => {
		let t = Ia();
		return t.length > 1 ? e.session.agents.summary(t[t.length - 2].agent) : void 0;
	}, l = () => Lh(s()), u = !0, d = 0, f = null, p = () => t.scrollHeight - t.clientHeight - t.scrollTop, m = () => {
		let e = p() <= SA;
		e ? u = !0 : performance.now() < d && (u = !1), a(u || e);
	}, h = () => {
		f = null, t.scrollTop = t.scrollHeight, u = !0, a(!0);
	}, g = () => {
		d = performance.now() + 800, f = null;
	};
	N(() => {
		let e = new ResizeObserver(() => {
			Ra() && (f && performance.now() < f.until ? Math.abs(t.scrollTop - f.top) >= 1 && (t.scrollTop = f.top) : (f = null, u && !Tg() ? t.scrollTop = t.scrollHeight : a(p() <= SA)));
		});
		e.observe(n), P(() => e.disconnect()), P(Ya());
	}), E(M(() => Ia().map((e) => e.agent).join("/"), (e, n) => {
		if (!e) {
			f = null;
			return;
		}
		let i = !!n && n.startsWith(`${e}/`), o = Ia().at(-1).scrollTop;
		u = !i && o === 0 && l().ticking, f = i ? {
			top: o,
			until: performance.now() + 1500
		} : null, queueMicrotask(() => {
			u ? t.scrollTop = t.scrollHeight : t.scrollTop !== o && (t.scrollTop = o), a(u || p() <= SA), n || r?.focus({ preventScroll: !0 });
		});
	}));
	let _ = (e) => {
		b(!1), Ga(e, t.scrollTop);
	}, v = () => {
		b(!1), Ka();
	}, [y, b] = C(!1);
	E(M(La, () => b(!1))), N(() => {
		let e = (e) => {
			if (!Ra() || e.isComposing || hn() || J0() || py() || ao()) return;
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
				case "e": e.repeat || (e.preventDefault(), mn());
			}
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	let x = () => (() => {
		var t = pA(), n = t.firstChild, i = n.firstChild;
		i.firstChild;
		var a = i.nextSibling, o = a.firstChild, u = n.nextSibling;
		i.$$click = v, Y(i, z(V, {
			get when() {
				return c();
			},
			fallback: "Conversation",
			children: (e) => (() => {
				var t = mA();
				return Y(t, () => e().description || e().type), t;
			})()
		}), null);
		var d = r;
		return typeof d == "function" ? J(d, a) : r = a, Y(a, z(V, {
			get when() {
				return s()?.type;
			},
			get children() {
				var e = lA();
				return Y(e, () => s().type), e;
			}
		}), o), Y(o, () => s()?.description ?? ""), Y(u, z(K2, { get st() {
			return l();
		} }), null), Y(u, () => Fh(s()).map((e) => (() => {
			var t = hA();
			return Y(t, e), t;
		})()), null), Y(u, z(V, {
			get when() {
				return s()?.name;
			},
			get children() {
				var e = uA();
				return e.firstChild, Y(e, () => s().name, null), e;
			}
		}), null), Y(u, z(V, {
			get when() {
				return jh(s()?.model);
			},
			children: (e) => (() => {
				var t = gA();
				return Y(t, e), T(() => K(t, "title", s()?.model)), t;
			})()
		}), null), Y(u, z(V, {
			get when() {
				return s()?.startedAt;
			},
			get children() {
				var e = dA();
				return e.firstChild, Y(e, () => CA(s().startedAt), null), e;
			}
		}), null), Y(u, z(V, {
			get when() {
				return s()?.turn !== void 0;
			},
			get children() {
				var e = fA();
				return e.firstChild, Y(e, () => s().turn, null), e;
			}
		}), null), Y(u, z(a2, {
			get session() {
				return e.session;
			},
			get summary() {
				return s();
			},
			place: "view"
		}), null), t;
	})();
	return z(o2.Provider, {
		value: {
			push: _,
			scroller: () => t
		},
		get children() {
			var a = bA(), u = a.firstChild;
			a.addEventListener("scroll", m), a.$$keydown = (e) => {
				/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key) && g();
			}, a.$$pointerdown = (e) => {
				e.target === t && g();
			}, a.$$touchmove = g, a.addEventListener("wheel", (e) => {
				e.stopPropagation(), g();
			});
			var d = t;
			typeof d == "function" ? J(d, a) : t = a, Y(a, z(V, {
				get when() {
					return lr();
				},
				get fallback() {
					return x();
				},
				get children() {
					var t = vA(), n = t.firstChild, i = n.firstChild, a = i.nextSibling, o = a.firstChild, u = a.nextSibling, d = n.nextSibling, f = d.firstChild;
					i.$$click = v;
					var p = r;
					return typeof p == "function" ? J(p, a) : r = a, Y(a, z(V, {
						get when() {
							return s()?.type;
						},
						get children() {
							var e = lA();
							return Y(e, () => s().type), e;
						}
					}), o), Y(o, () => s()?.description ?? ""), u.$$click = () => b(!y()), Y(d, z(K2, { get st() {
						return l();
					} }), f), Y(d, z(V, {
						get when() {
							return jh(s()?.model);
						},
						children: (e) => (() => {
							var t = gA();
							return Y(t, e), T(() => K(t, "title", s()?.model)), t;
						})()
					}), f), Y(d, z(V, {
						get when() {
							return U(() => !!s())() && wf();
						},
						get children() {
							return z(xt, {
								get component() {
									return wf();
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
					}), null), Y(t, z(V, {
						get when() {
							return U(() => !!y())() && s();
						},
						get children() {
							var t = _A(), n = t.firstChild;
							return n.$$click = () => {
								b(!1), Xy(e.session, s().id);
							}, Y(n, () => s().turn === void 0 ? "Show call (not placed yet)" : "Show call"), Y(t, z(V, {
								get when() {
									return Sf();
								},
								get children() {
									return z(xt, {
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
							}), null), T(() => n.disabled = s().turn === void 0), t;
						}
					}), null), T((e) => {
						var t = c() ? `Back to ${c().description || c().type}` : "Back to the conversation", n = y();
						return t !== e.e && K(i, "aria-label", e.e = t), n !== e.t && K(u, "aria-expanded", e.t = n), e;
					}, {
						e: void 0,
						t: void 0
					}), t;
				}
			}), u);
			var f = n;
			return typeof f == "function" ? J(f, u) : n = u, Y(u, z(V, {
				get when() {
					return o();
				},
				keyed: !0,
				children: (t) => z(V, {
					get when() {
						return !s()?.statusOnly;
					},
					get fallback() {
						return xA();
					},
					get children() {
						return z(S2, {
							get session() {
								return e.session;
							},
							agent: t,
							depth: 0
						});
					}
				})
			})), Y(a, z(V, {
				get when() {
					return U(() => !!Ra())() && !i();
				},
				get children() {
					var e = yA();
					return e.$$click = h, e;
				}
			}), null), T((e) => {
				var t = !!Ra(), n = !Ra();
				return t !== e.e && a.classList.toggle("open", e.e = t), n !== e.t && (a.hidden = e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), a;
		}
	});
}
G([
	"click",
	"touchmove",
	"pointerdown",
	"keydown"
]);
// src/web/conversation/App.tsx
var TA = /*#__PURE__*/ W("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function EA(e) {
	let t = or(), n = () => t() === "phone";
	return E(() => {
		Z().classList.toggle("turns-open", an());
	}), E(() => {
		Z().classList.toggle("files-pinned", _n());
	}), E(() => {
		Z().classList.toggle("file-open", !!X()), X() && Ao();
	}), E(() => {
		Z().classList.toggle("agent-open", Ra());
	}), E(() => {
		Z().classList.toggle("agents-open", Qa() && e.session.agents.on());
	}), E(() => j2(e.session.agents.clockOffset())), P(() => Z().classList.remove("turns-open", "files-pinned", "file-open", "agent-open", "agents-open")), P(Ap), hs(e.session, Dt()), N(() => P(n() ? Tw() : G4(e.session))), E(() => {
		n() && X() && (vn(!1), on(!1));
	}), E(() => {
		n() && Qa() && on(!1);
	}), E(() => {
		n() && an() && eo(!1);
	}), E(() => {
		n() && (X() || hi()) && eo(!1);
	}), [
		z(rm, {}),
		z(V, {
			get when() {
				return n();
			},
			get fallback() {
				return z(Zc, { get session() {
					return e.session;
				} });
			},
			get children() {
				return z(Mk, { get session() {
					return e.session;
				} });
			}
		}),
		z(wg, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return U(() => !!n())() && (an() || _n() || Qa() && e.session.agents.on());
			},
			get children() {
				var e = TA();
				return e.$$click = () => {
					on(!1), vn(!1), eo(!1);
				}, e;
			}
		}),
		z(Jg, {}),
		z(TC, { get session() {
			return e.session;
		} }),
		z(_4, { get session() {
			return e.session;
		} }),
		z(kC, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return z(wA, { get session() {
					return e.session;
				} });
			}
		}),
		z(V, {
			get when() {
				return n();
			},
			get fallback() {
				return z(bw, { get session() {
					return e.session;
				} });
			},
			get children() {
				return z(Qw, { get session() {
					return e.session;
				} });
			}
		}),
		z(bg, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return n() || !Xx();
			},
			get children() {
				return [z(F7, { get session() {
					return e.session;
				} }), z(T7, { get session() {
					return e.session;
				} })];
			}
		}),
		z(aC, { get session() {
			return e.session;
		} }),
		z(XT, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return [z(aA, { get session() {
					return e.session;
				} }), z(cA, { get session() {
					return e.session;
				} })];
			}
		}),
		z(nh, {}),
		z(V, {
			get when() {
				return !n();
			},
			get children() {
				return z(bk, { get session() {
					return e.session;
				} });
			}
		}),
		z(V, {
			get when() {
				return !n();
			},
			get children() {
				return z(Sk, { get session() {
					return e.session;
				} });
			}
		}),
		z(V, {
			get when() {
				return !n();
			},
			get children() {
				return z(eE, {});
			}
		})
	];
}
G(["click"]);
// src/web/conversation/data/controls.ts
function DA(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = OA(e), r = OA(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var OA = (e) => e.epoch ?? e.state?.epoch;
function kA(e, t) {
	return e?.available ? DA(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function AA(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}${t.page ? `&page=${t.page}` : ""}`, (e, n, r) => {
			if (!d || !wt.includes(e)) return;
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
				i !== "agent" && i !== "agents" && i !== "nvim" && Number.isFinite(o) && r !== void 0 && r !== "" && (a = o);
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
var jA = { state: "unloaded" }, MA = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function NA(e, t = {}) {
	let n = t.transport ?? jt(e), r = t.maxConcurrent ?? 6, [i, a] = Xt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: [],
		controls: null,
		protocol: null,
		sessionStatus: null
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new Set(), g = !1, _ = [], v, y = !1, b = Hy(n, {
		index: () => i.index,
		visibility: t.visibility
	}), x = /* @__PURE__ */ new Map(), S = [], C = 0, w = () => {
		for (; C < r && S.length;) C++, S.shift()();
	}, T = (e) => {
		let t = i.index?.turns[e - 1];
		return t && t.n === e && t.sealed ? t.rev : void 0;
	}, D = (e, t) => {
		let n = i.index?.turns[e - 1];
		return !!n && n.n === e && (n.attachments ?? 0) !== (t.attachments?.length ?? 0);
	};
	function O(e, t) {
		let r = (x.get(e) ?? 0) + 1;
		x.set(e, r), S.push(async () => {
			try {
				let o = await n.fetch(`t/${e}${t === void 0 ? "" : `?rev=${t}`}`);
				if (!o.ok) throw Error(`turn ${e}: ${o.status}`);
				let s = await o.json();
				if (y || x.get(e) !== r) return;
				let c = i.turns[e];
				if (c?.state === "data" && c.rev > s.rev) {
					D(e, c.turn) && M(e);
					return;
				}
				a("turns", e, {
					state: "data",
					rev: s.rev,
					turn: s,
					stale: !1
				});
			} catch {
				setTimeout(() => {
					y || x.get(e) !== r || (i.turns[e]?.state === "data" ? k(e, !1) : a("turns", e, jA));
				}, 2e3);
			} finally {
				C--, w();
			}
		}), w();
	}
	let k = (e, t) => a("turns", e, rn((e) => {
		e.state === "data" && (e.stale = t);
	}));
	function j(e) {
		a("turns", e, {
			state: "loading",
			rev: T(e) ?? 0
		}), O(e, T(e));
	}
	function M(e) {
		let t = i.turns[e];
		t && t.state !== "unloaded" && (t.state === "data" && k(e, !0), O(e, T(e)));
	}
	let N = (e) => {
		e.ops && a("prompt", {
			reachable: Object.values(e.ops).some(Boolean),
			ops: e.ops
		});
		for (let t of c) t(e);
	}, P = (e) => {
		f.has(e.id) || e.state === "closed" || i.asks.findIndex((t) => t.id === e.id) < 0 && a("asks", i.asks.length, e);
	}, F = (e) => {
		let t = !f.has(e.id);
		if (f.add(e.id), t) for (let t of l) t(e);
		a("asks", i.asks.filter((t) => t.id !== e.id));
	}, I = (e) => {
		if (a("queued", en(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, ee = (e) => {
		let t = DA(i.controls, e);
		t !== i.controls && a("controls", en(t));
	}, te = (e) => {
		a("sessionStatus", en(e));
	}, ne = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, status: s, ...c } = e;
		if (s && te(s), e.protocol && a("protocol", { ...e.protocol }), o && ee(o), r && a("queued", en(r, { key: "id" })), n) for (let e of n) P(e);
		t && a("prompt", t);
		let l = i.index?.turns.length;
		A(() => {
			a("index", en(c, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = c.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (x.set(t, (x.get(t) ?? 0) + 1), a("turns", t, jA)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed || r.state === "data" && D(t, r.turn)) && M(t);
			}
		});
		let u = c.turns.at(-1);
		if (u && !u.sealed && (i.turns[u.n]?.state ?? "unloaded") === "unloaded" && j(u.n), l !== void 0 && c.turns.length > l) for (let e of _) e({
			n: c.turns.length,
			live: !1,
			added: c.turns.length - l
		});
	}, re = ({ n: e }) => {
		M(e);
		for (let t of _) t({
			n: e,
			live: !1,
			added: 0
		});
	}, L = (e) => {
		let t = i.turns[e.n], n = MA(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - MA(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? M(e.n) : A(() => {
				a("turns", e.n, rn((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && O(e.n, void 0);
		for (let t of _) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, ie;
	async function ae(e = 0) {
		if (!y) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (y || (ne(r), y)) return;
			v = AA(n, {
				since: r.seq,
				page: t.page,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => {
					e === "live" && i.status !== "live" && (b.onReconnect(), g && h.forEach((e) => e()), g = !0), a("status", e);
				},
				handlers: {
					index: ne,
					turn: re,
					live: L,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: N,
					prompt: (e) => a("prompt", e),
					ask: P,
					"ask-done": F,
					queue: I,
					controls: ee,
					worktree: () => p.forEach((e) => e()),
					nvim: (e) => m.forEach((t) => t(e)),
					status: te,
					agents: b.applyAgents,
					agent: b.applyAgent
				}
			});
		} catch (t) {
			if (y) return;
			a("status", t.message === "missing" ? "missing" : "offline"), ie = setTimeout(() => void ae(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return ae(), {
		id: e,
		state: i,
		ensureLoaded(e) {
			(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && j(e);
		},
		useTurn(e) {
			let t = typeof e == "function" ? e : () => e;
			return E(() => {
				let e = t();
				(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && j(e);
			}), () => i.turns[t()] ?? jA;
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
		onActivity: (e) => void _.push(e),
		page: t.page,
		onNvim(e) {
			return m.add(e), () => void m.delete(e);
		},
		onReconnect(e) {
			return h.add(e), () => void h.delete(e);
		},
		applyControlsState(e) {
			let t = kA(i.controls, e);
			t && t !== i.controls && a("controls", en(t));
		},
		agents: b,
		close() {
			y = !0, b.close(), clearTimeout(ie), v?.close();
		}
	};
}
function PA(e, t) {
	return x((n) => {
		let r = NA(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function FA(e) {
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
function IA(e) {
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
				let c = new TextDecoder(), l = FA((e, t, r) => {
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
var LA = /*#__PURE__*/ W("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), RA = St.major, zA;
function BA() {
	return LA();
}
var VA = (e) => !e || e.major === RA;
function HA(e) {
	let [t, n] = C("pending");
	E(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (VA(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: RA
		});
	});
	let r = e.options.on ?? {};
	return E(M([wn, En], ([e, t]) => r.turn?.(e, t))), E(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: AT(e)
		}));
		r.ask?.(t);
	}), E(M(() => D0() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), E(M(() => e.session.state.status, (e) => r.status?.(e))), z(Be, { get children() {
		return [z(H, {
			get when() {
				return t() === "update";
			},
			get children() {
				return z(BA, {});
			}
		}), z(H, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return z(Et, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return z(ur, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return z(EA, { get session() {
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
function UA(e, t) {
	if (zA) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Hn(!0), Un(e), Rr(e), Kn(), ir(t.actions ?? []), Zr(), t.theme ? ni(t.theme) : Wr();
	let r = PA(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Ze(() => z(HA, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, zA = void 0, i(), r.close(), ql(), Ql(), Jn(void 0), q0(), Py(), Kn(), ir([]);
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
	return zA = o, Object.assign(o, {
		unmount: o,
		openAsk: yv
	});
}
export { wt as SSE_NAMES, RA as SUPPORTED_PROTOCOL_MAJOR, IA as fetchEvents, UA as mountConversation };
