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
	minor: 5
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
	"agents"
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
}, [bn, xn] = C(!1), [Sn, Cn] = C(!0), [wn, Tn] = C(0), [En, Dn] = C(0), [On, kn] = C(0), [X, An] = C(null), [jn, Mn] = C(!1), [Nn, Pn] = C(void 0);
function Fn(e) {
	return Pn(() => e), () => {
		Nn() === e && Pn(void 0);
	};
}
var [In, Ln] = C(!1), Rn, zn = (e) => {
	Rn = e;
}, Bn = () => {
	In() && Rn?.();
}, Vn = { backAt: -1e9 }, Hn, Z = () => Hn ?? document.body, Un = !1, Wn = () => Un, Gn = (e) => {
	Un = e;
}, Kn = (e) => {
	Hn = e;
}, qn = [], Jn = (e) => {
	qn.push(e);
};
function Yn() {
	A(() => {
		for (let e of qn) e();
		on(!1), cn(!1), gn(!1), vn(!1), xn(!1), Cn(!0), Tn(0), Dn(0), kn(0), An(null), Mn(!1), Ln(!1), un(en({}));
	});
}
// src/web/conversation/nav.ts
var Xn, Zn = (e) => {
	Xn = e;
};
function Qn(e, t) {
	Xn && Xn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, Xn.count())), t);
}
var $n = (e) => Xn?.scrollToEnd(e);
function er(e) {
	e ? $n() : Xn ? Xn.stopFollow() : Cn(!1);
}
var tr = () => er(!Sn()), nr = () => Xn?.userScroll(), rr = () => Xn?.count() ?? 0, [ir, ar] = C([]), or = re(() => "desktop"), sr = () => L(or), [cr, lr] = C("desktop"), ur = () => cr() === "phone";
function dr(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return E(() => {
		let e = t();
		lr(e), Z().classList.toggle("layout-phone", e === "phone");
	}), P(() => {
		lr("desktop"), Z().classList.remove("layout-phone");
	}), z(or.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [fr, pr] = C(!1), mr, hr = () => {
	clearTimeout(mr), pr(!0);
}, gr = () => {
	clearTimeout(mr), mr = setTimeout(() => pr(!1), 250);
}, _r = () => _n() || !ur() && fr(), [vr, yr] = C(!1), [br, xr] = C("s");
function Sr(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function Cr(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var wr = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function Tr(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function Er(e) {
	if (Wn()) {
		Bn(), An(e);
		return;
	}
	let t = In();
	Bn(), X() === null && !t ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href), An(e);
}
function Dr() {
	X() !== null && (!Wn() && history.state?.mdpFile ? history.back() : (Vn.backAt = performance.now(), An(null)));
}
function Or() {
	if (Wn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (Vn.backAt = performance.now()), An(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var kr = 200, Ar = 4, jr = /* @__PURE__ */ new Map(), Mr = /* @__PURE__ */ new Map(), Nr = [], Pr = 0;
function Fr() {
	for (; Pr < Ar && Nr.length;) Pr++, Nr.shift()();
}
function Ir(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = jr.get(i);
	if (a) return Promise.resolve(a);
	let o = Mr.get(i);
	return o || (o = new Promise((t, a) => {
		Nr.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				jr.set(i, e), jr.size > kr && jr.delete(jr.keys().next().value), t(e);
			}, a).finally(() => {
				Pr--, Mr.delete(i), Fr();
			});
		}), Fr();
	}), Mr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var Lr = {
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
}, Rr = document.documentElement, zr = (e) => {
	Rr = e ?? document.documentElement;
}, [Br, Vr] = C(Rr.dataset.theme || "dark"), Hr = "cp-theme:default";
function Ur() {
	let e = getComputedStyle(Rr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function Wr(e) {
	Rr.dataset.theme = e, Vr(e);
}
function Gr() {
	let e = Ur();
	Hr = `cp-theme:${e.name}`;
	let t = Lr.get(Hr);
	Wr(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function Kr() {
	let e = Br() === "dark" ? "light" : "dark";
	Lr.set(Hr, e), Wr(e);
}
var qr = [
	50,
	70,
	95
], [Jr, Yr] = C(70);
function Xr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	Rr.style.setProperty("--w", String(t / 100)), Yr(t), Lr.set("cp-width", String(t));
}
var Zr = () => Xr(qr.find((e) => e > Jr()) ?? qr[0]), Qr = () => Xr(Number(Lr.get("cp-width")) || 70), [$r, ei] = C(Lr.get("cp-header") === "pinned");
function ti() {
	let e = !$r();
	Lr.set("cp-header", e ? "pinned" : "collapsed"), ei(e);
}
var ni = Lr, ri = (e) => Wr(e), [ii, ai] = C(Lr.get("cp-diff-view") === "split" ? "split" : "unified");
function oi(e) {
	Lr.set("cp-diff-view", e), ai(e);
}
var si = () => oi(ii() === "split" ? "unified" : "split"), ci = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, li = (e) => Math.round(e / 60) * 60;
function ui(e, t, n = di()) {
	let r = `mdp:h:${e}`, i = li(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return ci.base + n * ci.promptLine + e.items * ci.perItem + e.counts.code * ci.perCode + e.counts.diagrams * ci.perDiagram;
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
			let t = li(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function di() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
// src/web/conversation/review/state.ts
var fi = (e) => e === "s" || e === "g:head" || e === "g:branch" || /^t:\d+$/.test(e), pi = (e) => e.startsWith("a:") ? e.slice(2) : null, mi = (e) => e.startsWith("t:") ? Number(e.slice(2)) : null, hi = (e) => e === "g:head" ? "head" : e === "g:branch" ? "branch" : null, [gi, _i] = C(null), vi = "g:head", yi = null, bi = (e) => !!e.protocol && e.protocol.major === St.major && e.protocol.minor >= 3;
function xi(e = {}) {
	let t = {
		scope: e.scope ?? vi,
		...e.path ? { path: e.path } : {},
		...e.call ? { call: e.call } : {},
		...e.fromFile && e.path ? { fromFile: !0 } : {},
		...e.agent && (e.scope ?? vi).startsWith("t:") ? { agent: e.agent } : {}
	};
	vi = t.scope;
	let n = gi();
	if (!n) {
		let e = document.activeElement;
		yi = e instanceof HTMLElement && e !== document.body ? e : null;
	}
	if (ko(), !Wn()) {
		let e = { mdpReview: t };
		n || X() !== null || In() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		Bn(), X() !== null && An(null), _i(t);
	});
}
function Si(e) {
	if (!gi()) return xi(e);
	vi = e.scope, Wn() || history.replaceState({ mdpReview: e }, "", location.href), _i(e);
}
function Ci() {
	gi() && (!Wn() && history.state?.mdpReview ? history.back() : Ti());
}
function wi(e) {
	gi() && (Wn() || history.replaceState({ mdpFile: e }, "", location.href), yi = null, A(() => {
		_i(null), An(e);
	}));
}
function Ti() {
	_i(null);
	let e = yi;
	yi = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
function Ei() {
	if (Wn()) return () => {};
	let e = () => {
		let e = history.state?.mdpReview;
		e && fi(e.scope) ? (vi = e.scope, _i(e)) : gi() && Ti();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Di, Oi] = Xt({}), [ki, Ai] = Xt({}), ji = /* @__PURE__ */ new Map(), Mi = /* @__PURE__ */ new Map(), [Ni, Pi] = C(!0), [Fi, Ii] = C(!0), Li = (e, t) => `${e}|${t}`, Ri = (e) => Di[e] ?? {};
function zi(e, t) {
	Di[e] ? Oi(e, t) : Oi(e, { ...t });
}
var Bi = (e) => {
	let t = ji.get(e);
	return t || (t = { scroll: 0 }, ji.set(e, t)), t;
}, Vi = (e, t) => !!t && ki[e] === t, Hi = (e) => ki[e];
function Ui(e, t) {
	Ai(e, t ?? void 0);
}
var Wi = (e) => Mi.get(e), Gi = (e, t) => {
	Mi.set(e, t), Mi.size > 400 && Mi.delete(Mi.keys().next().value);
};
function Ki() {
	_i(null), yi = null, vi = "g:head", Oi(en({})), Ai(en({})), ji.clear(), Mi.clear(), Pi(!0), Ii(!0);
}
Jn(Ki);
var qi = 44, Ji = (e, t, n) => Math.min(n, Math.max(t, e));
function Yi(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = ui(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		Sn() && Cn(!1);
	}, C = () => {
		A(() => {
			Cn(!0), kn(0);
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
		u.set(e.n, e.height()), e.mount(), fe.observe(e.el);
	}
	function E(e, t) {
		fe.unobserve(e.el), o.set(e.entry(), t), u.set(e.n, t), e.unmount(t);
	}
	let D = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && t.isIntersecting && !e.mounted() && T(e);
		}
	}, { rootMargin: "200% 0px" }), O = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && !t.isIntersecting && e.mounted() && E(e, t.boundingClientRect.height);
		}
	}, { rootMargin: "400% 0px" }), k = /* @__PURE__ */ new Set(), j = 0, M = () => {
		let e = j || +!!s.size;
		e !== wn() && N(e);
	}, N = (e) => {
		Tn(e), Ae();
	}, P, F;
	function I() {
		P?.disconnect(), F?.disconnect();
		let e = (e) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - e))}px 0px` });
		P = new IntersectionObserver((e) => {
			for (let t of e) l.get(t.target)?.el.classList.toggle("stuck", t.isIntersecting);
		}, e(a + -1)), F = new IntersectionObserver((e) => {
			let t = !1;
			for (let n of e) {
				let e = l.get(n.target);
				if (e) {
					if (n.isIntersecting) k.has(e.n) || (k.add(e.n), t = !0, e.n > j && (j = e.n));
					else if (k.delete(e.n) && (t = !0, e.n === j)) {
						j = 0;
						for (let e of k) e > j && (j = e);
					}
				}
			}
			t && M();
		}, e(a + qi));
		for (let e of s.values()) P.observe(e.sentinel), F.observe(e.sentinel);
	}
	let ee, te = () => {
		clearTimeout(ee), ee = setTimeout(I, 150);
	};
	window.addEventListener("resize", te), I();
	let ne = document.createElement("div");
	ne.className = "end-sentinel", ne.setAttribute("aria-hidden", "true");
	let re = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && ne.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !Sn() && C();
	}), L = null, ie = null;
	function ae() {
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
		t ??= n, se && (t = se.el);
		let r = window.scrollY;
		L = t ? {
			el: t,
			top: t.getBoundingClientRect().top,
			y: r
		} : null;
		let i = t?.closest("section.turn");
		ie = i ? {
			el: i,
			top: i.getBoundingClientRect().top,
			y: r
		} : null;
	}
	function oe() {
		let e = L?.el.isConnected ? L : ie;
		if (!e) return;
		let t = e.el.getBoundingClientRect().top - (e.top - (window.scrollY - e.y));
		Math.abs(t) < .5 || (x(!1), window.scrollBy({
			top: t,
			behavior: "auto"
		}), f = window.scrollY);
	}
	let se = null, ce, le = [], ue = !1, de = () => {
		ue || (ue = !0, requestAnimationFrame(() => {
			ue = !1, Sn() || ae();
		}));
	}, fe = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		Sn() || oe(), t && g && De(g.n, g.align, !1), Sn() || ae();
		for (let e of le) e();
	}), R = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < me - .5 && (he = b()), me = r, Sn() && w();
	}), pe = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, I());
	}), me = n().scrollHeight, he = -1e9, ge = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		de();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && Sn() && !ye && b() >= _e && (r < me - .5 || b() - he < 500 || i);
		if (me = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), se = null, t < 0) {
				if (a) return;
				if (Sn() && b() < ve && b() >= _e) {
					w();
					return;
				}
				S(), m = !1;
			} else !Sn() && (ye || b() < _e) && (m = !0, h && C());
		}
	}, _e = 0, ve = 0, ye = !1, be = () => {
		p = 0, _e = b() + 800;
	}, xe = be, Se = (e) => {
		X() || In() || (be(), se = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
	}, Ce = (e) => {
		if (X() || In() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (be(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (S(), m = !1, g = null));
	};
	window.addEventListener("wheel", Se, { passive: !0 }), window.addEventListener("keydown", Ce, { passive: !0 }), window.addEventListener("touchmove", xe, { passive: !0 });
	let we = (e) => {
		e.target === t && (be(), ye = !0);
	}, Te = () => {
		ye = !1;
	};
	window.addEventListener("pointerdown", we, { passive: !0 }), window.addEventListener("pointerup", Te, { passive: !0 }), window.addEventListener("pointercancel", Te, { passive: !0 });
	let Ee = () => {
		p = Math.min(p, b() + 60);
	};
	window.addEventListener("scroll", ge, { passive: !0 }), window.addEventListener("scrollend", Ee, { passive: !0 });
	function De(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(ae)), de();
	}
	function Oe(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(ce), se = s.get(e) ?? null, ce = setTimeout(() => {
			se = null;
		}, 2e3), De(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !Sn() && ne.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let ke = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), Dn(s.size), D.observe(e.el), O.observe(e.el), P.observe(e.sentinel), F.observe(e.sentinel), wn() || M(), () => {
				if (D.unobserve(e.el), O.unobserve(e.el), P.unobserve(e.sentinel), F.unobserve(e.sentinel), fe.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), k.delete(e.n) && e.n === j) {
					j = 0;
					for (let e of k) e > j && (j = e);
				}
				Dn(s.size), M();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(ne), re.observe(ne), R.observe(e));
			let t = i();
			t && pe.observe(t);
			let n = Wn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? Oe(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, Ae();
			}));
		},
		scrollToTurn: (e, t = {}) => Oe(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, _e = 0, ve = b() + 600, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: Ae,
		count: () => s.size,
		userScroll: be,
		stopFollow() {
			S(), m = !1, g = null, _e = 0;
		},
		onLayout: (e) => void le.push(e),
		started: () => y,
		mountedTurns: () => [...s.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			d = !0;
			for (let e of [
				D,
				O,
				P,
				F,
				re,
				fe,
				R,
				pe
			]) e.disconnect();
			window.removeEventListener("scroll", ge), window.removeEventListener("scrollend", Ee), window.removeEventListener("wheel", Se), window.removeEventListener("keydown", Ce), window.removeEventListener("touchmove", xe), window.removeEventListener("pointerdown", we), window.removeEventListener("pointerup", Te), window.removeEventListener("pointercancel", Te), window.removeEventListener("hashchange", je), window.removeEventListener("resize", te), Zn(void 0);
		}
	}, z;
	function Ae() {
		Wn() || !v || z || (z = setTimeout(() => {
			if (z = void 0, d || X() || In() || gi()) return;
			let e = Sn() || !wn() ? "" : `#turn-${wn()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let je = () => {
		if (performance.now() - Vn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== wn() && Oe(Ji(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return Wn() || window.addEventListener("hashchange", je), Zn(ke), ke;
}
// src/web/conversation/viewport.ts
var Xi = 8, Zi = () => document.querySelector("header")?.getBoundingClientRect().height || 49, Qi = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), $i = () => Zi() + Xi + Qi(), ea = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function ta(e, t = 5e3, n = () => !1) {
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
var na = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function ra(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return ta(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var ia = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", aa = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel, .ag-runs, .ag-stop-wrap";
function oa(e) {
	return e.closest("details.tool-group, .ag-raw") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var sa = 10;
async function ca(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(aa) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > sa) {
			if (await na(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && oa(e.parentElement);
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
		i.sort((e, t) => ua(e).compareBoundaryPoints(Range.START_TO_START, ua(t)));
	}
	return i;
}
var la = /* @__PURE__ */ new WeakMap();
function ua(e) {
	if (e.range) return e.range;
	let t = la.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), la.set(e, t)), t;
}
var da = (e) => (e.block ?? e.range).getBoundingClientRect(), fa = [];
function pa() {
	for (let e of fa) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	fa.length = 0;
}
function ma() {
	ia() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), pa();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function ha(e, t) {
	ia() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), ia()) {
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
		fa.push(i);
	}
}
var [ga, _a] = Xt({}), va = (e) => ga[`a:${e}`] ?? !1, ya = (e, t) => {
	_a(`a:${e}`, t);
}, [ba, xa] = Xt({}), Sa = (e) => ba[e] ?? !1, Ca = (e, t) => {
	xa(e, t);
}, [wa, Ta] = Xt({}), Ea = (e, t, n) => wa[`${e}/${t}`] ?? n, Da = (e, t, n) => {
	Ta(`${e}/${t}`, n);
}, [Oa, ka] = Xt({}), Aa = (e, t, n) => Oa[`${e}/${t}`] ?? Math.max(0, n - 40), ja = (e, t, n) => {
	Oa[`${e}/${t}`] === void 0 && ka(`${e}/${t}`, Math.max(0, n - 40));
}, Ma = (e, t, n) => {
	ka(`${e}/${t}`, Math.max(0, Aa(e, t, n) - 40));
}, [Na, Pa] = C([]), Fa = Na, Ia = () => Na().at(-1)?.agent ?? null, La = () => Na().length > 0, Ra = null, za = (e) => {
	if (typeof document > "u") return null;
	let t = e ?? document.activeElement;
	return t instanceof HTMLElement && t !== document.body ? t : null;
}, Ba = () => !Wn() && typeof history < "u", Va = () => Ba() && Array.isArray(history.state?.mdpAgent);
function Ha(e) {
	A(() => {
		Pa(e), Ln(e.length > 0);
	});
}
function Ua(e, t) {
	let n = La();
	n || (Ra = za(t)), ko();
	let r = [{
		agent: e,
		scrollTop: 0
	}];
	if (Ba()) {
		let e = { mdpAgent: r.map((e) => e.agent) };
		n || X() !== null || gi() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		X() !== null && An(null), gi() && _i(null), Ha(r);
	});
}
function Wa(e, t) {
	let n = Na();
	if (!n.length) return Ua(e);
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
	Va() && history.replaceState({ mdpAgent: r.map((e) => e.agent) }, "", location.href), Ha(r);
}
function Ga() {
	let e = Na();
	if (e.length <= 1) return Ka(), null;
	let t = e.slice(0, -1);
	return Va() && history.replaceState({ mdpAgent: t.map((e) => e.agent) }, "", location.href), Ha(t), t.at(-1).scrollTop;
}
function Ka() {
	La() && (Va() ? history.back() : qa());
}
function qa() {
	Vn.backAt = performance.now(), Ha([]);
	let e = Ra;
	Ra = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
zn(() => {
	Ra = null, Ha([]);
});
function Ja() {
	if (!Ba()) return () => {};
	let e = () => {
		let e = history.state?.mdpAgent;
		if (Array.isArray(e) && e.length) {
			let t = Na();
			Ha(e.map((e, n) => ({
				agent: e,
				scrollTop: t[n]?.agent === e ? t[n].scrollTop : 0
			})));
		} else La() && qa();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Ya, Xa] = C(!1), Za = Ya, Qa = null;
function $a(e, t) {
	e !== Ya() && (e && (Qa = za(t)), A(() => {
		Xa(e), e && _n() && vn(!1);
	}));
}
var eo = () => $a(!Ya());
function to() {
	let e = Qa;
	Qa = null, $a(!1), e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
x(() => E(M(_n, (e) => {
	e && Ya() && Xa(!1);
}, { defer: !0 })));
var [no, ro] = C(null), io = () => no() !== null, [ao, oo] = Xt({}), so = (e) => ao[e], co = (e, t) => {
	oo(e, t);
}, [lo, uo] = C(null);
function fo() {
	A(() => {
		_a(en({})), xa(en({})), Ta(en({})), ka(en({})), Ha([]), Xa(!1), ro(null), oo(en({})), uo(null);
	}), Ra = null, Qa = null;
}
Jn(fo);
// src/web/conversation/search/state.ts
var po = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function mo() {
	let e = Object.fromEntries(po.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(ni.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [ho, go] = C(""), [_o, vo] = C(ni.get("cp-search-all") === "1" ? "all" : "turn"), [yo, bo] = C(mo()), [xo, So] = C({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [Co, wo] = C(0);
function To(e) {
	ni.set("cp-search-all", e === "all" ? "1" : "0"), vo(e);
}
function Eo(e) {
	let t = {
		...yo(),
		[e]: !yo()[e]
	};
	ni.set("cp-search-in", JSON.stringify(t)), bo(t);
}
var Do = () => (jo?.state.index?.agents?.total ?? 0) > 0;
function Oo() {
	X() || (xn(!0), wo((e) => e + 1));
}
function ko() {
	xn(!1);
}
var Ao = () => bn() ? ko() : Oo(), jo, Mo, No = 0, Po = 0, Fo = 0, Io = [], Lo = 0, Ro = null, zo = /* @__PURE__ */ new Map(), Bo = Promise.resolve(), Vo, Ho, Uo = () => ho().toLowerCase(), Wo = () => new Set(po.filter((e) => yo()[e])), Go = () => bn() && !!ho().trim() && Wo().size > 0, Ko = () => Io.map((e) => e.turn);
function qo(e = !1, t = !1) {
	if (!Go()) {
		So({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => _o() === "turn" ? zo.get(e.turn)?.length ?? 0 : Ro?.turn === e.turn && zo.has(e.turn) ? zo.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of Io) Ro && e.turn < Ro.turn && (i += n(e)), r += n(e);
	So({
		cur: Ro ? i + Ro.i + 1 : 0,
		total: r,
		turns: Io.length,
		busy: e,
		error: t
	});
}
var Jo = () => Ro ? zo.get(Ro.turn)?.[Ro.i] : void 0, Yo = Promise.resolve();
function Xo() {
	let e = ++Fo;
	return Yo = Zo(e), Yo.then(() => e === Fo ? void 0 : Yo);
}
async function Zo(e) {
	if (!Go()) return;
	let t = Uo(), n = Wo();
	ia() || pa();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => _o() === "all" || Number(e.dataset.n) === Lo);
	for (let a of i) {
		let i = await ca(a, t, n, () => e !== Fo);
		if (e !== Fo) return;
		r.set(Number(a.dataset.n), i);
	}
	zo = r;
	let a = Ro ? zo.get(Ro.turn)?.length : void 0;
	Ro && a !== void 0 && Ro.i >= a && (Ro.i = Math.max(0, a - 1)), ha([...zo.values()].flat(), Jo()), Ho?.takeRecords(), qo();
}
var Qo, $o = () => {
	clearTimeout(Qo), Qo = setTimeout(() => void Xo(), 150);
};
async function es(e, t, n) {
	if (!yo().tools || !jo) return;
	jo.ensureLoaded(e);
	let r = await ta(() => {
		let t = jo.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== Po);
	if (!r || n !== Po) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await Ir(Mo, jo.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1, o = !!jo.state.index?.agents;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== Po) return;
		let s = e.calls.filter((e, t) => r[t]);
		if (s.length) {
			for (let t of s) o && t.agent ? (ya(t.id, !0), Ca(t.id, !0)) : (fn(`g:${e.calls[0].id}`, !0), fn(`c:${t.id}`, !0));
			a = !0;
		}
	}
	a && await ta(() => {
		let t = ea(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part, .ag-raw[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== Po);
}
async function ts(e, t) {
	let n = ea(e);
	return n && n.dataset.mounted === "true" || Qn(e, { align: "start" }), n = await ta(() => {
		let t = ea(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== Po), !n || t !== Po || (await es(e, Uo(), t), t !== Po) || (await ra(n, () => t !== Po), t !== Po) ? [] : (await Xo(), zo.get(e) ?? []);
}
function ns(e, t) {
	let n = (e) => {
		let t = Jo();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = da(t), a = $i(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - Zi() - 6)), Math.abs(s) < 2 ? !1 : (nr(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === Po && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function rs(e, t = !1) {
	ia() ? ha([...zo.values()].flat(), Jo()) : await Xo(), e === Po && (qo(), ns(e, t));
}
async function is(e, t, n, r = Ko().length) {
	let i = await ts(e, n);
	if (n === Po) {
		if (i.length) Ro = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await rs(n, !0);
		else {
			let i = Ko(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return is(a, t, n, r - 1);
			Ro = null, qo();
		}
	}
}
function as() {
	let e = Ko();
	return e.find((e) => e >= wn()) ?? e[0];
}
async function os(e) {
	if (!Go()) return;
	if (ls) {
		clearTimeout(cs), ls = !1, Bo = ss(!0), await Bo;
		return;
	}
	if (await Bo, ls) return;
	let t = ++Po, n = Ko();
	if (!n.length) return;
	if (!Ro) {
		let n = as();
		n !== void 0 && await is(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = zo.get(Ro.turn) ?? [], i = Ro.i + e;
	if (i >= 0 && i < r.length) {
		Ro = {
			turn: Ro.turn,
			i
		}, await rs(t);
		return;
	}
	let a = n.indexOf(Ro.turn);
	await is(a < 0 ? as() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function ss(e) {
	let t = ++No;
	if (++Po, ++Fo, Vo?.abort(), Ro = null, zo = /* @__PURE__ */ new Map(), Io = [], !Go()) ma(), qo();
	else {
		if (Lo = wn(), qo(!0), _o() === "turn") Io = [{
			turn: Lo,
			count: 0,
			kinds: {}
		}];
		else {
			Vo = new AbortController();
			let e = po.filter((e) => yo()[e]).join(",");
			try {
				let n = await Mo.fetch(`search?q=${encodeURIComponent(ho().slice(0, 200))}&in=${e}`, { signal: Vo.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== No) return;
				Io = r.hits;
			} catch (e) {
				t === No && e.name !== "AbortError" && (ma(), qo(!1, !0));
				return;
			}
		}
		if (t === No) {
			if (await Xo(), e) {
				let e = _o() === "turn" ? Lo : as(), t = ++Po;
				e !== void 0 && Io.length ? await is(e, "first", t) : qo();
			}
			qo();
		}
	}
}
var cs, ls = !1;
function us(e, t = 180) {
	clearTimeout(cs), ls = e, cs = setTimeout(() => {
		ls = !1, Bo = ss(e);
	}, t);
}
function ds() {
	clearTimeout(cs), No++, Po++, Fo++, Vo?.abort(), Ro = null, zo = /* @__PURE__ */ new Map(), Io = [], ma(), go(""), qo();
}
function fs(e, t) {
	jo = e, Mo = t, E(M([
		ho,
		_o,
		yo
	], () => {
		bn() && us(!0);
	}, { defer: !0 })), E(M(wn, () => {
		bn() && _o() === "turn" && ho().trim() && us(!1, 250);
	}, { defer: !0 })), E(M(bn, (e) => {
		if (!e) {
			Ho?.disconnect(), Ho = void 0, ds();
			return;
		}
		let t = document.getElementById("content");
		t && !Ho && (Ho = new MutationObserver(() => {
			Go() && $o();
		}), Ho.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), P(() => {
		Ho?.disconnect(), clearTimeout(cs), clearTimeout(Qo);
	});
}
// src/web/conversation/icons.tsx
var ps = /*#__PURE__*/ W("<svg viewBox=\"0 0 24 24\"fill=none>"), ms = /*#__PURE__*/ W("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), hs = /*#__PURE__*/ W("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), gs = /*#__PURE__*/ W("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), _s = /*#__PURE__*/ W("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), vs = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ys = /*#__PURE__*/ W("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), bs = /*#__PURE__*/ W("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), xs = /*#__PURE__*/ W("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), Ss = /*#__PURE__*/ W("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), Cs = /*#__PURE__*/ W("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), ws = /*#__PURE__*/ W("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Ts = /*#__PURE__*/ W("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), Es = /*#__PURE__*/ W("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), Ds = /*#__PURE__*/ W("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), Os = /*#__PURE__*/ W("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), ks = /*#__PURE__*/ W("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), As = /*#__PURE__*/ W("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), js = /*#__PURE__*/ W("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), Ms = /*#__PURE__*/ W("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), Ns = /*#__PURE__*/ W("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), Ps = /*#__PURE__*/ W("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), Fs = /*#__PURE__*/ W("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Is = /*#__PURE__*/ W("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Ls = /*#__PURE__*/ W("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Rs = /*#__PURE__*/ W("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), zs = /*#__PURE__*/ W("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), Bs = /*#__PURE__*/ W("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), Vs = /*#__PURE__*/ W("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), Hs = /*#__PURE__*/ W("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), Us = /*#__PURE__*/ W("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Ws = /*#__PURE__*/ W("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Gs = /*#__PURE__*/ W("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), Ks = /*#__PURE__*/ W("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), qs = /*#__PURE__*/ W("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), Js = /*#__PURE__*/ W("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), Ys = /*#__PURE__*/ W("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Xs = /*#__PURE__*/ W("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), Zs = /*#__PURE__*/ W("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), Qs = /*#__PURE__*/ W("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), $s = /*#__PURE__*/ W("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), ec = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), tc = /*#__PURE__*/ W("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), nc = /*#__PURE__*/ W("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), rc = /*#__PURE__*/ W("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), ic = /*#__PURE__*/ W("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), ac = (e, t, n = {}) => (() => {
	var r = ps();
	return K(r, "width", e), K(r, "height", e), it(r, n, !0, !0), Y(r, t), r;
})(), oc = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, sc = (e) => ac(e.size ?? 16, ms()), cc = (e) => ac(e.size ?? 14, (() => {
	var e = hs();
	return it(e, oc, !0, !1), e;
})()), lc = (e) => ac(e.size ?? 15, (() => {
	var e = gs();
	return it(e, oc, !0, !1), e;
})()), uc = (e) => ac(e.size ?? 14, [_s(), (() => {
	var e = vs();
	return it(e, oc, !0, !1), e;
})()]), dc = (e) => ac(e.size ?? 15, [ys(), bs()]), fc = (e) => ac(e.size ?? 16, xs()), pc = (e) => ac(e.size ?? 16, [Ss(), Cs()]), mc = (e) => (() => {
	var t = ws();
	return Y(t, e), t;
})(), hc = () => mc(Ts()), gc = () => mc([
	Es(),
	Ds(),
	Os(),
	ks()
]), _c = () => mc([
	Es(),
	Ds(),
	As(),
	js()
]), vc = () => mc(Ms()), yc = (e) => ac(e.size ?? 15, [Ns(), Ps()]), bc = (e, t, n = !1) => (() => {
	var r = Fs();
	return K(r, "width", e), K(r, "height", e), K(r, "fill", n ? "currentColor" : "none"), K(r, "stroke", n ? "none" : "currentColor"), Y(r, t), r;
})(), xc = (e) => bc(e.size ?? 12, Is(), !0), Sc = (e) => bc(e.size ?? 12, Ls()), Cc = (e) => bc(e.size ?? 12, Rs()), wc = (e) => bc(e.size ?? 12, zs()), Tc = (e) => bc(e.size ?? 12, [Bs(), Vs()]), Ec = (e) => bc(e.size ?? 12, [Hs(), Us()]), Dc = (e) => bc(e.size ?? 10, Ws()), Oc = (e) => bc(e.size ?? 11, [Gs(), Ks()]), kc = (e) => bc(e.size ?? 12, qs()), Ac = (e) => bc(e.size ?? 11, Js()), jc = (e) => bc(e.size ?? 16, Ys()), Mc = (e) => bc(e.size ?? 16, [Xs(), Zs()]), Nc = (e) => bc(e.size ?? 10, Qs()), Pc = (e) => bc(e.size ?? 18, e.kind === "pdf" ? [
	$s(),
	ec(),
	tc()
] : e.kind === "image" ? [
	nc(),
	rc(),
	ic()
] : [$s(), vs()]), Fc = /*#__PURE__*/ W("<span>"), Ic = /*#__PURE__*/ W("<a target=_blank rel=\"noopener noreferrer\">"), Lc = /*#__PURE__*/ W("<button>"), Rc = /*#__PURE__*/ W("<span class=updated data-testid=conn>"), zc = /*#__PURE__*/ W("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Bc = /*#__PURE__*/ W("<button class=\"btn btn-text agents-btn\"title=\"Agents (A)\"data-testid=agents-btn><span aria-hidden=true>⚇</span><span>"), Vc = /*#__PURE__*/ W("<button class=\"btn btn-text review-btn\"title=\"Review changes (c)\"aria-label=\"Review changes\"data-testid=review-btn>±"), Hc = /*#__PURE__*/ W("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Uc = /*#__PURE__*/ W("<button class=\"btn btn-text\">");
function Wc(e) {
	let t = [U(() => e.icon), (() => {
		var t = Fc();
		return Y(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Ic();
		return Y(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && et(n, t.e = r), i !== t.t && K(n, "href", t.t = i), a !== t.a && K(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Lc();
		return q(n, "click", e.onClick, !0), Y(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && et(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && K(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Fc();
		return Y(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && et(n, t.e = r), i !== t.t && K(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Gc = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Kc(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = C(!1);
	E(() => {
		Wn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = Hc(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => on(!an()), Y(l, z(sc, {})), Y(u, i), Y(d, z(V, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => z(Wc, {
				cls: "meta-ws",
				get icon() {
					return z(hc, {});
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
			children: (e) => z(Wc, {
				cls: "meta-branch",
				get icon() {
					return z(gc, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return U(() => !!n().repoUrl)() ? Gc(n().repoUrl, e()) : void 0;
				}
			})
		}), null), Y(d, z(V, {
			get when() {
				return U(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return z(Wc, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return z(_c, {});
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
		}), null), Y(d, z(Wc, {
			cls: "meta-id",
			get icon() {
				return z(vc, {});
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
				var t = Rc();
				return Y(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), q(f, "click", mn, !0), q(m, "click", Zr, !0), Y(m, z(cc, {}), h), Y(h, Jr, g), _.$$input = (e) => Xr(Number(e.currentTarget.value)), q(v, "click", tr, !0), Y(v, z(lc, {})), Y(c, z(V, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = zc(), n = e.firstChild, r = n.firstChild;
				return q(e, "mouseleave", gr), q(e, "mouseenter", hr), q(n, "click", yn, !0), Y(n, z(uc, {}), r), Y(r, () => t().files.length), T(() => n.classList.toggle("active", !!_n())), e;
			}
		}), y), Y(c, z(V, {
			get when() {
				return U(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
			},
			get children() {
				var t = Bc(), n = t.firstChild.nextSibling;
				return q(t, "click", eo, !0), Y(n, () => e.session.agents.total()), T((n) => {
					var r = !!Za(), i = `Agents: ${e.session.agents.total()}`, a = Za();
					return r !== n.e && t.classList.toggle("active", n.e = r), i !== n.t && K(t, "aria-label", n.t = i), a !== n.a && K(t, "aria-expanded", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), t;
			}
		}), y), Y(c, z(V, {
			get when() {
				return bi(e.session.state);
			},
			get children() {
				var e = Vc();
				return e.$$click = () => xi(), e;
			}
		}), y), q(y, "click", Ao, !0), Y(y, z(dc, {})), q(b, "click", Kr, !0), Y(b, z(V, {
			get when() {
				return Br() === "dark";
			},
			get fallback() {
				return z(pc, {});
			},
			get children() {
				return z(fc, {});
			}
		})), Y(c, z(B, {
			get each() {
				return ir();
			},
			children: (e) => (() => {
				var t = Uc();
				return q(t, "click", e.onClick, !0), Y(t, () => e.label), T((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && K(t, "title", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), q(x, "click", ti, !0), Y(x, z(yc, {})), T((e) => {
			var t = !!$r(), n = !!an(), r = !!sn(), i = Jr() > 50, a = !!Sn(), s = !!bn(), c = !!$r(), u = $r() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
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
		}), T(() => _.value = Jr()), o;
	})();
}
G(["click", "input"]);
// src/web/render/enhance.ts
var qc = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Jc = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", Yc = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function Xc(e, t = document) {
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
function Zc(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = qc, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Jc, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = qc, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function Qc(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function $c(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = Yc(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function el(e) {
	Xc(e, e.ownerDocument), Zc(e, e.ownerDocument), Qc(e);
}
// src/web/diagrams/contrast.ts
var tl;
function nl(e) {
	if (!e || e === "none" || (tl === void 0 && (tl = document.createElement("canvas").getContext("2d")), !tl)) return null;
	tl.fillStyle = "#010203", tl.fillStyle = e;
	let t = tl.fillStyle;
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
function rl(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n(nl(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && nl(getComputedStyle(t).fill);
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
var il = .2, al = 8, ol = 1.25, sl = /* @__PURE__ */ new Map(), cl = /* @__PURE__ */ new WeakMap();
function ll(e) {
	cl.get(e)?.(), cl.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function ul(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		dl(e, t, "Mermaid produced no SVG");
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
	}, u = sl.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? sl.delete(s) : sl.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(al, Math.max(il, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = ur();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / ol, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(ol, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", yl) : l("⛶", "Full screen (or double-click)", () => vl(e));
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
	let S = !i && ur(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, D = !1, O = (t) => {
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
				let { a: e, b: t } = k(), n = Math.min(al, Math.max(il, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = O({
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
			}, d(), xl(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", A, b), e.addEventListener("pointercancel", A, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || vl(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? yl() : vl(e));
	}, b), cl.set(e, () => y.abort());
}
function dl(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = qc, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Jc, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = qc, s.classList.remove("copied");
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
var fl = null, pl = null, ml = "", hl = 0, gl = 0;
function _l(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function vl(e) {
	let t = e.dataset.source ?? "", n = Rl(t);
	if (!n) return;
	let r = !fl;
	bl(!0), pl = e, ml = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, sl.delete(`full:${t}`), ul(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && yl();
	}), r && (gl = window.scrollY, addEventListener("keydown", Sl, !0)), Z().append(i), Z().classList.add("mmd-locked"), fl = i, gn(!0);
	let o = _l(e), s = o.indexOf(e);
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
				e.stopPropagation(), xl(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var yl = () => bl(!1);
function bl(e) {
	fl && (fl.remove(), fl = null, pl = null, e || (removeEventListener("keydown", Sl, !0), Z().classList.remove("mmd-locked"), gn(!1), Math.abs(window.scrollY - gl) > 1 && window.scrollTo({
		top: gl,
		behavior: "instant"
	})));
}
async function xl(e) {
	if (!fl || !pl) return;
	let t = ++hl, n = _l(pl.isConnected ? pl : document.body), r = n.indexOf(pl);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === ml)), r += e; n[r]; r += e) {
		let e = await Ll(n[r]);
		if (t !== hl || !fl) return;
		if (e) {
			vl(n[r]);
			return;
		}
	}
}
function Sl(e) {
	if (!(!fl || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") yl();
		else if (e.key === "ArrowLeft") xl(-1);
		else if (e.key === "ArrowRight") xl(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var Cl = /* @__PURE__ */ new Map(), wl = /* @__PURE__ */ new WeakMap(), Tl = (e, t) => `${e ? "d" : "l"}\n${t}`, El = () => Br() === "dark", Dl, Ol = () => Dl ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), kl = Promise.resolve(), Al = () => new Promise((e) => requestAnimationFrame(() => e()));
function jl(e) {
	let t = kl.then(e);
	return kl = t.then(Al, Al), t;
}
var Ml;
function Nl(e, t) {
	Ml || (Ml = document.createElement("div"), Ml.setAttribute("aria-hidden", "true"), Ml.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(Ml), Ml.innerHTML = e;
	let n = Ml.querySelector("svg");
	n && rl(n, t);
	let r = Ml.innerHTML;
	return Ml.replaceChildren(), Ml.remove(), r;
}
var Pl = /* @__PURE__ */ new Map();
function Fl(e, t) {
	let n = Tl(t, e), r = Cl.get(n);
	if (r) return Promise.resolve(r);
	let i = Pl.get(n);
	return i || (i = jl(async () => {
		let r = Cl.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await Ol();
			i = { svg: Nl(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return Cl.set(n, i), i;
	}).finally(() => Pl.delete(n)), Pl.set(n, i)), i;
}
function Il(e, t, n, r) {
	return t.shown = Tl(r, t.source), ll(e), n.error === void 0 ? ul(e, t.source, n.svg) : dl(e, t.source, n.error), n.error === void 0;
}
function Ll(e) {
	let t = wl.get(e);
	if (!t) return Promise.resolve(!1);
	let n = El(), r = Tl(n, t.source), i = Cl.get(r);
	if (i) return t.shown !== r && Il(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = Fl(t.source, n).then((r) => (t.pending = null, !e.isConnected || El() !== n ? r.error === void 0 : Il(e, t, r, n)));
	return t.pending = a, a;
}
var Rl = (e) => Cl.get(Tl(El(), e))?.svg, zl;
function Bl() {
	return zl || typeof IntersectionObserver > "u" ? zl : zl = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = wl.get(e);
			!n || !e.isConnected ? zl.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== Tl(El(), n.source) && Ll(e));
		}
	}, { rootMargin: "200% 0px" });
}
function Vl(e) {
	let t = e.dataset.source ?? "", n = wl.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, wl.set(e, n);
		let r = Cl.get(Tl(El(), t));
		r && Il(e, n, r, El()), Bl()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : Cl.get(n.shown);
		t && Il(e, n, t, n.shown.startsWith("d"));
	}
}
x(() => {
	E(M(Br, () => {
		yl(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = wl.get(e);
			t?.near && t.shown !== Tl(El(), t.source) && Ll(e);
		});
	}, { defer: !0 }));
});
function Hl() {
	zl?.disconnect(), zl = void 0, yl();
}
// src/web/render/md.ts
var Ul, Wl = 1, Gl = /* @__PURE__ */ new Map();
function Kl() {
	if (Ul) return Ul;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-bTmSATi3.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Gl.get(e.data.id);
		t && (Gl.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.kind === "diff" ? e.data.rows : e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Gl.values()) t.reject(Error(e.message || "markdown worker failed"));
		Gl.clear(), Ul = void 0;
	}, Ul = e, e;
}
function ql() {
	Ul?.terminate(), Ul = void 0;
	for (let e of Gl.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Gl.clear();
}
function Jl(e, t = { demote: !1 }) {
	let n = Wl++;
	return new Promise((r, i) => {
		Gl.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Kl().postMessage(a);
	});
}
function Yl(e, t, n) {
	let r = Wl++;
	return new Promise((i, a) => {
		Gl.set(r, {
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
		Kl().postMessage(s);
	});
}
var Xl = (t) => e.sanitize(t), Zl = "data-key", Ql = /* @__PURE__ */ new Set(["heading"]);
function $l(t) {
	return e.sanitize(t);
}
function eu(e) {
	return e.querySelector("pre > code");
}
function tu(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(Zl, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), el(r), r;
}
function nu(e, t, n, r) {
	let i = eu(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", $l(t[e]));
}
async function ru(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(Zl);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await iu(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= tu(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await iu(), c = performance.now()), nu(t, a.more, e, e + 1), e++;
		}
	}
	return ou(e, o, t), o;
}
function iu() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function au(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function ou(e, t, n) {
	$c(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (Ql.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? au(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, Vl(t));
		}
	});
}
// src/web/conversation/Md.tsx
var su = /*#__PURE__*/ W("<div>"), cu = 300, lu = /* @__PURE__ */ new Map();
function uu(e) {
	let t = lu.get(e);
	return t ? (lu.delete(e), lu.set(e, t), Promise.resolve(t)) : Jl(e, { demote: !0 }).then((t) => (lu.set(e, t), lu.size > cu && lu.delete(lu.keys().next().value), t));
}
function du(e) {
	let t, n = 0;
	return E(() => {
		let r = e.text, i = ++n;
		uu(r).then(async (r) => {
			i === n && (await ru(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), P(() => {
		n++;
	}), (() => {
		var n = su(), r = t;
		return typeof r == "function" ? J(r, n) : t = n, T(() => et(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/data/changes.ts
var fu = encodeURIComponent, pu = () => ({
	ok: !1,
	kind: "cancelled",
	message: "cancelled"
});
function mu(e, t = {}) {
	let n = t.parallel ?? 4, r = t.lru ?? 30, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = [], s = 0, c = () => {
		for (; s < n && o.length;) {
			let e = o.shift();
			s++, e.started = !0, e.run();
		}
	};
	function l(t, n, l, u) {
		if (l?.aborted) return Promise.resolve(pu());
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
					}).catch((e) => e?.name === "AbortError" ? pu() : {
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
				if (!t && (t = !0, e(pu()), !(--f.waiters > 0) && !f.started)) {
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
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${fu(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/t/${e}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		agentChanges(e, t, n = {}) {
			let r = [];
			return t !== void 0 && r.push(`rev=${t}`), n.path !== void 0 && r.push(`path=${fu(n.path)}`), n.full && r.push("full=1"), n.ctx && r.push("ctx=all"), l(`changes/a/${fu(e)}${r.length ? `?${r.join("&")}` : ""}`, t === void 0 ? u : {}, n.signal, t !== void 0);
		},
		fileChanges(e, t = {}) {
			return l(`changes/file?path=${fu(e)}${t.full ? "&full=1" : ""}${t.ctx ? "&ctx=all" : ""}`, u, t.signal, !1);
		},
		gitSummary(e, t = {}) {
			return l(`git?base=${e}`, u, t.signal, !1);
		},
		gitFile(e, t, n = {}) {
			return l(`git/file?base=${e}&path=${fu(t)}${n.full ? "&full=1" : ""}${n.ctx ? "&ctx=all" : ""}`, u, n.signal, !1);
		}
	};
}
var hu = /* @__PURE__ */ new WeakMap();
function gu(e) {
	let t = hu.get(e);
	return t || (t = mu(e), hu.set(e, t)), t;
}
// src/web/conversation/review/collapse.ts
var _u = [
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
function vu(e, t, n = !0) {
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
function yu(e) {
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
var bu = (e) => `@@ -${e.oldStart},${e.oldLines} +${e.newStart},${e.newLines} @@`;
function xu(e) {
	let t;
	for (let n of e.lines) if (n[0] === "\\") {
		if (t === " " || t === "+") return !0;
	} else t = n[0];
	return !1;
}
function Su(e) {
	let t = e.at(-1);
	return t ? t.newStart + t.newLines - 1 : 0;
}
function Cu(e, t) {
	let n = [];
	e.forEach((t, r) => {
		let i = e[r - 1];
		if (!i) {
			let e = Math.max(0, Math.min(t.oldStart, t.newStart) - 1);
			e > 0 && n.push({
				key: `^>${bu(t)}`,
				before: 0,
				oldFrom: t.oldStart - e,
				newFrom: t.newStart - e,
				count: e
			});
			return;
		}
		let a = i.oldStart + i.oldLines, o = i.newStart + i.newLines, s = Math.max(0, t.oldStart - a);
		s > 0 && n.push({
			key: `${bu(i)}>${bu(t)}`,
			before: r,
			oldFrom: a,
			newFrom: o,
			count: s
		});
	});
	let r = e.at(-1);
	if (t && r && !xu(r)) {
		let i = r.oldStart + r.oldLines, a = r.newStart + r.newLines, o = t.end === void 0 ? 1e400 : Math.max(0, t.end - a + 1);
		o > 0 && n.push({
			key: `${bu(r)}>$`,
			before: e.length,
			oldFrom: i,
			newFrom: a,
			count: o,
			trailing: !0
		});
	}
	return n;
}
function wu(e) {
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
function Tu(e, t, n, r) {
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
function Eu(e, t) {
	let n = new Map(e.map((e) => [e.path, e])), r = [], i = (e, t) => e !== void 0 && t !== void 0 && e !== t;
	for (let e of t) {
		let t = n.get(e.path);
		n.delete(e.path), t ? (i(t.status, e.status) || i(t.add, e.add) || i(t.del, e.del) || i(t.edits, e.edits) || i(t.turns?.join(), e.turns?.join())) && r.push(e.path) : r.push(e.path);
	}
	return [...r, ...n.keys()];
}
function Du(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
function Ou(e) {
	return [
		e.status ?? "",
		e.add,
		e.del,
		...(e.hunks ?? []).map((e) => `${bu(e)}#${Du(e.lines.join("\n"))}`)
	].join("|");
}
var ku = (e) => e.lines.filter((e) => e[0] === " " || e[0] === "+").map((e) => e.slice(1)).join("\n") + "\n", Au = (e, t = !0) => `${t ? bu(e) : "@@ @@"}\n${e.lines.join("\n")}\n`, ju = (e) => _u.some((t) => t.test(e));
function Mu(e) {
	return e.status === "deleted" || Math.max(0, e.add) + Math.max(0, e.del) > 400 || ju(e.path);
}
var Nu = (e) => e.reduce((e, t) => e + t.lines.filter((e) => e[0] !== "\\").length, 0);
function Pu(e) {
	let t = e.lastIndexOf("/");
	return t < 0 ? ["", e] : [e.slice(0, t + 1), e.slice(t + 1)];
}
var Fu = {
	added: "A",
	modified: "M",
	deleted: "D",
	renamed: "R",
	untracked: "U"
}, Iu = {
	added: "added",
	modified: "modified",
	deleted: "deleted",
	renamed: "renamed",
	untracked: "untracked"
}, Lu = {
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
}, Ru = {
	dockerfile: "dockerfile",
	makefile: "bash",
	gemfile: "ruby",
	rakefile: "ruby"
};
function zu(e) {
	let t = (e.split("/").pop() ?? "").toLowerCase();
	if (Ru[t]) return Ru[t];
	if (t.startsWith("dockerfile")) return "dockerfile";
	let n = t.lastIndexOf(".");
	return n > 0 ? Lu[t.slice(n + 1)] : void 0;
}
// src/web/conversation/review/DiffBody.tsx
var Bu = /*#__PURE__*/ W("<div data-testid=diff-body>"), Vu = () => new Promise((e) => {
	let t = !1, n = () => {
		t || (t = !0, e());
	};
	requestAnimationFrame(n), setTimeout(n, 50);
}), Hu = (e, t) => globalThis.__diffHook?.(e, t), Uu = 1500, Wu = 200, Gu = 8, Ku = 2e3, qu = 20, Ju = {
	"+": "added",
	"-": "removed",
	" ": "unchanged"
}, Yu = /* @__PURE__ */ new Map(), Xu = (e, t) => {
	Yu.set(e, t), Yu.size > 60 && Yu.delete(Yu.keys().next().value);
};
function Q(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
function Zu(e, t) {
	let n = Q("td", "dn");
	return e !== void 0 && (n.dataset.n = String(e)), t && (n.dataset.s = t), n;
}
function Qu(e, t, n, r) {
	let i = Q("td", t);
	if (!e) return i.classList.add("empty"), i;
	i.dataset.s = e.s;
	let a = e.s === "-" ? e.old : e.new;
	i.appendChild(Q("span", "sr-only", `${Ju[e.s]}${r && a !== void 0 ? `, line ${a}` : ""}: `));
	let o = Q("span", "dt", e.text);
	if (e.h >= 0) {
		let t = `${e.h}:${e.i}`, r = n.get(t);
		r ? r.push(o) : n.set(t, [o]);
	} else e.new !== void 0 && (o.dataset.new = String(e.new));
	return i.appendChild(o), i;
}
function $u(e) {
	let t = Q("tr", "dnote"), n = Q("td", void 0, "No newline at end of file");
	return n.colSpan = e, t.appendChild(n), t;
}
function ed(e, t, n, r) {
	let i = [];
	if (t === "unified") {
		for (let t of e) {
			let e = Q("tr", "dl");
			e.dataset.s = t.s, t.old !== void 0 && (e.dataset.old = String(t.old)), t.new !== void 0 && (e.dataset.new = String(t.new)), e.append(Zu(t.old, t.s), Zu(t.new, t.s), Qu(t, "dc", n, r)), i.push(e), t.noNl && i.push($u(3));
		}
		return i;
	}
	for (let t of yu(e)) {
		let e = Q("tr", "dl");
		t.l?.old !== void 0 && (e.dataset.old = String(t.l.old)), t.r?.new !== void 0 && (e.dataset.new = String(t.r.new)), e.dataset.s = t.l === t.r ? " " : t.l && t.r ? "~" : t.l ? "-" : "+", e.append(Zu(t.l?.old, t.l?.s), Qu(t.l, "dc dl-l", n, r), Zu(t.r?.new, t.r?.s), Qu(t.r, "dc dl-r", n, r)), i.push(e), (t.l?.noNl || t.r?.noNl && t.r !== t.l) && i.push($u(4));
	}
	return i;
}
function td(e, t) {
	let n = Q("table", `diff-table ${e}`);
	n.appendChild(Q("caption", "sr-only", t));
	let r = Q("colgroup"), i = e === "unified" ? [
		"cn",
		"cn",
		"cc"
	] : [
		"cn",
		"cc",
		"cn",
		"cc"
	];
	for (let e of i) r.appendChild(Q("col", e));
	n.appendChild(r);
	let a = Q("tbody");
	return n.appendChild(a), {
		table: n,
		body: a
	};
}
async function nd(e, t, n) {
	try {
		await navigator.clipboard.writeText(t);
	} catch {
		return;
	}
	e.textContent = "Copied", e.classList.add("copied"), setTimeout(() => {
		e.textContent = n, e.classList.remove("copied");
	}, 1500);
}
function rd(e, t, n) {
	let r = Q("div", "diff-hunk-head"), i = Q("button", "diff-hunk-btn", t ? bu(e) : "Position in file not known");
	i.type = "button", i.setAttribute("aria-haspopup", "menu"), i.setAttribute("aria-expanded", "false"), i.title = t ? "Copy this hunk" : "This edit was reconstructed from its input: its lines are right, their place in the file is not known", i.dataset.testid = "hunk-btn";
	let a = Q("div", "diff-hunk-menu");
	a.setAttribute("role", "menu"), a.hidden = !0;
	let o = (e, t, n) => {
		let r = Q("button", "diff-menu-item", e);
		r.type = "button", r.setAttribute("role", "menuitem"), r.dataset.testid = n, r.onclick = (n) => {
			n.stopPropagation(), nd(r, t(), e);
		}, a.appendChild(r);
	};
	o("Copy new lines", () => ku(e), "copy-new"), o("Copy as patch", () => Au(e, t), "copy-patch");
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
function id(e, t) {
	let n = !0, r = /* @__PURE__ */ new Map();
	e.replaceChildren(), e.dataset.mode = t.mode, t.mode;
	let i = { ...t.gaps ?? {} }, a = null, o = null, s = t.expandable && t.located && !!t.loadFull, c = s && t.status !== "deleted", l = t.located && t.hunks.length ? Cu(t.hunks, c ? {} : void 0) : [], u = new Map(l.map((e) => [e.before, e]));
	async function d() {
		if (a) return !0;
		let r = await t.loadFull?.();
		if (!n || !r) return !1;
		a = wu(r);
		let i = l.find((e) => e.trailing);
		if (i) {
			i.count = Math.max(0, Su(r) - i.newFrom + 1);
			let t = [...e.querySelectorAll(".diff-gap-wrap")].find((e) => e.dataset.gap === i.key);
			t && p(t, i);
		}
		let s = zu(t.path);
		return s && a.size <= 5e3 && Yl(r, s, 6e3).then((t) => {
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
			e && !t.dataset.hl && (t.innerHTML = Xl(e), t.dataset.hl = "1");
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
			let i = td(t.mode, `${n.length} unchanged lines`);
			for (let e of ed(n, t.mode, r, !0)) i.body.appendChild(e);
			let a = Q("div", "diff-scroll");
			a.appendChild(i.table), e.appendChild(a);
		};
		if (a && c && m(Tu(n, 0, c, a)), u > 0) {
			let r = Q("div", "diff-gap");
			if (r.dataset.testid = "diff-gap", r.appendChild(Q("span", "diff-gap-text", u === 1e400 ? "More lines below" : `⋯ ${u} unchanged line${u === 1 ? "" : "s"}`)), n.trailing && (r.dataset.trailing = "1"), s) {
				let a = (a, o, s, c) => {
					let l = Q("button", "diff-gap-btn", a);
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
				}, o = Math.min(qu, u);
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
		a && l && m(Tu(n, n.count - l, l, a));
	}
	let m = s && l.some((e) => (i[e.key]?.top ?? 0) + (i[e.key]?.bottom ?? 0) > 0);
	async function h() {
		if (m && await d(), !n) return;
		let i = 0, a = 0, o = performance.now(), s = !1;
		for (let c = 0; c < t.hunks.length; c++) {
			let l = t.hunks[c], d = u.get(c);
			if (d) {
				let t = Q("div", "diff-gap-wrap");
				t.dataset.gap = d.key, p(t, d), e.appendChild(t);
			}
			let f = Q("div", "diff-hunk");
			f.dataset.h = String(c), f.appendChild(rd(l, t.located, c));
			let m = vu(l, c, t.located), h = td(t.mode, `Hunk ${c + 1} of ${t.hunks.length}${t.located ? `, ${bu(l)}` : ", position in file not known"}`), g = Q("div", "diff-scroll");
			g.appendChild(h.table), f.appendChild(g), e.appendChild(f);
			for (let e = 0; e < m.length; e += 50) {
				let c = m.slice(e, e + 50);
				i + c.length > t.rows && (c = c.slice(0, Math.max(0, t.rows - i)), s = !0);
				let l = document.createDocumentFragment();
				for (let e of ed(c, t.mode, r, t.located)) l.appendChild(e);
				if (h.body.appendChild(l), i += c.length, a += c.length, s) break;
				if (a >= Wu || performance.now() - o > Gu) {
					if (a = 0, await Vu(), !n) return;
					o = performance.now();
				}
			}
			if (s) break;
		}
		let c = u.get(t.hunks.length);
		if (c && !s) {
			let t = Q("div", "diff-gap-wrap");
			t.dataset.gap = c.key, p(t, c), e.appendChild(t);
		}
		if (s) {
			let n = t.hunks.reduce((e, t) => e + t.lines.length, 0), r = Q("button", "diff-more", `Show ${Math.min(Uu, n - i).toLocaleString("en-US")} more lines`);
			r.type = "button", r.dataset.testid = "diff-more", r.onclick = () => t.onMore?.(), e.appendChild(r);
		}
		t.onRendered?.(), Hu(e, "built"), g();
	}
	async function g() {
		let i = zu(t.path), a = t.sig ? `${t.sig}|${i ?? ""}` : void 0, o = a ? Yu.get(a) : void 0;
		if (!o) {
			try {
				o = await Yl(t.hunks, i, Ku);
			} catch {
				return;
			}
			a && Xu(a, o);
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
			let r = Xl(t);
			for (let t of e) t.innerHTML = r, t.dataset.hl = "1";
			if (performance.now() - c > Gu) {
				if (await Vu(), !n) return;
				c = performance.now();
			}
		}
		e.dataset.hl = "1", t.onRendered?.(), Hu(e, "highlighted");
	}
	return h(), () => {
		n = !1;
	};
}
function ad(e) {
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
function od(e) {
	let t, n = () => {};
	E(() => {
		let r = e.input;
		n(), n = id(t, r);
	}), P(() => n());
	let r = (e) => {
		let n = ad(t);
		n !== null && e.clipboardData && (e.clipboardData.setData("text/plain", n), e.preventDefault());
	}, i = (e) => {
		let n = e.target.closest?.(".dl-l, .dl-r");
		n ? t.dataset.sel = n.classList.contains("dl-l") ? "l" : "r" : delete t.dataset.sel;
	};
	return (() => {
		var n = Bu();
		n.$$mousedown = i, n.addEventListener("copy", r);
		var a = t;
		return typeof a == "function" ? J(a, n) : t = n, T(() => et(n, `diff-body ${e.class ?? ""}`)), n;
	})();
}
G(["mousedown"]);
// src/web/conversation/review/scopes.ts
var sd = (e) => !e.ok && e.kind === "unavailable", cd = (e) => e.ok ? "" : e.kind === "unavailable" ? "The review is not available through this app version." : e.message, ld = {
	unknown: "the file’s content before or after was not recorded",
	"too-large": "the file is larger than the 1 MB the daemon keeps",
	"too-different": "the change is too large to compute"
}, ud = (e) => ld[e ?? "unknown"], dd = (e, t, n = {}) => ({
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
}), fd = (e, t, n) => ({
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
}), pd = (e) => [
	Ou({
		status: e.status,
		add: e.add,
		del: e.del,
		hunks: e.net?.hunks ?? null
	}),
	e.netWhy ?? "",
	e.outside ? "o" : "",
	...e.edits.map((e) => `${e.key}:${e.omitted ? "x" : ""}${Ou(e)}`)
].join("§");
function md(e, t) {
	let n = {
		path: e.path,
		status: e.status,
		add: e.add,
		del: e.del,
		net: e.net ? dd("net", e.net) : null,
		...e.netWhy ? { netWhy: e.netWhy } : {},
		...e.outside ? { outside: !0 } : {},
		edits: e.edits.map((n) => fd(n, e.status, t))
	};
	return {
		...n,
		beyondCap: !!e.net?.truncated,
		sig: pd(n)
	};
}
function hd(e) {
	let t = e.turns[0], n = e.session?.status ?? t?.status ?? "modified", r = [];
	for (let t of e.turns) if (t.net) r.push(dd(`t:${t.n}`, t.net, {
		label: `Turn ${t.n}`,
		n: t.n,
		...t.edits[0] ? { call: t.edits[0].call } : {}
	}));
	else for (let e of t.edits) r.push({
		...fd(e, t.status, t.n),
		label: `Turn ${t.n} · ${e.tool}`
	});
	let i = e.session?.add ?? e.turns.reduce((e, t) => e + t.add, 0), a = e.session?.del ?? e.turns.reduce((e, t) => e + t.del, 0), o = {
		path: e.path,
		status: n,
		add: i,
		del: a,
		net: e.session ? dd("net", e.session) : null,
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
		sig: pd(o)
	};
}
function gd(e, t) {
	let n = {
		path: e.path,
		...e.oldPath ? { oldPath: e.oldPath } : {},
		status: e.status,
		add: e.add,
		del: e.del,
		...e.binary ? { binary: !0 } : {},
		net: dd("git", e),
		edits: []
	};
	return t && t.add === -1 && (n.add = -1), {
		...n,
		beyondCap: !!e.truncated,
		sig: pd(n)
	};
}
function _d(e) {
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
function vd(e, t) {
	let { session: n, client: r } = t, i = mi(e), a = hi(e), o = pi(e), s = i !== null || o !== null, [c, l] = C(Wi(`list|${e}`) ?? {
		state: "loading",
		files: []
	}), [u, d] = Xt(Wi(`files|${e}`) ?? {}), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Map(), h = 0, g = !1, _ = () => {
		Gi(`list|${e}`, c()), Gi(`files|${e}`, { ...u });
	};
	function v(n, r) {
		let i = u[n];
		if (i?.state === "ready" && i.data.sig === r.sig) return;
		let a = Li(e, n), o = Hi(a);
		o && o !== r.sig && Ui(a, null);
		for (let e of [...m.keys()]) e.startsWith(`${n}|`) && m.delete(e);
		i?.state === "ready" && t.onChange?.(n), d(n, en({
			state: "ready",
			data: r
		})), _();
	}
	let y = (t, n) => {
		(n.ok || n.kind !== "cancelled") && (e === "s" && sd(n) && !Object.values(u).some((e) => e?.state === "ready") && l((e) => ({
			...e,
			state: "unavailable",
			message: cd(n),
			notServed: !0
		})), u[t]?.state !== "ready" && d(t, {
			state: "error",
			message: cd(n) || "Could not load this file.",
			unavailable: sd(n)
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
		return n.ok ? _d(n.data).find((t) => t.path === e) : void 0;
	};
	async function T() {
		let e = ++h, t = x(), n = await r.agentChanges(o, t);
		if (g || e !== h) return;
		if (!n.ok) {
			if (n.kind === "cancelled") return;
			l((e) => ({
				...e,
				state: sd(n) ? "unavailable" : "error",
				message: cd(n),
				notServed: sd(n)
			}));
			return;
		}
		let i = _d(n.data), a = await Promise.all(i.filter((e) => p.has(e.path)).map((e) => w(e.path, { full: !0 })));
		if (g || e !== h) return;
		let s = /* @__PURE__ */ new Map();
		for (let e of a) e && s.set(e.path, e);
		let c = S();
		A(() => {
			for (let e of i) v(e.path, md(s.get(e.path) ?? e, c));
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
				state: sd(o) ? "unavailable" : "error",
				message: cd(o),
				notServed: sd(o)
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
			for (let e of o.data.files) v(e.path, md(c.get(e.path) ?? e, t));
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
			v(e, hd(n.data)), D();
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
				state: e.files.length && !sd(t) ? "ready" : sd(t) ? "unavailable" : "error",
				message: cd(t),
				notServed: sd(t)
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
			k && n.data.base?.sha && n.data.base.sha !== k && (k = n.data.base.sha, M()), v(e, gd(n.data, c().files.find((t) => t.path === e)));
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
				t && v(e, md(t, S()));
			} else if (i !== null) {
				let t = await r.turnChanges(i, b(i), {
					path: e,
					full: !0
				});
				t.ok && t.data.files[0] && v(e, md(t.data.files[0], i));
			} else await P(e);
		},
		async loadOmitted(e) {
			if (o) {
				let t = await w(e);
				t && v(e, md(t, S()));
				return;
			}
			if (i === null) return void await P(e);
			let t = await r.turnChanges(i, b(i), { path: e });
			t.ok && t.data.files[0] && v(e, md(t.data.files[0], i));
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
var yd = /*#__PURE__*/ W("<span class=rv-marker tabindex=0><span class=sr-only>: "), bd = /*#__PURE__*/ W("<span data-testid=rv-status>"), xd = /*#__PURE__*/ W("<span class=add>+"), Sd = /*#__PURE__*/ W("<span class=del>−"), Cd = /*#__PURE__*/ W("<div class=rv-seg role=group aria-label=\"Net change or individual edits\"><button type=button class=rv-seg-btn data-testid=rv-view-net>Net</button><button type=button class=rv-seg-btn data-testid=rv-view-edits>"), wd = /*#__PURE__*/ W("<div class=rv-fbody>"), Td = /*#__PURE__*/ W("<section class=rv-file data-testid=rv-file><div class=rv-sentinel></div><div class=rv-fhead data-testid=rv-fhead><button type=button class=\"rv-icon rv-collapse\"data-testid=rv-collapse></button><span class=rv-fpath><span data-testid=rv-fpath></span></span><span class=rv-counts data-testid=rv-counts></span><span class=rv-markers></span><span class=rv-spacer></span><button type=button class=rv-btn data-testid=rv-copy-path></button><label class=rv-viewed title=\"Mark viewed (v)\"><input type=checkbox data-testid=rv-viewed><span aria-hidden=true>Viewed"), Ed = /*#__PURE__*/ W("<span class=rv-old>"), Dd = /*#__PURE__*/ W("<span class=rv-dim> edit"), Od = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-loading>Loading…"), kd = /*#__PURE__*/ W("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), Ad = /*#__PURE__*/ W("<div class=rv-byturn role=group aria-label=\"By turn\"data-testid=rv-byturn><span class=rv-dim>By turn"), jd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-binary>Binary file"), Md = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-too-large>New file, too large to show."), Nd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-renamed>Renamed without changes: <!> → "), Pd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-net-why>Net change not available: <!>. The edits show in order."), Fd = /*#__PURE__*/ W("<button type=button class=rv-chip data-testid=rv-byturn-btn>Turn <!> <span class=add>+</span> <span class=del>−"), Id = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-show-in-conv>Show in conversation"), Ld = /*#__PURE__*/ W("<div class=rv-edit data-testid=rv-edit><div class=rv-ehead><span class=rv-elabel></span><span class=rv-counts><span class=add>+</span> <span class=del>−</span></span><span class=rv-spacer>"), Rd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-omitted>This <!> was left out of the answer to keep it small (+<!> −<!>). <button type=button class=rv-btn data-testid=rv-load-omitted>"), zd = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-unlocated>Position in file not known: the lines show without line numbers."), Bd = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-show-full>"), Vd = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-truncated>Showing <!> of <!> lines. "), Hd = /*#__PURE__*/ W("<span data-testid=rv-beyond-cap>The rest is too large to show."), Ud = (e) => e.toLocaleString("en-US");
function Wd(e) {
	return (() => {
		var t = yd(), n = t.firstChild;
		return n.firstChild, Y(t, () => e.text, n), Y(n, () => e.why, null), T((n) => {
			var r = e.why, i = e.testid ?? "rv-marker";
			return r !== n.e && K(t, "title", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function Gd(e) {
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
function Kd(e) {
	let t = [];
	e?.outside && t.push({
		text: "also changed outside Claude’s edits",
		why: "The file changed between Claude’s edits (a command, a formatter or the person); the net change includes that."
	});
	let n = /* @__PURE__ */ new Set();
	for (let r of e?.edits ?? []) for (let e of Gd(r.edit)) n.has(e.text) || (n.add(e.text), t.push(e));
	return t;
}
function qd(e, t, n) {
	return !e || !e.edits.length || t.startsWith("g:") ? "net" : e.net ? n ?? "net" : "edits";
}
var Jd = (e, t) => !!e && !!e.net && e.edits.length > 0 && !t.startsWith("g:") && (e.edits.length > 1 || t === "s"), Yd = [
	"added",
	"modified",
	"deleted",
	"renamed",
	"untracked"
];
function Xd(e) {
	let t = () => e.status && Yd.includes(e.status) ? e.status : void 0;
	return (() => {
		var e = bd();
		return Y(e, (() => {
			var e = U(() => !!t());
			return () => e() ? Fu[t()] : "•";
		})()), T((n) => {
			var r = `rv-status st-${t() ?? "unknown"}`, i = t() ? Iu[t()] : "changed", a = t() ? Iu[t()] : "changed";
			return r !== n.e && et(e, n.e = r), i !== n.t && K(e, "title", n.t = i), a !== n.a && K(e, "aria-label", n.a = a), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
function Zd(e) {
	let t, n = () => Li(e.scopeKey, e.file.path), r = () => Ri(n()), i = () => e.scope.file(e.file.path), a = () => {
		let e = i();
		return e?.state === "ready" ? e.data : void 0;
	}, o = () => a()?.sig, s = () => Vi(n(), o()), c = () => r().collapsed ?? (s() || Mu({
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
	let h = () => zi(n(), { collapsed: !c() }), g = (e) => {
		e && o() ? (Ui(n(), o()), zi(n(), { collapsed: !0 })) : (Ui(n(), null), zi(n(), { collapsed: !1 }));
	}, _ = async () => {
		try {
			await navigator.clipboard.writeText(e.shown);
		} catch {
			return;
		}
		m(!0), setTimeout(() => m(!1), 1500);
	}, v = () => qd(a(), e.scopeKey, r().view), y = () => Jd(a(), e.scopeKey), b = D(() => Kd(a())), x = () => a()?.add ?? e.file.add, S = () => a()?.del ?? e.file.del, w = () => a()?.status ?? e.file.status, O = () => `${e.shown}, ${w() ? Iu[w()] : "changed"}${x() !== void 0 && x() >= 0 ? `, ${x()} added, ${S() ?? 0} removed` : ""}`, k = () => {
		let t = a();
		if (!t) {
			let t = Math.max(0, e.file.add ?? 0) + Math.max(0, e.file.del ?? 0);
			return t ? 24 + Math.min(t + 6, Uu) * 20 : 64;
		}
		let n = Nu(v() === "net" ? t.net?.hunks ?? [] : t.edits.flatMap((e) => e.hunks));
		return 40 + Math.min(n, r().rows ?? 1500) * 20;
	};
	return (() => {
		var r = Td(), u = r.firstChild, f = u.nextSibling, m = f.firstChild, C = m.nextSibling, E = C.firstChild, D = C.nextSibling, A = D.nextSibling, j = A.nextSibling.nextSibling, M = j.nextSibling.firstChild, N = t;
		return typeof N == "function" ? J(N, r) : t = r, m.$$click = h, Y(m, () => c() ? "▸" : "▾"), Y(f, z(Xd, { get status() {
			return w();
		} }), C), Y(C, z(V, {
			get when() {
				return a()?.oldPath ?? e.file.oldPath;
			},
			children: (e) => [(() => {
				var t = Ed();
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
						var t = Dd();
						return Y(t, e, t.firstChild), Y(t, () => e() === 1 ? "" : "s", null), t;
					})()
				});
			},
			get children() {
				return [
					(() => {
						var e = xd();
						return e.firstChild, Y(e, () => Ud(x()), null), e;
					})(),
					" ",
					(() => {
						var e = Sd();
						return e.firstChild, Y(e, () => Ud(S() ?? 0), null), e;
					})()
				];
			}
		})), Y(A, z(B, {
			get each() {
				return b();
			},
			children: (e) => z(Wd, {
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
				var t = Cd(), r = t.firstChild, i = r.nextSibling;
				return r.$$click = () => zi(n(), { view: "net" }), i.$$click = () => zi(n(), { view: "edits" }), Y(i, (() => {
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
				var t = wd();
				return Y(t, z(V, {
					get when() {
						return l();
					},
					get children() {
						return z(Be, {
							get fallback() {
								return (() => {
									var e = Od();
									return T((t) => rt(e, "height", `${k()}px`)), e;
								})();
							},
							get children() {
								return [z(H, {
									get when() {
										return U(() => i()?.state === "error")() && i();
									},
									children: (t) => (() => {
										var n = kd(), r = n.firstChild, i = r.nextSibling;
										return Y(n, () => t().message, r), i.$$click = () => e.scope.refreshFiles([e.file.path]), n;
									})()
								}), z(H, {
									get when() {
										return a();
									},
									children: (t) => z(Qd, Pe(e, {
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
function Qd(e) {
	let t = () => e.data;
	return [z(V, {
		get when() {
			return U(() => e.scopeKey === "s")() && t().byTurn?.length;
		},
		get children() {
			var n = Ad();
			return n.firstChild, Y(n, z(B, {
				get each() {
					return t().byTurn;
				},
				children: (t) => (() => {
					var n = Fd(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling;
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
					return jd();
				}
			}),
			z(H, {
				get when() {
					return t().add === -1;
				},
				get children() {
					return Md();
				}
			}),
			z(H, {
				get when() {
					return U(() => !(t().status !== "renamed" || t().net?.hunks.length))() && !t().edits.length;
				},
				get children() {
					var e = Nd(), n = e.firstChild.nextSibling;
					return n.nextSibling, Y(e, () => t().oldPath, n), Y(e, () => t().path, null), e;
				}
			}),
			z(H, {
				get when() {
					return U(() => e.view === "net")() && t().net;
				},
				children: (t) => z($d, Pe(e, { get part() {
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
							var e = Pd(), n = e.firstChild.nextSibling;
							return n.nextSibling, Y(e, () => ud(t().netWhy), n), e;
						}
					}), z(B, {
						get each() {
							return t().edits;
						},
						children: (t) => (() => {
							var n = Ld(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild;
							o.firstChild;
							var s = o.nextSibling.nextSibling;
							s.firstChild;
							var c = a.nextSibling;
							return Y(i, () => t.label), Y(o, () => t.add, null), Y(s, () => t.del, null), Y(r, z(B, {
								get each() {
									return Gd(t.edit);
								},
								children: (e) => z(Wd, {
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
									var n = Id();
									return n.$$click = () => e.onShowInConversation(t.n, t.call), n;
								}
							}), null), Y(n, z($d, Pe(e, { part: t })), null), T(() => K(n, "data-call", t.edit?.call)), n;
						})()
					})];
				}
			})
		];
	} })];
}
function $d(e) {
	let t = () => Li(e.scopeKey, e.file.path), n = () => Ri(t()), [r, i] = C(!1), a = () => e.part.key, o = D(() => ({
		hunks: e.part.hunks,
		located: e.part.located,
		path: e.file.path,
		mode: e.mode,
		expandable: !!e.part.expandable,
		status: e.part.status,
		loadFull: () => e.scope.fullContext(e.file.path, e.part.key),
		gaps: j(() => (n().gaps ?? {})[a()]),
		onGaps: (e) => zi(t(), { gaps: {
			...j(() => n().gaps) ?? {},
			[a()]: e
		} }),
		rows: n().rows ?? 1500,
		onMore: () => zi(t(), { rows: (n().rows ?? 1500) + Uu }),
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
				var t = Rd(), n = t.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling, s = o.nextSibling.nextSibling;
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
							return zd();
						}
					}),
					z(od, { get input() {
						return o();
					} }),
					z(V, {
						get when() {
							return e.part.truncated;
						},
						children: (a) => (() => {
							var o = Vd(), c = o.firstChild.nextSibling, l = c.nextSibling.nextSibling;
							return l.nextSibling, Y(o, () => Ud(s()), c), Y(o, () => Ud(a().lines), l), Y(o, z(V, {
								get when() {
									return !n().full;
								},
								get fallback() {
									return Hd();
								},
								get children() {
									var n = Bd();
									return n.$$click = () => {
										i(!0), zi(t(), { full: !0 }), e.scope.showFull(e.file.path).finally(() => i(!1));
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
var ef = /*#__PURE__*/ W("<button type=button class=call-review data-testid=call-open-review>"), tf = /*#__PURE__*/ W("<div class=inline-diff data-testid=inline-diff>"), nf = /*#__PURE__*/ W("<div class=call-loading>Loading…"), rf = /*#__PURE__*/ W("<div class=call-loading data-testid=inline-diff-failed> "), af = /*#__PURE__*/ W("<div class=inline-markers>"), of = /*#__PURE__*/ W("<span data-testid=inline-more> more line<!> · "), sf = /*#__PURE__*/ W("<div class=inline-foot>"), cf = /*#__PURE__*/ W("<span class=rv-marker data-testid=rv-marker>"), lf = /*#__PURE__*/ W("<div class=call-loading>No lines changed.");
function uf(e, t) {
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
var df = (e) => {
	let t = e;
	return !!t && t.v === 1 && typeof t.path == "string" && Array.isArray(t.hunks) && t.hunks.every((e) => Array.isArray(e?.lines));
};
function ff(e) {
	let t = Dt(), n = async () => {
		let n = gu(t), r = e.ctx.agent ? await n.agentChanges(e.ctx.agent, e.ctx.agentRev).then((e) => e.ok ? {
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
			let i = await Ir(t, e.session, r);
			if (i.truncated !== null) return {
				ok: !1,
				why: "This edit is too large to show here."
			};
			let a = JSON.parse(i.text);
			return df(a) ? {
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
		return e?.ok ? uf(e.v.hunks, 120) : null;
	}), a = () => {
		let e = r();
		return e ? e.ok ? e.v.path : e.path : void 0;
	}, o = () => xi({
		scope: `t:${e.ctx.n}`,
		...a() ? { path: a() } : {},
		call: e.call.id,
		...e.ctx.agent ? { agent: e.ctx.agent } : {}
	}), s = (t = "Open in review") => (() => {
		var n = ef();
		return n.$$click = o, Y(n, t), T(() => K(n, "title", a() ? `Review ${Sr(e.ctx.workspace, a())} in this turn's changes` : "Review this turn's changes")), n;
	})();
	return (() => {
		var t = tf();
		return Y(t, z(Be, {
			get fallback() {
				return nf();
			},
			get children() {
				return [z(H, {
					get when() {
						return U(() => !(!r() || r().ok))() && r();
					},
					children: (e) => (() => {
						var t = rf();
						return Y(t, () => e().why, t.firstChild), Y(t, s, null), t;
					})()
				}), z(H, {
					get when() {
						return U(() => !!r()?.ok)() && r().v;
					},
					children: (t) => [
						z(V, {
							get when() {
								return Gd(t().edit).length;
							},
							get children() {
								var e = af();
								return Y(e, z(B, {
									get each() {
										return Gd(t().edit);
									},
									children: (e) => (() => {
										var t = cf();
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
								return lf();
							},
							get children() {
								return z(od, {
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
							var e = sf();
							return Y(e, z(V, {
								get when() {
									return i().more > 0;
								},
								get children() {
									var e = of(), t = e.firstChild, n = t.nextSibling;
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
var [pf, mf] = C(), hf = (e) => {
	mf(() => e);
}, [gf, _f] = C(), [vf, yf] = C(), bf = (e) => {
	_f(() => e);
}, xf = (e) => {
	yf(() => e);
}, Sf = /*#__PURE__*/ W("<div class=call-part><div class=call-part-title>"), Cf = /*#__PURE__*/ W("<div class=call-loading>Loading…"), wf = /*#__PURE__*/ W("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), Tf = /*#__PURE__*/ W("<div class=call-loading>(empty)"), Ef = /*#__PURE__*/ W("<span class=call-counts><span class=add>+</span> <span class=del>−"), Df = /*#__PURE__*/ W("<div class=call-loading data-testid=call-running>Running…"), Of = /*#__PURE__*/ W("<span class=call-status>"), kf = /*#__PURE__*/ W("<div class=call-body><details class=call-raw data-testid=call-raw><summary>Raw input and output"), Af = /*#__PURE__*/ W("<details data-testid=tool-call><summary><b></b> "), jf = /*#__PURE__*/ W("<span class=call-label>"), Mf = /*#__PURE__*/ W("<span class=call-label data-testid=call-att-name>"), Nf = /*#__PURE__*/ W("<span class=call-att data-testid=call-att>attachment"), Pf = /*#__PURE__*/ W("<div class=call-body>"), Ff = /*#__PURE__*/ W("<span class=tg-failed data-testid=tg-failed> · <!> failed"), If = /*#__PURE__*/ W("<div class=tool-calls>"), Lf = /*#__PURE__*/ W("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), Rf = /*#__PURE__*/ W("<span class=tg-running data-testid=tg-running> · running: "), zf = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function Bf(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var Vf = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Hf(e) {
	let t = Dt(), [n, r] = C(!1), [i] = k(() => ({
		h: e.hash,
		f: n()
	}), (n) => Ir(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = Sf();
		return Y(t.firstChild, () => e.title), Y(t, z(V, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return Cf();
			},
			children: (t) => [z(V, {
				get when() {
					return t().text;
				},
				get fallback() {
					return Tf();
				},
				get children() {
					return z(du, { get text() {
						return Bf(t().text, e.lang);
					} });
				}
			}), z(V, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = wf(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return Y(e, () => zf(new Blob([t().text]).size), n), Y(e, () => zf(t().truncated), a), o.$$click = () => r(!0), Y(o, () => i.loading ? "Loading…" : "Load full"), T(() => o.disabled = i.loading), e;
				}
			})]
		}), null), T(() => K(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var Uf = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function Wf(e) {
	return (() => {
		var t = Ef(), n = t.firstChild;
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
var Gf = (e, t) => !!t && e.status === "done" && wr.has(e.name);
function Kf(e) {
	let t = () => `c:${e.call.id}`, n = () => dn(t()), [r, i] = C(!1), a, o, s = () => [z(Hf, {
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
			children: (t) => z(Hf, {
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
				return Df();
			}
		})];
	} })];
	return (() => {
		var c = Af(), l = c.firstChild, u = l.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => fn(t(), a.open));
		var d = a;
		return typeof d == "function" ? J(d, c) : a = c, Y(u, () => e.call.name), Y(l, z(V, {
			get when() {
				return U(() => !!(e.review && e.call.status === "done"))() && e.call.change;
			},
			children: (e) => [z(Wf, {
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
				return Uf(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = jf();
					return Y(t, (() => {
						var t = U(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = Mf();
				return Y(t, () => e().name), t;
			})(), Nf()]
		}), null), Y(l, z(V, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = Of();
				return Y(t, () => e.call.status), t;
			}
		}), null), Y(c, z(V, {
			get when() {
				return n();
			},
			get children() {
				return z(V, {
					get when() {
						return Gf(e.call, e.review);
					},
					get fallback() {
						return (() => {
							var e = Pf();
							return Y(e, s), e;
						})();
					},
					get children() {
						var t = kf(), n = t.firstChild;
						n.firstChild, Y(t, z(ff, {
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
function qf(e, t) {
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
function Jf(e) {
	let t = () => !!e.sess?.agents.on() && !!pf(), n = D(() => qf(e.calls, t())), r = D(() => n().map((e) => e.key), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) });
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
					return z(Yf, {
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
							return pf();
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
function Yf(e) {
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
		var c = Lf(), l = c.firstChild, u = l.firstChild, d = u.firstChild;
		u.nextSibling, c.addEventListener("toggle", () => fn(t(), s.open));
		var f = s;
		return typeof f == "function" ? J(f, c) : s = c, Y(u, () => e.calls.length, d), Y(u, () => e.calls.length === 1 ? "" : "s", null), Y(l, r, null), Y(l, z(V, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = Ff(), t = e.firstChild.nextSibling;
				return t.nextSibling, Y(e, i, t), e;
			}
		}), null), Y(l, z(V, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = Rf();
				return t.firstChild, Y(t, () => Vf(e()), null), t;
			})()
		}), null), Y(l, z(V, {
			get when() {
				return o();
			},
			children: (e) => z(Wf, {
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
				var t = If();
				return Y(t, z(B, {
					get each() {
						return e.calls;
					},
					children: (t) => z(Kf, {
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
var Xf = /*#__PURE__*/ W("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Zf = /*#__PURE__*/ W("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), Qf = /*#__PURE__*/ W("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), $f = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ep = /*#__PURE__*/ W("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), tp = /*#__PURE__*/ W("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), np = /*#__PURE__*/ W("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), rp = /*#__PURE__*/ W("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), ip = /*#__PURE__*/ W("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), ap = /*#__PURE__*/ W("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), op = /*#__PURE__*/ W("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), sp = /*#__PURE__*/ W("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), cp = (e, t) => (() => {
	var n = Xf();
	return K(n, "width", e), K(n, "height", e), Y(n, t), n;
})(), lp = (e) => cp(e.size ?? 12, Zf()), up = (e) => cp(e.size ?? 18, [Qf(), $f()]), dp = (e) => cp(e.size ?? 18, [
	Qf(),
	ep(),
	tp()
]), fp = (e) => cp(e.size ?? 18, [np(), rp()]), pp = (e) => cp(e.size ?? 16, ip()), mp = (e) => cp(e.size ?? 16, ap()), hp = (e) => cp(e.size ?? 20, op()), gp = (e) => cp(e.size ?? 20, sp()), _p = /* @__PURE__ */ new Map(), vp = /* @__PURE__ */ new Set(), yp = /* @__PURE__ */ new Map(), bp = 0;
function xp(e, t) {
	let n = URL.createObjectURL(t);
	for (_p.set(e, {
		url: n,
		blob: t
	}); _p.size > 24;) {
		let [e, t] = _p.entries().next().value;
		_p.delete(e), URL.revokeObjectURL(t.url);
	}
	return {
		state: "ready",
		url: n,
		blob: t
	};
}
function Sp(e) {
	if (vp.has(e)) return { state: "missing" };
	let t = _p.get(e);
	if (t) return _p.delete(e), _p.set(e, t), {
		state: "ready",
		...t
	};
}
function Cp(e, t) {
	let n = Sp(t);
	if (n) return Promise.resolve(n);
	let r = yp.get(t);
	if (r) return r;
	let i = bp, a = e.fetch(`attachments/${t}`).then(async (e) => {
		if (e.status === 404) return i === bp && vp.add(t), { state: "missing" };
		if (!e.ok) throw Error(`attachment ${e.status}`);
		let n = await e.blob();
		return i === bp ? xp(t, n) : {
			state: "ready",
			url: URL.createObjectURL(n),
			blob: n
		};
	}).finally(() => {
		yp.get(t) === a && yp.delete(t);
	});
	return yp.set(t, a), a;
}
function wp() {
	bp++;
	for (let e of _p.values()) URL.revokeObjectURL(e.url);
	_p.clear(), vp.clear(), yp.clear();
}
// src/web/conversation/attachments/names.ts
function Tp(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var Ep = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function Dp(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var Op = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${Tp(e.size)}`, kp = {
	k: 1,
	x: 0,
	y: 0
}, Ap = 2.5, jp = 300, Mp = 30, Np = 10, Pp = 60, Fp = 120, Ip = .6, Lp = 1.01;
function Rp(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function zp(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function Bp(e) {
	let t = { ...kp }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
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
		t = i ? Rp(n, i, l()) : { ...kp }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > Lp, m = (o) => {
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
			d(zp(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > Np && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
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
			} : null, p() || d(kp, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= Np && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > Pp && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > Ip;
			if (c = 0, f > Fp || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < jp && Math.hypot(n.clientX - o.x, n.clientY - o.y) < Mp ? (clearTimeout(s), o = null, p() ? d(kp, !0) : d(zp(t, Ap, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, jp));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(kp);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var Vp = /*#__PURE__*/ W("<span class=att-v-count data-testid=att-viewer-count> / "), Hp = /*#__PURE__*/ W("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), Up = /*#__PURE__*/ W("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), Wp = /*#__PURE__*/ W("<div class=att-text-box>"), Gp = /*#__PURE__*/ W("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), Kp = /*#__PURE__*/ W("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), qp = /*#__PURE__*/ W("<div class=att-v-note>Loading…"), Jp = /*#__PURE__*/ W("<img class=att-v-img data-testid=att-viewer-img>"), Yp = /*#__PURE__*/ W("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), Xp = /*#__PURE__*/ W("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), Zp = /*#__PURE__*/ W("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), Qp = /*#__PURE__*/ W("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), $p = /*#__PURE__*/ W("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), em = /*#__PURE__*/ W("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), tm = /*#__PURE__*/ W("<div class=att-stage data-testid=att-viewer-stage>"), nm = 262144, [rm, im] = C(null), am, om = null, sm = "", cm = 0;
async function lm(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !am ? { state: "missing" } : Cp(am, e.id);
}
var um = 6e4;
async function dm(e) {
	am = e.transport;
	let { item: t } = e;
	if (t.kind === "pdf") return ur() ? gm(t, e.opener) : fm(t);
	if (rm() || (om = e.opener ?? document.activeElement, sm = t.id ?? "", cm = window.scrollY), t.kind === "text") im({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t];
		im({
			mode: "image",
			items: n,
			index: Math.max(0, n.findIndex((e) => e === t || !!t.id && e.id === t.id))
		});
	}
	return gn(!0), "ok";
}
async function fm(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), um), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Sp(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await lm(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var pm = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), mm = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function hm(e, t) {
	let n = pm(e, t);
	if (!mm(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function gm(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Sp(e.id)) : void 0);
	if (!n) {
		let t = await lm(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await hm(e, n) === "shared" || (rm() || (om = t ?? document.activeElement, sm = e.id ?? "", cm = window.scrollY), im({
		mode: "pdf",
		item: e,
		blob: n
	}), gn(!0)), "ok";
}
function _m() {
	if (!rm()) return;
	im(null), gn(!1), Math.abs(window.scrollY - cm) > 1 && window.scrollTo({
		top: cm,
		behavior: "instant"
	});
	let e = om;
	!e?.isConnected && sm && (e = Z().querySelector(`[data-att-id="${sm}"]`)), om = null, e?.focus({ preventScroll: !0 });
}
function vm(e) {
	let t = rm();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && im({
		...t,
		index: n
	});
}
var ym = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), bm = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), xm = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function Sm() {
	let e, t = (t) => {
		if (rm() && !t.isComposing) {
			if (t.key === "Escape") _m();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) vm(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) vm(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(xm)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (bm.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		ym(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	E(() => {
		rm() && (addEventListener("keydown", t, !0), P(() => removeEventListener("keydown", t, !0)));
	}), E(() => {
		if (!rm()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), P(() => document.removeEventListener("focusin", t));
	}), P(() => _m());
	let r = () => {
		let e = rm();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = k(r, (e) => {
		let t = rm();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : lm(e).catch(() => ({ state: "missing" }));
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
		let e = rm(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, nm).text(),
		more: e.size > nm
	})), l = () => ur(), [u, d] = C(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	P(() => clearTimeout(f)), E(M(rm, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && _m();
	};
	return z(V, {
		get when() {
			return rm();
		},
		children: (t) => z(yt, {
			get mount() {
				return Z();
			},
			get children() {
				var a = Gp(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, J((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), Y(f, () => r()?.name), Y(o, z(V, {
					get when() {
						return U(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = Vp();
						return Y(e, () => t().index + 1, e.firstChild), Y(e, () => t().items.length, null), e;
					}
				}), p), Y(p, () => Tp(r()?.size ?? 0)), Y(o, z(V, {
					get when() {
						return s();
					},
					get children() {
						var e = Hp(), t = e.firstChild;
						return Y(e, z(mp, {}), t), T((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && K(e, "href", t.e = n), i !== t.t && K(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = _m, Y(g, z(pp, {})), Y(a, z(Be, { get children() {
					return [
						z(H, {
							get when() {
								return U(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => z(Cm, {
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
												var e = Kp();
												return e.$$click = () => vm(-1), Y(e, z(hp, {})), T(() => e.disabled = t().index === 0), e;
											}
										}),
										z(Be, { get children() {
											return [
												z(H, {
													get when() {
														return U(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return qp();
													}
												}),
												z(H, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return Up();
													}
												}),
												z(H, {
													get when() {
														return s();
													},
													get children() {
														var e = Jp();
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
												var e = Yp();
												return e.$$click = () => vm(1), Y(e, z(gp, {})), T(() => e.disabled = t().index === t().items.length - 1), e;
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
								var t = Qp(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return Y(t, z(dp, { size: 48 }), n), Y(n, () => e().item.name), Y(r, () => Tp(e().blob.size), null), Y(i, z(V, {
									get when() {
										return mm(pm(e().item, e().blob));
									},
									get children() {
										var t = Xp();
										return t.$$click = () => void hm(e().item, e().blob).then((e) => {
											e === "shared" && _m();
										}), t;
									}
								}), null), Y(i, z(V, {
									get when() {
										return s();
									},
									get children() {
										var t = Zp(), n = t.firstChild;
										return Y(t, z(mp, {}), n), T((n) => {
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
								var e = Wp();
								return Y(e, z(Be, {
									get fallback() {
										return qp();
									},
									get children() {
										return [z(H, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return Up();
											}
										}), z(H, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = $p();
												return Y(t, () => e().text), t;
											})(), z(V, {
												get when() {
													return e().more;
												},
												get children() {
													var e = em(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return Y(e, () => Tp(nm), t), T((e) => {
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
function Cm(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return N(() => {
		if (!e.phone) return;
		let a = Bp({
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
			step: vm,
			dismiss: _m,
			tap: e.onTap,
			reducedMotion: r
		});
		E(M(() => e.index, () => a.reset(), { defer: !0 })), P(() => a.dispose());
	}), (() => {
		var n = tm(), r = t;
		return typeof r == "function" ? J(r, n) : t = n, Y(n, () => e.children), T(() => K(n, "data-zoom", kp.k.toFixed(2))), n;
	})();
}
G(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var wm = /*#__PURE__*/ W("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), Tm = /*#__PURE__*/ W("<img alt>"), Em = /*#__PURE__*/ W("<button type=button role=listitem class=att-tile>"), Dm = /*#__PURE__*/ W("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), Om = /*#__PURE__*/ W("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function km(e) {
	let [t, n] = C(Sp(e.a.id) ?? "loading");
	N(() => {
		t() === "loading" && Cp(e.transport, e.a.id).then(n, () => n("error"));
	});
	let r = () => {
		let e = t();
		return typeof e == "object" && e.state === "missing";
	}, i = () => {
		let e = t();
		return typeof e == "object" && e.state === "ready" ? e.url : "";
	}, a, o = () => {
		r() || dm({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	};
	return (() => {
		var n = Em();
		n.$$click = o;
		var s = a;
		return typeof s == "function" ? J(s, n) : a = n, Y(n, z(Be, { get children() {
			return [z(H, {
				get when() {
					return r();
				},
				get children() {
					var t = wm(), n = t.firstChild;
					return Y(t, z(fp, {}), n), Y(n, () => e.a.name), t;
				}
			}), z(H, {
				get when() {
					return i();
				},
				get children() {
					var e = Tm();
					return K(e, "draggable", !1), T(() => K(e, "src", i())), e;
				}
			})];
		} })), T((i) => {
			var a = !!r(), o = t() === "loading", s = r() ? "att-missing" : "att-tile", c = e.a.id, l = r() || void 0, u = r() ? `${e.a.name}, no longer available` : Op(e.a), d = r() ? `${e.a.name} is no longer available` : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), s !== i.a && K(n, "data-testid", i.a = s), c !== i.o && K(n, "data-att-id", i.o = c), l !== i.i && K(n, "aria-disabled", i.i = l), u !== i.n && K(n, "aria-label", i.n = u), d !== i.s && K(n, "title", i.s = d), i;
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
function Am(e) {
	let [t, n] = C(!1), [r, i] = C(!1), a, o = () => {
		t() || r() || (i(!0), dm({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => Dp(e.a.name);
	return (() => {
		var n = Dm(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? J(d, n) : a = n, Y(r, (() => {
			var t = U(() => e.a.kind === "pdf");
			return () => t() ? z(dp, {}) : z(up, {});
		})()), Y(c, () => s().head), Y(l, () => s().tail), Y(u, (() => {
			var n = U(() => !!t());
			return () => n() ? "No longer available" : `${Ep(e.a)} · ${Tp(e.a.size)}`;
		})()), T((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${Op(e.a)}${e.a.kind === "pdf" ? ur() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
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
function jm(e) {
	let t = Dt(), n = () => e.attachments.filter((e) => e.kind === "image");
	return z(V, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = Om();
			return Y(r, z(B, {
				get each() {
					return e.attachments;
				},
				children: (e) => e.kind === "image" ? z(km, {
					a: e,
					images: n,
					transport: t
				}) : z(Am, {
					a: e,
					transport: t
				})
			})), r;
		}
	});
}
G(["click"]);
// src/web/conversation/review/TurnChanges.tsx
var Mm = /*#__PURE__*/ W("<li><button type=button class=\"tc-path tc-more\"data-testid=tc-more>+<!> more"), Nm = /*#__PURE__*/ W("<div class=turn-changes data-testid=turn-changes><button type=button class=tc-open data-testid=tc-open title=\"Review this turn's changes\"><span class=tc-icon aria-hidden=true>±</span><span data-testid=tc-summary> file<!> changed</span></button><ul class=tc-files aria-label=\"Changed files\">"), Pm = /*#__PURE__*/ W("<span class=add>+"), Fm = /*#__PURE__*/ W("<span class=del>−"), Im = /*#__PURE__*/ W("<span class=tc-edits aria-hidden=true>in <!> edit"), Lm = /*#__PURE__*/ W("<li><button type=button class=tc-path data-testid=tc-path>"), Rm = 6, zm = (e) => e.toLocaleString("en-US");
function Bm(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e.items) if (i.kind === "tools") for (let e of i.calls) e.change && (t += e.change.add, n += e.change.del, r++);
	return r ? {
		add: t,
		del: n,
		edits: r
	} : null;
}
function Vm(e) {
	let t = () => e.session.state.index?.meta?.workspace, n = D(() => (e.session.state.index?.files ?? []).filter((t) => t.turns.includes(e.n)).map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), r = D(() => Bm(e.turn), void 0, { equals: (e, t) => e?.add === t?.add && e?.del === t?.del && e?.edits === t?.edits }), i = () => `t:${e.n}`, a = () => {
		let e = n().length, t = r(), i = `${e} file${e === 1 ? "" : "s"} changed`;
		return t ? `${i}, ${t.add} line${t.add === 1 ? "" : "s"} added and ${t.del} removed in ${t.edits} edit${t.edits === 1 ? "" : "s"}: review the changes` : `${i}: review the changes`;
	};
	return z(V, {
		get when() {
			return U(() => !!bi(e.session.state))() && n().length;
		},
		get children() {
			var e = Nm(), o = e.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling;
			l.nextSibling;
			var u = o.nextSibling;
			return o.$$click = () => xi({ scope: i() }), Y(s, () => n().length, c), Y(s, () => n().length === 1 ? "" : "s", l), Y(s, z(V, {
				get when() {
					return r();
				},
				children: (e) => [
					" ",
					(() => {
						var t = Pm();
						return t.firstChild, Y(t, () => zm(e().add), null), t;
					})(),
					" ",
					(() => {
						var t = Fm();
						return t.firstChild, Y(t, () => zm(e().del), null), t;
					})()
				]
			}), null), Y(o, z(V, {
				get when() {
					return r();
				},
				children: (e) => (() => {
					var t = Im(), n = t.firstChild.nextSibling;
					return n.nextSibling, Y(t, () => e().edits, n), Y(t, () => e().edits === 1 ? "" : "s", null), t;
				})()
			}), null), Y(u, z(B, {
				get each() {
					return n().slice(0, Rm);
				},
				children: (e) => (() => {
					var n = Lm(), r = n.firstChild;
					return r.$$click = () => xi({
						scope: i(),
						path: e
					}), K(r, "title", e), Y(r, () => Sr(t(), e)), T(() => K(r, "aria-label", `Review ${Sr(t(), e)}`)), n;
				})()
			}), null), Y(u, z(V, {
				get when() {
					return n().length > Rm;
				},
				get children() {
					var e = Mm(), t = e.firstChild, r = t.firstChild.nextSibling;
					return r.nextSibling, t.$$click = () => xi({ scope: i() }), Y(t, () => n().length - Rm, r), e;
				}
			}), null), T(() => K(o, "aria-label", a())), e;
		}
	});
}
G(["click"]);
// src/web/conversation/agents/format.ts
var Hm = (e) => String(e).padStart(2, "0");
function Um(e) {
	let t = Math.max(0, Math.floor((Number.isFinite(e) ? e : 0) / 1e3));
	if (t < 60) return `${t}s`;
	let n = Math.floor(t / 60);
	return n < 60 ? `${n}m ${Hm(t % 60)}s` : `${Math.floor(n / 60)}h ${Hm(n % 60)}m`;
}
function Wm(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
	if (t < 60) return n(t, "second");
	let r = Math.floor(t / 60);
	return r < 60 ? t % 60 ? `${n(r, "minute")} ${n(t % 60, "second")}` : n(r, "minute") : r % 60 ? `${n(Math.floor(r / 60), "hour")} ${n(r % 60, "minute")}` : n(Math.floor(r / 60), "hour");
}
var Gm = (e) => e.charAt(0).toUpperCase() + e.slice(1);
function Km(e) {
	if (!e) return "";
	let t = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(?:\[.*\])?$/.exec(e);
	if (t) return `${Gm(t[1])} ${t[2]}${t[3] ? `.${t[3]}` : ""}`;
	let n = /^claude-(\d+)(?:-(\d))?-([a-z]+)(?:-\d{8})?$/.exec(e);
	return n ? `${Gm(n[3])} ${n[1]}${n[2] ? `.${n[2]}` : ""}` : /^[a-z]+$/.test(e) ? Gm(e) : e;
}
var qm = {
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
}, Jm = (e) => e === "SendMessage" ? "Message to" : "Agent";
function Ym(e) {
	let t = [
		`${e.word ?? "Agent"} ${e.type}`.trim(),
		e.description,
		e.status
	].filter(Boolean);
	return e.durationMs !== void 0 && e.durationMs >= 0 && t.push(Wm(e.durationMs)), t.join(", ");
}
function Xm(e) {
	if (!e) return [];
	let t = [];
	return e.kind === "teammate" ? t.push("teammate") : e.kind === "workflow" ? t.push("workflow") : e.background && t.push("background"), t;
}
var Zm = (e, t = 80) => {
	let n = (e.split("\n").find((e) => e.trim()) ?? "").trim();
	return n.length > t ? `${n.slice(0, t - 1)}…` : n;
};
// src/web/conversation/agents/status.ts
function Qm(e, t) {
	if (!e) {
		let e = t?.status === "failed" ? qm.failed : t?.status === "running" ? qm.running : qm.unknown;
		return {
			...e,
			ticking: !1,
			status: e.word
		};
	}
	let n = qm[e.status] ?? qm.unknown, r = {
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
			durationMs: $m(e)
		};
		default: return {
			...r,
			ticking: !1
		};
	}
}
function $m(e) {
	return e.endedAt !== void 0 && Number.isFinite(e.endedAt) && Number.isFinite(e.startedAt) ? Math.max(0, e.endedAt - e.startedAt) : e.durationMs;
}
function eh(e, t) {
	return e.ticking && e.since !== void 0 ? Um(t - e.since) : e.durationMs === void 0 ? "" : Um(e.durationMs);
}
// src/web/conversation/agents/NoticePrompt.tsx
var th = /*#__PURE__*/ W("<span class=ag-notice-mark data-testid=agent-notice-mark role=img aria-label=\"agent notice\"title=\"Agent notice\">⚇"), nh = /*#__PURE__*/ W("<button type=button class=\"ag-act ag-np-open\"data-testid=notice-open>Open agent"), rh = /*#__PURE__*/ W("<div class=\"user-prompt ag-notice\"data-testid=notice-prompt><div class=ag-np-line><span class=\"ag-np-label prompt-text\"data-testid=notice-label>"), ih = /*#__PURE__*/ W("<span class=ag-np-time data-testid=notice-time>");
function ah() {
	return th();
}
var oh = {
	completed: "finished",
	failed: "failed",
	stopped: "was stopped"
};
function sh(e) {
	let t = () => e.turn?.notice?.agent ?? e.entry.agent, n = () => e.session.agents.on() ? e.session.agents.summary(t()) : void 0, r = () => e.turn?.prompt || e.entry.prompt, i = () => e.turn?.notice?.text, a = () => e.turn?.notice?.status, o = () => {
		let e = n(), t = e ? $m(e) : void 0;
		return t !== void 0 && a() ? Um(t) : "";
	}, s = !1, c = () => {
		s || (s = !0, e.onSettled());
	};
	return E(() => {
		e.turn && !i() && c();
	}), (() => {
		var n = rh(), s = n.firstChild, l = s.firstChild;
		return Y(s, z(ah, {}), l), Y(l, r), Y(s, z(V, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = ih();
				return Y(t, e), T(() => K(t, "title", a() ? `It ${oh[a()]} after ${e()}` : void 0)), t;
			})()
		}), null), Y(s, z(V, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				var e = nh();
				return e.$$click = (e) => Ua(t(), e.currentTarget), e;
			}
		}), null), Y(n, z(V, {
			get when() {
				return i();
			},
			children: (t) => z(vh, {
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
var ch = /*#__PURE__*/ W("<button type=button class=prompt-more data-testid=prompt-more>"), lh = /*#__PURE__*/ W("<div><div class=prompt-body>"), uh = /*#__PURE__*/ W("<div class=prompt-text>"), dh = /*#__PURE__*/ W("<span class=att-count data-testid=att-count role=img>"), fh = /*#__PURE__*/ W("<div class=assistant-msg>"), ph = /*#__PURE__*/ W("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), mh = /*#__PURE__*/ W("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), hh = /*#__PURE__*/ W("<div class=turn-items>"), gh = /* @__PURE__ */ new Set();
function _h(e) {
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
function vh(e) {
	let [t, n] = C(null), [r, i] = C(gh.has(e.key)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(_h(a));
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
		t ? gh.add(e.key) : gh.delete(e.key), i(t);
	};
	return (() => {
		var n = lh(), i = n.firstChild, o = a;
		return typeof o == "function" ? J(o, i) : a = i, Y(i, z(V, {
			get when() {
				return e.md !== void 0;
			},
			get fallback() {
				return (() => {
					var t = uh();
					return Y(t, () => e.fallback), t;
				})();
			},
			get children() {
				return z(du, {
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
				var e = ch();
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
function yh(e) {
	return z(vh, {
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
			return z(V, {
				get when() {
					return e.turn?.attachments;
				},
				children: (e) => z(jm, { get attachments() {
					return e();
				} })
			});
		}
	});
}
function bh(e) {
	return z(V, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = dh();
			return Y(t, z(lp, {}), null), Y(t, (() => {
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
function xh(e) {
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
							var n = fh();
							return Y(n, z(du, {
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
							return z(Jf, {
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
function Sh(e) {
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
	let u = () => bi(e.session.state) ? {
		n: e.entry.n,
		rev: e.entry.sealed ? e.entry.rev : void 0,
		workspace: e.session.state.index?.meta?.workspace
	} : void 0;
	return [
		(() => {
			var t = ph(), n = t.firstChild, r = n.nextSibling;
			return q(t, "click", e.onBar, !0), Y(n, () => e.entry.n), Y(t, z(V, {
				get when() {
					return e.entry.agent;
				},
				get children() {
					return z(ah, {});
				}
			}), r), Y(r, () => e.entry.prompt), Y(t, z(bh, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		z(V, {
			get when() {
				return e.entry.agent || n()?.notice;
			},
			get fallback() {
				return z(yh, {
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
				return z(sh, {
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
			var t = hh();
			return Y(t, z(V, {
				get when() {
					return !n();
				},
				get children() {
					var e = mh();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), Y(t, z(xh, {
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
			children: (t) => z(Vm, {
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
var Ch = /*#__PURE__*/ W("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), wh = /*#__PURE__*/ W("<button type=button class=new-pill data-testid=new-pill>"), Th = /*#__PURE__*/ W("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), Eh = /*#__PURE__*/ W("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), Dh = /*#__PURE__*/ W("<div class=status-msg>No messages yet."), Oh = /*#__PURE__*/ W("<main id=content data-testid=conversation>"), kh = /*#__PURE__*/ W("<div class=status-msg>");
function Ah(e) {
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
		var n = Ch(), o = n.firstChild, d = s;
		typeof d == "function" ? J(d, n) : s = n, K(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? J(f, o) : c = o, Y(n, z(V, {
			get when() {
				return t();
			},
			get children() {
				return z(Sh, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => Qn(l, { align: "start" })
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
function jh() {
	let e = sr(), t = () => !Sn() && (On() > 0 || e() === "phone");
	return (() => {
		var e = wh();
		return e.$$click = () => $n(), Y(e, z(V, {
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
function Mh() {
	return (() => {
		var e = Th(), t = e.firstChild.nextSibling;
		return t.nextSibling, Y(e, wn, t), Y(e, En, null), T(() => e.classList.toggle("shown", En() > 0)), e;
	})();
}
function Nh(e) {
	return z(V, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return Eh();
		}
	});
}
function Ph(e) {
	let t = Yi(e.session);
	return P(() => t.dispose()), N(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!Sn() && e.added > 0 && kn((t) => t + e.added);
	}), E(M(Sn, () => t.scheduleHash(), { defer: !0 })), E(() => {
		document.documentElement.dataset.currentTurn = String(wn());
	}), window.__list = { ctrl: t }, [
		z(B, {
			get each() {
				return e.turns;
			},
			children: (n) => z(Ah, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		z(Nh, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return Dh();
			}
		})
	];
}
function Fh(e) {
	return [
		(() => {
			var t = Oh();
			return Y(t, z(V, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = kh();
						return Y(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => z(Ih, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		z(jh, {}),
		z(Mh, {})
	];
}
function Ih(e) {
	return z(V, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return Dh();
		},
		get children() {
			return z(Ph, {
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
var Lh = /*#__PURE__*/ W("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Rh = /*#__PURE__*/ W("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function zh(e) {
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
			var n = Lh(), r = n.firstChild, i = t;
			return typeof i == "function" ? J(i, r) : t = r, Y(r, z(B, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Rh(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Qn(e.n, { align: "start" }), ur() && on(!1);
					}, Y(r, () => e.n), Y(n, z(V, {
						get when() {
							return e.agent;
						},
						get children() {
							return z(ah, {});
						}
					}), i), Y(i, () => e.prompt), Y(n, z(bh, { get n() {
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
// src/web/conversation/search/SearchBar.tsx
var Bh = /*#__PURE__*/ W("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Vh = /*#__PURE__*/ W("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), Hh = /*#__PURE__*/ W("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), Uh = /*#__PURE__*/ W("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), Wh = /*#__PURE__*/ W("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), Gh = /*#__PURE__*/ W("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), Kh = /*#__PURE__*/ W("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), qh = /*#__PURE__*/ W("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), Jh = /*#__PURE__*/ W("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), Yh = /*#__PURE__*/ W("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), Xh = /*#__PURE__*/ W("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), Zh = /*#__PURE__*/ W("<div class=search-note data-testid=search-agents-note>Agents' steps are not searched."), Qh = /*#__PURE__*/ W("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), $h = /*#__PURE__*/ W("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), eg = /*#__PURE__*/ W("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), tg = (e) => (() => {
	var t = Bh();
	return Y(t, e), t;
})(), ng = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => tg([Vh(), Hh()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => tg(Uh())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => tg(Wh())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => tg([
			Gh(),
			Kh(),
			qh()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => tg([
			Jh(),
			Yh(),
			Xh()
		])
	}
], rg = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function ig() {
	let e, [t, n] = C(null);
	E(M(Co, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), E(M(bn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: _o() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: rg,
		focus: _o() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), ko();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), To(_o() === "all" ? "turn" : "all");
				return;
			}
			let t = ng.find((t) => t.code === e.code);
			t && (e.preventDefault(), Eo(t.kind));
		}
	}, o = () => {
		let e = xo();
		return ho().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return z(V, {
		get when() {
			return bn();
		},
		get children() {
			var s = Qh(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, Y(l, z(dc, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), os(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => go(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? J(y, u) : e = u, Y(d, o), f.$$click = () => void os(-1), p.$$click = () => void os(1), q(m, "click", ko, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				To(e.currentTarget.checked ? "all" : "turn"), i();
			}), Y(v, z(B, {
				each: ng,
				children: (e) => (() => {
					var t = $h(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						Eo(e.kind), r(e);
					}), Y(t, () => e.icon(), i), Y(i, () => e.label), Y(a, () => e.key, null), T(() => K(n, "data-testid", `search-kind-${e.kind}`)), T(() => n.checked = yo()[e.kind]), t;
				})()
			})), Y(s, z(V, {
				get when() {
					return Do();
				},
				get children() {
					return Zh();
				}
			}), null), Y(s, z(V, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = eg(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return Y(r, () => e().title), Y(n, () => e().text, null), T(() => K(i, "data-focus", e().focus)), t;
				})()
			}), null), T((e) => {
				var t = _o() === "all" ? "Search all turns…" : "Search this turn…", n = xo().turns ? `${xo().turns} turn${xo().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && K(u, "placeholder", e.e = t), n !== e.t && K(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), T(() => u.value = ho()), T(() => _.checked = _o() === "all"), s;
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
var ag = 2048, og = .85;
function sg(e, t, n = ag) {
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
var cg = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, lg = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(cg(e.name)), ug = (e) => !lg(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(cg(e.name))), dg = (e) => e.type === "image/png" || !e.type && cg(e.name) === "png";
function fg(e, t) {
	return dg(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function pg(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var mg = (e) => String(e).padStart(2, "0"), hg = (e, t) => `Pasted image ${mg(e.getHours())}.${mg(e.getMinutes())}.${mg(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function gg(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function _g(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function vg(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var yg = (e) => {
	e.width = 0, e.height = 0;
};
async function bg(e, t = e.name) {
	if (lg(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || cg(t) === "gif" ? { thumb: e } : {}
	};
	if (!ug(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await gg(e);
		let { img: i } = n, { width: a, height: o } = sg(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = fg(e);
		if (l === "image/png") {
			let t = vg(s, a, o, !1), n = await _g(t, "image/png");
			yg(t), l = fg(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = vg(s, a, o, !0);
			c = await _g(e, "image/jpeg", og), yg(e);
		}
		let u = sg(a, o, 192), d = vg(s, u.width, u.height, !0), f = await _g(d, "image/jpeg", .8).catch(() => void 0);
		return yg(d), {
			blob: c,
			name: pg(t, l),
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
var xg = [1e3, 3e3], Sg = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, Cg = "the viewer couldn't be reached", wg = "attaching isn't available here";
function Tg(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: wg,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && Sg[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var Eg = (e) => e instanceof DOMException && e.name === "AbortError", Dg = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function Og(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: wg,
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
			a = Tg(i.status, o);
		} catch (e) {
			if (Eg(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: Cg,
				retryable: !0
			};
		}
		if (!a.retryable || i >= xg.length) return a;
		try {
			await Dg(xg[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var kg = 8e3, Ag = {
	prepare: bg,
	upload: Og,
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
}, [jg, Mg] = Xt({ chips: [] }), Ng = () => jg.chips, [Pg, Fg] = C([]), [Ig, Lg] = C(""), [Rg, zg] = C(!1), [Bg, Vg] = C(null), [Hg, Ug] = C(!1), Wg = /* @__PURE__ */ new Map(), Gg, Kg, qg = 0, Jg = !1, Yg;
function Xg(e) {
	e && !Bg() && Vg(e);
}
var Zg = () => {
	let e = Bg();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, Qg = () => Hg() && Zg() && !Rg(), $g = () => jg.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), e_ = () => jg.chips.length, t_ = () => jg.chips.some((e) => e.state === "preparing" || e.state === "uploading"), n_ = () => jg.chips.some((e) => e.state === "failed"), r_ = !1;
function i_(e) {
	r_ = !r_, Lg(r_ ? e : `${e}\u00a0`);
}
var a_ = (e, t) => Mg("chips", (t) => t.key === e, t), o_ = (e) => jg.chips.find((t) => t.key === e), s_ = () => Kg ? `mdp:att:${Kg}` : void 0;
function c_() {
	let e = s_(), t = Ag.storage();
	if (!e || !t) return;
	let n = jg.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function l_(e) {
	clearTimeout(Yg), Fg(e), e.length && (Yg = setTimeout(() => Fg([]), kg));
}
var u_ = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, d_ = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), f_ = /* @__PURE__ */ new Set([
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
]), p_ = /* @__PURE__ */ new Set([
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
]), m_ = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), h_ = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function g_(e) {
	let t = u_(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || m_.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || h_.has(t)) return "audio can't be attached";
	if (d_.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (f_.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (p_.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !ug(e)) return "larger than the 20 MB limit";
}
var __ = (e) => ug(e) || e.type === "image/gif" || u_(e.name) === "gif" ? "image" : e.type === "application/pdf" || u_(e.name) === "pdf" ? "pdf" : "text";
function v_(e, t = {}) {
	if (!Qg()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - jg.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = g_(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++qg}`, l = t.pasted && (s.type.startsWith("image/") || ug(s)) ? hg(Ag.now(), s.type) : s.name || "file";
		Wg.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: __(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), A(() => {
		o.length && Mg("chips", (e) => [...e, ...o]), (n.length || a) && l_(n);
	}), o.length && i_(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), y_(), a;
}
function y_() {
	if (!Gg) return;
	if (!Jg) {
		let e = jg.chips.find((e) => e.state === "preparing" && Wg.get(e.key)?.file);
		e && b_(e.key);
	}
	let e = [...Wg.values()].filter((e) => e.running).length;
	for (let t of jg.chips) {
		if (e >= 3) break;
		let n = Wg.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (x_(t.key), e++);
	}
}
async function b_(e) {
	let t = Wg.get(e), n = o_(e);
	if (!t?.file || !n) return;
	Jg = !0;
	let r = t.file, i;
	try {
		i = await Ag.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (Jg = !1, Wg.get(e) !== t) y_();
	else {
		if (t.file = void 0, i.blob.size > 20971520) C_(e), l_([...Pg(), `${n.name} — larger than the 20 MB limit`]), i_(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			a_(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: Ag.objectUrl(i.thumb) } : {}
			});
		}
		y_();
	}
}
async function x_(e) {
	let t = Wg.get(e), n = o_(e);
	if (!t?.prep || !n || !Gg) return;
	t.running = !0, t.ctrl = new AbortController(), a_(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await Ag.upload(Gg, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			Wg.get(e) === t && a_(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			Wg.get(e) === t && a_(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, Wg.get(e) !== t || "aborted" in r) {
		y_();
		return;
	}
	let i = o_(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, a_(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), c_(), i_(`${n.name} uploaded`), n.kind === "image" && !o_(e)?.thumb && T_(e, n.id);
	} else r.unavailable && zg(!0), r.retryable || (t.prep = void 0), a_(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), i_(`${i} failed: ${r.reason}`);
	y_();
}
function S_(e) {
	let t = o_(e), n = Wg.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !Rg() && (a_(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), i_(`${t.name} retrying`), y_());
}
function C_(e) {
	let t = o_(e);
	return Wg.get(e)?.ctrl?.abort(), Wg.delete(e), t?.thumb && Ag.revoke(t.thumb), Mg("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function w_(e) {
	let t = C_(e);
	t && (c_(), i_(`${t.name} removed`), y_());
}
async function T_(e, t, n = !1) {
	if (Gg) try {
		let r = await Gg.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && o_(e) && (C_(e), c_());
			return;
		}
		if (!r.ok) return;
		let i = o_(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		o_(e) && !o_(e).thumb && a_(e, { thumb: Ag.objectUrl(a) });
	} catch {}
}
function E_(e, t = !1) {
	let n = 10 - jg.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !jg.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++qg}`;
		return Wg.set(t, {}), {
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
		Mg("chips", (e) => [...e, ...r]), c_();
		for (let e of r) (t || e.kind === "image") && T_(e.key, e.att.id, t);
	}
}
function D_() {
	let e = s_(), t = Ag.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && E_(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function O_(e, t) {
	Ug(typeof t.upload == "function"), (Kg !== e || Gg !== t) && (Kg !== void 0 && A_(), Kg = e, Gg = t, D_());
}
function k_() {
	A(() => {
		for (let e of [...jg.chips]) C_(e.key);
	}), c_();
}
function A_() {
	for (let e of Wg.values()) e.ctrl?.abort();
	for (let e of jg.chips) e.thumb && Ag.revoke(e.thumb);
	Wg.clear(), clearTimeout(Yg), A(() => {
		Mg("chips", []), Fg([]), Lg(""), zg(!1), Vg(null), Ug(!1);
	}), Gg = void 0, Kg = void 0, Jg = !1;
}
function j_(e) {
	return e.state === "uploading" ? `uploading ${M_(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var M_ = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, [N_, P_] = C(""), [F_, I_] = C(!1), [L_, R_] = C(!1), [z_, B_] = C(null), [V_, H_] = C(null), [U_, W_] = C(!1), [G_, K_] = C([]), q_ = (e) => {
	K_((t) => t.filter((t) => t.id !== e));
}, J_, Y_, X_ = 0, Z_ = "", Q_ = null, $_, e1 = (e) => {
	$_ = e;
}, t1 = (e, t = {}) => Y_.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), n1 = () => !o1() && !!J_?.state.prompt?.reachable, r1 = () => !!J_?.state.prompt?.ops.steer, i1;
function a1(e, t) {
	J_ = e, Y_ = t, i1?.(), i1 = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && e_() ? n.length : 0;
		A(() => {
			K_((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !N_().trim() && (P_(e.text), R_(!1)), n.length && !r && E_(n);
		});
	}), e.onDraft((e) => {
		s1(!1), z_() || Q_ !== null || (F_() ? e.rev <= X_ || (e.text === N_() ? (X_ = e.rev, Z_ = e.text, R_(!1)) : R_(!0)) : e.rev >= X_ && A(() => {
			X_ = e.rev, Z_ = e.text, P_(e.text), R_(!1);
		}));
	});
}
var [o1, s1] = C(!1);
function c1(e) {
	return e === 404 && (s1(!0), !0);
}
async function l1() {
	if (!J_) return;
	let e;
	try {
		e = await t1("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		c1(e.status);
		return;
	}
	let t = await e.json();
	z_() || A(() => {
		N_() === Z_ ? (X_ = t.rev, Z_ = t.text, P_(t.text), R_(!1)) : t.text === Z_ ? X_ = t.rev : R_(!0);
	});
}
async function u1(e = !1) {
	if (!J_ || U_() || z_() && !e) return;
	let t = e ? z_().mine : N_();
	if (e || t !== Z_ && Q_ !== t) {
		Q_ = t;
		try {
			let n = await t1("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? z_().rev : X_,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? A(() => {
				X_ = r.rev, Z_ = t, P_(t), B_(null), R_(!1), H_(null);
			}) : n.status === 409 ? A(() => {
				P_(t), B_({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), R_(!1);
			}) : c1(n.status) || H_(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			H_("Could not save the draft: the viewer is not reachable.");
		} finally {
			Q_ = null;
		}
	}
}
var d1 = () => u1(!0);
function f1() {
	let e = z_();
	e && A(() => {
		X_ = e.rev, Z_ = e.theirs, P_(e.theirs), B_(null), R_(!1);
	});
}
var p1 = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, m1 = (e) => e.trimStart().startsWith("/");
function h1() {
	return e_() ? n_() ? "Remove or retry the failed attachment to send" : m1(N_()) ? "Commands can't take attachments" : null : null;
}
var g1 = () => !!N_().trim() || e_() > 0, [_1, v1] = C(null);
async function y1(e) {
	if (!J_ || U_() || e === "steer" && !r1()) return;
	let t = N_(), n = e_();
	if (!t.trim() && !n || h1()) return;
	if (n && t_()) {
		v1(e);
		return;
	}
	v1(null);
	let r = $g();
	W_(!0), H_(null);
	try {
		let n = await t1("submit", {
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
		n.ok ? A(() => {
			X_ = i.rev ?? X_, Z_ = i.text ?? "", P_(Z_), B_(null), R_(!1), r.length && k_();
		}) : i.reason && i.message ? H_(String(i.message)) : H_(`${p1[i.error] ?? `Failed (${n.status})`}${i.message ? `: ${i.message}` : ""}`);
	} catch {
		H_("Could not send: the viewer is not reachable.");
	} finally {
		W_(!1);
	}
}
function b1() {
	$_?.focus();
}
function x1(e, t) {
	P_(e), $_ && ($_.value !== e && ($_.value = e), $_.setSelectionRange(t, t));
}
function S1() {
	let e = () => !!$_ && document.activeElement === $_, t = () => {
		e() && (document.hidden ? u1() : l1());
	}, n = () => {
		e() && u1();
	}, r = () => {
		e() && l1();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function C1() {
	A(() => {
		P_(""), I_(!1), R_(!1), B_(null), H_(null), W_(!1), s1(!1), K_([]), v1(null);
	}), A_(), i1?.(), i1 = void 0, J_ = void 0, Y_ = void 0, $_ = void 0, X_ = 0, Z_ = "", Q_ = null;
}
// src/web/conversation/asks/state.ts
var [w1, T1] = C(!1), [E1, D1] = C(null), [O1, k1] = C(!1), [A1, j1] = C(null), [M1, N1] = C(null), [P1, F1] = C(/* @__PURE__ */ new Set()), [I1, L1] = C(), R1, z1 = "desktop", B1 = /* @__PURE__ */ new Map(), V1 = 1500, H1 = () => (I1()?.state.asks ?? []).filter((e) => !P1().has(e.id)), U1 = () => {
	let e = H1();
	return e.find((e) => e.id === M1()) ?? e[0];
}, W1 = () => ({
	i: Math.max(0, H1().findIndex((e) => e.id === U1()?.id)),
	n: H1().length
});
function G1() {
	H1().length && (j1(null), T1(!0));
}
function K1(e) {
	return H1().some((t) => t.id === e) ? (N1(e), G1(), !0) : !1;
}
function q1() {
	T1(!1), D1(null), j1(null);
}
function J1(e) {
	let t = H1(), n = t[(t.findIndex((e) => e.id === U1()?.id) + e + t.length) % t.length];
	n && (N1(n.id), j1(null));
}
var Y1 = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function X1(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${Y1[e.by]}`;
}
function Z1(e, t, n = "desktop") {
	L1(e), z1 = n, R1 = t, E(() => {
		for (let t of e.state.asks) B1.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = w1() && U1()?.id === e.id ? B1.get(e.id) : void 0;
		B1.delete(e.id), t && e.by !== z1 ? (D1({
			ask: t,
			note: X1(e)
		}), setTimeout(() => {
			E1()?.ask.id === e.id && (D1(null), H1().length || T1(!1));
		}, V1)) : H1().length || T1(!1);
	});
	return () => {
		r(), L1(void 0), R1 = void 0, B1.clear(), T1(!1), D1(null), F1(/* @__PURE__ */ new Set()), N1(null);
	};
}
var Q1 = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function $1(e, t) {
	if (R1 && !O1()) {
		k1(!0), j1(null);
		try {
			let n = await R1.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: z1
				})
			});
			n.ok ? (F1(/* @__PURE__ */ new Set([...P1(), e.id])), H1().length === 0 ? q1() : j1(null)) : j1(Q1[n.status] ?? `Failed (${n.status}).`);
		} catch {
			j1("Could not send: the viewer is not reachable.");
		} finally {
			k1(!1);
		}
	}
}
// src/web/conversation/steps.ts
var e0 = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, t0 = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, n0 = 0, r0 = null;
function i0() {
	n0++, r0 = null;
}
var a0 = (e, t) => [...e.querySelectorAll(e0[t])], o0 = (e) => !!e && e.dataset.ready === "true";
function s0(e, t, n) {
	r0 = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (nr(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== n0 || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function c0(e, t, n) {
	let r = ++n0, i = $i() + 6, a = rr();
	if (!a) return;
	let o = Math.min(Math.max(1, wn() || 1), a), s = (e) => ea(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = ea(o);
	if (c && c.dataset.mounted === "true" && !o0(c) && await ta(() => o0(c), 3e3, () => r !== n0), r === n0) {
		if (o0(c)) {
			let e = a0(c, t), a = n > 0 ? e.find((e) => e !== r0 && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== r0 && e.getBoundingClientRect().top < i - 2);
			if (a) return s0(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = t0(e[s - 1], t);
			if (a === 0) continue;
			Qn(s, { align: "start" });
			let o = await ta(() => {
				let e = ea(s);
				return o0(e) && a0(e, t).length >= a ? e : null;
			}, 6e3, () => r !== n0);
			if (r !== n0) return;
			let c = o ?? ea(s), l = c ? a0(c, t) : [];
			if (l.length) return s0(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/shared/controls-protocol.ts
var l0 = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], u0 = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], d0 = (e) => u0.indexOf(e), f0 = (e) => e === "bypassPermissions" || e === "auto";
function p0(e, t, n, r) {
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
	let i = l0.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(d0(e), d0(t));
	return o.every((e) => d0(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var m0 = {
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
}, h0 = u0, g0 = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function _0(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: g0.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: g0.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: g0.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: g0.planOnly
	};
	let o = p0(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? g0.waiting : g0.busy
	};
}
var v0 = (e) => e == null ? "" : String(e);
function y0(e) {
	let t = v0(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var b0 = "Model and effort are saved as your default for new sessions, as in the terminal.";
function x0(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return g0.busy;
		case "confirm_required": return `${t.target ? m0[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? m0[t.target].name : "that mode"}.${t.reported ? ` The mode is ${m0[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return g0.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [S0, C0] = C(), w0, T0 = "desktop", [E0, D0] = Xt({}), [O0, k0] = C(null), A0, j0 = 8e3;
function M0(e) {
	clearTimeout(A0), k0(e), e && (A0 = setTimeout(() => k0(null), j0));
}
var N0 = () => M0(null), [P0, F0] = C(!1), [I0, L0] = C(null), [R0, z0] = C(null), B0 = () => !!I0() || !!R0();
function V0(e, t, n) {
	C0(e), w0 = t, T0 = n;
}
var H0 = () => S0()?.state.controls ?? null, U0 = () => {
	let e = H0();
	return e?.available ? e.state : void 0;
}, W0 = () => !!U0(), G0 = () => !!U0()?.turn || !!S0()?.state.index?.working, K0 = () => !!H0()?.available && G0(), q0 = 0, J0 = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++q0).toString(36)}`;
async function Y0(e, t) {
	if (!w0) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await w0.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": J0()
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
var X0 = (e) => {
	e && S0()?.applyControlsState(e);
};
async function Z0() {
	if (E0.stop || !K0()) return null;
	A(() => {
		D0("stop", !0), F0(!0);
	});
	let e = await Y0("stop", { from: T0 });
	return A(() => {
		D0("stop", void 0), e.ok ? (M0(null), e.body.result === "idle" && F0(!1)) : (F0(!1), M0({
			key: "stop",
			text: `Could not stop: ${x0(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function Q0(e, t, n) {
	let r = e.key;
	if (E0[r] !== void 0) return !1;
	t();
	let i = await Y0("controls", {
		...e,
		from: T0
	});
	return A(() => {
		i.ok ? X0(i.body.state) : X0(i.state), D0(r, void 0), i.ok ? M0(null) : M0({
			key: r,
			text: x0(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function $0(e, t = !1) {
	let n = U0()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : Q0({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => D0("mode", {
		from: n,
		to: e
	}), e);
}
var ev = (e) => Q0({
	key: "model",
	value: e
}, () => D0("model", e)), tv = (e) => Q0({
	key: "effort",
	value: e
}, () => D0("effort", e)), nv = (e) => Q0({
	key: "thinking",
	value: e
}, () => D0("thinking", e));
function rv(e, t) {
	return !W0() || e === "mode" && U0().mode.switchable === "no" ? !1 : (z0(null), L0({
		kind: e,
		anchor: t
	}), !0);
}
var iv = () => {
	L0(null);
}, av = [], ov = (e) => {
	av.push(e);
};
function sv() {
	for (let e of av) e();
	A(() => {
		D0(en({})), M0(null), F0(!1), L0(null), z0(null), C0(void 0);
	}), w0 = void 0, T0 = "desktop";
}
// src/web/conversation/data/agents.ts
var cv = { state: "unloaded" }, lv = () => {
	if (typeof document < "u") return {
		hidden: () => document.visibilityState === "hidden",
		listen(e) {
			return document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e);
		}
	};
}, uv = /* @__PURE__ */ new Set(["running", "waiting"]), dv = /* @__PURE__ */ new Set([
	"running",
	"waiting",
	"idle"
]), fv = (e) => `a/${encodeURIComponent(e)}`, pv = 0, mv = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++pv).toString(36)}`;
function hv(e, t) {
	let n = t.visibility ?? lv(), r = t.maxRuns ?? 30, [i, a] = Xt({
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
			let t = await p(fv(e));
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
			let r = await p(`${fv(e)}${n?.sealed ? `?rev=${n.rev}` : ""}`);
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
			let o = !!r?.sealed, s = await p(`${fv(e)}/r/${t}${o ? `?rev=${r.rev}` : ""}`, o ? void 0 : { cache: "no-store" });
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
				for (let t of i.order) uv.has(i.agents[t]?.status ?? "") && e++;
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
			}), () => i.index[e()] ?? cv;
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
			}), () => i.runs[O(e(), t())] ?? cv;
		},
		retryAgent(e) {
			D.delete(e), w(e);
		},
		retryRun(e, t) {
			a("runs", O(e, t), cv);
		},
		async stop(t, n = mv(), r) {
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
var gv = 1200, _v = 0, vv;
function yv(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i = e[t]; i && !r.has(i.id); i = i.parent ? e[i.parent] : void 0) r.add(i.id), n.unshift(i);
	return n;
}
var bv = (e) => Z().querySelector(`#content [data-agent-call="${CSS.escape(e)}"]`);
function xv(e) {
	if (uo(e), clearTimeout(vv), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
		let e = () => {
			uo(null), removeEventListener("keydown", e), removeEventListener("pointerdown", e);
		};
		addEventListener("keydown", e, { once: !0 }), addEventListener("pointerdown", e, { once: !0 });
	} else vv = setTimeout(() => uo(null), gv);
}
async function Sv(e, t) {
	let n = $i() + 6;
	for (let r = 0; r < 6 && t === _v && e.isConnected; r++) {
		let r = e.getBoundingClientRect().top - n;
		if (Math.abs(r) < 2) {
			if (await ra(e, () => t !== _v, 3, 600), Math.abs(e.getBoundingClientRect().top - n) < 2) return;
		} else nr(), window.scrollBy({
			top: r,
			behavior: "instant"
		}), await ra(e, () => t !== _v, 3, 600);
	}
}
async function Cv(e, t) {
	let n = ++_v, r = yv(e.agents.state.agents, t), i = r[0];
	if (!i || i.turn === void 0) return !1;
	Ka(), ur() && $a(!1);
	let a = ur() ? 0 : 2, o = r.slice(0, Math.min(r.length - 1, a));
	for (let e of o) ya(e.call, !0);
	Qn(i.turn, { align: "start" });
	let s = i.turn, c = await ta(() => ea(s)?.dataset.ready === "true" ? bv(i.call) : null, 6e3, () => n !== _v);
	if (!c || n !== _v || (await Sv(c, n), n !== _v)) return !1;
	let l = i.call, u = c;
	for (let t = 1; t <= Math.min(a, r.length - 1); t++) {
		let i = r[t];
		await Tv(e, r[t - 1].id, i.call, () => n !== _v);
		let a = await ta(() => bv(i.call), 2e3, () => n !== _v);
		if (!a) break;
		l = i.call, u = a;
	}
	if (n !== _v) return !1;
	if (xv(l), u !== c) {
		let e = u.getBoundingClientRect();
		(e.top < $i() || e.top > innerHeight * .75) && await Sv(u, n);
	}
	return !0;
}
function wv(e) {
	return x((t) => ({
		value: e(),
		dispose: t
	}));
}
async function Tv(e, t, n, r) {
	let i = wv(() => e.agents.useAgent(() => t)), a = await ta(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, r);
	if (i.dispose(), !a || a.runList.length <= 1 || r()) return;
	let o = a.runList.at(-1).n, s = (e) => e.items.some((e) => e.kind === "tools" && e.calls.some((e) => e.id === n));
	for (let n of [...a.runList].reverse()) {
		let i = `${t}/${n.n}`, a = wv(() => e.agents.useRun(() => t, () => n.n)), c = await ta(() => {
			let t = e.agents.state.runs[i];
			return t?.state === "data" || t?.state === "error" || t?.state === "missing" ? t : null;
		}, 4e3, r);
		if (a.dispose(), r()) return;
		if (c?.state === "data" && s(c.value)) {
			Ea(t, n.n, n.n === o) || Da(t, n.n, !0);
			return;
		}
	}
}
async function Ev(e, t) {
	return Ci(), await ta(() => !gi(), 2e3) ? Cv(e, t) : !1;
}
async function Dv(e, t, n) {
	let r = _v + 1;
	if (Ci(), await ta(() => !gi(), 2e3), !await Cv(e, t)) return;
	let i = e.agents.state.agents[t];
	if (!i || r !== _v) return;
	let a = bv(i.call);
	a && !a.classList.contains("deep") && !ur() ? ya(i.call, !0) : Ua(t);
	let o = await ta(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, () => r !== _v);
	if (!o) return;
	for (let e of o.runList) Da(t, e.n, !0);
	let s = await ta(() => {
		for (let r of o.runList) {
			let i = e.agents.state.runs[`${t}/${r.n}`];
			if (i?.state === "data") {
				for (let e of i.value.items) if (e.kind === "tools" && e.calls.some((e) => e.id === n)) return e.calls[0].id;
			}
		}
		return null;
	}, 4e3, () => r !== _v);
	if (!s) return;
	fn(`g:${s}`, !0), fn(`c:${n}`, !0);
	let c = await ta(() => Z().querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3, () => r !== _v);
	c && (await ra(c, () => r !== _v, 3, 600), c.scrollIntoView({
		block: "center",
		behavior: "instant"
	}), c.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/agents/ActionBar.tsx
var Ov = /*#__PURE__*/ W("<button type=button class=ag-act data-testid=agent-open title=\"Show this agent over the conversation\">"), kv = /*#__PURE__*/ W("<div class=ag-actions data-testid=agent-actions>"), Av = /*#__PURE__*/ W("<button type=button class=ag-act data-testid=agent-show-call>Show call"), jv = /*#__PURE__*/ W("<span class=ag-act-gap>");
function Mv(e) {
	return (() => {
		var t = kv();
		return Y(t, z(V, {
			get when() {
				return U(() => !!(e.place === "row" && e.onOpen))() && !e.summary?.statusOnly;
			},
			get children() {
				var t = Ov();
				return t.$$click = (t) => e.onOpen(t.currentTarget), Y(t, () => ur() ? "Full screen" : "Open"), t;
			}
		}), null), Y(t, z(V, {
			get when() {
				return U(() => e.place !== "row")() && e.summary;
			},
			children: (t) => (() => {
				var n = Av();
				return n.$$click = () => void Cv(e.session, t().id), T((e) => {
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
					return gf();
				},
				get children() {
					return z(xt, {
						get component() {
							return gf();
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
					return vf();
				},
				get children() {
					return [jv(), z(xt, {
						get component() {
							return vf();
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
var Nv = re(), Pv = () => L(Nv);
// src/web/conversation/agents/keep.ts
function Fv(e, t, n, r = 1500) {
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
var Iv = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), Lv = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-retry-line>Could not load these steps. <button type=button class=ag-link data-testid=agent-retry>Try again"), Rv = /*#__PURE__*/ W("<div class=call-loading data-testid=agent-loading>Loading…"), zv = /*#__PURE__*/ W("<div class=ag-run-body data-testid=agent-run>"), Bv = /*#__PURE__*/ W("<button type=button class=ag-earlier data-testid=agent-earlier>Show <!> earlier step"), Vv = /*#__PURE__*/ W("<div class=ag-steps>");
function Hv(e) {
	let t = Pv(), n = e.session.agents.useRun(() => e.agent, () => e.k, e.active), r = () => {
		let e = n();
		return e.state === "data" ? e.value : void 0;
	}, i = () => r()?.items.length ?? 0;
	E(() => {
		r() && ja(e.agent, e.k, i());
	});
	let a = () => Aa(e.agent, e.k, i()), o = () => {
		let t = e.session.agents.state.agents[e.agent];
		if (bi(e.session.state) && t?.turn !== void 0) return {
			n: t.turn,
			workspace: e.session.state.index?.meta?.workspace,
			agent: e.agent,
			...t.sealed ? { agentRev: t.rev } : {}
		};
	}, s, c = () => {
		let n = s.querySelector(":scope > .ag-steps > :not(.ag-earlier)"), r = n && (t || !Sn()) ? Fv(n, t?.scroller() ?? window, s) : void 0;
		Ma(e.agent, e.k, i()), r?.();
	};
	return (() => {
		var t = zv(), i = s;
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
							return z(vh, {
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
						var n = Vv();
						return Y(n, z(V, {
							get when() {
								return a() > 0;
							},
							get children() {
								var e = Bv(), t = e.firstChild.nextSibling;
								return t.nextSibling, e.$$click = c, Y(e, () => Math.min(40, a()), t), Y(e, () => Math.min(40, a()) === 1 ? "" : "s", null), e;
							}
						}), null), Y(n, z(xh, {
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
						return Iv();
					}
				}),
				z(H, {
					get when() {
						return n().state === "error";
					},
					get children() {
						var t = Lv(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryRun(e.agent, e.k), t;
					}
				}),
				z(H, {
					when: !0,
					get children() {
						return Rv();
					}
				})
			];
		} })), T(() => K(t, "data-k", e.k)), t;
	})();
}
G(["click"]);
// src/web/conversation/agents/AgentRuns.tsx
var Uv = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), Wv = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-retry-line>Could not load this agent. <button type=button class=ag-link data-testid=agent-retry>Try again"), Gv = /*#__PURE__*/ W("<div class=call-loading data-testid=agent-loading>Loading…"), Kv = /*#__PURE__*/ W("<div class=ag-runs data-testid=agent-runs>"), qv = /*#__PURE__*/ W("<div class=ag-runblock data-testid=agent-run-block><button type=button class=ag-run-head data-testid=agent-run-head><span class=ag-caret aria-hidden=true></span>Run <span class=ag-run-n> · <!> step"), Jv = /*#__PURE__*/ W("<span class=ag-run-line> · ");
function Yv(e) {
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
		var n = Kv(), o = r;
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
								children: (n) => z(Hv, {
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
									let i = () => r.n === n().runList.at(-1)?.n, a = () => Ea(e.agent, r.n, i());
									return (() => {
										var n = qv(), i = n.firstChild, o = i.firstChild, s = o.nextSibling.nextSibling, c = s.firstChild.nextSibling;
										return c.nextSibling, i.$$click = () => Da(e.agent, r.n, !a()), Y(o, () => a() ? "▾" : "▸"), Y(i, () => r.n, s), Y(i, z(V, {
											get when() {
												return Zm(r.prompt);
											},
											children: (e) => (() => {
												var t = Jv();
												return t.firstChild, Y(t, e, null), t;
											})()
										}), s), Y(s, () => r.items, c), Y(s, () => r.items === 1 ? "" : "s", null), Y(n, z(V, {
											get when() {
												return a();
											},
											get children() {
												return z(Hv, {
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
						return Uv();
					}
				}),
				z(H, {
					get when() {
						return i().state === "error";
					},
					get children() {
						var t = Wv(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryAgent(e.agent), t;
					}
				}),
				z(H, {
					when: !0,
					get children() {
						return Gv();
					}
				})
			];
		} })), n;
	})();
}
G(["click"]);
// src/web/conversation/agents/clock.ts
var [Xv, Zv] = C(Date.now()), [Qv, $v] = C(0), ey = 0, ty, ny = typeof document < "u" && document.visibilityState === "hidden", ry = () => {
	let e = ey > 0 && !ny;
	e && !ty ? (Zv(Date.now()), ty = setInterval(() => Zv(Date.now()), 1e3)) : !e && ty && (clearInterval(ty), ty = void 0);
};
typeof document < "u" && document.addEventListener("visibilitychange", () => {
	ny = document.visibilityState === "hidden", ry();
});
var iy = (e) => {
	$v(e);
}, ay = () => Xv() + Qv();
function oy(e) {
	return E(() => {
		e() && (ey++, ry(), P(() => {
			ey--, ry();
		}));
	}), ay;
}
// src/web/conversation/agents/AgentCall.tsx
var sy = /*#__PURE__*/ W("<span class=ag-spin aria-hidden=true>"), cy = /*#__PURE__*/ W("<span class=ag-time data-testid=agent-time>"), ly = /*#__PURE__*/ W("<span data-testid=agent-status><span class=ag-word>"), uy = /*#__PURE__*/ W("<span class=ag-glyph aria-hidden=true>"), dy = /*#__PURE__*/ W("<span class=ag-type data-testid=agent-type>"), fy = /*#__PURE__*/ W("<div class=ag-body role=group data-testid=agent-body><details class=\"call-raw ag-raw\"data-testid=agent-raw><summary>Task and report (raw)"), py = /*#__PURE__*/ W("<div role=group class=agent-call data-testid=agent-call><button type=button class=ag-row data-testid=agent-row><span class=ag-caret aria-hidden=true></span><span class=ag-kind></span><span class=ag-desc data-testid=agent-desc></span><span class=ag-right>"), my = /*#__PURE__*/ W("<span class=ag-mark data-testid=agent-mark>"), hy = /*#__PURE__*/ W("<span class=ag-model>"), gy = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), _y = /*#__PURE__*/ W("<div class=call-loading>"), vy = () => ur() ? 1 : 2;
function yy(e) {
	let t = oy(() => e.st.ticking), n = () => eh(e.st, t());
	return (() => {
		var t = ly(), r = t.firstChild;
		return Y(t, z(V, {
			get when() {
				return e.st.tone === "run";
			},
			get fallback() {
				return (() => {
					var t = uy();
					return Y(t, () => e.st.glyph), t;
				})();
			},
			get children() {
				return sy();
			}
		}), r), Y(r, () => e.st.word), Y(t, z(V, {
			get when() {
				return n();
			},
			get children() {
				var e = cy();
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
function by(e) {
	let t = Pv(), n = () => e.call.agent, r = () => e.session.agents.summary(n()), i = D(() => Qm(r(), e.call)), a = () => e.depth >= vy() || !!t && ur(), o = () => !a() && va(e.call.id), s = () => r()?.type ?? "", c = () => r()?.description ?? e.call.label, l = () => Jm(e.call.name), u = () => Ym({
		word: l(),
		type: s(),
		description: c(),
		status: i().status,
		durationMs: i().durationMs
	}), d = Le(), f = (e) => {
		t ? t.push(n()) : Ua(n(), e);
	}, p = (t) => {
		if (a()) return f(t.currentTarget);
		ya(e.call.id, !o());
	};
	return (() => {
		var t = py(), m = t.firstChild, h = m.firstChild, g = h.nextSibling, _ = g.nextSibling, v = _.nextSibling;
		return K(t, "aria-labelledby", `agb-${d}`), m.$$click = p, K(m, "id", `agb-${d}`), Y(h, (() => {
			var e = U(() => !!a());
			return () => e() ? "›" : o() ? "▾" : "▸";
		})()), Y(g, l), Y(m, z(V, {
			get when() {
				return s();
			},
			get children() {
				var e = dy();
				return Y(e, s), e;
			}
		}), _), Y(_, c), Y(v, () => Xm(r()).map((e) => (() => {
			var t = my();
			return Y(t, e), t;
		})()), null), Y(v, z(V, {
			get when() {
				return Km(r()?.model);
			},
			children: (e) => (() => {
				var t = hy();
				return Y(t, e), T(() => K(t, "title", r()?.model)), t;
			})()
		}), null), Y(v, z(yy, { get st() {
			return i();
		} }), null), Y(t, z(V, {
			get when() {
				return o();
			},
			get children() {
				var t = fy(), i = t.firstChild;
				return i.firstChild, K(t, "id", `agp-${d}`), K(t, "aria-labelledby", `agb-${d}`), Y(t, z(Mv, {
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
						return gy();
					},
					get children() {
						return z(Yv, {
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
				}), i), i.addEventListener("toggle", (t) => Ca(e.call.id, t.currentTarget.open)), Y(i, z(V, {
					get when() {
						return Sa(e.call.id) || !!r()?.statusOnly;
					},
					get children() {
						return [z(Hf, {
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
									var t = _y();
									return Y(t, () => e.call.status === "running" ? "Running…" : "(no output)"), t;
								})();
							},
							children: (t) => z(Hf, {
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
				}), null), T(() => i.open = Sa(e.call.id) || !!r()?.statusOnly), t;
			}
		}), null), T((r) => {
			var i = !!o(), s = !!a(), c = lo() === e.call.id, l = e.call.id, f = n(), p = e.depth, h = a() ? void 0 : o(), g = a() ? void 0 : `agp-${d}`, _ = u(), v = a() ? "Open this agent" : void 0;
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
hf(by), G(["click"]);
// src/web/conversation/agents/AgentsPanel.tsx
var xy = /*#__PURE__*/ W("<span>@"), Sy = /*#__PURE__*/ W("<span>turn "), Cy = /*#__PURE__*/ W("<span class=ag-e2>"), wy = /*#__PURE__*/ W("<span class=ag-mark>"), Ty = /*#__PURE__*/ W("<span>"), Ey = /*#__PURE__*/ W("<span> edit"), Dy = /*#__PURE__*/ W("<span class=ag-in>in "), Oy = /*#__PURE__*/ W("<span class=ag-e1><span class=ag-type></span><span class=ag-desc>"), ky = /*#__PURE__*/ W("<button type=button class=\"ag-entry-body ag-entry-open\"data-testid=agent-entry-open>"), Ay = /*#__PURE__*/ W("<div class=ag-entry data-testid=agent-entry>"), jy = /*#__PURE__*/ W("<div class=ag-entry-body><span class=\"ag-e2 ag-note-line\"data-testid=agent-entry-note>Steps are not recorded for this agent."), My = /*#__PURE__*/ W("<section class=ag-group><h3 class=ag-group-title> <span class=ag-count></span></h3><ul class=ag-list>"), Ny = /*#__PURE__*/ W("<ul class=\"ag-list ag-nested\">"), Py = /*#__PURE__*/ W("<li>"), Fy = /*#__PURE__*/ W("<span class=ag-running-n data-testid=agents-running> running"), Iy = /*#__PURE__*/ W("<div class=fp-empty>Only the newest 1,000 agents are listed."), Ly = /*#__PURE__*/ W("<aside class=agents-panel data-testid=agents-panel aria-label=Agents><div class=ag-head><span class=ag-title>Agents</span><button type=button class=fp-btn data-testid=agents-close title=\"Close (A)\">Close"), Ry = /*#__PURE__*/ W("<div class=fp-empty>"), zy = (e) => e.status === "running" || e.status === "waiting" ? 0 : 1;
function By(e) {
	let t = new Set(e.map((e) => e.id)), n = new Map(e.map((e) => [e.id, {
		a: e,
		kids: []
	}])), r = [], i = (e, t) => t.a.startedAt - e.a.startedAt;
	for (let e of n.values()) {
		let i = e.a.parent && t.has(e.a.parent) ? n.get(e.a.parent) : void 0;
		i && i !== e ? i.kids.push(e) : r.push(e);
	}
	for (let e of n.values()) e.kids.sort(i);
	return r.sort((e, t) => zy(e.a) - zy(t.a) || i(e, t));
}
var Vy = (e, t = 1, n = []) => {
	for (let r of e.kids) n.push({
		a: r.a,
		depth: t
	}), Vy(r, t + 1, n);
	return n;
};
function Hy(e) {
	let t = () => Qm(e.a), n = () => e.depth > 1 && e.a.parent ? e.session.agents.state.agents[e.a.parent]?.description : void 0, r = () => (() => {
		var t = Cy();
		return Y(t, z(V, {
			get when() {
				return e.a.name;
			},
			get children() {
				var t = xy();
				return t.firstChild, Y(t, () => e.a.name, null), t;
			}
		}), null), Y(t, () => Xm(e.a).map((e) => (() => {
			var t = wy();
			return Y(t, e), t;
		})()), null), Y(t, z(V, {
			get when() {
				return Km(e.a.model);
			},
			children: (e) => (() => {
				var t = Ty();
				return Y(t, e), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return e.a.turn !== void 0;
			},
			get children() {
				var t = Sy();
				return t.firstChild, Y(t, () => e.a.turn, null), t;
			}
		}), null), Y(t, z(V, {
			get when() {
				return e.a.edits;
			},
			children: (e) => (() => {
				var t = Ey();
				return Y(t, e, t.firstChild), Y(t, () => e() === 1 ? "" : "s", null), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return n();
			},
			children: (e) => (() => {
				var t = Dy();
				return t.firstChild, Y(t, e, null), t;
			})()
		}), null), t;
	})(), i = () => (() => {
		var n = Oy(), r = n.firstChild, i = r.nextSibling;
		return Y(n, z(yy, { get st() {
			return t();
		} }), r), Y(r, () => e.a.type), Y(i, () => e.a.description), n;
	})();
	return (() => {
		var n = Ay();
		return Y(n, z(V, {
			get when() {
				return !e.a.statusOnly;
			},
			get fallback() {
				return (() => {
					var e = jy(), t = e.firstChild;
					return Y(e, i, t), Y(e, r, t), e;
				})();
			},
			get children() {
				return [(() => {
					var n = ky();
					return n.$$click = (t) => {
						ur() && $a(!1), Ua(e.a.id, t.currentTarget);
					}, Y(n, i, null), Y(n, r, null), T(() => K(n, "aria-label", `${e.a.type}, ${e.a.description}, ${t().status}`)), n;
				})(), z(Mv, {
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
function Uy(e) {
	let t = D(() => By(e.list));
	return z(V, {
		get when() {
			return e.list.length;
		},
		get children() {
			var n = My(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = r.nextSibling;
			return Y(r, () => e.title, i), Y(a, () => e.list.length), Y(o, z(B, {
				get each() {
					return t();
				},
				children: (t) => (() => {
					var n = Py();
					return Y(n, z(Hy, {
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
							var n = Ny();
							return Y(n, z(B, {
								get each() {
									return Vy(t);
								},
								children: (t) => (() => {
									var n = Py();
									return Y(n, z(Hy, {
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
function Wy(e) {
	let t = e.session.agents, n, r = () => t.state.order.map((e) => t.state.agents[e]).filter((e) => !!e), i = () => r().filter((e) => dv.has(e.status)), a = () => r().filter((e) => !dv.has(e.status));
	E(M(Za, (e) => {
		e && t.ensureList();
	}));
	let o = () => [...n.querySelectorAll(".ag-entry-open")], s = (e) => {
		if (e.key === "Escape") {
			e.preventDefault(), e.stopPropagation(), to();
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
			var o = Ly(), c = o.firstChild, l = c.firstChild.nextSibling;
			o.$$keydown = s;
			var u = n;
			return typeof u == "function" ? J(u, o) : n = o, Y(c, z(V, {
				get when() {
					return t.running();
				},
				get children() {
					var e = Fy();
					return Y(e, () => t.running(), e.firstChild), e;
				}
			}), l), l.$$click = () => $a(!1), Y(o, z(V, {
				get when() {
					return r().length;
				},
				get fallback() {
					return (() => {
						var e = Ry();
						return Y(e, () => t.total() ? "Loading…" : "No agents in this session."), e;
					})();
				},
				get children() {
					return [
						z(Uy, {
							get session() {
								return e.session;
							},
							title: "Running",
							testid: "agents-running-group",
							get list() {
								return i();
							}
						}),
						z(Uy, {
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
								return Iy();
							}
						})
					];
				}
			}), null), T((e) => {
				var t = !!Za(), n = !Za(), r = !Za();
				return t !== e.e && o.classList.toggle("open", e.e = t), n !== e.t && K(o, "aria-hidden", e.t = n), r !== e.a && (o.inert = e.a = r), e;
			}, {
				e: void 0,
				t: void 0,
				a: void 0
			}), o;
		}
	});
}
function Gy() {
	queueMicrotask(() => requestAnimationFrame(() => document.querySelector(".agents-panel .ag-entry-open")?.focus()));
}
G(["click", "keydown"]);
// src/web/conversation/keys.ts
var Ky = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, qy = 1700, Jy = 2400, Yy = 84, Xy = 0, Zy = !1, Qy = 0, $y = 0, e2 = null, t2 = 0, n2 = 0, r2 = 0, i2 = [], a2 = () => document.documentElement.scrollHeight - window.innerHeight;
function o2(e) {
	let t = e + t2, n = Math.round(t);
	t2 = t - n, n !== 0 && (nr(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function s2(e) {
	n2 = 0;
	let t = Math.min(.05, Math.max(.001, (e - r2) / 1e3));
	if (r2 = e, Xy) {
		Qy = Math.min(qy, Qy + Jy * t);
		let e = Qy * t;
		Zy || (e = Math.min(e, $y)), $y = Math.max(0, $y - e), o2(Xy * e), !Zy && $y <= 0 && (Xy = 0, Qy = 0);
	}
	if (e2 !== null) {
		let e = e2 - window.scrollY;
		o2(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(e2 - window.scrollY) < 1 && (e2 = null);
	}
	(Xy || e2 !== null) && (n2 = requestAnimationFrame(s2));
}
function c2() {
	n2 ||= (r2 = performance.now(), requestAnimationFrame(s2));
}
function l2() {
	Xy = 0, Zy = !1, Qy = 0, $y = 0, e2 = null, t2 = 0, i2.length = 0, cancelAnimationFrame(n2), n2 = 0;
}
function u2(e, t) {
	i2.includes(e) || i2.push(e), Xy === t && Zy || (Qy = 0, t2 = 0), Xy = t, Zy = !0, $y = Yy, e2 = null, c2();
}
function d2(e) {
	let t = i2.indexOf(e);
	if (t < 0) return;
	i2.splice(t, 1);
	let n = i2.at(-1);
	n ? Xy = n === "j" ? 1 : -1 : Zy = !1;
}
function f2(e) {
	Xy = 0, Zy = !1, e2 = Math.min(Math.max(0, (e2 ?? window.scrollY) + e), Math.max(0, a2())), c2();
}
function p2() {
	let e = wn();
	e && ((ea(e)?.getBoundingClientRect().top ?? 0) < Zi() + 6 - 4 ? Qn(e, { align: "start" }) : e > 1 && Qn(e - 1, { align: "start" }));
}
function m2() {
	let e = wn();
	e && (e >= rr() ? $n() : Qn(e + 1, { align: "start" }));
}
var h2 = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, g2 = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function _2() {
	if (Za()) return to();
	$a(!0), Gy();
}
function v2(e) {
	let t = (t) => {
		if (t.isComposing || hn() || w1() || B0() || io()) return;
		if (Ky(t)) {
			t.preventDefault(), K0() && Z0();
			return;
		}
		if (gi()) {
			if (t.ctrlKey || t.metaKey || t.altKey || h2(t.target)) return;
			t.key === "w" && !t.repeat && (t.preventDefault(), Zr());
			return;
		}
		if (La()) {
			if (t.ctrlKey || t.metaKey || t.altKey || h2(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Zr()) : t.key === "A" && !t.repeat && e.agents.on() && (t.preventDefault(), _2());
			return;
		}
		if (X()) {
			if (t.ctrlKey || t.metaKey || t.altKey || h2(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), Zr()) : t.key === "F" && !t.repeat && (t.preventDefault(), yn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), Oo();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || h2(t.target) || t.key === " " && g2(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || i0(), i) {
			case "h":
			case "ArrowLeft":
				r(), l2(), p2();
				break;
			case "l":
			case "ArrowRight":
				r(), l2(), m2();
				break;
			case "j":
				r(), u2("j", 1);
				break;
			case "k":
				r(), u2("k", -1);
				break;
			case "d":
				r(), f2(window.innerHeight / 2);
				break;
			case "u":
				r(), f2(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - $i() - 24);
				f2(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), l2(), Qn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), l2(), $n());
				break;
			case "t":
				n && (r(), on(!an()));
				break;
			case "f":
				n && (r(), l2(), tr());
				break;
			case "e":
				n && (r(), mn());
				break;
			case "w":
				n && (r(), Zr());
				break;
			case "F":
				n && (r(), yn());
				break;
			case "H":
				n && (r(), ti());
				break;
			case "a":
				n && H1().length && (r(), G1());
				break;
			case "i":
				n && (r(), b1());
				break;
			case "c":
				n && bi(e.state) && (r(), l2(), xi());
				break;
			case "m":
				n && W0() && (r(), rv("mode", Z().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && W0() && (r(), rv("model", Z().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), Oo());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && c0(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && c0(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && c0(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && c0(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "A":
				n && e.agents.on() && (r(), _2());
				break;
			case "s":
				n && e.state.sessionStatus && (r(), Mn(!jn()));
				break;
			case "Escape": jn() ? (r(), Mn(!1)) : bn() ? (r(), ko()) : Za() && (r(), to());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && d2(e.key);
	}, r = () => {
		e2 = null, i0();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", l2), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", l2), () => {
		l2(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", l2), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", l2);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var y2 = /*#__PURE__*/ W("<span class=ctl-spin aria-hidden=true>"), b2 = /*#__PURE__*/ W("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), x2 = /*#__PURE__*/ W("<span data-testid=mode-chip><span class=ctl-chip-text>"), S2 = /*#__PURE__*/ W("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), C2 = /*#__PURE__*/ W("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), w2 = /*#__PURE__*/ W("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), T2 = /*#__PURE__*/ W("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function E2(e) {
	return U(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return z(Sc, { size: t });
			case "acceptEdits": return z(wc, { size: t });
			case "auto": return z(Tc, { size: t });
			case "bypassPermissions": return z(Ec, { size: t });
			default: return z(Cc, { size: t });
		}
	});
}
var D2 = () => E0.mode?.from ?? U0().mode.value, O2 = (e) => e.preventDefault(), k2 = (e, t) => {
	I0()?.kind === e ? L0(null) : rv(e, t);
};
function A2(e) {
	let t = () => m0[D2()], n = (t) => e.short ? m0[t].short : m0[t].name, r = () => E0.mode ? `${n(E0.mode.from)} → ${n(E0.mode.to)}` : n(D2()), i = () => U0().mode.switchable === "no";
	return z(V, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = x2(), n = e.firstChild;
				return Y(e, z(E2, { get mode() {
					return D2();
				} }), n), Y(n, r), T((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = D2(), a = g0.no;
					return r !== n.e && et(e, n.e = r), i !== n.t && K(e, "data-mode", n.t = i), a !== n.a && K(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = b2(), n = e.firstChild;
			return e.$$click = (e) => k2("mode", e.currentTarget), e.$$mousedown = O2, e.$$pointerdown = O2, Y(e, z(E2, { get mode() {
				return D2();
			} }), n), Y(n, r), Y(e, z(V, {
				get when() {
					return E0.mode;
				},
				get fallback() {
					return z(Dc, {});
				},
				get children() {
					return y2();
				}
			}), null), T((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!E0.mode, a = D2(), o = I0()?.kind === "mode", s = E0.mode ? "true" : void 0, c = `Permission mode: ${E0.mode ? `switching from ${m0[E0.mode.from].name} to ${m0[E0.mode.to].name}` : t().name}`;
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
function j2() {
	let e = () => U0(), t = () => !!e().effort.pending && e().effort.pending !== v0(e().effort.value), n = () => E0.model !== void 0 || E0.effort !== void 0 || E0.thinking !== void 0;
	return (() => {
		var r = w2(), i = r.firstChild;
		return r.$$click = (e) => k2("model", e.currentTarget), r.$$mousedown = O2, r.$$pointerdown = O2, Y(i, () => y0(e())), Y(r, z(V, {
			get when() {
				return t();
			},
			get children() {
				var e = S2();
				return Y(e, z(Oc, {})), e;
			}
		}), null), Y(r, z(V, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = C2();
				return Y(e, z(Ac, {})), e;
			}
		}), null), Y(r, z(V, {
			get when() {
				return n();
			},
			get fallback() {
				return z(Dc, {});
			},
			get children() {
				return y2();
			}
		}), null), T((i) => {
			var a = !!n(), o = I0()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${y0(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && K(r, "aria-expanded", i.t = o), s !== i.a && K(r, "aria-busy", i.a = s), c !== i.o && K(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function M2() {
	let e = () => m0[D2()];
	return (() => {
		var t = T2(), n = t.firstChild;
		return t.$$click = (e) => k2("mode", e.currentTarget), t.$$mousedown = O2, t.$$pointerdown = O2, Y(n, z(E2, {
			get mode() {
				return D2();
			},
			size: 14
		})), T((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!E0.mode, a = D2(), o = U0().mode.switchable === "no", s = `Permission mode: ${e().name}`;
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
var N2 = /*#__PURE__*/ W("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), P2 = /*#__PURE__*/ W("<kbd>"), F2 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span>"), I2 = (e) => e ? "⌘." : "Ctrl+.";
function L2(e) {
	let t = (e) => e.preventDefault();
	return z(V, {
		get when() {
			return K0();
		},
		get children() {
			return z(V, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = F2(), r = n.firstChild;
						return n.$$click = () => void Z0(), n.$$mousedown = t, Y(n, z(xc, {}), r), Y(r, () => P0() ? "Stopping…" : "Stop"), Y(n, z(V, {
							get when() {
								return !P0();
							},
							get children() {
								var t = P2();
								return Y(t, () => I2(e.isMac)), t;
							}
						}), null), T((t) => {
							var r = P0(), i = P0() ? "true" : void 0, a = `Stop Claude's turn (${I2(e.isMac)}). A subagent Claude is waiting for stops with it; background agents keep running.`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && K(n, "aria-busy", t.t = i), a !== t.a && K(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = N2(), n = e.firstChild;
					return e.$$click = () => void Z0(), e.$$mousedown = t, e.$$pointerdown = t, Y(n, z(xc, { size: 14 })), T((t) => {
						var n = P0(), r = P0() ? "true" : void 0, i = P0() ? "Stopping…" : "Stop Claude's turn";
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
var R2 = /*#__PURE__*/ W("<div class=ctl-backdrop data-testid=ctl-backdrop>"), z2 = /*#__PURE__*/ W("<div role=menu tabindex=-1>"), B2 = !1, V2 = () => Z().querySelector(".composer textarea");
function H2(e, t) {
	B2 ? (B2 = !1, b1()) : W2(e, t)?.focus();
}
var U2 = (e) => [...e.querySelectorAll("[data-item]")];
function W2(e, t) {
	return t?.isConnected ? t : Z().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function G2(e) {
	let t, n = I0()?.anchor, r = (t) => {
		iv(), (t || B2) && H2(e.kind, n);
	}, i = () => {
		if (ur() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - i.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(i.left - r.left, window.innerWidth - 8 - a - r.left)))}px`;
	};
	if (ur()) {
		let e = V2();
		B2 = !!e && document.activeElement === e, B2 && e.blur();
	} else B2 = !1;
	N(() => {
		i();
		let e = U2(t);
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
		let n = U2(t), i = n.indexOf(document.activeElement), a = (t) => {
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
			return ur();
		},
		get children() {
			var e = R2();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = z2();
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
var K2 = /*#__PURE__*/ W("<span class=ctl-opt-check>"), q2 = /*#__PURE__*/ W("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), J2 = /*#__PURE__*/ W("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), Y2 = /*#__PURE__*/ W("<div class=ctl-group-title>Permission mode"), X2 = /*#__PURE__*/ W("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), Z2 = /*#__PURE__*/ W("<span class=ctl-confirm-session>"), Q2 = /*#__PURE__*/ W("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function $2(e) {
	let t = () => U0(), n = () => _0(t(), e.mode, !!E0.mode), r = () => m0[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = q2(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, K(t, "aria-describedby", a), Y(o, z(E2, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), K(s, "id", a), Y(c, () => r().name), Y(l, () => r().desc), Y(s, z(V, {
			get when() {
				return n().reason ?? (e.unseen ? g0.unseen : void 0);
			},
			children: (e) => (() => {
				var t = J2();
				return Y(t, e), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return i();
			},
			get children() {
				var e = K2();
				return Y(e, z(kc, {})), e;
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
function e4() {
	let e = () => U0(), t = () => h0.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => h0.filter((e) => !t().includes(e)), r = I0()?.anchor, i = (t) => {
		t === e().mode.value ? (iv(), H2("mode", r)) : f0(t) ? (iv(), z0(t)) : (iv(), H2("mode", r), $0(t));
	};
	return [
		Y2(),
		z(B, {
			get each() {
				return t();
			},
			children: (e) => z($2, {
				mode: e,
				pick: i
			})
		}),
		z(V, {
			get when() {
				return n().length;
			},
			get children() {
				return [X2(), z(B, {
					get each() {
						return n();
					},
					children: (e) => z($2, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var t4 = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function n4(e) {
	let t = R0(), n = m0[t], r, i, a = (e) => {
		z0(null), H2("mode"), e && $0(t, !0);
	};
	N(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return P(() => {
		R0() === t && z0(null);
	}), z(yt, {
		get mount() {
			return Z();
		},
		get children() {
			var s = Q2(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), Y(l, z(E2, {
				mode: t,
				size: 16
			}), u), Y(l, () => n.name.toLowerCase(), d), Y(f, z(V, {
				get when() {
					return e.title;
				},
				get children() {
					var t = Z2();
					return Y(t, () => e.title), t;
				}
			}), null), Y(f, () => t4[t], null), p.$$click = () => a(!1);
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
var r4 = /*#__PURE__*/ W("<span class=ctl-opt-desc>"), i4 = /*#__PURE__*/ W("<span class=ctl-opt-reason>"), a4 = /*#__PURE__*/ W("<span class=ctl-spin aria-hidden=true>"), o4 = /*#__PURE__*/ W("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), s4 = /*#__PURE__*/ W("<span class=ctl-opt-check>"), c4 = /*#__PURE__*/ W("<div class=ctl-group-title id=ctl-g-model>Model"), l4 = /*#__PURE__*/ W("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), u4 = /*#__PURE__*/ W("<span class=ctl-group-note> · now "), d4 = /*#__PURE__*/ W("<div class=ctl-group-title id=ctl-g-effort>Effort"), f4 = /*#__PURE__*/ W("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), p4 = /*#__PURE__*/ W("<div class=ctl-foot data-testid=model-default-note>"), m4 = /*#__PURE__*/ W("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), h4 = /*#__PURE__*/ W("<div class=ctl-group-title>Thinking"), g4 = /*#__PURE__*/ W("<span class=ctl-opt-reason data-testid=thinking-locked>"), _4 = /*#__PURE__*/ W("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), v4 = /*#__PURE__*/ W("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function y4(e) {
	return (() => {
		var t = o4(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, Y(r, () => e.label), Y(n, z(V, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = r4();
				return Y(t, () => e.sub), t;
			}
		}), null), Y(n, z(V, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = i4();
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
						var e = s4();
						return Y(e, z(kc, {})), e;
					}
				});
			},
			get children() {
				return a4();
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
function b4() {
	let e = () => U0(), t = () => e().effort.pending && e().effort.pending !== v0(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		c4(),
		(() => {
			var t = l4();
			return Y(t, z(B, {
				get each() {
					return e().model.options;
				},
				children: (t) => z(y4, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return U(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || E0.model !== void 0;
					},
					get reason() {
						return U(() => !!e().model.locked)() ? g0.locked : void 0;
					},
					get busy() {
						return E0.model === t;
					},
					onPick: () => {
						t !== e().model.value && ev(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = d4();
			return r.firstChild, Y(r, z(V, {
				get when() {
					return n();
				},
				get children() {
					var t = u4();
					return t.firstChild, Y(t, () => String(e().effort.value), null), t;
				}
			}), null), Y(r, z(V, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = m4(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, Y(n, () => v0(e().effort.value) || "—", r), Y(n, t, i), Y(n, z(Oc, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = f4();
			return Y(n, z(B, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => z(y4, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return E0.effort !== void 0;
					},
					get busy() {
						return E0.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && tv(n);
					}
				})
			})), n;
		})(),
		z(V, {
			get when() {
				return e().thinking;
			},
			children: (e) => [h4(), (() => {
				var t = _4(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && E0.thinking === void 0 && nv(!e().value);
				}, Y(r, () => e().value ? "on" : "off", null), Y(n, z(V, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = g4();
						return Y(e, () => g0.locked), e;
					}
				}), null), Y(t, z(V, {
					get when() {
						return E0.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = v4();
							return T(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return a4();
					}
				}), null), T((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || E0.thinking !== void 0 ? "true" : void 0, o = E0.thinking === void 0 ? void 0 : "true";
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
			var e = p4();
			return Y(e, b0), e;
		})()
	];
}
G(["click"]);
function x4(e, t, n = 50) {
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
function S4(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function C4(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function w4(e, t = Date.now) {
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
function T4(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function E4(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function D4(e, t, n = !1) {
	let { name: r, dir: i } = E4(e, n), a = t.replace(/^"/, ""), o = T4(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = T4(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function O4(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function k4(e, t, n, r, i = !0) {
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
var A4 = (e, t, n) => k4(e, 0, t, `/${n}`);
function j4(e, t, n, r, i) {
	return i ? k4(e, t, n, O4(r, !0, !0), !1) : k4(e, t, n, O4(r));
}
// src/web/conversation/complete/command-source.ts
function M4(e) {
	return {
		kind: "command",
		passive: !1,
		label: "Commands",
		query: (t, n) => {
			e.ensure(n);
		},
		rows: (t) => x4(e.list(), t.query).map((e) => ({
			kind: "command",
			c: e
		})),
		open: (t) => x4(e.list(), t.query, 1).length > 0,
		insert: (e, t, n) => A4(e, t.to, n.c.name),
		announce: (e) => `${e} command${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var N4 = 3e4;
function P4(e) {
	let t = e.now ?? Date.now, [n, r] = C(null), [i, a] = C(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < N4;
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
var F4 = /\s/, I4 = /[\p{L}\p{N}_$]/u, L4 = /[./-]/;
function R4(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !F4.test(e[r]);) r++;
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
		if (r > 0 && !F4.test(e[r - 1])) continue;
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
	for (; r > 0 && !F4.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !F4.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
function z4(e, t) {
	let n = R4(e, t);
	if (n || t < 0 || t > e.length) return n;
	let r = t;
	for (; r > 0 && !F4.test(e[r - 1]);) r--;
	if (r < t && e[r] === "@") return null;
	if (r < t && e[r] === "/") {
		let n = t;
		for (; n < e.length && !F4.test(e[n]);) n++;
		if (/\S/.test(e.slice(0, r)) && !e.slice(r + 1, n).includes("/")) return {
			kind: "skill",
			query: e.slice(r + 1, t),
			from: r,
			to: n
		};
	}
	return H4(e, t);
}
function B4(e, t) {
	if (t <= 0) return "";
	let n = e.charCodeAt(t - 1);
	return n >= 56320 && n <= 57343 && t >= 2 ? String.fromCodePoint(e.codePointAt(t - 2)) : e[t - 1];
}
var V4 = (e, t) => t < e.length ? String.fromCodePoint(e.codePointAt(t)) : "";
function H4(e, t) {
	let n = t;
	for (; n < e.length && L4.test(e[n]);) n++;
	if (I4.test(V4(e, n))) return null;
	let r = t, i = t;
	for (let t = B4(e, r); t && (I4.test(t) || L4.test(t)); t = B4(e, r)) r -= t.length, I4.test(t) && (i = r);
	let a = e.slice(i, t);
	return [...a].length < 3 ? null : {
		kind: "word",
		query: a,
		from: i,
		to: t
	};
}
var U4 = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from;
// src/web/conversation/complete/file-source.ts
function W4(e) {
	let t = P4({ transport: e }), n = null, r = (e) => {
		let n = t.result();
		if (!n) return [];
		if (e === n.q || !e.startsWith(n.q)) return n.items;
		let r = n.items.filter((t) => T4(t.path, e));
		return r.length ? r : n.items;
	};
	return {
		kind: "file",
		passive: !1,
		label: "Files",
		empty: "No files match",
		query(e, r) {
			let i = r ? null : n;
			n = e, U4(i, e) || t.clear(), i && i.query === e.query && i.from === e.from || t.query(e.query);
		},
		rows: (e) => r(e.query).map((e) => ({
			kind: "file",
			item: e
		})),
		open: () => !!t.result() && !t.unavailable(),
		insert(e, t, n) {
			let { item: r } = n;
			return j4(e, t.from, t.to, r.path, r.dir);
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
function G4(e, t, n, r) {
	return e === "Escape" ? "close" : n && !r ? e === "Tab" && !t ? "next" : null : e === "ArrowDown" ? "next" : e === "ArrowUp" ? "prev" : e === "Enter" ? t ? null : "choose" : e === "Tab" ? n ? t ? "prev" : "next" : t ? null : "choose" : null;
}
// src/web/conversation/complete/source.ts
var K4 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
// src/web/conversation/complete/skill-source.ts
function q4(e) {
	let t = (t) => {
		let n = t.toLowerCase();
		return x4(e.list().filter((e) => e.source !== "builtin" && e.name.toLowerCase().includes(n)), t);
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
		insert: (e, t, n) => k4(e, t.from, t.to, `/${n.c.name}`),
		announce: (e) => `${e} skill${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var J4 = /[_$./-]/, Y4 = /\p{Lu}/u;
function X4(e) {
	let t = new Intl.Collator();
	return e.map((e) => {
		let t = [];
		for (let n = 1; n < e.length; n++) !J4.test(e[n]) && (J4.test(e[n - 1]) || Y4.test(e[n])) && t.push(n);
		return {
			word: e,
			lower: e.toLowerCase(),
			parts: t
		};
	}).sort((e, n) => e.word.length - n.word.length || t.compare(e.word, n.word));
}
var Z4 = (e, t) => Array.from({ length: t }, (t, n) => e + n);
function Q4(e, t) {
	if (e[0] !== t[0]) return null;
	let n = [0];
	for (let r = 1, i = 1; r < t.length; r++, i++) {
		if (i = e.indexOf(t[r], i), i < 0) return null;
		n.push(i);
	}
	return n;
}
function $4(e, t, n = 10) {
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
				marks: Z4(0, r.length)
			}), a.length === n) break;
			continue;
		}
		if (o.length === n) continue;
		let e = i.parts.find((e) => i.lower.startsWith(r, e));
		if (e !== void 0) {
			o.push({
				word: i.word,
				marks: Z4(e, r.length)
			});
			continue;
		}
		if (s.length === n) continue;
		let l = i.lower.indexOf(r);
		if (l >= 0) {
			s.push({
				word: i.word,
				marks: Z4(l, r.length)
			});
			continue;
		}
		if (c.length === n) continue;
		let u = Q4(i.lower, r);
		u && c.push({
			word: i.word,
			marks: u
		});
	}
	return i.flat().slice(0, n);
}
function e3(e, t = Date.now) {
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
				i = e.headers.get("etag") ?? (n.rev ? `"${n.rev}"` : ""), r(X4(Array.isArray(n.words) ? n.words : []));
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
			rows: $4(t, e.query).map((e) => ({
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
		insert: (e, t, n) => k4(e, t.from, t.to, n.word, !1),
		announce: (e) => `${e} word${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset() {
			f++, i = "", a = -1e400, o = -1e400, s = !1, c = !1, l = !1, u = 0, d = 0, r([]);
		}
	};
}
// src/web/conversation/complete/state.ts
var t3, n3 = w4(() => t3), r3 = e3(() => t3), i3 = {
	command: M4(n3),
	file: W4(() => t3),
	skill: q4(n3),
	word: r3
}, a3 = (e) => e ? i3[e.kind] : void 0, o3 = () => {
	for (let e of Object.values(i3)) e.cancel();
}, s3 = 8, [c3, l3] = C(null), [u3, d3] = C(null), [f3, p3] = C(0), m3 = !1;
function h3(e) {
	m3 = !0, p3(e);
}
var g3 = () => !1;
function _3(e, t = () => !1) {
	t3 = e, g3 = t;
}
function v3() {
	if (b3()) for (let e of Object.values(i3)) e.focus?.();
}
var y3 = () => r3.changed(), b3 = () => W0(), { rows: x3, open: S3 } = x(() => {
	let e = D(() => {
		let e = c3(), t = e && b3() ? a3(e)?.rows(e) ?? [] : [];
		return e?.kind === "word" && g3() ? t.slice(0, s3) : t;
	}), t = D(() => {
		let e = c3();
		return !e || !b3() || U4(e, u3()) ? !1 : !!a3(e)?.open(e);
	});
	return w((t) => {
		let n = e(), r = c3();
		return j(() => {
			let e = f3(), i = e >= 0 ? t.rows[e] : void 0;
			if (!m3 || !i || !r || !t.w || !U4(r, t.w) || r.query !== t.w.query) return;
			let a = n.findIndex((e) => K4(e) === K4(i));
			a < 0 && (m3 = !1), a !== e && p3(a >= 0 ? a : T3() ? -1 : 0);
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
}), C3 = S3, w3 = () => c3()?.kind ?? null;
function T3() {
	return !!a3(c3())?.passive;
}
var E3 = () => a3(c3())?.label, D3 = () => a3(c3())?.empty, O3 = () => {
	let e = c3();
	return e ? a3(e)?.foot?.(e) : void 0;
}, k3 = () => c3()?.kind === "file" ? c3().query : "", A3 = () => f3() >= 0 && f3() < x3().length, j3 = () => S3() && (!T3() || A3()) ? f3() : void 0, M3 = () => T3() && !A3();
function N3(e, t) {
	let n = t === null || !b3() ? null : z4(e, t), r = a3(n), i = r ? n : null, a = c3();
	!i || !r ? (A(() => {
		l3(null), d3(null);
	}), o3()) : (A(() => {
		U4(i, u3()) || d3(null), (!a || a.kind !== i.kind || a.query !== i.query || r.passive && a.from !== i.from) && (m3 = !1, p3(r.passive ? -1 : 0)), l3(i);
	}), U4(i, u3()) || r.query(i, !a || a.kind !== i.kind));
}
function P3(e) {
	if (!b3()) return null;
	let t = C4(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (n3.ensure(), n3.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	n3.ensure();
	let n = n3.find(t);
	return n ? {
		name: t,
		entry: n
	} : n3.loaded() ? { name: t } : null;
}
function F3(e) {
	let t = x3().length;
	t && (m3 = !0, p3((n) => n < 0 ? e > 0 ? 0 : t - 1 : (n + e + t) % t));
}
function I3() {
	d3(c3()), o3();
}
function L3(e, t) {
	if (!S3()) return null;
	let n = G4(e, t, T3(), A3());
	return n === "next" || n === "prev" ? F3(n === "next" ? 1 : -1) : n === "close" && I3(), n;
}
function R3(e, t = f3()) {
	let n = c3(), r = x3()[t];
	if (n && r) return a3(n)?.insert(e, n, r);
}
function z3() {
	return S3() ? a3(c3())?.announce(x3().length) ?? "" : "";
}
function B3() {
	A(() => {
		l3(null), d3(null), p3(0);
	}), m3 = !1;
	for (let e of Object.values(i3)) e.reset();
	n3.reset(), t3 = void 0;
}
ov(B3);
// src/web/conversation/complete/CompleteList.tsx
var V3 = /*#__PURE__*/ W("<b class=cl-mark>"), H3 = /*#__PURE__*/ W("<span class=cl-name data-testid=cl-name>"), U3 = /*#__PURE__*/ W("<span class=cl-dir data-testid=cl-dir><bdi>"), W3 = /*#__PURE__*/ W("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), G3 = /*#__PURE__*/ W("<span class=cl-name data-testid=cl-name>/"), K3 = /*#__PURE__*/ W("<span class=cl-desc data-testid=cl-desc>"), q3 = /*#__PURE__*/ W("<span class=cl-tag data-testid=cl-source>"), J3 = /*#__PURE__*/ W("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), Y3 = /*#__PURE__*/ W("<div role=option class=cl-row data-testid=complete-row>"), X3 = /*#__PURE__*/ W("<div class=cl-empty data-testid=complete-empty>"), Z3 = /*#__PURE__*/ W("<div class=cl-foot data-testid=complete-truncated>"), Q3 = /*#__PURE__*/ W("<div class=sr-only aria-live=polite data-testid=complete-live>"), $3 = "cl-list", e6 = (e) => `cl-opt-${e}`, t6 = {
	desktop: 32,
	phone: 44
}, n6 = {
	desktop: 8,
	phone: 4.5
}, r6 = 640;
function i6(e) {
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
			var t = V3();
			return Y(t, () => e.t), t;
		})() : U(() => e.t)
	});
}
function a6(e) {
	let t = () => D4(e.item.path, k3(), e.item.dir);
	return [
		(() => {
			var e = H3();
			return Y(e, z(i6, {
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
				var e = U3();
				return Y(e.firstChild, z(i6, {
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
				return W3();
			}
		})
	];
}
var o6 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
function s6(e) {
	if (e.kind === "word") return e.word;
	if (e.kind === "command") return `/${e.c.name}, ${e.c.description}${S4(e.c) ? `, ${S4(e.c)}` : ""}`;
	let { path: t, dir: n, edited: r } = e.item;
	return `${t}${n ? "/" : ""}${n ? ", folder" : ""}${r ? ", edited" : ""}`;
}
function c6(e) {
	let t = e.row;
	return t.kind === "word" ? (() => {
		var e = H3();
		return Y(e, z(i6, {
			get text() {
				return t.word;
			},
			get at() {
				return t.marks;
			}
		})), e;
	})() : t.kind === "file" ? z(a6, { get item() {
		return t.item;
	} }) : [
		(() => {
			var e = G3();
			return e.firstChild, Y(e, () => t.c.name, null), e;
		})(),
		(() => {
			var e = K3();
			return Y(e, () => t.c.description), e;
		})(),
		z(V, {
			get when() {
				return S4(t.c);
			},
			get children() {
				var e = q3();
				return Y(e, () => S4(t.c)), e;
			}
		})
	];
}
function l6(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, r6))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - Zi() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(t6[s], Math.min(t6[s] * n6[s] + 8, o))}px`;
	};
	N(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), P(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), E(() => {
		let e = f3();
		C3() && (e < 0 ? (x3(), t.scrollTop = 0) : queueMicrotask(() => t?.querySelector(`#${e6(e)}`)?.scrollIntoView({ block: "nearest" })));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = J3();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? J(r, n) : t = n, Y(n, z(B, {
			get each() {
				return x3();
			},
			children: (t, n) => (() => {
				var r = Y3();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => {
					T3() || h3(n());
				}), r.$$mousedown = i, r.$$pointerdown = i, Y(r, z(c6, { row: t })), T((e) => {
					var i = e6(n()), a = f3() === n(), o = !!(t.kind === "file" && t.item.dir), s = f3() === n() ? "true" : "false", c = o6(t), l = s6(t);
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
				return U(() => !x3().length)() && D3();
			},
			children: (e) => (() => {
				var t = X3();
				return Y(t, e), t;
			})()
		}), null), Y(n, z(V, {
			get when() {
				return O3();
			},
			children: (e) => (() => {
				var t = Z3();
				return Y(t, e), t;
			})()
		}), null), T((e) => {
			var t = w3() === "file", r = w3() === "word", i = !!T3(), a = E3();
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && n.classList.toggle("cl-words", e.t = r), i !== e.a && n.classList.toggle("cl-passive", e.a = i), a !== e.o && K(n, "aria-label", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function u6() {
	return (() => {
		var e = Q3();
		return Y(e, z3), e;
	})();
}
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/WordChips.tsx
var d6 = /*#__PURE__*/ W("<div class=word-chips role=listbox aria-orientation=horizontal data-testid=word-chips>"), f6 = /*#__PURE__*/ W("<div role=option class=wc-chip data-testid=word-chip><span class=wc-text>"), p6 = 6;
function m6(e) {
	let t, n = D(() => x3().map(K4).join("\n"));
	E(() => {
		n(), t.scrollLeft = 0;
	}), E(() => {
		let e = f3();
		n(), e < 0 || queueMicrotask(() => {
			let n = t.querySelector(`#${e6(e)}`);
			n && (n.offsetLeft - p6 < t.scrollLeft ? t.scrollLeft = n.offsetLeft - p6 : n.offsetLeft + n.offsetWidth + p6 > t.scrollLeft + t.clientWidth && (t.scrollLeft = n.offsetLeft + n.offsetWidth + p6 - t.clientWidth));
		});
	});
	let r = (e) => e.preventDefault();
	return (() => {
		var n = d6();
		n.$$mousedown = r, n.$$pointerdown = r;
		var i = t;
		return typeof i == "function" ? J(i, n) : t = n, K(n, "id", $3), Y(n, z(B, {
			get each() {
				return x3();
			},
			children: (t, n) => (() => {
				var r = f6(), i = r.firstChild;
				return r.$$click = () => e.onChoose(t.word), Y(i, z(i6, {
					get text() {
						return t.word;
					},
					get at() {
						return t.marks;
					}
				})), T((e) => {
					var i = e6(n()), a = f3() === n(), o = f3() === n() ? "true" : "false", s = t.word, c = t.word;
					return i !== e.e && K(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && K(r, "aria-selected", e.a = o), s !== e.o && K(r, "aria-label", e.o = s), c !== e.i && K(r, "data-value", e.i = c), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0
				}), r;
			})()
		})), T(() => K(n, "aria-label", E3())), n;
	})();
}
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/compose-tap.ts
function h6({ before: e, edit: t, from: n, typed: r }, i, a) {
	let { text: o, caret: s } = t;
	return i === o ? !1 : i === e || [r, a].some((e) => !!e && (i === o.slice(0, s) + e + o.slice(s) || i === o.slice(0, n) + e + o.slice(n + e.length)));
}
function g6() {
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
			return t = null, i && h6(i, n, r) ? i.edit : void 0;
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
var _6 = /*#__PURE__*/ W("<span class=atc-pct>%"), v6 = /*#__PURE__*/ W("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), y6 = /*#__PURE__*/ W("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), b6 = /*#__PURE__*/ W("<img class=atc-img alt>"), x6 = /*#__PURE__*/ W("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), S6 = /*#__PURE__*/ W("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), C6 = /*#__PURE__*/ W("<span class=atc-bar><span>"), w6 = /*#__PURE__*/ W("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), T6 = /*#__PURE__*/ W("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), E6 = /*#__PURE__*/ W("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), D6 = (e) => e.preventDefault();
function O6(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = v6(), r = n.firstChild.firstChild.nextSibling;
		return Y(n, z(V, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = _6();
				return Y(t, () => M_(e.c), t.firstChild), t;
			}
		}), null), T((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - M_(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && K(r, "stroke-dasharray", i.t = o), s !== i.a && K(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function k6(e) {
	let t = Dt(), [n, r] = C(0), i, a = D(() => Math.max(0, Math.min(n(), Ng().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = Ng()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		w_(n.key), r && queueMicrotask(() => {
			Ng().length ? s(t < Ng().length ? t : Ng().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : Ng().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => Ng().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		dm({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = y6();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? J(t, e) : i = e, Y(e, z(B, {
			get each() {
				return Ng();
			},
			children: (e, t) => {
				let n = () => Dp(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = S6(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = D6, Y(s, z(V, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = w6(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return Y(t, z(Pc, { get kind() {
									return e.kind;
								} }), r), Y(a, () => n().head), Y(s, () => n().tail), Y(c, () => Ep(e), l), Y(c, () => Tp(e.size), null), Y(t, z(V, {
									get when() {
										return o();
									},
									get children() {
										var t = C6(), n = t.firstChild;
										return T((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? M_(e) : 30}%`;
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
								var t = b6();
								return K(t, "draggable", !1), T(() => K(t, "src", e.thumb)), t;
							})(), z(V, {
								get when() {
									return o();
								},
								get children() {
									return z(O6, { c: e });
								}
							})];
						}
					})), Y(a, z(V, {
						get when() {
							return U(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = x6();
							return t.$$click = () => S_(e.key), t.$$mousedown = D6, Y(t, z(Mc, { get size() {
								return e.thumb ? 18 : 14;
							} })), T((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && K(t, "tabindex", n.e = r), a !== n.t && K(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = D6, Y(l, z(Nc, {})), T((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${Op(e)}, ${j_(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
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
function A6() {
	let e = () => Ng().filter((e) => e.state === "failed");
	return [z(B, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = T6();
			return Y(t, () => e.name, t.firstChild), Y(t, () => e.reason, null), t;
		})()
	}), z(B, {
		get each() {
			return Pg();
		},
		children: (e) => (() => {
			var t = E6();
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
var j6 = /*#__PURE__*/ W("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), M6 = (e) => e.preventDefault(), N6 = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function P6(e) {
	let t;
	return (() => {
		var n = j6(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = M6, Y(r, z(jc, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && v_(t);
		});
		var a = t;
		return typeof a == "function" ? J(a, i) : t = i, T(() => K(i, "accept", e.phone ? N6 : void 0)), n;
	})();
}
G(["mousedown", "click"]);
// src/web/conversation/attachments/intake.ts
var F6 = (e) => !!e && [...e.types].includes("Files");
function I6(e) {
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
function L6(e) {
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
var R6 = /*#__PURE__*/ W("<div class=composer-queue data-testid=composer-queued>"), z6 = /*#__PURE__*/ W("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), B6 = /*#__PURE__*/ W("<div class=composer-queue data-testid=composer-unsent>"), V6 = /*#__PURE__*/ W("<span class=queue-more data-testid=queued-more>+"), H6 = /*#__PURE__*/ W("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), U6 = /*#__PURE__*/ W("<span class=queue-att role=img data-testid=queued-attachments>"), W6 = /*#__PURE__*/ W("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), G6 = /*#__PURE__*/ W("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), K6 = /*#__PURE__*/ W("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), q6 = /*#__PURE__*/ W("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), J6 = /*#__PURE__*/ W("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), Y6 = /*#__PURE__*/ W("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), X6 = /*#__PURE__*/ W("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), Z6 = /*#__PURE__*/ W("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), Q6 = /*#__PURE__*/ W("<div class=sr-only aria-live=polite data-testid=attach-live>"), $6 = /*#__PURE__*/ W("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), eb = /*#__PURE__*/ W("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), tb = /*#__PURE__*/ W("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), nb = /*#__PURE__*/ W("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), rb = /*#__PURE__*/ W("<div class=composer data-testid=composer><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), ib = /*#__PURE__*/ W("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), ab = /Mac|iPhone|iPad/.test(navigator.platform);
function ob(e) {
	let t = Dt(), n = sr();
	return a1(e.session, t), V0(e.session, t, n() === "phone" ? "phone" : "desktop"), _3(t, () => n() === "phone"), e.session.onActivity(y3), O_(e.session.id, t), P(Fn({
		open: (e) => rv("model", e),
		available: W0,
		isOpen: () => I0()?.kind === "model",
		close: iv
	})), E(() => Xg(e.session.state.index?.protocol)), z(V, {
		get when() {
			return n1() || W0() || K0();
		},
		get children() {
			return z(fb, {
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
var sb = 400, cb = 2;
function lb(e) {
	let [t, n] = C(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	E(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, sb));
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
			var e = R6();
			return Y(e, z(B, {
				get each() {
					return i().slice(0, cb);
				},
				children: (e, t) => (() => {
					var n = H6(), r = n.firstChild;
					return r.firstChild, Y(r, z(V, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = U6();
							return Y(t, z(jc, { size: 11 }), null), Y(t, e, null), T(() => K(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), Y(r, () => e.preview, null), Y(n, z(V, {
						get when() {
							return U(() => t() === 1)() && i().length > cb;
						},
						get children() {
							var e = V6();
							return e.firstChild, Y(e, () => i().length - cb, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), z(V, {
		get when() {
			return G_().length;
		},
		get children() {
			var e = B6();
			return Y(e, z(B, {
				get each() {
					return G_().slice(-2);
				},
				children: (e) => (() => {
					var t = W6(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return Y(n, () => e.reason, null), Y(n, (() => {
						var t = U(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), Y(n, (() => {
						var t = U(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => q_(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), Y(e, z(V, {
				get when() {
					return G_().length > cb;
				},
				get children() {
					var e = z6(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, Y(t, () => G_().length - cb, n), e;
				}
			}), null), e;
		}
	})];
}
function ub() {
	return [
		z(V, {
			get when() {
				return z_();
			},
			children: (e) => (() => {
				var t = q6(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return Y(i, () => e().mine), Y(a, () => e().theirs), o.$$click = () => void d1(), q(s, "click", f1, !0), t;
			})()
		}),
		z(V, {
			get when() {
				return U(() => !!L_())() && !z_();
			},
			get children() {
				return G6();
			}
		}),
		z(V, {
			get when() {
				return V_();
			},
			get children() {
				var e = K6();
				return Y(e, V_), e;
			}
		}),
		z(V, {
			get when() {
				return O0();
			},
			children: (e) => (() => {
				var t = J6(), n = t.firstChild, r = n.nextSibling;
				return Y(n, () => e().text), q(r, "click", N0, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function db(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function fb(e) {
	let [t, n] = C(0), r, i, a = () => n1(), o = () => {
		if (!i) return;
		let t;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, n = r?.querySelector(".composer-tray")?.offsetHeight ?? 0, a = r ? r.offsetHeight - i.offsetHeight : 0;
			t = Math.max(36, Math.min(e * .4 - n, e * 2 / 3 - a));
		} else t = window.innerHeight / 3;
		i.style.height = "auto", i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	E(() => {
		e.phone && P(db(() => queueMicrotask(o)));
	}), E(() => {
		N_(), F_(), e_(), queueMicrotask(o);
	}), E(() => {
		K0() || F0(!1);
	}), E(() => {
		W0() || (L0(null), z0(null));
	});
	let s = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), Sn() && $n();
	});
	N(() => s.observe(r)), P(() => {
		s.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let c = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		N3(i.value, e);
	}, l = (e) => {
		x1(e.text, e.caret), o(), c();
	}, u = (e) => {
		if (!i) return;
		let t = R3(i.value, e);
		t && l(t);
	}, d = g6();
	E(() => d.changed(N_()));
	let f = (e) => {
		if (!i) return;
		c();
		let t = x3().findIndex((t) => K4(t) === e), n = i.value, r = d.composing(), a = t < 0 ? void 0 : R3(n, t);
		if (!a) return;
		d.drop(), l(a);
		let o = a.caret - e.length;
		r && d.arm({
			before: n,
			edit: a,
			from: o,
			typed: n.slice(o, n.length - (a.text.length - a.caret))
		});
	}, p = {
		start: () => d.start(),
		end: (e) => {
			let t = i && d.end(i.value, e.data);
			t && l(t);
		},
		input: (e) => d.input(i.value, e.inputType ?? ""),
		blur: () => d.blur()
	}, m = () => e.phone && w3() === "word", h = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), g = (e) => {
		if (!e.isComposing) {
			if (Ky(e)) e.preventDefault(), e.stopPropagation(), Z0();
			else {
				if (!e.altKey && !e.metaKey && !e.ctrlKey) {
					let t = L3(e.key, e.shiftKey);
					if (t) {
						e.preventDefault(), t === "close" && e.stopPropagation(), t === "choose" && u();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), u1(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), y1("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), r1() && y1("steer"));
			}
		}
	}, _ = async (t) => {
		d.drop(), await y1(t), !e.phone || V_() || N_() || e_() || _1() || (i?.blur(), $n());
	};
	E(() => {
		let e = _1();
		e && (n_() || !g1() || !a() ? v1(null) : t_() || (v1(null), queueMicrotask(() => void _(e))));
	});
	let v = () => a() ? h1() : null, y = (t) => {
		if (e.phone || !Qg()) return;
		let n = I6(t.clipboardData);
		n && (t.preventDefault(), v_(n, { pasted: !0 }));
	}, b = ab ? "⌘" : "Ctrl", x = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", S = () => a() ? P3(N_()) : null, w = () => !!S()?.entry, D = () => C3() && !T3();
	return (() => {
		var s = rb(), l = s.firstChild, d = l.firstChild, C = d.nextSibling, E = r;
		return typeof E == "function" ? J(E, s) : r = s, Y(s, z(ub, {}), l), Y(s, z(V, {
			get when() {
				return U(() => !(!S() || S().entry))() && !D();
			},
			get children() {
				var e = Y6(), t = e.firstChild;
				return t.firstChild, Y(t, () => S().name, null), e;
			}
		}), l), Y(s, z(V, {
			get when() {
				return U(() => !!(e.phone && F_() && w()))() && !D();
			},
			get children() {
				var e = X6();
				return Y(e, () => S().entry.description), e;
			}
		}), l), Y(s, z(lb, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), l), Y(s, z(V, {
			get when() {
				return a();
			},
			get children() {
				return [
					z(A6, {}),
					z(V, {
						get when() {
							return v();
						},
						get children() {
							var e = Z6();
							return Y(e, v), e;
						}
					}),
					z(V, {
						get when() {
							return e_();
						},
						get children() {
							return z(k6, { onEmpty: () => i?.focus() });
						}
					}),
					z(pb, {
						get phone() {
							return e.phone;
						},
						grow: o,
						onKey: g,
						sync: c,
						nav: h,
						onPaste: y,
						setRef: (e) => {
							i = e;
						},
						composition: p,
						get children() {
							return z(V, {
								get when() {
									return U(() => !!C3())() && m();
								},
								get children() {
									return z(m6, { onChoose: f });
								}
							});
						}
					}),
					z(V, {
						get when() {
							return U(() => !!C3())() && !m();
						},
						get children() {
							return z(l6, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: u
							});
						}
					}),
					z(u6, {}),
					(() => {
						var e = Q6();
						return Y(e, Ig), e;
					})()
				];
			}
		}), l), Y(d, z(V, {
			get when() {
				return U(() => !(e.phone || !a()))() && Qg();
			},
			get children() {
				return z(P6, { phone: !1 });
			}
		}), null), Y(d, z(V, {
			get when() {
				return W0();
			},
			get children() {
				return [z(A2, { get short() {
					return e.phone;
				} }), z(j2, {})];
			}
		}), null), Y(C, z(V, {
			get when() {
				return U(() => !!a())() && F_();
			},
			get children() {
				return z(V, {
					get when() {
						return w();
					},
					get fallback() {
						return [
							b,
							"+Enter send",
							U(() => r1() ? " · Alt+Enter steer" : ""),
							" · Esc leave"
						];
					},
					get children() {
						var e = $6(), t = e.firstChild;
						return t.firstChild, t.nextSibling, Y(t, () => S().name, null), Y(e, () => S().entry.description, null), e;
					}
				});
			}
		})), Y(l, z(V, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return z(L2, {
					isMac: ab,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), Y(l, z(V, {
			get when() {
				return a();
			},
			get children() {
				return [
					z(V, {
						get when() {
							return r1();
						},
						get children() {
							var e = eb();
							return e.$$click = () => void _("steer"), e.$$mousedown = (e) => e.preventDefault(), T((t) => {
								var n = U_() || !g1() || !!v(), r = v() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && K(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var n = tb();
						return n.$$click = () => void _("submit"), n.$$mousedown = (e) => e.preventDefault(), Y(n, (() => {
							var n = U(() => !!_1());
							return () => n() ? e.phone ? "Waiting…" : "Sending when uploaded…" : U(() => !!w())() ? "Run" : t() ? "Queue" : "Send";
						})()), T((e) => {
							var r = v() ?? (_1() ? "Sends once the attachments are uploaded" : w() ? `Run /${S().name} (${b}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${b}+Enter)` : `Send (${b}+Enter)`), i = _1() ? "Sending when uploaded" : w() ? `Run /${S().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = _1() ? "" : void 0, s = v() ? "composer-blocked" : void 0, c = U_() || !g1() || !!v();
							return r !== e.e && K(n, "title", e.e = r), i !== e.t && K(n, "aria-label", e.t = i), a !== e.a && K(n, "data-waiting", e.a = a), o !== e.o && K(n, "data-armed", e.o = o), s !== e.i && K(n, "aria-describedby", e.i = s), c !== e.n && (n.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), n;
					})(),
					z(V, {
						get when() {
							return _1();
						},
						get children() {
							var e = nb();
							return e.$$click = () => v1(null), e.$$mousedown = (e) => e.preventDefault(), Y(e, z(Nc, { size: 12 })), e;
						}
					})
				];
			}
		}), null), Y(s, z(V, {
			get when() {
				return U(() => !!W0())() && I0();
			},
			keyed: !0,
			children: (e) => z(G2, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: r,
				get children() {
					return z(V, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return z(b4, {});
						},
						get children() {
							return z(e4, {});
						}
					});
				}
			})
		}), null), Y(s, z(V, {
			get when() {
				return U(() => !!W0())() && R0();
			},
			keyed: !0,
			children: (e) => z(n4, { get title() {
				return x();
			} })
		}), null), T((t) => {
			var n = !!F_(), r = !!U_(), i = !!e.phone, o = !a(), c = !!(B0() || C3()), u = !!(a() && e_() > 0), d = !!(W0() || !e.phone && a() && Qg());
			return n !== t.e && s.classList.toggle("focused", t.e = n), r !== t.t && s.classList.toggle("sending", t.t = r), i !== t.a && s.classList.toggle("phone", t.a = i), o !== t.o && s.classList.toggle("no-field", t.o = o), c !== t.i && s.classList.toggle("pop-open", t.i = c), u !== t.n && s.classList.toggle("has-att", t.n = u), d !== t.s && l.classList.toggle("has-tools", t.s = d), t;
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
function pb(e) {
	let t;
	return N(() => {
		e.setRef(t), e1(t), P(S1()), P(() => {
			e1(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = ib(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		Y(r, z(V, {
			get when() {
				return U(() => !!e.phone)() && Qg();
			},
			get children() {
				return z(P6, { phone: !0 });
			}
		})), q(i, "compositionend", e.composition.end), q(i, "compositionstart", e.composition.start), q(i, "click", e.sync, !0), i.$$keyup = (t) => {
			(!e.nav.has(t.key) || t.key.startsWith("Arrow") && M3()) && e.sync();
		}, q(i, "paste", e.onPaste), q(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			e.composition.blur(), I_(!1), e.sync(), u1();
		}), i.addEventListener("focus", () => {
			I_(!0), l1(), v3(), e.sync();
		}), i.$$input = (t) => {
			e.composition.input(t), P_(t.currentTarget.value), e.grow(), e.sync();
		};
		var o = t;
		return typeof o == "function" ? J(o, i) : t = i, K(i, "spellcheck", !1), Y(n, () => e.children, a), Y(a, z(V, {
			get when() {
				return e.phone;
			},
			get children() {
				return [z(V, {
					get when() {
						return U(() => !!W0())() && !F_();
					},
					get children() {
						return z(M2, {});
					}
				}), z(L2, {
					isMac: ab,
					phone: !0
				})];
			}
		})), T((t) => {
			var n = e.phone ? "Write the next prompt" : "Write the next prompt (i)", r = W0() ? "combobox" : void 0, a = W0() ? "true" : void 0, o = W0() ? "list" : void 0, s = W0() ? C3() ? "true" : "false" : void 0, c = W0() ? $3 : void 0, l = j3() === void 0 ? void 0 : e6(j3());
			return n !== t.e && K(i, "placeholder", t.e = n), r !== t.t && K(i, "role", t.t = r), a !== t.a && K(i, "aria-multiline", t.a = a), o !== t.o && K(i, "aria-autocomplete", t.o = o), s !== t.i && K(i, "aria-expanded", t.i = s), c !== t.n && K(i, "aria-controls", t.n = c), l !== t.s && K(i, "aria-activedescendant", t.s = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), T(() => i.value = N_()), n;
	})();
}
G([
	"mousedown",
	"click",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var mb = /*#__PURE__*/ W("<div class=files-edge data-testid=files-edge>"), hb = /*#__PURE__*/ W("<button type=button class=fp-review data-testid=files-review title=\"Review every change of the session\">Review changes"), gb = /*#__PURE__*/ W("<ul>"), _b = /*#__PURE__*/ W("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), vb = /*#__PURE__*/ W("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), yb = /*#__PURE__*/ W("<span class=fp-nomd>not Markdown"), bb = /*#__PURE__*/ W("<button type=button class=fp-diff data-testid=files-diff>Diff"), xb = /*#__PURE__*/ W("<li class=fp-row><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function Sb(e, t) {
	let n = Dt(), r = e.useTurn(t), [i] = k(() => {
		let e = r();
		return e.state === "data" && _r() ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => wr.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = Tr((await Ir(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function Cb(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = D(() => Cr(t(), wn(), vr())), i = Sb(e.session, wn), a = () => t()?.files.length ?? 0;
	E(() => {
		Z().classList.toggle("files-visible", _r());
	});
	let o = () => bi(e.session.state), s = () => vr() ? "s" : `t:${wn()}`, c = (e) => {
		ur() && vn(!1), xi({
			scope: e ? s() : "s",
			...e ? { path: e } : {}
		});
	}, l = (e) => {
		if (o() && !e.isMarkdown) return c(e.path);
		xr(s()), Er(e.path);
	};
	return z(V, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = mb();
				return q(e, "mouseleave", gr), q(e, "mouseenter", hr), e;
			})(), (() => {
				var e = _b(), t = e.firstChild.firstChild, a = t.nextSibling, s = a.nextSibling;
				return q(e, "mouseleave", gr), q(e, "mouseenter", hr), Y(t, (() => {
					var e = U(() => !!vr());
					return () => e() ? "All edited files" : `Edited in turn ${wn()}`;
				})()), a.$$click = () => yr(!vr()), q(s, "click", yn, !0), Y(e, z(V, {
					get when() {
						return o();
					},
					get children() {
						var e = hb();
						return e.$$click = () => c(), e;
					}
				}), null), Y(e, z(V, {
					get when() {
						return r().length;
					},
					get fallback() {
						return vb();
					},
					get children() {
						var e = gb();
						return Y(e, z(B, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = xb(), r = t.firstChild, a = r.firstChild, s = a.nextSibling;
								return r.$$click = () => l(e), Y(a, () => Sr(n(), e.path)), Y(s, z(V, {
									get when() {
										return !vr();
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
										return yb();
									}
								}), null), Y(t, z(V, {
									get when() {
										return o();
									},
									get children() {
										var t = bb();
										return t.$$click = () => c(e.path), T((r) => {
											var i = `Diff of ${Sr(n(), e.path)}`, a = vr() ? "Its change over the session" : `Its change in turn ${wn()}`;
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
					var n = !!_r(), r = !!_n(), i = !_r(), o = !!vr(), c = !!_n();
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
var wb = /*#__PURE__*/ W("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), Tb = /*#__PURE__*/ W("<div class=\"rv-seg fv-switch\"role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=true data-testid=fv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=false data-testid=fv-diff>Diff"), Eb = /*#__PURE__*/ W("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function Db(e) {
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
		})), P(Or());
	});
	let d = e.session.state.status;
	E(() => {
		let t = e.session.state.status, n = X();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), E(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Jl(e, { demote: !1 }).then(async (e) => {
			t === c && (await ru(r, e), t === c && ($c(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), N(() => {
		let e = (e) => {
			if (!X() || hn() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), Dr();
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
		var t = wb(), i = t.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
		t.addEventListener("wheel", (e) => e.stopPropagation());
		var u = n;
		typeof u == "function" ? J(u, t) : n = t, q(a, "click", Dr, !0), Y(s, (() => {
			var e = U(() => !!X());
			return () => e() ? Sr(f(), X()) : "";
		})()), Y(i, z(V, {
			get when() {
				return U(() => !!bi(e.session.state))() && X();
			},
			children: (e) => (() => {
				var t = Tb(), n = t.firstChild.nextSibling;
				return n.$$click = () => xi({
					scope: br(),
					path: e(),
					fromFile: !0
				}), t;
			})()
		}), null), Y(t, z(V, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = Eb(), n = t.firstChild;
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
async function Ob(e, t, n) {
	Ci(), await ta(() => !gi(), 2e3), e.ensureLoaded(t), Qn(t, { align: "start" });
	let r = await ta(() => {
		let n = e.state.turns[t];
		return n?.state === "data" ? n : null;
	}, 4e3);
	if (!r) return;
	for (let e of r.turn.items) e.kind === "tools" && e.calls.some((e) => e.id === n) && (fn(`g:${e.calls[0].id}`, !0), fn(`c:${n}`, !0));
	let i = await ta(() => document.querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3);
	i && (await ra(i), nr(), window.scrollBy({
		top: i.getBoundingClientRect().top - $i() - 8,
		behavior: "instant"
	}), i.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/review/FileList.tsx
var kb = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-list-cut>Showing <!> of <!> files: not all are listed."), Ab = /*#__PURE__*/ W("<nav class=rv-list aria-label=\"Changed files\"data-testid=rv-list><ul>"), jb = /*#__PURE__*/ W("<span class=add>+"), Mb = /*#__PURE__*/ W("<span class=del>−"), Nb = /*#__PURE__*/ W("<li><button type=button class=rv-li data-testid=rv-li><span class=rv-li-path><span class=rv-li-dir></span><span class=rv-li-name></span></span><span class=rv-li-counts></span><span class=rv-tick aria-hidden=true>"), Pb = /*#__PURE__*/ W("<span class=rv-dim> edit<!> · turn<!> ");
function Fb(e) {
	return (() => {
		var t = Ab(), n = t.firstChild;
		return Y(t, z(V, {
			get when() {
				return e.truncated;
			},
			get children() {
				var t = kb(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
				return r.nextSibling, Y(t, () => e.files.length.toLocaleString("en-US"), n), Y(t, () => (e.total ?? 0).toLocaleString("en-US"), r), t;
			}
		}), n), Y(n, z(B, {
			get each() {
				return e.files;
			},
			children: (t) => {
				let [n, r] = Pu(e.shown(t.path)), i = () => t.add !== void 0 && t.add >= 0;
				return (() => {
					var a = Nb(), o = a.firstChild, s = o.firstChild, c = s.firstChild, l = c.nextSibling, u = s.nextSibling, d = u.nextSibling;
					return o.$$click = () => e.onPick(t.path), Y(o, z(Xd, { get status() {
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
									var n = Pb(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling.nextSibling;
									return a.nextSibling, Y(n, e, r), Y(n, () => e() === 1 ? "" : "s", i), Y(n, () => t.turns.length === 1 ? "" : "s", a), Y(n, () => t.turns.join(", "), null), n;
								})()
							});
						},
						get children() {
							return [
								(() => {
									var e = jb();
									return e.firstChild, Y(e, () => t.add, null), e;
								})(),
								" ",
								(() => {
									var e = Mb();
									return e.firstChild, Y(e, () => t.del ?? 0, null), e;
								})()
							];
						}
					})), Y(d, () => e.viewed(t.path) ? "✓" : ""), T((n) => {
						var r = e.current === t.path, a = !!e.viewed(t.path), s = t.path, c = e.current === t.path ? "true" : void 0, l = `${e.shown(t.path)}, ${t.status ? Iu[t.status] : "changed"}${i() ? `, ${t.add} added, ${t.del ?? 0} removed` : ""}${e.viewed(t.path) ? ", viewed" : ""}`;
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
var Ib = 300;
function Lb(e, t) {
	let n = e.state.turns[t];
	if (n?.state !== "data") return "";
	let r = [];
	for (let e of n.turn.items) if (e.kind === "tools") for (let t of e.calls) (t.change || t.status !== "running") && r.push(`${t.id}:${t.change?.ref ?? t.status}`);
	return r.join(",");
}
var Rb = (e) => {
	let t = e.state.index?.turns.at(-1);
	return t && !t.sealed ? t.n : null;
};
function zb(e, t) {
	return x((n) => {
		let r = mi(e.key), i = hi(e.key), a = pi(e.key), o, s = (e) => {
			clearTimeout(o), o = setTimeout(e, Ib);
		};
		if (r !== null) E(M(() => Rb(t) === r ? Lb(t, r) : null, (t, n) => {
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
			let e = Rb(t);
			return e === null ? null : Lb(t, e);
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
var Bb = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function Vb(e) {
	let t = (t) => {
		if (t.isComposing || hn() || w1() || B0() || Bb(t.target)) return;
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
// src/web/conversation/review/agents.ts
function Hb(e, t) {
	if (!e.agents.on()) return [];
	let n = e.agents.state, r = /* @__PURE__ */ new Set(), i = e.state.turns[t];
	if (i?.state === "data") {
		for (let e of i.turn.items) if (e.kind === "tools") for (let t of e.calls) t.agent && r.add(t.agent);
	}
	for (let e of n.order) n.agents[e]?.turn === t && r.add(e);
	return [...r].map((e) => n.agents[e]).filter((e) => !!e && (e.edits ?? 0) > 0).sort((e, t) => e.startedAt - t.startedAt).map((e) => e.id);
}
var Ub = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]);
function Wb(e, t, n, r) {
	let i = D(() => {
		let n = t(), r = n ? mi(n) : null;
		return r === null ? [] : Hb(e, r);
	}, [], { equals: Ub }), a = /* @__PURE__ */ new Map(), [o, s] = C([]);
	return E(M(i, (t) => {
		for (let [e, n] of a) t.includes(e) || (n.stop(), a.delete(e));
		for (let i of t) {
			if (a.has(i)) continue;
			let t = vd(`a:${i}`, {
				session: e,
				client: n,
				onChange: r
			});
			t.refresh();
			let o = zb(t, e);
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
var Gb = (e) => e ? `${e.type}${e.description ? `: ${e.description}` : ""}` : "Agent";
function Kb(e) {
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
		i !== void 0 && i >= 0 && (t.add += i, t.del += a ?? 0, t.known++), n.key && r?.state === "ready" && Vi(Li(n.key, e.path), r.data.sig) && t.viewed++;
	}
	return t;
}
var qb = (e, t, n, r) => [{
	model: e,
	key: t,
	files: n
}, ...r.map((e) => ({
	model: e.model,
	key: e.model.key,
	files: e.model.list().files
}))], Jb = /*#__PURE__*/ W("<button type=button class=rv-icon data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), Yb = /*#__PURE__*/ W("<button type=button class=rv-icon data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), Xb = /*#__PURE__*/ W("<span class=add>+"), Zb = /*#__PURE__*/ W("<span class=del>−"), Qb = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-list-btn title=\"Files (t)\">Files"), $b = /*#__PURE__*/ W("<div class=rv-seg role=group aria-label=\"Diff view\"><button type=button class=rv-seg-btn data-testid=rv-unified>Unified</button><button type=button class=rv-seg-btn data-testid=rv-split>Split"), e8 = /*#__PURE__*/ W("<span class=\"rv-dim rv-ago\"data-testid=rv-ago>"), t8 = /*#__PURE__*/ W("<button type=button class=rv-btn data-testid=rv-refresh title=\"Refresh (r)\">"), n8 = /*#__PURE__*/ W("<div class=rv-dropdown data-testid=rv-dropdown>"), r8 = /*#__PURE__*/ W("<div class=rv-side>"), i8 = /*#__PURE__*/ W("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), a8 = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), o8 = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), s8 = /*#__PURE__*/ W("<div class=\"rv-note rv-err\"data-testid=rv-refresh-failed> <button type=button class=rv-btn>Retry"), c8 = /*#__PURE__*/ W("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), l8 = /*#__PURE__*/ W("<div class=review-view data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rv-bar data-testid=rv-bar><div class=rv-bar-row><button type=button class=\"btn btn-text\"data-testid=review-back title=\"Back to the conversation (Esc)\">← Conversation</button><h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: </h2><div class=\"rv-seg rv-scopes\"role=group aria-label=Scope><span class=rv-turn-step><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button></span><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><span class=rv-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></span><span class=rv-spacer></span></div></div><div class=rv-body><div class=rv-col data-testid=rv-col><div class=rv-files></div></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), u8 = /*#__PURE__*/ W("<div class=rv-seg role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=false data-testid=rv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=true data-testid=rv-diff>Diff"), d8 = /*#__PURE__*/ W("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), f8 = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable> <button type=button class=rv-btn>Retry"), p8 = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\">Loading…"), m8 = /*#__PURE__*/ W("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), h8 = 900, g8 = 1e3, _8 = 1500;
function v8(e) {
	let t = gu(Dt()), n, r, i, a, [o, s] = C(null), [c, l] = C(), [u, d] = C(0), [f, p] = C(1200), [m, h] = C(!1), [g, _] = C(""), [v, y] = C(Date.now()), [b, x] = C(!1), [S, w] = C(48), O = gi, k = () => O()?.scope ?? null, A = () => e.session.state.index?.meta?.workspace, F = () => o()?.list() ?? {
		state: "loading",
		files: []
	}, I = () => F().files, ee = D(() => I().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), te = (e) => I().find((t) => t.path === e) ?? { path: e }, ne = () => u() >= h8, re = () => ii() === "split" && ne() ? "split" : "unified", L = () => f() < g8, ie = () => Ni() && !L(), ae = () => {
		let e = k();
		return e ? hi(e) : null;
	}, oe = (e) => ae() ? e : Sr(A(), e), se = (e) => ae() ? `${F().root ?? ""}/${e}` : e, ce = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), le = () => n.getBoundingClientRect().top + r.getBoundingClientRect().height, ue = () => [...i.querySelectorAll(".rv-files section.rv-file")], de = (e) => ue().find((t) => t.dataset.path === e), fe = null, R = 0, pe = 0;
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
		(!fe || performance.now() > pe) && (fe = me()), pe = performance.now() + _8, e?.(), queueMicrotask(ge), requestAnimationFrame(ge);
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
		}, n) for (let e of Eu(n, t.files)) xe(e);
	}), E(M(k, (r) => {
		if (j(o)?.dispose(), !r) {
			s(null);
			return;
		}
		let a = vd(r, {
			session: e.session,
			client: t,
			onChange: Se
		});
		s(a), l(Bi(r).current), a.refresh();
		let c = zb(a, e.session);
		P(() => {
			c(), a.dispose();
		});
		let u = j(O);
		ta(() => (a.list().state !== "loading" || a.list().files.length) && i.isConnected, 8e3).then(() => {
			k() === r && (u?.agent ? ke(u.agent, u.path) : u?.path ? Oe(u.path) : n.scrollTop = Bi(r).scroll);
		});
	})), E(M(() => O()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !O()?.agent && Oe(e);
	}, { defer: !0 })), E(M(() => O()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && ke(e, O()?.path);
	}, { defer: !0 }));
	let we = Wb(e.session, k, t, Se);
	E(M(() => !!O(), (e) => {
		Z().classList.toggle("review-open", e), e && queueMicrotask(() => a?.focus({ preventScroll: !0 }));
	})), P(() => Z().classList.remove("review-open"));
	let Te = () => {
		let e = k();
		e && (Bi(e).scroll = n.scrollTop);
	};
	N(() => {
		P(Ei());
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
			r && (Bi(r).current = n);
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
		ta(() => (r === R ? a() : null) || (r === R ? null : "gone"), 8e3).then((e) => {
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
	async function Ne(e) {
		let t = ++Me, r = le(), i = (e) => {
			let t = e.closest("section")?.querySelector(".rv-fhead");
			return e.getBoundingClientRect().top - r - (t?.getBoundingClientRect().height ?? 36);
		}, a = (e) => {
			R++, n.scrollTop += i(e);
			let t = e.closest("section")?.getAttribute("data-path");
			t && l(t);
		}, s = I(), c = je(), u = de(s[c]?.path ?? ""), d = u ? [...u.querySelectorAll(".diff-hunk-head")] : [], f = e > 0 ? d.find((e) => i(e) > 2) : [...d].reverse().find((e) => i(e) < -2);
		if (f) return a(f);
		for (let r = c + e; r >= 0 && r < s.length; r += e) {
			let i = s[r], c = Li(k(), i.path);
			(Ri(c).collapsed ?? Mu({
				path: i.path,
				status: i.status,
				add: i.add ?? 0,
				del: i.del ?? 0
			})) && zi(c, { collapsed: !1 }), R++;
			let l = de(i.path);
			l && (n.scrollTop += l.getBoundingClientRect().top - le());
			let u = await ta(() => {
				let t = de(i.path), n = o()?.file(i.path);
				if (!t || !n || n.state === "loading") return null;
				let r = [...t.querySelectorAll(".diff-hunk-head")];
				return r.length ? e > 0 ? r[0] : r.at(-1) : n.state === "ready" && !n.data.net?.hunks.length && !n.data.edits.some((e) => e.hunks.length) ? "none" : null;
			}, 4e3, () => t !== Me);
			if (t !== Me || !u) return;
			if (u !== "none") return await new Promise((e) => requestAnimationFrame(e)), a(u);
		}
	}
	N(() => {
		let e;
		E(M(() => !!O(), (t) => {
			e?.(), e = void 0, t && (e = Vb({
				close: Ci,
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
				toggleSplit: () => _e(si),
				collapseCurrent: () => {
					let e = Ae();
					if (!e) return;
					let t = Li(k(), e), n = I().find((t) => t.path === e), r = Ri(t).collapsed ?? Mu({
						path: e,
						status: n?.status,
						add: n?.add ?? 0,
						del: n?.del ?? 0
					});
					zi(t, { collapsed: !r }), r || Oe(e);
				},
				toggleAll: () => {
					let e = k(), t = I().some((t) => !(Ri(Li(e, t.path)).collapsed ?? Mu({
						path: t.path,
						status: t.status,
						add: t.add ?? 0,
						del: t.del ?? 0
					})));
					_e(() => {
						for (let n of I()) zi(Li(e, n.path), { collapsed: t });
					});
				},
				markViewed: () => {
					let e = Ae(), t = e ? o()?.file(e) : void 0;
					if (!e || t?.state !== "ready") return;
					let n = Li(k(), e);
					Vi(n, t.data.sig) ? (Ui(n, null), zi(n, { collapsed: !1 })) : (Ui(n, t.data.sig), zi(n, { collapsed: !0 }), Oe(e));
				},
				toggleList: () => {
					L() ? h(!m()) : Pi(!Ni());
				},
				switchBase: () => Si({ scope: k() === "g:head" ? "g:branch" : "g:head" }),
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
	let Fe = D(() => Kb(qb(o(), k(), I(), we()))), Ie = () => {
		let e = F().fetchedAt;
		if (!e) return "";
		let t = Math.max(0, Math.round((v() - e) / 1e3));
		return t < 5 ? "fetched just now" : t < 60 ? `fetched ${t} s ago` : `fetched ${Math.round(t / 60)} min ago`;
	}, Le = (e) => {
		let t = mi(k());
		if (t === null) return;
		let n = ce(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && Si({ scope: `t:${r}` });
	}, Re = () => {
		let e = k();
		return e && mi(e) !== null ? e : `t:${ce().at(-1) ?? 1}`;
	}, ze = () => {
		let e = k();
		if (!e) return "";
		let t = mi(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, Ve = () => z(Fb, {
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
			return t?.state === "ready" && Vi(Li(k(), e), t.data.sig);
		}
	});
	return (() => {
		var t = l8(), s = t.firstChild, c = s.firstChild, l = c.firstChild, u = l.nextSibling;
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
		typeof P == "function" ? J(P, s) : r = s, q(l, "click", Ci, !0);
		var le = a;
		typeof le == "function" ? J(le, u) : a = u, Y(u, ze, null), Y(c, z(V, {
			get when() {
				return U(() => !!O()?.fromFile)() && O()?.path;
			},
			children: (e) => (() => {
				var t = u8(), n = t.firstChild;
				return n.$$click = () => wi(e()), t;
			})()
		}), d), p.$$click = () => Si({ scope: Re() }), Y(p, () => mi(Re()), null), Y(f, z(V, {
			get when() {
				return mi(k() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = Jb();
					return e.$$click = () => Le(-1), T(() => e.disabled = !ce().some((e) => e < mi(k()))), e;
				})(), (() => {
					var e = Yb();
					return e.$$click = () => Le(1), T(() => e.disabled = !ce().some((e) => e > mi(k()))), e;
				})()];
			}
		}), null), _.$$click = () => Si({ scope: "s" }), v.$$click = () => Si({ scope: "g:head" }), y.$$click = () => Si({ scope: "g:branch" }), Y(x, () => Fe().files, S), Y(x, () => Fe().files === 1 ? "" : "s", C), Y(x, z(V, {
			get when() {
				return Fe().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = Xb();
						return e.firstChild, Y(e, () => Fe().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = Zb();
						return e.firstChild, Y(e, () => Fe().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), C), Y(C, () => Fe().viewed, w), Y(C, () => Fe().files, E), Y(c, z(V, {
			get when() {
				return L() || !Ni();
			},
			get children() {
				var e = Qb();
				return e.$$click = () => L() ? h(!m()) : Pi(!0), T(() => K(e, "aria-expanded", m())), e;
			}
		}), null), Y(c, z(V, {
			get when() {
				return ne();
			},
			get children() {
				var e = $b(), t = e.firstChild, n = t.nextSibling;
				return t.$$click = () => {
					ii() !== "unified" && _e(si);
				}, n.$$click = () => {
					ii() !== "split" && _e(si);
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
					var e = e8();
					return Y(e, Ie), e;
				})(), (() => {
					var e = t8();
					return e.$$click = () => void Pe(), Y(e, () => b() ? "Refreshing…" : "Refresh"), T(() => e.disabled = b()), e;
				})()];
			}
		}), null), Y(s, z(V, {
			get when() {
				return U(() => !!ae())() && F().base;
			},
			children: (e) => (() => {
				var t = d8();
				return t.firstChild, Y(t, () => e().label, null), t;
			})()
		}), null), Y(s, z(V, {
			get when() {
				return U(() => !!m())() && L();
			},
			get children() {
				var e = n8();
				return e.$$keydown = (e) => {
					e.key === "Escape" && (e.stopPropagation(), h(!1));
				}, Y(e, Ve), e;
			}
		}), null), Y(D, z(V, {
			get when() {
				return ie();
			},
			get children() {
				var e = r8();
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
						var e = i8(), t = e.firstChild, n = t.nextSibling;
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
						return a8();
					}
				}),
				z(H, {
					get when() {
						return U(() => !I().length)() && !we().length;
					},
					get children() {
						var e = o8(), t = e.firstChild.nextSibling;
						return t.nextSibling, Y(e, () => ze().toLowerCase(), t), e;
					}
				})
			];
		} }), j), Y(A, z(V, {
			get when() {
				return U(() => F().state === "error")() && I().length;
			},
			get children() {
				var e = s8(), t = e.firstChild, n = t.nextSibling;
				return Y(e, () => F().message, t), n.$$click = () => void Pe(), e;
			}
		}), j), Y(A, z(V, {
			get when() {
				return we().length;
			},
			get children() {
				var e = c8(), t = e.firstChild.nextSibling;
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
				children: (r, i) => z(Zd, {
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
					onShowInConversation: (t, n) => void Ob(e.session, t, n),
					onOpenTurn: (e, t) => Si({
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
			children: (t) => z(y8, {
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
			var n = !$r(), r = !O(), i = mi(k() ?? "s") !== null, a = k() === "s", o = k() === "g:head", s = k() === "g:branch", c = !!ie();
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
function y8(e) {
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
		var s = m8(), c = s.firstChild, l = c.firstChild.nextSibling.nextSibling, u = l.firstChild.nextSibling;
		u.nextSibling;
		var d = l.nextSibling;
		return Y(c, () => Gb(t()), l), Y(l, () => r().length, u), Y(l, () => r().length === 1 ? "" : "s", null), Y(c, z(V, {
			get when() {
				return r().length;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = Xb();
						return e.firstChild, Y(e, () => o().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = Zb();
						return e.firstChild, Y(e, () => o().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), d), d.$$click = () => void Ev(e.session, e.part.id), Y(s, z(Be, { get children() {
			return [z(H, {
				get when() {
					return n().state === "unavailable" || n().state === "error" && !r().length;
				},
				get children() {
					var t = f8(), r = t.firstChild, i = r.nextSibling;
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
					return p8();
				}
			})];
		} }), null), Y(s, z(B, {
			get each() {
				return i();
			},
			children: (t, n) => z(Zd, {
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
				onShowInConversation: (t, n) => void Dv(e.session, e.part.id, n),
				onOpenTurn: () => {},
				get onRendered() {
					return e.onRendered;
				}
			})
		}), null), T((n) => {
			var r = e.part.id, i = `Changes by ${Gb(t())}`, a = t()?.turn === void 0, o = t()?.turn === void 0 ? "not placed yet" : void 0, c = `Show ${Gb(t())} in the conversation`;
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
var b8 = (e, t, n) => n <= 700 && Math.abs(e) >= 60 && Math.abs(e) >= 1.6 * Math.abs(t), x8 = ".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer";
function S8(e, t = null, n = x8) {
	for (let r = e; r && r !== t && r !== document.body; r = r.parentElement) {
		if (r.matches(n)) return !0;
		if (r.scrollWidth > r.clientWidth + 1) {
			let e = getComputedStyle(r).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function C8() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		!gi() && !In() && n && r && r.contains(n) && !S8(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || hn() || X() || gi() || In() || w1() || an() || B0() || C3()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x;
		b8(i, r.clientY - n.y, t.timeStamp - n.t) && (i > 0 ? p2() : m2());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/review/phone/swipe.ts
var w8 = "input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu";
function T8(e, t) {
	let n = null, r = (t) => {
		if (n = null, t.touches.length !== 1) return;
		let r = t.target;
		r && !S8(r, e, w8) && (n = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, i = (e) => {
		let r = n;
		if (n = null, !r || e.changedTouches.length !== 1 || e.touches.length) return;
		let i = e.changedTouches[0], a = i.clientX - r.x;
		b8(a, i.clientY - r.y, e.timeStamp - r.t) && (a < 0 ? t.next() : t.prev());
	}, a = () => {
		n = null;
	};
	return e.addEventListener("touchstart", r, { passive: !0 }), e.addEventListener("touchend", i, { passive: !0 }), e.addEventListener("touchcancel", a, { passive: !0 }), () => {
		e.removeEventListener("touchstart", r), e.removeEventListener("touchend", i), e.removeEventListener("touchcancel", a);
	};
}
// src/web/conversation/review/phone/ReviewPhone.tsx
var E8 = /*#__PURE__*/ W("<h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: "), D8 = /*#__PURE__*/ W("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), O8 = /*#__PURE__*/ W("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), k8 = /*#__PURE__*/ W("<span class=add>+"), A8 = /*#__PURE__*/ W("<span class=del>−"), j8 = /*#__PURE__*/ W("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), M8 = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), N8 = /*#__PURE__*/ W("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), P8 = /*#__PURE__*/ W("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), F8 = /*#__PURE__*/ W("<button type=button role=menuitem data-testid=rvp-view>"), I8 = /*#__PURE__*/ W("<div class=rvp-menu role=menu data-testid=rvp-menu><button type=button role=menuitem data-testid=rvp-copy-path></button><button type=button role=menuitemcheckbox data-testid=rvp-wrap></button><button type=button role=menuitemcheckbox data-testid=rvp-viewed>"), L8 = /*#__PURE__*/ W("<div class=rvp-screen data-testid=rvp-file-screen><div class=rvp-bar><div class=rvp-row><button type=button class=rvp-back data-testid=rvp-back-list aria-label=\"Back to the files\">← Files</button><h2 class=rvp-path tabindex=-1 data-testid=rvp-path></h2><button type=button class=rvp-more data-testid=rvp-menu-btn aria-label=\"File actions\"aria-haspopup=menu>⋯</button></div></div><div class=\"rvp-scroll rvp-file\"data-testid=rvp-file></div><div class=rvp-pager role=group aria-label=\"Files and hunks\"data-testid=rvp-pager><button type=button data-testid=rvp-prev aria-label=\"Previous file\">‹ file</button><span class=rvp-pos data-testid=rvp-pos aria-live=polite> / </span><button type=button data-testid=rvp-next aria-label=\"Next file\">file ›</button><span class=rv-spacer></span><button type=button data-testid=rvp-hunk-prev aria-label=\"Previous hunk\">▲</button><button type=button data-testid=rvp-hunk-next aria-label=\"Next hunk\">▼"), R8 = /*#__PURE__*/ W("<div class=\"review-view review-phone\"data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rvp-screen data-testid=rvp-list-screen><div class=rvp-bar data-testid=rv-bar><div class=rvp-row><button type=button class=rvp-back data-testid=review-back>← Conversation</button></div><div class=\"rv-seg rvp-scopes\"role=group aria-label=Scope data-testid=rvp-scopes><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><div class=rvp-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></div></div><div class=rvp-scroll data-testid=rvp-list></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), z8 = /*#__PURE__*/ W("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), B8 = /*#__PURE__*/ W("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable>"), V8 = /*#__PURE__*/ W("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), H8 = /*#__PURE__*/ W("<span class=rv-counts data-testid=rv-counts><span class=add>+</span> <span class=del>−"), U8 = /*#__PURE__*/ W("<span class=rv-dim data-testid=rvp-viewed-mark>✓ viewed"), W8 = /*#__PURE__*/ W("<section class=rvp-fbody data-testid=rv-file><div class=rvp-fhead>"), G8 = /*#__PURE__*/ W("<span class=rv-marker tabindex=0 data-testid=rv-marker><span class=sr-only>: "), K8 = /*#__PURE__*/ W("<div class=rv-note data-testid=rv-loading>Loading…"), q8 = /*#__PURE__*/ W("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), J8 = 1500, Y8 = (e) => e.toLocaleString("en-US");
function X8(e) {
	let t = gu(Dt()), n, r, i, [a, o] = C(null), [s, c] = C(null), [l, u] = C(null), [d, f] = C(!1), [p, m] = C(null), [h, g] = C(""), [_, v] = C(!1), y = gi, b = () => y()?.scope ?? null, x = () => e.session.state.index?.meta?.workspace, S = () => a()?.list() ?? {
		state: "loading",
		files: []
	}, w = () => S().files, O = () => {
		let e = b();
		return e ? hi(e) : null;
	}, k = (e) => O() ? e : Sr(x(), e), A = (e) => O() ? `${S().root ?? ""}/${e}` : e, F = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), I = () => {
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
		(!L || performance.now() > ie) && (L = ae()), ie = performance.now() + J8, queueMicrotask(oe), requestAnimationFrame(oe);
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
		}, n) for (let e of Eu(n, t.files)) ue(e);
	}), P(() => clearTimeout(le)), E(M(b, (r) => {
		if (j(a)?.dispose(), f(!1), !r) {
			o(null), c(null);
			return;
		}
		let i = vd(r, {
			session: e.session,
			client: t,
			onChange: de
		});
		o(i), i.refresh();
		let s = zb(i, e.session);
		P(() => {
			s(), i.dispose();
		});
		let l = j(y), d = Bi(r), p = l?.agent ? null : l?.path ?? d.open ?? null;
		m(null), u(null), c(p), l?.agent ? pe(l.agent) : p || requestAnimationFrame(() => {
			n.scrollTop = d.scroll;
		});
	}));
	let R = Wb(e.session, b, t, de);
	function pe(e) {
		c(null), u(null), ta(() => n.querySelector(`[data-agent-part="${CSS.escape(e)}"]`), 8e3).then((e) => {
			e && (n.scrollTop += e.getBoundingClientRect().top - n.getBoundingClientRect().top);
		});
	}
	E(M(() => y()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && pe(e);
	}, { defer: !0 })), E(M(() => y()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !y()?.agent && me(e);
	}, { defer: !0 })), E(M([s, I], ([e, t]) => {
		let n = j(b);
		n && !j(l) && (Bi(n).open = e ?? void 0), e && t && (t.want(e), P(() => t.unwant(e)));
	})), E(M(() => !!y(), (e) => {
		Z().classList.toggle("review-open", e), e && queueMicrotask(() => i?.focus({ preventScroll: !0 }));
	})), P(() => Z().classList.remove("review-open")), N(() => P(Ei())), N(() => {
		let e = (e) => {
			y() && e.key === "Escape" && !w1() && (e.preventDefault(), d() ? f(!1) : s() ? he() : Ci());
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	function me(e, t = null, a = j(l)) {
		let o = b();
		o && !s() && (Bi(o).scroll = n.scrollTop), L = null, f(!1), m(t), u(a), c(e), queueMicrotask(() => {
			r && (r.scrollTop = 0), i?.focus({ preventScroll: !0 });
		});
	}
	function he() {
		let e = b(), t = s();
		f(!1), c(null), requestAnimationFrame(() => {
			e && (n.scrollTop = Bi(e).scroll), ((t ? n.querySelector(`.rv-li[data-path="${CSS.escape(t)}"]`) : null) ?? i)?.focus({ preventScroll: !0 });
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
		let t = mi(b());
		if (t === null) return;
		let n = F(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && Si({ scope: `t:${r}` });
	}, ye = () => {
		let e = b();
		return e && mi(e) !== null ? e : `t:${F().at(-1) ?? 1}`;
	}, be = () => {
		let e = b();
		if (!e) return "";
		let t = mi(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, xe = D(() => Kb(qb(a(), b(), w(), R()))), Se = (e) => {
		let t = a()?.file(e);
		return t?.state === "ready" && Vi(Li(b(), e), t.data.sig);
	}, Ce = () => {
		let e = I(), t = s();
		return e && t ? e.file(t) : void 0;
	}, we = () => {
		let e = Ce();
		return e?.state === "ready" ? e.data : void 0;
	}, Te = () => Li(ee(), s()), Ee = () => qd(we(), ee(), Ri(Te()).view), De = (e) => {
		let t = I()?.file(e);
		return t?.state === "ready" && Vi(Li(ee(), e), t.data.sig);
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
		e && (Vi(Te(), e.sig) ? Ui(Te(), null) : Ui(Te(), e.sig), f(!1));
	}, Ae = () => {
		let e = s();
		if (!e) return "";
		let t = we(), n = re(e), r = t?.status ?? n.status, i = t?.add ?? n.add, a = t?.del ?? n.del;
		return `${k(e)}, ${r ? Iu[r] : "changed"}${i !== void 0 && i >= 0 ? `, ${i} added, ${a ?? 0} removed` : ""}`;
	}, je = (e) => {
		r = e;
		let t = T8(e, {
			next: () => ge(1),
			prev: () => ge(-1)
		});
		P(() => {
			t(), r === e && (r = void 0);
		});
	};
	return (() => {
		var t = R8(), o = t.firstChild, c = o.firstChild, u = c.firstChild, m = u.firstChild, g = u.nextSibling, v = g.firstChild;
		v.firstChild;
		var x = v.nextSibling, C = x.nextSibling, E = C.nextSibling, D = g.nextSibling, M = D.firstChild, N = M.nextSibling, P = N.firstChild.nextSibling, ie = P.nextSibling.nextSibling;
		ie.nextSibling;
		var ae = c.nextSibling, se = o.nextSibling;
		q(m, "click", Ci, !0), Y(u, z(V, {
			get when() {
				return !s();
			},
			get children() {
				var e = E8();
				e.firstChild;
				var t = i;
				return typeof t == "function" ? J(t, e) : i = e, Y(e, be, null), e;
			}
		}), null), v.$$click = () => Si({ scope: ye() }), Y(v, () => mi(ye()), null), Y(g, z(V, {
			get when() {
				return mi(b() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = D8();
					return e.$$click = () => ve(-1), T(() => e.disabled = !F().some((e) => e < mi(b()))), e;
				})(), (() => {
					var e = O8();
					return e.$$click = () => ve(1), T(() => e.disabled = !F().some((e) => e > mi(b()))), e;
				})()];
			}
		}), x), x.$$click = () => Si({ scope: "s" }), C.$$click = () => Si({ scope: "g:head" }), E.$$click = () => Si({ scope: "g:branch" }), Y(D, () => xe().files, M), Y(D, () => xe().files === 1 ? "" : "s", N), Y(D, z(V, {
			get when() {
				return xe().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = k8();
						return e.firstChild, Y(e, () => Y8(xe().add), null), e;
					})(),
					" ",
					(() => {
						var e = A8();
						return e.firstChild, Y(e, () => Y8(xe().del), null), e;
					})()
				];
			}
		}), N), Y(N, () => xe().viewed, P), Y(N, () => xe().files, ie), Y(c, z(V, {
			get when() {
				return U(() => !!O())() && S().base;
			},
			children: (e) => (() => {
				var t = z8();
				return t.firstChild, Y(t, () => e().label, null), t;
			})()
		}), null), ae.addEventListener("scroll", () => {
			let e = b();
			e && !s() && (Bi(e).scroll = n.scrollTop);
		});
		var ce = n;
		return typeof ce == "function" ? J(ce, ae) : n = ae, Y(ae, z(Be, { get children() {
			return [
				z(H, {
					get when() {
						return S().state === "unavailable" || S().state === "error" && !w().length;
					},
					get children() {
						var e = j8(), t = e.firstChild, n = t.nextSibling;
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
						return M8();
					}
				}),
				z(H, {
					get when() {
						return U(() => !w().length)() && !R().length;
					},
					get children() {
						var e = N8(), t = e.firstChild.nextSibling;
						return t.nextSibling, Y(e, () => be().toLowerCase(), t), e;
					}
				})
			];
		} }), null), Y(ae, z(V, {
			get when() {
				return R().length;
			},
			get children() {
				var e = P8(), t = e.firstChild.nextSibling;
				return t.firstChild, Y(t, (() => {
					var e = U(() => !!w().length);
					return () => e() ? `${w().length} file${w().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), null), Y(ae, z(Fb, {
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
					return n?.state === "ready" && Vi(Li(t.model.key, e), n.data.sig);
				};
				return (() => {
					var i = V8(), a = i.firstChild, o = a.firstChild.nextSibling.nextSibling, c = o.firstChild.nextSibling;
					c.nextSibling;
					var u = o.nextSibling;
					return Y(a, () => Gb(e.session.agents.state.agents[t.id]), o), Y(o, () => n().length, c), Y(o, () => n().length === 1 ? "" : "s", null), u.$$click = () => void Ev(e.session, t.id), Y(i, z(V, {
						get when() {
							return t.model.list().state === "unavailable" || t.model.list().state === "error";
						},
						get children() {
							var e = B8();
							return Y(e, () => t.model.list().notServed ? "This agent's changes are not available through this app version." : "The agent's changes could not be loaded."), e;
						}
					}), null), Y(i, z(Fb, {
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
						var r = t.id, a = e.session.agents.state.agents[t.id]?.turn === void 0, o = `Show ${Gb(e.session.agents.state.agents[t.id])} in the conversation`;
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
				var t = L8(), n = t.firstChild, a = n.firstChild.firstChild, o = a.nextSibling, c = o.nextSibling, u = n.nextSibling, m = u.nextSibling.firstChild, h = m.nextSibling, g = h.firstChild, v = h.nextSibling, y = v.nextSibling.nextSibling, x = y.nextSibling;
				a.$$click = he;
				var S = i;
				return typeof S == "function" ? J(S, o) : i = o, Y(o, () => k(s())), c.$$click = () => f(!d()), Y(n, z(V, {
					get when() {
						return d();
					},
					get children() {
						var e = I8(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return e.$$keydown = (e) => {
							e.key === "Escape" && (e.stopPropagation(), f(!1));
						}, t.$$click = () => void Oe(), Y(t, () => _() ? "Copied" : "Copy path"), n.$$click = () => {
							Ii(!Fi()), f(!1);
						}, Y(n, () => Fi() ? "Scroll long lines sideways" : "Wrap long lines"), Y(e, z(V, {
							get when() {
								return Jd(we(), ee());
							},
							get children() {
								var e = F8();
								return e.$$click = () => {
									zi(Te(), { view: Ee() === "net" ? "edits" : "net" }), f(!1);
								}, Y(e, (() => {
									var e = U(() => Ee() === "net");
									return () => e() ? b() === "s" ? "Show each turn’s change" : "Show the individual edits" : "Show the net change";
								})()), e;
							}
						}), r), r.$$click = ke, Y(r, () => De(s()) ? "Mark not viewed" : "Mark viewed"), T((e) => {
							var t = Fi(), i = De(s()), a = !we();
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
						var n = W8(), i = n.firstChild;
						return K(n, "data-path", t), Y(i, z(Xd, { get status() {
							return we()?.status ?? re(t).status;
						} }), null), Y(i, z(V, {
							get when() {
								return (we()?.add ?? re(t).add ?? -1) >= 0;
							},
							get children() {
								var e = H8(), n = e.firstChild;
								n.firstChild;
								var r = n.nextSibling.nextSibling;
								return r.firstChild, Y(n, () => Y8(we()?.add ?? re(t).add ?? 0), null), Y(r, () => Y8(we()?.del ?? re(t).del ?? 0), null), e;
							}
						}), null), Y(i, z(V, {
							get when() {
								return De(t);
							},
							get children() {
								return U8();
							}
						}), null), Y(i, z(B, {
							get each() {
								return Kd(we());
							},
							children: (e) => (() => {
								var t = G8(), n = t.firstChild;
								return n.firstChild, Y(t, () => e.text, n), Y(n, () => e.why, null), T(() => K(t, "title", e.why)), t;
							})()
						}), null), Y(n, z(Be, {
							get fallback() {
								return K8();
							},
							get children() {
								return [z(H, {
									get when() {
										return U(() => Ce()?.state === "error")() && Ce();
									},
									children: (e) => (() => {
										var n = q8(), r = n.firstChild, i = r.nextSibling;
										return Y(n, () => e().message, r), i.$$click = () => I()?.refreshFiles([t]), n;
									})()
								}), z(H, {
									get when() {
										return we();
									},
									children: (n) => z(Qd, {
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
											r ? Dv(e.session, r, n) : Ob(e.session, t, n);
										},
										onOpenTurn: (e, t) => Si({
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
			var n = !!Fi(), r = !y(), i = !!s(), a = mi(b() ?? "s") !== null, c = b() === "s", l = b() === "g:head", u = b() === "g:branch";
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
var Z8 = /*#__PURE__*/ W("<div class=ask-tool>"), Q8 = /*#__PURE__*/ W("<pre class=ask-input>"), $8 = /*#__PURE__*/ W("<div class=ask-qtext>"), ex = /*#__PURE__*/ W("<ul class=ask-opts-ro>"), tx = /*#__PURE__*/ W("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), nx = /*#__PURE__*/ W("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), rx = /*#__PURE__*/ W("<span class=ask-desc> "), ix = /*#__PURE__*/ W("<li>"), ax = /*#__PURE__*/ W("<li> <span class=ask-desc>"), ox = /*#__PURE__*/ W("<div class=ask-err role=alert>"), sx = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), cx = /*#__PURE__*/ W("<div class=ask-qhead>"), lx = /*#__PURE__*/ W("<span class=ask-desc> (pick any)"), ux = /*#__PURE__*/ W("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), dx = /*#__PURE__*/ W("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), fx = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), px = /*#__PURE__*/ W("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), mx = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), hx = /*#__PURE__*/ W("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), gx = /*#__PURE__*/ W("<span class=ask-req title=required> *"), _x = /*#__PURE__*/ W("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), vx = /*#__PURE__*/ W("<input type=checkbox data-nav data-testid=ask-field>"), yx = /*#__PURE__*/ W("<select data-nav data-testid=ask-field><option value>—"), bx = /*#__PURE__*/ W("<option>"), xx = /*#__PURE__*/ W("<input data-nav data-testid=ask-field>"), Sx = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), Cx = (e) => typeof e == "string" ? { label: e } : {
	label: $(Sx(e).label),
	description: $(Sx(e).description) || void 0
}, wx = (e) => {
	let t = Sx(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(Sx(e).question),
		header: $(Sx(e).header) || void 0,
		multiSelect: !!Sx(e).multiSelect,
		options: (Array.isArray(Sx(e).options) ? Sx(e).options : []).map(Cx)
	}));
}, Tx = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(Sx(e).id) || $(Sx(e).label),
		label: $(Sx(e).label) || $(Sx(e).id),
		description: $(Sx(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, Ex = (e) => {
	let t = Sx(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = Sx(e);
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
function Dx(e) {
	let t = Sx(e.payload);
	if (e.kind === "question") {
		let t = wx(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var Ox = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], kx = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function Ax(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (kx(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var jx = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function Mx(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function Nx(e) {
	return z(V, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return z(Px, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return U(() => e.ask.kind === "question")() ? z(Fx, e) : U(() => e.ask.kind === "plan")() ? z(Ix, e) : U(() => e.ask.kind === "permission")() ? z(Lx, e) : z(Rx, e);
		}
	});
}
function Px(e) {
	let t = Sx(e.ask.payload);
	return (() => {
		var n = tx(), r = n.firstChild;
		return Y(n, z(V, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return z(B, {
					get each() {
						return wx(e.ask.payload);
					},
					children: (e) => (() => {
						var t = nx(), n = t.firstChild, r = n.nextSibling;
						return Y(n, () => e.question), Y(r, z(B, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = ix();
								return Y(t, () => e.label, null), Y(t, z(V, {
									get when() {
										return e.description;
									},
									get children() {
										var t = rx();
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
				return z(du, {
					get text() {
						return $(t.plan);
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
					var e = Z8();
					return Y(e, () => $(t.tool)), e;
				})(), (() => {
					var e = Q8();
					return Y(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), Y(n, z(V, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = $8();
					return Y(e, () => $(t.message)), e;
				})(), (() => {
					var t = ex();
					return Y(t, z(B, {
						get each() {
							return Ex(e.ask.payload);
						},
						children: (e) => (() => {
							var t = ax(), n = t.firstChild, r = n.nextSibling;
							return Y(t, () => e.label ?? e.name, n), Y(t, () => e.required ? " *" : "", n), Y(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function Fx(e) {
	let t, n = wx(e.ask.payload), [r, i] = C(n.map(() => [])), [a, o] = C(n.map(() => "")), [s, c] = C(n.map(() => !1)), [l, u] = C("");
	N(() => Mx(t));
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
		if (e.isComposing || Ax(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (kx(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = jx(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = sx(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !kx(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? J(g, i) : t = i, Y(i, z(B, {
			each: n,
			children: (t, n) => (() => {
				var i = ux(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return Y(i, z(V, {
					get when() {
						return t.header;
					},
					get children() {
						var e = cx();
						return Y(e, () => t.header), e;
					}
				}), c), Y(c, () => t.question, null), Y(c, z(V, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return lx();
					}
				}), null), Y(i, z(B, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = dx(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), Y(s, () => a() + 1), Y(c, () => t.multiSelect ? "☐" : "○"), Y(l, () => i.label, null), Y(l, z(V, {
							get when() {
								return i.description;
							},
							get children() {
								var e = rx();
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
				var e = ox();
				return Y(e, l), e;
			}
		}), c), u.$$click = m, T(() => u.disabled = e.busy), i;
	})();
}
function Ix(e) {
	let t, n = Sx(e.ask.payload), r = Tx(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = C("");
	N(() => Mx(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || Ax(e, t) || kx(e.target)) return;
		let n = jx(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = fx(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? J(_, l) : t = l, Y(u, z(du, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), Y(d, z(B, {
			each: r,
			children: (t, n) => (() => {
				var r = px(), i = r.firstChild;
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
function Lx(e) {
	let t, n = Sx(e.ask.payload), r = Tx(n.choices, Ct);
	N(() => Mx(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || Ax(e, t)) return;
		let n = jx(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = mx(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? J(f, o) : t = o, Y(s, () => $(n.tool)), Y(c, () => $(n.summary) || $(n.input)), Y(l, z(B, {
			each: r,
			children: (t, n) => (() => {
				var r = px(), a = r.firstChild;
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
function Rx(e) {
	let t, n = Ex(e.ask.payload), [r, i] = C(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = C("");
	N(() => Mx(t));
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
		e.isComposing || Ax(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = hx(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? J(m, i) : t = i, Y(o, () => $(Sx(e.ask.payload).message)), Y(i, z(B, {
			each: n,
			children: (t) => (() => {
				var n = _x(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, Y(i, () => t.label ?? t.name, a), Y(i, z(V, {
					get when() {
						return t.required;
					},
					get children() {
						return gx();
					}
				}), a), Y(a, () => t.description, null), Y(n, (() => {
					var n = U(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = vx();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && K(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.checked = r()[t.name]), n;
					})() : U(() => t.type === "enum")() ? (() => {
						var n = yx();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), Y(n, z(B, {
							get each() {
								return (t.options ?? []).map(Cx);
							},
							children: (e) => (() => {
								var t = bx();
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
						var n = xx();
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
				var e = ox();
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
var zx = /*#__PURE__*/ W("<span class=ask-count data-testid=ask-count> asks"), Bx = /*#__PURE__*/ W("<span class=ask-count>answer on the computer"), Vx = /*#__PURE__*/ W("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), Hx = /*#__PURE__*/ W("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), Ux = /*#__PURE__*/ W("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), Wx = /*#__PURE__*/ W("<div class=ask-err role=alert data-testid=ask-error>"), Gx = /*#__PURE__*/ W("<div class=ask-ended role=status data-testid=ask-ended>");
function Kx(e) {
	let t = sr();
	return N(() => P(Z1(e.session, Dt(), t() === "phone" ? "phone" : "desktop"))), [z(V, {
		get when() {
			return H1().length;
		},
		get children() {
			return z(qx, {});
		}
	}), z(V, {
		get when() {
			return U(() => !!w1())() && (U1() || E1());
		},
		get children() {
			return z(Jx, {});
		}
	})];
}
function qx() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), Sn() && $n();
	});
	N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => H1()[0];
	return (() => {
		var t = Vx(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		q(t, "click", G1, !0);
		var c = e;
		return typeof c == "function" ? J(c, t) : e = t, Y(r, () => Ox(n()), i), Y(a, () => Dx(n())), Y(t, z(V, {
			get when() {
				return H1().length > 1;
			},
			get children() {
				var e = zx();
				return Y(e, () => H1().length, e.firstChild), e;
			}
		}), o), Y(t, z(V, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return Bx();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), G1();
		}, Y(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function Jx() {
	let e = sr(), t, n = () => E1()?.ask ?? U1(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), q1());
	};
	return N(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), P(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = Ux(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && q1();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? J(l, a) : t = a, Y(s, () => Ox(n())), Y(o, z(V, {
			get when() {
				return U(() => W1().n > 1)() && !E1();
			},
			get children() {
				var e = Hx(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => J1(-1), Y(n, () => W1().i + 1, r), Y(n, () => W1().n, null), i.$$click = () => J1(1), e;
			}
		}), c), q(c, "click", q1, !0), Y(a, z(V, {
			get when() {
				return E1();
			},
			get fallback() {
				return [z(V, {
					get when() {
						return U1();
					},
					keyed: !0,
					children: (e) => z(Nx, {
						ask: e,
						get busy() {
							return O1();
						},
						onSubmit: (t) => void $1(e, t)
					})
				}), z(V, {
					get when() {
						return A1();
					},
					get children() {
						var e = Wx();
						return Y(e, A1), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = Gx();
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
// src/web/conversation/status/clock.ts
var Yx = 3e4;
function Xx(e = {}) {
	let t = e.doc ?? (typeof document < "u" ? document : void 0), n = e.setInterval ?? ((e, t) => setInterval(e, t)), r = e.clearInterval ?? ((e) => clearInterval(e)), i = e.now ?? (() => Date.now()), [a, o] = C(i()), s, c = 0, l = () => o(i()), u = () => {
		s === void 0 && !t?.hidden && (s = n(l, Yx));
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
var Zx;
function Qx() {
	return Zx ??= Xx(), I() && P(Zx.use()), Zx.now;
}
// src/web/conversation/status/Meter.tsx
var $x = /*#__PURE__*/ W("<span class=meter-own>"), e5 = /*#__PURE__*/ W("<span><span class=meter-fill>");
function t5(e) {
	let t = () => Math.min(100, Math.max(0, e.value || 0)), n = () => e.own && e.own > 0 ? Math.min(t(), e.own) : 0;
	return (() => {
		var r = e5(), i = r.firstChild;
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
				var r = $x();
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
var n5 = /*#__PURE__*/ W("<dt>"), r5 = /*#__PURE__*/ W("<dd>"), i5 = /*#__PURE__*/ W("<span class=st-quiet>· "), a5 = /*#__PURE__*/ W("<code class=st-sel>"), o5 = /*#__PURE__*/ W("<span>"), s5 = /*#__PURE__*/ W("<dl>"), c5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Limits><h3>Limits"), l5 = /*#__PURE__*/ W("<p class=st-note>Part of it was priced at another model's rates."), u5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Cost><h3>Cost</h3><dl>"), d5 = /*#__PURE__*/ W("<span class=st-sel>"), f5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Account><h3>Account</h3><dl>"), p5 = /*#__PURE__*/ W("<span class=\"st-sel st-path\">"), m5 = /*#__PURE__*/ W("<section class=st-sec aria-label=Worktree><h3>Worktree</h3><dl>"), h5 = /*#__PURE__*/ W("<div class=st-details data-testid=status-details-body><section class=st-sec aria-label=Model><h3>Model <span class=st-sub>last request</span></h3><dl></dl></section><section class=st-sec aria-label=Context><h3>Context</h3><dl></dl></section><p class=st-asof-line data-testid=status-d-asof>Figures as of "), g5 = /*#__PURE__*/ W("<div class=st-limit><dl>");
function _5(e) {
	return [(() => {
		var t = n5();
		return Y(t, () => e.label), t;
	})(), (() => {
		var t = r5();
		return Y(t, () => e.children), T((n) => {
			var r = e.testid, i = !!e.muted;
			return r !== n.e && K(t, "data-testid", n.e = r), i !== n.t && t.classList.toggle("muted", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})()];
}
function v5(e) {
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
		var e = h5(), r = e.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling, o = a.firstChild.nextSibling, s = a.nextSibling;
		return s.firstChild, Y(i, z(_5, {
			label: "Model",
			testid: "status-d-model",
			get children() {
				return [U(() => t().model.name), z(V, {
					get when() {
						return n();
					},
					get children() {
						return [" ", (() => {
							var e = i5();
							return e.firstChild, Y(e, n, null), e;
						})()];
					}
				})];
			}
		}), null), Y(i, z(_5, {
			label: "Id",
			get children() {
				var e = a5();
				return Y(e, () => t().modelId), e;
			}
		}), null), Y(a, z(t5, {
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
		}), o), Y(o, z(_5, {
			label: "Used",
			testid: "status-d-context",
			get children() {
				return [(() => {
					var e = o5();
					return Y(e, () => t().context.text), T(() => et(e, `st-pct tone-${t().context.tone}`)), e;
				})(), U(() => U(() => !!t().context.used)() ? ` · ${t().context.used}` : " · no reading yet")];
			}
		}), null), Y(o, z(_5, {
			label: "Auto-compact",
			testid: "status-d-compact",
			get children() {
				return [
					U(() => U(() => !!t().context.acOff)() ? "off" : t().context.compactsAt),
					" · ",
					U(() => t().context.window)
				];
			}
		}), null), Y(o, z(_5, {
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
				var e = c5();
				return e.firstChild, Y(e, z(ze, {
					get each() {
						return t().limits;
					},
					children: (e) => (() => {
						var t = g5(), n = t.firstChild;
						return Y(t, z(t5, {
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
						}), n), Y(n, z(_5, {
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
								return z(_5, {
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
								return z(_5, {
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
						}), null), Y(n, z(_5, {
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
						var e = s5();
						return Y(e, z(B, {
							get each() {
								return t().others;
							},
							children: (e) => z(_5, {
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
				var e = u5();
				return Y(e.firstChild.nextSibling, z(_5, {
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
						return l5();
					}
				}), null), e;
			}
		}), s), Y(e, z(V, {
			get when() {
				return t().email;
			},
			get children() {
				var e = f5();
				return Y(e.firstChild.nextSibling, z(_5, {
					label: "Email",
					testid: "status-d-email",
					get children() {
						var e = d5();
						return Y(e, () => t().email), e;
					}
				})), e;
			}
		}), s), Y(e, z(V, {
			get when() {
				return t().worktree;
			},
			get children() {
				var e = m5(), n = e.firstChild.nextSibling;
				return Y(n, z(_5, {
					label: "Name",
					testid: "status-d-wt-name",
					get children() {
						return t().worktree.name;
					}
				}), null), Y(n, z(_5, {
					label: "Path",
					testid: "status-d-wt-path",
					get children() {
						var e = p5();
						return Y(e, () => t().worktree.path), e;
					}
				}), null), Y(n, z(_5, {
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
var y5 = /*#__PURE__*/ W("<div class=\"sheet-backdrop st-backdrop\"data-testid=status-backdrop>"), b5 = /*#__PURE__*/ W("<div class=st-handle data-testid=status-handle><span>"), x5 = /*#__PURE__*/ W("<div id=status-details role=dialog aria-label=\"Session status details\"tabindex=-1 data-testid=status-details><div class=st-head><h2>Session status</h2><button type=button class=\"btn st-close\"data-testid=status-close aria-label=\"Close the status details\">×"), S5 = "status-details", C5 = 48;
function w5(e) {
	let t = sr()() === "phone", n, r = document.activeElement, i = () => Mn(!1), a = () => {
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
		s = void 0, n.style.transform = "", t > C5 && i();
	};
	return z(yt, {
		get mount() {
			return Z();
		},
		get children() {
			return [z(V, {
				when: t,
				get children() {
					var e = y5();
					return e.$$click = i, e;
				}
			}), (() => {
				var r = x5(), a = r.firstChild, s = a.firstChild.nextSibling;
				r.$$keydown = o;
				var d = n;
				return typeof d == "function" ? J(d, r) : n = r, et(r, t ? "status-sheet" : "status-pop"), Y(r, z(V, {
					when: t,
					get children() {
						var e = b5();
						return e.addEventListener("touchcancel", u), e.$$touchend = u, e.$$touchmove = l, e.$$touchstart = c, e;
					}
				}), a), s.$$click = i, Y(r, z(v5, { get view() {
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
var T5 = 6e4, E5 = 60 * T5, D5 = 24 * E5, O5 = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], k5 = [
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
], A5 = (e) => e.toFixed(1).replace(/\.0$/, "");
function j5(e) {
	let t = Math.max(0, Math.round(e));
	return t < 1e3 ? String(t) : t < 1e4 ? `${A5(t / 1e3)}K` : Math.round(t / 1e3) < 1e3 ? `${Math.round(t / 1e3)}K` : `${A5(t / 1e6)}M`;
}
var M5 = (e) => e >= 1e6 && e % 1e6 == 0 ? `${e / 1e6}M` : `${Math.floor(e / 1e3)}K`, N5 = (e) => e === void 0 || !Number.isFinite(e) ? "—" : `${Math.min(100, Math.max(0, Math.floor(e)))}%`, P5 = (e) => `${Math.max(0, Math.floor(e))}%`;
function F5(e) {
	if (e == null || !Number.isFinite(e)) return "";
	let t = Math.max(0, e);
	return t < 10 ? `${t.toFixed(1)}%` : `${Math.round(t)}%`;
}
var I5 = (e) => `≈ $${e.usd.toFixed(2)}${e.hasUnknownPrice ? "+" : ""}`;
function L5(e, t) {
	let n = (typeof e == "number" ? e : Date.parse(e)) - t;
	return !Number.isFinite(n) || n <= 0 ? "reset" : n >= D5 ? `${Math.floor(n / D5)}d ${Math.floor(n % D5 / E5)}h` : n >= E5 ? `${Math.floor(n / E5)}h ${Math.floor(n % E5 / T5)}m` : n >= T5 ? `${Math.floor(n / T5)}m` : "<1m";
}
function R5(e, t) {
	let n = L5(e, t);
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
var z5 = (e) => String(e).padStart(2, "0"), B5 = (e) => `${z5(e.getHours())}:${z5(e.getMinutes())}`, V5 = (e) => {
	let t = new Date(e);
	return t.setHours(0, 0, 0, 0), t.getTime();
}, H5 = (e, t) => Math.round((V5(t) - V5(e)) / D5);
function U5(e, t) {
	let n = typeof e == "number" ? e : Date.parse(e), r = new Date(n), i = -H5(n, t);
	return i === 0 ? B5(r) : i > 0 && i < 7 ? `${O5[r.getDay()]} ${B5(r)}` : `${k5[r.getMonth()]} ${r.getDate()} ${B5(r)}`;
}
function W5(e, t) {
	let n = new Date(e), r = H5(e, t);
	return r <= 0 ? B5(n) : r === 1 ? `yesterday ${B5(n)}` : `${k5[n.getMonth()]} ${n.getDate()} ${B5(n)}`;
}
function G5(e, t) {
	let n = t - e;
	return n < T5 ? "just now" : n < E5 ? `${Math.floor(n / T5)}m ago` : H5(e, t) <= 0 ? `${Math.floor(n / E5)}h ago` : W5(e, t);
}
var K5 = (e) => {
	let t = String(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
};
function q5(e) {
	let t = e.compact.enabled ? e.compact.window : e.context.window;
	return {
		name: e.model.name || e.model.id,
		thinking: e.thinking === !0,
		fast: e.fast === !0,
		...e.effort !== void 0 && e.effort !== "" ? { effort: K5(e.effort) } : {},
		...t > 0 ? { window: M5(t) } : {}
	};
}
function J5(e) {
	if (e === void 0 || !Number.isFinite(e)) return "ok";
	let t = Math.ceil(Math.min(100, Math.max(0, Math.floor(e))) / 10);
	return t <= 2 ? "ok" : t <= 4 ? "warn" : t <= 7 ? "hot" : "crit";
}
// src/web/conversation/status/view.ts
var Y5 = 9e5, X5 = {
	five_hour: {
		short: "5h",
		long: "5-hour limit"
	},
	seven_day: {
		short: "wk",
		long: "Weekly limit"
	}
}, Z5 = (e) => e in X5;
function Q5(e) {
	let t = !e.compact.enabled || e.compact.threshold === null, n = t ? e.context.window : e.compact.threshold, r = e.context.fill !== void 0 && Number.isFinite(e.context.fill), i = r ? Math.min(100, Math.max(0, e.context.fill)) : 0, a = e.context.tokens === void 0 ? void 0 : `${j5(e.context.tokens)} of ${j5(n)} tokens`, o = t ? void 0 : `compacts at ${j5(e.compact.threshold)}`, s = a ? t ? `${a}; auto-compact off` : `${a}; ${o}` : "No context reading yet";
	return {
		text: N5(e.context.fill),
		value: i,
		known: r,
		tone: J5(e.context.fill),
		acOff: t,
		title: s,
		used: a,
		compactsAt: o,
		window: `window ${M5(t ? e.context.window : e.compact.window)}`,
		modelWindow: `model window ${j5(e.context.window)}`
	};
}
function $5(e, t) {
	let n = X5[e.kind], r = !!e.resetsAt && L5(e.resetsAt, t) === "reset", i = r ? 0 : Math.min(100, Math.max(0, e.percentUsed)), a = typeof e.share == "number" && Number.isFinite(e.share), o = !r && a && e.share > 0 ? Math.min(i, e.share) : void 0, s = e.resetsAt && !r ? L5(e.resetsAt, t) : void 0, c = r ? "reset" : P5(e.percentUsed), l = !r && t - e.readAt > 9e5, u = G5(e.readAt, t), d = r ? "" : F5(e.share), f = r ? `${n.long}: the window has reset` : `${n.long} ${c}${d ? `, this session ${d}` : ""}${s ? `; resets ${U5(e.resetsAt, t)} (in ${s})` : ""}; read ${u}`;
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
			resetsAt: U5(e.resetsAt, t)
		} : {},
		read: u,
		muted: l,
		title: f
	};
}
function e7(e, t, n) {
	let r = Q5(e), i = [], a = [];
	for (let n of Object.keys(X5)) {
		let r = e.limits.find((e) => e.kind === n);
		r && i.push($5(r, t));
	}
	for (let n of e.limits) Z5(n.kind) || a.push({
		kind: n.kind,
		text: P5(n.percentUsed),
		read: G5(n.readAt, t),
		muted: t - n.readAt > Y5
	});
	let o = e.cost ? {
		text: I5(e.cost),
		partly: !!e.cost.hasUnknownPrice
	} : void 0, s = q5(e), c = !n && t - e.at > 9e5, l = W5(e.at, t), u = [`${s.name}${s.effort ? `, ${s.effort}` : ""}.`];
	u.push(r.known ? `Context ${r.text} of ${r.acOff ? "the model window, auto-compact off" : "the auto-compact point"}.` : "Context not known yet.");
	for (let n of i) u.push(n.reset ? `${n.long} has reset.` : `${n.long} ${n.text}${n.share ? `, this session ${n.share}` : ""}${n.countdown ? `, resets in ${R5(e.limits.find((e) => e.kind === n.kind).resetsAt, t)}` : ""}.`);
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
function t7() {
	let e;
	return { next(t, n) {
		let r = e7(t, n, !0), i = /* @__PURE__ */ new Map(), a = [];
		i.set("context", r.context.known && r.context.value >= 90);
		for (let e of r.limits) i.set(e.kind, !e.reset && e.value >= 90);
		if (e) {
			i.get("context") && !e.get("context") && a.push(`Context at ${r.context.text} of ${r.context.acOff ? "the model window" : "the auto-compact point"}`);
			for (let o of r.limits) {
				if (!i.get(o.kind) || e.get(o.kind)) continue;
				let r = t.limits.find((e) => e.kind === o.kind);
				a.push(`${o.long} at ${o.text}${r.resetsAt ? `, resets in ${R5(r.resetsAt, n)}` : ""}`);
			}
		}
		return e = i, a.length ? a.join(". ") + "." : "";
	} };
}
// src/web/conversation/status/StatusStrip.tsx
var n7 = /*#__PURE__*/ W("<span class=\"st-tag st-tf\">Thinking"), r7 = /*#__PURE__*/ W("<span class=\"st-tag st-tf\">Fast"), i7 = /*#__PURE__*/ W("<span class=\"st-tag st-effort\"data-testid=status-effort>"), a7 = /*#__PURE__*/ W("<span class=\"st-tag st-win\">"), o7 = /*#__PURE__*/ W("<span class=st-acoff data-testid=status-acoff>AC off"), s7 = /*#__PURE__*/ W("<span class=\"st-part st-cost\"data-testid=status-cost title=\"Estimated cost of this session\">"), c7 = /*#__PURE__*/ W("<span class=\"st-part st-wt\"data-testid=status-worktree>⑂ "), l7 = /*#__PURE__*/ W("<span class=\"st-part st-email\"data-testid=status-email>"), u7 = /*#__PURE__*/ W("<span class=\"st-part st-asof\"data-testid=status-asof>as of "), d7 = /*#__PURE__*/ W("<div class=status-strip role=group aria-label=\"Session status\"data-testid=status-strip><div class=st-inner><div class=st-row><button type=button class=st-model data-testid=status-model><span class=st-name data-testid=status-model-name></span></button><button type=button class=st-main data-testid=status-open aria-haspopup=dialog><span class=\"st-part st-ctx\"data-testid=status-context><span data-testid=status-context-pct></span></span><span class=st-chev aria-hidden=true>›</span></button></div></div><div class=sr-only role=status aria-live=polite data-testid=status-live>"), f7 = /*#__PURE__*/ W("<span class=st-share>· <!> here"), p7 = /*#__PURE__*/ W("<span class=st-cd>"), m7 = /*#__PURE__*/ W("<span class=\"st-part st-lim\"><span class=st-k></span> <span class=\"st-pct st-lim-pct\">");
function h7(e) {
	return z(V, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return z(_7, { get session() {
				return e.session;
			} });
		}
	});
}
var g7 = (e) => e.preventDefault();
function _7(e) {
	let t = sr(), n = () => t() === "phone", r = Qx(), i = () => !!e.session.state.index?.working, a = D(() => e7(e.session.state.sessionStatus, r(), i())), o, s, c, l, u = t7(), [d, f] = C("");
	E(M(() => JSON.stringify(e.session.state.sessionStatus), () => {
		let t = e.session.state.sessionStatus;
		if (!t) return;
		let n = u.next(t, Date.now());
		n && f(n);
	}));
	let p = () => n() && (F_() || w1() || !!X() || hn() || !!gi());
	E(() => {
		p() && jn() && Mn(!1);
	});
	let m = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--status-h", `${o?.offsetHeight ?? 0}px`), Sn() && $n();
	});
	N(() => m.observe(o)), P(() => {
		m.disconnect(), document.documentElement.style.removeProperty("--status-h"), Mn(!1);
	});
	let h = () => Mn(!jn()), g = () => !n() && !!Nn() && (Nn().available?.() ?? !0), _ = () => {
		let e = Nn();
		if (g() && e) {
			if (e.isOpen?.()) return void e.close?.();
			if (e.open(l)) {
				Mn(!1);
				return;
			}
		}
		h();
	}, v = () => {
		let e = a().model;
		return `Model: ${e.name}${e.effort ? `, ${e.effort}` : ""}`;
	};
	return (() => {
		var e = d7(), t = e.firstChild, n = t.firstChild.firstChild, r = n.firstChild, i = n.nextSibling, u = i.firstChild, f = u.firstChild, m = u.nextSibling, y = t.nextSibling, b = o;
		typeof b == "function" ? J(b, e) : o = e;
		var x = s;
		typeof x == "function" ? J(x, t) : s = t, n.$$click = _, n.$$mousedown = g7, n.$$pointerdown = g7;
		var S = l;
		typeof S == "function" ? J(S, n) : l = n, Y(r, () => a().model.name), Y(n, z(V, {
			get when() {
				return a().model.thinking;
			},
			get children() {
				return n7();
			}
		}), null), Y(n, z(V, {
			get when() {
				return a().model.fast;
			},
			get children() {
				return r7();
			}
		}), null), Y(n, z(V, {
			get when() {
				return a().model.effort;
			},
			get children() {
				var e = i7();
				return Y(e, () => a().model.effort), e;
			}
		}), null), Y(n, z(V, {
			get when() {
				return a().model.window;
			},
			get children() {
				var e = a7();
				return Y(e, () => a().model.window), e;
			}
		}), null), i.$$click = h, i.$$mousedown = g7, i.$$pointerdown = g7;
		var C = c;
		return typeof C == "function" ? J(C, i) : c = i, K(i, "aria-controls", S5), Y(u, z(t5, {
			kind: "context",
			get value() {
				return a().context.value;
			},
			testid: "status-context-meter"
		}), f), Y(f, () => a().context.text), Y(u, z(V, {
			get when() {
				return a().context.acOff;
			},
			get children() {
				return o7();
			}
		}), null), Y(i, z(ze, {
			get each() {
				return a().limits;
			},
			children: (e) => (() => {
				var t = m7(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return Y(n, () => e().short), Y(t, z(t5, {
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
						var t = f7(), n = t.firstChild.nextSibling;
						return n.nextSibling, Y(t, () => e().share, n), T(() => K(t, "data-testid", `status-${e().kind}-share`)), t;
					}
				}), null), Y(t, z(V, {
					get when() {
						return e().countdown;
					},
					get children() {
						var t = p7();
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
		}), m), Y(i, z(V, {
			get when() {
				return a().stripCost;
			},
			get children() {
				var e = s7();
				return Y(e, () => a().stripCost), e;
			}
		}), m), Y(i, z(V, {
			get when() {
				return a().worktree;
			},
			get children() {
				var e = c7();
				return e.firstChild, Y(e, () => a().worktree.name, null), T(() => K(e, "title", `Worktree ${a().worktree.path}${a().worktree.branch ? ` on ${a().worktree.branch}` : ""}`)), e;
			}
		}), m), Y(i, z(V, {
			get when() {
				return a().email;
			},
			get children() {
				var e = l7();
				return Y(e, () => a().email), T(() => K(e, "title", `Signed in as ${a().email}`)), e;
			}
		}), m), Y(i, z(V, {
			get when() {
				return a().muted;
			},
			get children() {
				var e = u7();
				return e.firstChild, Y(e, () => a().asOf, null), e;
			}
		}), m), Y(y, d), Y(e, z(V, {
			get when() {
				return U(() => !!jn())() && !p();
			},
			get children() {
				return z(w5, {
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
			].filter(Boolean).join(" · ")} — model of the last request (${a().modelId})`, l = g() ? `${v()}. Change…` : `${v()}. Opens the status details.`, d = g() ? "menu" : "dialog", m = g() ? !!Nn()?.isOpen?.() : jn(), h = a().summary, _ = jn(), y = a().context.title, b = `st-pct tone-${a().context.tone}`;
			return r !== t.e && e.classList.toggle("muted", t.e = r), o !== t.t && e.classList.toggle("st-yield", t.t = o), s !== t.a && e.classList.toggle("st-tight", t.a = s), c !== t.o && K(n, "title", t.o = c), l !== t.i && K(n, "aria-label", t.i = l), d !== t.n && K(n, "aria-haspopup", t.n = d), m !== t.s && K(n, "aria-expanded", t.s = m), h !== t.h && K(i, "aria-label", t.h = h), _ !== t.r && K(i, "aria-expanded", t.r = _), y !== t.d && K(u, "title", t.d = y), b !== t.l && et(f, t.l = b), t;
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
G([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/DropTarget.tsx
var v7 = /*#__PURE__*/ W("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function y7() {
	let [e, t] = C(!1), n = () => n1() && Qg();
	return N(() => {
		let e = 0, r = (r) => {
			F6(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			F6(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			F6(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!F6(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = L6(r.dataTransfer);
			(i.length || a.length) && (v_(i, { folders: a }), b1());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), P(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), z(V, {
		get when() {
			return U(() => !!e())() && n();
		},
		get children() {
			return v7();
		}
	});
}
// src/web/conversation/phone/PhoneHeader.tsx
var b7 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text ph-action\">"), x7 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), S7 = /*#__PURE__*/ W("<span class=updated data-testid=conn>offline, reconnecting…"), C7 = /*#__PURE__*/ W("<div class=ph-meta data-testid=meta>"), w7 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"data-testid=review-btn><span aria-hidden=true>±</span><span>Review changes"), T7 = /*#__PURE__*/ W("<button type=button class=\"btn btn-text\"data-testid=more-agents><span aria-hidden=true>⚇</span><span>Agents · "), E7 = /*#__PURE__*/ W("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), D7 = /*#__PURE__*/ W("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function O7(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = C(!1);
	E(() => {
		Wn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => ir().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = b7();
		return q(t, "click", e.onClick, !0), Y(t, () => e.label), T((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && K(t, "title", n.e = r), i !== n.t && K(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var l = D7(), u = l.firstChild, d = u.firstChild, f = d.firstChild, p = f.nextSibling, m = p.nextSibling, h = m.nextSibling;
		return Y(d, z(B, {
			get each() {
				return o("start");
			},
			children: s
		}), f), f.$$click = () => on(!an()), Y(f, z(sc, {})), Y(p, r), q(m, "click", Ao, !0), Y(m, z(dc, {})), Y(d, z(V, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = x7(), n = e.firstChild;
				return q(e, "click", yn, !0), Y(e, z(uc, {}), n), Y(n, () => t().files.length), T(() => e.classList.toggle("active", !!_n())), e;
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
				var e = C7();
				return Y(e, z(V, {
					get when() {
						return n()?.branch;
					},
					children: (e) => z(Wc, {
						cls: "meta-branch",
						get icon() {
							return z(gc, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return U(() => !!n().repoUrl)() ? Gc(n().repoUrl, e()) : void 0;
						}
					})
				}), null), Y(e, z(V, {
					get when() {
						return U(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => z(Wc, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return z(_c, {});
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
						return S7();
					}
				}), null), e;
			}
		}), null), Y(u, z(V, {
			get when() {
				return i();
			},
			get children() {
				var t = E7(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return Y(t, z(V, {
					get when() {
						return bi(e.session.state);
					},
					get children() {
						var e = w7();
						return e.$$click = () => {
							a(!1), vn(!1), on(!1), xi();
						}, e;
					}
				}), n), Y(t, z(V, {
					get when() {
						return U(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
					},
					get children() {
						var t = T7(), n = t.firstChild.nextSibling;
						return n.firstChild, t.$$click = () => {
							a(!1), vn(!1), on(!1), $a(!0);
						}, Y(n, (() => {
							var t = U(() => !!e.session.agents.running());
							return () => t() ? `${e.session.agents.running()} running` : e.session.agents.total();
						})(), null), t;
					}
				}), n), n.$$click = () => {
					mn(), a(!1);
				}, Y(n, () => sn() ? "Collapse tool calls" : "Expand tool calls"), r.$$click = () => {
					Kr(), a(!1);
				}, Y(r, z(V, {
					get when() {
						return Br() === "dark";
					},
					get fallback() {
						return z(pc, {});
					},
					get children() {
						return z(fc, {});
					}
				}), i), Y(i, () => Br() === "dark" ? "Light theme" : "Dark theme"), T(() => n.classList.toggle("active", !!sn())), t;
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
var k7 = /*#__PURE__*/ W("<button type=button class=ag-act data-testid=agent-changes>Changes · ");
function A7(e) {
	let t = () => e.summary.edits ?? 0;
	return z(V, {
		get when() {
			return U(() => !!(t() > 0 && bi(e.session.state)))() && e.summary.turn !== void 0;
		},
		get children() {
			var n = k7();
			return n.firstChild, n.$$click = () => {
				$a(!1), xi({
					scope: `t:${e.summary.turn}`,
					agent: e.summary.id
				});
			}, Y(n, t, null), T(() => K(n, "title", `Review this agent's ${t()} edit${t() === 1 ? "" : "s"} in turn ${e.summary.turn}`)), n;
		}
	});
}
bf(A7), G(["click"]);
// src/web/conversation/agents/announce.ts
var [j7, M7] = C(""), N7 = j7, P7;
function F7(e) {
	clearTimeout(P7), M7(""), queueMicrotask(() => M7(e)), P7 = setTimeout(() => M7(""), 7e3);
}
var I7 = (e) => e ? [`Agent ${e.type}`.trim(), e.description].filter(Boolean).join(", ") : "Agent", L7 = {
	completed: "completed",
	failed: "failed",
	stopped: "stopped"
}, R7 = (e) => L7[e] ?? null;
Jn(() => {
	clearTimeout(P7), M7("");
});
// src/web/conversation/agents/StopAgent.tsx
var z7 = /*#__PURE__*/ W("<button type=button class=\"ag-act ag-stop\"data-testid=agent-stop>"), B7 = /*#__PURE__*/ W("<span class=ag-stop-wrap data-testid=agent-stop-wrap>"), V7 = /*#__PURE__*/ W("<button type=button class=ag-link data-testid=agent-stop-retry>Try again"), H7 = /*#__PURE__*/ W("<span class=ag-stop-note data-testid=agent-stop-note>"), U7 = /*#__PURE__*/ W("<div class=\"ctl-confirm-backdrop ag-confirm-backdrop\"data-testid=agent-stop-backdrop><div class=\"ctl-confirm danger ag-confirm\"role=alertdialog aria-modal=true aria-labelledby=ag-confirm-title aria-describedby=ag-confirm-body data-testid=agent-stop-confirm><h2 id=ag-confirm-title>Stop this agent?</h2><p id=ag-confirm-body><span class=ctl-confirm-session data-testid=agent-stop-who></span><span data-testid=agent-stop-text></span></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=agent-stop-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok danger\"data-testid=agent-stop-ok>Stop the agent"), W7 = 1e4, G7 = (e, t) => !!t && !!e.state.controls?.available && dv.has(t.status) && !t.statusOnly && t.runs > 0, K7 = "What the agent already did (edits, commands) stays.";
function q7(e, t) {
	return e.kind === "teammate" ? e.status === "idle" ? "The teammate is waiting for a message. Stopping removes it from the team. Claude and the other agents keep running." : "The teammate stops its current work and leaves the team; the engine drops it from its list. Claude and the other agents keep running. What it already did stays." : e.parent ? `The agent that started it, “${t ? t.description || t.type : "the agent that started it"}”, sees its call as interrupted and decides what to do. Claude's turn and the other agents keep running. ${K7}` : e.background ? `It stops now. Claude is told that it was stopped, which can start a new turn. The other agents keep running. ${K7}` : `Claude is waiting for this agent. If you stop it, Claude sees the Agent call as interrupted and may ask you what to do next. Claude's turn and the other agents keep running. ${K7}`;
}
function J7(e) {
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
var Y7 = "Stop was sent, but the agent still reports running.", X7 = /* @__PURE__ */ new Map(), Z7 = (e) => {
	X7.get(e)?.(), X7.delete(e);
};
Jn(() => {
	for (let e of [...X7.keys()]) Z7(e);
});
async function Q7(e, t) {
	let n = so(t);
	if (n === "sending" || n === "stopped") return;
	Z7(t), co(t, "sending");
	let r = await e.agents.stop(t, mv(), ur() ? "phone" : "desktop");
	if (so(t) !== "sending") return;
	let i = I7(e.agents.state.agents[t]);
	if (r.ok && r.result === "stopped") co(t, "stopped"), x((n) => {
		let r = setTimeout(() => {
			Z7(t), so(t) === "stopped" && (co(t, {
				error: Y7,
				retry: !0
			}), F7(`${i}: ${Y7}`));
		}, W7);
		X7.set(t, () => {
			clearTimeout(r), n();
		}), E(() => {
			let n = e.agents.state.agents[t];
			n && dv.has(n.status) || (Z7(t), so(t) === "stopped" && co(t, void 0));
		});
	});
	else if (r.ok) co(t, "not-running"), F7(`${i}: it had already finished.`);
	else {
		let e = J7(r);
		co(t, {
			error: e.text,
			status: r.status,
			retry: e.retry
		}), F7(`${i}: ${e.text}`);
	}
}
function $7(e) {
	return !e || e === "sending" || e === "stopped" ? null : e === "not-running" ? {
		text: "It had already finished.",
		retry: !1
	} : {
		text: e.error,
		retry: !!e.retry
	};
}
function e9(e) {
	let t = () => e.summary.id, n = () => so(t()), r = () => n() === "sending" || n() === "stopped", i = () => G7(e.session, e.summary), a = () => $7(n()), o = (e) => {
		r() || no() || (n() && typeof n() == "object" && co(t(), void 0), ro({
			agent: t(),
			opener: e
		}));
	};
	return z(V, {
		get when() {
			return i() || a();
		},
		get children() {
			var n = B7();
			return Y(n, z(V, {
				get when() {
					return i();
				},
				get children() {
					var e = z7();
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
					var r = H7();
					return Y(r, () => n().text, null), Y(r, z(V, {
						get when() {
							return U(() => !!n().retry)() && i();
						},
						get children() {
							return [" ", (() => {
								var n = V7();
								return n.$$click = () => void Q7(e.session, t()), n;
							})()];
						}
					}), null), T(() => r.classList.toggle("ag-stop-err", n().text !== "It had already finished.")), r;
				})()
			}), null), n;
		}
	});
}
xf(e9);
function t9(e) {
	return z(V, {
		get when() {
			return no();
		},
		keyed: !0,
		children: (t) => z(n9, {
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
function n9(e) {
	let t, n, r = () => e.session.agents.summary(e.agent), i = () => {
		let t = r()?.parent;
		return t ? e.session.agents.summary(t) : void 0;
	}, a = !1, o = (t) => {
		if (a) return;
		a = !0, ro(null);
		let n = e.opener;
		n?.isConnected && queueMicrotask(() => {
			n.isConnected && !n.disabled ? n.focus({ preventScroll: !0 }) : n.closest(".ag-actions")?.querySelector("button:not(:disabled)")?.focus({ preventScroll: !0 });
		}), t && Q7(e.session, e.agent);
	};
	N(() => t.focus());
	let s = performance.now();
	E(() => {
		G7(e.session, r()) || o(!1);
	}), P(() => {
		!a && no()?.agent === e.agent && ro(null);
	});
	let c = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), o(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === t ? n : t).focus());
	};
	return z(yt, {
		get mount() {
			return Z();
		},
		get children() {
			var e = U7(), a = e.firstChild, l = a.firstChild.nextSibling, u = l.firstChild, d = u.nextSibling, f = l.nextSibling.firstChild, p = f.nextSibling;
			e.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), performance.now() - s > 500 && o(!1));
			}, a.$$keydown = c, Y(u, () => [r()?.type, r()?.description].filter(Boolean).join(" · ")), Y(d, (() => {
				var e = U(() => !!r());
				return () => e() ? q7(r(), i()) : "";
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
var r9 = /*#__PURE__*/ W("<div class=sr-only role=status aria-live=polite aria-atomic=true data-testid=agents-live>");
function i9(e) {
	let t = /* @__PURE__ */ new Map();
	return E(() => {
		let n = e.session.agents.state, r = [];
		for (let e of n.order) {
			let i = n.agents[e];
			if (!i) continue;
			let a = t.get(e);
			if (t.set(e, i.status), a === void 0 || a === i.status) continue;
			let o = R7(i.status);
			o && !R7(a) && r.push(`${I7(i)}: ${o}`);
		}
		r.length && F7(r.join(". "));
	}), (() => {
		var e = r9();
		return Y(e, N7), e;
	})();
}
// src/web/conversation/agents/AgentView.tsx
var a9 = /*#__PURE__*/ W("<span class=ag-type>"), o9 = /*#__PURE__*/ W("<span class=av-name>@"), s9 = /*#__PURE__*/ W("<span class=av-time>started "), c9 = /*#__PURE__*/ W("<span class=av-turn>turn "), l9 = /*#__PURE__*/ W("<div class=av-bar data-testid=agent-view-bar><div class=av-row><button type=button class=\"btn btn-text av-back\"data-testid=agent-view-back title=\"Back (Esc)\">← </button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2></div><div class=\"av-row av-meta\">"), u9 = /*#__PURE__*/ W("<span class=av-back-to>"), d9 = /*#__PURE__*/ W("<span class=ag-mark>"), f9 = /*#__PURE__*/ W("<span class=ag-model>"), p9 = /*#__PURE__*/ W("<div class=av-menu role=menu data-testid=agent-view-menu><button type=button role=menuitem class=ag-act data-testid=agent-show-call>"), m9 = /*#__PURE__*/ W("<div class=\"av-bar av-phone\"data-testid=agent-view-bar><div class=av-row><button type=button class=av-back-ph data-testid=agent-view-back>‹</button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2><button type=button class=av-more data-testid=agent-view-more aria-label=More aria-haspopup=menu>⋯</button></div><div class=\"av-row av-meta\"><span class=av-spacer>"), h9 = /*#__PURE__*/ W("<button type=button class=av-latest data-testid=agent-view-latest>↓ Latest"), g9 = /*#__PURE__*/ W("<div class=agent-view data-testid=agent-view role=region aria-label=Agent><div class=av-content>"), _9 = /*#__PURE__*/ W("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), v9 = 40, y9 = (e) => e === void 0 ? "" : new Date(e).toLocaleTimeString([], {
	hour: "2-digit",
	minute: "2-digit"
});
function b9(e) {
	let t, n, r, [i, a] = C(!0), o = Ia, s = () => {
		let t = o();
		return t ? e.session.agents.summary(t) : void 0;
	}, c = () => {
		let t = Fa();
		return t.length > 1 ? e.session.agents.summary(t[t.length - 2].agent) : void 0;
	}, l = () => Qm(s()), u = !0, d = 0, f = null, p = () => t.scrollHeight - t.clientHeight - t.scrollTop, m = () => {
		let e = p() <= v9;
		e ? u = !0 : performance.now() < d && (u = !1), a(u || e);
	}, h = () => {
		f = null, t.scrollTop = t.scrollHeight, u = !0, a(!0);
	}, g = () => {
		d = performance.now() + 800, f = null;
	};
	N(() => {
		let e = new ResizeObserver(() => {
			La() && (f && performance.now() < f.until ? Math.abs(t.scrollTop - f.top) >= 1 && (t.scrollTop = f.top) : (f = null, u ? t.scrollTop = t.scrollHeight : a(p() <= v9)));
		});
		e.observe(n), P(() => e.disconnect()), P(Ja());
	}), E(M(() => Fa().map((e) => e.agent).join("/"), (e, n) => {
		if (!e) {
			f = null;
			return;
		}
		let i = !!n && n.startsWith(`${e}/`), o = Fa().at(-1).scrollTop;
		u = !i && o === 0 && l().ticking, f = i ? {
			top: o,
			until: performance.now() + 1500
		} : null, queueMicrotask(() => {
			u ? t.scrollTop = t.scrollHeight : t.scrollTop !== o && (t.scrollTop = o), a(u || p() <= v9), n || r?.focus({ preventScroll: !0 });
		});
	}));
	let _ = (e) => {
		b(!1), Wa(e, t.scrollTop);
	}, v = () => {
		b(!1), Ga();
	}, [y, b] = C(!1);
	E(M(Ia, () => b(!1))), N(() => {
		let e = (e) => {
			if (!La() || e.isComposing || hn() || w1() || B0() || io()) return;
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
		var t = l9(), n = t.firstChild, i = n.firstChild;
		i.firstChild;
		var a = i.nextSibling, o = a.firstChild, u = n.nextSibling;
		i.$$click = v, Y(i, z(V, {
			get when() {
				return c();
			},
			fallback: "Conversation",
			children: (e) => (() => {
				var t = u9();
				return Y(t, () => e().description || e().type), t;
			})()
		}), null);
		var d = r;
		return typeof d == "function" ? J(d, a) : r = a, Y(a, z(V, {
			get when() {
				return s()?.type;
			},
			get children() {
				var e = a9();
				return Y(e, () => s().type), e;
			}
		}), o), Y(o, () => s()?.description ?? ""), Y(u, z(yy, { get st() {
			return l();
		} }), null), Y(u, () => Xm(s()).map((e) => (() => {
			var t = d9();
			return Y(t, e), t;
		})()), null), Y(u, z(V, {
			get when() {
				return s()?.name;
			},
			get children() {
				var e = o9();
				return e.firstChild, Y(e, () => s().name, null), e;
			}
		}), null), Y(u, z(V, {
			get when() {
				return Km(s()?.model);
			},
			children: (e) => (() => {
				var t = f9();
				return Y(t, e), T(() => K(t, "title", s()?.model)), t;
			})()
		}), null), Y(u, z(V, {
			get when() {
				return s()?.startedAt;
			},
			get children() {
				var e = s9();
				return e.firstChild, Y(e, () => y9(s().startedAt), null), e;
			}
		}), null), Y(u, z(V, {
			get when() {
				return s()?.turn !== void 0;
			},
			get children() {
				var e = c9();
				return e.firstChild, Y(e, () => s().turn, null), e;
			}
		}), null), Y(u, z(Mv, {
			get session() {
				return e.session;
			},
			get summary() {
				return s();
			},
			place: "view"
		}), null), t;
	})();
	return z(Nv.Provider, {
		value: {
			push: _,
			scroller: () => t
		},
		get children() {
			var a = g9(), u = a.firstChild;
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
					return ur();
				},
				get fallback() {
					return x();
				},
				get children() {
					var t = m9(), n = t.firstChild, i = n.firstChild, a = i.nextSibling, o = a.firstChild, u = a.nextSibling, d = n.nextSibling, f = d.firstChild;
					i.$$click = v;
					var p = r;
					return typeof p == "function" ? J(p, a) : r = a, Y(a, z(V, {
						get when() {
							return s()?.type;
						},
						get children() {
							var e = a9();
							return Y(e, () => s().type), e;
						}
					}), o), Y(o, () => s()?.description ?? ""), u.$$click = () => b(!y()), Y(d, z(yy, { get st() {
						return l();
					} }), f), Y(d, z(V, {
						get when() {
							return Km(s()?.model);
						},
						children: (e) => (() => {
							var t = f9();
							return Y(t, e), T(() => K(t, "title", s()?.model)), t;
						})()
					}), f), Y(d, z(V, {
						get when() {
							return U(() => !!s())() && vf();
						},
						get children() {
							return z(xt, {
								get component() {
									return vf();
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
							var t = p9(), n = t.firstChild;
							return n.$$click = () => {
								b(!1), Cv(e.session, s().id);
							}, Y(n, () => s().turn === void 0 ? "Show call (not placed yet)" : "Show call"), Y(t, z(V, {
								get when() {
									return gf();
								},
								get children() {
									return z(xt, {
										get component() {
											return gf();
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
						return _9();
					},
					get children() {
						return z(Yv, {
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
					return U(() => !!La())() && !i();
				},
				get children() {
					var e = h9();
					return e.$$click = h, e;
				}
			}), null), T((e) => {
				var t = !!La(), n = !La();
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
// src/web/conversation/agents/AgentsChip.tsx
var x9 = /*#__PURE__*/ W("<button type=button class=agents-chip data-testid=agents-chip title=\"Agents (A)\"><span class=ag-spin aria-hidden=true></span><span>");
function S9(e) {
	let t = () => e.session.agents.on() ? e.session.agents.running() : 0, n = () => ur() ? `${t()} agent${t() === 1 ? "" : "s"}` : `${t()} agent${t() === 1 ? "" : "s"} running`;
	return z(V, {
		get when() {
			return U(() => t() > 0)() && !(ur() && F_());
		},
		get children() {
			var e = x9(), r = e.firstChild.nextSibling;
			return e.$$click = (e) => $a(!Za(), e.currentTarget), Y(r, n), T((n) => {
				var r = Za(), i = `${t()} agent${t() === 1 ? "" : "s"} running: show the agents`;
				return r !== n.e && K(e, "aria-expanded", n.e = r), i !== n.t && K(e, "aria-label", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), e;
		}
	});
}
G(["click"]);
// src/web/conversation/App.tsx
var C9 = /*#__PURE__*/ W("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function w9(e) {
	let t = sr(), n = () => t() === "phone";
	return E(() => {
		Z().classList.toggle("turns-open", an());
	}), E(() => {
		Z().classList.toggle("files-pinned", _n());
	}), E(() => {
		Z().classList.toggle("file-open", !!X()), X() && ko();
	}), E(() => {
		Z().classList.toggle("agent-open", La());
	}), E(() => {
		Z().classList.toggle("agents-open", Za() && e.session.agents.on());
	}), E(() => iy(e.session.agents.clockOffset())), P(() => Z().classList.remove("turns-open", "files-pinned", "file-open", "agent-open", "agents-open")), P(wp), fs(e.session, Dt()), N(() => P(n() ? C8() : v2(e.session))), E(() => {
		n() && X() && (vn(!1), on(!1));
	}), E(() => {
		n() && Za() && on(!1);
	}), E(() => {
		n() && an() && $a(!1);
	}), E(() => {
		n() && (X() || gi()) && $a(!1);
	}), [
		z(V, {
			get when() {
				return n();
			},
			get fallback() {
				return z(Kc, { get session() {
					return e.session;
				} });
			},
			get children() {
				return z(O7, { get session() {
					return e.session;
				} });
			}
		}),
		z(zh, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return U(() => !!n())() && (an() || _n() || Za() && e.session.agents.on());
			},
			get children() {
				var e = C9();
				return e.$$click = () => {
					on(!1), vn(!1), $a(!1);
				}, e;
			}
		}),
		z(ig, {}),
		z(Cb, { get session() {
			return e.session;
		} }),
		z(Wy, { get session() {
			return e.session;
		} }),
		z(Db, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return z(b9, { get session() {
					return e.session;
				} });
			}
		}),
		z(V, {
			get when() {
				return n();
			},
			get fallback() {
				return z(v8, { get session() {
					return e.session;
				} });
			},
			get children() {
				return z(X8, { get session() {
					return e.session;
				} });
			}
		}),
		z(Fh, { get session() {
			return e.session;
		} }),
		z(S9, { get session() {
			return e.session;
		} }),
		z(h7, { get session() {
			return e.session;
		} }),
		z(ob, { get session() {
			return e.session;
		} }),
		z(Kx, { get session() {
			return e.session;
		} }),
		z(V, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return [z(t9, { get session() {
					return e.session;
				} }), z(i9, { get session() {
					return e.session;
				} })];
			}
		}),
		z(Sm, {}),
		z(V, {
			get when() {
				return !n();
			},
			get children() {
				return z(y7, {});
			}
		})
	];
}
G(["click"]);
// src/web/conversation/data/controls.ts
function T9(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = E9(e), r = E9(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var E9 = (e) => e.epoch ?? e.state?.epoch;
function D9(e, t) {
	return e?.available ? T9(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function O9(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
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
var k9 = { state: "unloaded" }, A9 = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function j9(e, t = {}) {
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
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), m = [], h, g = !1, _ = hv(n, {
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
					g || v.get(e) !== r || (i.turns[e]?.state === "data" ? w(e, !1) : a("turns", e, k9));
				}, 2e3);
			} finally {
				b--, x();
			}
		}), x();
	}
	let w = (e, t) => a("turns", e, rn((e) => {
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
		if (a("queued", en(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, N = (e) => {
		let t = T9(i.controls, e);
		t !== i.controls && a("controls", en(t));
	}, P = (e) => {
		a("sessionStatus", en(e));
	}, F = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, status: s, ...c } = e;
		if (s && P(s), e.protocol && a("protocol", { ...e.protocol }), o && N(o), r && a("queued", en(r, { key: "id" })), n) for (let e of n) k(e);
		t && a("prompt", t);
		let l = i.index?.turns.length;
		A(() => {
			a("index", en(c, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = c.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (v.set(t, (v.get(t) ?? 0) + 1), a("turns", t, k9)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && D(t);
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
		let t = i.turns[e.n], n = A9(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - A9(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? D(e.n) : A(() => {
				a("turns", e.n, rn((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && C(e.n, void 0);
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
			if (g || (F(r), g)) return;
			h = O9(n, {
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
			a("status", t.message === "missing" ? "missing" : "offline"), te = setTimeout(() => void ne(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return ne(), {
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
			}), () => i.turns[t()] ?? k9;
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
			let t = D9(i.controls, e);
			t && t !== i.controls && a("controls", en(t));
		},
		agents: _,
		close() {
			g = !0, _.close(), clearTimeout(te), h?.close();
		}
	};
}
function M9(e, t) {
	return x((n) => {
		let r = j9(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function N9(e) {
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
function P9(e) {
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
				let c = new TextDecoder(), l = N9((e, t, r) => {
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
var F9 = /*#__PURE__*/ W("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), I9 = St.major, L9;
function R9() {
	return F9();
}
var z9 = (e) => !e || e.major === I9;
function B9(e) {
	let [t, n] = C("pending");
	E(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (z9(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: I9
		});
	});
	let r = e.options.on ?? {};
	return E(M([wn, En], ([e, t]) => r.turn?.(e, t))), E(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: Dx(e)
		}));
		r.ask?.(t);
	}), E(M(() => o1() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), E(M(() => e.session.state.status, (e) => r.status?.(e))), z(Be, { get children() {
		return [z(H, {
			get when() {
				return t() === "update";
			},
			get children() {
				return z(R9, {});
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
						return z(dr, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return z(w9, { get session() {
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
function V9(e, t) {
	if (L9) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Gn(!0), Kn(e), zr(e), Yn(), ar(t.actions ?? []), Qr(), t.theme ? ri(t.theme) : Gr();
	let r = M9(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Ze(() => z(B9, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, L9 = void 0, i(), r.close(), Hl(), ql(), Zn(void 0), C1(), sv(), Yn(), ar([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--status-h",
			"--header-h",
			"--kb"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "review-open", "mmd-locked", "agent-open", "agents-open"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		Kn(void 0), Gn(!1), zr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return L9 = o, Object.assign(o, {
		unmount: o,
		openAsk: K1
	});
}
export { wt as SSE_NAMES, I9 as SUPPORTED_PROTOCOL_MAJOR, P9 as fetchEvents, V9 as mountConversation };
