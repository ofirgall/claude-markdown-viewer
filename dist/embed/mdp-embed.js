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
var i = (e, t) => e === t, a = Symbol("solid-proxy"), o = typeof Proxy == "function", s = Symbol("solid-track"), c = { equals: i }, l = null, u = he, d = 1, f = 2, p = {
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
		return L(s, !0);
	} finally {
		_ = n, h = r;
	}
}
function S(e) {
	return () => j(() => be(e));
}
function C(e, t) {
	t = t ? Object.assign({}, c, t) : c;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [ce.bind(n), (e) => (typeof e == "function" && (e = g && g.running && g.sources.has(n) ? e(n.tValue) : e(n.value)), le(n, e))];
}
function w(e, t, n) {
	ue(fe(e, t, !0, d));
}
function T(e, t, n) {
	ue(fe(e, t, !1, d));
}
function E(e, t, n) {
	u = ge;
	let r = fe(e, t, !1, d), i = oe && ie(oe);
	i && (r.suspense = i), n && n.render || (r.user = !0), y ? y.push(r) : ue(r);
}
function D(e, t, n) {
	n = n ? Object.assign({}, c, n) : c;
	let r = fe(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, ue(r), ce.bind(r);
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
		return s === e && (s = null, r !== void 0 && (f = !0), (e === c || t === c) && o.onHydrated && queueMicrotask(() => o.onHydrated(r, { value: t })), c = m, g && e && u ? (g.promises.delete(e), u = !1, L(() => {
			g.running = !0, N(t, n);
		}, !1)) : N(t, n)), t;
	}
	function N(e, t) {
		L(() => {
			t === void 0 && b(() => e), A(t === void 0 ? f ? "ready" : "unresolved" : "errored"), S(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function F() {
		let e = oe && ie(oe), t = y(), n = x();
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
		if (n !== void 0) M(s, void 0, Se(n), t);
		else return O(r) ? (s = r, "v" in r ? (r.s === 1 ? M(s, r.v, void 0, t) : M(s, void 0, Se(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), L(() => {
			A(f ? "refreshing" : "pending"), E();
		}, !1), r.then((e) => M(r, e, void 0, t), (e) => M(r, void 0, Se(e), t)))) : (M(s, r, void 0, t), r);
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
	return L(e, !1);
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
		return L(t, !0);
	} catch (e) {
		we(e);
	} finally {
		h = n, _ = r;
	}
}
var [te, ne] = /*@__PURE__*/ C(!1);
function re(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: Ee(n),
		defaultValue: e
	};
}
function ie(e) {
	let t;
	return h && h.context && (t = h.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function ae(e) {
	let t = D(e), n = D(() => Te(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var oe;
function se(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function ce() {
	let e = g && g.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === d) ue(this);
		else {
			let e = v;
			v = null, L(() => _e(this), !1), v = e;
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
			if (e) this.observerSlots && this.observerSlots.length === e.length || se(this), e.push(_), this.observerSlots.push(_.sources.length - 1);
			else {
				let e = [_], t = [_.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && g.sources.has(this) ? this.tValue : this.value;
}
function le(e, t, n) {
	let r = g && g.running && g.sources.has(e) ? e.tValue : e.value;
	if (!e.comparator || !e.comparator(r, t)) {
		if (g) {
			let r = g.running;
			(r || !n && g.sources.has(e)) && (g.sources.add(e), e.tValue = t), r || (e.value = t);
		} else e.value = t;
		e.observers && e.observers.length && L(() => {
			for (let t = 0; t < e.observers.length; t += 1) {
				let n = e.observers[t], r = g && g.running;
				r && g.disposed.has(n) || ((r ? !n.tState : !n.state) && (n.pure ? v.push(n) : y.push(n), n.observers && ve(n)), r ? n.tState = d : n.state = d);
			}
			if (v.length > 1e6) throw v = [], Error();
		}, !1);
	}
	return t;
}
function ue(e) {
	if (!e.fn) return;
	be(e, !0);
	let t = b;
	de(e, g && g.running && g.sources.has(e) ? e.tValue : e.value, t), g && !g.running && g.sources.has(e) && queueMicrotask(() => {
		L(() => {
			g && (g.running = !0), _ = h = e, de(e, e.tValue, t), _ = h = null;
		}, !1);
	});
}
function de(e, t, n) {
	let r, i = h, a = _;
	_ = h = e;
	try {
		r = e.fn(t);
	} catch (t) {
		return e.pure && (g && g.running ? (e.tState = d, e.tOwned && e.tOwned.forEach((e) => be(e)), e.tOwned = void 0) : (e.state = d, e.owned && e.owned.forEach((e) => be(e)), e.owned = null)), e.updatedAt = n + 1, we(t);
	} finally {
		_ = a, h = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? le(e, r, !0) : g && g.running && e.pure ? (g.sources.has(e) || (e.value = r), g.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
}
function fe(e, t, n, r = d, i) {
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
function pe(e) {
	let t = g && g.running;
	if ((t ? e.tState : e.state) === 0) return;
	if ((t ? e.tState : e.state) === f) return _e(e);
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
		if ((t ? e.tState : e.state) === d) ue(e);
		else if ((t ? e.tState : e.state) === f) {
			let t = v;
			v = null, L(() => _e(e, n[0]), !1), v = t;
		}
	}
}
function L(e, t) {
	if (v) return e();
	let n = !1;
	t || (v = []), y ? n = !0 : y = [], b++;
	try {
		let t = e();
		return me(n), t;
	} catch (e) {
		n || (y = null), v = null, we(e);
	}
}
function me(e) {
	if (v &&= (he(v), null), e) return;
	let t;
	if (g) {
		if (!g.promises.size && !g.queue.size) {
			let e = g.sources, n = g.disposed;
			y.push.apply(y, g.effects), t = g.resolve;
			for (let e of y) "tState" in e && (e.state = e.tState), delete e.tState;
			g = null, L(() => {
				for (let e of n) be(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) be(t.owned[e]);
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
	y = null, n.length && L(() => u(n), !1), t && t();
}
function he(e) {
	for (let t = 0; t < e.length; t++) pe(e[t]);
}
function ge(e) {
	let n, i = 0;
	for (n = 0; n < e.length; n++) {
		let t = e[n];
		t.user ? e[i++] = t : pe(t);
	}
	if (t.context) {
		if (t.count) {
			t.effects ||= [], t.effects.push(...e.slice(0, i));
			return;
		}
		r();
	}
	for (t.effects && (t.done || !t.count) && (e = [...t.effects, ...e], i += t.effects.length, delete t.effects), n = 0; n < i; n++) pe(e[n]);
}
function _e(e, t) {
	let n = g && g.running;
	n ? e.tState = 0 : e.state = 0;
	for (let r = 0; r < e.sources.length; r += 1) {
		let i = e.sources[r];
		if (i.sources) {
			let e = n ? i.tState : i.state;
			e === d ? i !== t && (!i.updatedAt || i.updatedAt < b) && pe(i) : e === f && _e(i, t);
		}
	}
}
function ve(e) {
	let t = g && g.running;
	for (let n = 0; n < e.observers.length; n += 1) {
		let r = e.observers[n];
		(t ? !r.tState : !r.state) && (t ? r.tState = f : r.state = f, r.pure ? v.push(r) : y.push(r), r.observers && ve(r));
	}
}
function ye(e) {
	g && g.sources.has(e) && (g.sources.delete(e), delete e.tValue);
}
function be(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || se(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !g || ye(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) be(e.tOwned[n]);
		delete e.tOwned;
	}
	if (g && g.running && e.pure) xe(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) be(e.owned[n]);
		e.owned = null;
	}
	if (t || ye(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	g && g.running ? e.tState = 0 : e.state = 0;
}
function xe(e, t) {
	if (t || (e.tState = 0, g.disposed.add(e), ye(e)), e.owned) for (let t = 0; t < e.owned.length; t++) xe(e.owned[t]);
}
function Se(e) {
	return e instanceof Error ? e : Error(typeof e == "string" ? e : "Unknown error", { cause: e });
}
function Ce(e, t, n) {
	try {
		for (let n of t) n(e);
	} catch (e) {
		we(e, n && n.owner || null);
	}
}
function we(e, t = h) {
	let n = l && t && t.context && t.context[l], r = Se(e);
	if (!n) throw r;
	y ? y.push({
		fn() {
			Ce(r, n, t);
		},
		state: d
	}) : Ce(r, n, t);
}
function Te(e) {
	if (typeof e == "function" && !e.length) return Te(e());
	if (Array.isArray(e)) {
		let t = [];
		for (let n = 0; n < e.length; n++) {
			let r = Te(e[n]);
			if (Array.isArray(r)) {
				if (r.length < 32768) t.push.apply(t, r);
				else for (let e = 0; e < r.length; e++) t.push(r[e]);
			} else t.push(r);
		}
		return t;
	}
	return e;
}
function Ee(e, t) {
	return function(t) {
		let n;
		return T(() => n = j(() => (h.context = {
			...h.context,
			[e]: t.value
		}, ae(() => t.children))), void 0), n;
	};
}
var De = Symbol("fallback");
function Oe(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function ke(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0, c = t.length > 1 ? [] : null;
	return P(() => Oe(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[s], j(() => {
			let e, t, s, m, h, g, _, v, y;
			if (u === 0) o !== 0 && (Oe(a), a = [], r = [], i = [], o = 0, c &&= []), n.fallback && (r = [De], i[0] = x((e) => (a[0] = e, n.fallback())), o = 1);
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
function Ae(e, t, n = {}) {
	let r = [], i = [], a = [], o = [], c = 0, l;
	return P(() => Oe(a)), () => {
		let u = e() || [], d = u.length;
		return u[s], j(() => {
			if (d === 0) return c !== 0 && (Oe(a), a = [], r = [], i = [], c = 0, o = []), n.fallback && (r = [De], i[0] = x((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === De && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? o[l](() => u[l]) : l >= r.length && (i[l] = x(f));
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
function R(e, t) {
	return j(() => e(t || {}));
}
function je() {
	return !0;
}
var Me = {
	get(e, t, n) {
		return t === a ? n : e.get(t);
	},
	has(e, t) {
		return t === a || e.has(t);
	},
	set: je,
	deleteProperty: je,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: je,
			deleteProperty: je
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function Ne(e) {
	return (e = typeof e == "function" ? e() : e) ? e : {};
}
function Pe() {
	for (let e = 0, t = this.length; e < t; ++e) {
		let t = this[e]();
		if (t !== void 0) return t;
	}
}
function Fe(...e) {
	let t = !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t ||= !!r && a in r, e[n] = typeof r == "function" ? (t = !0, D(r)) : r;
	}
	if (o && t) return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = Ne(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in Ne(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(Ne(e[n])));
			return [...new Set(t)];
		}
	}, Me);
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
				get: Pe.bind(n[t] = [o.get.bind(i)])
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
function Ie(e, ...t) {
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
			}, Me);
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
		}, Me)), a;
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
var Le = 0;
function Re() {
	return t.context ? t.getNextContextId() : `cl-${Le++}`;
}
var ze = (e) => `Stale read from <${e}>.`;
function z(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(ke(() => e.each, e.children, t || void 0));
}
function Be(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return D(Ae(() => e.each, e.children, t || void 0));
}
function B(e) {
	let t = e.keyed, n = D(() => e.when, void 0, void 0), r = t ? n : D(n, void 0, { equals: (e, t) => !e == !t });
	return D(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? j(() => a(t ? i : () => {
				if (!j(r)) throw ze("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function Ve(e) {
	let t = ae(() => e.children), n = D(() => {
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
			if (j(n)()?.[0] !== r) throw ze("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function V(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var He = /*#__PURE__*/ new Set([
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
]), Ue = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), We = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), Ge = /*#__PURE__*/ Object.assign(Object.create(null), {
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
function Ke(e, t) {
	let n = Ge[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var qe = /*#__PURE__*/ new Set([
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
]), Je = /*#__PURE__*/ new Set(/* @__PURE__ */ "altGlyph.altGlyphDef.altGlyphItem.animate.animateColor.animateMotion.animateTransform.circle.clipPath.color-profile.cursor.defs.desc.ellipse.feBlend.feColorMatrix.feComponentTransfer.feComposite.feConvolveMatrix.feDiffuseLighting.feDisplacementMap.feDistantLight.feDropShadow.feFlood.feFuncA.feFuncB.feFuncG.feFuncR.feGaussianBlur.feImage.feMerge.feMergeNode.feMorphology.feOffset.fePointLight.feSpecularLighting.feSpotLight.feTile.feTurbulence.filter.font.font-face.font-face-format.font-face-name.font-face-src.font-face-uri.foreignObject.g.glyph.glyphRef.hkern.image.line.linearGradient.marker.mask.metadata.missing-glyph.mpath.path.pattern.polygon.polyline.radialGradient.rect.set.stop.svg.switch.symbol.text.textPath.tref.tspan.use.view.vkern".split(".")), Ye = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, H = (e) => D(() => e());
function Xe(e, t, n) {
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
var Ze = "_$DX_DELEGATE";
function Qe(e, t, n, r = {}) {
	let i;
	return x((r) => {
		i = r, t === document ? e() : J(t, e(), !n && t.firstChild ? null : void 0, n);
	}, r.owner), () => {
		i(), t.textContent = "";
	};
}
function U(e, t, n, r) {
	let i, a = () => {
		let t = r ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
		return t.innerHTML = e, n ? t.content.firstChild.firstChild : r ? t.firstChild : t.content.firstChild;
	}, o = t ? () => j(() => document.importNode(i ||= a(), !0)) : () => (i ||= a()).cloneNode(!0);
	return o.cloneNode = o, o;
}
function W(e, t = window.document) {
	let n = t[Ze] || (t[Ze] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, ft));
	}
}
function G(e, t, n) {
	ct(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function $e(e, t, n, r) {
	ct(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function et(e, t, n) {
	ct(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function tt(e, t) {
	ct(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function K(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function nt(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (ut(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (ut(e, i, !0), n[i] = o);
	}
	return n;
}
function rt(e, t, n) {
	if (!t) return n ? G(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function it(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function at(e, t = {}, n, r) {
	let i = {};
	return r || T(() => i.children = pt(e, t.children, i.children)), T(() => typeof t.ref == "function" && q(t.ref, e)), T(() => ot(e, t, n, !0, i, !0)), i;
}
function q(e, t, n) {
	return j(() => e(t, n));
}
function J(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return pt(e, t, r, n);
	T((r) => pt(e, t(), r, n), r);
}
function ot(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = dt(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || pt(e, t.children) : i[o] = dt(e, o, t[o], i[o], n, a, t);
}
function st(e) {
	let n, r;
	return !ct() || !(n = t.registry.get(r = _t())) ? e() : (t.completed && t.completed.add(n), t.registry.delete(r), n);
}
function ct(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function lt(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function ut(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function dt(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return rt(e, n, r);
	if (t === "classList") return nt(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = qe.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (K(e, i, n, a), a && W([i]));
	} else if (t.slice(0, 5) === "attr:") G(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") et(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = Ue.has(t)) || !i && ((u = Ke(t, e.tagName)) || (c = He.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (ct(e)) return n;
		t === "class" || t === "className" ? tt(e, n) : s && !c && !l ? e[lt(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && Ye[t.split(":")[0]];
		r ? $e(e, r, t, n) : G(e, We[t] || t, n);
	}
	return n;
}
function ft(e) {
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
function pt(e, t, n, r, i) {
	let a = ct(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = gt(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = gt(e, n, r);
	} else if (o === "function") return T(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = pt(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (mt(o, t, n, i)) return T(() => n = pt(e, o, n, r, !0)), () => n;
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
			if (n = gt(e, n, r), s) return n;
		} else c ? n.length === 0 ? ht(e, o, r) : Xe(e, n, o) : (n && gt(e), ht(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = gt(e, n, r, t);
			gt(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function mt(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = mt(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = mt(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function ht(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function gt(e, t, n, r) {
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
function _t() {
	return t.getNextContextId();
}
var vt = "http://www.w3.org/2000/svg";
function yt(e, t = !1, n = void 0) {
	return t ? document.createElementNS(vt, e) : document.createElement(e, { is: n });
}
function bt(e) {
	let { useShadow: n } = e, r = document.createTextNode(""), i = () => e.mount || document.body, a = I(), o, s = !!t.context;
	return E(() => {
		s && (I().user = s = !1), o ||= ee(a, () => D(() => e.children));
		let t = i();
		if (t instanceof HTMLHeadElement) {
			let [e, n] = C(!1);
			x((n) => J(t, () => e() ? n() : o(), null)), P(() => n(!0));
		} else {
			let i = yt(e.isSVG ? "g" : "div", e.isSVG), a = n && i.attachShadow ? i.attachShadow({ mode: "open" }) : i;
			Object.defineProperty(i, "_$host", {
				get() {
					return r.parentNode;
				},
				configurable: !0
			}), J(a, o), t.appendChild(i), e.ref && e.ref(i), P(() => t.contains(i) && t.removeChild(i));
		}
	}, void 0, { render: !s }), r;
}
function xt(e, n) {
	let r = D(e);
	return D(() => {
		let e = r();
		switch (typeof e) {
			case "function": return j(() => e(n));
			case "string":
				let r = Je.has(e), i = t.context ? st() : yt(e, r, j(() => n.is));
				return at(i, n, r), i;
		}
	});
}
function St(e) {
	let [, t] = Ie(e, ["component"]);
	return xt(() => e.component, t);
}
// src/shared/ask-protocol.ts
var Ct = {
	major: 1,
	minor: 5
}, wt = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], Tt = [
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
], Et = re(), Dt = Et.Provider;
function Ot() {
	let e = ie(Et);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
var kt = () => new DOMException("The upload was aborted.", "AbortError");
function At(e) {
	let t = new Headers();
	for (let n of e.trim().split(/[\r\n]+/)) {
		let e = n.indexOf(":");
		if (e > 0) try {
			t.append(n.slice(0, e).trim(), n.slice(e + 1).trim());
		} catch {}
	}
	return t;
}
function jt(e, t, n, r = {}, i = {}) {
	return new Promise((a, o) => {
		if (r.signal?.aborted) return o(kt());
		let s = new e(), c = () => s.abort(), l = () => r.signal?.removeEventListener("abort", c);
		s.open("POST", t), s.withCredentials = !1;
		for (let [e, t] of Object.entries(i)) s.setRequestHeader(e, t);
		n.type && s.setRequestHeader("content-type", n.type), s.responseType = "text", s.upload.onprogress = (e) => r.onProgress?.(e.loaded, e.lengthComputable ? e.total : n.size), s.onload = () => {
			l();
			let e = s.status >= 200 && s.status <= 599 ? s.status : 500;
			a(new Response(e === 204 || e === 205 || e === 304 ? null : s.responseText, {
				status: e,
				statusText: s.statusText,
				headers: At(s.getAllResponseHeaders())
			}));
		}, s.onerror = () => {
			l(), o(/* @__PURE__ */ TypeError("The upload failed: the viewer is not reachable."));
		}, s.ontimeout = s.onerror, s.onabort = () => {
			l(), o(kt());
		}, r.signal?.addEventListener("abort", c, { once: !0 }), s.send(n);
	});
}
function Mt(e, t = {}) {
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
			for (let e of Tt) a.addEventListener(e, (t) => {
				if (o) return;
				let r = t;
				n(e, r.data, r.lastEventId === "" ? void 0 : r.lastEventId);
			});
			return a.onerror = () => {
				o || (s(), i("offline"));
			}, s;
		},
		upload(e, n, i) {
			return jt(t.XMLHttpRequest ?? XMLHttpRequest, r(e), n, i, { "x-mdp": "1" });
		}
	};
}
// node_modules/solid-js/store/dist/store.js
var Nt = Symbol("store-raw"), Pt = Symbol("store-node"), Ft = Symbol("store-has"), It = Symbol("store-self");
function Lt(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, Gt) }), !Array.isArray(e))) {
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
function Rt(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function zt(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[Nt]) return n;
	if (!Rt(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = zt(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = zt(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function Bt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function Vt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = C(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Ht(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === Pt || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Ut(e) {
	F() && Vt(Bt(e, Pt), It)();
}
function Wt(e) {
	return Ut(e), Reflect.ownKeys(e);
}
var Gt = {
	get(e, t, n) {
		if (t === Nt) return e;
		if (t === a) return n;
		if (t === s) return Ut(e), n;
		let r = Bt(e, Pt), i = r[t], o = i ? i() : e[t];
		if (t === Pt || t === Ft || t === "__proto__") return o;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			F() && (typeof o != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (o = Vt(r, t, o)());
		}
		return Rt(o) ? Lt(o) : o;
	},
	has(e, t) {
		return t === Nt || t === a || t === s || t === Pt || t === Ft || t === "__proto__" || (F() && Vt(Bt(e, Ft), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Wt,
	getOwnPropertyDescriptor: Ht
};
function Kt(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[Ft] && e[Ft][t] && i !== void 0 && e[Ft][t].$()) : (e[t] = n, e[Ft] && e[Ft][t] && i === void 0 && e[Ft][t].$());
	let o = Bt(e, Pt), s;
	if ((s = Vt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = Vt(o, "length", a)) && s.$(e.length);
	}
	(s = o[It]) && s.$();
}
function qt(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		Jt(i) || Kt(e, i, t[i]);
	}
}
function Jt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Yt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = zt(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && Kt(e, n, r);
		}
		Kt(e, "length", r);
	} else qt(e, t);
}
function Xt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && Jt(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Xt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Xt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Xt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Xt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = zt(a), r === void 0 || Rt(i) && Rt(a) && !Array.isArray(a) ? qt(i, a) : Kt(e, r, a));
}
function Zt(...[e, t]) {
	let n = zt(e || {}), r = Array.isArray(n), i = Lt(n);
	function a(...e) {
		A(() => {
			r && e.length === 1 ? Yt(n, e[0]) : Xt(n, e);
		});
	}
	return [i, a];
}
var Qt = Symbol("store-root");
function $t(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function en(e, t, n, r, i) {
	if ($t(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Qt && (!Rt(e) || !Rt(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		Kt(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) en(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) Kt(a, n, e[n]);
				for (; n < e.length; n++) Kt(a, n, f[n]), en(e[n], a, n, r, i);
				a.length !== e.length && Kt(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (Kt(a, n, f[n]), en(e[n], a, n, r, i)) : Kt(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) en(e[t], a, t, r, i);
		a.length !== e.length && Kt(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) $t(s[t]) || en(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && Kt(a, c[t], void 0);
}
function tn(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = zt(e);
	return (e) => {
		if (!Rt(e) || !Rt(i)) return i;
		let t = en(i, { [Qt]: e }, Qt, n, r);
		return t === void 0 ? e : t;
	};
}
var nn = /* @__PURE__ */ new WeakMap(), rn = {
	get(e, t) {
		if (t === Nt) return e;
		let n = e[t];
		if (t === a || t === s || t === Pt || t === Ft || t === "__proto__") return n;
		let r;
		return Rt(n) ? nn.get(n) || (nn.set(n, r = new Proxy(n, rn)), r) : n;
	},
	set(e, t, n) {
		return Kt(e, t, zt(n)), !0;
	},
	deleteProperty(e, t) {
		return Kt(e, t, void 0, !0), !0;
	}
};
function an(e) {
	return (t) => {
		if (Rt(t)) {
			let n;
			(n = nn.get(t)) || nn.set(t, n = new Proxy(t, rn)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [on, sn] = C(!1), [cn, ln] = C(!1), [un, dn] = Zt({}), fn = (e) => un[e] ?? cn();
function pn(e, t) {
	fn(e) !== t && dn(e, t);
}
function mn(e) {
	A(() => {
		ln(e), dn(tn({}));
	});
}
var hn = () => mn(!cn()), [gn, _n] = C(!1), [vn, yn] = C(!1), bn = () => {
	yn(!vn());
}, [xn, Sn] = C(!1), [Cn, wn] = C(!0), [Tn, En] = C(0), [Dn, On] = C(0), [kn, An] = C(0), [Y, jn] = C(null), [Mn, Nn] = C(!1), [Pn, Fn] = C(void 0);
function In(e) {
	return Fn(() => e), () => {
		Pn() === e && Fn(void 0);
	};
}
var [Ln, Rn] = C(!1), zn, Bn = (e) => {
	zn = e;
}, Vn = () => {
	Ln() && zn?.();
}, Hn = { backAt: -1e9 }, Un, X = () => Un ?? document.body, Wn = !1, Gn = () => Wn, Kn = (e) => {
	Wn = e;
}, qn = (e) => {
	Un = e;
}, Jn = [], Yn = (e) => {
	Jn.push(e);
};
function Xn() {
	A(() => {
		for (let e of Jn) e();
		sn(!1), ln(!1), _n(!1), yn(!1), Sn(!1), wn(!0), En(0), On(0), An(0), jn(null), Nn(!1), Rn(!1), dn(tn({}));
	});
}
// src/web/conversation/nav.ts
var Zn, Qn = (e) => {
	Zn = e;
};
function $n(e, t) {
	Zn && Zn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, Zn.count())), t);
}
var er = (e) => Zn?.scrollToEnd(e);
function tr(e) {
	e ? er() : Zn ? Zn.stopFollow() : wn(!1);
}
var nr = () => tr(!Cn()), rr = () => Zn?.userScroll(), ir = (e, t) => Zn?.hold(e, t) ?? Promise.resolve(), ar = () => Zn?.release(), or = () => Zn?.count() ?? 0, [sr, cr] = C([]), lr = re(() => "desktop"), ur = () => ie(lr), [dr, fr] = C("desktop"), pr = () => dr() === "phone";
function mr(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return E(() => {
		let e = t();
		fr(e), X().classList.toggle("layout-phone", e === "phone");
	}), P(() => {
		fr("desktop"), X().classList.remove("layout-phone");
	}), R(lr.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [hr, gr] = C(!1), _r, vr = () => {
	clearTimeout(_r), gr(!0);
}, yr = () => {
	clearTimeout(_r), _r = setTimeout(() => gr(!1), 250);
}, br = () => vn() || !pr() && hr(), [xr, Sr] = C(!1), [Cr, wr] = C("s");
function Tr(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function Er(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var Dr = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function Or(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function kr(e) {
	if (Gn()) {
		Vn(), jn(e);
		return;
	}
	let t = Ln();
	Vn(), Y() === null && !t ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href), jn(e);
}
function Ar() {
	Y() !== null && (!Gn() && history.state?.mdpFile ? history.back() : (Hn.backAt = performance.now(), jn(null)));
}
function jr() {
	if (Gn()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (Hn.backAt = performance.now()), jn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var Mr = 200, Nr = 4, Pr = /* @__PURE__ */ new Map(), Fr = /* @__PURE__ */ new Map(), Ir = [], Lr = 0;
function Rr() {
	for (; Lr < Nr && Ir.length;) Lr++, Ir.shift()();
}
function zr(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = Pr.get(i);
	if (a) return Promise.resolve(a);
	let o = Fr.get(i);
	return o || (o = new Promise((t, a) => {
		Ir.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				Pr.set(i, e), Pr.size > Mr && Pr.delete(Pr.keys().next().value), t(e);
			}, a).finally(() => {
				Lr--, Fr.delete(i), Rr();
			});
		}), Rr();
	}), Fr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var Br = {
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
}, Vr = document.documentElement, Hr = (e) => {
	Vr = e ?? document.documentElement;
}, [Ur, Wr] = C(Vr.dataset.theme || "dark"), Gr = "cp-theme:default";
function Kr() {
	let e = getComputedStyle(Vr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function qr(e) {
	Vr.dataset.theme = e, Wr(e);
}
function Jr() {
	let e = Kr();
	Gr = `cp-theme:${e.name}`;
	let t = Br.get(Gr);
	qr(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function Yr() {
	let e = Ur() === "dark" ? "light" : "dark";
	Br.set(Gr, e), qr(e);
}
var Xr = [
	50,
	70,
	95
], [Zr, Qr] = C(70);
function $r(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	Vr.style.setProperty("--w", String(t / 100)), Qr(t), Br.set("cp-width", String(t));
}
var ei = () => $r(Xr.find((e) => e > Zr()) ?? Xr[0]), ti = () => $r(Number(Br.get("cp-width")) || 70), [ni, ri] = C(Br.get("cp-header") === "pinned");
function ii() {
	let e = !ni();
	Br.set("cp-header", e ? "pinned" : "collapsed"), ri(e);
}
var ai = Br, oi = (e) => qr(e), [si, ci] = C(Br.get("cp-diff-view") === "split" ? "split" : "unified");
function li(e) {
	Br.set("cp-diff-view", e), ci(e);
}
var ui = () => li(si() === "split" ? "unified" : "split"), di = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, fi = (e) => Math.round(e / 60) * 60;
function pi(e, t, n = mi()) {
	let r = `mdp:h:${e}`, i = fi(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return di.base + n * di.promptLine + e.items * di.perItem + e.counts.code * di.perCode + e.counts.diagrams * di.perDiagram;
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
			let t = fi(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function mi() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
// src/web/conversation/review/state.ts
var hi = (e) => e === "s" || e === "g:head" || e === "g:branch" || /^t:\d+$/.test(e), gi = (e) => e.startsWith("a:") ? e.slice(2) : null, _i = (e) => e.startsWith("t:") ? Number(e.slice(2)) : null, vi = (e) => e === "g:head" ? "head" : e === "g:branch" ? "branch" : null, [yi, bi] = C(null), xi = "g:head", Si = null, Ci = (e) => !!e.protocol && e.protocol.major === Ct.major && e.protocol.minor >= 3;
function wi(e = {}) {
	let t = {
		scope: e.scope ?? xi,
		...e.path ? { path: e.path } : {},
		...e.call ? { call: e.call } : {},
		...e.fromFile && e.path ? { fromFile: !0 } : {},
		...e.agent && (e.scope ?? xi).startsWith("t:") ? { agent: e.agent } : {}
	};
	xi = t.scope;
	let n = yi();
	if (!n) {
		let e = document.activeElement;
		Si = e instanceof HTMLElement && e !== document.body ? e : null;
	}
	if (Mo(), !Gn()) {
		let e = { mdpReview: t };
		n || Y() !== null || Ln() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		Vn(), Y() !== null && jn(null), bi(t);
	});
}
function Ti(e) {
	if (!yi()) return wi(e);
	xi = e.scope, Gn() || history.replaceState({ mdpReview: e }, "", location.href), bi(e);
}
function Ei() {
	yi() && (!Gn() && history.state?.mdpReview ? history.back() : Oi());
}
function Di(e) {
	yi() && (Gn() || history.replaceState({ mdpFile: e }, "", location.href), Si = null, A(() => {
		bi(null), jn(e);
	}));
}
function Oi() {
	bi(null);
	let e = Si;
	Si = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
function ki() {
	if (Gn()) return () => {};
	let e = () => {
		let e = history.state?.mdpReview;
		e && hi(e.scope) ? (xi = e.scope, bi(e)) : yi() && Oi();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Ai, ji] = Zt({}), [Mi, Ni] = Zt({}), Pi = /* @__PURE__ */ new Map(), Fi = /* @__PURE__ */ new Map(), [Ii, Li] = C(!0), [Ri, zi] = C(!0), Bi = (e, t) => `${e}|${t}`, Vi = (e) => Ai[e] ?? {};
function Hi(e, t) {
	Ai[e] ? ji(e, t) : ji(e, { ...t });
}
var Ui = (e) => {
	let t = Pi.get(e);
	return t || (t = { scroll: 0 }, Pi.set(e, t)), t;
}, Wi = (e, t) => !!t && Mi[e] === t, Gi = (e) => Mi[e];
function Ki(e, t) {
	Ni(e, t ?? void 0);
}
var qi = (e) => Fi.get(e), Ji = (e, t) => {
	Fi.set(e, t), Fi.size > 400 && Fi.delete(Fi.keys().next().value);
};
function Yi() {
	bi(null), Si = null, xi = "g:head", ji(tn({})), Ni(tn({})), Pi.clear(), Fi.clear(), Li(!0), zi(!0);
}
Yn(Yi);
var Xi = 44, Zi = (e, t, n) => Math.min(n, Math.max(t, e));
function Qi(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = pi(e.id, (() => {
		let e = r(), t = e ? null : X().appendChild(Object.assign(document.createElement("main"), { id: "content" }));
		e ??= t;
		let n = getComputedStyle(e), i = e.clientWidth - parseFloat(n.paddingLeft) - parseFloat(n.paddingRight);
		return t?.remove(), i;
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		Cn() && wn(!1);
	}, C = () => {
		A(() => {
			wn(!0), An(0);
		});
	};
	function w(e = !1) {
		let t = n(), r = t.scrollHeight - t.clientHeight;
		r - t.scrollTop <= .5 && !e || (x(e), window.scrollTo({
			top: r,
			behavior: e ? "smooth" : "auto"
		}), e || (f = window.scrollY));
	}
	let T = null, E = (e) => !!T && e >= T.lo && e <= T.hi;
	function D(e) {
		for (let t = e?.lo ?? 1; e && t <= e.hi; t++) {
			let e = s.get(t);
			e && !E(t) && (P.unobserve(e.el), P.observe(e.el));
		}
	}
	async function O(e, t) {
		let n = {
			lo: Math.min(e, t),
			hi: Math.max(e, t)
		}, r = T;
		T = n, D(r);
		for (let e = n.lo; e <= n.hi; e++) {
			let t = s.get(e);
			if (t && !t.mounted() && (j(t), await ia(), T !== n || d)) return;
		}
	}
	function k() {
		let e = T;
		T = null, D(e);
	}
	function j(e) {
		u.set(e.n, e.height()), e.mount(), ve.observe(e.el);
	}
	function M(e, t) {
		ve.unobserve(e.el), o.set(e.entry(), t), u.set(e.n, t), e.unmount(t);
	}
	let N = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = c.get(t.target);
			e && t.isIntersecting && !e.mounted() && j(e);
		}
	}, { rootMargin: "200% 0px" }), P = new IntersectionObserver((e) => {
		let t = new Map(e.map((e) => [e.target, e]));
		for (let e of t.values()) {
			let t = c.get(e.target);
			t && !e.isIntersecting && t.mounted() && !E(t.n) && M(t, e.boundingClientRect.height);
		}
	}, { rootMargin: "400% 0px" }), F = /* @__PURE__ */ new Set(), I = 0, ee = () => {
		let e = I || +!!s.size;
		e !== Tn() && te(e);
	}, te = (e) => {
		En(e), Le();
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
					if (n.isIntersecting) F.has(e.n) || (F.add(e.n), t = !0, e.n > I && (I = e.n));
					else if (F.delete(e.n) && (t = !0, e.n === I)) {
						I = 0;
						for (let e of F) e > I && (I = e);
					}
				}
			}
			t && ee();
		}, e(a + Xi));
		for (let e of s.values()) ne.observe(e.sentinel), re.observe(e.sentinel);
	}
	let ae, oe = () => {
		clearTimeout(ae), ae = setTimeout(ie, 150);
	};
	window.addEventListener("resize", oe), ie();
	let se = document.createElement("div");
	se.className = "end-sentinel", se.setAttribute("aria-hidden", "true");
	let ce = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && se.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !Cn() && C();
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
	let pe = null, L, me = [], he = !1, ge = () => {
		he || (he = !0, requestAnimationFrame(() => {
			he = !1, !Cn() && !_e() && de();
		}));
	};
	function _e() {
		let e = le;
		if (pe || !e || !e.el.isConnected || e.el.classList.contains("turn")) return !1;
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
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		Cn() || fe(), t && g && Ne(g.n, g.align, !1), Cn() || de();
		for (let e of me) e();
	}), ye = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < xe - .5 && (Se = b()), xe = r, Cn() && w();
	}), be = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, ie());
	}), xe = n().scrollHeight, Se = -1e9, Ce = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		ge();
		let r = n().scrollHeight, i = e >= r - n().clientHeight - 1, a = t < 0 && Cn() && !Ee && b() >= we && (r < xe - .5 || b() - Se < 500 || i);
		if (xe = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), pe = null, t < 0) {
				if (a) return;
				if (Cn() && b() < Te && b() >= we) {
					w();
					return;
				}
				S(), m = !1;
			} else !Cn() && (Ee || b() < we) && (m = !0, h && C());
		}
	}, we = 0, Te = 0, Ee = !1, De = () => {
		p = 0, we = b() + 800;
	}, Oe = De, ke = (e) => {
		Y() || Ln() || (De(), pe = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
	}, Ae = (e) => {
		if (Y() || Ln() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (De(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (S(), m = !1, g = null));
	};
	window.addEventListener("wheel", ke, { passive: !0 }), window.addEventListener("keydown", Ae, { passive: !0 }), window.addEventListener("touchmove", Oe, { passive: !0 });
	let R = (e) => {
		e.target === t && (De(), Ee = !0);
	}, je = () => {
		Ee = !1;
	};
	window.addEventListener("pointerdown", R, { passive: !0 }), window.addEventListener("pointerup", je, { passive: !0 }), window.addEventListener("pointercancel", je, { passive: !0 });
	let Me = () => {
		p = Math.min(p, b() + 60);
	};
	window.addEventListener("scroll", Ce, { passive: !0 }), window.addEventListener("scrollend", Me, { passive: !0 });
	function Ne(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(de)), ge();
	}
	function Pe(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(L), pe = s.get(e) ?? null, L = setTimeout(() => {
			pe = null;
		}, 2e3), Ne(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !Cn() && se.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let Fe = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), On(s.size), N.observe(e.el), P.observe(e.el), ne.observe(e.sentinel), re.observe(e.sentinel), Tn() || ee(), () => {
				if (N.unobserve(e.el), P.unobserve(e.el), ne.unobserve(e.sentinel), re.unobserve(e.sentinel), ve.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), F.delete(e.n) && e.n === I) {
					I = 0;
					for (let e of F) e > I && (I = e);
				}
				On(s.size), ee();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(se), ce.observe(se), ye.observe(e));
			let t = i();
			t && be.observe(t);
			let n = Gn() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? Pe(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, Le();
			}));
		},
		scrollToTurn: (e, t = {}) => Pe(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, we = 0, Te = b() + 600, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: Le,
		count: () => s.size,
		userScroll: De,
		hold: O,
		release: k,
		stopFollow() {
			S(), m = !1, g = null, we = 0;
		},
		onLayout: (e) => void me.push(e),
		started: () => y,
		mountedTurns: () => [...s.values()].filter((e) => e.mounted()).map((e) => e.n),
		dispose() {
			d = !0;
			for (let e of [
				N,
				P,
				ne,
				re,
				ce,
				ve,
				ye,
				be
			]) e.disconnect();
			window.removeEventListener("scroll", Ce), window.removeEventListener("scrollend", Me), window.removeEventListener("wheel", ke), window.removeEventListener("keydown", Ae), window.removeEventListener("touchmove", Oe), window.removeEventListener("pointerdown", R), window.removeEventListener("pointerup", je), window.removeEventListener("pointercancel", je), window.removeEventListener("hashchange", Re), window.removeEventListener("resize", oe), Qn(void 0);
		}
	}, Ie;
	function Le() {
		Gn() || !v || Ie || (Ie = setTimeout(() => {
			if (Ie = void 0, d || Y() || Ln() || yi()) return;
			let e = Cn() || !Tn() ? "" : `#turn-${Tn()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Re = () => {
		if (performance.now() - Hn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== Tn() && Pe(Zi(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return Gn() || window.addEventListener("hashchange", Re), Qn(Fe), Fe;
}
// src/web/conversation/viewport.ts
var $i = 8, ea = () => document.querySelector("header")?.getBoundingClientRect().height || 49, ta = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), na = () => ea() + $i + ta(), ra = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function Z(e, t = 5e3, n = () => !1) {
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
var ia = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function aa(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return Z(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var oa = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", sa = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel, .ag-stop-wrap", ca = `${sa}, .ag-runs`;
function la(e) {
	return e.closest("details.tool-group, .ag-raw") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var ua = 10;
async function da(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(ca) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > ua) {
			if (await ia(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && la(e.parentElement);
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
		i.sort((e, t) => pa(e).compareBoundaryPoints(Range.START_TO_START, pa(t)));
	}
	return i;
}
var fa = /* @__PURE__ */ new WeakMap();
function pa(e) {
	if (e.range) return e.range;
	let t = fa.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), fa.set(e, t)), t;
}
var ma = (e) => (e.block ?? e.range).getBoundingClientRect(), ha = [];
function ga() {
	for (let e of ha) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	ha.length = 0;
}
function _a() {
	oa() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), ga();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function va(e, t) {
	oa() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), oa()) {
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
		ha.push(i);
	}
}
var [ya, ba] = Zt({}), xa = (e) => ya[`a:${e}`] ?? !1, Sa = (e, t) => {
	ba(`a:${e}`, t);
}, [Ca, wa] = Zt({}), Ta = (e) => Ca[e] ?? !1, Ea = (e, t) => {
	wa(e, t);
}, [Da, Oa] = Zt({}), ka = (e, t, n) => Da[`${e}/${t}`] ?? n, Aa = (e, t, n) => {
	Oa(`${e}/${t}`, n);
}, [ja, Ma] = Zt({}), Na = (e, t, n) => ja[`${e}/${t}`] ?? Math.max(0, n - 40), Pa = (e, t, n) => {
	ja[`${e}/${t}`] === void 0 && Ma(`${e}/${t}`, Math.max(0, n - 40));
}, Fa = (e, t, n) => {
	Ma(`${e}/${t}`, Math.max(0, Na(e, t, n) - 40));
}, [Ia, La] = C([]), Ra = Ia, za = () => Ia().at(-1)?.agent ?? null, Ba = () => Ia().length > 0, Va = null, Ha = (e) => {
	if (typeof document > "u") return null;
	let t = e ?? document.activeElement;
	return t instanceof HTMLElement && t !== document.body ? t : null;
}, Ua = () => !Gn() && typeof history < "u", Wa = () => Ua() && Array.isArray(history.state?.mdpAgent);
function Ga(e) {
	A(() => {
		La(e), Rn(e.length > 0);
	});
}
function Ka(e, t) {
	let n = Ba();
	n || (Va = Ha(t)), Mo();
	let r = [{
		agent: e,
		scrollTop: 0
	}];
	if (Ua()) {
		let e = { mdpAgent: r.map((e) => e.agent) };
		n || Y() !== null || yi() ? history.replaceState(e, "", location.href) : history.pushState(e, "", location.href);
	}
	A(() => {
		Y() !== null && jn(null), yi() && bi(null), Ga(r);
	});
}
function qa(e, t) {
	let n = Ia();
	if (!n.length) return Ka(e);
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
	Wa() && history.replaceState({ mdpAgent: r.map((e) => e.agent) }, "", location.href), Ga(r);
}
function Ja() {
	let e = Ia();
	if (e.length <= 1) return Ya(), null;
	let t = e.slice(0, -1);
	return Wa() && history.replaceState({ mdpAgent: t.map((e) => e.agent) }, "", location.href), Ga(t), t.at(-1).scrollTop;
}
function Ya() {
	Ba() && (Wa() ? history.back() : Xa());
}
function Xa() {
	Hn.backAt = performance.now(), Ga([]);
	let e = Va;
	Va = null, e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
Bn(() => {
	Va = null, Ga([]);
});
function Za() {
	if (!Ua()) return () => {};
	let e = () => {
		let e = history.state?.mdpAgent;
		if (Array.isArray(e) && e.length) {
			let t = Ia();
			Ga(e.map((e, n) => ({
				agent: e,
				scrollTop: t[n]?.agent === e ? t[n].scrollTop : 0
			})));
		} else Ba() && Xa();
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
var [Qa, $a] = C(!1), eo = Qa, to = null;
function no(e, t) {
	e !== Qa() && (e && (to = Ha(t)), A(() => {
		$a(e), e && vn() && yn(!1);
	}));
}
var ro = () => no(!Qa());
function io() {
	let e = to;
	to = null, no(!1), e?.isConnected && queueMicrotask(() => e.focus({ preventScroll: !0 }));
}
x(() => E(M(vn, (e) => {
	e && Qa() && $a(!1);
}, { defer: !0 })));
var [ao, oo] = C(null), so = () => ao() !== null, [co, lo] = Zt({}), uo = (e) => co[e], fo = (e, t) => {
	lo(e, t);
}, [po, mo] = C(null);
function ho() {
	A(() => {
		ba(tn({})), wa(tn({})), Oa(tn({})), Ma(tn({})), Ga([]), $a(!1), oo(null), lo(tn({})), mo(null);
	}), Va = null, to = null;
}
Yn(ho);
// src/web/conversation/search/state.ts
var go = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function _o() {
	let e = Object.fromEntries(go.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(ai.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [vo, yo] = C(""), [bo, xo] = C(ai.get("cp-search-all") === "1" ? "all" : "turn"), [So, Co] = C(_o()), [wo, To] = C({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [Eo, Do] = C(0);
function Oo(e) {
	ai.set("cp-search-all", e === "all" ? "1" : "0"), xo(e);
}
function ko(e) {
	let t = {
		...So(),
		[e]: !So()[e]
	};
	ai.set("cp-search-in", JSON.stringify(t)), Co(t);
}
var Ao = () => (Po?.state.index?.agents?.total ?? 0) > 0;
function jo() {
	Y() || (Sn(!0), Do((e) => e + 1));
}
function Mo() {
	Sn(!1);
}
var No = () => xn() ? Mo() : jo(), Po, Fo, Io = 0, Lo = 0, Ro = 0, zo = [], Bo = 0, Vo = null, Ho = /* @__PURE__ */ new Map(), Uo = Promise.resolve(), Wo, Go, Ko = () => vo().toLowerCase(), qo = () => new Set(go.filter((e) => So()[e])), Jo = () => xn() && !!vo().trim() && qo().size > 0, Yo = () => zo.map((e) => e.turn);
function Xo(e = !1, t = !1) {
	if (!Jo()) {
		To({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => bo() === "turn" ? Ho.get(e.turn)?.length ?? 0 : Vo?.turn === e.turn && Ho.has(e.turn) ? Ho.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of zo) Vo && e.turn < Vo.turn && (i += n(e)), r += n(e);
	To({
		cur: Vo ? i + Vo.i + 1 : 0,
		total: r,
		turns: zo.length,
		busy: e,
		error: t
	});
}
var Zo = () => Vo ? Ho.get(Vo.turn)?.[Vo.i] : void 0, Qo = () => Zo()?.range ?? Zo()?.block ?? null;
async function $o() {
	if (ms) return ds(1);
	await Uo, Vo || await ds(1);
}
var es = Promise.resolve();
function ts() {
	let e = ++Ro;
	return es = ns(e), es.then(() => e === Ro ? void 0 : es);
}
async function ns(e) {
	if (!Jo()) return;
	let t = Ko(), n = qo();
	oa() || ga();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => bo() === "all" || Number(e.dataset.n) === Bo);
	for (let a of i) {
		let i = await da(a, t, n, () => e !== Ro);
		if (e !== Ro) return;
		r.set(Number(a.dataset.n), i);
	}
	Ho = r;
	let a = Vo ? Ho.get(Vo.turn)?.length : void 0;
	Vo && a !== void 0 && Vo.i >= a && (Vo.i = Math.max(0, a - 1)), va([...Ho.values()].flat(), Zo()), Go?.takeRecords(), Xo();
}
var rs, is = () => {
	clearTimeout(rs), rs = setTimeout(() => void ts(), 150);
};
async function as(e, t, n) {
	if (!So().tools || !Po) return;
	Po.ensureLoaded(e);
	let r = await Z(() => {
		let t = Po.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== Lo);
	if (!r || n !== Lo) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await zr(Fo, Po.id, e)).text.toLowerCase().includes(t);
		} catch {
			return !1;
		}
	}, a = !1, o = !!Po.state.index?.agents;
	for (let e of r.turn.items) {
		if (e.kind !== "tools") continue;
		let r = await Promise.all(e.calls.map(async (e) => `${e.name} ${e.label}`.toLowerCase().includes(t) || await i(e.inRef) || await i(e.outRef)));
		if (n !== Lo) return;
		let s = e.calls.filter((e, t) => r[t]);
		if (s.length) {
			for (let t of s) o && t.agent ? (Sa(t.id, !0), Ea(t.id, !0)) : (pn(`g:${e.calls[0].id}`, !0), pn(`c:${t.id}`, !0));
			a = !0;
		}
	}
	a && await Z(() => {
		let t = ra(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part, .ag-raw[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== Lo);
}
async function os(e, t) {
	let n = ra(e);
	return n && n.dataset.mounted === "true" || $n(e, { align: "start" }), n = await Z(() => {
		let t = ra(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== Lo), !n || t !== Lo || (await as(e, Ko(), t), t !== Lo) || (await aa(n, () => t !== Lo), t !== Lo) ? [] : (await ts(), Ho.get(e) ?? []);
}
function ss(e, t) {
	let n = (e) => {
		let t = Zo();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = ma(t), a = na(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - ea() - 6)), Math.abs(s) < 2 ? !1 : (rr(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === Lo && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function cs(e, t = !1) {
	oa() ? va([...Ho.values()].flat(), Zo()) : await ts(), e === Lo && (Xo(), ss(e, t));
}
async function ls(e, t, n, r = Yo().length) {
	let i = await os(e, n);
	if (n === Lo) {
		if (i.length) Vo = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await cs(n, !0);
		else {
			let i = Yo(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return ls(a, t, n, r - 1);
			Vo = null, Xo();
		}
	}
}
function us() {
	let e = Yo();
	return e.find((e) => e >= Tn()) ?? e[0];
}
async function ds(e) {
	if (!Jo()) return;
	if (ms) {
		clearTimeout(ps), ms = !1, Uo = fs(!0), await Uo;
		return;
	}
	if (await Uo, ms) return;
	let t = ++Lo, n = Yo();
	if (!n.length) return;
	if (!Vo) {
		let n = us();
		n !== void 0 && await ls(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Ho.get(Vo.turn) ?? [], i = Vo.i + e;
	if (i >= 0 && i < r.length) {
		Vo = {
			turn: Vo.turn,
			i
		}, await cs(t);
		return;
	}
	let a = n.indexOf(Vo.turn);
	await ls(a < 0 ? us() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function fs(e) {
	let t = ++Io;
	if (++Lo, ++Ro, Wo?.abort(), Vo = null, Ho = /* @__PURE__ */ new Map(), zo = [], !Jo()) _a(), Xo();
	else {
		if (Bo = Tn(), Xo(!0), bo() === "turn") zo = [{
			turn: Bo,
			count: 0,
			kinds: {}
		}];
		else {
			Wo = new AbortController();
			let e = go.filter((e) => So()[e]).join(",");
			try {
				let n = await Fo.fetch(`search?q=${encodeURIComponent(vo().slice(0, 200))}&in=${e}`, { signal: Wo.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== Io) return;
				zo = r.hits;
			} catch (e) {
				t === Io && e.name !== "AbortError" && (_a(), Xo(!1, !0));
				return;
			}
		}
		if (t === Io) {
			if (await ts(), e) {
				let e = bo() === "turn" ? Bo : us(), t = ++Lo;
				e !== void 0 && zo.length ? await ls(e, "first", t) : Xo();
			}
			Xo();
		}
	}
}
var ps, ms = !1;
function hs(e, t = 180) {
	clearTimeout(ps), ms = e, ps = setTimeout(() => {
		ms = !1, Uo = fs(e);
	}, t);
}
function gs() {
	clearTimeout(ps), Io++, Lo++, Ro++, Wo?.abort(), Vo = null, Ho = /* @__PURE__ */ new Map(), zo = [], _a(), yo(""), Xo();
}
function _s(e, t) {
	Po = e, Fo = t, E(M([
		vo,
		bo,
		So
	], () => {
		xn() && hs(!0);
	}, { defer: !0 })), E(M(Tn, () => {
		xn() && bo() === "turn" && vo().trim() && hs(!1, 250);
	}, { defer: !0 })), E(M(xn, (e) => {
		if (!e) {
			Go?.disconnect(), Go = void 0, gs();
			return;
		}
		let t = document.getElementById("content");
		t && !Go && (Go = new MutationObserver(() => {
			Jo() && is();
		}), Go.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), P(() => {
		Go?.disconnect(), clearTimeout(ps), clearTimeout(rs);
	});
}
// src/web/conversation/icons.tsx
var vs = /*#__PURE__*/ U("<svg viewBox=\"0 0 24 24\"fill=none>"), ys = /*#__PURE__*/ U("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), bs = /*#__PURE__*/ U("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), xs = /*#__PURE__*/ U("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), Ss = /*#__PURE__*/ U("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), Cs = /*#__PURE__*/ U("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ws = /*#__PURE__*/ U("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), Ts = /*#__PURE__*/ U("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), Es = /*#__PURE__*/ U("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), Ds = /*#__PURE__*/ U("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), Os = /*#__PURE__*/ U("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), ks = /*#__PURE__*/ U("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), As = /*#__PURE__*/ U("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), js = /*#__PURE__*/ U("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), Ms = /*#__PURE__*/ U("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), Ns = /*#__PURE__*/ U("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), Ps = /*#__PURE__*/ U("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), Fs = /*#__PURE__*/ U("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), Is = /*#__PURE__*/ U("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), Ls = /*#__PURE__*/ U("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), Rs = /*#__PURE__*/ U("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), zs = /*#__PURE__*/ U("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), Bs = /*#__PURE__*/ U("<svg viewBox=\"0 0 24 24\"aria-hidden=true stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Vs = /*#__PURE__*/ U("<svg><rect x=5 y=5 width=14 height=14 rx=2></svg>", !1, !0, !1), Hs = /*#__PURE__*/ U("<svg><path d=\"M9 5v14M15 5v14\"></svg>", !1, !0, !1), Us = /*#__PURE__*/ U("<svg><path d=\"M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z\"></svg>", !1, !0, !1), Ws = /*#__PURE__*/ U("<svg><path d=\"m5 6 6 6-6 6M13 6l6 6-6 6\"></svg>", !1, !0, !1), Gs = /*#__PURE__*/ U("<svg><circle cx=12 cy=12 r=9.5></svg>", !1, !0, !1), Ks = /*#__PURE__*/ U("<svg><path d=\"m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5\"></svg>", !1, !0, !1), qs = /*#__PURE__*/ U("<svg><path d=\"M12 3.5 2.5 20h19z\"></svg>", !1, !0, !1), Js = /*#__PURE__*/ U("<svg><path d=\"M12 10v4.5M12 17.5v.01\"></svg>", !1, !0, !1), Ys = /*#__PURE__*/ U("<svg><path d=\"m6 9 6 6 6-6\"></svg>", !1, !0, !1), Xs = /*#__PURE__*/ U("<svg><circle cx=12 cy=12 r=9></svg>", !1, !0, !1), Zs = /*#__PURE__*/ U("<svg><path d=\"M12 7v5l3 2\"></svg>", !1, !0, !1), Qs = /*#__PURE__*/ U("<svg><path d=\"m5 12 5 5 9-10\"></svg>", !1, !0, !1), $s = /*#__PURE__*/ U("<svg><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"></svg>", !1, !0, !1), ec = /*#__PURE__*/ U("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), tc = /*#__PURE__*/ U("<svg><path d=\"M20 11a8 8 0 1 0-2.3 5.7\"></svg>", !1, !0, !1), nc = /*#__PURE__*/ U("<svg><path d=\"M20 4v7h-7\"></svg>", !1, !0, !1), rc = /*#__PURE__*/ U("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), ic = /*#__PURE__*/ U("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), ac = /*#__PURE__*/ U("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), oc = /*#__PURE__*/ U("<svg><path d=\"M9 13h6M9 17h3\"></svg>", !1, !0, !1), sc = /*#__PURE__*/ U("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), cc = /*#__PURE__*/ U("<svg><path d=\"m3 17 5-5 4 4 3-3 6 6\"></svg>", !1, !0, !1), lc = /*#__PURE__*/ U("<svg><circle cx=15.5 cy=9 r=1.5></svg>", !1, !0, !1), uc = (e, t, n = {}) => (() => {
	var r = vs();
	return G(r, "width", e), G(r, "height", e), at(r, n, !0, !0), J(r, t), r;
})(), dc = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, fc = (e) => uc(e.size ?? 16, ys()), pc = (e) => uc(e.size ?? 14, (() => {
	var e = bs();
	return at(e, dc, !0, !1), e;
})()), mc = (e) => uc(e.size ?? 15, (() => {
	var e = xs();
	return at(e, dc, !0, !1), e;
})()), hc = (e) => uc(e.size ?? 14, [Ss(), (() => {
	var e = Cs();
	return at(e, dc, !0, !1), e;
})()]), gc = (e) => uc(e.size ?? 15, [ws(), Ts()]), _c = (e) => uc(e.size ?? 16, Es()), vc = (e) => uc(e.size ?? 16, [Ds(), Os()]), yc = (e) => (() => {
	var t = ks();
	return J(t, e), t;
})(), bc = () => yc(As()), xc = () => yc([
	js(),
	Ms(),
	Ns(),
	Ps()
]), Sc = () => yc([
	js(),
	Ms(),
	Fs(),
	Is()
]), Cc = () => yc(Ls()), wc = (e) => uc(e.size ?? 15, [Rs(), zs()]), Tc = (e, t, n = !1) => (() => {
	var r = Bs();
	return G(r, "width", e), G(r, "height", e), G(r, "fill", n ? "currentColor" : "none"), G(r, "stroke", n ? "none" : "currentColor"), J(r, t), r;
})(), Ec = (e) => Tc(e.size ?? 12, Vs(), !0), Dc = (e) => Tc(e.size ?? 12, Hs()), Oc = (e) => Tc(e.size ?? 12, Us()), kc = (e) => Tc(e.size ?? 12, Ws()), Ac = (e) => Tc(e.size ?? 12, [Gs(), Ks()]), jc = (e) => Tc(e.size ?? 12, [qs(), Js()]), Mc = (e) => Tc(e.size ?? 10, Ys()), Nc = (e) => Tc(e.size ?? 11, [Xs(), Zs()]), Pc = (e) => Tc(e.size ?? 12, Qs()), Fc = (e) => Tc(e.size ?? 11, $s()), Ic = (e) => Tc(e.size ?? 16, ec()), Lc = (e) => Tc(e.size ?? 16, [tc(), nc()]), Rc = (e) => Tc(e.size ?? 10, rc()), zc = (e) => Tc(e.size ?? 18, e.kind === "pdf" ? [
	ic(),
	ac(),
	oc()
] : e.kind === "image" ? [
	sc(),
	cc(),
	lc()
] : [ic(), Cs()]), Bc = /*#__PURE__*/ U("<span>"), Vc = /*#__PURE__*/ U("<a target=_blank rel=\"noopener noreferrer\">"), Hc = /*#__PURE__*/ U("<button>"), Uc = /*#__PURE__*/ U("<span class=updated data-testid=conn>"), Wc = /*#__PURE__*/ U("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), Gc = /*#__PURE__*/ U("<button class=\"btn btn-text agents-btn\"title=\"Agents (A)\"data-testid=agents-btn><span aria-hidden=true>⚇</span><span>"), Kc = /*#__PURE__*/ U("<button class=\"btn btn-text review-btn\"title=\"Review changes (c)\"aria-label=\"Review changes\"data-testid=review-btn>±"), qc = /*#__PURE__*/ U("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Jc = /*#__PURE__*/ U("<button class=\"btn btn-text\">");
function Yc(e) {
	let t = [H(() => e.icon), (() => {
		var t = Bc();
		return J(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Vc();
		return J(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && tt(n, t.e = r), i !== t.t && G(n, "href", t.t = i), a !== t.a && G(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Hc();
		return K(n, "click", e.onClick, !0), J(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && tt(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && G(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Bc();
		return J(n, t), T((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && tt(n, t.e = r), i !== t.t && G(n, "title", t.t = i), t;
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
		Gn() || (document.title = `${i()} - Markdown preview`);
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = qc(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => sn(!on()), J(l, R(fc, {})), J(u, i), J(d, R(B, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => R(Yc, {
				cls: "meta-ws",
				get icon() {
					return R(bc, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), J(d, R(B, {
			get when() {
				return n()?.branch;
			},
			children: (e) => R(Yc, {
				cls: "meta-branch",
				get icon() {
					return R(xc, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return H(() => !!n().repoUrl)() ? Xc(n().repoUrl, e()) : void 0;
				}
			})
		}), null), J(d, R(B, {
			get when() {
				return H(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return R(Yc, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return R(Sc, {});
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
		}), null), J(d, R(Yc, {
			cls: "meta-id",
			get icon() {
				return R(Cc, {});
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
		}), null), J(c, R(B, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = Uc();
				return J(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), K(f, "click", hn, !0), K(m, "click", ei, !0), J(m, R(pc, {}), h), J(h, Zr, g), _.$$input = (e) => $r(Number(e.currentTarget.value)), K(v, "click", nr, !0), J(v, R(mc, {})), J(c, R(B, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Wc(), n = e.firstChild, r = n.firstChild;
				return K(e, "mouseleave", yr), K(e, "mouseenter", vr), K(n, "click", bn, !0), J(n, R(hc, {}), r), J(r, () => t().files.length), T(() => n.classList.toggle("active", !!vn())), e;
			}
		}), y), J(c, R(B, {
			get when() {
				return H(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
			},
			get children() {
				var t = Gc(), n = t.firstChild.nextSibling;
				return K(t, "click", ro, !0), J(n, () => e.session.agents.total()), T((n) => {
					var r = !!eo(), i = `Agents: ${e.session.agents.total()}`, a = eo();
					return r !== n.e && t.classList.toggle("active", n.e = r), i !== n.t && G(t, "aria-label", n.t = i), a !== n.a && G(t, "aria-expanded", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), t;
			}
		}), y), J(c, R(B, {
			get when() {
				return Ci(e.session.state);
			},
			get children() {
				var e = Kc();
				return e.$$click = () => wi(), e;
			}
		}), y), K(y, "click", No, !0), J(y, R(gc, {})), K(b, "click", Yr, !0), J(b, R(B, {
			get when() {
				return Ur() === "dark";
			},
			get fallback() {
				return R(vc, {});
			},
			get children() {
				return R(_c, {});
			}
		})), J(c, R(z, {
			get each() {
				return sr();
			},
			children: (e) => (() => {
				var t = Jc();
				return K(t, "click", e.onClick, !0), J(t, () => e.label), T((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && G(t, "title", n.e = r), i !== n.t && G(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), K(x, "click", ii, !0), J(x, R(wc, {})), T((e) => {
			var t = !!ni(), n = !!on(), r = !!cn(), i = Zr() > 50, a = !!Cn(), s = !!xn(), c = !!ni(), u = ni() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
			return t !== e.e && o.classList.toggle("pinned", e.e = t), n !== e.t && l.classList.toggle("active", e.t = n), r !== e.a && f.classList.toggle("active", e.a = r), i !== e.o && m.classList.toggle("active", e.o = i), a !== e.i && v.classList.toggle("active", e.i = a), s !== e.n && y.classList.toggle("active", e.n = s), c !== e.s && x.classList.toggle("active", e.s = c), u !== e.h && G(x, "title", e.h = u), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), T(() => _.value = Zr()), o;
	})();
}
W(["click", "input"]);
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = pr();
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
	let S = !i && pr(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, D = !1, O = (t) => {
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
	}), r && (xl = window.scrollY, addEventListener("keydown", Dl, !0)), X().append(i), X().classList.add("mmd-locked"), _l = i, _n(!0);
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
	_l && (_l.remove(), _l = null, vl = null, e || (removeEventListener("keydown", Dl, !0), X().classList.remove("mmd-locked"), _n(!1), Math.abs(window.scrollY - xl) > 1 && window.scrollTo({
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
var Ol = /* @__PURE__ */ new Map(), kl = /* @__PURE__ */ new WeakMap(), Al = (e, t) => `${e ? "d" : "l"}\n${t}`, jl = () => Ur() === "dark", Ml, Nl = () => Ml ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), Pl = Promise.resolve(), Fl = () => new Promise((e) => requestAnimationFrame(() => e()));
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
	E(M(Ur, () => {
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
var fu = /*#__PURE__*/ U("<div>"), pu = 300, mu = /* @__PURE__ */ new Map();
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
		return typeof r == "function" ? q(r, n) : t = n, T(() => tt(n, `md ${e.class ?? ""}`)), n;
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
var Gu = /*#__PURE__*/ U("<div data-testid=diff-body>"), Ku = () => new Promise((e) => {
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
		return typeof a == "function" ? q(a, n) : t = n, T(() => tt(n, `diff-body ${e.class ?? ""}`)), n;
	})();
}
W(["mousedown"]);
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
	let { session: n, client: r } = t, i = _i(e), a = vi(e), o = gi(e), s = i !== null || o !== null, [c, l] = C(qi(`list|${e}`) ?? {
		state: "loading",
		files: []
	}), [u, d] = Zt(qi(`files|${e}`) ?? {}), f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Map(), h = 0, g = !1, _ = () => {
		Ji(`list|${e}`, c()), Ji(`files|${e}`, { ...u });
	};
	function v(n, r) {
		let i = u[n];
		if (i?.state === "ready" && i.data.sig === r.sig) return;
		let a = Bi(e, n), o = Gi(a);
		o && o !== r.sig && Ki(a, null);
		for (let e of [...m.keys()]) e.startsWith(`${n}|`) && m.delete(e);
		i?.state === "ready" && t.onChange?.(n), d(n, tn({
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
var Td = /*#__PURE__*/ U("<span class=rv-marker tabindex=0><span class=sr-only>: "), Ed = /*#__PURE__*/ U("<span data-testid=rv-status>"), Dd = /*#__PURE__*/ U("<span class=add>+"), Od = /*#__PURE__*/ U("<span class=del>−"), kd = /*#__PURE__*/ U("<div class=rv-seg role=group aria-label=\"Net change or individual edits\"><button type=button class=rv-seg-btn data-testid=rv-view-net>Net</button><button type=button class=rv-seg-btn data-testid=rv-view-edits>"), Ad = /*#__PURE__*/ U("<div class=rv-fbody>"), jd = /*#__PURE__*/ U("<section class=rv-file data-testid=rv-file><div class=rv-sentinel></div><div class=rv-fhead data-testid=rv-fhead><button type=button class=\"rv-icon rv-collapse\"data-testid=rv-collapse></button><span class=rv-fpath><span data-testid=rv-fpath></span></span><span class=rv-counts data-testid=rv-counts></span><span class=rv-markers></span><span class=rv-spacer></span><button type=button class=rv-btn data-testid=rv-copy-path></button><label class=rv-viewed title=\"Mark viewed (m)\"><input type=checkbox data-testid=rv-viewed><span aria-hidden=true>Viewed"), Md = /*#__PURE__*/ U("<span class=rv-old>"), Nd = /*#__PURE__*/ U("<span class=rv-dim> edit"), Pd = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-loading>Loading…"), Fd = /*#__PURE__*/ U("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), Id = /*#__PURE__*/ U("<div class=rv-byturn role=group aria-label=\"By turn\"data-testid=rv-byturn><span class=rv-dim>By turn"), Ld = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-binary>Binary file"), Rd = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-too-large>New file, too large to show."), zd = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-renamed>Renamed without changes: <!> → "), Bd = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-net-why>Net change not available: <!>. The edits show in order."), Vd = /*#__PURE__*/ U("<button type=button class=rv-chip data-testid=rv-byturn-btn>Turn <!> <span class=add>+</span> <span class=del>−"), Hd = /*#__PURE__*/ U("<button type=button class=rv-btn data-testid=rv-show-in-conv>Show in conversation"), Ud = /*#__PURE__*/ U("<div class=rv-edit data-testid=rv-edit><div class=rv-ehead><span class=rv-elabel></span><span class=rv-counts><span class=add>+</span> <span class=del>−</span></span><span class=rv-spacer>"), Wd = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-omitted>This <!> was left out of the answer to keep it small (+<!> −<!>). <button type=button class=rv-btn data-testid=rv-load-omitted>"), Gd = /*#__PURE__*/ U("<div class=\"rv-note rv-dim\"data-testid=rv-unlocated>Position in file not known: the lines show without line numbers."), Kd = /*#__PURE__*/ U("<button type=button class=rv-btn data-testid=rv-show-full>"), qd = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-truncated>Showing <!> of <!> lines. "), Jd = /*#__PURE__*/ U("<span data-testid=rv-beyond-cap>The rest is too large to show."), Yd = (e) => e.toLocaleString("en-US");
function Xd(e) {
	return (() => {
		var t = Td(), n = t.firstChild;
		return n.firstChild, J(t, () => e.text, n), J(n, () => e.why, null), T((n) => {
			var r = e.why, i = e.testid ?? "rv-marker";
			return r !== n.e && G(t, "title", n.e = r), i !== n.t && G(t, "data-testid", n.t = i), n;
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
		return J(e, (() => {
			var e = H(() => !!t());
			return () => e() ? Bu[t()] : "•";
		})()), T((n) => {
			var r = `rv-status st-${t() ?? "unknown"}`, i = t() ? Vu[t()] : "changed", a = t() ? Vu[t()] : "changed";
			return r !== n.e && tt(e, n.e = r), i !== n.t && G(e, "title", n.t = i), a !== n.a && G(e, "aria-label", n.a = a), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), e;
	})();
}
function rf(e) {
	let t, n = () => Bi(e.scopeKey, e.file.path), r = () => Vi(n()), i = () => e.scope.file(e.file.path), a = () => {
		let e = i();
		return e?.state === "ready" ? e.data : void 0;
	}, o = () => a()?.sig, s = () => Wi(n(), o()), c = () => r().collapsed ?? (s() || Lu({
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
	let h = () => Hi(n(), { collapsed: !c() }), g = (e) => {
		e && o() ? (Ki(n(), o()), Hi(n(), { collapsed: !0 })) : (Ki(n(), null), Hi(n(), { collapsed: !1 }));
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
		return typeof N == "function" ? q(N, r) : t = r, m.$$click = h, J(m, () => c() ? "▸" : "▾"), J(f, R(nf, { get status() {
			return w();
		} }), C), J(C, R(B, {
			get when() {
				return a()?.oldPath ?? e.file.oldPath;
			},
			children: (e) => [(() => {
				var t = Md();
				return J(t, e), t;
			})(), " → "]
		}), E), J(E, () => e.shown), J(D, R(B, {
			get when() {
				return H(() => x() !== void 0)() && x() >= 0;
			},
			get fallback() {
				return R(B, {
					get when() {
						return e.file.edits;
					},
					children: (e) => (() => {
						var t = Nd();
						return J(t, e, t.firstChild), J(t, () => e() === 1 ? "" : "s", null), t;
					})()
				});
			},
			get children() {
				return [
					(() => {
						var e = Dd();
						return e.firstChild, J(e, () => Yd(x()), null), e;
					})(),
					" ",
					(() => {
						var e = Od();
						return e.firstChild, J(e, () => Yd(S() ?? 0), null), e;
					})()
				];
			}
		})), J(A, R(z, {
			get each() {
				return b();
			},
			children: (e) => R(Xd, {
				get text() {
					return e.text;
				},
				get why() {
					return e.why;
				}
			})
		})), j.$$click = _, J(j, () => p() ? "Copied" : "Copy path"), M.addEventListener("change", (e) => g(e.currentTarget.checked)), J(f, R(B, {
			get when() {
				return y();
			},
			get children() {
				var t = kd(), r = t.firstChild, i = r.nextSibling;
				return r.$$click = () => Hi(n(), { view: "net" }), i.$$click = () => Hi(n(), { view: "edits" }), J(i, (() => {
					var t = H(() => e.scopeKey === "s");
					return () => t() ? `${a().byTurn?.length ?? 0} turns` : `${a().edits.length} edits`;
				})()), T((e) => {
					var t = v() === "net", n = v() === "edits";
					return t !== e.e && G(r, "aria-pressed", e.e = t), n !== e.t && G(i, "aria-pressed", e.t = n), e;
				}, {
					e: void 0,
					t: void 0
				}), t;
			}
		}), null), J(r, R(B, {
			get when() {
				return !c();
			},
			get children() {
				var t = Ad();
				return J(t, R(B, {
					get when() {
						return l();
					},
					get children() {
						return R(Ve, {
							get fallback() {
								return (() => {
									var e = Pd();
									return T((t) => it(e, "height", `${k()}px`)), e;
								})();
							},
							get children() {
								return [R(V, {
									get when() {
										return H(() => i()?.state === "error")() && i();
									},
									children: (t) => (() => {
										var n = Fd(), r = n.firstChild, i = r.nextSibling;
										return J(n, () => t().message, r), i.$$click = () => e.scope.refreshFiles([e.file.path]), n;
									})()
								}), R(V, {
									get when() {
										return a();
									},
									children: (t) => R(af, Fe(e, {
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
				})), T((e) => rt(t, l() ? void 0 : { height: `${k()}px` }, e)), t;
			}
		}), null), T((t) => {
			var n = !!c(), i = !!s(), a = e.file.path, l = O(), f = d() === null ? void 0 : { "min-height": `${d()}px` }, p = e.file.path, h = !c(), g = `${c() ? "Expand" : "Collapse"} ${e.shown}`, _ = c() ? "Expand (x)" : "Collapse (x)", v = e.absolute, y = `Copy the path ${e.shown}`, b = e.absolute, x = !o(), S = `Viewed ${e.shown}`;
			return n !== t.e && r.classList.toggle("collapsed", t.e = n), i !== t.t && r.classList.toggle("viewed", t.t = i), a !== t.a && G(r, "data-path", t.a = a), l !== t.o && G(r, "aria-label", t.o = l), t.i = rt(r, f, t.i), p !== t.n && G(u, "data-path", t.n = p), h !== t.s && G(m, "aria-expanded", t.s = h), g !== t.h && G(m, "aria-label", t.h = g), _ !== t.r && G(m, "title", t.r = _), v !== t.d && G(C, "title", t.d = v), y !== t.l && G(j, "aria-label", t.l = y), b !== t.u && G(j, "title", t.u = b), x !== t.c && (M.disabled = t.c = x), S !== t.w && G(M, "aria-label", t.w = S), t;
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
	return [R(B, {
		get when() {
			return H(() => e.scopeKey === "s")() && t().byTurn?.length;
		},
		get children() {
			var n = Id();
			return n.firstChild, J(n, R(z, {
				get each() {
					return t().byTurn;
				},
				children: (t) => (() => {
					var n = Vd(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling;
					i.firstChild;
					var a = i.nextSibling.nextSibling;
					return a.firstChild, n.$$click = () => e.onOpenTurn(t.n, e.file.path), J(n, () => t.n, r), J(i, () => t.add, null), J(a, () => t.del, null), n;
				})()
			}), null), n;
		}
	}), R(Ve, { get children() {
		return [
			R(V, {
				get when() {
					return t().binary;
				},
				get children() {
					return Ld();
				}
			}),
			R(V, {
				get when() {
					return t().add === -1;
				},
				get children() {
					return Rd();
				}
			}),
			R(V, {
				get when() {
					return H(() => !(t().status !== "renamed" || t().net?.hunks.length))() && !t().edits.length;
				},
				get children() {
					var e = zd(), n = e.firstChild.nextSibling;
					return n.nextSibling, J(e, () => t().oldPath, n), J(e, () => t().path, null), e;
				}
			}),
			R(V, {
				get when() {
					return H(() => e.view === "net")() && t().net;
				},
				children: (t) => R(of, Fe(e, { get part() {
					return t();
				} }))
			}),
			R(V, {
				when: !0,
				get children() {
					return [R(B, {
						get when() {
							return H(() => !t().net)() && !e.scopeKey.startsWith("g:");
						},
						get children() {
							var e = Bd(), n = e.firstChild.nextSibling;
							return n.nextSibling, J(e, () => gd(t().netWhy), n), e;
						}
					}), R(z, {
						get each() {
							return t().edits;
						},
						children: (t) => (() => {
							var n = Ud(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = a.firstChild;
							o.firstChild;
							var s = o.nextSibling.nextSibling;
							s.firstChild;
							var c = a.nextSibling;
							return J(i, () => t.label), J(o, () => t.add, null), J(s, () => t.del, null), J(r, R(z, {
								get each() {
									return Zd(t.edit);
								},
								children: (e) => R(Xd, {
									get text() {
										return e.text;
									},
									get why() {
										return e.why;
									}
								})
							}), c), J(r, R(B, {
								get when() {
									return H(() => !!t.call)() && t.n !== void 0;
								},
								get children() {
									var n = Hd();
									return n.$$click = () => e.onShowInConversation(t.n, t.call), n;
								}
							}), null), J(n, R(of, Fe(e, { part: t })), null), T(() => G(n, "data-call", t.edit?.call)), n;
						})()
					})];
				}
			})
		];
	} })];
}
function of(e) {
	let t = () => Bi(e.scopeKey, e.file.path), n = () => Vi(t()), [r, i] = C(!1), a = () => e.part.key, o = D(() => ({
		hunks: e.part.hunks,
		located: e.part.located,
		path: e.file.path,
		mode: e.mode,
		expandable: !!e.part.expandable,
		status: e.part.status,
		loadFull: () => e.scope.fullContext(e.file.path, e.part.key),
		gaps: j(() => (n().gaps ?? {})[a()]),
		onGaps: (e) => Hi(t(), { gaps: {
			...j(() => n().gaps) ?? {},
			[a()]: e
		} }),
		rows: n().rows ?? 1500,
		onMore: () => Hi(t(), { rows: (n().rows ?? 1500) + Ju }),
		sig: `${e.data.sig}#${e.part.key}`,
		scroller: e.scroller,
		onRendered: e.onRendered
	}), void 0, { equals: (e, t) => e.hunks === t.hunks && e.located === t.located && e.path === t.path && e.mode === t.mode && e.expandable === t.expandable && e.status === t.status && e.rows === t.rows && e.sig === t.sig }), s = () => e.part.hunks.reduce((e, t) => e + t.lines.length, 0);
	return R(Ve, { get children() {
		return [R(V, {
			get when() {
				return e.part.omitted;
			},
			get children() {
				var t = Wd(), n = t.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling, s = o.nextSibling.nextSibling;
				return J(t, () => e.part.edit ? "edit" : "diff", n), J(t, () => e.part.add, a), J(t, () => e.part.del, o), s.$$click = () => {
					i(!0), e.scope.loadOmitted(e.file.path).finally(() => i(!1));
				}, J(s, () => r() ? "Loading…" : "Load"), T(() => s.disabled = r()), t;
			}
		}), R(V, {
			when: !0,
			get children() {
				return [
					R(B, {
						get when() {
							return H(() => !e.part.located)() && e.part.hunks.length;
						},
						get children() {
							return Gd();
						}
					}),
					R(fd, { get input() {
						return o();
					} }),
					R(B, {
						get when() {
							return e.part.truncated;
						},
						children: (a) => (() => {
							var o = qd(), c = o.firstChild.nextSibling, l = c.nextSibling.nextSibling;
							return l.nextSibling, J(o, () => Yd(s()), c), J(o, () => Yd(a().lines), l), J(o, R(B, {
								get when() {
									return !n().full;
								},
								get fallback() {
									return Jd();
								},
								get children() {
									var n = Kd();
									return n.$$click = () => {
										i(!0), Hi(t(), { full: !0 }), e.scope.showFull(e.file.path).finally(() => i(!1));
									}, J(n, () => r() ? "Loading…" : "Show full"), T(() => n.disabled = r()), n;
								}
							}), null), o;
						})()
					})
				];
			}
		})];
	} });
}
W(["click"]);
// src/web/conversation/review/InlineDiff.tsx
var sf = /*#__PURE__*/ U("<button type=button class=call-review data-testid=call-open-review>"), cf = /*#__PURE__*/ U("<div class=inline-diff data-testid=inline-diff>"), lf = /*#__PURE__*/ U("<div class=call-loading>Loading…"), uf = /*#__PURE__*/ U("<div class=call-loading data-testid=inline-diff-failed> "), df = /*#__PURE__*/ U("<div class=inline-markers>"), ff = /*#__PURE__*/ U("<span data-testid=inline-more> more line<!> · "), pf = /*#__PURE__*/ U("<div class=inline-foot>"), mf = /*#__PURE__*/ U("<span class=rv-marker data-testid=rv-marker>"), hf = /*#__PURE__*/ U("<div class=call-loading>No lines changed.");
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
	let t = Ot(), n = async () => {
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
			let i = await zr(t, e.session, r);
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
	}, o = () => wi({
		scope: `t:${e.ctx.n}`,
		...a() ? { path: a() } : {},
		call: e.call.id,
		...e.ctx.agent ? { agent: e.ctx.agent } : {}
	}), s = (t = "Open in review") => (() => {
		var n = sf();
		return n.$$click = o, J(n, t), T(() => G(n, "title", a() ? `Review ${Tr(e.ctx.workspace, a())} in this turn's changes` : "Review this turn's changes")), n;
	})();
	return (() => {
		var t = cf();
		return J(t, R(Ve, {
			get fallback() {
				return lf();
			},
			get children() {
				return [R(V, {
					get when() {
						return H(() => !(!r() || r().ok))() && r();
					},
					children: (e) => (() => {
						var t = uf();
						return J(t, () => e().why, t.firstChild), J(t, s, null), t;
					})()
				}), R(V, {
					get when() {
						return H(() => !!r()?.ok)() && r().v;
					},
					children: (t) => [
						R(B, {
							get when() {
								return Zd(t().edit).length;
							},
							get children() {
								var e = df();
								return J(e, R(z, {
									get each() {
										return Zd(t().edit);
									},
									children: (e) => (() => {
										var t = mf();
										return J(t, () => e.text), T(() => G(t, "title", e.why)), t;
									})()
								})), e;
							}
						}),
						R(B, {
							get when() {
								return t().hunks.length;
							},
							get fallback() {
								return hf();
							},
							get children() {
								return R(fd, {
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
							return J(e, R(B, {
								get when() {
									return i().more > 0;
								},
								get children() {
									var e = ff(), t = e.firstChild, n = t.nextSibling;
									return n.nextSibling, J(e, () => i().more.toLocaleString("en-US"), t), J(e, () => i().more === 1 ? "" : "s", n), e;
								}
							}), null), J(e, s, null), e;
						})()
					]
				})];
			}
		})), t;
	})();
}
W(["click"]);
// src/web/conversation/agents/slot.ts
var [yf, bf] = C(), xf = (e) => {
	bf(() => e);
}, [Sf, Cf] = C(), [wf, Tf] = C(), Ef = (e) => {
	Cf(() => e);
}, Df = (e) => {
	Tf(() => e);
}, Of = /*#__PURE__*/ U("<div class=call-part><div class=call-part-title>"), kf = /*#__PURE__*/ U("<div class=call-loading>Loading…"), Af = /*#__PURE__*/ U("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), jf = /*#__PURE__*/ U("<div class=call-loading>(empty)"), Mf = /*#__PURE__*/ U("<span class=call-counts><span class=add>+</span> <span class=del>−"), Nf = /*#__PURE__*/ U("<div class=call-loading data-testid=call-running>Running…"), Pf = /*#__PURE__*/ U("<span class=call-status>"), Ff = /*#__PURE__*/ U("<div class=call-body><details class=call-raw data-testid=call-raw><summary>Raw input and output"), If = /*#__PURE__*/ U("<details data-testid=tool-call><summary><b></b> "), Lf = /*#__PURE__*/ U("<span class=call-label>"), Rf = /*#__PURE__*/ U("<span class=call-label data-testid=call-att-name>"), zf = /*#__PURE__*/ U("<span class=call-att data-testid=call-att>attachment"), Bf = /*#__PURE__*/ U("<div class=call-body>"), Vf = /*#__PURE__*/ U("<span class=tg-failed data-testid=tg-failed> · <!> failed"), Hf = /*#__PURE__*/ U("<div class=tool-calls>"), Uf = /*#__PURE__*/ U("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), Wf = /*#__PURE__*/ U("<span class=tg-running data-testid=tg-running> · running: "), Gf = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function Kf(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var qf = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Jf(e) {
	let t = Ot(), [n, r] = C(!1), [i] = k(() => ({
		h: e.hash,
		f: n()
	}), (n) => zr(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = Of();
		return J(t.firstChild, () => e.title), J(t, R(B, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return kf();
			},
			children: (t) => [R(B, {
				get when() {
					return t().text;
				},
				get fallback() {
					return jf();
				},
				get children() {
					return R(gu, { get text() {
						return Kf(t().text, e.lang);
					} });
				}
			}), R(B, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = Af(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return J(e, () => Gf(new Blob([t().text]).size), n), J(e, () => Gf(t().truncated), a), o.$$click = () => r(!0), J(o, () => i.loading ? "Loading…" : "Load full"), T(() => o.disabled = i.loading), e;
				}
			})]
		}), null), T(() => G(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
var Yf = (e, t) => e.attachment ? t?.find((t) => t.id === e.attachment) : void 0;
function Xf(e) {
	return (() => {
		var t = Mf(), n = t.firstChild;
		n.firstChild;
		var r = n.nextSibling.nextSibling;
		return r.firstChild, J(n, () => e.add.toLocaleString("en-US"), null), J(r, () => e.del.toLocaleString("en-US"), null), T((n) => {
			var r = e.testid, i = `${e.add} added, ${e.del} removed`;
			return r !== n.e && G(t, "data-testid", n.e = r), i !== n.t && G(t, "aria-label", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
var Zf = (e, t) => !!t && e.status === "done" && Dr.has(e.name);
function Qf(e) {
	let t = () => `c:${e.call.id}`, n = () => fn(t()), [r, i] = C(!1), a, o, s = () => [R(Jf, {
		get session() {
			return e.session;
		},
		title: "Input",
		get hash() {
			return e.call.inRef;
		},
		lang: "json"
	}), R(Ve, { get children() {
		return [R(V, {
			get when() {
				return e.call.outRef;
			},
			children: (t) => R(Jf, {
				get session() {
					return e.session;
				},
				title: "Output",
				get hash() {
					return t();
				},
				lang: "text"
			})
		}), R(V, {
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
		u.nextSibling, c.addEventListener("toggle", () => pn(t(), a.open));
		var d = a;
		return typeof d == "function" ? q(d, c) : a = c, J(u, () => e.call.name), J(l, R(B, {
			get when() {
				return H(() => !!(e.review && e.call.status === "done"))() && e.call.change;
			},
			children: (e) => [R(Xf, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "call-counts"
			}), " "]
		}), null), J(l, R(B, {
			get when() {
				return Yf(e.call, e.attachments);
			},
			get fallback() {
				return (() => {
					var t = Lf();
					return J(t, (() => {
						var t = H(() => !!e.call.label.startsWith(e.call.name));
						return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
					})()), t;
				})();
			},
			children: (e) => [(() => {
				var t = Rf();
				return J(t, () => e().name), t;
			})(), zf()]
		}), null), J(l, R(B, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = Pf();
				return J(t, () => e.call.status), t;
			}
		}), null), J(c, R(B, {
			get when() {
				return n();
			},
			get children() {
				return R(B, {
					get when() {
						return Zf(e.call, e.review);
					},
					get fallback() {
						return (() => {
							var e = Bf();
							return J(e, s), e;
						})();
					},
					get children() {
						var t = Ff(), n = t.firstChild;
						n.firstChild, J(t, R(vf, {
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
						return typeof a == "function" ? q(a, n) : o = n, J(n, R(B, {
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
			return r !== t.e && tt(c, t.e = r), i !== t.t && G(c, "data-call", t.t = i), a !== t.a && (c.open = t.a = a), t;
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
	return R(z, {
		get each() {
			return r();
		},
		children: (t) => {
			let r = () => n().find((e) => e.key === t) ?? {
				key: t,
				agent: !1,
				calls: []
			};
			return R(B, {
				get when() {
					return r().agent;
				},
				get fallback() {
					return R(tp, {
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
					return R(St, {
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
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => fn(t()), r = () => {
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
		u.nextSibling, c.addEventListener("toggle", () => pn(t(), s.open));
		var f = s;
		return typeof f == "function" ? q(f, c) : s = c, J(u, () => e.calls.length, d), J(u, () => e.calls.length === 1 ? "" : "s", null), J(l, r, null), J(l, R(B, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = Vf(), t = e.firstChild.nextSibling;
				return t.nextSibling, J(e, i, t), e;
			}
		}), null), J(l, R(B, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = Wf();
				return t.firstChild, J(t, () => qf(e()), null), t;
			})()
		}), null), J(l, R(B, {
			get when() {
				return o();
			},
			children: (e) => R(Xf, {
				get add() {
					return e().add;
				},
				get del() {
					return e().del;
				},
				testid: "tg-counts"
			})
		}), null), J(c, R(B, {
			get when() {
				return n();
			},
			get children() {
				var t = Hf();
				return J(t, R(z, {
					get each() {
						return e.calls;
					},
					children: (t) => R(Qf, {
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
W(["click"]);
// src/web/conversation/attachments/glyphs.tsx
var np = /*#__PURE__*/ U("<svg viewBox=\"0 0 24 24\"aria-hidden=true fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), rp = /*#__PURE__*/ U("<svg><path d=\"m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9\"></svg>", !1, !0, !1), ip = /*#__PURE__*/ U("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"></svg>", !1, !0, !1), ap = /*#__PURE__*/ U("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), op = /*#__PURE__*/ U("<svg><path d=\"M14 3v5h5\"></svg>", !1, !0, !1), sp = /*#__PURE__*/ U("<svg><path d=\"M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1\"stroke-width=1.3></svg>", !1, !0, !1), cp = /*#__PURE__*/ U("<svg><rect x=3 y=4 width=18 height=16 rx=2></svg>", !1, !0, !1), lp = /*#__PURE__*/ U("<svg><path d=\"m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01\"></svg>", !1, !0, !1), up = /*#__PURE__*/ U("<svg><path d=\"M6 6l12 12M18 6 6 18\"></svg>", !1, !0, !1), dp = /*#__PURE__*/ U("<svg><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"></svg>", !1, !0, !1), fp = /*#__PURE__*/ U("<svg><path d=\"m15 6-6 6 6 6\"></svg>", !1, !0, !1), pp = /*#__PURE__*/ U("<svg><path d=\"m9 6 6 6-6 6\"></svg>", !1, !0, !1), mp = (e, t) => (() => {
	var n = np();
	return G(n, "width", e), G(n, "height", e), J(n, t), n;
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
// src/web/conversation/attachments/names.ts
function jp(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(+(e < 10240))} KB` : `${(e / 1048576).toFixed(1)} MB`;
}
var Mp = (e) => e.kind === "pdf" ? "PDF" : e.kind === "image" ? "Image" : "Text";
function Np(e) {
	let t = e.lastIndexOf("."), n = t > 0 && e.length - t <= 8 ? e.slice(t) : "", r = Math.min(e.length - n.length, 4), i = e.length - n.length - r;
	return {
		head: e.slice(0, i),
		tail: e.slice(i)
	};
}
var Pp = (e) => `${e.name}, ${e.kind === "pdf" ? "PDF" : e.kind}, ${jp(e.size)}`, Fp = {
	k: 1,
	x: 0,
	y: 0
}, Ip = 2.5, Lp = 300, Rp = 30, zp = 10, Bp = 60, Vp = 120, Hp = .6, Up = 1.01;
function Wp(e, t, n) {
	let r = Math.min(5, Math.max(1, e.k)), i = Math.max(0, (t.w * r - n.w) / 2), a = Math.max(0, (t.h * r - n.h) / 2);
	return {
		k: r,
		x: Math.min(i, Math.max(-i, e.x)) || 0,
		y: Math.min(a, Math.max(-a, e.y)) || 0
	};
}
function Gp(e, t, n, r = n) {
	let i = (n.x - e.x) / e.k, a = (n.y - e.y) / e.k;
	return {
		k: t,
		x: r.x - t * i,
		y: r.y - t * a
	};
}
function Kp(e) {
	let t = { ...Fp }, n = /* @__PURE__ */ new Map(), r = null, i = null, a = !1, o = null, s, c = 0, l = () => ({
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
		t = i ? Wp(n, i, l()) : { ...Fp }, e.view(t, { animate: r });
	}, f = () => {
		let [e, t] = [...n.values()];
		return {
			a: e,
			b: t
		};
	}, p = () => t.k > Up, m = (o) => {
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
			d(Gp(i.v, n, i.c, u((e.x + t.x) / 2, (e.y + t.y) / 2)));
			return;
		}
		if (!r || r.id !== a.pointerId) return;
		let o = a.clientX - r.sx, s = a.clientY - r.sy;
		r.moved = Math.max(r.moved, Math.hypot(o, s)), r.axis === "pan" ? d({
			k: t.k,
			x: r.v.x + o,
			y: r.v.y + s
		}) : (!r.axis && r.moved > zp && (r.axis = Math.abs(o) > Math.abs(s) ? "x" : "y"), r.axis === "y" && !e.reducedMotion() && (c = Math.max(0, s), e.drag(c, { animate: !1 })));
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
			} : null, p() || d(Fp, !0);
			return;
		}
		let l = r;
		if (r = null, !l || l.id !== o.pointerId || o.type === "pointercancel") {
			c && (c = 0, e.drag(0, { animate: !0 }));
			return;
		}
		let u = o.clientX - l.sx, f = o.clientY - l.sy;
		if (l.moved <= zp && !a) _(o);
		else if (l.axis === "x" && Math.abs(u) > Bp && Math.abs(u) > 1.5 * Math.abs(f)) e.step(u < 0 ? 1 : -1);
		else if (l.axis === "y") {
			let t = f / Math.max(1, o.timeStamp - l.t) > Hp;
			if (c = 0, f > Vp || t && f > 30) {
				e.dismiss();
				return;
			}
			e.drag(0, { animate: !e.reducedMotion() });
		}
	}, _ = (n) => {
		let r = n.timeStamp;
		o && r - o.t < Lp && Math.hypot(n.clientX - o.x, n.clientY - o.y) < Rp ? (clearTimeout(s), o = null, p() ? d(Fp, !0) : d(Gp(t, Ip, u(n.clientX, n.clientY)), !0)) : (o = {
			t: r,
			x: n.clientX,
			y: n.clientY
		}, clearTimeout(s), s = setTimeout(() => {
			o = null, e.tap?.();
		}, Lp));
	}, v = new AbortController(), y = { signal: v.signal };
	return e.el.addEventListener("pointerdown", m, y), e.el.addEventListener("pointermove", h, y), e.el.addEventListener("pointerup", g, y), e.el.addEventListener("pointercancel", g, y), {
		reset() {
			n.clear(), r = null, i = null, c = 0, d(Fp);
		},
		current: () => ({ ...t }),
		dispose() {
			v.abort(), clearTimeout(s);
		}
	};
}
// src/web/conversation/attachments/Viewer.tsx
var qp = /*#__PURE__*/ U("<span class=att-v-count data-testid=att-viewer-count> / "), Jp = /*#__PURE__*/ U("<a class=att-v-btn data-testid=att-viewer-download title=Download><span>Download"), Yp = /*#__PURE__*/ U("<div class=att-v-note data-testid=att-viewer-missing>This attachment is no longer available."), Xp = /*#__PURE__*/ U("<div class=att-text-box>"), Zp = /*#__PURE__*/ U("<div role=dialog aria-modal=true tabindex=-1 data-testid=att-viewer><div class=att-bar><span class=att-v-name data-testid=att-viewer-name></span><span class=att-v-size></span><span class=att-v-gap></span><button type=button class=att-v-btn data-att-close data-testid=att-viewer-close aria-label=Close title=\"Close (Esc)\">"), Qp = /*#__PURE__*/ U("<button type=button class=\"att-v-nav prev\"data-testid=att-viewer-prev aria-label=\"Previous image\"title=\"Previous (←)\">"), $p = /*#__PURE__*/ U("<div class=att-v-note>Loading…"), em = /*#__PURE__*/ U("<img class=att-v-img data-testid=att-viewer-img>"), tm = /*#__PURE__*/ U("<button type=button class=\"att-v-nav next\"data-testid=att-viewer-next aria-label=\"Next image\"title=\"Next (→)\">"), nm = /*#__PURE__*/ U("<button type=button class=\"att-v-btn att-pdf-open\"data-testid=att-viewer-share>Open"), rm = /*#__PURE__*/ U("<a class=att-v-btn data-testid=att-viewer-pdf-download><span>Download"), im = /*#__PURE__*/ U("<div class=att-pdf-box data-testid=att-viewer-pdf><div class=att-pdf-name></div><div class=att-pdf-meta>PDF · </div><div class=att-pdf-actions>"), am = /*#__PURE__*/ U("<pre class=att-text data-testid=att-viewer-text tabindex=0>"), om = /*#__PURE__*/ U("<div class=att-text-more>Showing the first <!>. <a>Download the rest"), sm = /*#__PURE__*/ U("<div class=att-stage data-testid=att-viewer-stage>"), cm = 262144, [lm, um] = C(null), dm, fm = null, pm = "", mm = 0;
async function hm(e) {
	return e.blob ? {
		state: "ready",
		url: "",
		blob: e.blob
	} : !e.id || !dm ? { state: "missing" } : kp(dm, e.id);
}
var gm = 6e4;
async function _m(e) {
	dm = e.transport;
	let { item: t } = e;
	if (t.kind === "pdf") return pr() ? Sm(t, e.opener) : vm(t);
	if (lm() || (fm = e.opener ?? document.activeElement, pm = t.id ?? "", mm = window.scrollY), t.kind === "text") um({
		mode: "text",
		item: t
	});
	else {
		let n = e.items?.length ? e.items : [t];
		um({
			mode: "image",
			items: n,
			index: Math.max(0, n.findIndex((e) => e === t || !!t.id && e.id === t.id))
		});
	}
	return _n(!0), "ok";
}
async function vm(e) {
	let t = (e) => {
		let t = URL.createObjectURL(new Blob([e], { type: "application/pdf" }));
		return setTimeout(() => URL.revokeObjectURL(t), gm), t;
	}, n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Op(e.id)) : void 0);
	if (n) return window.open(t(n), "_blank"), "ok";
	let r = window.open("", "_blank");
	try {
		let n = await hm(e);
		if (n.state === "missing") return r?.close(), "missing";
		let i = t(n.blob);
		return r ? r.location.href = i : window.open(i, "_blank"), "ok";
	} catch (e) {
		throw r?.close(), e;
	}
}
var ym = (e, t) => new File([t], e.name || "document.pdf", { type: "application/pdf" }), bm = (e) => {
	let t = navigator;
	if (typeof t.share != "function") return !1;
	try {
		return t.canShare ? t.canShare({ files: [e] }) : !1;
	} catch {
		return !1;
	}
};
async function xm(e, t) {
	let n = ym(e, t);
	if (!bm(n)) return "none";
	try {
		return await navigator.share({
			files: [n],
			title: e.name
		}), "shared";
	} catch (e) {
		return e instanceof DOMException && e.name === "AbortError" ? "shared" : "denied";
	}
}
async function Sm(e, t) {
	let n = e.blob ?? (e.id ? ((e) => e?.state === "ready" ? e.blob : void 0)(Op(e.id)) : void 0);
	if (!n) {
		let t = await hm(e);
		if (t.state === "missing") return "missing";
		n = t.blob;
	}
	return await xm(e, n) === "shared" || (lm() || (fm = t ?? document.activeElement, pm = e.id ?? "", mm = window.scrollY), um({
		mode: "pdf",
		item: e,
		blob: n
	}), _n(!0)), "ok";
}
function Cm() {
	if (!lm()) return;
	um(null), _n(!1), Math.abs(window.scrollY - mm) > 1 && window.scrollTo({
		top: mm,
		behavior: "instant"
	});
	let e = fm;
	!e?.isConnected && pm && (e = X().querySelector(`[data-att-id="${pm}"]`)), fm = null, e?.focus({ preventScroll: !0 });
}
function wm(e) {
	let t = lm();
	if (t?.mode !== "image") return;
	let n = t.index + e;
	n >= 0 && n < t.items.length && um({
		...t,
		index: n
	});
}
var Tm = (e, t) => !!e && (t < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1), Em = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" "
]), Dm = "a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
function Om() {
	let e, t = (t) => {
		if (lm() && !t.isComposing) {
			if (t.key === "Escape") Cm();
			else if (t.key === "ArrowLeft" && !t.metaKey && !t.ctrlKey && !t.altKey) wm(-1);
			else if (t.key === "ArrowRight" && !t.metaKey && !t.ctrlKey && !t.altKey) wm(1);
			else if (t.key === "Tab" && e) {
				let n = [...e.querySelectorAll(Dm)].filter((e) => e.offsetParent !== null || e === document.activeElement);
				if (!n.length) {
					t.preventDefault(), e.focus();
					return;
				}
				let r = n.indexOf(document.activeElement);
				n[t.shiftKey ? r <= 0 ? n.length - 1 : r - 1 : r === -1 || r === n.length - 1 ? 0 : r + 1].focus();
			} else if (Em.has(t.key)) {
				let e = t.target;
				if (e?.closest(".att-text") || t.key === " " && e?.closest("button, a")) return;
				t.preventDefault();
				return;
			} else return;
			t.preventDefault(), t.stopImmediatePropagation();
		}
	}, n = (e) => {
		Tm(e.target?.closest(".att-text") ?? null, e.deltaY) || e.preventDefault();
	};
	E(() => {
		lm() && (addEventListener("keydown", t, !0), P(() => removeEventListener("keydown", t, !0)));
	}), E(() => {
		if (!lm()) return;
		queueMicrotask(() => e?.querySelector("[data-att-close]")?.focus({ preventScroll: !0 }));
		let t = (t) => {
			e && t.target instanceof Node && !e.contains(t.target) && e.focus({ preventScroll: !0 });
		};
		document.addEventListener("focusin", t), P(() => document.removeEventListener("focusin", t));
	}), P(() => Cm());
	let r = () => {
		let e = lm();
		return e ? e.mode === "image" ? e.items[e.index] : e.item : void 0;
	}, [i] = k(r, (e) => {
		let t = lm();
		return t?.mode === "pdf" ? Promise.resolve({
			state: "ready",
			url: "",
			blob: t.blob
		}) : hm(e).catch(() => ({ state: "missing" }));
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
		let e = lm(), t = i();
		return e?.mode === "text" && t?.state === "ready" && !i.loading ? t.blob : void 0;
	}, async (e) => ({
		text: await e.slice(0, cm).text(),
		more: e.size > cm
	})), l = () => pr(), [u, d] = C(!0), f, p = () => matchMedia("(prefers-reduced-motion: reduce)").matches, m = (e) => {
		clearTimeout(f), e.k <= 1.01 ? d(!0) : p() || (f = setTimeout(() => d(!1), 2e3));
	};
	P(() => clearTimeout(f)), E(M(lm, (e) => {
		e || d(!0);
	}));
	let h = (t) => {
		if (l()) return;
		let n = t.target;
		(n === e || n.classList.contains("att-stage")) && Cm();
	};
	return R(B, {
		get when() {
			return lm();
		},
		children: (t) => R(bt, {
			get mount() {
				return X();
			},
			get children() {
				var a = Zp(), o = a.firstChild, f = o.firstChild, p = f.nextSibling, g = p.nextSibling.nextSibling;
				return a.$$click = h, q((t) => {
					e = t, t.addEventListener("wheel", n, { passive: !1 });
				}, a), J(f, () => r()?.name), J(o, R(B, {
					get when() {
						return H(() => t().mode === "image")() && t().items.length > 1;
					},
					get children() {
						var e = qp();
						return J(e, () => t().index + 1, e.firstChild), J(e, () => t().items.length, null), e;
					}
				}), p), J(p, () => jp(r()?.size ?? 0)), J(o, R(B, {
					get when() {
						return s();
					},
					get children() {
						var e = Jp(), t = e.firstChild;
						return J(e, R(bp, {}), t), T((t) => {
							var n = s(), i = r()?.name;
							return n !== t.e && G(e, "href", t.e = n), i !== t.t && G(e, "download", t.t = i), t;
						}, {
							e: void 0,
							t: void 0
						}), e;
					}
				}), g), g.$$click = Cm, J(g, R(yp, {})), J(a, R(Ve, { get children() {
					return [
						R(V, {
							get when() {
								return H(() => t().mode === "image")() ? t() : void 0;
							},
							children: (t) => R(km, {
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
										R(B, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = Qp();
												return e.$$click = () => wm(-1), J(e, R(xp, {})), T(() => e.disabled = t().index === 0), e;
											}
										}),
										R(Ve, { get children() {
											return [
												R(V, {
													get when() {
														return H(() => !!i.loading)() && !i.latest;
													},
													get children() {
														return $p();
													}
												}),
												R(V, {
													get when() {
														return i()?.state === "missing";
													},
													get children() {
														return Yp();
													}
												}),
												R(V, {
													get when() {
														return s();
													},
													get children() {
														var e = em();
														return G(e, "draggable", !1), T((t) => {
															var n = s(), i = r()?.name ?? "";
															return n !== t.e && G(e, "src", t.e = n), i !== t.t && G(e, "alt", t.t = i), t;
														}, {
															e: void 0,
															t: void 0
														}), e;
													}
												})
											];
										} }),
										R(B, {
											get when() {
												return t().items.length > 1;
											},
											get children() {
												var e = tm();
												return e.$$click = () => wm(1), J(e, R(Sp, {})), T(() => e.disabled = t().index === t().items.length - 1), e;
											}
										})
									];
								}
							})
						}),
						R(V, {
							get when() {
								return H(() => t().mode === "pdf")() ? t() : void 0;
							},
							children: (e) => (() => {
								var t = im(), n = t.firstChild, r = n.nextSibling;
								r.firstChild;
								var i = r.nextSibling;
								return J(t, R(_p, { size: 48 }), n), J(n, () => e().item.name), J(r, () => jp(e().blob.size), null), J(i, R(B, {
									get when() {
										return bm(ym(e().item, e().blob));
									},
									get children() {
										var t = nm();
										return t.$$click = () => void xm(e().item, e().blob).then((e) => {
											e === "shared" && Cm();
										}), t;
									}
								}), null), J(i, R(B, {
									get when() {
										return s();
									},
									get children() {
										var t = rm(), n = t.firstChild;
										return J(t, R(bp, {}), n), T((n) => {
											var r = s(), i = e().item.name;
											return r !== n.e && G(t, "href", n.e = r), i !== n.t && G(t, "download", n.t = i), n;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), t;
							})()
						}),
						R(V, {
							get when() {
								return t().mode === "text";
							},
							get children() {
								var e = Xp();
								return J(e, R(Ve, {
									get fallback() {
										return $p();
									},
									get children() {
										return [R(V, {
											get when() {
												return i()?.state === "missing";
											},
											get children() {
												return Yp();
											}
										}), R(V, {
											get when() {
												return c();
											},
											children: (e) => [(() => {
												var t = am();
												return J(t, () => e().text), t;
											})(), R(B, {
												get when() {
													return e().more;
												},
												get children() {
													var e = om(), t = e.firstChild.nextSibling, n = t.nextSibling.nextSibling;
													return J(e, () => jp(cm), t), T((e) => {
														var t = s(), i = r()?.name;
														return t !== e.e && G(n, "href", e.e = t), i !== e.t && G(n, "download", e.t = i), e;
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
					return n !== e.e && tt(a, e.e = n), i !== e.t && a.classList.toggle("chrome-off", e.t = i), o !== e.a && G(a, "aria-label", e.a = o), s !== e.o && G(f, "title", e.o = s), e;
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
function km(e) {
	let t, n = () => t.querySelector(".att-v-img"), r = () => matchMedia("(prefers-reduced-motion: reduce)").matches, i = (e) => {
		t.classList.toggle("att-settle", e && !r());
	};
	return N(() => {
		if (!e.phone) return;
		let a = Kp({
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
			step: wm,
			dismiss: Cm,
			tap: e.onTap,
			reducedMotion: r
		});
		E(M(() => e.index, () => a.reset(), { defer: !0 })), P(() => a.dispose());
	}), (() => {
		var n = sm(), r = t;
		return typeof r == "function" ? q(r, n) : t = n, J(n, () => e.children), T(() => G(n, "data-zoom", Fp.k.toFixed(2))), n;
	})();
}
W(["click"]);
// src/web/conversation/attachments/PromptAttachments.tsx
var Am = /*#__PURE__*/ U("<span class=att-gone><span class=att-gone-name></span><span class=att-gone-note>No longer available"), jm = /*#__PURE__*/ U("<img alt>"), Mm = /*#__PURE__*/ U("<button type=button role=listitem class=att-tile>"), Nm = /*#__PURE__*/ U("<button type=button role=listitem><span class=att-file-icon></span><span class=att-file-text><span class=att-file-name><span class=att-name-head></span><span class=att-name-tail></span></span><span class=att-file-meta>"), Pm = /*#__PURE__*/ U("<div class=prompt-atts role=list aria-label=Attachments data-testid=prompt-attachments>");
function Fm(e) {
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
		r() || _m({
			item: e.a,
			items: e.images(),
			opener: a,
			transport: e.transport
		}).catch(() => {});
	};
	return (() => {
		var n = Mm();
		n.$$click = o;
		var s = a;
		return typeof s == "function" ? q(s, n) : a = n, J(n, R(Ve, { get children() {
			return [R(V, {
				get when() {
					return r();
				},
				get children() {
					var t = Am(), n = t.firstChild;
					return J(t, R(vp, {}), n), J(n, () => e.a.name), t;
				}
			}), R(V, {
				get when() {
					return i();
				},
				get children() {
					var e = jm();
					return G(e, "draggable", !1), T(() => G(e, "src", i())), e;
				}
			})];
		} })), T((i) => {
			var a = !!r(), o = t() === "loading", s = r() ? "att-missing" : "att-tile", c = e.a.id, l = r() || void 0, u = r() ? `${e.a.name}, no longer available` : Pp(e.a), d = r() ? `${e.a.name} is no longer available` : e.a.name;
			return a !== i.e && n.classList.toggle("missing", i.e = a), o !== i.t && n.classList.toggle("loading", i.t = o), s !== i.a && G(n, "data-testid", i.a = s), c !== i.o && G(n, "data-att-id", i.o = c), l !== i.i && G(n, "aria-disabled", i.i = l), u !== i.n && G(n, "aria-label", i.n = u), d !== i.s && G(n, "title", i.s = d), i;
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
function Im(e) {
	let [t, n] = C(!1), [r, i] = C(!1), a, o = () => {
		t() || r() || (i(!0), _m({
			item: e.a,
			opener: a,
			transport: e.transport
		}).then((e) => {
			e === "missing" && n(!0);
		}, () => {}).finally(() => i(!1)));
	}, s = () => Np(e.a.name);
	return (() => {
		var n = Nm(), r = n.firstChild, i = r.nextSibling.firstChild, c = i.firstChild, l = c.nextSibling, u = i.nextSibling;
		n.$$click = o;
		var d = a;
		return typeof d == "function" ? q(d, n) : a = n, J(r, (() => {
			var t = H(() => e.a.kind === "pdf");
			return () => t() ? R(_p, {}) : R(gp, {});
		})()), J(c, () => s().head), J(l, () => s().tail), J(u, (() => {
			var n = H(() => !!t());
			return () => n() ? "No longer available" : `${Mp(e.a)} · ${jp(e.a.size)}`;
		})()), T((r) => {
			var i = `att-file kind-${e.a.kind}`, a = !!t(), o = t() ? "att-missing" : "att-file", s = e.a.id, c = t() || void 0, l = t() ? `${e.a.name}, no longer available` : `${Pp(e.a)}${e.a.kind === "pdf" ? pr() ? ", opens in the share sheet" : ", opens in a new tab" : ""}`, u = t() ? `${e.a.name} is no longer available` : e.a.name;
			return i !== r.e && tt(n, r.e = i), a !== r.t && n.classList.toggle("missing", r.t = a), o !== r.a && G(n, "data-testid", r.a = o), s !== r.o && G(n, "data-att-id", r.o = s), c !== r.i && G(n, "aria-disabled", r.i = c), l !== r.n && G(n, "aria-label", r.n = l), u !== r.s && G(n, "title", r.s = u), r;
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
function Lm(e) {
	let t = Ot(), n = () => e.attachments.filter((e) => e.kind === "image");
	return R(B, {
		get when() {
			return e.attachments.length;
		},
		get children() {
			var r = Pm();
			return J(r, R(z, {
				get each() {
					return e.attachments;
				},
				children: (e) => e.kind === "image" ? R(Fm, {
					a: e,
					images: n,
					transport: t
				}) : R(Im, {
					a: e,
					transport: t
				})
			})), r;
		}
	});
}
W(["click"]);
// src/web/conversation/review/TurnChanges.tsx
var Rm = /*#__PURE__*/ U("<li><button type=button class=\"tc-path tc-more\"data-testid=tc-more>+<!> more"), zm = /*#__PURE__*/ U("<div class=turn-changes data-testid=turn-changes><button type=button class=tc-open data-testid=tc-open title=\"Review this turn's changes\"><span class=tc-icon aria-hidden=true>±</span><span data-testid=tc-summary> file<!> changed</span></button><ul class=tc-files aria-label=\"Changed files\">"), Bm = /*#__PURE__*/ U("<span class=add>+"), Vm = /*#__PURE__*/ U("<span class=del>−"), Hm = /*#__PURE__*/ U("<span class=tc-edits aria-hidden=true>in <!> edit"), Um = /*#__PURE__*/ U("<li><button type=button class=tc-path data-testid=tc-path>"), Wm = 6, Gm = (e) => e.toLocaleString("en-US");
function Km(e) {
	let t = 0, n = 0, r = 0;
	for (let i of e.items) if (i.kind === "tools") for (let e of i.calls) e.change && (t += e.change.add, n += e.change.del, r++);
	return r ? {
		add: t,
		del: n,
		edits: r
	} : null;
}
function qm(e) {
	let t = () => e.session.state.index?.meta?.workspace, n = D(() => (e.session.state.index?.files ?? []).filter((t) => t.turns.includes(e.n)).map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), r = D(() => Km(e.turn), void 0, { equals: (e, t) => e?.add === t?.add && e?.del === t?.del && e?.edits === t?.edits }), i = () => `t:${e.n}`, a = () => {
		let e = n().length, t = r(), i = `${e} file${e === 1 ? "" : "s"} changed`;
		return t ? `${i}, ${t.add} line${t.add === 1 ? "" : "s"} added and ${t.del} removed in ${t.edits} edit${t.edits === 1 ? "" : "s"}: review the changes` : `${i}: review the changes`;
	};
	return R(B, {
		get when() {
			return H(() => !!Ci(e.session.state))() && n().length;
		},
		get children() {
			var e = zm(), o = e.firstChild, s = o.firstChild.nextSibling, c = s.firstChild, l = c.nextSibling;
			l.nextSibling;
			var u = o.nextSibling;
			return o.$$click = () => wi({ scope: i() }), J(s, () => n().length, c), J(s, () => n().length === 1 ? "" : "s", l), J(s, R(B, {
				get when() {
					return r();
				},
				children: (e) => [
					" ",
					(() => {
						var t = Bm();
						return t.firstChild, J(t, () => Gm(e().add), null), t;
					})(),
					" ",
					(() => {
						var t = Vm();
						return t.firstChild, J(t, () => Gm(e().del), null), t;
					})()
				]
			}), null), J(o, R(B, {
				get when() {
					return r();
				},
				children: (e) => (() => {
					var t = Hm(), n = t.firstChild.nextSibling;
					return n.nextSibling, J(t, () => e().edits, n), J(t, () => e().edits === 1 ? "" : "s", null), t;
				})()
			}), null), J(u, R(z, {
				get each() {
					return n().slice(0, Wm);
				},
				children: (e) => (() => {
					var n = Um(), r = n.firstChild;
					return r.$$click = () => wi({
						scope: i(),
						path: e
					}), G(r, "title", e), J(r, () => Tr(t(), e)), T(() => G(r, "aria-label", `Review ${Tr(t(), e)}`)), n;
				})()
			}), null), J(u, R(B, {
				get when() {
					return n().length > Wm;
				},
				get children() {
					var e = Rm(), t = e.firstChild, r = t.firstChild.nextSibling;
					return r.nextSibling, t.$$click = () => wi({ scope: i() }), J(t, () => n().length - Wm, r), e;
				}
			}), null), T(() => G(o, "aria-label", a())), e;
		}
	});
}
W(["click"]);
// src/web/conversation/agents/format.ts
var Jm = (e) => String(e).padStart(2, "0");
function Ym(e) {
	let t = Math.max(0, Math.floor((Number.isFinite(e) ? e : 0) / 1e3));
	if (t < 60) return `${t}s`;
	let n = Math.floor(t / 60);
	return n < 60 ? `${n}m ${Jm(t % 60)}s` : `${Math.floor(n / 60)}h ${Jm(n % 60)}m`;
}
function Xm(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = (e, t) => `${e} ${t}${e === 1 ? "" : "s"}`;
	if (t < 60) return n(t, "second");
	let r = Math.floor(t / 60);
	return r < 60 ? t % 60 ? `${n(r, "minute")} ${n(t % 60, "second")}` : n(r, "minute") : r % 60 ? `${n(Math.floor(r / 60), "hour")} ${n(r % 60, "minute")}` : n(Math.floor(r / 60), "hour");
}
var Zm = (e) => e.charAt(0).toUpperCase() + e.slice(1);
function Qm(e) {
	if (!e) return "";
	let t = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(?:\[.*\])?$/.exec(e);
	if (t) return `${Zm(t[1])} ${t[2]}${t[3] ? `.${t[3]}` : ""}`;
	let n = /^claude-(\d+)(?:-(\d))?-([a-z]+)(?:-\d{8})?$/.exec(e);
	return n ? `${Zm(n[3])} ${n[1]}${n[2] ? `.${n[2]}` : ""}` : /^[a-z]+$/.test(e) ? Zm(e) : e;
}
var $m = {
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
}, eh = (e) => e === "SendMessage" ? "Message to" : "Agent";
function th(e) {
	let t = [
		`${e.word ?? "Agent"} ${e.type}`.trim(),
		e.description,
		e.status
	].filter(Boolean);
	return e.durationMs !== void 0 && e.durationMs >= 0 && t.push(Xm(e.durationMs)), t.join(", ");
}
function nh(e) {
	if (!e) return [];
	let t = [];
	return e.kind === "teammate" ? t.push("teammate") : e.kind === "workflow" ? t.push("workflow") : e.background && t.push("background"), t;
}
var rh = (e, t = 80) => {
	let n = (e.split("\n").find((e) => e.trim()) ?? "").trim();
	return n.length > t ? `${n.slice(0, t - 1)}…` : n;
};
// src/web/conversation/agents/status.ts
function ih(e, t) {
	if (!e) {
		let e = t?.status === "failed" ? $m.failed : t?.status === "running" ? $m.running : $m.unknown;
		return {
			...e,
			ticking: !1,
			status: e.word
		};
	}
	let n = $m[e.status] ?? $m.unknown, r = {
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
			durationMs: ah(e)
		};
		default: return {
			...r,
			ticking: !1
		};
	}
}
function ah(e) {
	return e.endedAt !== void 0 && Number.isFinite(e.endedAt) && Number.isFinite(e.startedAt) ? Math.max(0, e.endedAt - e.startedAt) : e.durationMs;
}
function oh(e, t) {
	return e.ticking && e.since !== void 0 ? Ym(t - e.since) : e.durationMs === void 0 ? "" : Ym(e.durationMs);
}
// src/web/conversation/agents/NoticePrompt.tsx
var sh = /*#__PURE__*/ U("<span class=ag-notice-mark data-testid=agent-notice-mark role=img aria-label=\"agent notice\"title=\"Agent notice\">⚇"), ch = /*#__PURE__*/ U("<button type=button class=\"ag-act ag-np-open\"data-testid=notice-open>Open agent"), lh = /*#__PURE__*/ U("<div class=\"user-prompt ag-notice\"data-testid=notice-prompt><div class=ag-np-line><span class=\"ag-np-label prompt-text\"data-testid=notice-label>"), uh = /*#__PURE__*/ U("<span class=ag-np-time data-testid=notice-time>");
function dh() {
	return sh();
}
var fh = {
	completed: "finished",
	failed: "failed",
	stopped: "was stopped"
};
function ph(e) {
	let t = () => e.turn?.notice?.agent ?? e.entry.agent, n = () => e.session.agents.on() ? e.session.agents.summary(t()) : void 0, r = () => e.turn?.prompt || e.entry.prompt, i = () => e.turn?.notice?.text, a = () => e.turn?.notice?.status, o = () => {
		let e = n(), t = e ? ah(e) : void 0;
		return t !== void 0 && a() ? Ym(t) : "";
	}, s = !1, c = () => {
		s || (s = !0, e.onSettled());
	};
	return E(() => {
		e.turn && !i() && c();
	}), (() => {
		var n = lh(), s = n.firstChild, l = s.firstChild;
		return J(s, R(dh, {}), l), J(l, r), J(s, R(B, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = uh();
				return J(t, e), T(() => G(t, "title", a() ? `It ${fh[a()]} after ${e()}` : void 0)), t;
			})()
		}), null), J(s, R(B, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				var e = ch();
				return e.$$click = (e) => Ka(t(), e.currentTarget), e;
			}
		}), null), J(n, R(B, {
			get when() {
				return i();
			},
			children: (t) => R(wh, {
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
			return e.e = nt(n, r, e.e), i !== e.t && G(n, "data-agent", e.t = i), e;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
W(["click"]);
// src/web/conversation/TurnView.tsx
var mh = /*#__PURE__*/ U("<button type=button class=prompt-more data-testid=prompt-more>"), hh = /*#__PURE__*/ U("<div><div class=prompt-body>"), gh = /*#__PURE__*/ U("<div class=prompt-text>"), _h = /*#__PURE__*/ U("<span class=att-count data-testid=att-count role=img>"), vh = /*#__PURE__*/ U("<div class=assistant-msg>"), yh = /*#__PURE__*/ U("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), bh = /*#__PURE__*/ U("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), xh = /*#__PURE__*/ U("<div class=turn-items>"), Sh = /* @__PURE__ */ new Set();
function Ch(e) {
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
function wh(e) {
	let [t, n] = C(null), [r, i] = C(Sh.has(e.key)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(Ch(a));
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
		t ? Sh.add(e.key) : Sh.delete(e.key), i(t);
	};
	return (() => {
		var n = hh(), i = n.firstChild, o = a;
		return typeof o == "function" ? q(o, i) : a = i, J(i, R(B, {
			get when() {
				return e.md !== void 0;
			},
			get fallback() {
				return (() => {
					var t = gh();
					return J(t, () => e.fallback), t;
				})();
			},
			get children() {
				return R(gu, {
					class: "prompt-text",
					get text() {
						return e.md;
					},
					onSettled: l
				});
			}
		})), J(n, R(B, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = mh();
				return e.$$click = u, J(e, () => r() ? "Show less" : "Read more"), T(() => G(e, "aria-expanded", r())), e;
			}
		}), null), J(n, () => e.children, null), T((a) => {
			var o = e.class, s = {
				collapsed: t() !== null && !r(),
				expandable: t() !== null,
				...e.classList
			}, c = e.testid, l = t() === null ? void 0 : `${t()}px`;
			return o !== a.e && tt(n, a.e = o), a.t = nt(n, s, a.t), c !== a.a && G(n, "data-testid", a.a = c), l !== a.o && it(i, "--prompt-cut", a.o = l), a;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function Th(e) {
	return R(wh, {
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
			return R(B, {
				get when() {
					return e.turn?.attachments;
				},
				children: (e) => R(Lm, { get attachments() {
					return e();
				} })
			});
		}
	});
}
function Eh(e) {
	return R(B, {
		get when() {
			return e.n;
		},
		children: (e) => (() => {
			var t = _h();
			return J(t, R(hp, {}), null), J(t, (() => {
				var t = H(() => e() > 1);
				return () => t() ? e() : "";
			})(), null), T((n) => {
				var r = `${e()} attachment${e() === 1 ? "" : "s"}`, i = `${e()} attachment${e() === 1 ? "" : "s"}`;
				return r !== n.e && G(t, "aria-label", n.e = r), i !== n.t && G(t, "title", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		})()
	});
}
function Dh(e) {
	return R(Be, {
		get each() {
			return e.items;
		},
		children: (t, n) => R(B, {
			get when() {
				return n >= (e.from ?? 0);
			},
			get children() {
				return R(Ve, { get children() {
					return [R(V, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var n = vh();
							return J(n, R(gu, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return e.onText?.();
								}
							})), n;
						}
					}), R(V, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return R(ep, {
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
function Oh(e) {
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
	let u = () => Ci(e.session.state) ? {
		n: e.entry.n,
		rev: e.entry.sealed ? e.entry.rev : void 0,
		workspace: e.session.state.index?.meta?.workspace
	} : void 0;
	return [
		(() => {
			var t = yh(), n = t.firstChild, r = n.nextSibling;
			return K(t, "click", e.onBar, !0), J(n, () => e.entry.n), J(t, R(B, {
				get when() {
					return e.entry.agent;
				},
				get children() {
					return R(dh, {});
				}
			}), r), J(r, () => e.entry.prompt), J(t, R(Eh, { get n() {
				return e.entry.attachments;
			} }), null), t;
		})(),
		R(B, {
			get when() {
				return e.entry.agent || n()?.notice;
			},
			get fallback() {
				return R(Th, {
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
				return R(ph, {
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
			var t = xh();
			return J(t, R(B, {
				get when() {
					return !n();
				},
				get children() {
					var e = bh();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), J(t, R(Dh, {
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
		R(B, {
			get when() {
				return n();
			},
			children: (t) => R(qm, {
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
W(["click"]);
// src/web/conversation/ConversationList.tsx
var kh = /*#__PURE__*/ U("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), Ah = /*#__PURE__*/ U("<button type=button class=new-pill data-testid=new-pill>"), jh = /*#__PURE__*/ U("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), Mh = /*#__PURE__*/ U("<div class=working role=status aria-live=polite data-testid=working><span class=working-spin aria-hidden=true></span><span>Working…"), Nh = /*#__PURE__*/ U("<div class=status-msg>No messages yet."), Ph = /*#__PURE__*/ U("<main id=content data-testid=conversation>"), Fh = /*#__PURE__*/ U("<div class=status-msg>");
function Ih(e) {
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
		var n = kh(), o = n.firstChild, d = s;
		typeof d == "function" ? q(d, n) : s = n, G(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? q(f, o) : c = o, J(n, R(B, {
			get when() {
				return t();
			},
			get children() {
				return R(Oh, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => $n(l, { align: "start" })
				});
			}
		}), null), T((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && G(n, "data-mounted", i.e = o), s !== i.t && G(n, "data-state", i.t = s), c !== i.a && G(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && it(n, "height", i.i = d), f !== i.n && it(n, "min-height", i.n = f), p !== i.s && it(n, "--ih", i.s = p), i;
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
function Lh() {
	let e = ur(), t = () => !Cn() && (kn() > 0 || e() === "phone");
	return (() => {
		var e = Ah();
		return e.$$click = () => er(), J(e, R(B, {
			get when() {
				return kn() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					H(() => kn()),
					" new"
				];
			}
		})), T((n) => {
			var r = !!t(), i = t() ? 0 : -1;
			return r !== n.e && e.classList.toggle("shown", n.e = r), i !== n.t && G(e, "tabindex", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), e;
	})();
}
function Rh() {
	return (() => {
		var e = jh(), t = e.firstChild.nextSibling;
		return t.nextSibling, J(e, Tn, t), J(e, Dn, null), T(() => e.classList.toggle("shown", Dn() > 0)), e;
	})();
}
function zh(e) {
	return R(B, {
		get when() {
			return e.session.state.index?.working;
		},
		get children() {
			return Mh();
		}
	});
}
function Bh(e) {
	let t = Qi(e.session);
	return P(() => t.dispose()), N(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!Cn() && e.added > 0 && An((t) => t + e.added);
	}), E(M(Cn, () => t.scheduleHash(), { defer: !0 })), E(() => {
		document.documentElement.dataset.currentTurn = String(Tn());
	}), window.__list = { ctrl: t }, [
		R(z, {
			get each() {
				return e.turns;
			},
			children: (n) => R(Ih, {
				entry: n,
				ctrl: t,
				get session() {
					return e.session;
				}
			})
		}),
		R(zh, { get session() {
			return e.session;
		} }),
		R(B, {
			get when() {
				return e.turns.length === 0;
			},
			get children() {
				return Nh();
			}
		})
	];
}
function Vh(e) {
	return [
		(() => {
			var t = Ph();
			return J(t, R(B, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Fh();
						return J(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => R(Hh, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		R(Lh, {}),
		R(Rh, {})
	];
}
function Hh(e) {
	return R(B, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return Nh();
		},
		get children() {
			return R(Bh, {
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
W(["click"]);
// src/web/conversation/TurnsPanel.tsx
var Uh = /*#__PURE__*/ U("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Wh = /*#__PURE__*/ U("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Gh(e) {
	let t;
	return E(M([Tn, on], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), R(B, {
		get when() {
			return on();
		},
		get children() {
			var n = Uh(), r = n.firstChild, i = t;
			return typeof i == "function" ? q(i, r) : t = r, J(r, R(z, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Wh(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						$n(e.n, { align: "start" }), pr() && sn(!1);
					}, J(r, () => e.n), J(n, R(B, {
						get when() {
							return e.agent;
						},
						get children() {
							return R(dh, {});
						}
					}), i), J(i, () => e.prompt), J(n, R(Eh, { get n() {
						return e.attachments;
					} }), null), T((r) => {
						var i = e.n, a = Tn() === e.n, o = !!e.failed, s = e.prompt;
						return i !== r.e && G(t, "data-n", r.e = i), a !== r.t && t.classList.toggle("active", r.t = a), o !== r.a && t.classList.toggle("failed", r.a = o), s !== r.o && G(n, "title", r.o = s), r;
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
W(["click"]);
// src/web/conversation/cursor/flags.ts
var [Kh, qh] = C(!1), Jh, Yh = () => !Kh() || !Jh ? !1 : (Jh(), !0), Xh = (e) => {
	Jh = e;
}, Zh = /*#__PURE__*/ U("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), Qh = /*#__PURE__*/ U("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), $h = /*#__PURE__*/ U("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), eg = /*#__PURE__*/ U("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), tg = /*#__PURE__*/ U("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), ng = /*#__PURE__*/ U("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), rg = /*#__PURE__*/ U("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), ig = /*#__PURE__*/ U("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), ag = /*#__PURE__*/ U("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), og = /*#__PURE__*/ U("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), sg = /*#__PURE__*/ U("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), cg = /*#__PURE__*/ U("<div class=search-note data-testid=search-agents-note>Agents' steps are not searched."), lg = /*#__PURE__*/ U("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), ug = /*#__PURE__*/ U("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), dg = /*#__PURE__*/ U("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), fg = (e) => (() => {
	var t = Zh();
	return J(t, e), t;
})(), pg = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => fg([Qh(), $h()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => fg(eg())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => fg(tg())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => fg([
			ng(),
			rg(),
			ig()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => fg([
			ag(),
			og(),
			sg()
		])
	}
], mg = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function hg() {
	let e, [t, n] = C(null);
	E(M(Eo, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), E(M(xn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: bo() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: mg,
		focus: bo() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), Mo();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), Oo(bo() === "all" ? "turn" : "all");
				return;
			}
			let t = pg.find((t) => t.code === e.code);
			t && (e.preventDefault(), ko(t.kind));
		}
	}, o = () => {
		let e = wo();
		return vo().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return R(B, {
		get when() {
			return xn();
		},
		get children() {
			var s = lg(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, J(l, R(gc, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), (e.shiftKey || e.repeat || !Yh()) && ds(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => yo(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? q(y, u) : e = u, J(d, o), f.$$click = () => void ds(-1), p.$$click = () => void ds(1), K(m, "click", Mo, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				Oo(e.currentTarget.checked ? "all" : "turn"), i();
			}), J(v, R(z, {
				each: pg,
				children: (e) => (() => {
					var t = ug(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						ko(e.kind), r(e);
					}), J(t, () => e.icon(), i), J(i, () => e.label), J(a, () => e.key, null), T(() => G(n, "data-testid", `search-kind-${e.kind}`)), T(() => n.checked = So()[e.kind]), t;
				})()
			})), J(s, R(B, {
				get when() {
					return Ao();
				},
				get children() {
					return cg();
				}
			}), null), J(s, R(B, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = dg(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return J(r, () => e().title), J(n, () => e().text, null), T(() => G(i, "data-focus", e().focus)), t;
				})()
			}), null), T((e) => {
				var t = bo() === "all" ? "Search all turns…" : "Search this turn…", n = wo().turns ? `${wo().turns} turn${wo().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && G(u, "placeholder", e.e = t), n !== e.t && G(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), T(() => u.value = vo()), T(() => _.checked = bo() === "all"), s;
		}
	});
}
W([
	"keydown",
	"focusout",
	"input",
	"click",
	"focusin"
]);
// src/web/conversation/attachments/process.ts
var gg = 2048, _g = .85;
function vg(e, t, n = gg) {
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
var yg = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, bg = (e) => e.type === "image/gif" || e.type === "image/svg+xml" || ["gif", "svg"].includes(yg(e.name)), xg = (e) => !bg(e) && (e.type.startsWith("image/") || [
	"heic",
	"heif",
	"png",
	"jpg",
	"jpeg",
	"webp"
].includes(yg(e.name))), Sg = (e) => e.type === "image/png" || !e.type && yg(e.name) === "png";
function Cg(e, t) {
	return Sg(e) && (t === void 0 || t <= 2097152) ? "image/png" : "image/jpeg";
}
function wg(e, t) {
	let n = e.lastIndexOf(".");
	return `${(n > 0 ? e.slice(0, n) : e) || "image"}.${t === "image/png" ? "png" : t === "image/gif" ? "gif" : "jpg"}`;
}
var Tg = (e) => String(e).padStart(2, "0"), Eg = (e, t) => `Pasted image ${Tg(e.getHours())}.${Tg(e.getMinutes())}.${Tg(e.getSeconds())}.${t === "image/jpeg" ? "jpg" : t === "image/gif" ? "gif" : t === "image/webp" ? "webp" : "png"}`;
function Dg(e) {
	let t = URL.createObjectURL(e), n = new Image();
	return n.decoding = "async", n.src = t, n.decode().then(() => ({
		img: n,
		url: t
	}), (e) => {
		throw URL.revokeObjectURL(t), e;
	});
}
function Og(e, t, n) {
	return new Promise((r, i) => e.toBlob((e) => e ? r(e) : i(/* @__PURE__ */ Error("encode failed")), t, n));
}
function kg(e, t, n, r) {
	let i = document.createElement("canvas");
	i.width = t, i.height = n;
	let a = i.getContext("2d");
	return r && (a.fillStyle = "#fff", a.fillRect(0, 0, t, n)), a.imageSmoothingQuality = "high", a.drawImage(e, 0, 0, t, n), i;
}
var Ag = (e) => {
	e.width = 0, e.height = 0;
};
async function jg(e, t = e.name) {
	if (bg(e)) return {
		blob: e,
		name: t,
		encoded: !1,
		...e.type === "image/gif" || yg(t) === "gif" ? { thumb: e } : {}
	};
	if (!xg(e)) return {
		blob: e,
		name: t,
		encoded: !1
	};
	let n, r;
	try {
		n = await Dg(e);
		let { img: i } = n, { width: a, height: o } = vg(i.naturalWidth, i.naturalHeight);
		try {
			r = await createImageBitmap(i, {
				resizeWidth: a,
				resizeHeight: o,
				resizeQuality: "high"
			});
		} catch {
			r = void 0;
		}
		let s = r ?? i, c, l = Cg(e);
		if (l === "image/png") {
			let t = kg(s, a, o, !1), n = await Og(t, "image/png");
			Ag(t), l = Cg(e, n.size), l === "image/png" && (c = n);
		}
		if (!c) {
			let e = kg(s, a, o, !0);
			c = await Og(e, "image/jpeg", _g), Ag(e);
		}
		let u = vg(a, o, 192), d = kg(s, u.width, u.height, !0), f = await Og(d, "image/jpeg", .8).catch(() => void 0);
		return Ag(d), {
			blob: c,
			name: wg(t, l),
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
var Mg = [1e3, 3e3], Ng = {
	file_limit: "larger than the 20 MB limit",
	session_quota: "this session's attachments are full (200 MB)",
	binary: "this kind of file can't be attached",
	utf16: "UTF-16 text isn't supported (save it as UTF-8)",
	empty: "the file is empty",
	heic_unsupported: "HEIC isn't supported here",
	heic_failed: "the HEIC photo couldn't be converted"
}, Pg = "the viewer couldn't be reached", Fg = "attaching isn't available here";
function Ig(e, t) {
	return e === 404 ? {
		ok: !1,
		reason: Fg,
		retryable: !1,
		unavailable: !0
	} : {
		ok: !1,
		reason: t.reason && Ng[t.reason] || t.message?.replace(/\.$/, "") || `refused (${e})`,
		retryable: e >= 500 || e === 408 || e === 429
	};
}
var Lg = (e) => e instanceof DOMException && e.name === "AbortError", Rg = (e, t) => new Promise((n, r) => {
	if (t?.aborted) return r(new DOMException("aborted", "AbortError"));
	let i = setTimeout(() => {
		t?.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), r(new DOMException("aborted", "AbortError"));
	};
	t?.addEventListener("abort", a, { once: !0 });
});
async function zg(e, t, n, r = {}) {
	if (!e.upload) return {
		ok: !1,
		reason: Fg,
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
			a = Ig(i.status, o);
		} catch (e) {
			if (Lg(e) || r.signal?.aborted) return {
				ok: !1,
				aborted: !0
			};
			a = {
				ok: !1,
				reason: Pg,
				retryable: !0
			};
		}
		if (!a.retryable || i >= Mg.length) return a;
		try {
			await Rg(Mg[i], r.signal);
		} catch {
			return {
				ok: !1,
				aborted: !0
			};
		}
		r.onRetry?.(i + 1);
	}
}
var Bg = 8e3, Vg = {
	prepare: jg,
	upload: zg,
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
}, [Hg, Ug] = Zt({ chips: [] }), Wg = () => Hg.chips, [Gg, Kg] = C([]), [qg, Jg] = C(""), [Yg, Xg] = C(!1), [Zg, Qg] = C(null), [$g, e_] = C(!1), t_ = /* @__PURE__ */ new Map(), n_, r_, i_ = 0, a_ = !1, o_;
function s_(e) {
	e && !Zg() && Qg(e);
}
var c_ = () => {
	let e = Zg();
	return !!e && (e.major > 1 || e.major === 1 && e.minor >= 2);
}, l_ = () => $g() && c_() && !Yg(), u_ = () => Hg.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att.id), d_ = () => Hg.chips.length, f_ = () => Hg.chips.some((e) => e.state === "preparing" || e.state === "uploading"), p_ = () => Hg.chips.some((e) => e.state === "failed"), m_ = !1;
function h_(e) {
	m_ = !m_, Jg(m_ ? e : `${e}\u00a0`);
}
var g_ = (e, t) => Ug("chips", (t) => t.key === e, t), __ = (e) => Hg.chips.find((t) => t.key === e), v_ = () => r_ ? `mdp:att:${r_}` : void 0;
function y_() {
	let e = v_(), t = Vg.storage();
	if (!e || !t) return;
	let n = Hg.chips.filter((e) => e.state === "ready" && e.att).map((e) => e.att);
	try {
		n.length ? t.setItem(e, JSON.stringify(n)) : t.removeItem(e);
	} catch {}
}
function b_(e) {
	clearTimeout(o_), Kg(e), e.length && (o_ = setTimeout(() => Kg([]), Bg));
}
var x_ = (e) => {
	let t = e.lastIndexOf(".");
	return t > 0 ? e.slice(t + 1).toLowerCase() : "";
}, S_ = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"bz2",
	"xz",
	"7z",
	"rar",
	"zst"
]), C_ = /* @__PURE__ */ new Set([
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
]), w_ = /* @__PURE__ */ new Set([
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
]), T_ = /* @__PURE__ */ new Set([
	"mp4",
	"mov",
	"m4v",
	"avi",
	"mkv",
	"webm",
	"wmv",
	"flv"
]), E_ = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"m4a",
	"aac",
	"flac",
	"ogg",
	"opus",
	"aiff"
]);
function D_(e) {
	let t = x_(e.name), n = e.type.toLowerCase();
	if (n.startsWith("video/") || T_.has(t)) return "videos can't be attached";
	if (n.startsWith("audio/") || E_.has(t)) return "audio can't be attached";
	if (S_.has(t) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(n)) return "archives can't be attached";
	if (C_.has(t) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(n)) return "Office documents can't be attached (export a PDF)";
	if (w_.has(t) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(n)) return "this kind of file can't be attached";
	if (e.size > 20971520 && !xg(e)) return "larger than the 20 MB limit";
}
var O_ = (e) => xg(e) || e.type === "image/gif" || x_(e.name) === "gif" ? "image" : e.type === "application/pdf" || x_(e.name) === "pdf" ? "pdf" : "text";
function k_(e, t = {}) {
	if (!l_()) return 0;
	let n = (t.folders ?? []).map((e) => `${e} — folders can't be attached`), r = 10 - Hg.chips.length, i = 0, a = 0, o = [];
	for (let s of e) {
		let e = D_(s);
		if (e) {
			n.push(`${s.name || "file"} — ${e}`);
			continue;
		}
		if (r <= 0) {
			i++;
			continue;
		}
		r--;
		let c = `a${++i_}`, l = t.pasted && (s.type.startsWith("image/") || xg(s)) ? Eg(Vg.now(), s.type) : s.name || "file";
		t_.set(c, { file: s }), o.push({
			key: c,
			name: l,
			kind: O_(s),
			size: s.size,
			state: "preparing",
			sent: 0,
			total: s.size
		}), a++;
	}
	return i && n.push(`${i} ${i === 1 ? "file was" : "files were"} not added: a prompt takes at most 10 attachments`), A(() => {
		o.length && Ug("chips", (e) => [...e, ...o]), (n.length || a) && b_(n);
	}), o.length && h_(o.length === 1 ? `${o[0].name} attached` : `${o.length} files attached`), A_(), a;
}
function A_() {
	if (!n_) return;
	if (!a_) {
		let e = Hg.chips.find((e) => e.state === "preparing" && t_.get(e.key)?.file);
		e && j_(e.key);
	}
	let e = [...t_.values()].filter((e) => e.running).length;
	for (let t of Hg.chips) {
		if (e >= 3) break;
		let n = t_.get(t.key);
		t.state === "preparing" && n?.prep && !n.running && (M_(t.key), e++);
	}
}
async function j_(e) {
	let t = t_.get(e), n = __(e);
	if (!t?.file || !n) return;
	a_ = !0;
	let r = t.file, i;
	try {
		i = await Vg.prepare(r, n.name);
	} catch {
		i = {
			blob: r,
			name: n.name,
			encoded: !1
		};
	}
	if (a_ = !1, t_.get(e) !== t) A_();
	else {
		if (t.file = void 0, i.blob.size > 20971520) P_(e), b_([...Gg(), `${n.name} — larger than the 20 MB limit`]), h_(`${n.name} not added: larger than the 20 MB limit`);
		else {
			t.prep = i;
			let r = i.thumb || i.encoded ? "image" : n.kind;
			g_(e, {
				name: i.name,
				size: i.blob.size,
				total: i.blob.size,
				kind: r,
				...i.thumb ? { thumb: Vg.objectUrl(i.thumb) } : {}
			});
		}
		A_();
	}
}
async function M_(e) {
	let t = t_.get(e), n = __(e);
	if (!t?.prep || !n || !n_) return;
	t.running = !0, t.ctrl = new AbortController(), g_(e, {
		state: "uploading",
		sent: 0,
		total: t.prep.blob.size,
		reason: void 0,
		retryable: void 0
	});
	let r = await Vg.upload(n_, t.prep.blob, t.prep.name, {
		signal: t.ctrl.signal,
		onProgress: (n, r) => {
			t_.get(e) === t && g_(e, {
				sent: n,
				total: r || t.prep.blob.size
			});
		},
		onRetry: () => {
			t_.get(e) === t && g_(e, { sent: 0 });
		}
	});
	if (t.running = !1, t.ctrl = void 0, t_.get(e) !== t || "aborted" in r) {
		A_();
		return;
	}
	let i = __(e)?.name ?? n.name;
	if (r.ok) {
		let n = {
			id: r.att.id,
			name: r.att.name,
			kind: r.att.kind,
			mediaType: r.att.mediaType,
			size: r.att.size
		};
		t.prep = void 0, g_(e, {
			state: "ready",
			att: n,
			name: n.name,
			kind: n.kind,
			size: n.size,
			sent: n.size,
			total: n.size
		}), y_(), h_(`${n.name} uploaded`), n.kind === "image" && !__(e)?.thumb && I_(e, n.id);
	} else r.unavailable && Xg(!0), r.retryable || (t.prep = void 0), g_(e, {
		state: "failed",
		reason: r.reason,
		retryable: r.retryable
	}), h_(`${i} failed: ${r.reason}`);
	A_();
}
function N_(e) {
	let t = __(e), n = t_.get(e);
	t && t.state === "failed" && t.retryable && n?.prep && !Yg() && (g_(e, {
		state: "preparing",
		reason: void 0,
		retryable: void 0,
		sent: 0
	}), h_(`${t.name} retrying`), A_());
}
function P_(e) {
	let t = __(e);
	return t_.get(e)?.ctrl?.abort(), t_.delete(e), t?.thumb && Vg.revoke(t.thumb), Ug("chips", (t) => t.filter((t) => t.key !== e)), t;
}
function F_(e) {
	let t = P_(e);
	t && (y_(), h_(`${t.name} removed`), A_());
}
async function I_(e, t, n = !1) {
	if (n_) try {
		let r = await n_.fetch(`attachments/${encodeURIComponent(t)}`);
		if (r.status === 404) {
			n && __(e) && (P_(e), y_());
			return;
		}
		if (!r.ok) return;
		let i = __(e);
		if (!i || i.kind !== "image") return;
		let a = await r.blob();
		__(e) && !__(e).thumb && g_(e, { thumb: Vg.objectUrl(a) });
	} catch {}
}
function L_(e, t = !1) {
	let n = 10 - Hg.chips.length, r = e.slice(0, Math.max(0, n)).filter((e) => !Hg.chips.some((t) => t.att?.id === e.id)).map((e) => {
		let t = `a${++i_}`;
		return t_.set(t, {}), {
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
		Ug("chips", (e) => [...e, ...r]), y_();
		for (let e of r) (t || e.kind === "image") && I_(e.key, e.att.id, t);
	}
}
function R_() {
	let e = v_(), t = Vg.storage();
	if (!e || !t) return;
	let n;
	try {
		n = JSON.parse(t.getItem(e) ?? "[]");
	} catch {
		return;
	}
	Array.isArray(n) && L_(n.filter((e) => !!e && typeof e.id == "string" && /^[0-9a-f]{32}$/.test(e.id) && typeof e.name == "string" && [
		"image",
		"pdf",
		"text"
	].includes(e.kind) && typeof e.size == "number"), !0);
}
function z_(e, t) {
	e_(typeof t.upload == "function"), (r_ !== e || n_ !== t) && (r_ !== void 0 && V_(), r_ = e, n_ = t, R_());
}
function B_() {
	A(() => {
		for (let e of [...Hg.chips]) P_(e.key);
	}), y_();
}
function V_() {
	for (let e of t_.values()) e.ctrl?.abort();
	for (let e of Hg.chips) e.thumb && Vg.revoke(e.thumb);
	t_.clear(), clearTimeout(o_), A(() => {
		Ug("chips", []), Kg([]), Jg(""), Xg(!1), Qg(null), e_(!1);
	}), n_ = void 0, r_ = void 0, a_ = !1;
}
function H_(e) {
	return e.state === "uploading" ? `uploading ${U_(e)} percent` : e.state === "failed" ? `failed: ${e.reason ?? "unknown error"}` : e.state;
}
var U_ = (e) => e.total > 0 ? Math.min(100, Math.round(e.sent / e.total * 100)) : 0, W_ = 1500, G_ = ([e, t]) => e === t ? `line ${e}` : `lines ${e}-${t}`;
function K_(e) {
	switch (e.kind) {
		case "conversation": return `Turn ${e.turn}, ${e.part === "tool" ? `${e.tool} call` : e.part}`;
		case "agent": return e.description ? `Subagent "${e.description}" (agent ${e.agentId})` : `Subagent ${e.agentId}`;
		case "file": return e.path;
		case "diff": return `${e.path}${e.lines ? `, ${G_(e.lines)}` : ""}${e.side ? `, ${e.side} side` : ""} (${e.scope})`;
	}
}
var q_ = /[\ud800-\udbff]$/, J_ = /^[\udc00-\udfff]/;
function Y_(e) {
	if (e.length <= 1500) return e;
	let t = e.slice(0, W_ / 2), n = e.slice(-750);
	return q_.test(t) && (t = t.slice(0, -1)), J_.test(n) && (n = n.slice(1)), `${t}\n[… ${(e.length - t.length - n.length).toLocaleString("en-US")} characters left out …]\n${n}`;
}
var X_ = (e) => Y_(e.replace(/\r\n?/g, "\n").replace(/\n+$/, "")).split("\n").map((e) => `> ${e}`).join("\n");
function Z_(e) {
	return e.length ? `Notes:\n\n${e.map((e, t) => `${t + 1}. ${K_(e.place)}\n${X_(e.quote)}\n${e.text}`).join("\n\n")}` : "";
}
function Q_(e, t) {
	let n = Z_(t);
	return n ? e.trim() ? `${e.trimEnd()}\n\n${n}` : n : e;
}
var $_ = 8e4, e1 = {
	storage: () => {
		try {
			return sessionStorage;
		} catch {
			return;
		}
	},
	now: () => Date.now()
}, [t1, n1] = Zt({ list: [] }), r1 = () => t1.list, i1, a1 = 0, o1 = () => i1 ? `mdp:notes:${i1}` : void 0;
function s1() {
	let e = o1(), t = e1.storage();
	if (e && t) try {
		t1.list.length ? t.setItem(e, JSON.stringify(zt(t1).list)) : t.removeItem(e);
	} catch {}
}
function c1(e) {
	n1("list", e), s1();
}
function l1(e) {
	if (Z_(e).length + 2 > 8e4) return `Notes can add at most ${$_.toLocaleString("en-US")} characters to a prompt: send or delete some first`;
}
function u1(e) {
	let t = e.text.trim();
	if (!t) return {
		ok: !1,
		reason: "An empty note is not saved"
	};
	if (t1.list.length >= 50) return {
		ok: !1,
		reason: "At most 50 notes: send or delete some first"
	};
	let n = e1.now(), r = {
		id: `n${n.toString(36)}-${++a1}`,
		place: e.place,
		quote: e.quote,
		text: t,
		at: n,
		...e.anchor ? { anchor: e.anchor } : {}
	}, i = [...t1.list, r], a = l1(i);
	return a ? {
		ok: !1,
		reason: a
	} : (c1(i), {
		ok: !0,
		note: r
	});
}
function d1(e, t) {
	let n = t1.list.find((t) => t.id === e);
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
	}, a = t1.list.map((t) => t.id === e ? i : t), o = r.length > n.text.length ? l1(a) : void 0;
	return o ? {
		ok: !1,
		reason: o
	} : (c1(a), {
		ok: !0,
		note: i
	});
}
function f1(e) {
	c1(t1.list.filter((t) => t.id !== e));
}
function p1(e) {
	e.length && c1(t1.list.filter((t) => !e.some((e) => e.id === t.id && e.text === t.text)));
}
var m1 = (e) => !!e && typeof e == "object";
function h1(e) {
	if (!m1(e)) return !1;
	switch (e.kind) {
		case "conversation": return typeof e.turn == "number" && (e.part === "reply" || e.part === "prompt" || e.part === "tool" && typeof e.tool == "string");
		case "agent": return typeof e.agentId == "string" && typeof e.description == "string";
		case "file": return typeof e.path == "string";
		case "diff": return typeof e.path == "string" && typeof e.scope == "string" && (e.lines === void 0 || Array.isArray(e.lines) && e.lines.length === 2);
		default: return !1;
	}
}
var g1 = (e) => m1(e) && typeof e.id == "string" && typeof e.quote == "string" && typeof e.text == "string" && typeof e.at == "number" && h1(e.place);
function _1(e) {
	if (i1 === e) return;
	i1 = e;
	let t;
	try {
		t = JSON.parse(e1.storage()?.getItem(o1()) ?? "[]");
	} catch {
		t = [];
	}
	n1("list", Array.isArray(t) ? t.filter(g1).slice(0, 50) : []);
}
function v1() {
	i1 = void 0, n1("list", []);
}
// src/web/conversation/draft.ts
var [y1, b1] = C(""), [x1, S1] = C(!1), [C1, w1] = C(!1), [T1, E1] = C(null), [D1, O1] = C(null), [k1, A1] = C(!1), [j1, M1] = C([]), N1 = (e) => {
	M1((t) => t.filter((t) => t.id !== e));
}, P1, F1, I1 = 0, L1 = "", R1 = null, z1, B1 = (e) => {
	z1 = e;
}, V1 = (e, t = {}) => F1.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), H1 = () => !K1() && !!P1?.state.prompt?.reachable, U1 = () => !!P1?.state.prompt?.ops.steer, W1;
function G1(e, t) {
	P1 = e, F1 = t, W1?.(), W1 = e.onQueueEnded((e) => {
		if (e.state === "entered") return;
		let t = (e.text ?? "").replace(/\s+/g, " ").trim().slice(0, 120), n = e.attachments ?? [], r = n.length && d_() ? n.length : 0;
		A(() => {
			M1((n) => [...n.filter((t) => t.id !== e.id), {
				id: e.id,
				preview: t,
				reason: e.reason || (e.state === "failed" ? "it failed" : "it was dropped"),
				...r ? { kept: r } : {}
			}].slice(-5)), e.text && !y1().trim() && (b1(e.text), w1(!1)), n.length && !r && L_(n);
		});
	}), e.onDraft((e) => {
		q1(!1), T1() || R1 !== null || (x1() ? e.rev <= I1 || (e.text === y1() ? (I1 = e.rev, L1 = e.text, w1(!1)) : w1(!0)) : e.rev >= I1 && A(() => {
			I1 = e.rev, L1 = e.text, b1(e.text), w1(!1);
		}));
	});
}
var [K1, q1] = C(!1);
function J1(e) {
	return e === 404 && (q1(!0), !0);
}
async function Y1() {
	if (!P1) return;
	let e;
	try {
		e = await V1("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		J1(e.status);
		return;
	}
	let t = await e.json();
	T1() || A(() => {
		y1() === L1 ? (I1 = t.rev, L1 = t.text, b1(t.text), w1(!1)) : t.text === L1 ? I1 = t.rev : w1(!0);
	});
}
async function X1(e = !1) {
	if (!P1 || k1() || T1() && !e) return;
	let t = e ? T1().mine : y1();
	if (e || t !== L1 && R1 !== t) {
		R1 = t;
		try {
			let n = await V1("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? T1().rev : I1,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? A(() => {
				I1 = r.rev, L1 = t, b1(t), E1(null), w1(!1), O1(null);
			}) : n.status === 409 ? A(() => {
				b1(t), E1({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), w1(!1);
			}) : J1(n.status) || O1(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			O1("Could not save the draft: the viewer is not reachable.");
		} finally {
			R1 = null;
		}
	}
}
var Z1 = () => X1(!0);
function Q1() {
	let e = T1();
	e && A(() => {
		I1 = e.rev, L1 = e.theirs, b1(e.theirs), E1(null), w1(!1);
	});
}
var $1 = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
}, e0 = (e) => e.trimStart().startsWith("/");
function t0() {
	return d_() ? p_() ? "Remove or retry the failed attachment to send" : e0(y1()) ? "Commands can't take attachments" : null : null;
}
var n0 = () => !!y1().trim() || d_() > 0 || r1().length > 0, r0 = () => r1().length > 0 && e0(y1()), [i0, a0] = C(null);
async function o0(e) {
	if (!P1 || k1() || e === "steer" && !U1()) return;
	let t = y1(), n = d_();
	if (!n0() || t0()) return;
	if (n && f_()) {
		a0(e);
		return;
	}
	a0(null);
	let r = u_(), i = e0(t) ? [] : r1().map((e) => ({ ...e })), a = Q_(t, i);
	A1(!0), O1(null);
	try {
		let t = await V1("submit", {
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
			I1 = n.rev ?? I1, L1 = n.text ?? "", b1(L1), E1(null), w1(!1), r.length && B_(), p1(i);
		}) : n.reason && n.message ? O1(String(n.message)) : O1(`${$1[n.error] ?? `Failed (${t.status})`}${n.message ? `: ${n.message}` : ""}`);
	} catch {
		O1("Could not send: the viewer is not reachable.");
	} finally {
		A1(!1);
	}
}
function s0() {
	z1?.focus();
}
function c0(e, t) {
	b1(e), z1 && (z1.value !== e && (z1.value = e), z1.setSelectionRange(t, t));
}
function l0() {
	let e = () => !!z1 && document.activeElement === z1, t = () => {
		e() && (document.hidden ? X1() : Y1());
	}, n = () => {
		e() && X1();
	}, r = () => {
		e() && Y1();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function u0() {
	A(() => {
		b1(""), S1(!1), w1(!1), E1(null), O1(null), A1(!1), q1(!1), M1([]), a0(null);
	}), V_(), v1(), W1?.(), W1 = void 0, P1 = void 0, F1 = void 0, z1 = void 0, I1 = 0, L1 = "", R1 = null;
}
// src/web/conversation/asks/state.ts
var [d0, f0] = C(!1), [p0, m0] = C(null), [h0, g0] = C(!1), [_0, v0] = C(null), [y0, b0] = C(null), [x0, S0] = C(/* @__PURE__ */ new Set()), [C0, w0] = C(), T0, E0 = "desktop", D0 = /* @__PURE__ */ new Map(), O0 = 1500, k0 = () => (C0()?.state.asks ?? []).filter((e) => !x0().has(e.id)), A0 = () => {
	let e = k0();
	return e.find((e) => e.id === y0()) ?? e[0];
}, j0 = () => ({
	i: Math.max(0, k0().findIndex((e) => e.id === A0()?.id)),
	n: k0().length
}), [M0, N0] = C(!1), P0 = (e) => e instanceof HTMLElement && (e.isContentEditable || !!e.closest("a,button,summary,input,select,textarea,[role=button],[role=link],[role=checkbox],[role=radio]"));
function F0() {
	k0().length && (v0(null), f0(!0));
}
function I0(e) {
	return k0().some((t) => t.id === e) ? (b0(e), F0(), !0) : !1;
}
function L0() {
	f0(!1), m0(null), v0(null);
}
function R0(e) {
	let t = k0(), n = t[(t.findIndex((e) => e.id === A0()?.id) + e + t.length) % t.length];
	n && (b0(n.id), v0(null));
}
var z0 = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function B0(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${z0[e.by]}`;
}
function V0(e, t, n = "desktop") {
	w0(e), E0 = n, T0 = t, E(() => {
		for (let t of e.state.asks) D0.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = d0() && A0()?.id === e.id ? D0.get(e.id) : void 0;
		D0.delete(e.id), t && e.by !== E0 ? (m0({
			ask: t,
			note: B0(e)
		}), setTimeout(() => {
			p0()?.ask.id === e.id && (m0(null), k0().length || f0(!1));
		}, O0)) : k0().length || f0(!1);
	});
	return () => {
		r(), w0(void 0), T0 = void 0, D0.clear(), f0(!1), m0(null), S0(/* @__PURE__ */ new Set()), b0(null);
	};
}
var H0 = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function U0(e, t) {
	if (T0 && !h0()) {
		g0(!0), v0(null);
		try {
			let n = await T0.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: E0
				})
			});
			n.ok ? (S0(/* @__PURE__ */ new Set([...x0(), e.id])), k0().length === 0 ? L0() : v0(null)) : v0(H0[n.status] ?? `Failed (${n.status}).`);
		} catch {
			v0("Could not send: the viewer is not reachable.");
		} finally {
			g0(!1);
		}
	}
}
// src/web/conversation/steps.ts
var W0 = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, G0 = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, K0 = 0, q0 = null;
function J0() {
	K0++, q0 = null;
}
var Y0 = (e, t) => [...e.querySelectorAll(W0[t])], X0 = (e) => !!e && e.dataset.ready === "true";
function Z0(e, t, n) {
	q0 = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (rr(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== K0 || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	return setTimeout(a, 120), e;
}
async function Q0(e, t, n, r) {
	let i = ++K0, a = na() + 6, o = or();
	if (!o) return null;
	let s = Math.min(Math.max(1, Tn() || 1), o), c = (e) => ra(e)?.getBoundingClientRect().top ?? 1e400;
	for (; s < o && c(s + 1) <= a;) s++;
	for (; s > 1 && c(s) > a;) s--;
	let l = r && (r.nodeType === 1 ? r : r.parentElement)?.closest("section.turn");
	l && (s = Number(l.dataset.n));
	let u = (e) => !!r && !e.contains(r) && !!(r.compareDocumentPosition(e) & (n > 0 ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), d = ra(s);
	if (d && d.dataset.mounted === "true" && !X0(d) && await Z(() => X0(d), 3e3, () => i !== K0), i !== K0) return null;
	if (X0(d)) {
		let e = Y0(d, t), o = r ? n > 0 ? e.find(u) : e.findLast(u) : n > 0 ? e.find((e) => e !== q0 && e.getBoundingClientRect().top > a + 2) : e.findLast((e) => e !== q0 && e.getBoundingClientRect().top < a - 2);
		if (o) return Z0(o, i, a);
	}
	for (let r = s + n; r >= 1 && r <= o; r += n) {
		let o = G0(e[r - 1], t);
		if (o === 0) continue;
		$n(r, { align: "start" });
		let s = await Z(() => {
			let e = ra(r);
			return X0(e) && Y0(e, t).length >= o ? e : null;
		}, 6e3, () => i !== K0);
		if (i !== K0) return null;
		let c = s ?? ra(r), l = c ? Y0(c, t) : [];
		if (l.length) return Z0(n > 0 ? l[0] : l.at(-1), i, a);
	}
	return null;
}
// src/shared/controls-protocol.ts
var $0 = [
	"default",
	"acceptEdits",
	"plan",
	"bypassPermissions",
	"auto"
], ev = [
	"plan",
	"default",
	"acceptEdits",
	"auto",
	"bypassPermissions"
], tv = (e) => ev.indexOf(e), nv = (e) => e === "bypassPermissions" || e === "auto";
function rv(e, t, n, r) {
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
	let i = $0.filter((n) => n === e || n === t || r.includes(n)), a = i.indexOf(e), o = [];
	for (let e = (a + 1) % i.length; i[e] !== t; e = (e + 1) % i.length) o.push(i[e]);
	if (n === "idle") return {
		ok: !0,
		via: o
	};
	let s = Math.max(tv(e), tv(t));
	return o.every((e) => tv(e) <= s) ? {
		ok: !0,
		via: o
	} : {
		ok: !1,
		reason: "busy"
	};
}
// src/web/conversation/controls/labels.ts
var iv = {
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
}, av = ev, ov = {
	waiting: "Claude is waiting for your answer. Answer it first.",
	busy: "Not while Claude works. Stop first, or wait.",
	planOnly: "This agent's terminal can't be sent the keys.",
	no: "The mode can't be changed from here.",
	pending: "Switching…",
	locked: "Locked by settings.",
	unseen: "This session may not allow it."
};
function sv(e, t, n) {
	if (n) return {
		disabled: !0,
		reason: ov.pending
	};
	let { value: r, offered: i, switchable: a } = e.mode;
	if (t === r) return { disabled: !1 };
	if (a === "no") return {
		disabled: !0,
		reason: ov.no
	};
	if (e.status === "waiting") return {
		disabled: !0,
		reason: ov.waiting
	};
	if (a === "plan-only") return t === "plan" ? { disabled: !1 } : {
		disabled: !0,
		reason: ov.planOnly
	};
	let o = rv(r, t, e.status, i);
	return o.ok ? { disabled: !1 } : {
		disabled: !0,
		reason: o.reason === "waiting" ? ov.waiting : ov.busy
	};
}
var cv = (e) => e == null ? "" : String(e);
function lv(e) {
	let t = cv(e.effort.value), n = e.effort.pending && e.effort.pending !== e.effort.value ? e.effort.pending : void 0, r = n ? `${t || "—"} → ${n}` : t;
	return r ? `${e.model.value} · ${r}` : e.model.value;
}
var uv = "Model and effort are saved as your default for new sessions, as in the terminal.";
function dv(e, t = {}) {
	switch (e) {
		case "unavailable": return "Claude Code can't be reached for this session right now.";
		case "timeout": return "Claude Code did not answer in time.";
		case "bad_value": return `This session does not offer that ${t.key === "effort" ? "effort level" : t.key ?? "value"}.`;
		case "busy": return ov.busy;
		case "confirm_required": return `${t.target ? iv[t.target].name : "This mode"} needs your confirmation.`;
		case "mode_unavailable": return `This session does not offer ${t.target ? iv[t.target].name : "that mode"}.${t.reported ? ` The mode is ${iv[t.reported].name}.` : ""}`;
		case "locked": return `Locked by settings${t.message && t.message !== "locked" ? `: ${t.message}` : "."}`;
		case "unsupported": return ov.planOnly;
		case "network": return "The viewer is not reachable.";
		default: return `The request failed (${t.status ?? "?"})${t.message ? `: ${t.message}` : "."}`;
	}
}
// src/web/conversation/controls/state.ts
var [fv, pv] = C(), mv, hv = "desktop", [gv, _v] = Zt({}), [vv, yv] = C(null), bv, xv = 8e3;
function Sv(e) {
	clearTimeout(bv), yv(e), e && (bv = setTimeout(() => yv(null), xv));
}
var Cv = () => Sv(null), [wv, Tv] = C(!1), [Ev, Dv] = C(null), [Ov, kv] = C(null), Av = () => !!Ev() || !!Ov();
function jv(e, t, n) {
	pv(e), mv = t, hv = n;
}
var Mv = () => fv()?.state.controls ?? null, Nv = () => {
	let e = Mv();
	return e?.available ? e.state : void 0;
}, Pv = () => !!Nv(), Fv = () => !!Nv()?.turn || !!fv()?.state.index?.working, Iv = () => !!Mv()?.available && Fv(), Lv = 0, Rv = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++Lv).toString(36)}`;
async function zv(e, t) {
	if (!mv) return {
		ok: !1,
		code: "network"
	};
	let n;
	try {
		n = await mv.fetch(e, {
			method: "POST",
			body: JSON.stringify(t),
			headers: {
				"content-type": "application/json",
				"x-request-id": Rv()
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
var Bv = (e) => {
	e && fv()?.applyControlsState(e);
};
async function Vv() {
	if (gv.stop || !Iv()) return null;
	A(() => {
		_v("stop", !0), Tv(!0);
	});
	let e = await zv("stop", { from: hv });
	return A(() => {
		_v("stop", void 0), e.ok ? (Sv(null), e.body.result === "idle" && Tv(!1)) : (Tv(!1), Sv({
			key: "stop",
			text: `Could not stop: ${dv(e.code, {
				message: e.message,
				status: e.status
			})}`
		}));
	}), e.ok ? e.body.result : null;
}
async function Hv(e, t, n) {
	let r = e.key;
	if (gv[r] !== void 0) return !1;
	t();
	let i = await zv("controls", {
		...e,
		from: hv
	});
	return A(() => {
		i.ok ? Bv(i.body.state) : Bv(i.state), _v(r, void 0), i.ok ? Sv(null) : Sv({
			key: r,
			text: dv(i.code, {
				key: r,
				target: n,
				reported: i.state?.mode.value,
				message: i.message,
				status: i.status
			})
		});
	}), !0;
}
function Uv(e, t = !1) {
	let n = Nv()?.mode.value;
	return !n || n === e ? Promise.resolve(!1) : Hv({
		key: "mode",
		value: e,
		...t ? { confirm: !0 } : {}
	}, () => _v("mode", {
		from: n,
		to: e
	}), e);
}
var Wv = (e) => Hv({
	key: "model",
	value: e
}, () => _v("model", e)), Gv = (e) => Hv({
	key: "effort",
	value: e
}, () => _v("effort", e)), Kv = (e) => Hv({
	key: "thinking",
	value: e
}, () => _v("thinking", e));
function qv(e, t) {
	return !Pv() || e === "mode" && Nv().mode.switchable === "no" ? !1 : (kv(null), Dv({
		kind: e,
		anchor: t
	}), !0);
}
var Jv = () => {
	Dv(null);
}, Yv = [], Xv = (e) => {
	Yv.push(e);
};
function Zv() {
	for (let e of Yv) e();
	A(() => {
		_v(tn({})), Sv(null), Tv(!1), Dv(null), kv(null), pv(void 0);
	}), mv = void 0, hv = "desktop";
}
// src/web/conversation/data/agents.ts
var Qv = { state: "unloaded" }, $v = () => {
	if (typeof document < "u") return {
		hidden: () => document.visibilityState === "hidden",
		listen(e) {
			return document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e);
		}
	};
}, ey = /* @__PURE__ */ new Set(["running", "waiting"]), ty = /* @__PURE__ */ new Set([
	"running",
	"waiting",
	"idle"
]), ny = (e) => `a/${encodeURIComponent(e)}`, ry = 0, iy = () => globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++ry).toString(36)}`;
function ay(e, t) {
	let n = t.visibility ?? $v(), r = t.maxRuns ?? 30, [i, a] = Zt({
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
			i.agents[e.id] || a("order", i.order.length, e.id), a("agents", e.id, tn(e));
		});
	}, h = (e) => {
		let t = e.agents ?? [];
		A(() => {
			let n = {};
			for (let e of t) n[e.id] = e;
			a("agents", tn(n, { merge: !0 }));
			let r = t.map((e) => e.id);
			(r.length !== i.order.length || r.some((e, t) => i.order[t] !== e)) && a("order", r), i.truncated !== !!e.truncated && a("truncated", !!e.truncated), i.loaded || a("loaded", !0);
		});
	}, g = (e) => {
		let t = i.agents[e.id];
		t && e.rev < t.rev || m(e);
	}, _ = /* @__PURE__ */ new Set(), v = async (e) => {
		try {
			let t = await p(ny(e));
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
		i.index[e]?.state === "data" ? a("index", e, an((e) => {
			e.state === "data" && (e.stale = !0);
		})) : a("index", e, { state: "loading" });
		try {
			let r = await p(`${ny(e)}${n?.sealed ? `?rev=${n.rev}` : ""}`);
			if (u || S.get(e) !== t) return;
			if (r.status === 404) return void a("index", e, { state: "missing" });
			if (!r.ok) throw Error(String(r.status));
			let o = await r.json();
			if (u || S.get(e) !== t) return;
			a("index", e, tn({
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
			i.index[e]?.state === "data" ? a("index", e, an((e) => {
				e.state === "data" && (e.stale = !1);
			})) : a("index", e, { state: "error" });
		}
	}, T = (e) => e ? `${e.runs}/${e.live?.k ?? ""}/${e.sealed}/${+!!e.statusOnly}` : "", D = /* @__PURE__ */ new Map(), O = (e, t) => `${e}/${t}`, k = [], M = /* @__PURE__ */ new Map(), N = (e) => {
		let t = k.indexOf(e);
		for (t >= 0 && k.splice(t, 1), k.push(e); k.length > r;) {
			let e = k.find((e) => !M.get(e));
			if (!e) break;
			k.splice(k.indexOf(e), 1), a("runs", an((t) => {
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
		i.runs[n]?.state === "data" ? a("runs", n, an((e) => {
			e.state === "data" && (e.stale = !0);
		})) : a("runs", n, { state: "loading" });
		try {
			let o = !!r?.sealed, s = await p(`${ny(e)}/r/${t}${o ? `?rev=${r.rev}` : ""}`, o ? void 0 : { cache: "no-store" });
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
				a("runs", n, "value", tn(c, {
					key: "id",
					merge: !0
				})), a("runs", n, an((e) => {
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
			i.runs[n]?.state === "data" ? a("runs", n, an((e) => {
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
	let ie = 0, [ae, oe] = C(0), se = {
		state: i,
		on: () => t.index()?.agents !== void 0,
		running() {
			if (i.loaded) {
				let e = 0;
				for (let t of i.order) ey.has(i.agents[t]?.status ?? "") && e++;
				return e;
			}
			return t.index()?.agents?.running ?? 0;
		},
		total: () => i.loaded ? i.order.length : t.index()?.agents?.total ?? 0,
		summary(e) {
			let t = i.agents[e];
			return !t && !_.has(e) && se.on() && (_.add(e), queueMicrotask(() => {
				i.agents[e] || v(e);
			})), t;
		},
		ensureList: b,
		useAgent(e, t = () => !0) {
			return E(() => {
				let n = e(), r = i.agents[n], a = T(r);
				if (!t() || !o()) return;
				ae(), i.index[n]?.state;
				let s = j(() => i.index[n]);
				r?.statusOnly || s?.state === "loading" || s?.state === "data" && s.stale || (!s || s.state === "unloaded" || s.state === "data" && D.get(n) !== a && a ? (D.set(n, a), w(n)) : D.has(n) || D.set(n, a));
			}), () => i.index[e()] ?? Qv;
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
				ae();
				let s = i.agents[r];
				s?.live?.rev, s?.live?.k, F(r, a)?.rev, F(r, a)?.sealed, i.runs[O(r, a)]?.state, j(() => re(r, a));
			}), () => i.runs[O(e(), t())] ?? Qv;
		},
		retryAgent(e) {
			D.delete(e), w(e);
		},
		retryRun(e, t) {
			a("runs", O(e, t), Qv);
		},
		async stop(t, n = iy(), r) {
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
			ie++, oe(ie);
		},
		close() {
			u = !0, d?.();
		}
	};
	return se;
}
// src/web/conversation/agents/reveal.ts
var oy = 1200, sy = 0, cy;
function ly(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i = e[t]; i && !r.has(i.id); i = i.parent ? e[i.parent] : void 0) r.add(i.id), n.unshift(i);
	return n;
}
var uy = (e) => X().querySelector(`#content [data-agent-call="${CSS.escape(e)}"]`);
function dy(e) {
	if (mo(e), clearTimeout(cy), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
		let e = () => {
			mo(null), removeEventListener("keydown", e), removeEventListener("pointerdown", e);
		};
		addEventListener("keydown", e, { once: !0 }), addEventListener("pointerdown", e, { once: !0 });
	} else cy = setTimeout(() => mo(null), oy);
}
async function fy(e, t) {
	let n = na() + 6;
	for (let r = 0; r < 6 && t === sy && e.isConnected; r++) {
		let r = e.getBoundingClientRect().top - n;
		if (Math.abs(r) < 2) {
			if (await aa(e, () => t !== sy, 3, 600), Math.abs(e.getBoundingClientRect().top - n) < 2) return;
		} else rr(), window.scrollBy({
			top: r,
			behavior: "instant"
		}), await aa(e, () => t !== sy, 3, 600);
	}
}
async function py(e, t) {
	let n = ++sy, r = ly(e.agents.state.agents, t), i = r[0];
	if (!i || i.turn === void 0) return !1;
	Ya(), pr() && no(!1);
	let a = pr() ? 0 : 2, o = r.slice(0, Math.min(r.length - 1, a));
	for (let e of o) Sa(e.call, !0);
	$n(i.turn, { align: "start" });
	let s = i.turn, c = await Z(() => ra(s)?.dataset.ready === "true" ? uy(i.call) : null, 6e3, () => n !== sy);
	if (!c || n !== sy || (await fy(c, n), n !== sy)) return !1;
	let l = i.call, u = c;
	for (let t = 1; t <= Math.min(a, r.length - 1); t++) {
		let i = r[t];
		await hy(e, r[t - 1].id, i.call, () => n !== sy);
		let a = await Z(() => uy(i.call), 2e3, () => n !== sy);
		if (!a) break;
		l = i.call, u = a;
	}
	if (n !== sy) return !1;
	if (dy(l), u !== c) {
		let e = u.getBoundingClientRect();
		(e.top < na() || e.top > innerHeight * .75) && await fy(u, n);
	}
	return !0;
}
function my(e) {
	return x((t) => ({
		value: e(),
		dispose: t
	}));
}
async function hy(e, t, n, r) {
	let i = my(() => e.agents.useAgent(() => t)), a = await Z(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, r);
	if (i.dispose(), !a || a.runList.length <= 1 || r()) return;
	let o = a.runList.at(-1).n, s = (e) => e.items.some((e) => e.kind === "tools" && e.calls.some((e) => e.id === n));
	for (let n of [...a.runList].reverse()) {
		let i = `${t}/${n.n}`, a = my(() => e.agents.useRun(() => t, () => n.n)), c = await Z(() => {
			let t = e.agents.state.runs[i];
			return t?.state === "data" || t?.state === "error" || t?.state === "missing" ? t : null;
		}, 4e3, r);
		if (a.dispose(), r()) return;
		if (c?.state === "data" && s(c.value)) {
			ka(t, n.n, n.n === o) || Aa(t, n.n, !0);
			return;
		}
	}
}
async function gy(e, t) {
	return Ei(), await Z(() => !yi(), 2e3) ? py(e, t) : !1;
}
async function _y(e, t, n) {
	let r = sy + 1;
	if (Ei(), await Z(() => !yi(), 2e3), !await py(e, t)) return;
	let i = e.agents.state.agents[t];
	if (!i || r !== sy) return;
	let a = uy(i.call);
	a && !a.classList.contains("deep") && !pr() ? Sa(i.call, !0) : Ka(t);
	let o = await Z(() => {
		let n = e.agents.state.index[t];
		return n?.state === "data" ? n.value : null;
	}, 4e3, () => r !== sy);
	if (!o) return;
	for (let e of o.runList) Aa(t, e.n, !0);
	let s = await Z(() => {
		for (let r of o.runList) {
			let i = e.agents.state.runs[`${t}/${r.n}`];
			if (i?.state === "data") {
				for (let e of i.value.items) if (e.kind === "tools" && e.calls.some((e) => e.id === n)) return e.calls[0].id;
			}
		}
		return null;
	}, 4e3, () => r !== sy);
	if (!s) return;
	pn(`g:${s}`, !0), pn(`c:${n}`, !0);
	let c = await Z(() => X().querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3, () => r !== sy);
	c && (await aa(c, () => r !== sy, 3, 600), c.scrollIntoView({
		block: "center",
		behavior: "instant"
	}), c.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/agents/ActionBar.tsx
var vy = /*#__PURE__*/ U("<button type=button class=ag-act data-testid=agent-open title=\"Show this agent over the conversation\">"), yy = /*#__PURE__*/ U("<div class=ag-actions data-testid=agent-actions>"), by = /*#__PURE__*/ U("<button type=button class=ag-act data-testid=agent-show-call>Show call"), xy = /*#__PURE__*/ U("<span class=ag-act-gap>");
function Sy(e) {
	return (() => {
		var t = yy();
		return J(t, R(B, {
			get when() {
				return H(() => !!(e.place === "row" && e.onOpen))() && !e.summary?.statusOnly;
			},
			get children() {
				var t = vy();
				return t.$$click = (t) => e.onOpen(t.currentTarget), J(t, () => pr() ? "Full screen" : "Open"), t;
			}
		}), null), J(t, R(B, {
			get when() {
				return H(() => e.place !== "row")() && e.summary;
			},
			children: (t) => (() => {
				var n = by();
				return n.$$click = () => void py(e.session, t().id), T((e) => {
					var r = t().turn === void 0, i = t().turn === void 0 ? "Not placed yet: the call that started it is not known" : `Show the call that started it, in turn ${t().turn}`;
					return r !== e.e && (n.disabled = e.e = r), i !== e.t && G(n, "title", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), n;
			})()
		}), null), J(t, R(B, {
			get when() {
				return e.summary;
			},
			children: (t) => [R(B, {
				get when() {
					return Sf();
				},
				get children() {
					return R(St, {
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
			}), R(B, {
				get when() {
					return wf();
				},
				get children() {
					return [xy(), R(St, {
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
W(["click"]);
// src/web/conversation/agents/ctx.ts
var Cy = re(), wy = () => ie(Cy);
// src/web/conversation/agents/keep.ts
function Ty(e, t, n, r = 1500) {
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
var Ey = /*#__PURE__*/ U("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), Dy = /*#__PURE__*/ U("<div class=ag-note data-testid=agent-retry-line>Could not load these steps. <button type=button class=ag-link data-testid=agent-retry>Try again"), Oy = /*#__PURE__*/ U("<div class=call-loading data-testid=agent-loading>Loading…"), ky = /*#__PURE__*/ U("<div class=ag-run-body data-testid=agent-run>"), Ay = /*#__PURE__*/ U("<button type=button class=ag-earlier data-testid=agent-earlier>Show <!> earlier step"), jy = /*#__PURE__*/ U("<div class=ag-steps>");
function My(e) {
	let t = wy(), n = e.session.agents.useRun(() => e.agent, () => e.k, e.active), r = () => {
		let e = n();
		return e.state === "data" ? e.value : void 0;
	}, i = () => r()?.items.length ?? 0;
	E(() => {
		r() && Pa(e.agent, e.k, i());
	});
	let a = () => Na(e.agent, e.k, i()), o = () => {
		let t = e.session.agents.state.agents[e.agent];
		if (Ci(e.session.state) && t?.turn !== void 0) return {
			n: t.turn,
			workspace: e.session.state.index?.meta?.workspace,
			agent: e.agent,
			...t.sealed ? { agentRev: t.rev } : {}
		};
	}, s, c = () => {
		let n = s.querySelector(":scope > .ag-steps > :not(.ag-earlier)"), r = n && (t || !Cn()) ? Ty(n, t?.scroller() ?? window, s) : void 0;
		Fa(e.agent, e.k, i()), r?.();
	};
	return (() => {
		var t = ky(), i = s;
		return typeof i == "function" ? q(i, t) : s = t, J(t, R(Ve, { get children() {
			return [
				R(V, {
					get when() {
						return r();
					},
					children: (t) => [R(B, {
						get when() {
							return t().prompt;
						},
						get children() {
							return R(wh, {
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
						var n = jy();
						return J(n, R(B, {
							get when() {
								return a() > 0;
							},
							get children() {
								var e = Ay(), t = e.firstChild.nextSibling;
								return t.nextSibling, e.$$click = c, J(e, () => Math.min(40, a()), t), J(e, () => Math.min(40, a()) === 1 ? "" : "s", null), e;
							}
						}), null), J(n, R(Dh, {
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
				R(V, {
					get when() {
						return n().state === "missing";
					},
					get children() {
						return Ey();
					}
				}),
				R(V, {
					get when() {
						return n().state === "error";
					},
					get children() {
						var t = Dy(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryRun(e.agent, e.k), t;
					}
				}),
				R(V, {
					when: !0,
					get children() {
						return Oy();
					}
				})
			];
		} })), T(() => G(t, "data-k", e.k)), t;
	})();
}
W(["click"]);
// src/web/conversation/agents/AgentRuns.tsx
var Ny = /*#__PURE__*/ U("<div class=ag-note data-testid=agent-unavailable>This agent's steps are not available through this app version."), Py = /*#__PURE__*/ U("<div class=ag-note data-testid=agent-retry-line>Could not load this agent. <button type=button class=ag-link data-testid=agent-retry>Try again"), Fy = /*#__PURE__*/ U("<div class=call-loading data-testid=agent-loading>Loading…"), Iy = /*#__PURE__*/ U("<div class=ag-runs data-testid=agent-runs>"), Ly = /*#__PURE__*/ U("<div class=ag-runblock data-testid=agent-run-block><button type=button class=ag-run-head data-testid=agent-run-head><span class=ag-caret aria-hidden=true></span>Run <span class=ag-run-n> · <!> step"), Ry = /*#__PURE__*/ U("<span class=ag-run-line> · ");
function zy(e) {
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
		var n = Iy(), o = r;
		return typeof o == "function" ? q(o, n) : r = n, J(n, R(Ve, { get children() {
			return [
				R(V, {
					get when() {
						return a();
					},
					children: (n) => R(B, {
						get when() {
							return n().runList.length > 1;
						},
						get fallback() {
							return R(B, {
								get when() {
									return n().runList[0];
								},
								children: (n) => R(My, {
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
							return R(z, {
								get each() {
									return n().runList;
								},
								children: (r) => {
									let i = () => r.n === n().runList.at(-1)?.n, a = () => ka(e.agent, r.n, i());
									return (() => {
										var n = Ly(), i = n.firstChild, o = i.firstChild, s = o.nextSibling.nextSibling, c = s.firstChild.nextSibling;
										return c.nextSibling, i.$$click = () => Aa(e.agent, r.n, !a()), J(o, () => a() ? "▾" : "▸"), J(i, () => r.n, s), J(i, R(B, {
											get when() {
												return rh(r.prompt);
											},
											children: (e) => (() => {
												var t = Ry();
												return t.firstChild, J(t, e, null), t;
											})()
										}), s), J(s, () => r.items, c), J(s, () => r.items === 1 ? "" : "s", null), J(n, R(B, {
											get when() {
												return a();
											},
											get children() {
												return R(My, {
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
											return t !== e.e && n.classList.toggle("open", e.e = t), r !== e.t && G(i, "aria-expanded", e.t = r), e;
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
				R(V, {
					get when() {
						return i().state === "missing";
					},
					get children() {
						return Ny();
					}
				}),
				R(V, {
					get when() {
						return i().state === "error";
					},
					get children() {
						var t = Py(), n = t.firstChild.nextSibling;
						return n.$$click = () => e.session.agents.retryAgent(e.agent), t;
					}
				}),
				R(V, {
					when: !0,
					get children() {
						return Fy();
					}
				})
			];
		} })), n;
	})();
}
W(["click"]);
// src/web/conversation/agents/clock.ts
var [By, Vy] = C(Date.now()), [Hy, Uy] = C(0), Wy = 0, Gy, Ky = typeof document < "u" && document.visibilityState === "hidden", qy = () => {
	let e = Wy > 0 && !Ky;
	e && !Gy ? (Vy(Date.now()), Gy = setInterval(() => Vy(Date.now()), 1e3)) : !e && Gy && (clearInterval(Gy), Gy = void 0);
};
typeof document < "u" && document.addEventListener("visibilitychange", () => {
	Ky = document.visibilityState === "hidden", qy();
});
var Jy = (e) => {
	Uy(e);
}, Yy = () => By() + Hy();
function Xy(e) {
	return E(() => {
		e() && (Wy++, qy(), P(() => {
			Wy--, qy();
		}));
	}), Yy;
}
// src/web/conversation/agents/AgentCall.tsx
var Zy = /*#__PURE__*/ U("<span class=ag-spin aria-hidden=true>"), Qy = /*#__PURE__*/ U("<span class=ag-time data-testid=agent-time>"), $y = /*#__PURE__*/ U("<span data-testid=agent-status><span class=ag-word>"), e2 = /*#__PURE__*/ U("<span class=ag-glyph aria-hidden=true>"), t2 = /*#__PURE__*/ U("<span class=ag-type data-testid=agent-type>"), n2 = /*#__PURE__*/ U("<div class=ag-body role=group data-testid=agent-body><details class=\"call-raw ag-raw\"data-testid=agent-raw><summary>Task and report (raw)"), r2 = /*#__PURE__*/ U("<div role=group class=agent-call data-testid=agent-call><button type=button class=ag-row data-testid=agent-row><span class=ag-caret aria-hidden=true></span><span class=ag-kind></span><span class=ag-desc data-testid=agent-desc></span><span class=ag-right>"), i2 = /*#__PURE__*/ U("<span class=ag-mark data-testid=agent-mark>"), a2 = /*#__PURE__*/ U("<span class=ag-model>"), o2 = /*#__PURE__*/ U("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), s2 = /*#__PURE__*/ U("<div class=call-loading>"), c2 = () => pr() ? 1 : 2;
function l2(e) {
	let t = Xy(() => e.st.ticking), n = () => oh(e.st, t());
	return (() => {
		var t = $y(), r = t.firstChild;
		return J(t, R(B, {
			get when() {
				return e.st.tone === "run";
			},
			get fallback() {
				return (() => {
					var t = e2();
					return J(t, () => e.st.glyph), t;
				})();
			},
			get children() {
				return Zy();
			}
		}), r), J(r, () => e.st.word), J(t, R(B, {
			get when() {
				return n();
			},
			get children() {
				var e = Qy();
				return J(e, n), e;
			}
		}), null), T((n) => {
			var r = `ag-status ag-${e.st.tone}`, i = e.st.word;
			return r !== n.e && tt(t, n.e = r), i !== n.t && G(t, "data-status", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})();
}
function u2(e) {
	let t = wy(), n = () => e.call.agent, r = () => e.session.agents.summary(n()), i = D(() => ih(r(), e.call)), a = () => e.depth >= c2() || !!t && pr(), o = () => !a() && xa(e.call.id), s = () => r()?.type ?? "", c = () => r()?.description ?? e.call.label, l = () => eh(e.call.name), u = () => th({
		word: l(),
		type: s(),
		description: c(),
		status: i().status,
		durationMs: i().durationMs
	}), d = Re(), f = (e) => {
		t ? t.push(n()) : Ka(n(), e);
	}, p = (t) => {
		if (a()) return f(t.currentTarget);
		Sa(e.call.id, !o());
	};
	return (() => {
		var t = r2(), m = t.firstChild, h = m.firstChild, g = h.nextSibling, _ = g.nextSibling, v = _.nextSibling;
		return G(t, "aria-labelledby", `agb-${d}`), m.$$click = p, G(m, "id", `agb-${d}`), J(h, (() => {
			var e = H(() => !!a());
			return () => e() ? "›" : o() ? "▾" : "▸";
		})()), J(g, l), J(m, R(B, {
			get when() {
				return s();
			},
			get children() {
				var e = t2();
				return J(e, s), e;
			}
		}), _), J(_, c), J(v, () => nh(r()).map((e) => (() => {
			var t = i2();
			return J(t, e), t;
		})()), null), J(v, R(B, {
			get when() {
				return Qm(r()?.model);
			},
			children: (e) => (() => {
				var t = a2();
				return J(t, e), T(() => G(t, "title", r()?.model)), t;
			})()
		}), null), J(v, R(l2, { get st() {
			return i();
		} }), null), J(t, R(B, {
			get when() {
				return o();
			},
			get children() {
				var t = n2(), i = t.firstChild;
				return i.firstChild, G(t, "id", `agp-${d}`), G(t, "aria-labelledby", `agb-${d}`), J(t, R(Sy, {
					get session() {
						return e.session;
					},
					get summary() {
						return r();
					},
					place: "row",
					onOpen: (e) => f(e)
				}), i), J(t, R(B, {
					get when() {
						return !r()?.statusOnly;
					},
					get fallback() {
						return o2();
					},
					get children() {
						return R(zy, {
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
				}), i), i.addEventListener("toggle", (t) => Ea(e.call.id, t.currentTarget.open)), J(i, R(B, {
					get when() {
						return Ta(e.call.id) || !!r()?.statusOnly;
					},
					get children() {
						return [R(Jf, {
							get session() {
								return e.session.id;
							},
							title: "Input",
							get hash() {
								return e.call.inRef;
							},
							lang: "json"
						}), R(B, {
							get when() {
								return e.call.outRef;
							},
							get fallback() {
								return (() => {
									var t = s2();
									return J(t, () => e.call.status === "running" ? "Running…" : "(no output)"), t;
								})();
							},
							children: (t) => R(Jf, {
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
				}), null), T(() => i.open = Ta(e.call.id) || !!r()?.statusOnly), t;
			}
		}), null), T((r) => {
			var i = !!o(), s = !!a(), c = po() === e.call.id, l = e.call.id, f = n(), p = e.depth, h = a() ? void 0 : o(), g = a() ? void 0 : `agp-${d}`, _ = u(), v = a() ? "Open this agent" : void 0;
			return i !== r.e && t.classList.toggle("open", r.e = i), s !== r.t && t.classList.toggle("deep", r.t = s), c !== r.a && t.classList.toggle("ag-jumped", r.a = c), l !== r.o && G(t, "data-agent-call", r.o = l), f !== r.i && G(t, "data-agent", r.i = f), p !== r.n && G(t, "data-depth", r.n = p), h !== r.s && G(m, "aria-expanded", r.s = h), g !== r.h && G(m, "aria-controls", r.h = g), _ !== r.r && G(m, "aria-label", r.r = _), v !== r.d && G(m, "title", r.d = v), r;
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
xf(u2), W(["click"]);
// src/web/conversation/agents/AgentsPanel.tsx
var d2 = /*#__PURE__*/ U("<span>@"), f2 = /*#__PURE__*/ U("<span>turn "), p2 = /*#__PURE__*/ U("<span class=ag-e2>"), m2 = /*#__PURE__*/ U("<span class=ag-mark>"), h2 = /*#__PURE__*/ U("<span>"), g2 = /*#__PURE__*/ U("<span> edit"), _2 = /*#__PURE__*/ U("<span class=ag-in>in "), v2 = /*#__PURE__*/ U("<span class=ag-e1><span class=ag-type></span><span class=ag-desc>"), y2 = /*#__PURE__*/ U("<button type=button class=\"ag-entry-body ag-entry-open\"data-testid=agent-entry-open>"), b2 = /*#__PURE__*/ U("<div class=ag-entry data-testid=agent-entry>"), x2 = /*#__PURE__*/ U("<div class=ag-entry-body><span class=\"ag-e2 ag-note-line\"data-testid=agent-entry-note>Steps are not recorded for this agent."), S2 = /*#__PURE__*/ U("<section class=ag-group><h3 class=ag-group-title> <span class=ag-count></span></h3><ul class=ag-list>"), C2 = /*#__PURE__*/ U("<ul class=\"ag-list ag-nested\">"), w2 = /*#__PURE__*/ U("<li>"), T2 = /*#__PURE__*/ U("<span class=ag-running-n data-testid=agents-running> running"), E2 = /*#__PURE__*/ U("<div class=fp-empty>Only the newest 1,000 agents are listed."), D2 = /*#__PURE__*/ U("<aside class=agents-panel data-testid=agents-panel aria-label=Agents><div class=ag-head><span class=ag-title>Agents</span><button type=button class=fp-btn data-testid=agents-close title=\"Close (A)\">Close"), O2 = /*#__PURE__*/ U("<div class=fp-empty>"), k2 = (e) => e.status === "running" || e.status === "waiting" ? 0 : 1;
function A2(e) {
	let t = new Set(e.map((e) => e.id)), n = new Map(e.map((e) => [e.id, {
		a: e,
		kids: []
	}])), r = [], i = (e, t) => t.a.startedAt - e.a.startedAt;
	for (let e of n.values()) {
		let i = e.a.parent && t.has(e.a.parent) ? n.get(e.a.parent) : void 0;
		i && i !== e ? i.kids.push(e) : r.push(e);
	}
	for (let e of n.values()) e.kids.sort(i);
	return r.sort((e, t) => k2(e.a) - k2(t.a) || i(e, t));
}
var j2 = (e, t = 1, n = []) => {
	for (let r of e.kids) n.push({
		a: r.a,
		depth: t
	}), j2(r, t + 1, n);
	return n;
};
function M2(e) {
	let t = () => ih(e.a), n = () => e.depth > 1 && e.a.parent ? e.session.agents.state.agents[e.a.parent]?.description : void 0, r = () => (() => {
		var t = p2();
		return J(t, R(B, {
			get when() {
				return e.a.name;
			},
			get children() {
				var t = d2();
				return t.firstChild, J(t, () => e.a.name, null), t;
			}
		}), null), J(t, () => nh(e.a).map((e) => (() => {
			var t = m2();
			return J(t, e), t;
		})()), null), J(t, R(B, {
			get when() {
				return Qm(e.a.model);
			},
			children: (e) => (() => {
				var t = h2();
				return J(t, e), t;
			})()
		}), null), J(t, R(B, {
			get when() {
				return e.a.turn !== void 0;
			},
			get children() {
				var t = f2();
				return t.firstChild, J(t, () => e.a.turn, null), t;
			}
		}), null), J(t, R(B, {
			get when() {
				return e.a.edits;
			},
			children: (e) => (() => {
				var t = g2();
				return J(t, e, t.firstChild), J(t, () => e() === 1 ? "" : "s", null), t;
			})()
		}), null), J(t, R(B, {
			get when() {
				return n();
			},
			children: (e) => (() => {
				var t = _2();
				return t.firstChild, J(t, e, null), t;
			})()
		}), null), t;
	})(), i = () => (() => {
		var n = v2(), r = n.firstChild, i = r.nextSibling;
		return J(n, R(l2, { get st() {
			return t();
		} }), r), J(r, () => e.a.type), J(i, () => e.a.description), n;
	})();
	return (() => {
		var n = b2();
		return J(n, R(B, {
			get when() {
				return !e.a.statusOnly;
			},
			get fallback() {
				return (() => {
					var e = x2(), t = e.firstChild;
					return J(e, i, t), J(e, r, t), e;
				})();
			},
			get children() {
				return [(() => {
					var n = y2();
					return n.$$click = (t) => {
						pr() && no(!1), Ka(e.a.id, t.currentTarget);
					}, J(n, i, null), J(n, r, null), T(() => G(n, "aria-label", `${e.a.type}, ${e.a.description}, ${t().status}`)), n;
				})(), R(Sy, {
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
			return r !== t.e && n.classList.toggle("status-only", t.e = r), i !== t.t && G(n, "data-agent", t.t = i), a !== t.a && G(n, "data-status", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function N2(e) {
	let t = D(() => A2(e.list));
	return R(B, {
		get when() {
			return e.list.length;
		},
		get children() {
			var n = S2(), r = n.firstChild, i = r.firstChild, a = i.nextSibling, o = r.nextSibling;
			return J(r, () => e.title, i), J(a, () => e.list.length), J(o, R(z, {
				get each() {
					return t();
				},
				children: (t) => (() => {
					var n = w2();
					return J(n, R(M2, {
						get session() {
							return e.session;
						},
						get a() {
							return t.a;
						},
						depth: 0
					}), null), J(n, R(B, {
						get when() {
							return t.kids.length;
						},
						get children() {
							var n = C2();
							return J(n, R(z, {
								get each() {
									return j2(t);
								},
								children: (t) => (() => {
									var n = w2();
									return J(n, R(M2, {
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
			})), T(() => G(n, "data-testid", e.testid)), n;
		}
	});
}
function P2(e) {
	let t = e.session.agents, n, r = () => t.state.order.map((e) => t.state.agents[e]).filter((e) => !!e), i = () => r().filter((e) => ty.has(e.status)), a = () => r().filter((e) => !ty.has(e.status));
	E(M(eo, (e) => {
		e && t.ensureList();
	}));
	let o = () => [...n.querySelectorAll(".ag-entry-open")], s = (e) => {
		if (e.key === "Escape") {
			e.preventDefault(), e.stopPropagation(), io();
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
	return R(B, {
		get when() {
			return t.on();
		},
		get children() {
			var o = D2(), c = o.firstChild, l = c.firstChild.nextSibling;
			o.$$keydown = s;
			var u = n;
			return typeof u == "function" ? q(u, o) : n = o, J(c, R(B, {
				get when() {
					return t.running();
				},
				get children() {
					var e = T2();
					return J(e, () => t.running(), e.firstChild), e;
				}
			}), l), l.$$click = () => no(!1), J(o, R(B, {
				get when() {
					return r().length;
				},
				get fallback() {
					return (() => {
						var e = O2();
						return J(e, () => t.total() ? "Loading…" : "No agents in this session."), e;
					})();
				},
				get children() {
					return [
						R(N2, {
							get session() {
								return e.session;
							},
							title: "Running",
							testid: "agents-running-group",
							get list() {
								return i();
							}
						}),
						R(N2, {
							get session() {
								return e.session;
							},
							title: "Finished",
							testid: "agents-finished-group",
							get list() {
								return a();
							}
						}),
						R(B, {
							get when() {
								return t.state.truncated;
							},
							get children() {
								return E2();
							}
						})
					];
				}
			}), null), T((e) => {
				var t = !!eo(), n = !eo(), r = !eo();
				return t !== e.e && o.classList.toggle("open", e.e = t), n !== e.t && G(o, "aria-hidden", e.t = n), r !== e.a && (o.inert = e.a = r), e;
			}, {
				e: void 0,
				t: void 0,
				a: void 0
			}), o;
		}
	});
}
function F2() {
	queueMicrotask(() => requestAnimationFrame(() => document.querySelector(".agents-panel .ag-entry-open")?.focus()));
}
W(["click", "keydown"]);
// src/web/conversation/keys.ts
var I2 = (e) => e.key === "." && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey, L2 = 1700, R2 = 2400, z2 = 84, B2 = 0, V2 = !1, H2 = 0, U2 = 0, W2 = null, G2 = 0, K2 = 0, q2 = 0, J2 = [], Y2 = () => document.documentElement.scrollHeight - window.innerHeight;
function X2(e) {
	let t = e + G2, n = Math.round(t);
	G2 = t - n, n !== 0 && (rr(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function Z2(e) {
	K2 = 0;
	let t = Math.min(.05, Math.max(.001, (e - q2) / 1e3));
	if (q2 = e, B2) {
		H2 = Math.min(L2, H2 + R2 * t);
		let e = H2 * t;
		V2 || (e = Math.min(e, U2)), U2 = Math.max(0, U2 - e), X2(B2 * e), !V2 && U2 <= 0 && (B2 = 0, H2 = 0);
	}
	if (W2 !== null) {
		let e = W2 - window.scrollY;
		X2(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(W2 - window.scrollY) < 1 && (W2 = null);
	}
	(B2 || W2 !== null) && (K2 = requestAnimationFrame(Z2));
}
function Q2() {
	K2 ||= (q2 = performance.now(), requestAnimationFrame(Z2));
}
function $2() {
	B2 = 0, V2 = !1, H2 = 0, U2 = 0, W2 = null, G2 = 0, J2.length = 0, cancelAnimationFrame(K2), K2 = 0;
}
function e4(e, t) {
	J2.includes(e) || J2.push(e), B2 === t && V2 || (H2 = 0, G2 = 0), B2 = t, V2 = !0, U2 = z2, W2 = null, Q2();
}
function t4(e) {
	let t = J2.indexOf(e);
	if (t < 0) return;
	J2.splice(t, 1);
	let n = J2.at(-1);
	n ? B2 = n === "j" ? 1 : -1 : V2 = !1;
}
function n4(e) {
	B2 = 0, V2 = !1, W2 = Math.min(Math.max(0, (W2 ?? window.scrollY) + e), Math.max(0, Y2())), Q2();
}
function r4() {
	let e = Tn();
	e && ((ra(e)?.getBoundingClientRect().top ?? 0) < ea() + 6 - 4 ? $n(e, { align: "start" }) : e > 1 && $n(e - 1, { align: "start" }));
}
function i4() {
	let e = Tn();
	e && (e >= or() ? er() : $n(e + 1, { align: "start" }));
}
var a4 = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, o4 = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function s4() {
	if (eo()) return io();
	no(!0), F2();
}
function c4(e) {
	let t = (t) => {
		if (t.isComposing || gn() || d0() || Av() || so()) return;
		if (I2(t)) {
			t.preventDefault(), Iv() && Vv();
			return;
		}
		if (yi()) {
			if (t.ctrlKey || t.metaKey || t.altKey || a4(t.target)) return;
			t.key === "w" && !t.repeat && (t.preventDefault(), ei());
			return;
		}
		if (Ba()) {
			if (t.ctrlKey || t.metaKey || t.altKey || a4(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), ei()) : t.key === "A" && !t.repeat && e.agents.on() && (t.preventDefault(), s4());
			return;
		}
		if (Y()) {
			if (t.ctrlKey || t.metaKey || t.altKey || a4(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), ei()) : t.key === "F" && !t.repeat && (t.preventDefault(), bn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), jo();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || a4(t.target) || t.key === " " && o4(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || J0(), i) {
			case "h":
			case "ArrowLeft":
				r(), $2(), r4();
				break;
			case "l":
			case "ArrowRight":
				r(), $2(), i4();
				break;
			case "j":
				r(), e4("j", 1);
				break;
			case "k":
				r(), e4("k", -1);
				break;
			case "d":
				r(), n4(window.innerHeight / 2);
				break;
			case "u":
				r(), n4(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - na() - 24);
				n4(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), $2(), $n(1, { align: "start" }));
				break;
			case "G":
				n && (r(), $2(), er());
				break;
			case "t":
				n && (r(), sn(!on()));
				break;
			case "f":
				n && (r(), $2(), nr());
				break;
			case "e":
				n && (r(), hn());
				break;
			case "w":
				n && (r(), ei());
				break;
			case "F":
				n && (r(), bn());
				break;
			case "H":
				n && (r(), ii());
				break;
			case "Enter":
				n && !t.shiftKey && !t.defaultPrevented && k0().length && !M0() && !P0(t.target) && (r(), F0());
				break;
			case "i":
				n && (r(), s0());
				break;
			case "c":
				n && Ci(e.state) && (r(), $2(), wi());
				break;
			case "m":
				n && Pv() && (r(), qv("mode", X().querySelector("[data-testid=mode-chip]") ?? void 0));
				break;
			case "M":
				n && Pv() && (r(), qv("model", X().querySelector("[data-testid=model-chip]") ?? void 0));
				break;
			case "/":
				n && (r(), jo());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && Q0(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && Q0(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && Q0(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && Q0(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "A":
				n && e.agents.on() && (r(), s4());
				break;
			case "s":
				n && e.state.sessionStatus && (r(), Nn(!Mn()));
				break;
			case "Escape": Mn() ? (r(), Nn(!1)) : xn() ? (r(), Mo()) : eo() && (r(), io());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && t4(e.key);
	}, r = () => {
		W2 = null, J0();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", $2), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", $2), () => {
		$2(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", $2), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", $2);
	};
}
// src/web/conversation/controls/ControlChips.tsx
var l4 = /*#__PURE__*/ U("<span class=ctl-spin aria-hidden=true>"), u4 = /*#__PURE__*/ U("<button type=button data-testid=mode-chip aria-haspopup=menu title=\"Permission mode (m)\"><span class=ctl-chip-text data-testid=mode-chip-text>"), d4 = /*#__PURE__*/ U("<span data-testid=mode-chip><span class=ctl-chip-text>"), f4 = /*#__PURE__*/ U("<span class=ctl-wait data-testid=effort-waiting title=\"Applies when Claude is idle\">"), p4 = /*#__PURE__*/ U("<span class=ctl-think data-testid=thinking-mark title=\"Thinking on\">"), m4 = /*#__PURE__*/ U("<button type=button class=\"ctl-chip model-chip\"data-testid=model-chip aria-haspopup=menu title=\"Model, effort and thinking (M)\"><span class=ctl-chip-text data-testid=model-chip-text>"), h4 = /*#__PURE__*/ U("<button type=button data-testid=mode-badge aria-haspopup=menu><span class=ctl-badge-dot>");
function g4(e) {
	return H(() => {
		let t = e.size;
		switch (e.mode) {
			case "plan": return R(Dc, { size: t });
			case "acceptEdits": return R(kc, { size: t });
			case "auto": return R(Ac, { size: t });
			case "bypassPermissions": return R(jc, { size: t });
			default: return R(Oc, { size: t });
		}
	});
}
var _4 = () => gv.mode?.from ?? Nv().mode.value, v4 = (e) => e.preventDefault(), y4 = (e, t) => {
	Ev()?.kind === e ? Dv(null) : qv(e, t);
};
function b4(e) {
	let t = () => iv[_4()], n = (t) => e.short ? iv[t].short : iv[t].name, r = () => gv.mode ? `${n(gv.mode.from)} → ${n(gv.mode.to)}` : n(_4()), i = () => Nv().mode.switchable === "no";
	return R(B, {
		get when() {
			return !i();
		},
		get fallback() {
			return (() => {
				var e = d4(), n = e.firstChild;
				return J(e, R(g4, { get mode() {
					return _4();
				} }), n), J(n, r), T((n) => {
					var r = `ctl-chip mode-chip fixed ${t().cls}`, i = _4(), a = ov.no;
					return r !== n.e && tt(e, n.e = r), i !== n.t && G(e, "data-mode", n.t = i), a !== n.a && G(e, "title", n.a = a), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), e;
			})();
		},
		get children() {
			var e = u4(), n = e.firstChild;
			return e.$$click = (e) => y4("mode", e.currentTarget), e.$$mousedown = v4, e.$$pointerdown = v4, J(e, R(g4, { get mode() {
				return _4();
			} }), n), J(n, r), J(e, R(B, {
				get when() {
					return gv.mode;
				},
				get fallback() {
					return R(Mc, {});
				},
				get children() {
					return l4();
				}
			}), null), T((n) => {
				var r = `ctl-chip mode-chip ${t().cls}`, i = !!gv.mode, a = _4(), o = Ev()?.kind === "mode", s = gv.mode ? "true" : void 0, c = `Permission mode: ${gv.mode ? `switching from ${iv[gv.mode.from].name} to ${iv[gv.mode.to].name}` : t().name}`;
				return r !== n.e && tt(e, n.e = r), i !== n.t && e.classList.toggle("busy", n.t = i), a !== n.a && G(e, "data-mode", n.a = a), o !== n.o && G(e, "aria-expanded", n.o = o), s !== n.i && G(e, "aria-busy", n.i = s), c !== n.n && G(e, "aria-label", n.n = c), n;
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
function x4() {
	let e = () => Nv(), t = () => !!e().effort.pending && e().effort.pending !== cv(e().effort.value), n = () => gv.model !== void 0 || gv.effort !== void 0 || gv.thinking !== void 0;
	return (() => {
		var r = m4(), i = r.firstChild;
		return r.$$click = (e) => y4("model", e.currentTarget), r.$$mousedown = v4, r.$$pointerdown = v4, J(i, () => lv(e())), J(r, R(B, {
			get when() {
				return t();
			},
			get children() {
				var e = f4();
				return J(e, R(Nc, {})), e;
			}
		}), null), J(r, R(B, {
			get when() {
				return e().thinking?.value;
			},
			get children() {
				var e = p4();
				return J(e, R(Fc, {})), e;
			}
		}), null), J(r, R(B, {
			get when() {
				return n();
			},
			get fallback() {
				return R(Mc, {});
			},
			get children() {
				return l4();
			}
		}), null), T((i) => {
			var a = !!n(), o = Ev()?.kind === "model", s = n() ? "true" : void 0, c = `Model settings: ${lv(e())}${t() ? ", effort change waiting for Claude to be idle" : ""}${e().thinking?.value ? ", thinking on" : ""}`;
			return a !== i.e && r.classList.toggle("busy", i.e = a), o !== i.t && G(r, "aria-expanded", i.t = o), s !== i.a && G(r, "aria-busy", i.a = s), c !== i.o && G(r, "aria-label", i.o = c), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
function S4() {
	let e = () => iv[_4()];
	return (() => {
		var t = h4(), n = t.firstChild;
		return t.$$click = (e) => y4("mode", e.currentTarget), t.$$mousedown = v4, t.$$pointerdown = v4, J(n, R(g4, {
			get mode() {
				return _4();
			},
			size: 14
		})), T((n) => {
			var r = `ctl-badge ${e().cls}`, i = !!gv.mode, a = _4(), o = Nv().mode.switchable === "no", s = `Permission mode: ${e().name}`;
			return r !== n.e && tt(t, n.e = r), i !== n.t && t.classList.toggle("busy", n.t = i), a !== n.a && G(t, "data-mode", n.a = a), o !== n.o && (t.disabled = n.o = o), s !== n.i && G(t, "aria-label", n.i = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), t;
	})();
}
W([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/StopButton.tsx
var C4 = /*#__PURE__*/ U("<button type=button class=ctl-stop-round data-testid=composer-stop><span class=ctl-stop-dot>"), w4 = /*#__PURE__*/ U("<kbd>"), T4 = /*#__PURE__*/ U("<button type=button class=\"btn btn-text composer-btn composer-stop\"data-testid=composer-stop><span>"), E4 = (e) => e ? "⌘." : "Ctrl+.";
function D4(e) {
	let t = (e) => e.preventDefault();
	return R(B, {
		get when() {
			return Iv();
		},
		get children() {
			return R(B, {
				get when() {
					return e.phone;
				},
				get fallback() {
					return (() => {
						var n = T4(), r = n.firstChild;
						return n.$$click = () => void Vv(), n.$$mousedown = t, J(n, R(Ec, {}), r), J(r, () => wv() ? "Stopping…" : "Stop"), J(n, R(B, {
							get when() {
								return !wv();
							},
							get children() {
								var t = w4();
								return J(t, () => E4(e.isMac)), t;
							}
						}), null), T((t) => {
							var r = wv(), i = wv() ? "true" : void 0, a = `Stop Claude's turn (${E4(e.isMac)}). A subagent Claude is waiting for stops with it; background agents keep running.`;
							return r !== t.e && (n.disabled = t.e = r), i !== t.t && G(n, "aria-busy", t.t = i), a !== t.a && G(n, "title", t.a = a), t;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), n;
					})();
				},
				get children() {
					var e = C4(), n = e.firstChild;
					return e.$$click = () => void Vv(), e.$$mousedown = t, e.$$pointerdown = t, J(n, R(Ec, { size: 14 })), T((t) => {
						var n = wv(), r = wv() ? "true" : void 0, i = wv() ? "Stopping…" : "Stop Claude's turn";
						return n !== t.e && (e.disabled = t.e = n), r !== t.t && G(e, "aria-busy", t.t = r), i !== t.a && G(e, "aria-label", t.a = i), t;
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
W([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/controls/Surface.tsx
var O4 = /*#__PURE__*/ U("<div class=ctl-backdrop data-testid=ctl-backdrop>"), k4 = /*#__PURE__*/ U("<div role=menu tabindex=-1>"), A4 = !1, j4 = () => X().querySelector(".composer textarea");
function M4(e, t) {
	A4 ? (A4 = !1, s0()) : P4(e, t)?.focus();
}
var N4 = (e) => [...e.querySelectorAll("[data-item]")];
function P4(e, t) {
	return t?.isConnected ? t : X().querySelector(e === "mode" ? "[data-testid=mode-chip],[data-testid=mode-badge]" : "[data-testid=model-chip]");
}
function F4(e) {
	let t, n = Ev()?.anchor, r = (t) => {
		Jv(), (t || A4) && M4(e.kind, n);
	}, i = () => {
		if (pr() || !n?.isConnected) return;
		let r = e.composer.getBoundingClientRect(), i = n.getBoundingClientRect(), a = t.offsetWidth;
		t.style.bottom = `${Math.round(r.bottom - i.top + 6)}px`, t.style.left = `${Math.round(Math.max(8 - r.left, Math.min(i.left - r.left, window.innerWidth - 8 - a - r.left)))}px`;
	};
	if (pr()) {
		let e = j4();
		A4 = !!e && document.activeElement === e, A4 && e.blur();
	} else A4 = !1;
	N(() => {
		i();
		let e = N4(t);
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
		let n = N4(t), i = n.indexOf(document.activeElement), a = (t) => {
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
	return [R(B, {
		get when() {
			return pr();
		},
		get children() {
			var e = O4();
			return e.$$click = () => r(!1), e;
		}
	}), (() => {
		var n = k4();
		n.$$keydown = a;
		var r = t;
		return typeof r == "function" ? q(r, n) : t = n, J(n, () => e.children), T((t) => {
			var r = `ctl-pop ctl-pop-${e.kind}`, i = e.label, a = `${e.kind}-picker`;
			return r !== t.e && tt(n, t.e = r), i !== t.t && G(n, "aria-label", t.t = i), a !== t.a && G(n, "data-testid", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})()];
}
W(["click", "keydown"]);
// src/web/conversation/controls/ModePicker.tsx
var I4 = /*#__PURE__*/ U("<span class=ctl-opt-check>"), L4 = /*#__PURE__*/ U("<button type=button role=menuitemradio data-item><span class=ctl-opt-icon></span><span class=ctl-opt-text><span class=ctl-opt-name></span><span class=ctl-opt-desc>"), R4 = /*#__PURE__*/ U("<span class=ctl-opt-reason data-testid=mode-opt-reason>"), z4 = /*#__PURE__*/ U("<div class=ctl-group-title>Permission mode"), B4 = /*#__PURE__*/ U("<div class=ctl-group-title data-testid=mode-unseen>Not seen in this session"), V4 = /*#__PURE__*/ U("<span class=ctl-confirm-session>"), H4 = /*#__PURE__*/ U("<div class=ctl-confirm-backdrop data-testid=mode-confirm-backdrop><div class=ctl-confirm role=alertdialog aria-modal=true aria-labelledby=ctl-confirm-title aria-describedby=ctl-confirm-body data-testid=mode-confirm><h2 id=ctl-confirm-title> Switch to <!>?</h2><p id=ctl-confirm-body></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=mode-confirm-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok\"data-testid=mode-confirm-ok>Switch to ");
function U4(e) {
	let t = () => Nv(), n = () => sv(t(), e.mode, !!gv.mode), r = () => iv[e.mode], i = () => t().mode.value === e.mode, a = `mode-opt-desc-${e.mode}`;
	return (() => {
		var t = L4(), o = t.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling;
		return t.$$click = () => {
			n().disabled || e.pick(e.mode);
		}, G(t, "aria-describedby", a), J(o, R(g4, {
			get mode() {
				return e.mode;
			},
			size: 14
		})), G(s, "id", a), J(c, () => r().name), J(l, () => r().desc), J(s, R(B, {
			get when() {
				return n().reason ?? (e.unseen ? ov.unseen : void 0);
			},
			children: (e) => (() => {
				var t = R4();
				return J(t, e), t;
			})()
		}), null), J(t, R(B, {
			get when() {
				return i();
			},
			get children() {
				var e = I4();
				return J(e, R(Pc, {})), e;
			}
		}), null), T((a) => {
			var o = `ctl-opt ${r().cls}`, s = !!n().disabled, c = !!i(), l = `mode-opt-${e.mode}`, u = i() ? "true" : "false", d = n().disabled ? "true" : void 0;
			return o !== a.e && tt(t, a.e = o), s !== a.t && t.classList.toggle("off", a.t = s), c !== a.a && t.classList.toggle("on", a.a = c), l !== a.o && G(t, "data-testid", a.o = l), u !== a.i && G(t, "aria-checked", a.i = u), d !== a.n && G(t, "aria-disabled", a.n = d), a;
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
function W4() {
	let e = () => Nv(), t = () => av.filter((t) => e().mode.offered.includes(t) || t === e().mode.value), n = () => av.filter((e) => !t().includes(e)), r = Ev()?.anchor, i = (t) => {
		t === e().mode.value ? (Jv(), M4("mode", r)) : nv(t) ? (Jv(), kv(t)) : (Jv(), M4("mode", r), Uv(t));
	};
	return [
		z4(),
		R(z, {
			get each() {
				return t();
			},
			children: (e) => R(U4, {
				mode: e,
				pick: i
			})
		}),
		R(B, {
			get when() {
				return n().length;
			},
			get children() {
				return [B4(), R(z, {
					get each() {
						return n();
					},
					children: (e) => R(U4, {
						mode: e,
						unseen: !0,
						pick: i
					})
				})];
			}
		})
	];
}
var G4 = {
	bypassPermissions: "Claude will run every tool (commands, edits, network) without asking, until you switch back.",
	auto: "Claude will decide by itself which actions are safe to run without asking."
};
function K4(e) {
	let t = Ov(), n = iv[t], r, i, a = (e) => {
		kv(null), M4("mode"), e && Uv(t, !0);
	};
	N(() => r.focus());
	let o = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), a(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === r ? i : r).focus());
	};
	return P(() => {
		Ov() === t && kv(null);
	}), R(bt, {
		get mount() {
			return X();
		},
		get children() {
			var s = H4(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling;
			d.nextSibling;
			var f = l.nextSibling, p = f.nextSibling.firstChild, m = p.nextSibling;
			m.firstChild, s.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), a(!1));
			}, c.$$keydown = o, c.classList.toggle("danger", t === "bypassPermissions"), J(l, R(g4, {
				mode: t,
				size: 16
			}), u), J(l, () => n.name.toLowerCase(), d), J(f, R(B, {
				get when() {
					return e.title;
				},
				get children() {
					var t = V4();
					return J(t, () => e.title), t;
				}
			}), null), J(f, () => G4[t], null), p.$$click = () => a(!1);
			var h = r;
			typeof h == "function" ? q(h, p) : r = p, m.$$click = () => a(!0);
			var g = i;
			return typeof g == "function" ? q(g, m) : i = m, m.classList.toggle("danger", t === "bypassPermissions"), J(m, () => n.short, null), T(() => tt(l, n.cls)), s;
		}
	});
}
W([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/controls/ModelPicker.tsx
var q4 = /*#__PURE__*/ U("<span class=ctl-opt-desc>"), J4 = /*#__PURE__*/ U("<span class=ctl-opt-reason>"), Y4 = /*#__PURE__*/ U("<span class=ctl-spin aria-hidden=true>"), X4 = /*#__PURE__*/ U("<button type=button role=menuitemradio data-item class=ctl-opt><span class=ctl-opt-text><span class=ctl-opt-name>"), Z4 = /*#__PURE__*/ U("<span class=ctl-opt-check>"), Q4 = /*#__PURE__*/ U("<div class=ctl-group-title id=ctl-g-model>Model"), $4 = /*#__PURE__*/ U("<div role=group aria-labelledby=ctl-g-model data-testid=model-group>"), e3 = /*#__PURE__*/ U("<span class=ctl-group-note> · now "), t3 = /*#__PURE__*/ U("<div class=ctl-group-title id=ctl-g-effort>Effort"), n3 = /*#__PURE__*/ U("<div role=group aria-labelledby=ctl-g-effort data-testid=effort-group>"), r3 = /*#__PURE__*/ U("<div class=ctl-foot data-testid=model-default-note>"), i3 = /*#__PURE__*/ U("<span class=ctl-group-note data-testid=effort-queued> · <!> → <!> <!> applies when Claude is idle"), a3 = /*#__PURE__*/ U("<div class=ctl-group-title>Thinking"), o3 = /*#__PURE__*/ U("<span class=ctl-opt-reason data-testid=thinking-locked>"), s3 = /*#__PURE__*/ U("<button type=button role=switch data-item class=\"ctl-opt ctl-switch\"data-testid=thinking-switch><span class=ctl-opt-text><span class=ctl-opt-name>Thinking "), c3 = /*#__PURE__*/ U("<span class=\"sw-track ctl-sw\"><span class=sw-thumb>");
function l3(e) {
	return (() => {
		var t = X4(), n = t.firstChild, r = n.firstChild;
		return t.$$click = () => {
			e.disabled || e.onPick();
		}, J(r, () => e.label), J(n, R(B, {
			get when() {
				return e.sub;
			},
			get children() {
				var t = q4();
				return J(t, () => e.sub), t;
			}
		}), null), J(n, R(B, {
			get when() {
				return e.reason;
			},
			get children() {
				var t = J4();
				return J(t, () => e.reason), t;
			}
		}), null), J(t, R(B, {
			get when() {
				return e.busy;
			},
			get fallback() {
				return R(B, {
					get when() {
						return e.checked;
					},
					get children() {
						var e = Z4();
						return J(e, R(Pc, {})), e;
					}
				});
			},
			get children() {
				return Y4();
			}
		}), null), T((n) => {
			var r = !!e.disabled, i = !!e.checked, a = e.testid, o = e.checked ? "true" : "false", s = e.disabled ? "true" : void 0, c = e.busy ? "true" : void 0;
			return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && t.classList.toggle("on", n.t = i), a !== n.a && G(t, "data-testid", n.a = a), o !== n.o && G(t, "aria-checked", n.o = o), s !== n.i && G(t, "aria-disabled", n.i = s), c !== n.n && G(t, "aria-busy", n.n = c), n;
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
function u3() {
	let e = () => Nv(), t = () => e().effort.pending && e().effort.pending !== cv(e().effort.value) ? e().effort.pending : void 0, n = () => typeof e().effort.value == "number";
	return [
		Q4(),
		(() => {
			var t = $4();
			return J(t, R(z, {
				get each() {
					return e().model.options;
				},
				children: (t) => R(l3, {
					testid: `model-opt-${t}`,
					label: t,
					get sub() {
						return H(() => e().model.value === t)() ? e().model.id : void 0;
					},
					get checked() {
						return e().model.value === t;
					},
					get disabled() {
						return e().model.locked || gv.model !== void 0;
					},
					get reason() {
						return H(() => !!e().model.locked)() ? ov.locked : void 0;
					},
					get busy() {
						return gv.model === t;
					},
					onPick: () => {
						t !== e().model.value && Wv(t);
					}
				})
			})), t;
		})(),
		(() => {
			var r = t3();
			return r.firstChild, J(r, R(B, {
				get when() {
					return n();
				},
				get children() {
					var t = e3();
					return t.firstChild, J(t, () => String(e().effort.value), null), t;
				}
			}), null), J(r, R(B, {
				get when() {
					return t();
				},
				children: (t) => (() => {
					var n = i3(), r = n.firstChild.nextSibling, i = r.nextSibling.nextSibling, a = i.nextSibling.nextSibling;
					return a.nextSibling, J(n, () => cv(e().effort.value) || "—", r), J(n, t, i), J(n, R(Nc, {}), a), n;
				})()
			}), null), r;
		})(),
		(() => {
			var n = n3();
			return J(n, R(z, {
				get each() {
					return e().effort.levels;
				},
				children: (n) => R(l3, {
					testid: `effort-opt-${n}`,
					label: n,
					get checked() {
						return e().effort.value === n;
					},
					get disabled() {
						return gv.effort !== void 0;
					},
					get busy() {
						return gv.effort === n;
					},
					onPick: () => {
						(n !== e().effort.value || t()) && Gv(n);
					}
				})
			})), n;
		})(),
		R(B, {
			get when() {
				return e().thinking;
			},
			children: (e) => [a3(), (() => {
				var t = s3(), n = t.firstChild, r = n.firstChild;
				return r.firstChild, t.$$click = () => {
					!e().locked && gv.thinking === void 0 && Kv(!e().value);
				}, J(r, () => e().value ? "on" : "off", null), J(n, R(B, {
					get when() {
						return e().locked;
					},
					get children() {
						var e = o3();
						return J(e, () => ov.locked), e;
					}
				}), null), J(t, R(B, {
					get when() {
						return gv.thinking !== void 0;
					},
					get fallback() {
						return (() => {
							var t = c3();
							return T(() => t.classList.toggle("on", !!e().value)), t;
						})();
					},
					get children() {
						return Y4();
					}
				}), null), T((n) => {
					var r = !!e().locked, i = e().value ? "true" : "false", a = e().locked || gv.thinking !== void 0 ? "true" : void 0, o = gv.thinking === void 0 ? void 0 : "true";
					return r !== n.e && t.classList.toggle("off", n.e = r), i !== n.t && G(t, "aria-checked", n.t = i), a !== n.a && G(t, "aria-disabled", n.a = a), o !== n.o && G(t, "aria-busy", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()]
		}),
		(() => {
			var e = r3();
			return J(e, uv), e;
		})()
	];
}
W(["click"]);
function d3(e, t, n = 50) {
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
function f3(e) {
	switch (e.source) {
		case "builtin": return "";
		case "plugin": return e.plugin || "plugin";
		case "mcp": return "MCP";
		default: return "user";
	}
}
function p3(e) {
	let t = /^\/([^\s/]+)(?:\s|$)/.exec(e);
	return t ? t[1] : null;
}
function m3(e, t = Date.now) {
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
function h3(e, t) {
	if (!t) return [];
	let n = e.toLowerCase(), r = t.toLowerCase(), i = n.indexOf(r);
	if (i >= 0) return Array.from({ length: r.length }, (e, t) => i + t);
	let a = [], o = 0;
	for (let e = 0; e < n.length && o < r.length; e++) n[e] === r[o] && (a.push(e), o++);
	return o === r.length ? a : null;
}
function g3(e, t = !1) {
	let n = e.replace(/\/+$/, ""), r = n.lastIndexOf("/");
	return {
		name: n.slice(r + 1) + (t ? "/" : ""),
		dir: r >= 0 ? n.slice(0, r + 1) : ""
	};
}
function _3(e, t, n = !1) {
	let { name: r, dir: i } = g3(e, n), a = t.replace(/^"/, ""), o = h3(r.replace(/\/$/, ""), a);
	if (o) return {
		name: r,
		dir: i,
		nameMarks: o,
		dirMarks: []
	};
	let s = h3(i + r.replace(/\/$/, ""), a) ?? [];
	return {
		name: r,
		dir: i,
		nameMarks: s.filter((e) => e >= i.length).map((e) => e - i.length),
		dirMarks: s.filter((e) => e < i.length)
	};
}
// src/web/conversation/complete/insert.ts
function v3(e, t = !1, n = !1) {
	let r = t && !e.endsWith("/") ? `${e}/` : e;
	return /[\s"']/.test(r) ? n ? `@"${r}` : `@"${r}"` : `@${r}`;
}
function y3(e, t, n, r, i = !0) {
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
var b3 = (e, t, n) => y3(e, 0, t, `/${n}`);
function x3(e, t, n, r, i) {
	return i ? y3(e, t, n, v3(r, !0, !0), !1) : y3(e, t, n, v3(r));
}
// src/web/conversation/complete/command-source.ts
function S3(e) {
	return {
		kind: "command",
		passive: !1,
		label: "Commands",
		query: (t, n) => {
			e.ensure(n);
		},
		rows: (t) => d3(e.list(), t.query).map((e) => ({
			kind: "command",
			c: e
		})),
		open: (t) => d3(e.list(), t.query, 1).length > 0,
		insert: (e, t, n) => b3(e, t.to, n.c.name),
		announce: (e) => `${e} command${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var C3 = 3e4;
function w3(e) {
	let t = e.now ?? Date.now, [n, r] = C(null), [i, a] = C(-1e400), o, s, c = 0, l = 0, u = () => t() - i() < C3;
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
var T3 = /\s/, E3 = /[\p{L}\p{N}_$]/u, D3 = /[./-]/;
function O3(e, t) {
	if (t < 0 || t > e.length) return null;
	if (e.startsWith("/")) {
		let n = e.slice(0, t);
		if (/^\/\S*$/.test(n)) {
			let r = t;
			for (; r < e.length && !T3.test(e[r]);) r++;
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
		if (r > 0 && !T3.test(e[r - 1])) continue;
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
	for (; r > 0 && !T3.test(e[r - 1]);) r--;
	if (e[r] !== "@" || r === t) return null;
	let i = e.slice(r + 1, t);
	if (i.startsWith("\"")) return null;
	let a = t;
	for (; a < e.length && !T3.test(e[a]);) a++;
	return {
		kind: "file",
		query: i,
		from: r,
		to: a
	};
}
function k3(e, t) {
	let n = O3(e, t);
	if (n || t < 0 || t > e.length) return n;
	let r = t;
	for (; r > 0 && !T3.test(e[r - 1]);) r--;
	if (r < t && e[r] === "@") return null;
	if (r < t && e[r] === "/") {
		let n = t;
		for (; n < e.length && !T3.test(e[n]);) n++;
		if (/\S/.test(e.slice(0, r)) && !e.slice(r + 1, n).includes("/")) return {
			kind: "skill",
			query: e.slice(r + 1, t),
			from: r,
			to: n
		};
	}
	return M3(e, t);
}
function A3(e, t) {
	if (t <= 0) return "";
	let n = e.charCodeAt(t - 1);
	return n >= 56320 && n <= 57343 && t >= 2 ? String.fromCodePoint(e.codePointAt(t - 2)) : e[t - 1];
}
var j3 = (e, t) => t < e.length ? String.fromCodePoint(e.codePointAt(t)) : "";
function M3(e, t) {
	let n = t;
	for (; n < e.length && D3.test(e[n]);) n++;
	if (E3.test(j3(e, n))) return null;
	let r = t, i = t;
	for (let t = A3(e, r); t && (E3.test(t) || D3.test(t)); t = A3(e, r)) r -= t.length, E3.test(t) && (i = r);
	let a = e.slice(i, t);
	return [...a].length < 3 ? null : {
		kind: "word",
		query: a,
		from: i,
		to: t
	};
}
var N3 = (e, t) => !!e && !!t && e.kind === t.kind && e.from === t.from;
// src/web/conversation/complete/file-source.ts
function P3(e) {
	let t = w3({ transport: e }), n = null, r = (e) => {
		let n = t.result();
		if (!n) return [];
		if (e === n.q || !e.startsWith(n.q)) return n.items;
		let r = n.items.filter((t) => h3(t.path, e));
		return r.length ? r : n.items;
	};
	return {
		kind: "file",
		passive: !1,
		label: "Files",
		empty: "No files match",
		query(e, r) {
			let i = r ? null : n;
			n = e, N3(i, e) || t.clear(), i && i.query === e.query && i.from === e.from || t.query(e.query);
		},
		rows: (e) => r(e.query).map((e) => ({
			kind: "file",
			item: e
		})),
		open: () => !!t.result() && !t.unavailable(),
		insert(e, t, n) {
			let { item: r } = n;
			return x3(e, t.from, t.to, r.path, r.dir);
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
function F3(e, t, n, r) {
	return e === "Escape" ? "close" : n && !r ? e === "Tab" && !t ? "next" : null : e === "ArrowDown" ? "next" : e === "ArrowUp" ? "prev" : e === "Enter" ? t ? null : "choose" : e === "Tab" ? n ? t ? "prev" : "next" : t ? null : "choose" : null;
}
// src/web/conversation/complete/source.ts
var I3 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
// src/web/conversation/complete/skill-source.ts
function L3(e) {
	let t = (t) => {
		let n = t.toLowerCase();
		return d3(e.list().filter((e) => e.source !== "builtin" && e.name.toLowerCase().includes(n)), t);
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
		insert: (e, t, n) => y3(e, t.from, t.to, `/${n.c.name}`),
		announce: (e) => `${e} skill${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset: () => e.reset()
	};
}
var R3 = /[_$./-]/, z3 = /\p{Lu}/u;
function B3(e) {
	let t = new Intl.Collator();
	return e.map((e) => {
		let t = [];
		for (let n = 1; n < e.length; n++) !R3.test(e[n]) && (R3.test(e[n - 1]) || z3.test(e[n])) && t.push(n);
		return {
			word: e,
			lower: e.toLowerCase(),
			parts: t
		};
	}).sort((e, n) => e.word.length - n.word.length || t.compare(e.word, n.word));
}
var V3 = (e, t) => Array.from({ length: t }, (t, n) => e + n);
function H3(e, t) {
	if (e[0] !== t[0]) return null;
	let n = [0];
	for (let r = 1, i = 1; r < t.length; r++, i++) {
		if (i = e.indexOf(t[r], i), i < 0) return null;
		n.push(i);
	}
	return n;
}
function U3(e, t, n = 10) {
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
				marks: V3(0, r.length)
			}), a.length === n) break;
			continue;
		}
		if (o.length === n) continue;
		let e = i.parts.find((e) => i.lower.startsWith(r, e));
		if (e !== void 0) {
			o.push({
				word: i.word,
				marks: V3(e, r.length)
			});
			continue;
		}
		if (s.length === n) continue;
		let l = i.lower.indexOf(r);
		if (l >= 0) {
			s.push({
				word: i.word,
				marks: V3(l, r.length)
			});
			continue;
		}
		if (c.length === n) continue;
		let u = H3(i.lower, r);
		u && c.push({
			word: i.word,
			marks: u
		});
	}
	return i.flat().slice(0, n);
}
function W3(e, t = Date.now) {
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
				i = e.headers.get("etag") ?? (n.rev ? `"${n.rev}"` : ""), r(B3(Array.isArray(n.words) ? n.words : []));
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
			rows: U3(t, e.query).map((e) => ({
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
		insert: (e, t, n) => y3(e, t.from, t.to, n.word, !1),
		announce: (e) => `${e} word${e === 1 ? "" : "s"}`,
		cancel: () => {},
		reset() {
			f++, i = "", a = -1e400, o = -1e400, s = !1, c = !1, l = !1, u = 0, d = 0, r([]);
		}
	};
}
// src/web/conversation/complete/state.ts
var G3, K3 = m3(() => G3), q3 = W3(() => G3), J3 = {
	command: S3(K3),
	file: P3(() => G3),
	skill: L3(K3),
	word: q3
}, Y3 = (e) => e ? J3[e.kind] : void 0, X3 = () => {
	for (let e of Object.values(J3)) e.cancel();
}, Z3 = 8, [Q3, $3] = C(null), [e6, t6] = C(null), [n6, r6] = C(0), i6 = !1;
function a6(e) {
	i6 = !0, r6(e);
}
var o6 = () => !1;
function s6(e, t = () => !1) {
	G3 = e, o6 = t;
}
function c6() {
	if (u6()) for (let e of Object.values(J3)) e.focus?.();
}
var l6 = () => q3.changed(), u6 = () => Pv(), { rows: d6, open: f6 } = x(() => {
	let e = D(() => {
		let e = Q3(), t = e && u6() ? Y3(e)?.rows(e) ?? [] : [];
		return e?.kind === "word" && o6() ? t.slice(0, Z3) : t;
	}), t = D(() => {
		let e = Q3();
		return !e || !u6() || N3(e, e6()) ? !1 : !!Y3(e)?.open(e);
	});
	return w((t) => {
		let n = e(), r = Q3();
		return j(() => {
			let e = n6(), i = e >= 0 ? t.rows[e] : void 0;
			if (!i6 || !i || !r || !t.w || !N3(r, t.w) || r.query !== t.w.query) return;
			let a = n.findIndex((e) => I3(e) === I3(i));
			a < 0 && (i6 = !1), a !== e && r6(a >= 0 ? a : h6() ? -1 : 0);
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
}), p6 = f6, m6 = () => Q3()?.kind ?? null;
function h6() {
	return !!Y3(Q3())?.passive;
}
var g6 = () => Y3(Q3())?.label, _6 = () => Y3(Q3())?.empty, v6 = () => {
	let e = Q3();
	return e ? Y3(e)?.foot?.(e) : void 0;
}, y6 = () => Q3()?.kind === "file" ? Q3().query : "", b6 = () => n6() >= 0 && n6() < d6().length, x6 = () => f6() && (!h6() || b6()) ? n6() : void 0, S6 = () => h6() && !b6();
function C6(e, t) {
	let n = t === null || !u6() ? null : k3(e, t), r = Y3(n), i = r ? n : null, a = Q3();
	!i || !r ? (A(() => {
		$3(null), t6(null);
	}), X3()) : (A(() => {
		N3(i, e6()) || t6(null), (!a || a.kind !== i.kind || a.query !== i.query || r.passive && a.from !== i.from) && (i6 = !1, r6(r.passive ? -1 : 0)), $3(i);
	}), N3(i, e6()) || r.query(i, !a || a.kind !== i.kind));
}
function w6(e) {
	if (!u6()) return null;
	let t = p3(e);
	if (!t) return e.startsWith("/") && !/^\/\s/.test(e) && e.length > 1 ? (K3.ensure(), K3.loaded() ? { name: e.slice(1).split(/\s/)[0] } : null) : null;
	K3.ensure();
	let n = K3.find(t);
	return n ? {
		name: t,
		entry: n
	} : K3.loaded() ? { name: t } : null;
}
function T6(e) {
	let t = d6().length;
	t && (i6 = !0, r6((n) => n < 0 ? e > 0 ? 0 : t - 1 : (n + e + t) % t));
}
function E6() {
	t6(Q3()), X3();
}
function D6(e, t) {
	if (!f6()) return null;
	let n = F3(e, t, h6(), b6());
	return n === "next" || n === "prev" ? T6(n === "next" ? 1 : -1) : n === "close" && E6(), n;
}
function O6(e, t = n6()) {
	let n = Q3(), r = d6()[t];
	if (n && r) return Y3(n)?.insert(e, n, r);
}
function k6() {
	return f6() ? Y3(Q3())?.announce(d6().length) ?? "" : "";
}
function A6() {
	A(() => {
		$3(null), t6(null), r6(0);
	}), i6 = !1;
	for (let e of Object.values(J3)) e.reset();
	K3.reset(), G3 = void 0;
}
Xv(A6);
// src/web/conversation/complete/CompleteList.tsx
var j6 = /*#__PURE__*/ U("<b class=cl-mark>"), M6 = /*#__PURE__*/ U("<span class=cl-name data-testid=cl-name>"), N6 = /*#__PURE__*/ U("<span class=cl-dir data-testid=cl-dir><bdi>"), P6 = /*#__PURE__*/ U("<span class=\"cl-tag cl-edited\"data-testid=cl-edited>edited"), F6 = /*#__PURE__*/ U("<span class=cl-name data-testid=cl-name>/"), I6 = /*#__PURE__*/ U("<span class=cl-desc data-testid=cl-desc>"), L6 = /*#__PURE__*/ U("<span class=cl-tag data-testid=cl-source>"), R6 = /*#__PURE__*/ U("<div id=cl-list class=cl-list role=listbox data-testid=complete-list>"), z6 = /*#__PURE__*/ U("<div role=option class=cl-row data-testid=complete-row>"), B6 = /*#__PURE__*/ U("<div class=cl-empty data-testid=complete-empty>"), V6 = /*#__PURE__*/ U("<div class=cl-foot data-testid=complete-truncated>"), H6 = /*#__PURE__*/ U("<div class=sr-only aria-live=polite data-testid=complete-live>"), U6 = "cl-list", W6 = (e) => `cl-opt-${e}`, G6 = {
	desktop: 32,
	phone: 44
}, K6 = {
	desktop: 8,
	phone: 4.5
}, q6 = 640;
function J6(e) {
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
	return R(z, {
		get each() {
			return t();
		},
		children: (e) => e.m ? (() => {
			var t = j6();
			return J(t, () => e.t), t;
		})() : H(() => e.t)
	});
}
function Y6(e) {
	let t = () => _3(e.item.path, y6(), e.item.dir);
	return [
		(() => {
			var e = M6();
			return J(e, R(J6, {
				get text() {
					return t().name;
				},
				get at() {
					return t().nameMarks;
				}
			})), e;
		})(),
		R(B, {
			get when() {
				return t().dir;
			},
			get children() {
				var e = N6();
				return J(e.firstChild, R(J6, {
					get text() {
						return t().dir;
					},
					get at() {
						return t().dirMarks;
					}
				})), e;
			}
		}),
		R(B, {
			get when() {
				return e.item.edited;
			},
			get children() {
				return P6();
			}
		})
	];
}
var X6 = (e) => e.kind === "command" ? e.c.name : e.kind === "file" ? e.item.path : e.word;
function Z6(e) {
	if (e.kind === "word") return e.word;
	if (e.kind === "command") return `/${e.c.name}, ${e.c.description}${f3(e.c) ? `, ${f3(e.c)}` : ""}`;
	let { path: t, dir: n, edited: r } = e.item;
	return `${t}${n ? "/" : ""}${n ? ", folder" : ""}${r ? ", edited" : ""}`;
}
function Q6(e) {
	let t = e.row;
	return t.kind === "word" ? (() => {
		var e = M6();
		return J(e, R(J6, {
			get text() {
				return t.word;
			},
			get at() {
				return t.marks;
			}
		})), e;
	})() : t.kind === "file" ? R(Y6, { get item() {
		return t.item;
	} }) : [
		(() => {
			var e = F6();
			return e.firstChild, J(e, () => t.c.name, null), e;
		})(),
		(() => {
			var e = I6();
			return J(e, () => t.c.description), e;
		})(),
		R(B, {
			get when() {
				return f3(t.c);
			},
			get children() {
				var e = L6();
				return J(e, () => f3(t.c)), e;
			}
		})
	];
}
function $6(e) {
	let t, n = () => e.phone ? "phone" : "desktop", r = () => {
		let r = e.field();
		if (!t || !r) return;
		let i = e.composer.getBoundingClientRect(), a = r.getBoundingClientRect();
		t.style.bottom = `${Math.round(i.bottom - a.top + 4)}px`, e.phone ? (t.style.left = "6px", t.style.right = "6px", t.style.width = "auto") : (t.style.left = `${Math.round(a.left - i.left)}px`, t.style.width = `${Math.round(Math.min(a.width, q6))}px`);
		let o = (window.visualViewport?.height ?? window.innerHeight) - (i.bottom - a.top) - ea() - 8 - 4, s = n();
		t.style.maxHeight = `${Math.max(G6[s], Math.min(G6[s] * K6[s] + 8, o))}px`;
	};
	N(() => {
		r();
		let t = new ResizeObserver(r);
		t.observe(e.composer), window.addEventListener("resize", r), window.visualViewport?.addEventListener("resize", r), P(() => {
			t.disconnect(), window.removeEventListener("resize", r), window.visualViewport?.removeEventListener("resize", r);
		});
	}), E(() => {
		let e = n6();
		p6() && (e < 0 ? (d6(), t.scrollTop = 0) : queueMicrotask(() => t?.querySelector(`#${W6(e)}`)?.scrollIntoView({ block: "nearest" })));
	});
	let i = (e) => e.preventDefault();
	return (() => {
		var n = R6();
		n.$$mousedown = i, n.$$pointerdown = i;
		var r = t;
		return typeof r == "function" ? q(r, n) : t = n, J(n, R(z, {
			get each() {
				return d6();
			},
			children: (t, n) => (() => {
				var r = z6();
				return r.$$click = () => e.onChoose(n()), r.addEventListener("pointerenter", () => {
					h6() || a6(n());
				}), r.$$mousedown = i, r.$$pointerdown = i, J(r, R(Q6, { row: t })), T((e) => {
					var i = W6(n()), a = n6() === n(), o = !!(t.kind === "file" && t.item.dir), s = n6() === n() ? "true" : "false", c = X6(t), l = Z6(t);
					return i !== e.e && G(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && r.classList.toggle("dir", e.a = o), s !== e.o && G(r, "aria-selected", e.o = s), c !== e.i && G(r, "data-value", e.i = c), l !== e.n && G(r, "aria-label", e.n = l), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0,
					n: void 0
				}), r;
			})()
		}), null), J(n, R(B, {
			get when() {
				return H(() => !d6().length)() && _6();
			},
			children: (e) => (() => {
				var t = B6();
				return J(t, e), t;
			})()
		}), null), J(n, R(B, {
			get when() {
				return v6();
			},
			children: (e) => (() => {
				var t = V6();
				return J(t, e), t;
			})()
		}), null), T((e) => {
			var t = m6() === "file", r = m6() === "word", i = !!h6(), a = g6();
			return t !== e.e && n.classList.toggle("cl-files", e.e = t), r !== e.t && n.classList.toggle("cl-words", e.t = r), i !== e.a && n.classList.toggle("cl-passive", e.a = i), a !== e.o && G(n, "aria-label", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), n;
	})();
}
function eb() {
	return (() => {
		var e = H6();
		return J(e, k6), e;
	})();
}
W([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/WordChips.tsx
var tb = /*#__PURE__*/ U("<div class=word-chips role=listbox aria-orientation=horizontal data-testid=word-chips>"), nb = /*#__PURE__*/ U("<div role=option class=wc-chip data-testid=word-chip><span class=wc-text>"), rb = 6;
function ib(e) {
	let t, n = D(() => d6().map(I3).join("\n"));
	E(() => {
		n(), t.scrollLeft = 0;
	}), E(() => {
		let e = n6();
		n(), e < 0 || queueMicrotask(() => {
			let n = t.querySelector(`#${W6(e)}`);
			n && (n.offsetLeft - rb < t.scrollLeft ? t.scrollLeft = n.offsetLeft - rb : n.offsetLeft + n.offsetWidth + rb > t.scrollLeft + t.clientWidth && (t.scrollLeft = n.offsetLeft + n.offsetWidth + rb - t.clientWidth));
		});
	});
	let r = (e) => e.preventDefault();
	return (() => {
		var n = tb();
		n.$$mousedown = r, n.$$pointerdown = r;
		var i = t;
		return typeof i == "function" ? q(i, n) : t = n, G(n, "id", U6), J(n, R(z, {
			get each() {
				return d6();
			},
			children: (t, n) => (() => {
				var r = nb(), i = r.firstChild;
				return r.$$click = () => e.onChoose(t.word), J(i, R(J6, {
					get text() {
						return t.word;
					},
					get at() {
						return t.marks;
					}
				})), T((e) => {
					var i = W6(n()), a = n6() === n(), o = n6() === n() ? "true" : "false", s = t.word, c = t.word;
					return i !== e.e && G(r, "id", e.e = i), a !== e.t && r.classList.toggle("hi", e.t = a), o !== e.a && G(r, "aria-selected", e.a = o), s !== e.o && G(r, "aria-label", e.o = s), c !== e.i && G(r, "data-value", e.i = c), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0,
					i: void 0
				}), r;
			})()
		})), T(() => G(n, "aria-label", g6())), n;
	})();
}
W([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/complete/compose-tap.ts
function ab({ before: e, edit: t, from: n, typed: r }, i, a) {
	let { text: o, caret: s } = t;
	return i === o ? !1 : i === e || [r, a].some((e) => !!e && (i === o.slice(0, s) + e + o.slice(s) || i === o.slice(0, n) + e + o.slice(n + e.length)));
}
function ob() {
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
			return t = null, i && ab(i, n, r) ? i.edit : void 0;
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
var sb = /*#__PURE__*/ U("<span class=atc-pct>%"), cb = /*#__PURE__*/ U("<span class=atc-ring aria-hidden=true><svg viewBox=\"0 0 36 36\"width=36 height=36><circle cx=18 cy=18 r=14 class=atc-ring-track></circle><circle cx=18 cy=18 r=14 class=atc-ring-arc>"), lb = /*#__PURE__*/ U("<div class=composer-tray role=list aria-label=Attachments data-testid=attach-tray>"), ub = /*#__PURE__*/ U("<img class=atc-img alt>"), db = /*#__PURE__*/ U("<button type=button class=atc-retry data-testid=attach-retry title=Retry>"), fb = /*#__PURE__*/ U("<div role=listitem class=atc-chip data-testid=attach-chip><button type=button class=atc-open data-testid=attach-open></button><button type=button class=atc-x data-testid=attach-remove title=Remove>"), pb = /*#__PURE__*/ U("<span class=atc-bar><span>"), mb = /*#__PURE__*/ U("<span class=atc-file><span class=atc-meta><span class=atc-name><span class=atc-head></span><span class=atc-tail></span></span><span class=atc-sub> · "), hb = /*#__PURE__*/ U("<div class=\"composer-note err atc-note\"data-testid=attach-error> — "), gb = /*#__PURE__*/ U("<div class=\"composer-note err atc-note\"role=status data-testid=attach-refused>"), _b = (e) => e.preventDefault();
function vb(e) {
	let t = 2 * Math.PI * 14;
	return (() => {
		var n = cb(), r = n.firstChild.firstChild.nextSibling;
		return J(n, R(B, {
			get when() {
				return e.c.state === "uploading";
			},
			get children() {
				var t = sb();
				return J(t, () => U_(e.c), t.firstChild), t;
			}
		}), null), T((i) => {
			var a = e.c.state === "preparing", o = String(t), s = String(e.c.state === "preparing" ? t * .7 : t * (1 - U_(e.c) / 100));
			return a !== i.e && n.classList.toggle("spin", i.e = a), o !== i.t && G(r, "stroke-dasharray", i.t = o), s !== i.a && G(r, "stroke-dashoffset", i.a = s), i;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function yb(e) {
	let t = Ot(), [n, r] = C(0), i, a = D(() => Math.max(0, Math.min(n(), Wg().length - 1))), o = () => [...i.querySelectorAll(".atc-open")], s = (t) => {
		let n = o();
		if (!n.length) {
			e.onEmpty();
			return;
		}
		let i = Math.max(0, Math.min(t, n.length - 1));
		r(i), n[i].focus();
	}, c = (t) => {
		let n = Wg()[t];
		if (!n) return;
		let r = i.contains(document.activeElement);
		F_(n.key), r && queueMicrotask(() => {
			Wg().length ? s(t < Wg().length ? t : Wg().length - 1) : e.onEmpty();
		});
	}, l = (e) => {
		let t = e?.closest?.("[role=listitem]");
		return t ? [...i.querySelectorAll("[role=listitem]")].indexOf(t) : -1;
	}, u = (e) => {
		let t = l(e.target);
		t < 0 || (e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), s(t + (e.key === "ArrowRight" ? 1 : -1))) : e.key === "Home" || e.key === "End" ? (e.preventDefault(), s(e.key === "Home" ? 0 : Wg().length - 1)) : (e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), e.stopPropagation(), c(t)));
	}, d = () => Wg().filter((e) => e.state === "ready" && e.att && e.kind === "image").map((e) => ({ ...e.att })), f = (e, n) => {
		if (e.state !== "ready" || !e.att) return;
		let r = d();
		_m({
			item: r.find((t) => t.id === e.att.id) ?? { ...e.att },
			items: e.kind === "image" ? r : void 0,
			opener: n,
			transport: t
		}).catch(() => {});
	};
	return (() => {
		var e = lb();
		e.$$keydown = u;
		var t = i;
		return typeof t == "function" ? q(t, e) : i = e, J(e, R(z, {
			get each() {
				return Wg();
			},
			children: (e, t) => {
				let n = () => Np(e.name), i = () => t() === a() ? 0 : -1, o = () => e.state === "preparing" || e.state === "uploading";
				return (() => {
					var a = fb(), s = a.firstChild, l = s.nextSibling;
					return s.$$click = (t) => f(e, t.currentTarget), s.addEventListener("focus", () => r(t())), s.$$mousedown = _b, J(s, R(B, {
						get when() {
							return e.thumb;
						},
						get fallback() {
							return (() => {
								var t = mb(), r = t.firstChild, i = r.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
								return J(t, R(zc, { get kind() {
									return e.kind;
								} }), r), J(a, () => n().head), J(s, () => n().tail), J(c, () => Mp(e), l), J(c, () => jp(e.size), null), J(t, R(B, {
									get when() {
										return o();
									},
									get children() {
										var t = pb(), n = t.firstChild;
										return T((r) => {
											var i = e.state === "preparing", a = `${e.state === "uploading" ? U_(e) : 30}%`;
											return i !== r.e && t.classList.toggle("spin", r.e = i), a !== r.t && it(n, "width", r.t = a), r;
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
								var t = ub();
								return G(t, "draggable", !1), T(() => G(t, "src", e.thumb)), t;
							})(), R(B, {
								get when() {
									return o();
								},
								get children() {
									return R(vb, { c: e });
								}
							})];
						}
					})), J(a, R(B, {
						get when() {
							return H(() => e.state === "failed")() && e.retryable;
						},
						get children() {
							var t = db();
							return t.$$click = () => N_(e.key), t.$$mousedown = _b, J(t, R(Lc, { get size() {
								return e.thumb ? 18 : 14;
							} })), T((n) => {
								var r = i(), a = `Retry ${e.name}`;
								return r !== n.e && G(t, "tabindex", n.e = r), a !== n.t && G(t, "aria-label", n.t = a), n;
							}, {
								e: void 0,
								t: void 0
							}), t;
						}
					}), l), l.$$click = () => c(t()), l.$$mousedown = _b, J(l, R(Rc, {})), T((t) => {
						var n = {
							thumb: !!e.thumb,
							file: !e.thumb,
							[`st-${e.state}`]: !0
						}, r = e.state, o = e.name, c = i(), u = `${Pp(e)}, ${H_(e)}`, d = e.reason ? `${e.name} — ${e.reason}` : e.name, f = i(), p = `Remove ${e.name}`;
						return t.e = nt(a, n, t.e), r !== t.t && G(a, "data-state", t.t = r), o !== t.a && G(a, "data-name", t.a = o), c !== t.o && G(s, "tabindex", t.o = c), u !== t.i && G(s, "aria-label", t.i = u), d !== t.n && G(s, "title", t.n = d), f !== t.s && G(l, "tabindex", t.s = f), p !== t.h && G(l, "aria-label", t.h = p), t;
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
function bb() {
	let e = () => Wg().filter((e) => e.state === "failed");
	return [R(z, {
		get each() {
			return e();
		},
		children: (e) => (() => {
			var t = hb();
			return J(t, () => e.name, t.firstChild), J(t, () => e.reason, null), t;
		})()
	}), R(z, {
		get each() {
			return Gg();
		},
		children: (e) => (() => {
			var t = gb();
			return J(t, e), t;
		})()
	})];
}
W([
	"keydown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/AttachButton.tsx
var xb = /*#__PURE__*/ U("<span class=atc-wrap><button type=button class=atc-btn data-testid=attach-button aria-label=\"Attach files\"title=\"Attach files\"></button><input type=file multiple hidden tabindex=-1 aria-hidden=true data-testid=attach-input>"), Sb = (e) => e.preventDefault(), Cb = "image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch";
function wb(e) {
	let t;
	return (() => {
		var n = xb(), r = n.firstChild, i = r.nextSibling;
		r.$$click = () => t.click(), r.$$mousedown = Sb, J(r, R(Ic, { get size() {
			return e.phone ? 20 : 16;
		} })), i.addEventListener("change", (e) => {
			let t = [...e.currentTarget.files ?? []];
			e.currentTarget.value = "", t.length && k_(t);
		});
		var a = t;
		return typeof a == "function" ? q(a, i) : t = i, T(() => G(i, "accept", e.phone ? Cb : void 0)), n;
	})();
}
W(["mousedown", "click"]);
// src/web/conversation/attachments/intake.ts
var Tb = (e) => !!e && [...e.types].includes("Files");
function Eb(e) {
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
function Db(e) {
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
// src/web/conversation/cursor/clipboard.ts
var Ob = !1, kb = () => Ob;
async function Ab(e) {
	if (typeof e != "string") {
		if (typeof ClipboardItem < "u" && navigator.clipboard?.write) {
			let t = e.then((e) => new Blob([e], { type: "text/plain" }));
			t.catch(() => {});
			try {
				return await navigator.clipboard.write([new ClipboardItem({ "text/plain": t })]), !0;
			} catch {}
		}
		try {
			return await Ab(await e);
		} catch {
			return !1;
		}
	}
	try {
		return await navigator.clipboard.writeText(e), !0;
	} catch {
		return jb(e);
	}
}
function jb(e) {
	let t = !1, n = (n) => {
		let r = n.clipboardData;
		r && (r.setData("text/plain", e), n.preventDefault(), n.stopImmediatePropagation(), t = !0);
	};
	addEventListener("copy", n, !0), Ob = !0;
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
		Ob = !1, removeEventListener("copy", n, !0);
	}
}
// src/web/conversation/cursor/front.ts
var Mb = () => yi() ? "review" : Ba() ? "agent" : Y() ? "file" : "conversation", Nb = {
	conversation: "#content",
	review: ".review-view",
	file: ".file-view",
	agent: ".agent-view"
}, Pb = (e) => document.querySelector(Nb[e]), Fb = "cursor-layer", Ib = `${sa}, [hidden], .sr-only, .anchor-link, svg, input, textarea, select, .${Fb}, .call-counts, .call-status, .call-att, .att-count, .ag-notice-mark, .ag-np-time, .ag-note, .rv-bar, .rv-side, .rv-dropdown, .rv-fhead, .rv-note, .rv-byturn, .rv-ehead, .diff-hunk-head, .diff-hunk-menu, .diff-gap, .dnote, .inline-markers, .inline-foot, .turn-changes, .av-bar, .av-latest, .fv-bar, .fv-msg`, Lb = "section.turn, section.rv-file", Rb = /^(P|H[1-6]|LI|UL|OL|TABLE|THEAD|TBODY|TFOOT|TR|PRE|DIV|BLOCKQUOTE|DETAILS|SUMMARY|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|DL|DT|DD|FIGURE|FIGCAPTION|CAPTION|HR)$/, zb = (e, t) => {
	let n = e.parentElement?.closest(".prompt-body");
	if (!n?.parentElement?.classList.contains("collapsed")) return !1;
	let r = e.ownerDocument.createRange();
	r.setStart(e, t), r.setEnd(e, Math.min(e.length, t + 1));
	let i = r.getClientRects?.()[0];
	return !!i && i.top >= n.getBoundingClientRect().bottom - 1;
}, Bb = (e) => e.nodeType === 1 && e.classList.contains("cursor-layer");
function Vb(e) {
	return e.matches("section.turn") ? `t:${e.getAttribute("data-n")}` : e.matches("section.rv-file") ? `f:${e.closest("[data-agent-part]")?.getAttribute("data-agent-part") ?? ""}${e.closest("[data-agent-part]") ? "/" : ""}${e.getAttribute("data-path")}` : "doc";
}
function Hb(e, t) {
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
		if (e.matches(Ib)) return;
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
		if (!Rb.test(n)) return h(e, r === t.keep ? t : {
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
function Ub(e, t) {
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
		container: (t) => Vb(e[t].container),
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
function Wb(e, t = {}) {
	let n = t.isHidden ?? zb, r = /* @__PURE__ */ new Map(), i = {}, a = [], o = null, s = (t) => {
		for (let n of t) {
			if (n.attributeName === "class" && n.target.tagName === "SECTION") continue;
			let t = n.target.nodeType === 1 ? n.target : n.target.parentElement;
			if (!(t?.closest(".cursor-layer") || n.type === "childList" && [...n.addedNodes, ...n.removedNodes].every(Bb))) {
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
		s(c.takeRecords()), o || (o = [...e.querySelectorAll(Lb)], o.length || (o = [e]));
		let t = o, l = /* @__PURE__ */ new Map(), u = t.map((e) => {
			let t = r.get(e) ?? Hb(e, n);
			return l.set(e, t), t;
		});
		return r = l, (u.length !== a.length || u.some((e, t) => e !== a[t])) && (a = u, i = {}), u;
	};
	return {
		view(e = "r") {
			let t = l();
			return i[e] ??= Ub(t.flat().filter((t) => !t.side || t.side === e), e);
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
var Gb = 8;
function Kb(e, t) {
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
function qb(e, t) {
	let n = e.container(t.line), { first: r, starts: i, text: a } = Kb(e, n), o = i[t.line - r] + t.col;
	return {
		container: n,
		line: t.line - r,
		col: t.col,
		before: a.slice(Math.max(0, o - 32), o),
		after: a.slice(o, o + 32)
	};
}
function Jb(e, t) {
	let { first: n, starts: r, text: i } = Kb(e, t.container);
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
	}, s = t.before + t.after, c = (s ? o(s, t.before.length) : null) ?? (t.after.length >= Gb ? o(t.after, 0) : null) ?? (t.before.length >= Gb ? o(t.before, t.before.length) : null);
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
function Yb(e, t) {
	return e.kind === t.kind && (e.kind === "diff" || e.kind === "call" || e.kind !== "prose" && e.block === t.block) ? "\n" : "\n\n";
}
function Xb(e, t, n) {
	let r = "";
	for (let i = t.line; i <= n.line && i < e.count; i++) {
		let a = e.text(i);
		i > t.line && (r += Yb(e.line(i - 1), e.line(i))), r += a.slice(i === t.line ? t.col : 0, i === n.line ? n.col : a.length);
	}
	return r;
}
// src/web/conversation/notes/anchor.ts
var Zb = (e) => {
	let t = e.anchor;
	return t && typeof t.surface == "string" && t.from && t.to ? t : void 0;
}, Qb = {
	s: "session",
	"g:head": "working tree",
	"g:branch": "branch"
}, $b = (e) => Qb[e] ?? (e.startsWith("t:") ? `turn ${e.slice(2)}` : e), e8 = (e, t) => {
	let n = e.line(t), r = n.segs[0]?.node ?? n.anchor.node;
	return r.nodeType === 1 ? r : r.parentElement;
};
function t8(e, t) {
	let n = [];
	for (let r = e.closest(t); r; r = r.parentElement?.closest(t) ?? null) n.push(r);
	return n;
}
function n8(e) {
	let t = [];
	for (let n of t8(e, "details.tool-group, details.tool-call")) {
		let e = n.matches(".tool-call") ? n.dataset.call : n.querySelector("[data-call]")?.dataset.call;
		e && t.unshift(`${n.matches(".tool-call") ? "c" : "g"}:${e}`);
	}
	let n = [], r = [];
	for (let t of t8(e, "[data-agent-call]")) {
		let i = t.dataset.agentCall;
		t.querySelector(":scope > .ag-body")?.contains(e) && n.unshift(i), e.closest(".ag-raw") && t.contains(e.closest(".ag-raw")) && r.push(i);
	}
	let i = [];
	for (let t of t8(e, "[data-testid=agent-run]")) {
		let e = t.closest("[data-agent]")?.dataset.agent ?? za();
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
var r8 = (e, t) => t.col === 0 && t.line > e.line ? t.line - 1 : t.line;
function i8(e, t, n, r) {
	let i = [];
	if (!e) return {
		kind: "diff",
		path: Tr(r.workspace, t),
		scope: $b(n)
	};
	let a = (e) => e.closest("section.rv-file, .inline-diff"), o = a(e8(e.view, e.from.line));
	for (let t = e.from.line; t <= r8(e.from, e.to); t++) {
		let n = e8(e.view, t).closest("tr.dl");
		n && a(n) === o && i.push(n);
	}
	let s = e.view.line(e.from.line).side, c = s ? s === "l" ? "old" : "new" : i.length ? i.every((e) => e.dataset.s === "-") ? "old" : "new" : void 0, l = i.map((e) => c === "old" ? e.dataset.old : e.dataset.new).filter((e) => e !== void 0).map(Number);
	return {
		kind: "diff",
		path: Tr(r.workspace, t),
		scope: $b(n),
		...l.length ? { lines: [Math.min(...l), Math.max(...l)] } : {},
		...c ? { side: c } : {}
	};
}
function a8(e, t, n) {
	let { view: r, from: i, to: a } = e;
	if (!r.count) return null;
	let o = Xb(r, i, a);
	if (!o.trim()) return null;
	let s = e8(r, i.line), c = r.line(i.line).side, l = {
		surface: t,
		from: qb(r, i),
		to: qb(r, a),
		...c ? { side: c } : {},
		...n8(s)
	}, u = s8(s, l, n, e);
	return u && {
		place: u,
		quote: o,
		anchor: l
	};
}
function o8(e, t, n, r, i) {
	let a = t.closest("section.rv-file, section.turn"), o = {
		container: a ? Vb(a) : "doc",
		line: 0,
		col: 0,
		before: "",
		after: ""
	}, s = {
		surface: n,
		from: o,
		to: o,
		thing: e,
		...n8(t)
	}, c = i.trim() ? s8(t, s, r, null) : null;
	return c && {
		place: c,
		quote: i,
		anchor: s
	};
}
function s8(e, t, n, r) {
	let { surface: i } = t, a = e.closest(".ag-runs") ? e.closest("[data-agent]") : null, o = (e) => ({
		kind: "agent",
		agentId: e,
		description: n.agentDescription?.(e) || a?.querySelector(".ag-desc")?.textContent || ""
	}), s;
	if (i === "review") {
		let i = e.closest("section.rv-file"), a = yi()?.scope;
		if (!i || !a) return null;
		t.scope = a, t.path = i.dataset.path;
		let o = i.closest("[data-agent-part]")?.dataset.agentPart;
		o && (t.part = o);
		let c = e.closest(".rv-edit")?.dataset.call;
		c && (t.edit = c), e.closest(".diff-gap-wrap") && (t.gap = !0), s = i8(r, t.path, a, n);
	} else if (i === "file") {
		let e = Y();
		if (!e) return null;
		t.file = e, s = {
			kind: "file",
			path: Tr(n.workspace, e)
		};
	} else if (i === "agent") {
		let e = a?.dataset.agent ?? za();
		if (!e) return null;
		t.agent = za() ?? e, s = o(e);
	} else {
		let i = Number(e.closest("section.turn")?.getAttribute("data-n"));
		if (!i) return null;
		let c = e.closest("details.tool-call"), l = e.closest(".diff-table") ? e.closest(".inline-diff")?.querySelector("[data-testid=call-open-review]") : null, u = /^Review (.+) in this turn's changes$/.exec(l?.title ?? "")?.[1];
		if (a?.dataset.agent) t.agent = a.dataset.agent, s = o(t.agent);
		else if (u) s = i8(r, u, `t:${i}`, n);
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
function c8(e, t, n, r) {
	let i = t.split("\n"), a = i[0], o = i.at(-1), s = null, c = 1e400, l = -1, u = (n, i) => {
		let a = Math.abs(n.line - l - r.line) * 1e6 + Math.abs(n.col - r.col);
		a < c && Xb(e, n, i) === t && (s = {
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
function l8(e, t, n) {
	let r = e.view(t.side ?? "r");
	if (!r.count) return null;
	let i = t.seen ?? n, a = Jb(r, t.from), o = Jb(r, t.to);
	return a?.exact && o?.exact && Xb(r, a.pos, o.pos) === i ? {
		view: r,
		from: a.pos,
		to: o.pos
	} : c8(r, i, (e) => r.container(e) === t.from.container, t.from);
}
function u8(e, t, n) {
	if (!t.agent) return null;
	let r = e.view(t.side ?? "r"), i = `[data-agent="${CSS.escape(t.agent)}"]`;
	return c8(r, t.seen ?? n, (e) => r.container(e) === "doc" || !!e8(r, e).closest(i), t.from);
}
function d8(e, t, n) {
	let r;
	if (r = t.thing === "path" ? e.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"] .rv-fpath > [data-testid=rv-fpath]`) : [...(t.surface === "conversation" ? e.querySelector(`section.turn[data-n="${t.from.container.slice(2)}"]`) : t.surface === "review" ? e.querySelector(`section.rv-file[data-path="${CSS.escape(t.path ?? "")}"]`) : e)?.querySelectorAll(".mermaid-block[data-source]") ?? []].find((e) => e.dataset.source.replace(/\n$/, "") === n && (!t.agent || za() === t.agent || !!e.closest(`[data-agent="${CSS.escape(t.agent)}"]`))), !r) return null;
	let i = r.ownerDocument.createRange();
	return i.selectNodeContents(r), i;
}
function f8(e, t, n, r, i = "own") {
	if (n.thing) return d8(e, n, r);
	let a = i === "own" ? l8(t, n, r) : u8(t, n, r);
	return a && a.view.range(a.from, a.to);
}
function p8(e, t) {
	let n = e.view(t.side ?? "r"), r = n.count ? Jb(n, t.from) : null;
	return r ? {
		view: n,
		pos: r.pos
	} : null;
}
function m8(e, t) {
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
function h8(e, t) {
	return e.surface === "review" ? t === "review" && yi()?.scope === e.scope ? "own" : null : e.surface === "file" ? t === "file" && Y() === e.file ? "own" : null : e.surface === "agent" ? t === "agent" && za() === e.agent ? "own" : t === "conversation" ? "other" : null : t === "conversation" ? "own" : t === "agent" && e.agent && za() === e.agent ? "other" : null;
}
var g8 = /* @__PURE__ */ new Map();
function _8(e) {
	let t = g8.get(e);
	return t || g8.set(e, t = Wb(e)), t;
}
function v8() {
	for (let e of g8.values()) e.dispose();
	g8.clear();
}
// src/web/conversation/notes/NoteField.tsx
var y8 = /*#__PURE__*/ U("<div class=note-error id=note-error role=alert data-testid=note-error>"), b8 = /*#__PURE__*/ U("<button type=button class=\"btn btn-text\"data-testid=note-field-delete>Delete"), x8 = /*#__PURE__*/ U("<div class=note-field role=dialog aria-modal=true data-testid=note-field><div class=note-quote data-testid=note-field-quote></div><textarea rows=3 aria-label=Note placeholder=\"Your note\"data-testid=note-input></textarea><div class=note-actions><span class=note-hint id=note-hint>Enter save · Shift+Enter new line · Esc close</span><button type=button class=\"btn btn-text\"data-testid=note-field-cancel>Cancel</button><button type=button class=\"btn btn-text\"data-testid=note-field-save>Save"), [S8, C8] = C(null), w8 = () => S8() !== null;
function T8(e) {
	return !S8() && (C8(e), !0);
}
var E8 = () => {
	C8(null);
}, D8 = (e) => parseFloat(document.documentElement.style.getPropertyValue(e)) || 0, O8 = () => ({
	top: ea(),
	bottom: window.innerHeight - D8("--composer-h") - D8("--status-h") - D8("--ask-h")
});
function k8() {
	return R(B, {
		get when() {
			return S8();
		},
		keyed: !0,
		children: (e) => R(A8, { r: e })
	});
}
function A8(e) {
	let t, n, [r, i] = C(null), a = document.activeElement, o = (t) => {
		S8() === e.r && (C8(null), a?.isConnected && a !== document.body && a.focus({ preventScroll: !0 }), e.r.onDone(t));
	}, s = () => {
		let t = n.value.trim();
		if (!t) return o(null);
		let r = e.r.save?.(t);
		r ? (i(r), n.focus()) : o(t);
	}, c = () => {
		let n = O8(), r = e.r.rect, i = t.offsetHeight, a = t.offsetWidth, o = r.bottom + 8, s = r.top - 8 - i, c = o + i <= n.bottom - 4 ? o : s >= n.top + 4 ? s : o;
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
		var a = x8(), c = a.firstChild, u = c.nextSibling, d = u.nextSibling, f = d.firstChild.nextSibling, p = f.nextSibling;
		a.$$keydown = l;
		var m = t;
		typeof m == "function" ? q(m, a) : t = a, J(c, () => e.r.quote), u.$$input = () => i(null);
		var h = n;
		return typeof h == "function" ? q(h, u) : n = u, J(a, R(B, {
			get when() {
				return r();
			},
			get children() {
				var e = y8();
				return J(e, r), e;
			}
		}), d), J(d, R(B, {
			get when() {
				return e.r.remove;
			},
			get children() {
				var t = b8();
				return t.$$click = () => {
					e.r.remove(), o(null);
				}, t;
			}
		}), f), f.$$click = () => o(null), p.$$click = s, T((t) => {
			var n = e.r.remove ? "Edit note" : "New note", i = r() ? "note-error" : "note-hint";
			return n !== t.e && G(a, "aria-label", t.e = n), i !== t.t && G(u, "aria-describedby", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), a;
	})();
}
W([
	"keydown",
	"input",
	"click"
]);
// src/web/conversation/notes/actions.ts
var j8, M8 = (e) => {
	j8 = e;
}, N8 = () => j8, [P8, F8] = C(/* @__PURE__ */ new Set());
function I8(e, t) {
	if (P8().has(e) === t) return;
	let n = new Set(P8());
	t ? n.add(e) : n.delete(e), F8(n);
}
var [L8, R8] = C(null), z8 = (e) => {
	let t = e.getClientRects();
	return t.length ? t[t.length - 1] : e.getBoundingClientRect();
}, B8 = () => ({
	workspace: j8?.state.index?.meta?.workspace,
	agentDescription: (e) => j8?.agents.summary(e)?.description
});
function V8(e, t, n) {
	let r = n.quote ?? t.quote, i = r === t.quote ? t.anchor : {
		...t.anchor,
		seen: t.quote
	}, a = T8({
		rect: z8(e),
		quote: r,
		save: (e) => {
			let n = u1({
				place: t.place,
				quote: r,
				text: e,
				anchor: i
			});
			return n.ok ? void 0 : n.reason;
		},
		onDone: (e) => {
			R8(null), n.onDone?.(e !== null);
		}
	});
	return a && R8(e), a;
}
function H8(e, t, n, r = {}) {
	let i = a8({
		view: e,
		from: t,
		to: n
	}, r.surface ?? Mb(), B8());
	return !!i && V8(e.range(t, n), i, r);
}
function U8(e, t, n) {
	let r = o8(e, t, n.surface ?? Mb(), B8(), n.quote);
	if (!r) return !1;
	let i = document.createRange();
	return i.selectNodeContents(t), V8(i, r, n);
}
function W8(e, t = {}) {
	let n = Pb(t.surface ?? Mb());
	if (!n || e.collapsed || !e.intersectsNode(n)) return !1;
	let r = _8(n), i = r.view(r.sideOf(e.startContainer) ?? "r"), a = i.posOf(e.startContainer, e.startOffset, "start"), o = i.posOf(e.endContainer, e.endOffset, "end");
	return !a || !o || a.line > o.line || a.line === o.line && a.col >= o.col ? !1 : H8(i, a, o, t);
}
function G8(e, t, n) {
	let r = !1;
	T8({
		rect: t,
		quote: e.quote,
		initial: e.text,
		save: (t) => {
			let n = d1(e.id, t);
			return n.ok ? void 0 : n.reason;
		},
		remove: () => {
			r = !0, K8(e.id);
		},
		onDone: (e) => n(r ? "deleted" : e === null ? "closed" : "saved")
	});
}
function K8(e) {
	I8(e, !1), f1(e);
}
var q8 = (e) => r1().findIndex((t) => t.id === e) + 1, J8, Y8 = () => J8;
function X8(e) {
	return J8 = e, () => {
		J8 === e && (J8 = void 0);
	};
}
// src/web/conversation/notes/goto.ts
var Z8 = 0;
async function Q8(e, t) {
	if (e.surface === "review") {
		let t = yi();
		t && t.scope === e.scope || wi({
			scope: e.scope,
			path: e.path,
			...e.part ? { agent: e.part } : {}
		});
	} else if (e.surface === "file") Y() !== e.file && (yi() && (Ei(), await Z(() => !yi(), 2e3, t)), kr(e.file));
	else if (e.surface === "agent") (yi() || za() !== e.agent) && Ka(e.agent);
	else {
		yi() ? Ei() : za() ? Ya() : Y() && Ar(), await Z(() => Mb() === "conversation", 2e3, t);
		let n = Number(e.from.container.slice(2)), r = N8();
		if (!r?.state.index?.turns[n - 1] || (r.ensureLoaded(n), await new Promise((e) => requestAnimationFrame(() => requestAnimationFrame(() => e()))), t()) || ($n(n, { align: "start" }), !await Z(() => document.querySelector(`#content section.turn[data-n="${n}"][data-ready="true"]`), 6e3, t))) return !1;
	}
	return !t();
}
function $8(e, t, n) {
	let r = (t) => e.querySelector(t)?.click();
	for (let e of t.opens ?? []) pn(e, !0);
	for (let e of t.rows ?? []) Sa(e, !0);
	for (let e of t.raw ?? []) Ea(e, !0);
	for (let [e, n] of t.runs ?? []) ka(e, n, !1) || Aa(e, n, !0);
	if (t.callRaw) {
		let n = e.querySelector(`[data-call="${CSS.escape(t.callRaw)}"] details.call-raw`);
		n && !n.open && (n.open = !0);
	}
	if (t.surface === "conversation") {
		let e = `section.turn[data-n="${t.from.container.slice(2)}"]`;
		t.prompt && r(`${e} .user-prompt.collapsed [data-testid=prompt-more]`), t.runs && r(`${e} .ag-earlier`);
	} else if (t.surface === "agent") r(".ag-earlier");
	else if (t.surface === "review") {
		Hi(Bi(t.part ? `a:${t.part}` : t.scope, t.path), {
			collapsed: !1,
			...t.edit ? { view: "edits" } : {}
		});
		let r = t.part ? `[data-agent-part="${CSS.escape(t.part)}"]` : ".rv-files", i = e.querySelector(`${r} section.rv-file[data-path="${CSS.escape(t.path)}"]`);
		i && !i.querySelector(".diff-table") && (Y8()?.userMoved(), e.scrollTop += i.getBoundingClientRect().top - e.getBoundingClientRect().top - 60), i?.querySelector("[data-testid=diff-more], [data-testid=rv-load-omitted]:not(:disabled)")?.click(), t.gap && i && !f8(e, _8(e), t, n) && i.querySelector("[data-testid=gap-all]:not(:disabled)")?.click();
	}
}
async function ex(e, t, n, r) {
	for (let i = 0; i < 6 && !r(); i++) {
		let a = n(), o = a?.startContainer.parentElement;
		if (!a || !o) return;
		i === 0 && (e === "conversation" && rr(), o.scrollIntoView({
			block: "nearest",
			inline: "nearest",
			behavior: "instant"
		}));
		let s = a.getBoundingClientRect(), c = O8(), l = e === "conversation" ? na() : c.top + 90, u = Math.max(l + 8, (l + c.bottom) / 2 - Math.min(s.height, c.bottom - l) / 2), d = s.top - u;
		Math.abs(d) >= 2 && (e === "review" && Y8()?.userMoved(), e === "conversation" ? (rr(), window.scrollBy({
			top: d,
			behavior: "instant"
		})) : t.scrollBy({
			top: d,
			behavior: "instant"
		})), await aa(o, r, 3, 600);
		let f = n()?.getBoundingClientRect();
		if (!f || f.top >= l - 2 && f.top <= c.bottom - 20 && Math.abs(f.top - s.top + d) < 4) return;
	}
}
async function tx(e) {
	let t = Zb(e);
	if (!t) return "unreachable";
	let n = ++Z8, r = () => n !== Z8;
	if (!await Q8(t, r)) return "unreachable";
	let i = null, a = 0;
	await Z(() => (i = Pb(t.surface), !i || t.surface !== "conversation" && Mb() !== t.surface ? null : ($8(i, t, e.quote), f8(i, _8(i), t, e.quote) ? !0 : m8(i, t) ? (a ||= performance.now(), performance.now() - a > 600) : (a = 0, null))), 6e3, r);
	let o = i;
	if (r() || !o) return "unreachable";
	let s = () => {
		let n = f8(o, _8(o), t, e.quote);
		if (n) return n;
		let r = p8(_8(o), t);
		return r ? r.view.range(r.pos, {
			line: r.pos.line,
			col: r.view.text(r.pos.line).length
		}) : null;
	}, c = f8(o, _8(o), t, e.quote) ? "found" : "changed";
	return I8(e.id, c === "changed"), await aa(o, r, 4, 800), await ex(t.surface, o, s, r), c;
}
// src/web/conversation/notes/Marks.tsx
var nx = /* @__PURE__ */ new Map(), rx = (e) => nx.get(e), ix = () => {}, ax = () => ix(), ox = [], sx = (e, t, n) => {
	if (n === void 0 || t.nodeType !== 3 || n >= t.length) return e.intersectsNode(t);
	try {
		return e.comparePoint(t, n) === 0 && e.comparePoint(t, n + 1) === 0;
	} catch {
		return !1;
	}
};
function cx(e, t, n) {
	let r = ox.find((n) => sx(n.range, e, t)), i = r && nx.get(r.id);
	return i && ux(r.id, i, n), !!i;
}
var lx = (e) => e.getBoundingClientRect();
function ux(e, t, n) {
	let r = r1().find((t) => t.id === e);
	r && G8(r, t.getBoundingClientRect(), (t) => {
		if (n) return n();
		t !== "deleted" && queueMicrotask(() => nx.get(e)?.focus({ preventScroll: !0 }));
	});
}
function dx(e) {
	let t = nx.get(e);
	if (!t) {
		t = document.createElement("button"), t.type = "button", t.className = "note-mark", t.dataset.testid = "note-mark", t.dataset.note = e;
		let n = t;
		t.onclick = (t) => {
			t.stopPropagation(), ux(e, n);
		}, nx.set(e, t);
	}
	return t;
}
function fx() {
	let e, t = null, n = 0, r = () => {
		n = 0;
		let t = Mb(), r = Pb(t);
		u(r);
		let i = r1(), a = [];
		if (r && i.length) {
			let e = _8(r);
			for (let n of i) {
				let i = Zb(n), o = i ? h8(i, t) : null;
				if (!i || !o) continue;
				let s = f8(r, e, i, n.quote, o);
				s && a.push({
					id: n.id,
					range: s
				}), o === "own" && (s ? I8(n.id, !1) : m8(r, i) && I8(n.id, !0));
			}
		}
		let o = a.map((e) => e.range);
		ox = a;
		let s = L8();
		if (oa()) {
			let e = s ? [...o, s] : o;
			e.length ? CSS.highlights.set("note", new Highlight(...e)) : CSS.highlights.delete("note");
		}
		let c = /* @__PURE__ */ new Set();
		if (r && a.length) {
			e || (e = document.createElement("div"), e.className = `${Fb} note-layer`), e.parentElement !== r && r.appendChild(e);
			let t = lx(e), n = a.map((e, t) => {
				let n = o[t].getClientRects();
				return {
					id: e.id,
					r: n.length ? n[n.length - 1] : null
				};
			}), s = r.clientWidth;
			for (let { id: r, r: a } of n) {
				if (!a) continue;
				let n = dx(r), o = i.find((e) => e.id === r), l = String(q8(r));
				n.textContent !== l && (n.textContent = l);
				let u = `Note ${l}: ${o.text.slice(0, 80)}. Edit or delete`;
				n.getAttribute("aria-label") !== u && (n.setAttribute("aria-label", u), n.title = o.text), n.style.left = `${Math.round(Math.max(0, Math.min(a.right - t.left, s - 20)))}px`, n.style.top = `${Math.round(a.top - t.top - 7)}px`, n.parentElement !== e && e.appendChild(n), c.add(r);
			}
		}
		for (let [e, t] of nx) c.has(e) || (t.remove(), i.some((t) => t.id === e) || nx.delete(e));
		e && !c.size && e.remove();
	}, i = () => {
		n ||= requestAnimationFrame(() => j(r));
	};
	ix = i;
	let a = (e) => e.nodeType === 1 && e.classList.contains("cursor-layer"), o = new MutationObserver((e) => {
		for (let t of e) if (!(t.target.nodeType === 1 ? t.target : t.target.parentElement)?.closest(".cursor-layer") && !(t.type === "childList" && [...t.addedNodes, ...t.removedNodes].every(a))) return c(), i();
	}), s = new ResizeObserver(i), c = () => {
		if (t) for (let e of t.children) a(e) || s.observe(e);
	}, l = [
		["scroll", (e) => {
			e.target !== t && r1().length && i();
		}],
		["toggle", i],
		["contentvisibilityautostatechange", i]
	];
	function u(e) {
		let n = r1().length ? e : null;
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
		Mb(), Y(), za(), yi(), L8();
		for (let e of r1()) e.text;
		i();
	}), P(() => {
		ix = () => {}, cancelAnimationFrame(n), removeEventListener("resize", i), d(), e?.remove();
	});
	function d() {
		o.disconnect(), s.disconnect();
		for (let [e, n] of l) t?.removeEventListener(e, n, !0);
		t = null, nx.clear(), ox = [], oa() && CSS.highlights.delete("note");
	}
	return null;
}
// src/web/conversation/notes/NotesRow.tsx
var px = /*#__PURE__*/ U("<ul class=notes-list data-testid=notes-list aria-label=Notes>"), mx = /*#__PURE__*/ U("<div class=notes-row data-testid=notes-row role=group aria-label=Notes><button type=button class=notes-toggle data-testid=notes-toggle><span aria-hidden=true></span> </button><span class=notes-said role=status data-testid=notes-said></span><button type=button class=notes-act data-testid=notes-copy title=\"Copy every note as a send would add them\">Copy all"), hx = /*#__PURE__*/ U("<span class=notes-changed data-testid=notes-changed> · its text has changed"), gx = /*#__PURE__*/ U("<li data-testid=notes-item><span class=notes-n aria-hidden=true></span><div class=notes-body><div class=notes-place data-testid=notes-place></div><div class=notes-quote data-testid=notes-quote></div><div class=notes-text data-testid=notes-text></div></div><div class=notes-actions><button type=button class=notes-act data-do=go data-testid=notes-go>Go to</button><button type=button class=notes-act data-do=edit data-testid=notes-edit>Edit</button><button type=button class=notes-act data-do=delete data-testid=notes-delete>Delete"), [_x, vx] = C(!1);
function yx() {
	return R(B, {
		get when() {
			return r1().length;
		},
		get children() {
			return R(bx, {});
		}
	});
}
function bx() {
	let e, t, [n, r] = C(null), i;
	P(() => clearTimeout(i));
	let a = (e, t) => {
		clearTimeout(i), r({
			text: e,
			...t ? { err: t } : {}
		}), t || (i = setTimeout(() => r(null), 3e3));
	}, o = () => `${r1().length} note${r1().length === 1 ? "" : "s"}`, s = (t, n) => e?.querySelector(`[data-note="${CSS.escape(t)}"] [data-do="${n}"]`), c = (t) => {
		vx(t), t && queueMicrotask(() => e.querySelector("[data-do=\"go\"]")?.focus());
	}, l = () => {
		vx(!1), t.focus();
	}, u = async () => {
		let e = await Ab(Z_(r1()));
		a(e ? `Copied ${o()}` : "Could not copy the notes", !e);
	}, d = async (e) => {
		vx(!1);
		let n = await tx(e);
		n === "unreachable" ? a("Could not open the passage", !0) : (n === "changed" && a("Its text has changed"), ax(), requestAnimationFrame(() => requestAnimationFrame(() => (rx(e.id)?.isConnected ? rx(e.id) : t?.isConnected ? t : null)?.focus({ preventScroll: !0 }))));
	}, f = (e, t) => {
		G8(e, t.getBoundingClientRect(), (t) => {
			t !== "deleted" && queueMicrotask(() => s(e.id, "edit")?.focus());
		});
	}, p = (e) => {
		let t = r1().findIndex((t) => t.id === e);
		K8(e), a("Note deleted");
		let n = r1()[Math.min(t, r1().length - 1)];
		queueMicrotask(() => {
			n ? s(n.id, "delete")?.focus() : (vx(!1), s0());
		});
	}, m = (t) => {
		if (!(t.ctrlKey || t.metaKey || t.altKey) && t.key !== "Tab") {
			if (t.key === "Escape") {
				if (!_x()) return;
				t.preventDefault(), t.stopPropagation(), l();
			} else if (t.stopPropagation(), (t.key === "ArrowDown" || t.key === "ArrowUp") && _x()) {
				t.preventDefault();
				let n = [...e.querySelectorAll("li[data-note]")], r = n.findIndex((e) => e.contains(document.activeElement)), i = document.activeElement?.dataset.do ?? "go";
				n[r < 0 ? 0 : (r + (t.key === "ArrowDown" ? 1 : -1) + n.length) % n.length]?.querySelector(`[data-do="${i}"]`)?.focus();
			}
		}
	}, h = (t) => {
		_x() && !e.contains(t.target) && !t.target.closest?.(".note-field") && vx(!1);
	};
	return document.addEventListener("pointerdown", h, !0), P(() => {
		document.removeEventListener("pointerdown", h, !0), vx(!1);
	}), (() => {
		var r = mx(), i = r.firstChild, a = i.firstChild;
		a.nextSibling;
		var s = i.nextSibling, l = s.nextSibling;
		r.$$keydown = m;
		var h = e;
		typeof h == "function" ? q(h, r) : e = r, i.$$click = () => c(!_x());
		var g = t;
		return typeof g == "function" ? q(g, i) : t = i, J(a, () => _x() ? "▾" : "▸"), J(i, o, null), J(s, () => n()?.text), l.$$click = () => void u(), J(r, R(B, {
			get when() {
				return _x();
			},
			get children() {
				var e = px();
				return J(e, R(z, {
					get each() {
						return r1();
					},
					children: (e, t) => (() => {
						var n = gx(), r = n.firstChild, i = r.nextSibling, a = i.firstChild, o = a.nextSibling, s = o.nextSibling, c = i.nextSibling.firstChild, l = c.nextSibling, u = l.nextSibling;
						return J(r, () => t() + 1), J(a, () => K_(e.place), null), J(a, R(B, {
							get when() {
								return P8().has(e.id);
							},
							get children() {
								return hx();
							}
						}), null), J(o, () => e.quote.slice(0, 160)), J(s, () => e.text), c.$$click = () => void d(e), l.$$click = (t) => f(e, t.currentTarget.closest("li")), u.$$click = () => p(e.id), T((r) => {
							var i = e.id, a = `Go to the passage of note ${t() + 1}`, o = `Edit note ${t() + 1}`, s = `Delete note ${t() + 1}`;
							return i !== r.e && G(n, "data-note", r.e = i), a !== r.t && G(c, "aria-label", r.t = a), o !== r.a && G(l, "aria-label", r.a = o), s !== r.o && G(u, "aria-label", r.o = s), r;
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
			var t = _x(), r = `${o()}. ${_x() ? "Hide" : "Show"} the list`, a = !!n()?.err;
			return t !== e.e && G(i, "aria-expanded", e.e = t), r !== e.t && G(i, "aria-label", e.t = r), a !== e.a && s.classList.toggle("err", e.a = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), r;
	})();
}
W(["keydown", "click"]);
// src/web/conversation/Composer.tsx
var xx = /*#__PURE__*/ U("<div class=composer-queue data-testid=composer-queued>"), Sx = /*#__PURE__*/ U("<div class=\"queue-row err\"><span class=queue-more>+<!> more"), Cx = /*#__PURE__*/ U("<div class=composer-queue data-testid=composer-unsent>"), wx = /*#__PURE__*/ U("<span class=queue-more data-testid=queued-more>+"), Tx = /*#__PURE__*/ U("<div class=queue-row data-testid=queued-send><span class=queue-text>Queued — Claude is busy · "), Ex = /*#__PURE__*/ U("<span class=queue-att role=img data-testid=queued-attachments>"), Dx = /*#__PURE__*/ U("<div class=\"queue-row err\"role=alert data-testid=unsent-send><span class=queue-text>Not sent — </span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=unsent-dismiss>×"), Ox = /*#__PURE__*/ U("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), kx = /*#__PURE__*/ U("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), Ax = /*#__PURE__*/ U("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), jx = /*#__PURE__*/ U("<div class=\"composer-note err control-note\"role=alert data-testid=control-error><span></span><button type=button class=queue-x aria-label=Dismiss title=Dismiss data-testid=control-error-dismiss>×"), Mx = /*#__PURE__*/ U("<div class=\"composer-note cmd-unknown\"data-testid=command-unknown><code>/</code> is not a command of this session"), Nx = /*#__PURE__*/ U("<div class=\"composer-note cmd-hint\"data-testid=command-hint>"), Px = /*#__PURE__*/ U("<div class=\"composer-note err\"id=composer-blocked data-testid=send-blocked>"), Fx = /*#__PURE__*/ U("<div class=composer-note data-testid=notes-wait>A command is sent without your <!> for the next prompt"), Ix = /*#__PURE__*/ U("<div class=sr-only aria-live=polite data-testid=attach-live>"), Lx = /*#__PURE__*/ U("<span class=cmd-hint-text data-testid=command-hint><b>/</b> "), Rx = /*#__PURE__*/ U("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), zx = /*#__PURE__*/ U("<button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>"), Bx = /*#__PURE__*/ U("<button type=button class=\"queue-x composer-wait-x\"data-testid=composer-wait-cancel aria-label=\"Cancel the waiting send\"title=\"Cancel the waiting send\">"), Vx = /*#__PURE__*/ U("<div class=composer data-testid=composer><div class=composer-row><div class=composer-tools></div><div class=composer-hint data-testid=composer-hint>"), Hx = /*#__PURE__*/ U("<div class=composer-field><div class=composer-lead></div><textarea data-testid=composer-input rows=1 aria-label=\"Next prompt\"></textarea><div class=composer-trail>"), Ux = /Mac|iPhone|iPad/.test(navigator.platform);
function Wx(e) {
	let t = Ot(), n = ur();
	return G1(e.session, t), jv(e.session, t, n() === "phone" ? "phone" : "desktop"), s6(t, () => n() === "phone"), e.session.onActivity(l6), z_(e.session.id, t), n() !== "phone" && _1(e.session.id), P(In({
		open: (e) => qv("model", e),
		available: Pv,
		isOpen: () => Ev()?.kind === "model",
		close: Jv
	})), E(() => s_(e.session.state.index?.protocol)), R(B, {
		get when() {
			return H1() || Pv() || Iv();
		},
		get children() {
			return R(Xx, {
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
var Gx = 400, Kx = 2;
function qx(e) {
	let [t, n] = C(/* @__PURE__ */ new Set()), r = /* @__PURE__ */ new Map();
	E(() => {
		let i = new Set(e.session.state.queued.map((e) => e.id));
		for (let i of e.session.state.queued) t().has(i.id) || r.has(i.id) || r.set(i.id, setTimeout(() => {
			r.delete(i.id), n((e) => new Set(e).add(i.id));
		}, Gx));
		for (let [e, t] of r) i.has(e) || (clearTimeout(t), r.delete(e));
	}), P(() => {
		for (let e of r.values()) clearTimeout(e);
	});
	let i = () => e.session.state.queued.filter((e) => t().has(e.id));
	return E(() => e.onWaiting(i().length)), [R(B, {
		get when() {
			return i().length;
		},
		get children() {
			var e = xx();
			return J(e, R(z, {
				get each() {
					return i().slice(0, Kx);
				},
				children: (e, t) => (() => {
					var n = Tx(), r = n.firstChild;
					return r.firstChild, J(r, R(B, {
						get when() {
							return e.attachments;
						},
						children: (e) => (() => {
							var t = Ex();
							return J(t, R(Ic, { size: 11 }), null), J(t, e, null), T(() => G(t, "aria-label", `${e()} attachment${e() === 1 ? "" : "s"}`)), t;
						})()
					}), null), J(r, () => e.preview, null), J(n, R(B, {
						get when() {
							return H(() => t() === 1)() && i().length > Kx;
						},
						get children() {
							var e = wx();
							return e.firstChild, J(e, () => i().length - Kx, null), e;
						}
					}), null), n;
				})()
			})), e;
		}
	}), R(B, {
		get when() {
			return j1().length;
		},
		get children() {
			var e = Cx();
			return J(e, R(z, {
				get each() {
					return j1().slice(-2);
				},
				children: (e) => (() => {
					var t = Dx(), n = t.firstChild;
					n.firstChild;
					var r = n.nextSibling;
					return J(n, () => e.reason, null), J(n, (() => {
						var t = H(() => !!e.preview);
						return () => t() ? ` · ${e.preview}` : "";
					})(), null), J(n, (() => {
						var t = H(() => !!e.kept);
						return () => t() ? ` · ${e.kept} attachment${e.kept === 1 ? "" : "s"} not restored` : "";
					})(), null), r.$$click = () => N1(e.id), r.$$mousedown = (e) => e.preventDefault(), t;
				})()
			}), null), J(e, R(B, {
				get when() {
					return j1().length > Kx;
				},
				get children() {
					var e = Sx(), t = e.firstChild, n = t.firstChild.nextSibling;
					return n.nextSibling, J(t, () => j1().length - Kx, n), e;
				}
			}), null), e;
		}
	})];
}
function Jx() {
	return [
		R(B, {
			get when() {
				return T1();
			},
			children: (e) => (() => {
				var t = Ax(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return J(i, () => e().mine), J(a, () => e().theirs), o.$$click = () => void Z1(), K(s, "click", Q1, !0), t;
			})()
		}),
		R(B, {
			get when() {
				return H(() => !!C1())() && !T1();
			},
			get children() {
				return Ox();
			}
		}),
		R(B, {
			get when() {
				return D1();
			},
			get children() {
				var e = kx();
				return J(e, D1), e;
			}
		}),
		R(B, {
			get when() {
				return vv();
			},
			children: (e) => (() => {
				var t = jx(), n = t.firstChild, r = n.nextSibling;
				return J(n, () => e().text), K(r, "click", Cv, !0), r.$$mousedown = (e) => e.preventDefault(), t;
			})()
		})
	];
}
function Yx(e) {
	let t = window.visualViewport, n = document.documentElement;
	if (!t) return n.style.setProperty("--kb", "0px"), () => n.style.removeProperty("--kb");
	let r = () => {
		n.style.setProperty("--kb", `${Math.max(0, Math.round(window.innerHeight - t.offsetTop - t.height))}px`), e();
	};
	return r(), t.addEventListener("resize", r), t.addEventListener("scroll", r), () => {
		t.removeEventListener("resize", r), t.removeEventListener("scroll", r), n.style.removeProperty("--kb");
	};
}
function Xx(e) {
	let [t, n] = C(0), r, i, a = () => H1(), o = () => {
		if (!i) return;
		let t;
		if (e.phone) {
			let e = window.visualViewport?.height ?? window.innerHeight, n = r?.querySelector(".composer-tray")?.offsetHeight ?? 0, a = r ? r.offsetHeight - i.offsetHeight : 0;
			t = Math.max(36, Math.min(e * .4 - n, e * 2 / 3 - a));
		} else t = window.innerHeight / 3;
		i.style.height = "auto", i.style.maxHeight = `${t}px`, i.style.height = `${Math.min(i.scrollHeight, t)}px`;
	};
	E(() => {
		e.phone && P(Yx(() => queueMicrotask(o)));
	}), E(() => {
		y1(), x1(), d_(), queueMicrotask(o);
	}), E(() => {
		Iv() || Tv(!1);
	}), E(() => {
		Pv() || (Dv(null), kv(null));
	});
	let s = new ResizeObserver(() => {
		let e = r?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${e}px`), Cn() && er();
	});
	N(() => s.observe(r)), P(() => {
		s.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let c = () => {
		if (!i) return;
		let e = document.activeElement === i && i.selectionStart === i.selectionEnd ? i.selectionStart : null;
		C6(i.value, e);
	}, l = (e) => {
		c0(e.text, e.caret), o(), c();
	}, u = (e) => {
		if (!i) return;
		let t = O6(i.value, e);
		t && l(t);
	}, d = ob();
	E(() => d.changed(y1()));
	let f = (e) => {
		if (!i) return;
		c();
		let t = d6().findIndex((t) => I3(t) === e), n = i.value, r = d.composing(), a = t < 0 ? void 0 : O6(n, t);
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
	}, m = () => e.phone && m6() === "word", h = /* @__PURE__ */ new Set([
		"ArrowUp",
		"ArrowDown",
		"Enter",
		"Tab",
		"Escape"
	]), g = (e) => {
		if (!e.isComposing) {
			if (I2(e)) e.preventDefault(), e.stopPropagation(), Vv();
			else {
				if (!e.altKey && !e.metaKey && !e.ctrlKey) {
					let t = D6(e.key, e.shiftKey);
					if (t) {
						e.preventDefault(), t === "close" && e.stopPropagation(), t === "choose" && u();
						return;
					}
				}
				e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), X1(), i?.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), o0("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), U1() && o0("steer"));
			}
		}
	}, _ = async (t) => {
		d.drop(), await o0(t), !e.phone || D1() || y1() || d_() || i0() || (i?.blur(), er());
	};
	E(() => {
		let e = i0();
		e && (p_() || !n0() || !a() ? a0(null) : f_() || (a0(null), queueMicrotask(() => void _(e))));
	});
	let v = () => a() ? t0() : null, y = (t) => {
		if (e.phone || !l_()) return;
		let n = Eb(t.clipboardData);
		n && (t.preventDefault(), k_(n, { pasted: !0 }));
	}, b = Ux ? "⌘" : "Ctrl", x = () => e.session.state.index?.title || e.session.state.index?.meta?.title || "", S = () => a() ? w6(y1()) : null, w = () => !!S()?.entry, D = () => p6() && !h6();
	return (() => {
		var s = Vx(), l = s.firstChild, d = l.firstChild, C = d.nextSibling, E = r;
		return typeof E == "function" ? q(E, s) : r = s, J(s, R(Jx, {}), l), J(s, R(B, {
			get when() {
				return H(() => !(!S() || S().entry))() && !D();
			},
			get children() {
				var e = Mx(), t = e.firstChild;
				return t.firstChild, J(t, () => S().name, null), e;
			}
		}), l), J(s, R(B, {
			get when() {
				return H(() => !!(e.phone && x1() && w()))() && !D();
			},
			get children() {
				var e = Nx();
				return J(e, () => S().entry.description), e;
			}
		}), l), J(s, R(qx, {
			get session() {
				return e.session;
			},
			onWaiting: n
		}), l), J(s, R(B, {
			get when() {
				return !e.phone;
			},
			get children() {
				return R(yx, {});
			}
		}), l), J(s, R(B, {
			get when() {
				return a();
			},
			get children() {
				return [
					R(bb, {}),
					R(B, {
						get when() {
							return v();
						},
						get children() {
							var e = Px();
							return J(e, v), e;
						}
					}),
					R(B, {
						get when() {
							return r0();
						},
						get children() {
							var e = Fx(), t = e.firstChild.nextSibling;
							return t.nextSibling, J(e, (() => {
								var e = H(() => r1().length === 1);
								return () => e() ? "note, which waits" : `${r1().length} notes, which wait`;
							})(), t), e;
						}
					}),
					R(B, {
						get when() {
							return d_();
						},
						get children() {
							return R(yb, { onEmpty: () => i?.focus() });
						}
					}),
					R(Zx, {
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
							return R(B, {
								get when() {
									return H(() => !!p6())() && m();
								},
								get children() {
									return R(ib, { onChoose: f });
								}
							});
						}
					}),
					R(B, {
						get when() {
							return H(() => !!p6())() && !m();
						},
						get children() {
							return R($6, {
								composer: r,
								field: () => i?.parentElement ?? void 0,
								get phone() {
									return e.phone;
								},
								onChoose: u
							});
						}
					}),
					R(eb, {}),
					(() => {
						var e = Ix();
						return J(e, qg), e;
					})()
				];
			}
		}), l), J(d, R(B, {
			get when() {
				return H(() => !(e.phone || !a()))() && l_();
			},
			get children() {
				return R(wb, { phone: !1 });
			}
		}), null), J(d, R(B, {
			get when() {
				return Pv();
			},
			get children() {
				return [R(b4, { get short() {
					return e.phone;
				} }), R(x4, {})];
			}
		}), null), J(C, R(B, {
			get when() {
				return H(() => !!a())() && x1();
			},
			get children() {
				return R(B, {
					get when() {
						return w();
					},
					get fallback() {
						return [
							b,
							"+Enter send",
							H(() => U1() ? " · Alt+Enter steer" : ""),
							" · Esc leave"
						];
					},
					get children() {
						var e = Lx(), t = e.firstChild;
						return t.firstChild, t.nextSibling, J(t, () => S().name, null), J(e, () => S().entry.description, null), e;
					}
				});
			}
		})), J(l, R(B, {
			get when() {
				return !e.phone || !a();
			},
			get children() {
				return R(D4, {
					isMac: Ux,
					get phone() {
						return e.phone;
					}
				});
			}
		}), null), J(l, R(B, {
			get when() {
				return a();
			},
			get children() {
				return [
					R(B, {
						get when() {
							return U1();
						},
						get children() {
							var e = Rx();
							return e.$$click = () => void _("steer"), e.$$mousedown = (e) => e.preventDefault(), T((t) => {
								var n = k1() || !n0() || !!v(), r = v() ? "composer-blocked" : void 0;
								return n !== t.e && (e.disabled = t.e = n), r !== t.t && G(e, "aria-describedby", t.t = r), t;
							}, {
								e: void 0,
								t: void 0
							}), e;
						}
					}),
					(() => {
						var n = zx();
						return n.$$click = () => void _("submit"), n.$$mousedown = (e) => e.preventDefault(), J(n, (() => {
							var n = H(() => !!i0());
							return () => n() ? e.phone ? "Waiting…" : "Sending when uploaded…" : H(() => !!w())() ? "Run" : t() ? "Queue" : "Send";
						})()), T((e) => {
							var r = v() ?? (i0() ? "Sends once the attachments are uploaded" : w() ? `Run /${S().name} (${b}+Enter)` : t() ? `Claude is busy: this will wait for its turn (${b}+Enter)` : `Send (${b}+Enter)`), i = i0() ? "Sending when uploaded" : w() ? `Run /${S().name}` : t() ? "Send: waits for Claude" : void 0, a = t() ? "" : void 0, o = i0() ? "" : void 0, s = v() ? "composer-blocked" : void 0, c = k1() || !n0() || !!v();
							return r !== e.e && G(n, "title", e.e = r), i !== e.t && G(n, "aria-label", e.t = i), a !== e.a && G(n, "data-waiting", e.a = a), o !== e.o && G(n, "data-armed", e.o = o), s !== e.i && G(n, "aria-describedby", e.i = s), c !== e.n && (n.disabled = e.n = c), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), n;
					})(),
					R(B, {
						get when() {
							return i0();
						},
						get children() {
							var e = Bx();
							return e.$$click = () => a0(null), e.$$mousedown = (e) => e.preventDefault(), J(e, R(Rc, { size: 12 })), e;
						}
					})
				];
			}
		}), null), J(s, R(B, {
			get when() {
				return H(() => !!Pv())() && Ev();
			},
			keyed: !0,
			children: (e) => R(F4, {
				get kind() {
					return e.kind;
				},
				get label() {
					return e.kind === "mode" ? "Permission mode" : "Model settings";
				},
				composer: r,
				get children() {
					return R(B, {
						get when() {
							return e.kind === "mode";
						},
						get fallback() {
							return R(u3, {});
						},
						get children() {
							return R(W4, {});
						}
					});
				}
			})
		}), null), J(s, R(B, {
			get when() {
				return H(() => !!Pv())() && Ov();
			},
			keyed: !0,
			children: (e) => R(K4, { get title() {
				return x();
			} })
		}), null), T((t) => {
			var n = !!x1(), r = !!k1(), i = !!e.phone, o = !a(), c = !!(Av() || p6()), u = !!(a() && d_() > 0), d = !!(Pv() || !e.phone && a() && l_());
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
function Zx(e) {
	let t;
	return N(() => {
		e.setRef(t), B1(t), P(l0()), P(() => {
			B1(void 0), e.setRef(void 0);
		});
	}), (() => {
		var n = Hx(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling;
		J(r, R(B, {
			get when() {
				return H(() => !!e.phone)() && l_();
			},
			get children() {
				return R(wb, { phone: !0 });
			}
		})), K(i, "compositionend", e.composition.end), K(i, "compositionstart", e.composition.start), K(i, "click", e.sync, !0), i.$$keyup = (t) => {
			(!e.nav.has(t.key) || t.key.startsWith("Arrow") && S6()) && e.sync();
		}, K(i, "paste", e.onPaste), K(i, "keydown", e.onKey, !0), i.addEventListener("blur", () => {
			e.composition.blur(), S1(!1), e.sync(), X1();
		}), i.addEventListener("focus", () => {
			S1(!0), Y1(), c6(), e.sync();
		}), i.$$input = (t) => {
			e.composition.input(t), b1(t.currentTarget.value), e.grow(), e.sync();
		};
		var o = t;
		return typeof o == "function" ? q(o, i) : t = i, G(i, "spellcheck", !1), J(n, () => e.children, a), J(a, R(B, {
			get when() {
				return e.phone;
			},
			get children() {
				return [R(B, {
					get when() {
						return H(() => !!Pv())() && !x1();
					},
					get children() {
						return R(S4, {});
					}
				}), R(D4, {
					isMac: Ux,
					phone: !0
				})];
			}
		})), T((t) => {
			var n = e.phone ? "Write the next prompt" : "Write the next prompt (i)", r = Pv() ? "combobox" : void 0, a = Pv() ? "true" : void 0, o = Pv() ? "list" : void 0, s = Pv() ? p6() ? "true" : "false" : void 0, c = Pv() ? U6 : void 0, l = x6() === void 0 ? void 0 : W6(x6());
			return n !== t.e && G(i, "placeholder", t.e = n), r !== t.t && G(i, "role", t.t = r), a !== t.a && G(i, "aria-multiline", t.a = a), o !== t.o && G(i, "aria-autocomplete", t.o = o), s !== t.i && G(i, "aria-expanded", t.i = s), c !== t.n && G(i, "aria-controls", t.n = c), l !== t.s && G(i, "aria-activedescendant", t.s = l), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0
		}), T(() => i.value = y1()), n;
	})();
}
W([
	"mousedown",
	"click",
	"input",
	"keydown",
	"keyup"
]);
// src/web/conversation/FilesPanel.tsx
var Qx = /*#__PURE__*/ U("<div class=files-edge data-testid=files-edge>"), $x = /*#__PURE__*/ U("<button type=button class=fp-review data-testid=files-review title=\"Review every change of the session\">Review changes"), e5 = /*#__PURE__*/ U("<ul>"), t5 = /*#__PURE__*/ U("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), n5 = /*#__PURE__*/ U("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), r5 = /*#__PURE__*/ U("<span class=fp-nomd>not Markdown"), i5 = /*#__PURE__*/ U("<button type=button class=fp-diff data-testid=files-diff>Diff"), a5 = /*#__PURE__*/ U("<li class=fp-row><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function o5(e, t) {
	let n = Ot(), r = e.useTurn(t), [i] = k(() => {
		let e = r();
		return e.state === "data" && br() ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => Dr.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = Or((await zr(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function s5(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = D(() => Er(t(), Tn(), xr())), i = o5(e.session, Tn), a = () => t()?.files.length ?? 0;
	E(() => {
		X().classList.toggle("files-visible", br());
	});
	let o = () => Ci(e.session.state), s = () => xr() ? "s" : `t:${Tn()}`, c = (e) => {
		pr() && yn(!1), wi({
			scope: e ? s() : "s",
			...e ? { path: e } : {}
		});
	}, l = (e) => {
		if (o() && !e.isMarkdown) return c(e.path);
		wr(s()), kr(e.path);
	};
	return R(B, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = Qx();
				return K(e, "mouseleave", yr), K(e, "mouseenter", vr), e;
			})(), (() => {
				var e = t5(), t = e.firstChild.firstChild, a = t.nextSibling, s = a.nextSibling;
				return K(e, "mouseleave", yr), K(e, "mouseenter", vr), J(t, (() => {
					var e = H(() => !!xr());
					return () => e() ? "All edited files" : `Edited in turn ${Tn()}`;
				})()), a.$$click = () => Sr(!xr()), K(s, "click", bn, !0), J(e, R(B, {
					get when() {
						return o();
					},
					get children() {
						var e = $x();
						return e.$$click = () => c(), e;
					}
				}), null), J(e, R(B, {
					get when() {
						return r().length;
					},
					get fallback() {
						return n5();
					},
					get children() {
						var e = e5();
						return J(e, R(z, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = a5(), r = t.firstChild, a = r.firstChild, s = a.nextSibling;
								return r.$$click = () => l(e), J(a, () => Tr(n(), e.path)), J(s, R(B, {
									get when() {
										return !xr();
									},
									get fallback() {
										return [
											H(() => e.edits),
											"x, turn",
											H(() => e.turns.length > 1 ? "s" : ""),
											" ",
											H(() => e.turns.join(", "))
										];
									},
									get children() {
										return i(e.path).join(", ");
									}
								}), null), J(s, R(B, {
									get when() {
										return H(() => !e.isMarkdown)() && !o();
									},
									get children() {
										return r5();
									}
								}), null), J(t, R(B, {
									get when() {
										return o();
									},
									get children() {
										var t = i5();
										return t.$$click = () => c(e.path), T((r) => {
											var i = `Diff of ${Tr(n(), e.path)}`, a = xr() ? "Its change over the session" : `Its change in turn ${Tn()}`;
											return i !== r.e && G(t, "aria-label", r.e = i), a !== r.t && G(t, "title", r.t = a), r;
										}, {
											e: void 0,
											t: void 0
										}), t;
									}
								}), null), T((t) => {
									var n = Y() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && G(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), T((t) => {
					var n = !!br(), r = !!vn(), i = !br(), o = !!xr(), c = !!vn();
					return n !== t.e && e.classList.toggle("open", t.e = n), r !== t.t && e.classList.toggle("pinned", t.t = r), i !== t.a && G(e, "aria-hidden", t.a = i), o !== t.o && a.classList.toggle("active", t.o = o), c !== t.i && s.classList.toggle("active", t.i = c), t;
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
W(["click"]);
// src/web/conversation/FileView.tsx
var c5 = /*#__PURE__*/ U("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), l5 = /*#__PURE__*/ U("<div class=\"rv-seg fv-switch\"role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=true data-testid=fv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=false data-testid=fv-diff>Diff"), u5 = /*#__PURE__*/ U("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function d5(e) {
	let t = Ot(), n, r, [i, a] = C(null), [o, s] = C(null), c = 0, l = 0;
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
	}), N(() => {
		P(e.session.onFile((e) => {
			let t = Y();
			t && e.path === t && u(t);
		})), P(jr());
	});
	let d = e.session.state.status;
	E(() => {
		let t = e.session.state.status, n = Y();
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
			if (!Y() || gn() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), Ar();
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
		var t = c5(), i = t.firstChild, a = i.firstChild, s = a.nextSibling, c = i.nextSibling, l = c.firstChild;
		t.addEventListener("wheel", (e) => e.stopPropagation());
		var u = n;
		typeof u == "function" ? q(u, t) : n = t, K(a, "click", Ar, !0), J(s, (() => {
			var e = H(() => !!Y());
			return () => e() ? Tr(f(), Y()) : "";
		})()), J(i, R(B, {
			get when() {
				return H(() => !!Ci(e.session.state))() && Y();
			},
			children: (e) => (() => {
				var t = l5(), n = t.firstChild.nextSibling;
				return n.$$click = () => wi({
					scope: Cr(),
					path: e(),
					fromFile: !0
				}), t;
			})()
		}), null), J(t, R(B, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = u5(), n = t.firstChild;
				return J(t, e, n), J(n, Y), t;
			})()
		}), c);
		var d = r;
		return typeof d == "function" ? q(d, l) : r = l, T((e) => {
			var n = !!Y(), r = !Y(), i = Y() ?? "";
			return n !== e.e && t.classList.toggle("open", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && G(s, "title", e.a = i), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), t;
	})();
}
W(["click"]);
// src/web/conversation/review/goto.ts
async function f5(e, t, n) {
	Ei(), await Z(() => !yi(), 2e3), e.ensureLoaded(t), $n(t, { align: "start" });
	let r = await Z(() => {
		let n = e.state.turns[t];
		return n?.state === "data" ? n : null;
	}, 4e3);
	if (!r) return;
	for (let e of r.turn.items) e.kind === "tools" && e.calls.some((e) => e.id === n) && (pn(`g:${e.calls[0].id}`, !0), pn(`c:${n}`, !0));
	let i = await Z(() => document.querySelector(`[data-call="${CSS.escape(n)}"]`), 4e3);
	i && (await aa(i), rr(), window.scrollBy({
		top: i.getBoundingClientRect().top - na() - 8,
		behavior: "instant"
	}), i.querySelector("summary")?.focus({ preventScroll: !0 }));
}
// src/web/conversation/review/FileList.tsx
var p5 = /*#__PURE__*/ U("<div class=\"rv-note rv-dim\"data-testid=rv-list-cut>Showing <!> of <!> files: not all are listed."), m5 = /*#__PURE__*/ U("<nav class=rv-list aria-label=\"Changed files\"data-testid=rv-list><ul>"), h5 = /*#__PURE__*/ U("<span class=add>+"), g5 = /*#__PURE__*/ U("<span class=del>−"), _5 = /*#__PURE__*/ U("<li><button type=button class=rv-li data-testid=rv-li><span class=rv-li-path><span class=rv-li-dir></span><span class=rv-li-name></span></span><span class=rv-li-counts></span><span class=rv-tick aria-hidden=true>"), v5 = /*#__PURE__*/ U("<span class=rv-dim> edit<!> · turn<!> ");
function y5(e) {
	return (() => {
		var t = m5(), n = t.firstChild;
		return J(t, R(B, {
			get when() {
				return e.truncated;
			},
			get children() {
				var t = p5(), n = t.firstChild.nextSibling, r = n.nextSibling.nextSibling;
				return r.nextSibling, J(t, () => e.files.length.toLocaleString("en-US"), n), J(t, () => (e.total ?? 0).toLocaleString("en-US"), r), t;
			}
		}), n), J(n, R(z, {
			get each() {
				return e.files;
			},
			children: (t) => {
				let [n, r] = zu(e.shown(t.path)), i = () => t.add !== void 0 && t.add >= 0;
				return (() => {
					var a = _5(), o = a.firstChild, s = o.firstChild, c = s.firstChild, l = c.nextSibling, u = s.nextSibling, d = u.nextSibling;
					return o.$$click = () => e.onPick(t.path), J(o, R(nf, { get status() {
						return t.status;
					} }), s), J(c, n), J(l, r), J(u, R(B, {
						get when() {
							return i();
						},
						get fallback() {
							return R(B, {
								get when() {
									return t.edits;
								},
								children: (e) => (() => {
									var n = v5(), r = n.firstChild, i = r.nextSibling, a = i.nextSibling.nextSibling;
									return a.nextSibling, J(n, e, r), J(n, () => e() === 1 ? "" : "s", i), J(n, () => t.turns.length === 1 ? "" : "s", a), J(n, () => t.turns.join(", "), null), n;
								})()
							});
						},
						get children() {
							return [
								(() => {
									var e = h5();
									return e.firstChild, J(e, () => t.add, null), e;
								})(),
								" ",
								(() => {
									var e = g5();
									return e.firstChild, J(e, () => t.del ?? 0, null), e;
								})()
							];
						}
					})), J(d, () => e.viewed(t.path) ? "✓" : ""), T((n) => {
						var r = e.current === t.path, a = !!e.viewed(t.path), s = t.path, c = e.current === t.path ? "true" : void 0, l = `${e.shown(t.path)}, ${t.status ? Vu[t.status] : "changed"}${i() ? `, ${t.add} added, ${t.del ?? 0} removed` : ""}${e.viewed(t.path) ? ", viewed" : ""}`;
						return r !== n.e && o.classList.toggle("current", n.e = r), a !== n.t && o.classList.toggle("viewed", n.t = a), s !== n.a && G(o, "data-path", n.a = s), c !== n.o && G(o, "aria-current", n.o = c), l !== n.i && G(o, "aria-label", n.i = l), n;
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
W(["click"]);
// src/web/conversation/review/live.ts
var b5 = 300;
function x5(e, t) {
	let n = e.state.turns[t];
	if (n?.state !== "data") return "";
	let r = [];
	for (let e of n.turn.items) if (e.kind === "tools") for (let t of e.calls) (t.change || t.status !== "running") && r.push(`${t.id}:${t.change?.ref ?? t.status}`);
	return r.join(",");
}
var S5 = (e) => {
	let t = e.state.index?.turns.at(-1);
	return t && !t.sealed ? t.n : null;
};
function C5(e, t) {
	return x((n) => {
		let r = _i(e.key), i = vi(e.key), a = gi(e.key), o, s = (e) => {
			clearTimeout(o), o = setTimeout(e, b5);
		};
		if (r !== null) E(M(() => S5(t) === r ? x5(t, r) : null, (t, n) => {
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
			let e = S5(t);
			return e === null ? null : x5(t, e);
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
var w5 = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function T5(e) {
	let t = (t) => {
		if (t.isComposing || gn() || d0() || Av() || w5(t.target)) return;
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
function E5(e, t) {
	if (!e.agents.on()) return [];
	let n = e.agents.state, r = /* @__PURE__ */ new Set(), i = e.state.turns[t];
	if (i?.state === "data") {
		for (let e of i.turn.items) if (e.kind === "tools") for (let t of e.calls) t.agent && r.add(t.agent);
	}
	for (let e of n.order) n.agents[e]?.turn === t && r.add(e);
	return [...r].map((e) => n.agents[e]).filter((e) => !!e && (e.edits ?? 0) > 0).sort((e, t) => e.startedAt - t.startedAt).map((e) => e.id);
}
var D5 = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]);
function O5(e, t, n, r) {
	let i = D(() => {
		let n = t(), r = n ? _i(n) : null;
		return r === null ? [] : E5(e, r);
	}, [], { equals: D5 }), a = /* @__PURE__ */ new Map(), [o, s] = C([]);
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
			let o = C5(t, e);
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
var k5 = (e) => e ? `${e.type}${e.description ? `: ${e.description}` : ""}` : "Agent";
function A5(e) {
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
		i !== void 0 && i >= 0 && (t.add += i, t.del += a ?? 0, t.known++), n.key && r?.state === "ready" && Wi(Bi(n.key, e.path), r.data.sig) && t.viewed++;
	}
	return t;
}
var j5 = (e, t, n, r) => [{
	model: e,
	key: t,
	files: n
}, ...r.map((e) => ({
	model: e.model,
	key: e.model.key,
	files: e.model.list().files
}))], M5 = /*#__PURE__*/ U("<button type=button class=rv-icon data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), N5 = /*#__PURE__*/ U("<button type=button class=rv-icon data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), P5 = /*#__PURE__*/ U("<span class=add>+"), F5 = /*#__PURE__*/ U("<span class=del>−"), I5 = /*#__PURE__*/ U("<button type=button class=rv-btn data-testid=rv-list-btn title=\"Files (t)\">Files"), L5 = /*#__PURE__*/ U("<div class=rv-seg role=group aria-label=\"Diff view\"><button type=button class=rv-seg-btn data-testid=rv-unified>Unified</button><button type=button class=rv-seg-btn data-testid=rv-split>Split"), R5 = /*#__PURE__*/ U("<span class=\"rv-dim rv-ago\"data-testid=rv-ago>"), z5 = /*#__PURE__*/ U("<button type=button class=rv-btn data-testid=rv-refresh title=\"Refresh (r)\">"), B5 = /*#__PURE__*/ U("<div class=rv-dropdown data-testid=rv-dropdown>"), V5 = /*#__PURE__*/ U("<div class=rv-side>"), H5 = /*#__PURE__*/ U("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), U5 = /*#__PURE__*/ U("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), W5 = /*#__PURE__*/ U("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), G5 = /*#__PURE__*/ U("<div class=\"rv-note rv-err\"data-testid=rv-refresh-failed> <button type=button class=rv-btn>Retry"), K5 = /*#__PURE__*/ U("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), q5 = /*#__PURE__*/ U("<div class=review-view data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rv-bar data-testid=rv-bar><div class=rv-bar-row><button type=button class=\"btn btn-text\"data-testid=review-back title=\"Back to the conversation (Esc)\">← Conversation</button><h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: </h2><div class=\"rv-seg rv-scopes\"role=group aria-label=Scope><span class=rv-turn-step><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button></span><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><span class=rv-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></span><span class=rv-spacer></span></div></div><div class=rv-body><div class=rv-col data-testid=rv-col><div class=rv-files></div></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), J5 = /*#__PURE__*/ U("<div class=rv-seg role=group aria-label=\"Rendered file or its diff\"><button type=button class=rv-seg-btn aria-pressed=false data-testid=rv-rendered>Rendered</button><button type=button class=rv-seg-btn aria-pressed=true data-testid=rv-diff>Diff"), Y5 = /*#__PURE__*/ U("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), X5 = /*#__PURE__*/ U("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable> <button type=button class=rv-btn>Retry"), Z5 = /*#__PURE__*/ U("<div class=\"rv-note rv-dim\">Loading…"), Q5 = /*#__PURE__*/ U("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), $5 = 900, e7 = 1e3, t7 = 1500;
function n7(e) {
	let t = xu(Ot()), n, r, i, a, [o, s] = C(null), [c, l] = C(), [u, d] = C(0), [f, p] = C(1200), [m, h] = C(!1), [g, _] = C(""), [v, y] = C(Date.now()), [b, x] = C(!1), [S, w] = C(48), O = yi, k = () => O()?.scope ?? null, A = () => e.session.state.index?.meta?.workspace, F = () => o()?.list() ?? {
		state: "loading",
		files: []
	}, I = () => F().files, ee = D(() => I().map((e) => e.path), void 0, { equals: (e, t) => e.length === t.length && e.every((e, n) => e === t[n]) }), te = (e) => I().find((t) => t.path === e) ?? { path: e }, ne = () => u() >= $5, re = () => si() === "split" && ne() ? "split" : "unified", ie = () => f() < e7, ae = () => Ii() && !ie(), oe = () => {
		let e = k();
		return e ? vi(e) : null;
	}, se = (e) => oe() ? e : Tr(A(), e), ce = (e) => oe() ? `${F().root ?? ""}/${e}` : e, le = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), ue = () => n.getBoundingClientRect().top + r.getBoundingClientRect().height, de = () => [...i.querySelectorAll(".rv-files section.rv-file")], fe = (e) => de().find((t) => t.dataset.path === e), pe = null, L = 0, me = 0;
	function he() {
		let e = ue();
		for (let t of de()) {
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
	function ge(e) {
		let t = fe(e.path);
		if (!t) return;
		if (e.old === void 0 && e.new === void 0) return t;
		let n = `tr.dl${e.old === void 0 ? "" : `[data-old="${e.old}"]`}${e.new === void 0 ? "" : `[data-new="${e.new}"]`}`;
		return t.querySelector(n) ?? t;
	}
	function _e() {
		if (!pe || performance.now() > me) {
			pe = null;
			return;
		}
		let e = ge(pe);
		if (!e) return;
		let t = e.matches("section") && (pe.old !== void 0 || pe.new !== void 0) ? 0 : pe.offset, r = e.getBoundingClientRect().top - ue() - t;
		Math.abs(r) >= 1 && (n.scrollTop += r);
	}
	function ve(e) {
		(!pe || performance.now() > me) && (pe = he()), me = performance.now() + t7, e?.(), queueMicrotask(_e), requestAnimationFrame(_e);
	}
	let ye = () => {
		pe = null, L++;
	}, be = /* @__PURE__ */ new Set(), xe, Se = (e) => {
		be.add(e), clearTimeout(xe), xe = setTimeout(() => {
			let e = be.size;
			be = /* @__PURE__ */ new Set(), _(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, Ce = (e) => {
		ve(), Se(e);
	}, we = null;
	E(() => {
		let e = o(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = we?.m === e ? we.files : null;
		if (we = {
			m: e,
			files: t.files
		}, n) for (let e of ju(n, t.files)) Se(e);
	}), E(M(k, (r) => {
		if (j(o)?.dispose(), !r) {
			s(null);
			return;
		}
		let a = wd(r, {
			session: e.session,
			client: t,
			onChange: Ce
		});
		s(a), l(Ui(r).current), a.refresh();
		let c = C5(a, e.session);
		P(() => {
			c(), a.dispose();
		});
		let u = j(O);
		Z(() => (a.list().state !== "loading" || a.list().files.length) && i.isConnected, 8e3).then(() => {
			k() === r && (u?.agent ? Ae(u.agent, u.path) : u?.path ? ke(u.path) : n.scrollTop = Ui(r).scroll);
		});
	})), E(M(() => O()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !O()?.agent && ke(e);
	}, { defer: !0 })), E(M(() => O()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && Ae(e, O()?.path);
	}, { defer: !0 }));
	let Te = O5(e.session, k, t, Ce);
	E(M(() => !!O(), (e) => {
		X().classList.toggle("review-open", e), e && queueMicrotask(() => a?.focus({ preventScroll: !0 }));
	})), P(() => X().classList.remove("review-open"));
	let Ee = () => {
		let e = k();
		e && (Ui(e).scroll = n.scrollTop);
	};
	N(() => {
		P(ki());
		let e = new ResizeObserver(() => {
			d(i.clientWidth), p(n.clientWidth);
			let e = r.getBoundingClientRect().height;
			n.style.setProperty("--rv-bar-h", `${e}px`), w(e), _e();
		});
		e.observe(i), e.observe(n), e.observe(r);
		let t = new ResizeObserver(() => _e());
		t.observe(i.querySelector(".rv-files")), P(() => {
			e.disconnect(), t.disconnect();
		});
		let a = setInterval(() => y(Date.now()), 5e3);
		P(() => clearInterval(a));
	});
	let De, Oe = /* @__PURE__ */ new Set();
	E(() => {
		if (I(), !O()) return;
		De?.disconnect(), Oe.clear();
		let e = Math.ceil(S());
		De = new IntersectionObserver((e) => {
			for (let t of e) {
				let e = t.target.dataset.path;
				!t.isIntersecting && t.boundingClientRect.top < (t.rootBounds?.top ?? 0) ? Oe.add(e) : Oe.delete(e);
			}
			let t = I().map((e) => e.path), n = t[0];
			for (let e of t) Oe.has(e) && (n = e);
			l(n);
			let r = k();
			r && (Ui(r).current = n);
		}, {
			root: n,
			rootMargin: `-${e + 2}px 0px 0px 0px`,
			threshold: [0, 1]
		}), queueMicrotask(() => {
			for (let e of i.querySelectorAll(".rv-files .rv-sentinel")) De.observe(e);
		});
	}), P(() => De?.disconnect());
	function ke(e) {
		ye(), h(!1);
		let t = ++L, r = 0, i = () => {
			if (t !== L) return;
			let a = fe(e);
			if (!a) return r++ < 30 ? requestAnimationFrame(i) : void 0;
			let o = a.getBoundingClientRect().top - ue();
			Math.abs(o) >= 1 && (n.scrollTop += o), l(e), r++ < 20 && setTimeout(i, 50);
		};
		i();
	}
	function Ae(e, t) {
		ye();
		let r = ++L, a = () => {
			let n = i.querySelector(`[data-agent-part="${CSS.escape(e)}"]`);
			return !n || !t ? n : [...n.querySelectorAll("section.rv-file")].find((e) => e.dataset.path === t) ?? null;
		};
		Z(() => (r === L ? a() : null) || (r === L ? null : "gone"), 8e3).then((e) => {
			if (!e || e === "gone" || r !== L) return;
			let t = 0, i = () => {
				if (r !== L) return;
				let e = a();
				if (!e) return;
				let o = e.getBoundingClientRect().top - ue();
				Math.abs(o) >= 1 && (n.scrollTop += o), t++ < 20 && setTimeout(i, 50);
			};
			i();
		});
	}
	function je() {
		let e = ue() + 2, t = I()[0]?.path;
		for (let n of de()) if (n.getBoundingClientRect().top <= e) t = n.dataset.path;
		else break;
		return t && t !== c() && l(t), t;
	}
	let Me = () => Math.max(0, I().findIndex((e) => e.path === je())), Ne = 0;
	async function Pe(e, t) {
		let r = ++Ne, i = ue(), a = (e) => {
			let t = e.closest("section")?.querySelector(".rv-fhead");
			return e.getBoundingClientRect().top - i - (t?.getBoundingClientRect().height ?? 36);
		}, s = (e) => {
			L++, n.scrollTop += a(e);
			let t = e.closest("section")?.getAttribute("data-path");
			return t && l(t), e;
		}, c = I(), u = t?.closest(".rv-files section.rv-file"), d = u ? Math.max(0, c.findIndex((e) => e.path === u.dataset.path)) : Me(), f = fe(c[d]?.path ?? ""), p = f ? [...f.querySelectorAll(".diff-hunk-head")] : [], m = t ? p.filter((e) => e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) : [], h = t ? e > 0 ? p.find((e) => t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) : m.at(-2) : e > 0 ? p.find((e) => a(e) > 2) : [...p].reverse().find((e) => a(e) < -2);
		if (h) return s(h);
		for (let t = d + e; t >= 0 && t < c.length; t += e) {
			let i = c[t], a = Bi(k(), i.path);
			(Vi(a).collapsed ?? Lu({
				path: i.path,
				status: i.status,
				add: i.add ?? 0,
				del: i.del ?? 0
			})) && Hi(a, { collapsed: !1 }), L++;
			let l = fe(i.path);
			l && (n.scrollTop += l.getBoundingClientRect().top - ue());
			let u = await Z(() => {
				let t = fe(i.path), n = o()?.file(i.path);
				if (!t || !n || n.state === "loading") return null;
				let r = [...t.querySelectorAll(".diff-hunk-head")];
				return r.length ? e > 0 ? r[0] : r.at(-1) : n.state === "ready" && !n.data.net?.hunks.length && !n.data.edits.some((e) => e.hunks.length) ? "none" : null;
			}, 4e3, () => r !== Ne);
			if (r !== Ne || !u) return null;
			if (u !== "none") return await new Promise((e) => requestAnimationFrame(e)), s(u);
		}
		return null;
	}
	P(X8({
		step: Pe,
		userMoved: ye
	})), N(() => {
		let e;
		E(M(() => !!O(), (t) => {
			e?.(), e = void 0, t && (e = T5({
				close: Ei,
				file: (e) => {
					let t = I()[Me() + e];
					t && ke(t.path);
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
				toggleSplit: () => ve(ui),
				collapseCurrent: () => {
					let e = je();
					if (!e) return;
					let t = Bi(k(), e), n = I().find((t) => t.path === e), r = Vi(t).collapsed ?? Lu({
						path: e,
						status: n?.status,
						add: n?.add ?? 0,
						del: n?.del ?? 0
					});
					Hi(t, { collapsed: !r }), r || ke(e);
				},
				toggleAll: () => {
					let e = k(), t = I().some((t) => !(Vi(Bi(e, t.path)).collapsed ?? Lu({
						path: t.path,
						status: t.status,
						add: t.add ?? 0,
						del: t.del ?? 0
					})));
					ve(() => {
						for (let n of I()) Hi(Bi(e, n.path), { collapsed: t });
					});
				},
				markViewed: () => {
					let e = je(), t = e ? o()?.file(e) : void 0;
					if (!e || t?.state !== "ready") return;
					let n = Bi(k(), e);
					Wi(n, t.data.sig) ? (Ki(n, null), Hi(n, { collapsed: !1 })) : (Ki(n, t.data.sig), Hi(n, { collapsed: !0 }), ke(e));
				},
				toggleList: () => {
					ie() ? h(!m()) : Li(!Ii());
				},
				switchBase: () => Ti({ scope: k() === "g:head" ? "g:branch" : "g:head" }),
				refresh: () => void Fe(),
				userMoved: ye
			}));
		})), P(() => e?.());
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
	let Ie = D(() => A5(j5(o(), k(), I(), Te()))), Le = () => {
		let e = F().fetchedAt;
		if (!e) return "";
		let t = Math.max(0, Math.round((v() - e) / 1e3));
		return t < 5 ? "fetched just now" : t < 60 ? `fetched ${t} s ago` : `fetched ${Math.round(t / 60)} min ago`;
	}, Re = (e) => {
		let t = _i(k());
		if (t === null) return;
		let n = le(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && Ti({ scope: `t:${r}` });
	}, ze = () => {
		let e = k();
		return e && _i(e) !== null ? e : `t:${le().at(-1) ?? 1}`;
	}, Be = () => {
		let e = k();
		if (!e) return "";
		let t = _i(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, He = () => R(y5, {
		get files() {
			return I();
		},
		get current() {
			return c();
		},
		shown: se,
		onPick: ke,
		get total() {
			return F().total;
		},
		get truncated() {
			return !!F().truncated;
		},
		viewed: (e) => {
			let t = o()?.file(e);
			return t?.state === "ready" && Wi(Bi(k(), e), t.data.sig);
		}
	});
	return (() => {
		var t = q5(), s = t.firstChild, c = s.firstChild, l = c.firstChild, u = l.nextSibling;
		u.firstChild;
		var d = u.nextSibling, f = d.firstChild, p = f.firstChild;
		p.firstChild;
		var _ = f.nextSibling, v = _.nextSibling, y = v.nextSibling, x = d.nextSibling, S = x.firstChild, C = S.nextSibling, w = C.firstChild.nextSibling, E = w.nextSibling.nextSibling;
		E.nextSibling, x.nextSibling;
		var D = s.nextSibling, A = D.firstChild, j = A.firstChild, M = D.nextSibling;
		t.$$touchstart = ye, t.addEventListener("wheel", (e) => {
			e.stopPropagation(), ye();
		}), t.addEventListener("scroll", Ee);
		var N = n;
		typeof N == "function" ? q(N, t) : n = t;
		var P = r;
		typeof P == "function" ? q(P, s) : r = s, K(l, "click", Ei, !0);
		var ue = a;
		typeof ue == "function" ? q(ue, u) : a = u, J(u, Be, null), J(c, R(B, {
			get when() {
				return H(() => !!O()?.fromFile)() && O()?.path;
			},
			children: (e) => (() => {
				var t = J5(), n = t.firstChild;
				return n.$$click = () => Di(e()), t;
			})()
		}), d), p.$$click = () => Ti({ scope: ze() }), J(p, () => _i(ze()), null), J(f, R(B, {
			get when() {
				return _i(k() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = M5();
					return e.$$click = () => Re(-1), T(() => e.disabled = !le().some((e) => e < _i(k()))), e;
				})(), (() => {
					var e = N5();
					return e.$$click = () => Re(1), T(() => e.disabled = !le().some((e) => e > _i(k()))), e;
				})()];
			}
		}), null), _.$$click = () => Ti({ scope: "s" }), v.$$click = () => Ti({ scope: "g:head" }), y.$$click = () => Ti({ scope: "g:branch" }), J(x, () => Ie().files, S), J(x, () => Ie().files === 1 ? "" : "s", C), J(x, R(B, {
			get when() {
				return Ie().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = P5();
						return e.firstChild, J(e, () => Ie().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = F5();
						return e.firstChild, J(e, () => Ie().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), C), J(C, () => Ie().viewed, w), J(C, () => Ie().files, E), J(c, R(B, {
			get when() {
				return ie() || !Ii();
			},
			get children() {
				var e = I5();
				return e.$$click = () => ie() ? h(!m()) : Li(!0), T(() => G(e, "aria-expanded", m())), e;
			}
		}), null), J(c, R(B, {
			get when() {
				return ne();
			},
			get children() {
				var e = L5(), t = e.firstChild, n = t.nextSibling;
				return t.$$click = () => {
					si() !== "unified" && ve(ui);
				}, n.$$click = () => {
					si() !== "split" && ve(ui);
				}, T((e) => {
					var r = re() === "unified", i = re() === "split";
					return r !== e.e && G(t, "aria-pressed", e.e = r), i !== e.t && G(n, "aria-pressed", e.t = i), e;
				}, {
					e: void 0,
					t: void 0
				}), e;
			}
		}), null), J(c, R(B, {
			get when() {
				return oe();
			},
			get children() {
				return [(() => {
					var e = R5();
					return J(e, Le), e;
				})(), (() => {
					var e = z5();
					return e.$$click = () => void Fe(), J(e, () => b() ? "Refreshing…" : "Refresh"), T(() => e.disabled = b()), e;
				})()];
			}
		}), null), J(s, R(B, {
			get when() {
				return H(() => !!oe())() && F().base;
			},
			children: (e) => (() => {
				var t = Y5();
				return t.firstChild, J(t, () => e().label, null), t;
			})()
		}), null), J(s, R(B, {
			get when() {
				return H(() => !!m())() && ie();
			},
			get children() {
				var e = B5();
				return e.$$keydown = (e) => {
					e.key === "Escape" && (e.stopPropagation(), h(!1));
				}, J(e, He), e;
			}
		}), null), J(D, R(B, {
			get when() {
				return ae();
			},
			get children() {
				var e = V5();
				return J(e, He), e;
			}
		}), A);
		var de = i;
		return typeof de == "function" ? q(de, A) : i = A, J(A, R(Ve, { get children() {
			return [
				R(V, {
					get when() {
						return F().state === "unavailable" || F().state === "error" && !I().length;
					},
					get children() {
						var e = H5(), t = e.firstChild, n = t.nextSibling;
						return J(e, (() => {
							var e = H(() => !!F().notServed);
							return () => e() ? "The review is not available through this app version." : F().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void Fe(), e;
					}
				}),
				R(V, {
					get when() {
						return H(() => F().state === "loading")() && !I().length;
					},
					get children() {
						return U5();
					}
				}),
				R(V, {
					get when() {
						return H(() => !I().length)() && !Te().length;
					},
					get children() {
						var e = W5(), t = e.firstChild.nextSibling;
						return t.nextSibling, J(e, () => Be().toLowerCase(), t), e;
					}
				})
			];
		} }), j), J(A, R(B, {
			get when() {
				return H(() => F().state === "error")() && I().length;
			},
			get children() {
				var e = G5(), t = e.firstChild, n = t.nextSibling;
				return J(e, () => F().message, t), n.$$click = () => void Fe(), e;
			}
		}), j), J(A, R(B, {
			get when() {
				return Te().length;
			},
			get children() {
				var e = K5(), t = e.firstChild.nextSibling;
				return t.firstChild, J(t, (() => {
					var e = H(() => !!I().length);
					return () => e() ? `${I().length} file${I().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), j), J(j, R(B, {
			get when() {
				return o();
			},
			keyed: !0,
			children: (t) => R(z, {
				get each() {
					return ee();
				},
				children: (r, i) => R(rf, {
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
						return se(r);
					},
					get absolute() {
						return ce(r);
					},
					scroller: () => n,
					onShowInConversation: (t, n) => void f5(e.session, t, n),
					onOpenTurn: (e, t) => Ti({
						scope: `t:${e}`,
						path: t
					}),
					onRendered: _e
				})
			})
		})), J(A, R(z, {
			get each() {
				return Te();
			},
			children: (t) => R(r7, {
				get session() {
					return e.session;
				},
				part: t,
				get mode() {
					return re();
				},
				shown: se,
				absolute: ce,
				scroller: () => n,
				onRendered: _e
			})
		}), null), J(M, g), T((e) => {
			var n = !ni(), r = !O(), i = _i(k() ?? "s") !== null, a = k() === "s", o = k() === "g:head", s = k() === "g:branch", c = !!ae();
			return n !== e.e && t.classList.toggle("rv-flush", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && G(p, "aria-pressed", e.a = i), a !== e.o && G(_, "aria-pressed", e.o = a), o !== e.i && G(v, "aria-pressed", e.i = o), s !== e.n && G(y, "aria-pressed", e.n = s), c !== e.s && D.classList.toggle("with-list", e.s = c), e;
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
function r7(e) {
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
		var s = Q5(), c = s.firstChild, l = c.firstChild.nextSibling.nextSibling, u = l.firstChild.nextSibling;
		u.nextSibling;
		var d = l.nextSibling;
		return J(c, () => k5(t()), l), J(l, () => r().length, u), J(l, () => r().length === 1 ? "" : "s", null), J(c, R(B, {
			get when() {
				return r().length;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = P5();
						return e.firstChild, J(e, () => o().add.toLocaleString("en-US"), null), e;
					})(),
					" ",
					(() => {
						var e = F5();
						return e.firstChild, J(e, () => o().del.toLocaleString("en-US"), null), e;
					})()
				];
			}
		}), d), d.$$click = () => void gy(e.session, e.part.id), J(s, R(Ve, { get children() {
			return [R(V, {
				get when() {
					return n().state === "unavailable" || n().state === "error" && !r().length;
				},
				get children() {
					var t = X5(), r = t.firstChild, i = r.nextSibling;
					return J(t, (() => {
						var e = H(() => !!n().notServed);
						return () => e() ? "This agent's changes are not available through this app version." : n().message || "The agent's changes could not be loaded.";
					})(), r), i.$$click = () => void e.part.model.refresh(), t;
				}
			}), R(V, {
				get when() {
					return H(() => n().state === "loading")() && !r().length;
				},
				get children() {
					return Z5();
				}
			})];
		} }), null), J(s, R(z, {
			get each() {
				return i();
			},
			children: (t, n) => R(rf, {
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
				onShowInConversation: (t, n) => void _y(e.session, e.part.id, n),
				onOpenTurn: () => {},
				get onRendered() {
					return e.onRendered;
				}
			})
		}), null), T((n) => {
			var r = e.part.id, i = `Changes by ${k5(t())}`, a = t()?.turn === void 0, o = t()?.turn === void 0 ? "not placed yet" : void 0, c = `Show ${k5(t())} in the conversation`;
			return r !== n.e && G(s, "data-agent-part", n.e = r), i !== n.t && G(s, "aria-label", n.t = i), a !== n.a && (d.disabled = n.a = a), o !== n.o && G(d, "title", n.o = o), c !== n.i && G(d, "aria-label", n.i = c), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0
		}), s;
	})();
}
W([
	"touchstart",
	"click",
	"keydown"
]);
var i7 = (e, t, n) => n <= 700 && Math.abs(e) >= 60 && Math.abs(e) >= 1.6 * Math.abs(t), a7 = ".mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer";
function o7(e, t = null, n = a7) {
	for (let r = e; r && r !== t && r !== document.body; r = r.parentElement) {
		if (r.matches(n)) return !0;
		if (r.scrollWidth > r.clientWidth + 1) {
			let e = getComputedStyle(r).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function s7() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		!yi() && !Ln() && n && r && r.contains(n) && !o7(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || gn() || Y() || yi() || Ln() || d0() || on() || Av() || p6()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x;
		i7(i, r.clientY - n.y, t.timeStamp - n.t) && (i > 0 ? r4() : i4());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/review/phone/swipe.ts
var c7 = "input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu";
function l7(e, t) {
	let n = null, r = (t) => {
		if (n = null, t.touches.length !== 1) return;
		let r = t.target;
		r && !o7(r, e, c7) && (n = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, i = (e) => {
		let r = n;
		if (n = null, !r || e.changedTouches.length !== 1 || e.touches.length) return;
		let i = e.changedTouches[0], a = i.clientX - r.x;
		i7(a, i.clientY - r.y, e.timeStamp - r.t) && (a < 0 ? t.next() : t.prev());
	}, a = () => {
		n = null;
	};
	return e.addEventListener("touchstart", r, { passive: !0 }), e.addEventListener("touchend", i, { passive: !0 }), e.addEventListener("touchcancel", a, { passive: !0 }), () => {
		e.removeEventListener("touchstart", r), e.removeEventListener("touchend", i), e.removeEventListener("touchcancel", a);
	};
}
// src/web/conversation/review/phone/ReviewPhone.tsx
var u7 = /*#__PURE__*/ U("<h2 class=rv-title tabindex=-1 data-testid=rv-title>Changes: "), d7 = /*#__PURE__*/ U("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-prev aria-label=\"Previous turn that changed files\">‹"), f7 = /*#__PURE__*/ U("<button type=button class=\"rv-seg-btn rvp-step\"data-testid=rv-turn-next aria-label=\"Next turn that changed files\">›"), p7 = /*#__PURE__*/ U("<span class=add>+"), m7 = /*#__PURE__*/ U("<span class=del>−"), h7 = /*#__PURE__*/ U("<div class=rv-empty data-testid=rv-unavailable role=status> <button type=button class=rv-btn data-testid=rv-retry>Retry"), g7 = /*#__PURE__*/ U("<div class=\"rv-empty rv-dim\"data-testid=rv-list-loading>Loading…"), _7 = /*#__PURE__*/ U("<div class=\"rv-empty rv-dim\"data-testid=rv-no-changes>No changes in <!>."), v7 = /*#__PURE__*/ U("<h3 class=rv-part-head data-testid=rv-claude-head>Claude<span class=rv-dim> · "), y7 = /*#__PURE__*/ U("<button type=button role=menuitem data-testid=rvp-view>"), b7 = /*#__PURE__*/ U("<div class=rvp-menu role=menu data-testid=rvp-menu><button type=button role=menuitem data-testid=rvp-copy-path></button><button type=button role=menuitemcheckbox data-testid=rvp-wrap></button><button type=button role=menuitemcheckbox data-testid=rvp-viewed>"), x7 = /*#__PURE__*/ U("<div class=rvp-screen data-testid=rvp-file-screen><div class=rvp-bar><div class=rvp-row><button type=button class=rvp-back data-testid=rvp-back-list aria-label=\"Back to the files\">← Files</button><h2 class=rvp-path tabindex=-1 data-testid=rvp-path></h2><button type=button class=rvp-more data-testid=rvp-menu-btn aria-label=\"File actions\"aria-haspopup=menu>⋯</button></div></div><div class=\"rvp-scroll rvp-file\"data-testid=rvp-file></div><div class=rvp-pager role=group aria-label=\"Files and hunks\"data-testid=rvp-pager><button type=button data-testid=rvp-prev aria-label=\"Previous file\">‹ file</button><span class=rvp-pos data-testid=rvp-pos aria-live=polite> / </span><button type=button data-testid=rvp-next aria-label=\"Next file\">file ›</button><span class=rv-spacer></span><button type=button data-testid=rvp-hunk-prev aria-label=\"Previous hunk\">▲</button><button type=button data-testid=rvp-hunk-next aria-label=\"Next hunk\">▼"), S7 = /*#__PURE__*/ U("<div class=\"review-view review-phone\"data-testid=review-view role=region aria-label=\"Review of changes\"><div class=rvp-screen data-testid=rvp-list-screen><div class=rvp-bar data-testid=rv-bar><div class=rvp-row><button type=button class=rvp-back data-testid=review-back>← Conversation</button></div><div class=\"rv-seg rvp-scopes\"role=group aria-label=Scope data-testid=rvp-scopes><button type=button class=rv-seg-btn data-testid=rv-scope-turn>Turn </button><button type=button class=rv-seg-btn data-testid=rv-scope-session>Session</button><button type=button class=rv-seg-btn data-testid=rv-scope-head>Working tree</button><button type=button class=rv-seg-btn data-testid=rv-scope-branch>Branch</button></div><div class=rvp-totals data-testid=rv-totals> file<span class=rv-dim data-testid=rv-viewed-count> · <!> of <!> viewed</span></div></div><div class=rvp-scroll data-testid=rvp-list></div></div><div class=sr-only role=status aria-live=polite data-testid=rv-live>"), C7 = /*#__PURE__*/ U("<div class=\"rv-base rv-dim\"data-testid=rv-base>Compared with "), w7 = /*#__PURE__*/ U("<div class=\"rv-note rv-dim\"data-testid=rv-agent-unavailable>"), T7 = /*#__PURE__*/ U("<section class=rv-agent-part data-testid=rv-agent-part><h3 class=rv-part-head data-testid=rv-agent-head><span class=rv-part-mark aria-hidden=true>⚇</span> <span class=rv-dim> · <!> file</span><button type=button class=\"rv-btn rv-part-show\"data-testid=rv-agent-show>Show in conversation"), E7 = /*#__PURE__*/ U("<span class=rv-counts data-testid=rv-counts><span class=add>+</span> <span class=del>−"), D7 = /*#__PURE__*/ U("<span class=rv-dim data-testid=rvp-viewed-mark>✓ viewed"), O7 = /*#__PURE__*/ U("<section class=rvp-fbody data-testid=rv-file><div class=rvp-fhead>"), k7 = /*#__PURE__*/ U("<span class=rv-marker tabindex=0 data-testid=rv-marker><span class=sr-only>: "), A7 = /*#__PURE__*/ U("<div class=rv-note data-testid=rv-loading>Loading…"), j7 = /*#__PURE__*/ U("<div class=\"rv-note rv-err\"data-testid=rv-file-error> <button type=button class=rv-btn data-testid=rv-retry-file>Retry"), M7 = 1500, N7 = (e) => e.toLocaleString("en-US");
function P7(e) {
	let t = xu(Ot()), n, r, i, [a, o] = C(null), [s, c] = C(null), [l, u] = C(null), [d, f] = C(!1), [p, m] = C(null), [h, g] = C(""), [_, v] = C(!1), y = yi, b = () => y()?.scope ?? null, x = () => e.session.state.index?.meta?.workspace, S = () => a()?.list() ?? {
		state: "loading",
		files: []
	}, w = () => S().files, O = () => {
		let e = b();
		return e ? vi(e) : null;
	}, k = (e) => O() ? e : Tr(x(), e), A = (e) => O() ? `${S().root ?? ""}/${e}` : e, F = D(() => [...new Set((e.session.state.index?.files ?? []).flatMap((e) => e.turns))].sort((e, t) => e - t)), I = () => {
		let e = l();
		return e ? L().find((t) => t.id === e)?.model ?? null : a();
	}, ee = () => I()?.key ?? b(), te = () => I()?.list().files ?? [], ne = () => te().findIndex((e) => e.path === s()), re = (e) => te().find((t) => t.path === e) ?? { path: e }, ie = null, ae = 0;
	function oe() {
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
	function se() {
		if (!ie || performance.now() > ae || !r) {
			ie = null;
			return;
		}
		let e = ie.old === void 0 ? `tr.dl[data-new="${ie.new}"]` : `tr.dl[data-old="${ie.old}"]`, t = r.querySelector(e);
		if (!t) return;
		let n = t.getBoundingClientRect().top - r.getBoundingClientRect().top - ie.offset;
		Math.abs(n) >= 1 && (r.scrollTop += n);
	}
	let ce = () => {
		(!ie || performance.now() > ae) && (ie = oe()), ae = performance.now() + M7, queueMicrotask(se), requestAnimationFrame(se);
	}, le = /* @__PURE__ */ new Set(), ue, de = (e) => {
		le.add(e), clearTimeout(ue), ue = setTimeout(() => {
			let e = le.size;
			le = /* @__PURE__ */ new Set(), g(`Updated: ${e} file${e === 1 ? "" : "s"} changed`);
		}, 200);
	}, fe = (e) => {
		e === j(s) && ce(), de(e);
	}, pe = null;
	E(() => {
		let e = a(), t = e?.list();
		if (!e || t?.state !== "ready") return;
		let n = pe?.m === e ? pe.files : null;
		if (pe = {
			m: e,
			files: t.files
		}, n) for (let e of ju(n, t.files)) de(e);
	}), P(() => clearTimeout(ue)), E(M(b, (r) => {
		if (j(a)?.dispose(), f(!1), !r) {
			o(null), c(null);
			return;
		}
		let i = wd(r, {
			session: e.session,
			client: t,
			onChange: fe
		});
		o(i), i.refresh();
		let s = C5(i, e.session);
		P(() => {
			s(), i.dispose();
		});
		let l = j(y), d = Ui(r), p = l?.agent ? null : l?.path ?? d.open ?? null;
		m(null), u(null), c(p), l?.agent ? me(l.agent) : p || requestAnimationFrame(() => {
			n.scrollTop = d.scroll;
		});
	}));
	let L = O5(e.session, b, t, fe);
	function me(e) {
		c(null), u(null), Z(() => n.querySelector(`[data-agent-part="${CSS.escape(e)}"]`), 8e3).then((e) => {
			e && (n.scrollTop += e.getBoundingClientRect().top - n.getBoundingClientRect().top);
		});
	}
	E(M(() => y()?.agent, (e, t) => {
		e && e !== t && t !== void 0 && me(e);
	}, { defer: !0 })), E(M(() => y()?.path, (e, t) => {
		e && t !== void 0 && e !== t && !y()?.agent && he(e);
	}, { defer: !0 })), E(M([s, I], ([e, t]) => {
		let n = j(b);
		n && !j(l) && (Ui(n).open = e ?? void 0), e && t && (t.want(e), P(() => t.unwant(e)));
	})), E(M(() => !!y(), (e) => {
		X().classList.toggle("review-open", e), e && queueMicrotask(() => i?.focus({ preventScroll: !0 }));
	})), P(() => X().classList.remove("review-open")), N(() => P(ki())), N(() => {
		let e = (e) => {
			y() && e.key === "Escape" && !d0() && (e.preventDefault(), d() ? f(!1) : s() ? ge() : Ei());
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	function he(e, t = null, a = j(l)) {
		let o = b();
		o && !s() && (Ui(o).scroll = n.scrollTop), ie = null, f(!1), m(t), u(a), c(e), queueMicrotask(() => {
			r && (r.scrollTop = 0), i?.focus({ preventScroll: !0 });
		});
	}
	function ge() {
		let e = b(), t = s();
		f(!1), c(null), requestAnimationFrame(() => {
			e && (n.scrollTop = Ui(e).scroll), ((t ? n.querySelector(`.rv-li[data-path="${CSS.escape(t)}"]`) : null) ?? i)?.focus({ preventScroll: !0 });
		});
	}
	let _e = (e) => {
		let t = te()[ne() + e];
		t && he(t.path, e > 0 ? "next" : "prev");
	};
	function ve(e) {
		if (!r) return;
		let t = r.getBoundingClientRect().top, n = [...r.querySelectorAll(".diff-hunk-head")], i = (e) => e.getBoundingClientRect().top - t, a = e > 0 ? n.find((e) => i(e) > 2) : [...n].reverse().find((e) => i(e) < -2);
		ie = null, a ? r.scrollTop += i(a) : e < 0 && (r.scrollTop = 0);
	}
	let ye = (e) => {
		let t = _i(b());
		if (t === null) return;
		let n = F(), r = e > 0 ? n.find((e) => e > t) : [...n].reverse().find((e) => e < t);
		r !== void 0 && Ti({ scope: `t:${r}` });
	}, be = () => {
		let e = b();
		return e && _i(e) !== null ? e : `t:${F().at(-1) ?? 1}`;
	}, xe = () => {
		let e = b();
		if (!e) return "";
		let t = _i(e);
		return t === null ? e === "s" ? "Session" : e === "g:head" ? "Working tree" : "Branch" : `Turn ${t}`;
	}, Se = D(() => A5(j5(a(), b(), w(), L()))), Ce = (e) => {
		let t = a()?.file(e);
		return t?.state === "ready" && Wi(Bi(b(), e), t.data.sig);
	}, we = () => {
		let e = I(), t = s();
		return e && t ? e.file(t) : void 0;
	}, Te = () => {
		let e = we();
		return e?.state === "ready" ? e.data : void 0;
	}, Ee = () => Bi(ee(), s()), De = () => $d(Te(), ee(), Vi(Ee()).view), Oe = (e) => {
		let t = I()?.file(e);
		return t?.state === "ready" && Wi(Bi(ee(), e), t.data.sig);
	}, ke = async () => {
		let e = s();
		if (e) {
			try {
				await navigator.clipboard.writeText(k(e));
			} catch {
				return;
			}
			v(!0), setTimeout(() => v(!1), 1500);
		}
	}, Ae = () => {
		let e = Te();
		e && (Wi(Ee(), e.sig) ? Ki(Ee(), null) : Ki(Ee(), e.sig), f(!1));
	}, je = () => {
		let e = s();
		if (!e) return "";
		let t = Te(), n = re(e), r = t?.status ?? n.status, i = t?.add ?? n.add, a = t?.del ?? n.del;
		return `${k(e)}, ${r ? Vu[r] : "changed"}${i !== void 0 && i >= 0 ? `, ${i} added, ${a ?? 0} removed` : ""}`;
	}, Me = (e) => {
		r = e;
		let t = l7(e, {
			next: () => _e(1),
			prev: () => _e(-1)
		});
		P(() => {
			t(), r === e && (r = void 0);
		});
	};
	return (() => {
		var t = S7(), o = t.firstChild, c = o.firstChild, u = c.firstChild, m = u.firstChild, g = u.nextSibling, v = g.firstChild;
		v.firstChild;
		var x = v.nextSibling, C = x.nextSibling, E = C.nextSibling, D = g.nextSibling, M = D.firstChild, N = M.nextSibling, P = N.firstChild.nextSibling, ae = P.nextSibling.nextSibling;
		ae.nextSibling;
		var oe = c.nextSibling, ce = o.nextSibling;
		K(m, "click", Ei, !0), J(u, R(B, {
			get when() {
				return !s();
			},
			get children() {
				var e = u7();
				e.firstChild;
				var t = i;
				return typeof t == "function" ? q(t, e) : i = e, J(e, xe, null), e;
			}
		}), null), v.$$click = () => Ti({ scope: be() }), J(v, () => _i(be()), null), J(g, R(B, {
			get when() {
				return _i(b() ?? "s") !== null;
			},
			get children() {
				return [(() => {
					var e = d7();
					return e.$$click = () => ye(-1), T(() => e.disabled = !F().some((e) => e < _i(b()))), e;
				})(), (() => {
					var e = f7();
					return e.$$click = () => ye(1), T(() => e.disabled = !F().some((e) => e > _i(b()))), e;
				})()];
			}
		}), x), x.$$click = () => Ti({ scope: "s" }), C.$$click = () => Ti({ scope: "g:head" }), E.$$click = () => Ti({ scope: "g:branch" }), J(D, () => Se().files, M), J(D, () => Se().files === 1 ? "" : "s", N), J(D, R(B, {
			get when() {
				return Se().known;
			},
			get children() {
				return [
					" ",
					(() => {
						var e = p7();
						return e.firstChild, J(e, () => N7(Se().add), null), e;
					})(),
					" ",
					(() => {
						var e = m7();
						return e.firstChild, J(e, () => N7(Se().del), null), e;
					})()
				];
			}
		}), N), J(N, () => Se().viewed, P), J(N, () => Se().files, ae), J(c, R(B, {
			get when() {
				return H(() => !!O())() && S().base;
			},
			children: (e) => (() => {
				var t = C7();
				return t.firstChild, J(t, () => e().label, null), t;
			})()
		}), null), oe.addEventListener("scroll", () => {
			let e = b();
			e && !s() && (Ui(e).scroll = n.scrollTop);
		});
		var le = n;
		return typeof le == "function" ? q(le, oe) : n = oe, J(oe, R(Ve, { get children() {
			return [
				R(V, {
					get when() {
						return S().state === "unavailable" || S().state === "error" && !w().length;
					},
					get children() {
						var e = h7(), t = e.firstChild, n = t.nextSibling;
						return J(e, (() => {
							var e = H(() => !!S().notServed);
							return () => e() ? "The review is not available through this app version." : S().message || "The changes could not be loaded.";
						})(), t), n.$$click = () => void a()?.refresh(), e;
					}
				}),
				R(V, {
					get when() {
						return H(() => S().state === "loading")() && !w().length;
					},
					get children() {
						return g7();
					}
				}),
				R(V, {
					get when() {
						return H(() => !w().length)() && !L().length;
					},
					get children() {
						var e = _7(), t = e.firstChild.nextSibling;
						return t.nextSibling, J(e, () => xe().toLowerCase(), t), e;
					}
				})
			];
		} }), null), J(oe, R(B, {
			get when() {
				return L().length;
			},
			get children() {
				var e = v7(), t = e.firstChild.nextSibling;
				return t.firstChild, J(t, (() => {
					var e = H(() => !!w().length);
					return () => e() ? `${w().length} file${w().length === 1 ? "" : "s"}` : "no files changed";
				})(), null), e;
			}
		}), null), J(oe, R(y5, {
			get files() {
				return w();
			},
			get current() {
				return H(() => !!l())() ? void 0 : s() ?? void 0;
			},
			shown: k,
			onPick: (e) => he(e, null, null),
			get total() {
				return S().total;
			},
			get truncated() {
				return !!S().truncated;
			},
			viewed: Ce
		}), null), J(oe, R(z, {
			get each() {
				return L();
			},
			children: (t) => {
				let n = () => t.model.list().files, r = (e) => {
					let n = t.model.file(e);
					return n?.state === "ready" && Wi(Bi(t.model.key, e), n.data.sig);
				};
				return (() => {
					var i = T7(), a = i.firstChild, o = a.firstChild.nextSibling.nextSibling, c = o.firstChild.nextSibling;
					c.nextSibling;
					var u = o.nextSibling;
					return J(a, () => k5(e.session.agents.state.agents[t.id]), o), J(o, () => n().length, c), J(o, () => n().length === 1 ? "" : "s", null), u.$$click = () => void gy(e.session, t.id), J(i, R(B, {
						get when() {
							return t.model.list().state === "unavailable" || t.model.list().state === "error";
						},
						get children() {
							var e = w7();
							return J(e, () => t.model.list().notServed ? "This agent's changes are not available through this app version." : "The agent's changes could not be loaded."), e;
						}
					}), null), J(i, R(y5, {
						get files() {
							return n();
						},
						get current() {
							return H(() => l() === t.id)() ? s() ?? void 0 : void 0;
						},
						shown: k,
						onPick: (e) => he(e, null, t.id),
						viewed: r
					}), null), T((n) => {
						var r = t.id, a = e.session.agents.state.agents[t.id]?.turn === void 0, o = `Show ${k5(e.session.agents.state.agents[t.id])} in the conversation`;
						return r !== n.e && G(i, "data-agent-part", n.e = r), a !== n.t && (u.disabled = n.t = a), o !== n.a && G(u, "aria-label", n.a = o), n;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), i;
				})();
			}
		}), null), J(t, R(B, {
			get when() {
				return H(() => !!I())() && s();
			},
			get children() {
				var t = x7(), n = t.firstChild, a = n.firstChild.firstChild, o = a.nextSibling, c = o.nextSibling, u = n.nextSibling, m = u.nextSibling.firstChild, h = m.nextSibling, g = h.firstChild, v = h.nextSibling, y = v.nextSibling.nextSibling, x = y.nextSibling;
				a.$$click = ge;
				var S = i;
				return typeof S == "function" ? q(S, o) : i = o, J(o, () => k(s())), c.$$click = () => f(!d()), J(n, R(B, {
					get when() {
						return d();
					},
					get children() {
						var e = b7(), t = e.firstChild, n = t.nextSibling, r = n.nextSibling;
						return e.$$keydown = (e) => {
							e.key === "Escape" && (e.stopPropagation(), f(!1));
						}, t.$$click = () => void ke(), J(t, () => _() ? "Copied" : "Copy path"), n.$$click = () => {
							zi(!Ri()), f(!1);
						}, J(n, () => Ri() ? "Scroll long lines sideways" : "Wrap long lines"), J(e, R(B, {
							get when() {
								return ef(Te(), ee());
							},
							get children() {
								var e = y7();
								return e.$$click = () => {
									Hi(Ee(), { view: De() === "net" ? "edits" : "net" }), f(!1);
								}, J(e, (() => {
									var e = H(() => De() === "net");
									return () => e() ? b() === "s" ? "Show each turn’s change" : "Show the individual edits" : "Show the net change";
								})()), e;
							}
						}), r), r.$$click = Ae, J(r, () => Oe(s()) ? "Mark not viewed" : "Mark viewed"), T((e) => {
							var t = Ri(), i = Oe(s()), a = !Te();
							return t !== e.e && G(n, "aria-checked", e.e = t), i !== e.t && G(r, "aria-checked", e.t = i), a !== e.a && (r.disabled = e.a = a), e;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), e;
					}
				}), null), u.$$touchstart = () => {
					ie = null;
				}, q(Me, u), J(u, R(B, {
					get when() {
						return s();
					},
					keyed: !0,
					children: (t) => (() => {
						var n = O7(), i = n.firstChild;
						return G(n, "data-path", t), J(i, R(nf, { get status() {
							return Te()?.status ?? re(t).status;
						} }), null), J(i, R(B, {
							get when() {
								return (Te()?.add ?? re(t).add ?? -1) >= 0;
							},
							get children() {
								var e = E7(), n = e.firstChild;
								n.firstChild;
								var r = n.nextSibling.nextSibling;
								return r.firstChild, J(n, () => N7(Te()?.add ?? re(t).add ?? 0), null), J(r, () => N7(Te()?.del ?? re(t).del ?? 0), null), e;
							}
						}), null), J(i, R(B, {
							get when() {
								return Oe(t);
							},
							get children() {
								return D7();
							}
						}), null), J(i, R(z, {
							get each() {
								return Qd(Te());
							},
							children: (e) => (() => {
								var t = k7(), n = t.firstChild;
								return n.firstChild, J(t, () => e.text, n), J(n, () => e.why, null), T(() => G(t, "title", e.why)), t;
							})()
						}), null), J(n, R(Ve, {
							get fallback() {
								return A7();
							},
							get children() {
								return [R(V, {
									get when() {
										return H(() => we()?.state === "error")() && we();
									},
									children: (e) => (() => {
										var n = j7(), r = n.firstChild, i = r.nextSibling;
										return J(n, () => e().message, r), i.$$click = () => I()?.refreshFiles([t]), n;
									})()
								}), R(V, {
									get when() {
										return Te();
									},
									children: (n) => R(af, {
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
											r ? _y(e.session, r, n) : f5(e.session, t, n);
										},
										onOpenTurn: (e, t) => Ti({
											scope: `t:${e}`,
											path: t
										}),
										onRendered: se,
										get data() {
											return n();
										},
										get view() {
											return De();
										}
									})
								})];
							}
						}), null), T((e) => {
							var t = j(p) ?? void 0, r = je();
							return t !== e.e && G(n, "data-slide", e.e = t), r !== e.t && G(n, "aria-label", e.t = r), e;
						}, {
							e: void 0,
							t: void 0
						}), n;
					})()
				})), m.$$click = () => _e(-1), J(h, () => ne() + 1, g), J(h, () => te().length, null), v.$$click = () => _e(1), y.$$click = () => ve(-1), x.$$click = () => ve(1), T((e) => {
					var t = A(s()), n = d(), r = ne() <= 0, i = ne() < 0 || ne() >= te().length - 1;
					return t !== e.e && G(o, "title", e.e = t), n !== e.t && G(c, "aria-expanded", e.t = n), r !== e.a && (m.disabled = e.a = r), i !== e.o && (v.disabled = e.o = i), e;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			}
		}), ce), J(ce, h), T((e) => {
			var n = !!Ri(), r = !y(), i = !!s(), a = _i(b() ?? "s") !== null, c = b() === "s", l = b() === "g:head", u = b() === "g:branch";
			return n !== e.e && t.classList.toggle("wrap", e.e = n), r !== e.t && (t.hidden = e.t = r), i !== e.a && (o.hidden = e.a = i), a !== e.o && G(v, "aria-pressed", e.o = a), c !== e.i && G(x, "aria-pressed", e.i = c), l !== e.n && G(C, "aria-pressed", e.n = l), u !== e.s && G(E, "aria-pressed", e.s = u), e;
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
W([
	"click",
	"keydown",
	"touchstart"
]);
// src/web/conversation/asks/forms.tsx
var F7 = /*#__PURE__*/ U("<div class=ask-tool>"), I7 = /*#__PURE__*/ U("<pre class=ask-input>"), L7 = /*#__PURE__*/ U("<div class=ask-qtext>"), R7 = /*#__PURE__*/ U("<ul class=ask-opts-ro>"), z7 = /*#__PURE__*/ U("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), B7 = /*#__PURE__*/ U("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), V7 = /*#__PURE__*/ U("<span class=ask-desc> "), H7 = /*#__PURE__*/ U("<li>"), U7 = /*#__PURE__*/ U("<li> <span class=ask-desc>"), W7 = /*#__PURE__*/ U("<div class=ask-err role=alert>"), G7 = /*#__PURE__*/ U("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), K7 = /*#__PURE__*/ U("<div class=ask-qhead>"), q7 = /*#__PURE__*/ U("<span class=ask-desc> (pick any)"), J7 = /*#__PURE__*/ U("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), Y7 = /*#__PURE__*/ U("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), X7 = /*#__PURE__*/ U("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), Z7 = /*#__PURE__*/ U("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), Q7 = /*#__PURE__*/ U("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), $7 = /*#__PURE__*/ U("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), e9 = /*#__PURE__*/ U("<span class=ask-req title=required> *"), t9 = /*#__PURE__*/ U("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), n9 = /*#__PURE__*/ U("<input type=checkbox data-nav data-testid=ask-field>"), r9 = /*#__PURE__*/ U("<select data-nav data-testid=ask-field><option value>—"), i9 = /*#__PURE__*/ U("<option>"), a9 = /*#__PURE__*/ U("<input data-nav data-testid=ask-field>"), o9 = (e) => e && typeof e == "object" ? e : {}, s9 = (e) => typeof e == "string" ? e : e == null ? "" : String(e), c9 = (e) => typeof e == "string" ? { label: e } : {
	label: s9(o9(e).label),
	description: s9(o9(e).description) || void 0
}, l9 = (e) => {
	let t = o9(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: s9(o9(e).question),
		header: s9(o9(e).header) || void 0,
		multiSelect: !!o9(e).multiSelect,
		options: (Array.isArray(o9(e).options) ? o9(e).options : []).map(c9)
	}));
}, u9 = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: s9(o9(e).id) || s9(o9(e).label),
		label: s9(o9(e).label) || s9(o9(e).id),
		description: s9(o9(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, d9 = (e) => {
	let t = o9(e).fields;
	return (Array.isArray(t) ? t : []).map((e) => {
		let t = o9(e);
		return {
			name: s9(t.name),
			label: s9(t.label) || void 0,
			description: s9(t.description) || void 0,
			type: [
				"string",
				"number",
				"boolean",
				"enum"
			].includes(s9(t.type)) ? t.type : "string",
			required: !!t.required,
			options: Array.isArray(t.options) ? t.options : void 0,
			default: t.default
		};
	}).filter((e) => e.name);
};
function f9(e) {
	let t = o9(e.payload);
	if (e.kind === "question") {
		let t = l9(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [s9(t.tool), s9(t.summary) || s9(t.input)].filter(Boolean).join(": ") || "Permission" : s9(t.message) || "A form from an MCP server";
}
var p9 = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], m9 = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function h9(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (m9(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var g9 = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function _9(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function v9(e) {
	return R(B, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return R(y9, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return H(() => e.ask.kind === "question")() ? R(b9, e) : H(() => e.ask.kind === "plan")() ? R(x9, e) : H(() => e.ask.kind === "permission")() ? R(S9, e) : R(C9, e);
		}
	});
}
function y9(e) {
	let t = o9(e.ask.payload);
	return (() => {
		var n = z7(), r = n.firstChild;
		return J(n, R(B, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return R(z, {
					get each() {
						return l9(e.ask.payload);
					},
					children: (e) => (() => {
						var t = B7(), n = t.firstChild, r = n.nextSibling;
						return J(n, () => e.question), J(r, R(z, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = H7();
								return J(t, () => e.label, null), J(t, R(B, {
									get when() {
										return e.description;
									},
									get children() {
										var t = V7();
										return t.firstChild, J(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), J(n, R(B, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return R(gu, {
					get text() {
						return s9(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), J(n, R(B, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = F7();
					return J(e, () => s9(t.tool)), e;
				})(), (() => {
					var e = I7();
					return J(e, () => s9(t.summary) || s9(t.input)), e;
				})()];
			}
		}), r), J(n, R(B, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = L7();
					return J(e, () => s9(t.message)), e;
				})(), (() => {
					var t = R7();
					return J(t, R(z, {
						get each() {
							return d9(e.ask.payload);
						},
						children: (e) => (() => {
							var t = U7(), n = t.firstChild, r = n.nextSibling;
							return J(t, () => e.label ?? e.name, n), J(t, () => e.required ? " *" : "", n), J(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function b9(e) {
	let t, n = l9(e.ask.payload), [r, i] = C(n.map(() => [])), [a, o] = C(n.map(() => "")), [s, c] = C(n.map(() => !1)), [l, u] = C("");
	N(() => _9(t));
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
		if (e.isComposing || h9(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (m9(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = g9(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = G7(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !m9(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? q(g, i) : t = i, J(i, R(z, {
			each: n,
			children: (t, n) => (() => {
				var i = J7(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return J(i, R(B, {
					get when() {
						return t.header;
					},
					get children() {
						var e = K7();
						return J(e, () => t.header), e;
					}
				}), c), J(c, () => t.question, null), J(c, R(B, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return q7();
					}
				}), null), J(i, R(z, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = Y7(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), J(s, () => a() + 1), J(c, () => t.multiSelect ? "☐" : "○"), J(l, () => i.label, null), J(l, R(B, {
							get when() {
								return i.description;
							},
							get children() {
								var e = V7();
								return e.firstChild, J(e, () => i.description, null), e;
							}
						}), null), T((i) => {
							var s = n(), c = a(), l = t.multiSelect ? "checkbox" : "radio", u = r()[n()].includes(a()), d = !!r()[n()].includes(a()), f = e.busy;
							return s !== i.e && G(o, "data-q", i.e = s), c !== i.t && G(o, "data-o", i.t = c), l !== i.a && G(o, "role", i.a = l), u !== i.o && G(o, "aria-checked", i.o = u), d !== i.i && o.classList.toggle("on", i.i = d), f !== i.n && (o.disabled = i.n = f), i;
						}, {
							e: void 0,
							t: void 0,
							a: void 0,
							o: void 0,
							i: void 0,
							n: void 0
						}), o;
					})()
				}), l), J(u, () => t.options.length + 1), J(m, () => t.multiSelect ? "☐" : "○"), h.$$input = (e) => {
					d(a, o, n(), e.currentTarget.value), e.currentTarget.value && !s()[n()] && p(n());
				}, T((r) => {
					var a = n(), o = t.multiSelect ? "group" : "radiogroup", c = t.question, u = !!s()[n()], d = n(), f = `Other answer for: ${t.question}`, p = e.busy;
					return a !== r.e && G(i, "data-q", r.e = a), o !== r.t && G(i, "role", r.t = o), c !== r.a && G(i, "aria-label", r.a = c), u !== r.o && l.classList.toggle("on", r.o = u), d !== r.i && G(l, "data-q", r.i = d), f !== r.n && G(h, "aria-label", r.n = f), p !== r.s && (h.disabled = r.s = p), r;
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
		}), c), J(i, R(B, {
			get when() {
				return l();
			},
			get children() {
				var e = W7();
				return J(e, l), e;
			}
		}), c), u.$$click = m, T(() => u.disabled = e.busy), i;
	})();
}
function x9(e) {
	let t, n = o9(e.ask.payload), r = u9(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = C("");
	N(() => _9(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || h9(e, t) || m9(e.target)) return;
		let n = g9(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = X7(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? q(_, l) : t = l, J(u, R(gu, {
			get text() {
				return s9(n.plan);
			},
			class: "ask-plan"
		})), J(d, R(z, {
			each: r,
			children: (t, n) => (() => {
				var r = Z7(), i = r.firstChild;
				return r.$$click = () => o(t), J(i, () => n() + 1), J(r, () => t.label, null), T((t) => {
					var i = n() === 0, a = e.busy;
					return i !== t.e && r.classList.toggle("primary", t.e = i), a !== t.t && (r.disabled = t.t = a), t;
				}, {
					e: void 0,
					t: void 0
				}), r;
			})()
		}), f), f.$$click = s, J(p, () => r.length + 1), m.$$input = (e) => a(e.currentTarget.value), J(h, () => r.length + 1, g), T((t) => {
			var n = e.busy, r = e.busy;
			return n !== t.e && (f.disabled = t.e = n), r !== t.t && (m.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), T(() => m.value = i()), l;
	})();
}
function S9(e) {
	let t, n = o9(e.ask.payload), r = u9(n.choices, wt);
	N(() => _9(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || h9(e, t)) return;
		let n = g9(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = Q7(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? q(f, o) : t = o, J(s, () => s9(n.tool)), J(c, () => s9(n.summary) || s9(n.input)), J(l, R(z, {
			each: r,
			children: (t, n) => (() => {
				var r = Z7(), a = r.firstChild;
				return r.$$click = () => i(t), J(a, () => n() + 1), J(r, () => t.label, null), T((i) => {
					var a = n() === 0, o = t.id === "deny", s = e.busy;
					return a !== i.e && r.classList.toggle("primary", i.e = a), o !== i.t && r.classList.toggle("danger", i.t = o), s !== i.a && (r.disabled = i.a = s), i;
				}, {
					e: void 0,
					t: void 0,
					a: void 0
				}), r;
			})()
		})), J(u, () => r.length, d), o;
	})();
}
function C9(e) {
	let t, n = d9(e.ask.payload), [r, i] = C(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = C("");
	N(() => _9(t));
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
		e.isComposing || h9(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = $7(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? q(m, i) : t = i, J(o, () => s9(o9(e.ask.payload).message)), J(i, R(z, {
			each: n,
			children: (t) => (() => {
				var n = t9(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, J(i, () => t.label ?? t.name, a), J(i, R(B, {
					get when() {
						return t.required;
					},
					get children() {
						return e9();
					}
				}), a), J(a, () => t.description, null), J(n, (() => {
					var n = H(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = n9();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && G(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.checked = r()[t.name]), n;
					})() : H(() => t.type === "enum")() ? (() => {
						var n = r9();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), J(n, R(z, {
							get each() {
								return (t.options ?? []).map(c9);
							},
							children: (e) => (() => {
								var t = i9();
								return J(t, () => e.label), T(() => t.value = e.label), t;
							})()
						}), null), T((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && G(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})() : (() => {
						var n = a9();
						return n.$$input = (e) => s(t.name, e.currentTarget.value), T((r) => {
							var i = t.type === "number" ? "number" : "text", a = t.name, o = e.busy;
							return i !== r.e && G(n, "type", r.e = i), a !== r.t && G(n, "data-name", r.t = a), o !== r.a && (n.disabled = r.a = o), r;
						}, {
							e: void 0,
							t: void 0,
							a: void 0
						}), T(() => n.value = String(r()[t.name])), n;
					})();
				})(), null), n;
			})()
		}), u), J(i, R(B, {
			get when() {
				return a();
			},
			get children() {
				var e = W7();
				return J(e, a), e;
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
W([
	"keydown",
	"keyup",
	"click",
	"input"
]);
// src/web/conversation/asks/AskLayer.tsx
var w9 = /*#__PURE__*/ U("<span class=ask-count data-testid=ask-count> asks"), T9 = /*#__PURE__*/ U("<span class=ask-count>answer on the computer"), E9 = /*#__PURE__*/ U("<kbd>Enter"), D9 = /*#__PURE__*/ U("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open>"), O9 = /*#__PURE__*/ U("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), k9 = /*#__PURE__*/ U("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), A9 = /*#__PURE__*/ U("<div class=ask-err role=alert data-testid=ask-error>"), j9 = /*#__PURE__*/ U("<div class=ask-ended role=status data-testid=ask-ended>");
function M9(e) {
	let t = ur();
	return N(() => P(V0(e.session, Ot(), t() === "phone" ? "phone" : "desktop"))), [R(B, {
		get when() {
			return k0().length;
		},
		get children() {
			return R(N9, {});
		}
	}), R(B, {
		get when() {
			return H(() => !!d0())() && (A0() || p0());
		},
		get children() {
			return R(P9, {});
		}
	})];
}
function N9() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), Cn() && er();
	});
	N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => k0()[0], r = () => M0() || d0() || gn() || Av() || so() || yi() || Ba() || !!Y(), [i, a] = C(!1), o = (t) => a(P0(t) && !e.contains(t));
	return N(() => {
		let e = (e) => o(e.target), t = (e) => o(e.relatedTarget);
		document.addEventListener("focusin", e), document.addEventListener("focusout", t), P(() => {
			document.removeEventListener("focusin", e), document.removeEventListener("focusout", t);
		});
	}), E(() => {
		r(), queueMicrotask(() => o(document.activeElement));
	}), (() => {
		var t = D9(), a = t.firstChild.nextSibling, o = a.firstChild.nextSibling.nextSibling, s = o.nextSibling.nextSibling, c = a.nextSibling;
		K(t, "click", F0, !0);
		var l = e;
		return typeof l == "function" ? q(l, t) : e = t, J(a, () => p9(n()), o), J(s, () => f9(n())), J(t, R(B, {
			get when() {
				return k0().length > 1;
			},
			get children() {
				var e = w9();
				return J(e, () => k0().length, e.firstChild), e;
			}
		}), c), J(t, R(B, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return T9();
			}
		}), c), c.$$click = (e) => {
			e.stopPropagation(), F0();
		}, J(c, () => n().answerable ? "Answer" : "View", null), J(c, R(B, {
			get when() {
				return H(() => !r())() && !i();
			},
			get children() {
				return [" ", E9()];
			}
		}), null), t;
	})();
}
function P9() {
	let e = ur(), t, n = () => p0()?.ask ?? A0(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), L0());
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
		var i = k9(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && L0();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? q(l, a) : t = a, J(s, () => p9(n())), J(o, R(B, {
			get when() {
				return H(() => j0().n > 1)() && !p0();
			},
			get children() {
				var e = O9(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => R0(-1), J(n, () => j0().i + 1, r), J(n, () => j0().n, null), i.$$click = () => R0(1), e;
			}
		}), c), K(c, "click", L0, !0), J(a, R(B, {
			get when() {
				return p0();
			},
			get fallback() {
				return [R(B, {
					get when() {
						return A0();
					},
					keyed: !0,
					children: (e) => R(v9, {
						ask: e,
						get busy() {
							return h0();
						},
						onSubmit: (t) => void U0(e, t)
					})
				}), R(B, {
					get when() {
						return _0();
					},
					get children() {
						var e = A9();
						return J(e, _0), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = j9();
				return J(t, () => e().note), t;
			})()
		}), null), T(() => i.classList.toggle("sheet", e() === "phone")), i;
	})();
}
W([
	"click",
	"keydown",
	"mousedown"
]);
// src/web/conversation/status/clock.ts
var F9 = 3e4;
function I9(e = {}) {
	let t = e.doc ?? (typeof document < "u" ? document : void 0), n = e.setInterval ?? ((e, t) => setInterval(e, t)), r = e.clearInterval ?? ((e) => clearInterval(e)), i = e.now ?? (() => Date.now()), [a, o] = C(i()), s, c = 0, l = () => o(i()), u = () => {
		s === void 0 && !t?.hidden && (s = n(l, F9));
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
var L9;
function R9() {
	return L9 ??= I9(), I() && P(L9.use()), L9.now;
}
// src/web/conversation/status/Meter.tsx
var z9 = /*#__PURE__*/ U("<span class=meter-own>"), B9 = /*#__PURE__*/ U("<span><span class=meter-fill>");
function V9(e) {
	let t = () => Math.min(100, Math.max(0, e.value || 0)), n = () => e.own && e.own > 0 ? Math.min(t(), e.own) : 0;
	return (() => {
		var r = B9(), i = r.firstChild;
		return at(r, Fe({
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
		} : { "aria-hidden": "true" }), !1, !0), J(i, R(B, {
			get when() {
				return n() > 0;
			},
			get children() {
				var r = z9();
				return T((i) => {
					var a = e.testid ? `${e.testid}-own` : void 0, o = `${n() / t() * 100}%`;
					return a !== i.e && G(r, "data-testid", i.e = a), o !== i.t && it(r, "width", i.t = o), i;
				}, {
					e: void 0,
					t: void 0
				}), r;
			}
		})), T((n) => {
			var r = e.testid ? `${e.testid}-fill` : void 0, a = `${t()}%`, o = String(Math.max(t(), .01)), s = t() > 0 ? void 0 : "hidden";
			return r !== n.e && G(i, "data-testid", n.e = r), a !== n.t && it(i, "width", n.t = a), o !== n.a && it(i, "--v", n.a = o), s !== n.o && it(i, "visibility", n.o = s), n;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), r;
	})();
}
// src/web/conversation/status/StatusDetails.tsx
var H9 = /*#__PURE__*/ U("<dt>"), U9 = /*#__PURE__*/ U("<dd>"), W9 = /*#__PURE__*/ U("<span class=st-quiet>· "), G9 = /*#__PURE__*/ U("<code class=st-sel>"), K9 = /*#__PURE__*/ U("<span>"), q9 = /*#__PURE__*/ U("<dl>"), J9 = /*#__PURE__*/ U("<section class=st-sec aria-label=Limits><h3>Limits"), Y9 = /*#__PURE__*/ U("<p class=st-note>Part of it was priced at another model's rates."), X9 = /*#__PURE__*/ U("<section class=st-sec aria-label=Cost><h3>Cost</h3><dl>"), Z9 = /*#__PURE__*/ U("<span class=st-sel>"), Q9 = /*#__PURE__*/ U("<section class=st-sec aria-label=Account><h3>Account</h3><dl>"), $9 = /*#__PURE__*/ U("<span class=\"st-sel st-path\">"), eS = /*#__PURE__*/ U("<section class=st-sec aria-label=Worktree><h3>Worktree</h3><dl>"), tS = /*#__PURE__*/ U("<div class=st-details data-testid=status-details-body><section class=st-sec aria-label=Model><h3>Model <span class=st-sub>last request</span></h3><dl></dl></section><section class=st-sec aria-label=Context><h3>Context</h3><dl></dl></section><p class=st-asof-line data-testid=status-d-asof>Figures as of "), nS = /*#__PURE__*/ U("<div class=st-limit><dl>");
function rS(e) {
	return [(() => {
		var t = H9();
		return J(t, () => e.label), t;
	})(), (() => {
		var t = U9();
		return J(t, () => e.children), T((n) => {
			var r = e.testid, i = !!e.muted;
			return r !== n.e && G(t, "data-testid", n.e = r), i !== n.t && t.classList.toggle("muted", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})()];
}
function iS(e) {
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
		var e = tS(), r = e.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling, o = a.firstChild.nextSibling, s = a.nextSibling;
		return s.firstChild, J(i, R(rS, {
			label: "Model",
			testid: "status-d-model",
			get children() {
				return [H(() => t().model.name), R(B, {
					get when() {
						return n();
					},
					get children() {
						return [" ", (() => {
							var e = W9();
							return e.firstChild, J(e, n, null), e;
						})()];
					}
				})];
			}
		}), null), J(i, R(rS, {
			label: "Id",
			get children() {
				var e = G9();
				return J(e, () => t().modelId), e;
			}
		}), null), J(a, R(V9, {
			kind: "context",
			wide: !0,
			get value() {
				return t().context.value;
			},
			label: "Context",
			testid: "status-d-context-meter",
			get valueText() {
				return H(() => !!t().context.known)() ? `${t().context.text} of ${t().context.acOff ? "the model window" : "the auto-compact point"}` : "not known yet";
			}
		}), o), J(o, R(rS, {
			label: "Used",
			testid: "status-d-context",
			get children() {
				return [(() => {
					var e = K9();
					return J(e, () => t().context.text), T(() => tt(e, `st-pct tone-${t().context.tone}`)), e;
				})(), H(() => H(() => !!t().context.used)() ? ` · ${t().context.used}` : " · no reading yet")];
			}
		}), null), J(o, R(rS, {
			label: "Auto-compact",
			testid: "status-d-compact",
			get children() {
				return [
					H(() => H(() => !!t().context.acOff)() ? "off" : t().context.compactsAt),
					" · ",
					H(() => t().context.window)
				];
			}
		}), null), J(o, R(rS, {
			label: "Model",
			testid: "status-d-model-window",
			get children() {
				return t().context.modelWindow;
			}
		}), null), J(e, R(B, {
			get when() {
				return t().limits.length || t().others.length;
			},
			get children() {
				var e = J9();
				return e.firstChild, J(e, R(Be, {
					get each() {
						return t().limits;
					},
					children: (e) => (() => {
						var t = nS(), n = t.firstChild;
						return J(t, R(V9, {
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
								return H(() => !!e().reset)() ? "reset" : `${e().text}${e().share ? `, this session ${e().share}` : ""}`;
							}
						}), n), J(n, R(rS, {
							get label() {
								return e().long;
							},
							get children() {
								return e().text;
							}
						}), null), J(n, R(B, {
							get when() {
								return !e().reset;
							},
							get children() {
								return R(rS, {
									label: "This session",
									get testid() {
										return `status-d-${e().kind}-share`;
									},
									get children() {
										return e().share || "not known yet";
									}
								});
							}
						}), null), J(n, R(B, {
							get when() {
								return e().left;
							},
							get children() {
								return R(rS, {
									label: "Resets",
									get children() {
										return [
											H(() => e().resetsAt),
											" (in ",
											H(() => e().left),
											")"
										];
									}
								});
							}
						}), null), J(n, R(rS, {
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
							return r !== n.e && t.classList.toggle("muted", n.e = r), i !== n.t && G(t, "data-testid", n.t = i), n;
						}, {
							e: void 0,
							t: void 0
						}), t;
					})()
				}), null), J(e, R(B, {
					get when() {
						return t().others.length;
					},
					get children() {
						var e = q9();
						return J(e, R(z, {
							get each() {
								return t().others;
							},
							children: (e) => R(rS, {
								get label() {
									return e.kind;
								},
								get muted() {
									return e.muted;
								},
								get children() {
									return [
										H(() => e.text),
										" · read ",
										H(() => e.read)
									];
								}
							})
						})), e;
					}
				}), null), e;
			}
		}), s), J(e, R(B, {
			get when() {
				return t().cost;
			},
			get children() {
				var e = X9();
				return J(e.firstChild.nextSibling, R(rS, {
					label: "Estimate",
					testid: "status-d-cost",
					get children() {
						return t().cost.text;
					}
				})), J(e, R(B, {
					get when() {
						return t().cost.partly;
					},
					get children() {
						return Y9();
					}
				}), null), e;
			}
		}), s), J(e, R(B, {
			get when() {
				return t().email;
			},
			get children() {
				var e = Q9();
				return J(e.firstChild.nextSibling, R(rS, {
					label: "Email",
					testid: "status-d-email",
					get children() {
						var e = Z9();
						return J(e, () => t().email), e;
					}
				})), e;
			}
		}), s), J(e, R(B, {
			get when() {
				return t().worktree;
			},
			get children() {
				var e = eS(), n = e.firstChild.nextSibling;
				return J(n, R(rS, {
					label: "Name",
					testid: "status-d-wt-name",
					get children() {
						return t().worktree.name;
					}
				}), null), J(n, R(rS, {
					label: "Path",
					testid: "status-d-wt-path",
					get children() {
						var e = $9();
						return J(e, () => t().worktree.path), e;
					}
				}), null), J(n, R(rS, {
					label: "Branch",
					testid: "status-d-wt-branch",
					get children() {
						return t().worktree.branch ?? "detached";
					}
				}), null), e;
			}
		}), s), J(s, () => t().asOf, null), e;
	})();
}
// src/web/conversation/status/StatusPanel.tsx
var aS = /*#__PURE__*/ U("<div class=\"sheet-backdrop st-backdrop\"data-testid=status-backdrop>"), oS = /*#__PURE__*/ U("<div class=st-handle data-testid=status-handle><span>"), sS = /*#__PURE__*/ U("<div id=status-details role=dialog aria-label=\"Session status details\"tabindex=-1 data-testid=status-details><div class=st-head><h2>Session status</h2><button type=button class=\"btn st-close\"data-testid=status-close aria-label=\"Close the status details\">×"), cS = "status-details", lS = 48;
function uS(e) {
	let t = ur()() === "phone", n, r = document.activeElement, i = () => Nn(!1), a = () => {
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
		s = void 0, n.style.transform = "", t > lS && i();
	};
	return R(bt, {
		get mount() {
			return X();
		},
		get children() {
			return [R(B, {
				when: t,
				get children() {
					var e = aS();
					return e.$$click = i, e;
				}
			}), (() => {
				var r = sS(), a = r.firstChild, s = a.firstChild.nextSibling;
				r.$$keydown = o;
				var d = n;
				return typeof d == "function" ? q(d, r) : n = r, tt(r, t ? "status-sheet" : "status-pop"), J(r, R(B, {
					when: t,
					get children() {
						var e = oS();
						return e.addEventListener("touchcancel", u), e.$$touchend = u, e.$$touchmove = l, e.$$touchstart = c, e;
					}
				}), a), s.$$click = i, J(r, R(iS, { get view() {
					return e.view;
				} }), null), r;
			})()];
		}
	});
}
W([
	"click",
	"keydown",
	"touchstart",
	"touchmove",
	"touchend"
]);
// src/web/conversation/status/format.ts
var dS = 6e4, fS = 60 * dS, pS = 24 * fS, mS = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], hS = [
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
], gS = (e) => e.toFixed(1).replace(/\.0$/, "");
function _S(e) {
	let t = Math.max(0, Math.round(e));
	return t < 1e3 ? String(t) : t < 1e4 ? `${gS(t / 1e3)}K` : Math.round(t / 1e3) < 1e3 ? `${Math.round(t / 1e3)}K` : `${gS(t / 1e6)}M`;
}
var vS = (e) => e >= 1e6 && e % 1e6 == 0 ? `${e / 1e6}M` : `${Math.floor(e / 1e3)}K`, yS = (e) => e === void 0 || !Number.isFinite(e) ? "—" : `${Math.min(100, Math.max(0, Math.floor(e)))}%`, bS = (e) => `${Math.max(0, Math.floor(e))}%`;
function xS(e) {
	if (e == null || !Number.isFinite(e)) return "";
	let t = Math.max(0, e);
	return t < 10 ? `${t.toFixed(1)}%` : `${Math.round(t)}%`;
}
var SS = (e) => `≈ $${e.usd.toFixed(2)}${e.hasUnknownPrice ? "+" : ""}`;
function CS(e, t) {
	let n = (typeof e == "number" ? e : Date.parse(e)) - t;
	return !Number.isFinite(n) || n <= 0 ? "reset" : n >= pS ? `${Math.floor(n / pS)}d ${Math.floor(n % pS / fS)}h` : n >= fS ? `${Math.floor(n / fS)}h ${Math.floor(n % fS / dS)}m` : n >= dS ? `${Math.floor(n / dS)}m` : "<1m";
}
function wS(e, t) {
	let n = CS(e, t);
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
var TS = (e) => String(e).padStart(2, "0"), ES = (e) => `${TS(e.getHours())}:${TS(e.getMinutes())}`, DS = (e) => {
	let t = new Date(e);
	return t.setHours(0, 0, 0, 0), t.getTime();
}, OS = (e, t) => Math.round((DS(t) - DS(e)) / pS);
function kS(e, t) {
	let n = typeof e == "number" ? e : Date.parse(e), r = new Date(n), i = -OS(n, t);
	return i === 0 ? ES(r) : i > 0 && i < 7 ? `${mS[r.getDay()]} ${ES(r)}` : `${hS[r.getMonth()]} ${r.getDate()} ${ES(r)}`;
}
function AS(e, t) {
	let n = new Date(e), r = OS(e, t);
	return r <= 0 ? ES(n) : r === 1 ? `yesterday ${ES(n)}` : `${hS[n.getMonth()]} ${n.getDate()} ${ES(n)}`;
}
function jS(e, t) {
	let n = t - e;
	return n < dS ? "just now" : n < fS ? `${Math.floor(n / dS)}m ago` : OS(e, t) <= 0 ? `${Math.floor(n / fS)}h ago` : AS(e, t);
}
var MS = (e) => {
	let t = String(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
};
function NS(e) {
	let t = e.compact.enabled ? e.compact.window : e.context.window;
	return {
		name: e.model.name || e.model.id,
		thinking: e.thinking === !0,
		fast: e.fast === !0,
		...e.effort !== void 0 && e.effort !== "" ? { effort: MS(e.effort) } : {},
		...t > 0 ? { window: vS(t) } : {}
	};
}
function PS(e) {
	if (e === void 0 || !Number.isFinite(e)) return "ok";
	let t = Math.ceil(Math.min(100, Math.max(0, Math.floor(e))) / 10);
	return t <= 2 ? "ok" : t <= 4 ? "warn" : t <= 7 ? "hot" : "crit";
}
// src/web/conversation/status/view.ts
var FS = 9e5, IS = {
	five_hour: {
		short: "5h",
		long: "5-hour limit"
	},
	seven_day: {
		short: "wk",
		long: "Weekly limit"
	}
}, LS = (e) => e in IS;
function RS(e) {
	let t = !e.compact.enabled || e.compact.threshold === null, n = t ? e.context.window : e.compact.threshold, r = e.context.fill !== void 0 && Number.isFinite(e.context.fill), i = r ? Math.min(100, Math.max(0, e.context.fill)) : 0, a = e.context.tokens === void 0 ? void 0 : `${_S(e.context.tokens)} of ${_S(n)} tokens`, o = t ? void 0 : `compacts at ${_S(e.compact.threshold)}`, s = a ? t ? `${a}; auto-compact off` : `${a}; ${o}` : "No context reading yet";
	return {
		text: yS(e.context.fill),
		value: i,
		known: r,
		tone: PS(e.context.fill),
		acOff: t,
		title: s,
		used: a,
		compactsAt: o,
		window: `window ${vS(t ? e.context.window : e.compact.window)}`,
		modelWindow: `model window ${_S(e.context.window)}`
	};
}
function zS(e, t) {
	let n = IS[e.kind], r = !!e.resetsAt && CS(e.resetsAt, t) === "reset", i = r ? 0 : Math.min(100, Math.max(0, e.percentUsed)), a = typeof e.share == "number" && Number.isFinite(e.share), o = !r && a && e.share > 0 ? Math.min(i, e.share) : void 0, s = e.resetsAt && !r ? CS(e.resetsAt, t) : void 0, c = r ? "reset" : bS(e.percentUsed), l = !r && t - e.readAt > 9e5, u = jS(e.readAt, t), d = r ? "" : xS(e.share), f = r ? `${n.long}: the window has reset` : `${n.long} ${c}${d ? `, this session ${d}` : ""}${s ? `; resets ${kS(e.resetsAt, t)} (in ${s})` : ""}; read ${u}`;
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
			resetsAt: kS(e.resetsAt, t)
		} : {},
		read: u,
		muted: l,
		title: f
	};
}
function BS(e, t, n) {
	let r = RS(e), i = [], a = [];
	for (let n of Object.keys(IS)) {
		let r = e.limits.find((e) => e.kind === n);
		r && i.push(zS(r, t));
	}
	for (let n of e.limits) LS(n.kind) || a.push({
		kind: n.kind,
		text: bS(n.percentUsed),
		read: jS(n.readAt, t),
		muted: t - n.readAt > FS
	});
	let o = e.cost ? {
		text: SS(e.cost),
		partly: !!e.cost.hasUnknownPrice
	} : void 0, s = NS(e), c = !n && t - e.at > 9e5, l = AS(e.at, t), u = [`${s.name}${s.effort ? `, ${s.effort}` : ""}.`];
	u.push(r.known ? `Context ${r.text} of ${r.acOff ? "the model window, auto-compact off" : "the auto-compact point"}.` : "Context not known yet.");
	for (let n of i) u.push(n.reset ? `${n.long} has reset.` : `${n.long} ${n.text}${n.share ? `, this session ${n.share}` : ""}${n.countdown ? `, resets in ${wS(e.limits.find((e) => e.kind === n.kind).resetsAt, t)}` : ""}.`);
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
function VS() {
	let e;
	return { next(t, n) {
		let r = BS(t, n, !0), i = /* @__PURE__ */ new Map(), a = [];
		i.set("context", r.context.known && r.context.value >= 90);
		for (let e of r.limits) i.set(e.kind, !e.reset && e.value >= 90);
		if (e) {
			i.get("context") && !e.get("context") && a.push(`Context at ${r.context.text} of ${r.context.acOff ? "the model window" : "the auto-compact point"}`);
			for (let o of r.limits) {
				if (!i.get(o.kind) || e.get(o.kind)) continue;
				let r = t.limits.find((e) => e.kind === o.kind);
				a.push(`${o.long} at ${o.text}${r.resetsAt ? `, resets in ${wS(r.resetsAt, n)}` : ""}`);
			}
		}
		return e = i, a.length ? a.join(". ") + "." : "";
	} };
}
// src/web/conversation/status/StatusStrip.tsx
var HS = /*#__PURE__*/ U("<span class=\"st-tag st-tf\">Thinking"), US = /*#__PURE__*/ U("<span class=\"st-tag st-tf\">Fast"), WS = /*#__PURE__*/ U("<span class=\"st-tag st-effort\"data-testid=status-effort>"), GS = /*#__PURE__*/ U("<span class=\"st-tag st-win\">"), KS = /*#__PURE__*/ U("<span class=st-acoff data-testid=status-acoff>AC off"), qS = /*#__PURE__*/ U("<span class=\"st-part st-cost\"data-testid=status-cost title=\"Estimated cost of this session\">"), JS = /*#__PURE__*/ U("<span class=\"st-part st-wt\"data-testid=status-worktree>⑂ "), YS = /*#__PURE__*/ U("<span class=\"st-part st-email\"data-testid=status-email>"), XS = /*#__PURE__*/ U("<span class=\"st-part st-asof\"data-testid=status-asof>as of "), ZS = /*#__PURE__*/ U("<div class=status-strip role=group aria-label=\"Session status\"data-testid=status-strip><div class=st-inner><div class=st-row><button type=button class=st-model data-testid=status-model><span class=st-name data-testid=status-model-name></span></button><button type=button class=st-main data-testid=status-open aria-haspopup=dialog><span class=\"st-part st-ctx\"data-testid=status-context><span data-testid=status-context-pct></span></span><span class=st-chev aria-hidden=true>›</span></button></div></div><div class=sr-only role=status aria-live=polite data-testid=status-live>"), QS = /*#__PURE__*/ U("<span class=st-share>· <!> here"), $S = /*#__PURE__*/ U("<span class=st-cd>"), eC = /*#__PURE__*/ U("<span class=\"st-part st-lim\"><span class=st-k></span> <span class=\"st-pct st-lim-pct\">");
function tC(e) {
	return R(B, {
		get when() {
			return e.session.state.sessionStatus;
		},
		get children() {
			return R(rC, { get session() {
				return e.session;
			} });
		}
	});
}
var nC = (e) => e.preventDefault();
function rC(e) {
	let t = ur(), n = () => t() === "phone", r = R9(), i = () => !!e.session.state.index?.working, a = D(() => BS(e.session.state.sessionStatus, r(), i())), o, s, c, l, u = VS(), [d, f] = C("");
	E(M(() => JSON.stringify(e.session.state.sessionStatus), () => {
		let t = e.session.state.sessionStatus;
		if (!t) return;
		let n = u.next(t, Date.now());
		n && f(n);
	}));
	let p = () => n() && (x1() || d0() || !!Y() || gn() || !!yi());
	E(() => {
		p() && Mn() && Nn(!1);
	});
	let m = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--status-h", `${o?.offsetHeight ?? 0}px`), Cn() && er();
	});
	N(() => m.observe(o)), P(() => {
		m.disconnect(), document.documentElement.style.removeProperty("--status-h"), Nn(!1);
	});
	let h = () => Nn(!Mn()), g = () => !n() && !!Pn() && (Pn().available?.() ?? !0), _ = () => {
		let e = Pn();
		if (g() && e) {
			if (e.isOpen?.()) return void e.close?.();
			if (e.open(l)) {
				Nn(!1);
				return;
			}
		}
		h();
	}, v = () => {
		let e = a().model;
		return `Model: ${e.name}${e.effort ? `, ${e.effort}` : ""}`;
	};
	return (() => {
		var e = ZS(), t = e.firstChild, n = t.firstChild.firstChild, r = n.firstChild, i = n.nextSibling, u = i.firstChild, f = u.firstChild, m = u.nextSibling, y = t.nextSibling, b = o;
		typeof b == "function" ? q(b, e) : o = e;
		var x = s;
		typeof x == "function" ? q(x, t) : s = t, n.$$click = _, n.$$mousedown = nC, n.$$pointerdown = nC;
		var S = l;
		typeof S == "function" ? q(S, n) : l = n, J(r, () => a().model.name), J(n, R(B, {
			get when() {
				return a().model.thinking;
			},
			get children() {
				return HS();
			}
		}), null), J(n, R(B, {
			get when() {
				return a().model.fast;
			},
			get children() {
				return US();
			}
		}), null), J(n, R(B, {
			get when() {
				return a().model.effort;
			},
			get children() {
				var e = WS();
				return J(e, () => a().model.effort), e;
			}
		}), null), J(n, R(B, {
			get when() {
				return a().model.window;
			},
			get children() {
				var e = GS();
				return J(e, () => a().model.window), e;
			}
		}), null), i.$$click = h, i.$$mousedown = nC, i.$$pointerdown = nC;
		var C = c;
		return typeof C == "function" ? q(C, i) : c = i, G(i, "aria-controls", cS), J(u, R(V9, {
			kind: "context",
			get value() {
				return a().context.value;
			},
			testid: "status-context-meter"
		}), f), J(f, () => a().context.text), J(u, R(B, {
			get when() {
				return a().context.acOff;
			},
			get children() {
				return KS();
			}
		}), null), J(i, R(Be, {
			get each() {
				return a().limits;
			},
			children: (e) => (() => {
				var t = eC(), n = t.firstChild, r = n.nextSibling.nextSibling;
				return J(n, () => e().short), J(t, R(V9, {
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
				}), r), J(r, () => e().text), J(t, R(B, {
					get when() {
						return e().share;
					},
					get children() {
						var t = QS(), n = t.firstChild.nextSibling;
						return n.nextSibling, J(t, () => e().share, n), T(() => G(t, "data-testid", `status-${e().kind}-share`)), t;
					}
				}), null), J(t, R(B, {
					get when() {
						return e().countdown;
					},
					get children() {
						var t = $S();
						return J(t, () => e().countdown), T(() => G(t, "data-testid", `status-${e().kind}-cd`)), t;
					}
				}), null), T((n) => {
					var i = !!e().muted, a = !!e().countdown, o = !!e().reset, s = e().kind, c = e().title, l = `status-${e().kind}`, u = `status-${e().kind}-pct`;
					return i !== n.e && t.classList.toggle("muted", n.e = i), a !== n.t && t.classList.toggle("st-has-cd", n.t = a), o !== n.a && t.classList.toggle("reset", n.a = o), s !== n.o && G(t, "data-kind", n.o = s), c !== n.i && G(t, "title", n.i = c), l !== n.n && G(t, "data-testid", n.n = l), u !== n.s && G(r, "data-testid", n.s = u), n;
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
		}), m), J(i, R(B, {
			get when() {
				return a().stripCost;
			},
			get children() {
				var e = qS();
				return J(e, () => a().stripCost), e;
			}
		}), m), J(i, R(B, {
			get when() {
				return a().worktree;
			},
			get children() {
				var e = JS();
				return e.firstChild, J(e, () => a().worktree.name, null), T(() => G(e, "title", `Worktree ${a().worktree.path}${a().worktree.branch ? ` on ${a().worktree.branch}` : ""}`)), e;
			}
		}), m), J(i, R(B, {
			get when() {
				return a().email;
			},
			get children() {
				var e = YS();
				return J(e, () => a().email), T(() => G(e, "title", `Signed in as ${a().email}`)), e;
			}
		}), m), J(i, R(B, {
			get when() {
				return a().muted;
			},
			get children() {
				var e = XS();
				return e.firstChild, J(e, () => a().asOf, null), e;
			}
		}), m), J(y, d), J(e, R(B, {
			get when() {
				return H(() => !!Mn())() && !p();
			},
			get children() {
				return R(uS, {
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
			].filter(Boolean).join(" · ")} — model of the last request (${a().modelId})`, l = g() ? `${v()}. Change…` : `${v()}. Opens the status details.`, d = g() ? "menu" : "dialog", m = g() ? !!Pn()?.isOpen?.() : Mn(), h = a().summary, _ = Mn(), y = a().context.title, b = `st-pct tone-${a().context.tone}`;
			return r !== t.e && e.classList.toggle("muted", t.e = r), o !== t.t && e.classList.toggle("st-yield", t.t = o), s !== t.a && e.classList.toggle("st-tight", t.a = s), c !== t.o && G(n, "title", t.o = c), l !== t.i && G(n, "aria-label", t.i = l), d !== t.n && G(n, "aria-haspopup", t.n = d), m !== t.s && G(n, "aria-expanded", t.s = m), h !== t.h && G(i, "aria-label", t.h = h), _ !== t.r && G(i, "aria-expanded", t.r = _), y !== t.d && G(u, "title", t.d = y), b !== t.l && tt(f, t.l = b), t;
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
W([
	"pointerdown",
	"mousedown",
	"click"
]);
// src/web/conversation/attachments/DropTarget.tsx
var iC = /*#__PURE__*/ U("<div class=drop-target data-testid=drop-target aria-hidden=true><div class=drop-frame></div><div class=drop-card>Drop to attach to the next prompt");
function aC() {
	let [e, t] = C(!1), n = () => H1() && l_();
	return N(() => {
		let e = 0, r = (r) => {
			Tb(r.dataTransfer) && (r.preventDefault(), e++, n() && t(!0));
		}, i = (n) => {
			Tb(n.dataTransfer) && (e = Math.max(0, e - 1), e || t(!1));
		}, a = (e) => {
			Tb(e.dataTransfer) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = n() ? "copy" : "none"));
		}, o = (r) => {
			if (!Tb(r.dataTransfer) || (r.preventDefault(), e = 0, t(!1), !n())) return;
			let { files: i, folders: a } = Db(r.dataTransfer);
			(i.length || a.length) && (k_(i, { folders: a }), s0());
		};
		window.addEventListener("dragenter", r), window.addEventListener("dragleave", i), window.addEventListener("dragover", a), window.addEventListener("drop", o), P(() => {
			window.removeEventListener("dragenter", r), window.removeEventListener("dragleave", i), window.removeEventListener("dragover", a), window.removeEventListener("drop", o);
		});
	}), R(B, {
		get when() {
			return H(() => !!e())() && n();
		},
		get children() {
			return iC();
		}
	});
}
// src/web/conversation/cursor/draw.ts
function oC() {
	let e = document.createElement("div");
	e.className = `${Fb} cursor-box`, e.setAttribute("aria-hidden", "true"), e.dataset.testid = "cursor-box";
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
var sC, cC = /* @__PURE__ */ new Map();
function lC(e) {
	let t = cC.get(e);
	if (!t) {
		sC ??= new Intl.Segmenter(), t = [];
		for (let n of sC.segment(e)) t.push(n.index);
		cC.set(e, t), cC.size > 500 && cC.delete(cC.keys().next().value);
	}
	return t;
}
var uC = (e, t) => lC(e).find((e) => e > t) ?? e.length, dC = (e, t) => lC(e).findLast((e) => e < t) ?? 0, fC = (e) => lC(e).at(-1) ?? 0, pC = (e) => {
	let t = e.search(/\S/);
	return t < 0 ? fC(e) : t;
}, mC = (e, t) => e.line - t.line || e.col - t.col;
function hC(e, t) {
	let n = e.text(t.line), r = uC(n, t.col);
	return r < n.length ? {
		line: t.line,
		col: r
	} : t.line + 1 < e.count ? {
		line: t.line + 1,
		col: 0
	} : null;
}
function gC(e, t) {
	return t.col > 0 ? {
		line: t.line,
		col: dC(e.text(t.line), t.col)
	} : t.line > 0 ? {
		line: t.line - 1,
		col: fC(e.text(t.line - 1))
	} : null;
}
function _C(e, t, n = !1) {
	let r = e.text(t.line).codePointAt(t.col);
	if (r === void 0) return 0;
	let i = String.fromCodePoint(r);
	return /\s/.test(i) ? 0 : n ? 1 : /[\p{L}\p{N}\p{M}_]/u.test(i) ? 2 : /\p{Extended_Pictographic}/u.test(i) ? 3 : 1;
}
var vC = (e, t) => e.text(t.line) === "";
function yC(e, t, n, r) {
	let i = _C(e, t, n), a = t;
	for (let o = r(e, a); o && o.line === t.line && _C(e, o, n) === i; o = r(e, a)) a = o;
	return a;
}
function bC(e, t, n) {
	let r = hC(e, _C(e, t, n) ? yC(e, t, n, hC) : t);
	for (; r && !vC(e, r) && !_C(e, r, n);) r = hC(e, r);
	return r;
}
function xC(e, t, n) {
	let r = hC(e, t);
	for (; r && !_C(e, r, n);) r = hC(e, r);
	return r && yC(e, r, n, hC);
}
function SC(e, t, n) {
	let r = gC(e, t);
	for (; r && !vC(e, r) && !_C(e, r, n);) r = gC(e, r);
	return r ? _C(e, r, n) ? yC(e, r, n, gC) : r : mC(t, {
		line: 0,
		col: 0
	}) > 0 ? {
		line: 0,
		col: 0
	} : null;
}
function CC(e, t, n) {
	let r = gC(e, _C(e, t, n) ? yC(e, t, n, gC) : t);
	for (; r && !vC(e, r) && !_C(e, r, n);) r = gC(e, r);
	return r;
}
function wC(e, t, n, r, i, a) {
	let o = e.text(t.line), s = n === "f" || n === "t", c = n === "t" || n === "T", l = s ? lC(o).filter((e) => e > t.col) : lC(o).filter((e) => e < t.col).reverse();
	c && a && l.shift();
	let u = i;
	for (let e of l) {
		if (!o.startsWith(r, e) || --u) continue;
		let n = c ? s ? dC(o, e) : uC(o, e) : e;
		return {
			line: t.line,
			col: n
		};
	}
	return null;
}
var TC = "([{", EC = ")]}";
function DC(e, t) {
	let n = e.group(t), r = t, i = t;
	for (; r > 0 && e.group(r - 1) === n;) r--;
	for (; i + 1 < e.count && e.group(i + 1) === n;) i++;
	return [r, i];
}
function OC(e, t, n, r, i) {
	let [a, o] = DC(e, t.line), s = i === 1 ? n : r, c = i === 1 ? r : n, l = 0;
	for (let n = t; n && n.line >= a && n.line <= o; n = i === 1 ? hC(e, n) : gC(e, n)) {
		let t = e.text(n.line)[n.col];
		if (t === s) l++;
		else if (t === c && --l === 0) return n;
	}
	return null;
}
function kC(e, t) {
	let n = e.text(t.line);
	for (let r = t.col; r < n.length; r++) {
		let i = TC.indexOf(n[r]), a = EC.indexOf(n[r]);
		if (i >= 0) return OC(e, {
			line: t.line,
			col: r
		}, TC[i], EC[i], 1);
		if (a >= 0) return OC(e, {
			line: t.line,
			col: r
		}, TC[a], EC[a], -1);
	}
	return null;
}
var AC = (e) => ({
	line: e.count - 1,
	col: fC(e.text(e.count - 1))
});
function jC(e, t) {
	let n = t.line;
	for (; n < e.count - 1 && e.text(n) === "";) n++;
	for (; ++n < e.count;) if (e.text(n) === "" || e.blankBetween(n)) return {
		line: n,
		col: 0
	};
	return AC(e);
}
function MC(e, t) {
	let n = t.line;
	for (; n > 0 && e.text(n) === "";) n--;
	for (; n > 0 && !(n < t.line && e.text(n) === "" || e.blankBetween(n) && (n < t.line || t.col > 0)); n--);
	return {
		line: Math.max(0, n),
		col: 0
	};
}
function NC(e, t, n) {
	if (!e.count) return null;
	let r = n.count ?? 1, i = n.motion;
	if (i === "gg" || i === "G") {
		let t = n.count === void 0 ? i === "gg" ? 0 : e.count - 1 : Math.min(n.count, e.count) - 1;
		return {
			line: t,
			col: pC(e.text(t))
		};
	}
	if (i === "f" || i === "F" || i === "t" || i === "T") return wC(e, t, i, n.char ?? "", r, !!n.repeat);
	if (i === "%") return kC(e, t);
	let a = (t) => {
		let n = e.text(t.line);
		switch (i) {
			case "h": return t.col > 0 ? {
				line: t.line,
				col: dC(n, t.col)
			} : null;
			case "l": return uC(n, t.col) < n.length ? {
				line: t.line,
				col: uC(n, t.col)
			} : null;
			case "w":
			case "W": {
				let n = bC(e, t, i === "W") ?? AC(e);
				return mC(n, t) > 0 ? n : null;
			}
			case "b":
			case "B": return SC(e, t, i === "B");
			case "e":
			case "E": return xC(e, t, i === "E");
			case "ge": return CC(e, t, !1);
			case "{": {
				let n = MC(e, t);
				return mC(n, t) < 0 ? n : null;
			}
			case "}": {
				let n = jC(e, t);
				return mC(n, t) > 0 ? n : null;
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
function PC(e) {
	return e.motion === "gg" || e.motion === "G" ? "linewise" : [
		"e",
		"E",
		"ge",
		"f",
		"t",
		"%"
	].includes(e.motion) ? "inclusive" : "exclusive";
}
function FC(e, t, n) {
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
function IC(e, t, n, r) {
	if (r === "linewise") return FC(e, t.line, n.line);
	let [i, a] = mC(t, n) <= 0 ? [t, n] : [n, t];
	if (r === "inclusive") return {
		from: i,
		to: {
			line: a.line,
			col: uC(e.text(a.line), a.col)
		},
		linewise: !1
	};
	if (a.col === 0 && a.line > i.line) {
		let t = a.line - 1;
		return i.col <= pC(e.text(i.line)) ? FC(e, i.line, t) : {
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
function LC(e, t, n) {
	if (!e.count) return null;
	let r = n.motion, i = n.count ?? 1;
	if (r === "w" || r === "W") {
		let n = t;
		for (let t = 1; t < i; t++) n = bC(e, n, r === "W") ?? n;
		let a = bC(e, n, r === "W");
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
		for (let r = 0; r < i; r++) n = uC(e.text(t.line), n);
		return n > t.col ? {
			from: t,
			to: {
				line: t.line,
				col: n
			},
			linewise: !1
		} : null;
	}
	let a = NC(e, t, n);
	return a ? r === "}" && (a.col !== 0 || e.text(a.line) !== "" && !e.blankBetween(a.line)) ? IC(e, t, a, "inclusive") : IC(e, t, a, PC(n)) : null;
}
function RC(e, t, n, r) {
	return IC(e, t, n, r === "line" ? "linewise" : "inclusive");
}
// src/web/conversation/cursor/objects.ts
function zC(e, t, n) {
	let r = e.text(t), i = [], a = -1;
	for (let o = 0; o < r.length; o = uC(r, o)) {
		let s = _C(e, {
			line: t,
			col: o
		}, n);
		s === a ? i[i.length - 1].b = uC(r, o) : i.push({
			a: o,
			b: uC(r, o),
			blank: s === 0
		}), a = s;
	}
	return i;
}
var BC = (e, t, n) => ({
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
function VC(e, t, n, r, i) {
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
	return BC(t.line, i ? i.from.col : e[o].a, e[s].b);
}
function HC(e) {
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
function UC(e, t) {
	let n = e.text(t) === "", r = (t, r) => e.text(t) === "" === n && !e.blankBetween(r), i = t, a = t;
	for (; i > 0 && r(i - 1, i);) i--;
	for (; a + 1 < e.count && r(a + 1, a + 1);) a++;
	return [i, a];
}
function WC(e, t, n, r, i) {
	let [a, o] = UC(e, t.line);
	if (i) {
		if (i.to.line + 1 >= e.count) return null;
		a = i.from.line, o = UC(e, i.to.line + 1)[1];
	}
	let s = () => {
		n && o + 1 < e.count && (e.text(o) === "" || e.text(o + 1) === "") && (o = UC(e, o + 1)[1]);
	};
	s();
	for (let t = 1; t < r && o + 1 < e.count; t++) o = UC(e, o + 1)[1], s();
	return n && !i && e.text(t.line) !== "" && e.text(o) !== "" && a > 0 && e.text(a - 1) === "" && (a = UC(e, a - 1)[0]), FC(e, a, o);
}
function GC(e, t, n, r, i, a) {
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
	return d > u ? BC(t.line, u, d) : null;
}
var KC = {
	"(": ["(", ")"],
	"[": ["[", "]"],
	"{": ["{", "}"],
	"<": ["<", ">"]
};
function qC(e, t, n, r, i) {
	let [a] = DC(e, t.line), o = 0, s = i;
	for (let i = t; i && i.line >= a; i = gC(e, i)) {
		let a = e.text(i.line)[i.col];
		if (a === r && mC(i, t) !== 0) o++;
		else if (a === n) {
			if (o) o--;
			else if (!--s) return i;
		}
	}
	return null;
}
function JC(e, t, n, r, i, a) {
	let [o, s] = KC[n];
	for (let n = i;; n++) {
		let i = qC(e, a ? a.from : t, o, s, n);
		if (!i) return null;
		let c = OC(e, i, o, s, 1);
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
			let t = hC(e, i), n = c, r = !1, a = !1;
			uC(e.text(i.line), i.col) >= e.text(i.line).length && c.line > i.line && (t = {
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
		if (!a || mC(l.from, a.from) <= 0 && mC(l.to, a.to) >= 0 && (mC(l.from, a.from) || mC(l.to, a.to))) return mC(l.from, l.to) < 0 ? l : null;
	}
}
function YC(e, t, n, r) {
	if (!e.count) return null;
	let { object: i, around: a } = n, o = n.count ?? 1, s = r ?? null;
	switch (s && s.from.line === s.to.line && s.to.col <= uC(e.text(s.from.line), s.from.col) && (s = null), i) {
		case "w":
		case "W": return e.text(t.line) === "" ? BC(t.line, 0, 0) : VC(zC(e, t.line, i === "W"), s ? s.from : t, a, o, s && s.to.line === t.line ? s : null);
		case "s": return VC(HC(e.text(t.line)), s ? s.from : t, a, o, s && s.to.line === t.line ? s : null);
		case "p": return WC(e, t, a, o, s);
		case "\"":
		case "'":
		case "`": return GC(e.text(t.line), t, i, a, o, s);
		default: return JC(e, t, i, a, o, s);
	}
}
// src/web/conversation/cursor/rows.ts
var XC = (e) => e.nodeType === 1 ? e : e.parentElement, ZC = (e, t) => XC(e.at(t).node);
function QC(e, t) {
	let n = e.text(t.line), r;
	if (n) r = e.range(t, {
		line: t.line,
		col: uC(n, t.col)
	});
	else {
		let n = e.at(t);
		r = document.createRange(), r.setStart(n.node, n.offset), r.setEnd(n.node, n.node.nodeType === 3 ? Math.min(n.node.length, n.offset + 1) : n.offset);
	}
	let i = r.getClientRects();
	for (let e of i) if (e.width > 0 && e.height > 0) return e;
	if (i[0]?.height) return i[0];
	if (!n) {
		let n = ZC(e, t), r = n.getBoundingClientRect();
		return !r.height && (n = n.closest("td, li, p") ?? n) && (r = n.getBoundingClientRect()), r.height ? new DOMRect(r.left + parseFloat(getComputedStyle(n).paddingLeft), r.top, 0, Math.min(r.height, 20)) : null;
	}
	return null;
}
var $C = (e) => e.top + e.height / 2;
function ew(e, t, n, r, i = 0) {
	let a = n.length;
	for (; i < a;) {
		let o = i + a >> 1, s = QC(e, {
			line: t,
			col: n[o]
		});
		s && r(s) ? a = o : i = o + 1;
	}
	return i;
}
var tw = (e, t) => e.text(t) ? lC(e.text(t)) : [0];
function nw(e, t) {
	let n = tw(e, t.line), r = QC(e, t);
	if (!r || n.length === 1) return n;
	if (e.line(t.line).kind === "row") return n.filter((n) => {
		let i = QC(e, {
			line: t.line,
			col: n
		});
		return !!i && $C(i) > r.top && $C(i) < r.bottom;
	});
	let i = ew(e, t.line, n, (e) => $C(e) > r.top), a = ew(e, t.line, n, (e) => $C(e) > r.bottom, i);
	return a > i ? n.slice(i, a) : [t.col];
}
function rw(e, t, n, r) {
	if (r === 1e400) return n.at(-1);
	if (e.line(t).kind === "row") {
		let i = n[0], a = 1e400;
		for (let o of n) {
			let n = QC(e, {
				line: t,
				col: o
			}), s = n ? Math.abs(n.left - r) : 1e400;
			s < a && (i = o, a = s);
		}
		return i;
	}
	let i = ew(e, t, n, (e) => e.left + e.width > r + .5);
	return n[Math.min(i, n.length - 1)];
}
function iw(e, t, n) {
	let r = nw(e, t), i = e.text(t.line), a = i ? uC(i, r.at(-1)) : 0;
	return a < i.length ? {
		line: t.line,
		col: rw(e, t.line, nw(e, {
			line: t.line,
			col: a
		}), n)
	} : t.line + 1 >= e.count ? null : {
		line: t.line + 1,
		col: rw(e, t.line + 1, nw(e, {
			line: t.line + 1,
			col: 0
		}), n)
	};
}
function aw(e, t, n) {
	let r = tw(e, t.line), i = r.indexOf(nw(e, t)[0]);
	if (i > 0) return {
		line: t.line,
		col: rw(e, t.line, nw(e, {
			line: t.line,
			col: r[i - 1]
		}), n)
	};
	if (t.line === 0) return null;
	let a = t.line - 1;
	return {
		line: a,
		col: rw(e, a, nw(e, {
			line: a,
			col: fC(e.text(a))
		}), n)
	};
}
function ow(e, t) {
	let n = ZC(e, {
		line: t,
		col: 0
	}), r = n.closest(".turn-items > .assistant-msg, .turn-items > details.tool-group")?.getBoundingClientRect();
	if (r && (r.bottom < 0 || r.top > window.innerHeight)) return r;
	if (e.line(t).kind === "row") return (n.closest("tr") ?? n).getBoundingClientRect();
	let i = QC(e, {
		line: t,
		col: 0
	}), a = QC(e, {
		line: t,
		col: fC(e.text(t))
	});
	return i && a ? {
		top: i.top,
		bottom: a.bottom
	} : n.getBoundingClientRect();
}
function sw(e, t) {
	let n = 0, r = e.count;
	for (; n < r;) {
		let i = n + r >> 1;
		ow(e, i).bottom > t ? r = i : n = i + 1;
	}
	return Math.min(n, e.count - 1);
}
function cw(e, t, n) {
	let r = sw(e, n), i = tw(e, r), a = i.length > 1 ? ew(e, r, i, (e) => e.bottom > n) : 0;
	return {
		line: r,
		col: rw(e, r, nw(e, {
			line: r,
			col: i[Math.min(a, i.length - 1)]
		}), t)
	};
}
function lw(e, t) {
	for (let n = sw(e, t.top + 1); n < e.count; n++) {
		let r = tw(e, n), i = ew(e, n, r, (e) => e.top >= t.top - 1);
		if (i === r.length) continue;
		let a = QC(e, {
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
function uw(e, t) {
	for (let n = sw(e, t.bottom - 1); n >= 0; n--) {
		let r = tw(e, n), i = ew(e, n, r, (e) => e.bottom > t.bottom + 1);
		if (i === 0) continue;
		let a = {
			line: n,
			col: r[i - 1]
		}, o = QC(e, a);
		return o && o.bottom > t.top ? {
			line: n,
			col: nw(e, a)[0]
		} : null;
	}
	return null;
}
// src/web/conversation/cursor/state.ts
var [Q, dw] = C(null), fw = (e) => {
	A(() => {
		dw(e), qh(e !== null);
	}), e === null && Sw();
}, [pw, mw] = C(""), hw = (e, t) => ({
	...e.at(t),
	durable: qb(e, t)
});
function gw(e, t) {
	if (t.node.isConnected) {
		let n = e.posOf(t.node, t.offset);
		if (n) return {
			pos: {
				line: n.line,
				col: Math.min(n.col, Math.max(0, e.text(n.line).length ? dC(e.text(n.line), e.text(n.line).length) : 0))
			},
			exact: !0
		};
	}
	return Jb(e, t.durable);
}
var $ = { now: null }, [_w, vw] = C(0), yw = () => {
	vw((e) => e + 1);
}, bw, xw = /* @__PURE__ */ new Map();
function Sw() {
	for (let e of xw.values()) e.dispose();
	xw = /* @__PURE__ */ new Map();
}
var Cw = 0;
function ww() {
	Cw ||= window.setTimeout(() => {
		Cw = 0, Q() || Sw();
	});
}
var Tw = (e) => {
	bw = e, e || Sw();
};
function Ew() {
	let e = bw?.(), t = e?.root();
	if (!e || !t) return null;
	let n = xw.get(t);
	n || xw.set(t, n = Wb(t)), Q() || ww();
	let r = n, i = $.now?.surface === e.id ? $.now.side : "r";
	return {
		surface: e,
		buffer: r,
		view: (e) => r.view(e ?? i),
		side: i,
		band: () => e.band()
	};
}
var Dw = (e, t, n, r) => ({
	...n,
	surface: e.surface.id,
	view: t,
	buffer: e.buffer,
	side: t.side,
	range: t.range(n.from, n.to),
	text: Xb(t, n.from, n.to),
	source: r
});
function Ow() {
	let e = Ew();
	if (!e) return null;
	let t = Q(), n = $.now;
	if ((t === "visual" || t === "line") && n?.anchor && n.surface === e.surface.id) {
		let r = e.view(n.side), i = r.count ? gw(r, n.anchor) : null, a = r.count ? gw(r, n.cursor) : null;
		return i && a ? Dw(e, r, RC(r, i.pos, a.pos, t === "line" ? "line" : "char"), "cursor") : null;
	}
	let r = document.getSelection();
	if (!r || r.isCollapsed || !r.rangeCount) return null;
	let i = r.getRangeAt(0), a = e.surface.root();
	if (!a.contains(i.startContainer) || !a.contains(i.endContainer)) return null;
	let o = e.view(e.buffer.sideOf(i.startContainer) ?? "r");
	if (!o.count) return null;
	let s = o.posOf(i.startContainer, i.startOffset, "start"), c = o.posOf(i.endContainer, i.endOffset, "end");
	return !s || !c || s.line > c.line || s.line === c.line && s.col >= c.col ? null : Dw(e, o, {
		from: s,
		to: c,
		linewise: !1
	}, "mouse");
}
function kw() {
	let e = Q(), t = $.now && { ...$.now };
	return (n = {}) => {
		document.activeElement?.blur?.(), e && t && A(() => {
			$.now = n.keepSelection ? t : {
				...t,
				anchor: null
			}, fw(n.keepSelection ? e : "cursor"), n.keepSelection || document.getSelection()?.removeAllRanges(), yw();
		});
	};
}
var [Aw, jw] = C(null), Mw;
function Nw(e, t = !1) {
	clearTimeout(Mw), jw({
		text: e,
		failed: t
	}), Mw = setTimeout(() => jw(null), t ? 6e3 : 2500);
}
var Pw, Fw = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u";
function Iw(e) {
	Fw() && (clearTimeout(Pw), CSS.highlights.set("cursor-yank", new Highlight(e)), Pw = setTimeout(() => CSS.highlights.delete("cursor-yank"), 700));
}
var Lw = {};
function Rw(e, t) {
	return Lw[e] = t, () => {
		Lw[e] === t && delete Lw[e];
	};
}
function zw() {
	clearTimeout(Mw), clearTimeout(Pw), Fw() && CSS.highlights.delete("cursor-yank"), $.now = null, A(() => {
		fw(null), mw(""), jw(null);
	});
}
Yn(zw);
// src/web/conversation/cursor/surface.ts
function Bw() {
	let e = window.innerHeight;
	for (let t of document.querySelectorAll(".composer, .status-strip, .ask-banner")) {
		let n = t.getBoundingClientRect();
		n.height && n.top < e && n.bottom > window.innerHeight / 2 && (e = n.top);
	}
	return e;
}
var Vw = (e) => {
	let t = ra(e);
	return !!t && t.dataset.mounted === "true" && t.dataset.ready === "true";
};
async function Hw(e, t, n) {
	return Vw(e) ? !0 : (ra(e)?.dataset.mounted !== "true" && (rr(), $n(e, { align: t })), !!await Z(() => Vw(e), 6e3, n));
}
function Uw(e) {
	return {
		id: "conversation",
		root: () => Pb("conversation"),
		band(e) {
			let t = e?.closest("section.turn");
			return {
				top: t && !e.closest(".user-prompt") && t.getBoundingClientRect().top < ea() || !e && document.querySelector("section.turn.stuck") ? na() : ea(),
				bottom: Bw()
			};
		},
		scrollBy(e) {
			rr(), window.scrollBy({
				top: e,
				behavior: "instant"
			});
		},
		scrollTop: () => window.scrollY,
		async ends(e, t) {
			let n = e === "first" ? 1 : or();
			rr(), $n(n, { align: e === "first" ? "start" : "end" }), e === "first" && tr(!1), await Z(() => Vw(n), 6e3, t);
		},
		step: (t, n) => Q0(e.state.index?.turns ?? [], "code", t, n)
	};
}
function Ww(e, t, n = () => {}) {
	let r = () => Pb(e);
	return {
		id: e,
		root: r,
		band() {
			let e = r()?.getBoundingClientRect(), n = r()?.querySelector(t)?.getBoundingClientRect();
			return {
				top: n?.height ? n.bottom : e?.top ?? 0,
				bottom: Math.min(e?.bottom ?? window.innerHeight, Bw())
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
var Gw = (e) => !!e.querySelector("tr.dl");
function Kw() {
	let e = Ww("review", ".rv-bar", () => Y8()?.userMoved()), t = () => [...e.root()?.querySelectorAll("section.rv-file:not(.collapsed)") ?? []];
	async function n(t, n, r) {
		let i = e.band(), a = t.getBoundingClientRect();
		return (a.top > i.bottom || a.bottom < i.top) && e.scrollBy(n > 0 ? a.top - (i.top + (i.bottom - i.top) / 2) : a.bottom - (i.top + (i.bottom - i.top) / 2)), !!await Z(() => Gw(t), 2e3, r);
	}
	return {
		...e,
		band(t) {
			let n = e.band(), r = t ? t.closest("section.rv-file") : [...e.root()?.querySelectorAll("section.rv-file") ?? []].find((e) => e.getBoundingClientRect().bottom > n.top), i = r?.querySelector(".rv-fhead");
			return i && r.getBoundingClientRect().top < n.top && (n.top += i.getBoundingClientRect().height), n;
		},
		async extend(e, r) {
			let i = t(), a = i.map(Gw), o = e > 0 ? a.lastIndexOf(!0) : a.indexOf(!0);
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
		step: async (e, t) => await Y8()?.step(e, t) ?? null
	};
}
function qw(e) {
	let t = {
		conversation: Uw(e),
		review: Kw(),
		file: Ww("file", ".fv-bar"),
		agent: Ww("agent", ".av-bar")
	};
	return () => t[Mb()];
}
var Jw = 4, Yw = 300, Xw = 400, Zw = /* @__PURE__ */ new Set([
	"w",
	"b",
	"e",
	"ge",
	"W",
	"B",
	"E",
	"{",
	"}"
]), Qw = /* @__PURE__ */ new Set([
	"b",
	"B",
	"ge",
	"{"
]), $w = (e, t) => {
	let n = e.container(t);
	return n.startsWith("t:") ? Number(n.slice(2)) : 0;
}, eT = (e) => e.surface.id === "conversation", tT = () => Q() === "visual" || Q() === "line";
function nT(e, t) {
	return t.to.col > 0 ? {
		line: t.to.line,
		col: dC(e.text(t.to.line), t.to.col)
	} : t.to.line > t.from.line ? {
		line: t.to.line - 1,
		col: fC(e.text(t.to.line - 1))
	} : t.from;
}
function rT() {
	let e = oC(), t = /* @__PURE__ */ new Map(), n = null, r = 0, i = null, a = "", o = 0, s = 0, c = !1, l = !1, u = null, d, f = null, p = () => {
		if (!f) return;
		clearTimeout(d);
		let e = f;
		f = null, e();
	}, m = () => {
		f && (clearTimeout(d), d = setTimeout(p));
	};
	window.addEventListener("keyup", m, !0);
	let h = () => {
		let e = Ew(), t = $.now;
		if (!e || !t || t.surface !== e.surface.id) return null;
		let n = e.view(t.side);
		if (!n.count) return null;
		let r = gw(n, t.cursor);
		return r ? {
			f: e,
			v: n,
			pos: r.pos,
			anchor: t.anchor ? gw(n, t.anchor)?.pos ?? null : null
		} : null;
	};
	function g(e) {
		if (s) return;
		if (!eT(e.f) || !tT() || !e.anchor) {
			a && (a = "", ar());
			return;
		}
		let t = $w(e.v, e.anchor.line), n = $w(e.v, e.pos.line), r = `${Math.min(t, n)}-${Math.max(t, n)}`;
		r !== a && (a = r, ir(t, n));
	}
	function _() {
		clearTimeout(d), f = null, u?.removeAttribute("data-sel"), u = null, l && document.getSelection()?.removeAllRanges(), l = !1;
	}
	function v(e) {
		if (!tT() || !e.anchor) return _();
		let t = RC(e.v, e.anchor, e.pos, Q() === "line" ? "line" : "char"), n = e.v.range(t.from, t.to), r = ZC(e.v, e.pos).closest(".diff-body");
		u !== r && u?.removeAttribute("data-sel"), u = r?.querySelector(".diff-table.split") ? r : null, u?.setAttribute("data-sel", e.v.side);
		let i = document.getSelection();
		if (!i) return;
		let a = mC(e.pos, e.anchor) < 0, o = () => {
			n.startContainer.isConnected && n.endContainer.isConnected && tT() && (a ? i.setBaseAndExtent(n.endContainer, n.endOffset, n.startContainer, n.startOffset) : i.setBaseAndExtent(n.startContainer, n.startOffset, n.endContainer, n.endOffset));
		};
		clearTimeout(d), f = null, t.to.line - t.from.line > Yw ? (f = o, d = setTimeout(p, Xw)) : o(), l = !0;
	}
	function y(t) {
		let n = t.f.surface.root(), r = QC(t.v, t.pos);
		if (!r) return e.hide();
		e.show(n, r, ZC(t.v, t.pos).closest("pre, .diff-body, .table-wrap, table"));
	}
	function b() {
		let e = Ew(), t = $.now;
		if (!e || !t || t.surface !== e.surface.id) return;
		let n = (e) => !e.isConnected;
		if (!n(t.cursor.node) && !(t.anchor && n(t.anchor.node))) return;
		let r = e.view(t.side);
		if (!r.count) return;
		let i = !1, a = (e) => {
			if (!n(e.node)) return e;
			let t = gw(r, e);
			return t ? (t.exact || (i = !0), hw(r, t.pos)) : e;
		};
		t.cursor = a(t.cursor), t.anchor &&= a(t.anchor), i && t.anchor && (t.anchor = null, tT() && fw("cursor"));
	}
	function x() {
		if (!Q()) return;
		b();
		let t = h();
		if (!t) return e.hide();
		c || (v(t), g(t)), y(t);
	}
	function S(e, t) {
		e.surface.scrollBy(t), eT(e) && tr(!1);
	}
	function C(e, t) {
		for (let n = e; n && n !== document.body; n = n.parentElement) {
			if (n.scrollWidth <= n.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(n).overflowX)) continue;
			let e = t(), r = n.getBoundingClientRect();
			if (!e) return;
			e.right > r.right - Jw ? n.scrollLeft += e.right - r.right + 24 : e.left < r.left + Jw && (n.scrollLeft -= r.left - e.left + 24);
		}
	}
	function w(e, t, n, r = !1) {
		let i = ZC(t, n), a = QC(t, n);
		if (a ||= (S(e, i.getBoundingClientRect().top - e.surface.band(i).top - Jw), QC(t, n)), !a) return;
		let o = e.surface.band(i), s = a.top < o.top + Jw ? a.top - o.top - Jw : a.bottom > o.bottom - Jw ? a.bottom - o.bottom + Jw : 0;
		s && (r ? e.surface.scrollBy(s) : S(e, s)), C(i, () => QC(t, n));
	}
	function T(e, t, n) {
		if (!eT(e.f) || !tT() || !e.anchor) return n;
		let r = $w(e.v, e.anchor.line), i = $w(t, n.line);
		if (Math.abs(i - r) < 30) return n;
		let a = r + Math.sign(i - r) * 29, o = n.line;
		for (; o > 0 && o < t.count - 1 && (i > r ? $w(t, o) > a : $w(t, o) < a);) o += i > r ? -1 : 1;
		return Nw("A selection holds at most 30 turns"), {
			line: o,
			col: i > r ? fC(t.text(o)) : 0
		};
	}
	function E(e, t, n) {
		let r = $.now;
		r.surface = e.surface, r.side = t.side, r.cursor = hw(t, n);
	}
	let D;
	function O(e, t = 0) {
		clearTimeout(D), D = setTimeout(() => {
			let n = e === r && Q() ? h() : null;
			n && (w(n.f, n.v, n.pos), y(n), t < 3 && O(e, t + 1));
		}, 120 * (t + 1));
	}
	function k(e, t, n, a = {}) {
		a.keepX || (i = null);
		let o = T(e, t, n);
		E({ surface: e.f.surface.id }, t, o), w(e.f, t, o, a.follow), x(), eT(e.f) && !a.follow && O(r), document.activeElement?.matches?.("a, button, summary") && document.activeElement.blur();
	}
	async function A(e, t, n, r) {
		let i = $.now.cursor, a = n;
		for (let n = 0; n < 80; n++) {
			let n = Ew(), o = n.view($.now.side);
			a = gw(o, i)?.pos ?? a;
			let s = t(o, a);
			if (i = hw(o, a), !eT(n)) {
				if (!s && n.surface.extend && await n.surface.extend(e, r)) continue;
				return s && !r() ? {
					v: o,
					pos: s
				} : null;
			}
			let c = $w(o, a.line), l = !s || (e > 0 ? s.line === o.count - 1 : s.line === 0) ? e > 0 ? or() : 1 : $w(o, s.line), u = 0;
			for (let t = c + e; e > 0 ? t <= l : t >= l; t += e) if (!Vw(t)) {
				u = t;
				break;
			}
			if (!u) return s ? {
				v: o,
				pos: s
			} : null;
			if (!await Hw(u, e > 0 ? "start" : "end", r) || r()) return null;
			tr(!1);
		}
		return null;
	}
	let j = (e) => (t, n) => {
		let r = n.line + e;
		return r >= 0 && r < t.count ? {
			line: r,
			col: pC(t.text(r))
		} : null;
	};
	async function M(e, t, n) {
		let r = t.motion === "gg" ? "first" : "last", i = $.now.side;
		if (!eT(e.f)) {
			if (t.count === void 0 && await e.f.surface.ends?.(r, n), n()) return null;
			let a = Ew().view(i), o = t.count === void 0 ? r === "first" ? 0 : a.count - 1 : Math.min(t.count, a.count) - 1;
			return {
				v: a,
				pos: {
					line: o,
					col: pC(a.text(o))
				}
			};
		}
		let o = or(), s = t.count === void 0 ? r === "first" ? 1 : o : Math.min(t.count, o), c = e.anchor && tT() ? $w(e.v, e.anchor.line) : $w(e.v, e.pos.line), l = !1;
		if (tT() && Math.abs(s - c) >= 30 && (s = c + Math.sign(s - c) * 29, l = !0, Nw("A selection holds at most 30 turns")), tT()) {
			a = `${Math.min(c, s)}-${Math.max(c, s)}`, await ir(c, s);
			for (let e = Math.min(c, s); e <= Math.max(c, s); e++) if (!await Z(() => Vw(e), 6e3, n)) return null;
		} else t.count === void 0 ? await e.f.surface.ends(r, n) : await Hw(s, "start", n);
		if (n()) return null;
		(tT() || r === "first") && tr(!1);
		let u = Ew().view(i), d = (e) => $w(u, e) === s, f = -1, p = t.count === void 0 && r === "last" || l && s > c;
		for (let e = 0; e < u.count && !(d(e) && (f = e, !p)); e++);
		return f < 0 ? null : {
			v: u,
			pos: {
				line: f,
				col: l && p ? fC(u.text(f)) : pC(u.text(f))
			}
		};
	}
	async function N(e, t, n) {
		if (t.motion === "gg" || t.motion === "G") return M(e, t, n);
		if (!Zw.has(t.motion)) {
			let n = NC(e.v, e.pos, t);
			return n ? {
				v: e.v,
				pos: n
			} : null;
		}
		let r = Qw.has(t.motion) ? -1 : 1, i = null, a = e.pos;
		for (let e = 0; e < (t.count ?? 1); e++) {
			let o = await A(r, (e, n) => NC(e, n, {
				...t,
				count: 1
			}), a, n);
			if (n()) return null;
			if (!o) break;
			i = o, a = o.pos, e + 1 < (t.count ?? 1) && ($.now.cursor = hw(o.v, o.pos));
		}
		return i;
	}
	function P(e) {
		return i ??= QC(e.v, e.pos)?.left ?? 0;
	}
	async function F(e, t, n, r) {
		let { v: a, pos: o, f: s } = e, c = n ?? 1, l = async (e, t, n) => {
			let i = null, a = e;
			for (let e = 0; e < c; e++) {
				let o = await A(t, (e, r) => (t > 0 ? iw : aw)(e, r, n), a, r);
				if (r()) return null;
				if (!o) break;
				i = o, a = o.pos, e + 1 < c && ($.now.cursor = hw(o.v, o.pos));
			}
			return i;
		};
		switch (t) {
			case "j":
			case "k": {
				let n = P(e);
				QC(a, o) || w(s, a, o);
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
					col: nw(a, o)[0]
				}
			};
			case "^": {
				let e = nw(a, o), t = a.text(o.line);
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
				for (let t = 1; t < c; t++) e = iw(a, e, 0) ?? e;
				return i = 1e400, {
					v: a,
					pos: {
						line: e.line,
						col: nw(a, e).at(-1)
					},
					keepX: !0
				};
			}
			case "H":
			case "M":
			case "L": {
				let e = s.surface.band(), n = t === "H" ? lw(a, e) : t === "L" ? uw(a, e) : cw(a, 0, (e.top + Math.min(e.bottom, window.innerHeight)) / 2);
				for (let e = 1; n && e < c; e++) n = (t === "H" ? iw(a, n, 0) : t === "L" ? aw(a, n, 0) : n) ?? n;
				return n && {
					v: a,
					pos: {
						line: n.line,
						col: t === "M" ? nw(a, n)[0] : n.col
					}
				};
			}
		}
	}
	async function I(e, t, n, r) {
		let { f: a, v: o, pos: s } = e;
		QC(o, s) || w(a, o, s);
		let c = QC(o, s), l = a.surface.band(), u = l.bottom - l.top, d = n * Math.round(t === "half" ? u / 2 : u - 40), f = i ??= c?.left ?? 0, p = a.surface.scrollTop();
		S(a, d);
		let m = a.surface.scrollTop() - p, g = (c ? c.top + c.height / 2 : (l.top + l.bottom) / 2) + (d - m), _ = cw(o, f, Math.max(l.top + 8, Math.min(l.bottom - 8, g)));
		if (_ && (E({ surface: a.surface.id }, o, _), y({
			...e,
			pos: _
		})), await new Promise((e) => requestAnimationFrame(() => requestAnimationFrame(e))), r()) return;
		let v = Ew(), b = v.view($.now.side), x = v.surface.band(), C = cw(b, f, Math.max(x.top + 8, Math.min(x.bottom - 8, g)));
		k({
			...e,
			f: v,
			v: b,
			anchor: h()?.anchor ?? e.anchor
		}, b, C, { keepX: !0 });
	}
	async function ee(e, t) {
		o++;
		let n = await Ab(e);
		return o--, n ? (Nw("Copied"), Iw(t), !0) : (Nw("Could not copy", !0), !1);
	}
	async function te(e, t, n) {
		let r = Xb(t, n.from, n.to);
		if (!r) return x();
		let i = hw(t, n.from);
		if (!await ee(r, t.range(n.from, n.to))) return x();
		let a = $.now;
		if (!a || !Q()) return;
		if (tT()) ne(), a.anchor = null, fw("cursor"), a.cursor = i;
		else {
			let e = gw(t, a.cursor);
			(!e || mC(n.from, e.pos) < 0) && (a.cursor = i);
		}
		_();
		let o = h();
		o && w(o.f, o.v, o.pos), x();
	}
	let ne = () => {
		let e = $.now;
		e?.anchor && tT() && (n = {
			...e,
			mode: Q()
		});
	}, re = () => {
		ne(), $.now.anchor = null, fw("cursor"), _(), x();
	};
	function ie(e, t) {
		$.now.anchor = hw(e.v, t.from), fw(t.linewise ? "line" : "visual"), k({
			...e,
			anchor: t.from
		}, e.v, nT(e.v, t));
	}
	function ae(e) {
		let t = e.v.at(e.pos), n = ZC(e.v, e.pos), r = n.closest("a[href]");
		if (r) return r.click();
		let i = n.closest("summary, button.ag-row");
		if (i) return i.click();
		let a = n.closest(".user-prompt.collapsed, .ag-prompt.collapsed, .collapsed.expandable")?.querySelector(".prompt-more");
		if (a) return a.click();
		Lw.activateNote?.(t.node);
	}
	async function oe(e, t, n) {
		let r = ZC(e.v, e.pos);
		if (e.f.surface.step) {
			let i = await e.f.surface.step(t, r);
			if (n()) return;
			if (e.f.surface.id === "conversation" && tr(!1), !i) return x();
			let a = Ew(), o = $.now.side, s = a.view(o), c = s.posOf(i, 0, "start");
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
					col: pC(e.v.text(n))
				});
			}
		}
	}
	function se() {
		let e = Qo(), t = h() ?? ce();
		if (!e || !t) return;
		let n = Ew().view($.now.side), [r, i] = e instanceof Range ? [e.startContainer, e.startOffset] : [e.parentNode, Array.prototype.indexOf.call(e.parentNode.childNodes, e)], a = n.posOf(r, i, "start");
		a && k({
			...t,
			v: n
		}, n, a);
	}
	function ce() {
		let e = Ew(), t = $.now;
		if (!e || !t) return null;
		let n = e.view(t.side), r = lw(n, e.surface.band());
		return r && {
			f: e,
			v: n,
			pos: r,
			anchor: t.anchor ? gw(n, t.anchor)?.pos ?? null : null
		};
	}
	async function le(e) {
		tr(!1);
		let t = Qo(), n = $.now;
		if (t && n) {
			if (n.anchor) {
				let r = Number(n.anchor.durable.container.slice(2)), i = t instanceof Range ? t.startContainer.parentElement : t, a = Number(i?.closest("section.turn")?.dataset.n);
				if (r && a && (await ir(r, r + Math.sign(a - r) * Math.min(Math.abs(a - r), 29)), e())) return;
			}
			se();
		}
	}
	async function ue(e) {
		let t = ++r;
		s++;
		try {
			await de(e, t);
		} finally {
			if (s--, !s) {
				let e = h();
				e && g(e);
			}
		}
	}
	async function de(e, t) {
		let a = () => t !== r || !Q();
		if (e.type === "escape") return tT() ? re() : L();
		if (e.type === "cancel") return;
		if (e.type === "composer") return s0();
		if (e.type === "labels") return Lw.labels?.("annotate", !0);
		if (e.type === "annotate") {
			let e = Ow();
			e && Lw.annotate?.(e);
			return;
		}
		if (e.type === "search") {
			Ew()?.surface.id === "conversation" && jo();
			return;
		}
		if (e.type === "searchStep") return Ew()?.surface.id !== "conversation" || !xn() ? void 0 : (await ds(e.dir), a() ? void 0 : le(a));
		let o = h();
		if (!o) {
			let e = $.now?.cursor.durable.container;
			if (!e?.startsWith("t:") || !await Hw(Number(e.slice(2)), "start", a) || (tr(!1), o = h(), !o)) return;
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
				return r ? fe(o, n, r, t, a) : ($.now.cursor = n, x());
			}
			case "row": {
				let t = $.now.cursor, n = await F(o, e.motion, e.count, a);
				if (a()) return;
				if (!n) return $.now.cursor = t, x();
				if (!e.yank) return k(h() ?? o, n.v, n.pos, { keepX: n.keepX });
				$.now.cursor = t;
				let r = gw(n.v, t)?.pos ?? o.pos, i = e.motion === "H" || e.motion === "M" || e.motion === "L" ? "linewise" : e.motion === "$" ? "inclusive" : "exclusive";
				return te(o, n.v, IC(n.v, r, n.pos, i));
			}
			case "object": {
				let t = tT() && o.anchor ? RC(o.v, o.anchor, o.pos, Q() === "line" ? "line" : "char") : void 0, n = YC(o.v, o.pos, e, t);
				return n ? e.yank ? te(o, o.v, n) : ie(o, n) : void 0;
			}
			case "yankLine": {
				let t = $.now.cursor, n = o.pos, r = o.v;
				for (let t = 1; t < e.count; t++) {
					let e = await A(1, j(1), n, a);
					if (a()) return;
					if (!e) break;
					$.now.cursor = hw(e.v, e.pos), n = e.pos, r = e.v;
				}
				$.now.cursor = t;
				let i = gw(r, t)?.pos ?? o.pos;
				return te(o, r, FC(r, i.line, n.line));
			}
			case "yank": return o.anchor ? te(o, o.v, RC(o.v, o.anchor, o.pos, Q() === "line" ? "line" : "char")) : void 0;
			case "visual": {
				let t = e.kind === "line" ? "line" : "visual";
				return Q() === t ? re() : (Q() === "cursor" && ($.now.anchor = hw(o.v, o.pos)), fw(t), x());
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
				let e = o.f.view(n.side), t = n.anchor && gw(e, n.anchor), r = gw(e, n.cursor);
				return !t || !r ? void 0 : ($.now = {
					surface: n.surface,
					side: n.side,
					anchor: n.anchor,
					cursor: n.cursor
				}, fw(n.mode), w(o.f, e, r.pos), x());
			}
			case "step": return oe(o, e.dir, a);
			case "enter": return ae(o);
			case "scroll": return I(o, e.size, e.dir, a);
		}
	}
	async function fe(e, t, n, r, i) {
		let o = n.v, s = n.pos, c = gw(o, t)?.pos, l = Number(t.durable.container.slice(2)), u = $w(o, s.line);
		if (eT(e.f) && l && u && l !== u) {
			let e = l + Math.sign(u - l) * Math.min(Math.abs(u - l), 29), n = hw(o, s);
			await ir(l, e), a = "yank";
			for (let t = Math.min(l, e); t <= Math.max(l, e); t++) if (!await Z(() => Vw(t), 6e3, i)) return;
			if (o = Ew().view($.now.side), c = gw(o, t)?.pos, s = gw(o, n)?.pos ?? s, e !== u) {
				Nw("A selection holds at most 30 turns");
				let t = [...Array(o.count).keys()].filter((t) => $w(o, t) === e), n = t[u > l ? t.length - 1 : 0];
				s = {
					line: n,
					col: u > l ? fC(o.text(n)) : 0
				};
			}
		}
		if (!c) return;
		$.now.cursor = t;
		let d = r.motion === "w" || r.motion === "W" || r.motion === "l" || r.motion === "}" ? LC(o, c, r) : IC(o, c, s, PC(r));
		d ? await te(e, o, d) : x();
	}
	function pe() {
		let e = Ew();
		if (!e) return !1;
		let n = e.surface.root(), r = Ow(), a = null;
		if (r) a = {
			v: r.view,
			pos: nT(r.view, r),
			anchor: r.from
		};
		else {
			let n = t.get(e.surface.id);
			if (n) {
				let t = e.view(n.side), r = t.count ? gw(t, n.cursor) : null, i = r && QC(t, r.pos), o = e.surface.band();
				r && i && i.top >= o.top - 1 && i.bottom <= o.bottom + 1 && (a = {
					v: t,
					pos: r.pos,
					anchor: null
				});
			}
			if (!a) {
				let t = e.view("r"), n = t.count ? lw(t, e.surface.band()) : null;
				n && (a = {
					v: t,
					pos: n,
					anchor: null
				});
			}
		}
		if (!a) return Nw("No text in view"), !1;
		$2(), J0(), tr(!1);
		let o = document.activeElement;
		return o && n.ownerDocument.body !== o && o.matches("a, button, summary, input") && o.blur(), N0(!0), i = null, l = !!r, $.now = {
			surface: e.surface.id,
			side: a.v.side,
			cursor: hw(a.v, a.pos),
			anchor: a.anchor ? hw(a.v, a.anchor) : null
		}, fw(a.anchor ? "visual" : "cursor"), x(), !0;
	}
	function L() {
		r++, clearTimeout(D), Q() && ($.now && t.set($.now.surface, {
			...$.now,
			anchor: null
		}), ne(), fw(null), mw(""), _(), e.hide(), a && (a = "", ar()), M0() && N0(!1));
	}
	function me(e) {
		if (!Q() || e.button !== 0) return;
		let t = e.target;
		Ew()?.surface.root()?.contains(t) && !t.closest("a, button, input, select, textarea, label, .sticky-prompt") && (c = !0, r++, clearTimeout(d), l = !1);
	}
	function he(e) {
		if (!c) return;
		c = !1;
		let { clientX: t, clientY: n } = e;
		setTimeout(() => {
			let e = Ew();
			if (!e || !Q()) return;
			let r = e.surface.root(), a = document.getSelection(), o = a && a.rangeCount && !a.isCollapsed && a.anchorNode && r.contains(a.anchorNode) && r.contains(a.focusNode) ? a.getRangeAt(0) : null;
			if (i = null, o) {
				let t = e.view(e.buffer.sideOf(o.startContainer) ?? "r"), n = t.posOf(o.startContainer, o.startOffset, "start"), r = t.posOf(o.endContainer, o.endOffset, "end");
				if (n && r && mC(n, r) < 0) {
					let i = a.anchorNode === o.endContainer && a.anchorOffset === o.endOffset, s = nT(t, {
						from: n,
						to: r,
						linewise: !1
					});
					return l = !0, $.now = {
						surface: e.surface.id,
						side: t.side,
						anchor: hw(t, i ? s : n),
						cursor: hw(t, i ? n : s)
					}, fw("visual"), x();
				}
			}
			let s = document.caretPositionFromPoint?.(t, n), c = s ? null : document.caretRangeFromPoint?.(t, n), u = s?.offsetNode ?? c?.startContainer;
			if (!u || !r.contains(u)) return x();
			let d = e.view(e.buffer.sideOf(u) ?? "r"), f = d.posOf(u, s?.offset ?? c.startOffset, "start");
			if (!f) return x();
			f = {
				line: f.line,
				col: Math.min(f.col, fC(d.text(f.line)))
			};
			let p = QC(d, f);
			p && t < p.left && f.col > 0 && (f = {
				line: f.line,
				col: rw(d, f.line, nw(d, f), t)
			}), ne(), $.now = {
				surface: e.surface.id,
				side: d.side,
				anchor: null,
				cursor: hw(d, f)
			}, fw("cursor"), x();
		});
	}
	async function ge() {
		let e = ++r;
		await $o(), e === r && Q() && (document.activeElement?.blur?.(), await le(() => e !== r || !Q()));
	}
	return {
		enter: pe,
		leave: L,
		run: ue,
		refresh: x,
		cancel: () => {
			r++;
		},
		copy: ee,
		writing: () => o > 0,
		mouseDown: me,
		mouseUp: he,
		searchEnter: ge,
		dispose() {
			window.removeEventListener("keyup", m, !0), L(), t.clear(), n = null, e.hide();
		}
	};
}
// src/web/conversation/cursor/grammar.ts
var iT = [
	"j",
	"k",
	"0",
	"^",
	"$",
	"H",
	"M",
	"L"
], aT = [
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
], oT = [
	"f",
	"F",
	"t",
	"T"
], sT = {
	ArrowLeft: "h",
	ArrowRight: "l",
	ArrowUp: "k",
	ArrowDown: "j"
}, cT = {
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
}, lT = {
	d: ["half", 1],
	u: ["half", -1],
	f: ["page", 1],
	b: ["page", -1]
}, uT = [
	"Shift",
	"Control",
	"Alt",
	"Meta",
	"CapsLock",
	"AltGraph",
	"Dead"
];
[
	...iT,
	...aT,
	...oT,
	...Object.keys(sT)
];
var dT = {
	f: "F",
	F: "f",
	t: "T",
	T: "t"
};
function fT() {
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
		if (uT.includes(o.key)) return { type: "none" };
		if (o.metaKey || o.altKey) return l();
		if (o.ctrlKey) {
			let e = lT[o.key.toLowerCase()];
			return e ? c({
				type: "scroll",
				size: e[0],
				dir: e[1]
			}) : l();
		}
		if (o.key === "Escape") return c({ type: e ? "cancel" : "escape" });
		let m = p !== "cursor";
		if (i && oT.includes(i)) return [...o.key].length === 1 ? (a = {
			motion: i,
			char: o.key
		}, f(a.motion, { char: o.key })) : l();
		if (i === "i" || i === "a") {
			if (i === "a" && o.key === "a" && m && !r) return c({ type: "annotate" });
			let e = cT[o.key];
			return e ? c({
				type: "object",
				object: e,
				around: i === "a",
				yank: r,
				...d()
			}) : l();
		}
		let h = sT[o.key] ?? o.key;
		if (i === "g") return h === "g" ? f("gg") : h === "e" ? f("ge") : h === "v" && !r ? c({ type: "reselect" }) : l();
		if (/^[1-9]$/.test(h) || h === "0" && (r ? n : t)) return r ? n += h : t += h, u(h);
		if (iT.includes(h)) return c({
			type: "row",
			motion: h,
			yank: r,
			...d()
		});
		if (aT.includes(h)) return f(h);
		if (oT.includes(h) || h === "g") return i = h, u(h);
		if (h === ";" || h === ",") return a ? f(h === ";" ? a.motion : dT[a.motion], {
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
var pT = (e, t) => e.left < t.left + t.width && t.left < e.left + e.width && e.top < t.top + t.height && t.top < e.top + e.height;
function mT(e, t) {
	let n = [];
	for (let r of e) {
		let e = {
			...r,
			left: Math.max(0, Math.min(r.left, t - r.width))
		};
		for (let i = n.find((t) => pT(e, t)); i; i = n.find((t) => pT(e, t))) {
			let n = i.left + i.width + 1;
			n + e.width <= t ? e.left = n : (e.left = Math.max(0, Math.min(r.left, t - r.width)), e.top = i.top + i.height + 1);
		}
		n.push(e);
	}
	return n;
}
var hT = (e, t, n) => e.map((e, r) => [r, (e.top - n) ** 2 + (e.left - t) ** 2 / 4]).sort((e, t) => e[1] - t[1]).map(([e]) => e), gT = /*#__PURE__*/ U("<div class=label-hint data-testid=label-hint><span class=label-glyph></span> "), _T = /*#__PURE__*/ U("<div data-testid=labels><div aria-hidden=true></div><div class=sr-only role=status aria-live=polite data-testid=label-status>"), vT = /*#__PURE__*/ U("<span class=label data-testid=label>");
function yT(e) {
	return (() => {
		var t = _T(), n = t.firstChild, r = n.nextSibling;
		return tt(t, `${Fb} labels`), J(n, R(z, {
			get each() {
				return e.state.labels;
			},
			children: (e) => (() => {
				var t = vT();
				return J(t, () => e.rest), T((n) => {
					var r = e.key, i = `${e.left}px`, a = `${e.top}px`, o = `${e.width}px`;
					return r !== n.e && G(t, "data-key", n.e = r), i !== n.t && it(t, "left", n.t = i), a !== n.a && it(t, "top", n.a = a), o !== n.o && it(t, "width", n.o = o), n;
				}, {
					e: void 0,
					t: void 0,
					a: void 0,
					o: void 0
				}), t;
			})()
		}), null), J(n, R(B, {
			get when() {
				return e.state.hint;
			},
			get children() {
				var t = gT(), n = t.firstChild;
				return n.nextSibling, J(n, () => e.state.purpose === "copy" ? "⧉" : "✎"), J(t, () => e.state.hint, null), T(() => G(t, "data-purpose", e.state.purpose)), t;
			}
		}), null), J(r, () => e.state.say), t;
	})();
}
// src/web/conversation/cursor/labels.ts
var bT = "asdfghjklqwertyuiopzxcvbnm", xT = {
	page: bT,
	cursor: "sdcmopqruvxz"
}, ST = (e) => xT[e].length * 26;
function CT(e, t, n) {
	let r = xT[t], i = Math.min(e, ST(t)), a;
	e > i && n && (a = new Set(n.slice(0, i)));
	let o = i > r.length, s = [], c = 0;
	for (let t = 0; t < e; t++) (a ? !a.has(t) : c >= i) ? s.push(null) : (s.push(o ? r[Math.floor(c / 26)] + bT[c % 26] : r[c]), c++);
	return s;
}
function wT(e, t) {
	let n = { shown: [] };
	return e.forEach((e, r) => {
		e !== null && e.startsWith(t) && (n.shown.push({
			index: r,
			rest: e.slice(t.length)
		}), e === t && (n.match = r));
	}), n;
}
function TT(e, t, n) {
	if (n === "Backspace") return t.slice(0, -1);
	if (n.length !== 1) return null;
	let r = t + n.toLowerCase();
	return e.some((e) => e?.startsWith(r)) ? r : null;
}
// src/web/conversation/cursor/label-session.ts
var ET = (e) => e * 8 + 6, DT = 16, OT;
function kT() {
	if (OT?.el.isConnected) return OT;
	OT?.dispose();
	let e = document.createElement("div");
	X().appendChild(e);
	let [t, n] = Zt({
		labels: [],
		hint: "",
		purpose: "copy",
		say: ""
	}), r = Qe(() => R(yT, { state: t }), e);
	return OT = {
		el: e,
		set: (e) => {
			e.labels && n("labels", tn(e.labels, { key: "key" }));
			let { labels: t, ...r } = e;
			n(r);
		},
		dispose: () => {
			r(), e.remove();
		}
	};
}
var AT;
function jT(e) {
	let t = kT();
	t.set({ say: "" }), clearTimeout(AT), AT = setTimeout(() => t.set({ say: e }), 50);
}
var MT, [NT, PT] = C(!1), FT = NT;
function IT(e) {
	if (BT(), !e.targets.length) return !1;
	let t = e.order ?? hT(e.targets.map((e) => e.rect), innerWidth / 2, innerHeight / 2), n = CT(e.targets.length, e.alphabet, t), r = n.filter((e) => e !== null).length;
	return kT().set({
		purpose: e.purpose,
		hint: e.purpose === "copy" ? "Copy: type a label · Esc" : "Note: type a label · Esc"
	}), jT(`${r} label${r === 1 ? "" : "s"} to ${e.purpose}`), MT = {
		options: e,
		letters: n,
		typed: "",
		stop: () => {}
	}, PT(!0), RT(), MT.stop = zT(), !0;
}
var LT = "";
function RT(e) {
	if (!MT || !OT) return;
	let { options: t, letters: n, typed: r } = MT;
	e ??= t.targets.map((e, t) => n[t] === null ? null : e.start());
	let i = wT(n, r).shown.filter((t) => e[t.index]), a = OT.el.firstElementChild.getBoundingClientRect(), o = mT(n.flatMap((t, n) => t !== null && e[n] ? [{
		left: e[n].left - 4,
		top: e[n].top + (e[n].height - DT) / 2,
		width: ET(t.length),
		height: DT,
		i: n
	}] : []), innerWidth), s = new Map(o.map((e) => [e.i, e]));
	OT.set({ labels: i.map((e) => {
		let t = s.get(e.index);
		return {
			key: e.index,
			rest: e.rest,
			left: Math.round(t.left - a.left),
			top: Math.round(t.top - a.top),
			width: ET(e.rest.length)
		};
	}) });
}
function zT() {
	let e = Mb(), { targets: t } = MT.options, n = document.documentElement, r = () => [n, ...document.querySelectorAll(".review-view, .file-view, .agent-view")].map((e) => e.scrollHeight).join(), i = r(), a = 0, o = () => {
		if (a = requestAnimationFrame(o), Mb() !== e || gn() || d0() || Av() || so()) return BT("view");
		if (t.every((e) => !e.el.isConnected)) return BT("gone");
		let n = t.map((e, t) => MT.letters[t] === null ? null : e.start()), r = JSON.stringify(n);
		r !== LT && (LT = r, RT(n));
	};
	a = requestAnimationFrame(o), LT = "";
	let s = (e) => {
		let t = e.target;
		if (!(t === document || t instanceof Element && t.matches(".review-view, .file-view, .agent-view"))) return;
		let n = r();
		n === i && BT("scroll"), i = n;
	}, c = () => BT("scroll"), l = () => BT("resize"), u = (e) => {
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
		}), BT("pointer");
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
function BT(e = "closed") {
	if (!MT) return;
	let { options: t, stop: n } = MT;
	MT = void 0, PT(!1), n(), OT?.set({
		labels: [],
		hint: ""
	}), e !== "pick" && t.onClose?.(e);
}
function VT(e) {
	return !MT || e === "Backspace" || MT.options.alphabet === "cursor" && e !== e.toLowerCase() ? !1 : TT(MT.letters, MT.typed, e) !== null;
}
function HT(e) {
	if (!MT || e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key)) return "passed";
	if (e.key === "Backspace") return MT.typed = MT.typed.slice(0, -1), RT(), "taken";
	if (!VT(e.key)) return BT("key"), "closed";
	MT.typed += e.key.toLowerCase();
	let t = wT(MT.letters, MT.typed).match;
	if (t === void 0) return RT(), "taken";
	let { options: n } = MT, r = n.targets[t];
	return BT("pick"), r.el.isConnected && n.onPick(r), n.onClose?.("pick"), "closed";
}
function UT() {
	BT(), clearTimeout(AT), OT?.dispose(), OT = void 0;
}
// src/web/conversation/cursor/keys.ts
var WT = ".notes-row, .agents-panel, .rv-dropdown, .diff-hunk-menu, .status-pop, [role=dialog], [role=menu], [role=listbox]", GT = /* @__PURE__ */ new Set([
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
]), KT = (e) => e instanceof HTMLElement && (e.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type));
function qT(e) {
	let t = fT(), n = () => {
		t.reset(), mw("");
	}, r = (e) => {
		e.preventDefault(), e.stopImmediatePropagation();
	}, i = (i) => {
		if (i.isComposing || gn() || d0() || Av() || so() || w8() || KT(i.target) || i.target?.closest?.(WT)) return;
		let a = !i.getModifierState?.("AltGraph") && (i.ctrlKey || i.metaKey || i.altKey);
		if (!a && i.repeat && FT()) {
			r(i);
			return;
		}
		if (!a && Lw.intercept?.(i)) {
			r(i), n();
			return;
		}
		let o = Q();
		if (!o) {
			if (n(), a || i.repeat) return;
			if (i.key === "v") {
				r(i), e.enter();
				return;
			}
			if (i.key !== "y" && i.key !== "a") return;
			let t = Ow();
			i.key === "a" && t && Lw.annotate ? (r(i), Lw.annotate(t)) : i.key === "y" && t ? (r(i), e.copy(t.text, t.range)) : !t && Lw.labels && (r(i), Lw.labels(i.key === "y" ? "copy" : "annotate", !1));
			return;
		}
		if (a && (!i.ctrlKey || i.metaKey || i.altKey || i.shiftKey || !"dufb".includes(i.key.toLowerCase())) || i.key === "Tab" || /^F\d+$/.test(i.key) || [
			"Shift",
			"Control",
			"Alt",
			"Meta",
			"CapsLock",
			"AltGraph"
		].includes(i.key) || (i.key === "Enter" || i.key === " ") && P0(i.target) && !i.target.matches?.("input[type=checkbox]") || (r(i), i.repeat && GT.has(i.key))) return;
		BT("key");
		let s = t.key(i, o);
		mw(t.pending), s.type === "pending" && i.key === "y" ? Lw.labels?.("copy", !0) : s.type === "command" ? e.run(s.command) : s.type === "pending" && e.cancel();
	};
	return window.addEventListener("keydown", i, !0), () => window.removeEventListener("keydown", i, !0);
}
// src/web/conversation/cursor/targets.ts
var JT = `[hidden], .sr-only, svg, .anchor-link, .${Fb}, table.diff-table, textarea, input, select`, YT = ".md, .prompt-text";
function XT(e) {
	if (e.matches(".mermaid-block[data-source]")) return "diagram";
	if (e.matches(".user-prompt, .ag-task")) return "prompt";
	if (e.matches(".tool-call > summary")) return "tool";
	if (e.matches(".agent-call > .ag-row")) return "agent";
	if (e.matches(".rv-fpath > [data-testid=\"rv-fpath\"]")) return "path";
	if (e.matches(".diff-hunk") && e.closest(".review-view")) return "hunk";
	let t = e.tagName;
	return !/^(PRE|CODE|A|P|H[1-6]|LI|TR)$/.test(t) || !e.closest(YT) ? null : t === "PRE" ? "code" : t === "CODE" ? e.closest("pre") ? null : "inline-code" : t === "A" ? e.hasAttribute("href") ? "link" : null : t === "P" ? e.parentElement.tagName === "LI" || e.closest("tr") || e.matches(".markdown-alert-title") || ZT(e) ? null : "paragraph" : t === "LI" ? "item" : t === "TR" ? "row" : ZT(e) ? null : "heading";
}
function ZT(e) {
	let t = e.closest(".prompt-text");
	if (!t?.closest(".user-prompt, .ag-task")) return !1;
	let n = t.querySelectorAll(":scope > .md-block > *, :scope > :not(.md-block)");
	return n.length === 1 && (n[0] === e || n[0].querySelector(":scope > pre") === e);
}
var QT = (e) => ({
	left: e.left,
	top: e.top,
	height: e.height
});
function $T(e) {
	let t = e.ownerDocument, n = t.createTreeWalker(e, 5, { acceptNode: (e) => e.nodeType === 1 ? e.matches(JT) ? 2 : e.tagName === "IMG" ? 1 : 3 : /\S/.test(e.data) ? 1 : 3 }).nextNode();
	if (!n) return e.getBoundingClientRect();
	if (n.nodeType === 1) return n.getBoundingClientRect();
	let r = t.createRange(), i = n.data.search(/\S/);
	return r.setStart(n, i), r.setEnd(n, i + 1), r.getClientRects()[0] ?? e.getBoundingClientRect();
}
function eE(e, t) {
	switch (t) {
		case "diagram": {
			let t = e.getBoundingClientRect();
			return new DOMRect(t.x, t.y, t.width, Math.min(t.height, 24));
		}
		case "tool":
		case "agent":
		case "path": return e.getBoundingClientRect();
		case "hunk": return (e.querySelector(".diff-hunk-head > .diff-hunk-btn") ?? e).getBoundingClientRect();
		case "prompt": return $T(e.querySelector(".prompt-body") ?? e);
		default: return $T(e);
	}
}
function tE(e, t, n) {
	let r = eE(e, t);
	if (!r.height || r.top + r.height / 2 < n.top || r.top + r.height / 2 > n.bottom) return null;
	let i = e.ownerDocument.elementFromPoint(r.left + Math.min(2, r.width / 2), r.top + r.height / 2);
	return i && e.contains(i) ? QT(r) : null;
}
function nE(e) {
	let t = Wb(e, { isHidden: () => !1 }), n = t.view(), r = n.count ? Xb(n, {
		line: 0,
		col: 0
	}, {
		line: n.count - 1,
		col: n.text(n.count - 1).length
	}) : "";
	return t.dispose(), r.trim();
}
function rE(e) {
	let t = e.cloneNode(!0);
	for (let e of t.querySelectorAll("ul, ol")) e.remove();
	return nE(t);
}
function iE(e) {
	let t = e.querySelector("table.diff-table.split"), n = e.querySelectorAll(t ? "td.dl-r:not(.empty) .dt" : "tr.dl:not([data-s=\"-\"]) .dt"), r = /\+\d+,(\d+) @@/.exec(e.querySelector(".diff-hunk-btn")?.textContent ?? ""), i = e.parentElement;
	return (r ? n.length < Number(r[1]) : i?.querySelector(":scope > .diff-more") && [...i.querySelectorAll(":scope > .diff-hunk")].at(-1) === e) ? null : [...n].map((e) => e.textContent ?? "").join("\n") + "\n";
}
function aE(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		return;
	}
	let n = t?.command ?? t?.file_path ?? t?.notebook_path ?? t?.pattern ?? t?.url ?? t?.query ?? t?.description ?? t?.skill ?? t?.prompt ?? t?.message ?? t?.path;
	return typeof n == "string" ? n : void 0;
}
function oE(e, t) {
	let n = [...Object.values(e.state.turns).map((e) => e?.state === "data" ? e.turn : void 0), ...Object.values(e.agents.state.runs).map((e) => e?.state === "data" ? e.value : void 0)];
	for (let e of n) for (let n of e?.items ?? []) {
		if (n.kind !== "tools") continue;
		let e = n.calls.find((e) => e.id === t);
		if (e) return e;
	}
}
function sE(e, t, n) {
	let r = e.parentElement.getAttribute(t === "tool" ? "data-call" : "data-agent-call") ?? "", i = oE(n.session, r), a = (e.querySelector(t === "tool" ? ".call-label" : ".ag-desc")?.textContent ?? "").replace(/^\s*— /, "") || i?.name || (e.textContent ?? "").trim();
	return async () => {
		if (!i) return a;
		try {
			let e = await zr(n.transport, n.session.id, i.inRef);
			return e.truncated !== null && (e = await zr(n.transport, n.session.id, i.inRef, !0)), aE(e.text) ?? a;
		} catch {
			throw Error("the call’s input could not be loaded");
		}
	};
}
function cE(e, t, n) {
	switch (t) {
		case "code": return () => (e.querySelector(":scope > code") ?? e).textContent.replace(/\n$/, "");
		case "diagram": return () => e.dataset.source.replace(/\n$/, "");
		case "inline-code":
		case "path": return () => e.textContent ?? "";
		case "link": return () => e.href;
		case "item": return () => rE(e);
		case "prompt": return () => nE(e.querySelector(".prompt-text") ?? e);
		case "tool":
		case "agent": return sE(e, t, n);
		case "hunk": {
			let t = e.newLines;
			if (t) return t;
			let n = iE(e);
			return n === null ? null : () => n;
		}
		default: return () => nE(e);
	}
}
function lE(e, t, n) {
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
function uE(e, t, n, r) {
	let i = [], a = (e) => {
		if (e.matches(JT)) return;
		let n = e.getBoundingClientRect();
		if ((n.width || n.height) && (n.bottom < t.top || n.top > t.bottom)) return;
		let r = XT(e);
		if (r && o(e, r), r === "diagram" || r === "code" || r === "hunk" || r === "tool" || r === "agent") return;
		let i = e.tagName === "DETAILS" && !e.open;
		for (let t = e.firstElementChild; t; t = t.nextElementSibling) i && t.tagName !== "SUMMARY" || a(t);
	}, o = (e, a) => {
		let o = tE(e, a, t);
		if (!o) return;
		let s = cE(e, a, r);
		if (!s || a === "prompt" && !e.querySelector(".prompt-text")?.textContent?.trim()) return;
		let c = lE(n, e, a), l = a === "tool" || a === "agent" || a === "diagram" || a === "path" || a === "hunk" || a === "prompt" || a === "item" || !c ? s : () => Xb(n, c.from, c.to);
		i.push({
			kind: a,
			el: e,
			rect: o,
			start: () => e.isConnected ? tE(e, a, t) : null,
			copy: s,
			quote: l,
			...c
		});
	};
	return a(e), i;
}
// src/web/conversation/cursor/wire.ts
var dE = {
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
function fE(e) {
	let t = document.createRange();
	t.selectNodeContents(e.el);
	let n = e.kind === "item" ? e.el.querySelector("ul, ol") : null;
	return n && t.setEndBefore(n), t;
}
function pE(e, t) {
	let n = !0, r = 0, i = !1, a = !1, o = (e) => {
		let t = fE(e);
		Ab(e.copy()).then((r) => {
			if (n) {
				if (!r) return Nw("Could not copy", !0);
				Nw(`Copied ${dE[e.kind]}`), Iw(t);
			}
		});
	}, s = (e) => {
		let t = r, i = Mb(), a = (a) => {
			if (!n || t !== r || Mb() !== i || gn() || d0() || Av() || so() || !e.el.isConnected) return;
			let o = kw(), s = {
				surface: i,
				quote: a,
				onDone: () => o()
			};
			(e.kind === "diagram" || e.kind === "path" ? U8(e.kind, e.el, s) : W8(fE(e), s)) || Nw("Could not add a note here", !0);
		}, o = e.quote();
		typeof o == "string" ? a(o) : o.then(a, () => {
			n && t === r && Nw("Could not load the text", !0);
		});
	}, c = [
		Rw("labels", (n, c) => {
			let l = Ew(), u = l?.surface.root();
			if (!l || !u) return;
			$2(), J0(), r++, i = c && n === "copy", a = !1;
			let d = uE(u, l.surface.band(), l.view(), {
				session: e,
				transport: t
			});
			!IT({
				purpose: n,
				alphabet: i ? "cursor" : "page",
				targets: d,
				onPick: n === "copy" ? o : s
			}) && !i && Nw(n === "copy" ? "Nothing to copy" : "Nothing to annotate");
		}),
		Rw("intercept", (e) => !FT() || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key) ? !1 : i && !a && !VT(e.key) ? (BT("key"), !1) : (VT(e.key) && (a = !0), HT(e) !== "passed")),
		Rw("annotate", (e) => {
			let t = kw(), n = e.range.cloneRange();
			H8(e.view, e.from, e.to, {
				surface: e.surface,
				onDone: (r) => {
					if (t({ keepSelection: !r }), e.source !== "mouse") return;
					let i = document.getSelection();
					i?.removeAllRanges(), r || i?.addRange(n);
				}
			});
		}),
		Rw("activateNote", (e) => {
			let t = $.now?.cursor, n = kw();
			return cx(e, t?.node === e ? t.offset : void 0, () => n());
		})
	];
	return () => {
		n = !1;
		for (let e of c) e();
		UT();
	};
}
// src/web/conversation/cursor/SelectionMenu.tsx
var mE = /*#__PURE__*/ U("<div class=sel-menu role=menu aria-label=\"Selected text\"data-testid=selmenu tabindex=-1><div class=sel-menu-hint aria-hidden=true>Shift+right-click: browser menu"), hE = /*#__PURE__*/ U("<button type=button role=menuitem class=sel-menu-item><span></span><kbd>"), gE = (e) => !!e && (e.isContentEditable || /^(TEXTAREA|SELECT|INPUT)$/.test(e.tagName));
function _E(e) {
	let [t, n] = C(null), r, i = null, a = (e) => {
		t() && (n(null), e && i?.isConnected && i.focus({ preventScroll: !0 }), i = null);
	}, o = [{
		label: "Add note",
		key: "a",
		testid: "selmenu-note",
		act: (e) => {
			a(!1), Lw.annotate?.(e);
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
			if (gn() || d0() || Av() || so() || w8() || FT()) return;
			let t = e.target instanceof Element ? e.target : null;
			if (!t || gE(t) || t.closest(".sel-menu") || !(Ew()?.surface.root())?.contains(t)) return;
			let o = Ow();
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
	return R(B, {
		get when() {
			return t();
		},
		children: (e) => R(bt, { get children() {
			var t = mE(), n = t.firstChild;
			t.$$contextmenu = (e) => e.preventDefault(), t.$$keydown = s;
			var i = r;
			return typeof i == "function" ? q(i, t) : r = t, J(t, R(z, {
				each: o,
				children: (t) => (() => {
					var n = hE(), r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => t.act(e().sel), n.$$mousedown = (e) => e.preventDefault(), J(r, () => t.label), J(i, () => t.key), T(() => G(n, "data-testid", t.testid)), n;
				})()
			}), n), T((n) => {
				var r = `${e().x}px`, i = `${e().y}px`;
				return r !== n.e && it(t, "left", n.e = r), i !== n.t && it(t, "top", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), t;
		} })
	});
}
W([
	"keydown",
	"contextmenu",
	"mousedown",
	"click"
]);
// src/web/conversation/cursor/Cursor.tsx
var vE = /*#__PURE__*/ U("<span class=cursor-pending data-testid=cursor-pending>"), yE = /*#__PURE__*/ U("<div class=cursor-indicator data-testid=cursor-indicator aria-hidden=true>"), bE = /*#__PURE__*/ U("<div class=sr-only role=status aria-live=polite data-testid=cursor-live>"), xE = /*#__PURE__*/ U("<span class=cursor-mode-name data-testid=cursor-mode>"), SE = /*#__PURE__*/ U("<span class=cursor-notice data-testid=cursor-notice>"), CE = {
	cursor: "Cursor",
	visual: "Visual",
	line: "Visual line"
};
function wE(e) {
	let t = Ot(), [n, r] = C("");
	E(M(Q, (e, t) => {
		e === "cursor" && t && Aw() || (e ? r(e === "cursor" && !t ? "Cursor mode" : `${CE[e]} mode`) : t && r("Cursor mode off"));
	})), E(M(Aw, (e) => {
		e && r(e.text);
	}));
	let i;
	return N(() => {
		Tw(qw(e.session));
		let n = rT();
		i = n;
		let r = qT(n);
		Xh(() => void n.searchEnter());
		let a = pE(e.session, t);
		E(M(Mb, () => n.leave(), { defer: !0 })), E(M(_w, () => n.refresh(), { defer: !0 }));
		let o = 0, s = () => {
			Q() && (o ||= requestAnimationFrame(() => {
				o = 0, w8() || n.refresh();
			}));
		};
		E(M(w8, (e) => {
			e || s();
		}, { defer: !0 }));
		let c = null, l = new MutationObserver((e) => {
			e.some((e) => e.type !== "childList" || [...e.addedNodes, ...e.removedNodes].some((e) => !e.classList?.contains("cursor-layer"))) && s();
		}), u = new ResizeObserver(s);
		E(M(Q, (e) => {
			let t = e ? Ew()?.surface.root() ?? null : null;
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
			if (n.writing() || kb() || Q() !== "visual" && Q() !== "line" || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
			let t = Ow();
			t?.text && e.clipboardData && (e.clipboardData.setData("text/plain", t.text), e.preventDefault(), e.stopImmediatePropagation());
		}, p = (e) => n.mouseDown(e), m = (e) => n.mouseUp(e);
		window.addEventListener("wheel", d, { passive: !0 }), window.addEventListener("scroll", s, {
			passive: !0,
			capture: !0
		}), window.addEventListener("resize", s), window.addEventListener("copy", f, !0), window.addEventListener("mousedown", p, !0), window.addEventListener("mouseup", m, !0), P(() => {
			r(), a(), Xh(void 0), l.disconnect(), u.disconnect(), cancelAnimationFrame(o), window.removeEventListener("wheel", d), window.removeEventListener("scroll", s, !0), window.removeEventListener("resize", s), window.removeEventListener("copy", f, !0), window.removeEventListener("mousedown", p, !0), window.removeEventListener("mouseup", m, !0), n.dispose(), i = void 0, Tw(void 0), zw();
		});
	}), [
		R(B, {
			get when() {
				return Q() || Aw();
			},
			get children() {
				var e = yE();
				return J(e, R(B, {
					get when() {
						return Q();
					},
					children: (e) => (() => {
						var t = xE();
						return J(t, () => CE[e()]), t;
					})()
				}), null), J(e, R(B, {
					get when() {
						return pw();
					},
					get children() {
						var e = vE();
						return J(e, pw), e;
					}
				}), null), J(e, R(B, {
					get when() {
						return Aw();
					},
					children: (e) => (() => {
						var t = SE();
						return J(t, () => e().text), T(() => t.classList.toggle("failed", !!e().failed)), t;
					})()
				}), null), e;
			}
		}),
		(() => {
			var e = bE();
			return J(e, n), e;
		})(),
		R(_E, { copy: (e, t) => i?.copy(e, t) ?? Promise.resolve(!1) })
	];
}
// src/web/conversation/notes/NotesLayer.tsx
var TE = /*#__PURE__*/ U("<div class=notes-alone data-testid=notes-alone>");
function EE(e) {
	_1(e.session.id), M8(e.session), P(() => {
		M8(void 0), E8(), R8(null), F8(/* @__PURE__ */ new Set()), v8();
	});
	let t = () => H1() || Pv() || Iv();
	return [
		R(fx, {}),
		R(k8, {}),
		R(B, {
			get when() {
				return H(() => !t())() && r1().length;
			},
			get children() {
				return R(DE, {});
			}
		})
	];
}
function DE() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--composer-h", `${e?.offsetHeight ?? 0}px`), Cn() && er();
	});
	return N(() => t.observe(e)), P(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	}), (() => {
		var t = TE(), n = e;
		return typeof n == "function" ? q(n, t) : e = t, J(t, R(yx, {})), t;
	})();
}
// src/web/conversation/phone/PhoneHeader.tsx
var OE = /*#__PURE__*/ U("<button type=button class=\"btn btn-text ph-action\">"), kE = /*#__PURE__*/ U("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), AE = /*#__PURE__*/ U("<span class=updated data-testid=conn>offline, reconnecting…"), jE = /*#__PURE__*/ U("<div class=ph-meta data-testid=meta>"), ME = /*#__PURE__*/ U("<button type=button class=\"btn btn-text\"data-testid=review-btn><span aria-hidden=true>±</span><span>Review changes"), NE = /*#__PURE__*/ U("<button type=button class=\"btn btn-text\"data-testid=more-agents><span aria-hidden=true>⚇</span><span>Agents · "), PE = /*#__PURE__*/ U("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), FE = /*#__PURE__*/ U("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function IE(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = C(!1);
	E(() => {
		Gn() || (document.title = `${r()} - Markdown preview`);
	});
	let o = (e) => sr().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = OE();
		return K(t, "click", e.onClick, !0), J(t, () => e.label), T((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && G(t, "title", n.e = r), i !== n.t && G(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var l = FE(), u = l.firstChild, d = u.firstChild, f = d.firstChild, p = f.nextSibling, m = p.nextSibling, h = m.nextSibling;
		return J(d, R(z, {
			get each() {
				return o("start");
			},
			children: s
		}), f), f.$$click = () => sn(!on()), J(f, R(fc, {})), J(p, r), K(m, "click", No, !0), J(m, R(gc, {})), J(d, R(B, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = kE(), n = e.firstChild;
				return K(e, "click", bn, !0), J(e, R(hc, {}), n), J(n, () => t().files.length), T(() => e.classList.toggle("active", !!vn())), e;
			}
		}), h), J(d, R(z, {
			get each() {
				return o("end");
			},
			children: s
		}), h), h.$$click = () => a(!i()), J(u, R(B, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = jE();
				return J(e, R(B, {
					get when() {
						return n()?.branch;
					},
					children: (e) => R(Yc, {
						cls: "meta-branch",
						get icon() {
							return R(xc, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return H(() => !!n().repoUrl)() ? Xc(n().repoUrl, e()) : void 0;
						}
					})
				}), null), J(e, R(B, {
					get when() {
						return H(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => R(Yc, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return R(Sc, {});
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
				}), null), J(e, R(B, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return AE();
					}
				}), null), e;
			}
		}), null), J(u, R(B, {
			get when() {
				return i();
			},
			get children() {
				var t = PE(), n = t.firstChild, r = n.nextSibling, i = r.firstChild;
				return J(t, R(B, {
					get when() {
						return Ci(e.session.state);
					},
					get children() {
						var e = ME();
						return e.$$click = () => {
							a(!1), yn(!1), sn(!1), wi();
						}, e;
					}
				}), n), J(t, R(B, {
					get when() {
						return H(() => !!e.session.agents.on())() && e.session.agents.total() > 0;
					},
					get children() {
						var t = NE(), n = t.firstChild.nextSibling;
						return n.firstChild, t.$$click = () => {
							a(!1), yn(!1), sn(!1), no(!0);
						}, J(n, (() => {
							var t = H(() => !!e.session.agents.running());
							return () => t() ? `${e.session.agents.running()} running` : e.session.agents.total();
						})(), null), t;
					}
				}), n), n.$$click = () => {
					hn(), a(!1);
				}, J(n, () => cn() ? "Collapse tool calls" : "Expand tool calls"), r.$$click = () => {
					Yr(), a(!1);
				}, J(r, R(B, {
					get when() {
						return Ur() === "dark";
					},
					get fallback() {
						return R(vc, {});
					},
					get children() {
						return R(_c, {});
					}
				}), i), J(i, () => Ur() === "dark" ? "Light theme" : "Dark theme"), T(() => n.classList.toggle("active", !!cn())), t;
			}
		}), null), T((e) => {
			var t = !!on(), n = !!xn(), r = !!i(), a = i();
			return t !== e.e && f.classList.toggle("active", e.e = t), n !== e.t && m.classList.toggle("active", e.t = n), r !== e.a && h.classList.toggle("active", e.a = r), a !== e.o && G(h, "aria-expanded", e.o = a), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0
		}), l;
	})();
}
W(["click"]);
// src/web/conversation/agents/ChangesAction.tsx
var LE = /*#__PURE__*/ U("<button type=button class=ag-act data-testid=agent-changes>Changes · ");
function RE(e) {
	let t = () => e.summary.edits ?? 0;
	return R(B, {
		get when() {
			return H(() => !!(t() > 0 && Ci(e.session.state)))() && e.summary.turn !== void 0;
		},
		get children() {
			var n = LE();
			return n.firstChild, n.$$click = () => {
				no(!1), wi({
					scope: `t:${e.summary.turn}`,
					agent: e.summary.id
				});
			}, J(n, t, null), T(() => G(n, "title", `Review this agent's ${t()} edit${t() === 1 ? "" : "s"} in turn ${e.summary.turn}`)), n;
		}
	});
}
Ef(RE), W(["click"]);
// src/web/conversation/agents/announce.ts
var [zE, BE] = C(""), VE = zE, HE;
function UE(e) {
	clearTimeout(HE), BE(""), queueMicrotask(() => BE(e)), HE = setTimeout(() => BE(""), 7e3);
}
var WE = (e) => e ? [`Agent ${e.type}`.trim(), e.description].filter(Boolean).join(", ") : "Agent", GE = {
	completed: "completed",
	failed: "failed",
	stopped: "stopped"
}, KE = (e) => GE[e] ?? null;
Yn(() => {
	clearTimeout(HE), BE("");
});
// src/web/conversation/agents/StopAgent.tsx
var qE = /*#__PURE__*/ U("<button type=button class=\"ag-act ag-stop\"data-testid=agent-stop>"), JE = /*#__PURE__*/ U("<span class=ag-stop-wrap data-testid=agent-stop-wrap>"), YE = /*#__PURE__*/ U("<button type=button class=ag-link data-testid=agent-stop-retry>Try again"), XE = /*#__PURE__*/ U("<span class=ag-stop-note data-testid=agent-stop-note>"), ZE = /*#__PURE__*/ U("<div class=\"ctl-confirm-backdrop ag-confirm-backdrop\"data-testid=agent-stop-backdrop><div class=\"ctl-confirm danger ag-confirm\"role=alertdialog aria-modal=true aria-labelledby=ag-confirm-title aria-describedby=ag-confirm-body data-testid=agent-stop-confirm><h2 id=ag-confirm-title>Stop this agent?</h2><p id=ag-confirm-body><span class=ctl-confirm-session data-testid=agent-stop-who></span><span data-testid=agent-stop-text></span></p><div class=ctl-confirm-actions><button type=button class=\"btn ctl-confirm-btn\"data-testid=agent-stop-cancel>Cancel</button><button type=button class=\"btn ctl-confirm-btn ok danger\"data-testid=agent-stop-ok>Stop the agent"), QE = 1e4, $E = (e, t) => !!t && !!e.state.controls?.available && ty.has(t.status) && !t.statusOnly && t.runs > 0, eD = "What the agent already did (edits, commands) stays.";
function tD(e, t) {
	return e.kind === "teammate" ? e.status === "idle" ? "The teammate is waiting for a message. Stopping removes it from the team. Claude and the other agents keep running." : "The teammate stops its current work and leaves the team; the engine drops it from its list. Claude and the other agents keep running. What it already did stays." : e.parent ? `The agent that started it, “${t ? t.description || t.type : "the agent that started it"}”, sees its call as interrupted and decides what to do. Claude's turn and the other agents keep running. ${eD}` : e.background ? `It stops now. Claude is told that it was stopped, which can start a new turn. The other agents keep running. ${eD}` : `Claude is waiting for this agent. If you stop it, Claude sees the Agent call as interrupted and may ask you what to do next. Claude's turn and the other agents keep running. ${eD}`;
}
function nD(e) {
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
var rD = "Stop was sent, but the agent still reports running.", iD = /* @__PURE__ */ new Map(), aD = (e) => {
	iD.get(e)?.(), iD.delete(e);
};
Yn(() => {
	for (let e of [...iD.keys()]) aD(e);
});
async function oD(e, t) {
	let n = uo(t);
	if (n === "sending" || n === "stopped") return;
	aD(t), fo(t, "sending");
	let r = await e.agents.stop(t, iy(), pr() ? "phone" : "desktop");
	if (uo(t) !== "sending") return;
	let i = WE(e.agents.state.agents[t]);
	if (r.ok && r.result === "stopped") fo(t, "stopped"), x((n) => {
		let r = setTimeout(() => {
			aD(t), uo(t) === "stopped" && (fo(t, {
				error: rD,
				retry: !0
			}), UE(`${i}: ${rD}`));
		}, QE);
		iD.set(t, () => {
			clearTimeout(r), n();
		}), E(() => {
			let n = e.agents.state.agents[t];
			n && ty.has(n.status) || (aD(t), uo(t) === "stopped" && fo(t, void 0));
		});
	});
	else if (r.ok) fo(t, "not-running"), UE(`${i}: it had already finished.`);
	else {
		let e = nD(r);
		fo(t, {
			error: e.text,
			status: r.status,
			retry: e.retry
		}), UE(`${i}: ${e.text}`);
	}
}
function sD(e) {
	return !e || e === "sending" || e === "stopped" ? null : e === "not-running" ? {
		text: "It had already finished.",
		retry: !1
	} : {
		text: e.error,
		retry: !!e.retry
	};
}
function cD(e) {
	let t = () => e.summary.id, n = () => uo(t()), r = () => n() === "sending" || n() === "stopped", i = () => $E(e.session, e.summary), a = () => sD(n()), o = (e) => {
		r() || ao() || (n() && typeof n() == "object" && fo(t(), void 0), oo({
			agent: t(),
			opener: e
		}));
	};
	return R(B, {
		get when() {
			return i() || a();
		},
		get children() {
			var n = JE();
			return J(n, R(B, {
				get when() {
					return i();
				},
				get children() {
					var e = qE();
					return e.$$click = (e) => o(e.currentTarget), J(e, () => r() ? "Stopping…" : "Stop"), T((t) => {
						var n = r(), i = r() ? "true" : void 0, a = r() ? "Stopping this agent" : "Stop this agent (asks first)";
						return n !== t.e && (e.disabled = t.e = n), i !== t.t && G(e, "aria-busy", t.t = i), a !== t.a && G(e, "title", t.a = a), t;
					}, {
						e: void 0,
						t: void 0,
						a: void 0
					}), e;
				}
			}), null), J(n, R(B, {
				get when() {
					return a();
				},
				children: (n) => (() => {
					var r = XE();
					return J(r, () => n().text, null), J(r, R(B, {
						get when() {
							return H(() => !!n().retry)() && i();
						},
						get children() {
							return [" ", (() => {
								var n = YE();
								return n.$$click = () => void oD(e.session, t()), n;
							})()];
						}
					}), null), T(() => r.classList.toggle("ag-stop-err", n().text !== "It had already finished.")), r;
				})()
			}), null), n;
		}
	});
}
Df(cD);
function lD(e) {
	return R(B, {
		get when() {
			return ao();
		},
		keyed: !0,
		children: (t) => R(uD, {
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
function uD(e) {
	let t, n, r = () => e.session.agents.summary(e.agent), i = () => {
		let t = r()?.parent;
		return t ? e.session.agents.summary(t) : void 0;
	}, a = !1, o = (t) => {
		if (a) return;
		a = !0, oo(null);
		let n = e.opener;
		n?.isConnected && queueMicrotask(() => {
			n.isConnected && !n.disabled ? n.focus({ preventScroll: !0 }) : n.closest(".ag-actions")?.querySelector("button:not(:disabled)")?.focus({ preventScroll: !0 });
		}), t && oD(e.session, e.agent);
	};
	N(() => t.focus());
	let s = performance.now();
	E(() => {
		$E(e.session, r()) || o(!1);
	}), P(() => {
		!a && ao()?.agent === e.agent && oo(null);
	});
	let c = (e) => {
		e.stopPropagation(), e.key === "Escape" ? (e.preventDefault(), o(!1)) : e.key === "Tab" && (e.preventDefault(), (document.activeElement === t ? n : t).focus());
	};
	return R(bt, {
		get mount() {
			return X();
		},
		get children() {
			var e = ZE(), a = e.firstChild, l = a.firstChild.nextSibling, u = l.firstChild, d = u.nextSibling, f = l.nextSibling.firstChild, p = f.nextSibling;
			e.$$mousedown = (e) => {
				e.target === e.currentTarget && (e.preventDefault(), performance.now() - s > 500 && o(!1));
			}, a.$$keydown = c, J(u, () => [r()?.type, r()?.description].filter(Boolean).join(" · ")), J(d, (() => {
				var e = H(() => !!r());
				return () => e() ? tD(r(), i()) : "";
			})()), f.$$click = () => o(!1);
			var m = t;
			typeof m == "function" ? q(m, f) : t = f, p.$$click = () => o(!0);
			var h = n;
			return typeof h == "function" ? q(h, p) : n = p, e;
		}
	});
}
W([
	"click",
	"mousedown",
	"keydown"
]);
// src/web/conversation/agents/Announcer.tsx
var dD = /*#__PURE__*/ U("<div class=sr-only role=status aria-live=polite aria-atomic=true data-testid=agents-live>");
function fD(e) {
	let t = /* @__PURE__ */ new Map();
	return E(() => {
		let n = e.session.agents.state, r = [];
		for (let e of n.order) {
			let i = n.agents[e];
			if (!i) continue;
			let a = t.get(e);
			if (t.set(e, i.status), a === void 0 || a === i.status) continue;
			let o = KE(i.status);
			o && !KE(a) && r.push(`${WE(i)}: ${o}`);
		}
		r.length && UE(r.join(". "));
	}), (() => {
		var e = dD();
		return J(e, VE), e;
	})();
}
// src/web/conversation/agents/AgentView.tsx
var pD = /*#__PURE__*/ U("<span class=ag-type>"), mD = /*#__PURE__*/ U("<span class=av-name>@"), hD = /*#__PURE__*/ U("<span class=av-time>started "), gD = /*#__PURE__*/ U("<span class=av-turn>turn "), _D = /*#__PURE__*/ U("<div class=av-bar data-testid=agent-view-bar><div class=av-row><button type=button class=\"btn btn-text av-back\"data-testid=agent-view-back title=\"Back (Esc)\">← </button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2></div><div class=\"av-row av-meta\">"), vD = /*#__PURE__*/ U("<span class=av-back-to>"), yD = /*#__PURE__*/ U("<span class=ag-mark>"), bD = /*#__PURE__*/ U("<span class=ag-model>"), xD = /*#__PURE__*/ U("<div class=av-menu role=menu data-testid=agent-view-menu><button type=button role=menuitem class=ag-act data-testid=agent-show-call>"), SD = /*#__PURE__*/ U("<div class=\"av-bar av-phone\"data-testid=agent-view-bar><div class=av-row><button type=button class=av-back-ph data-testid=agent-view-back>‹</button><h2 class=av-title tabindex=-1 data-testid=agent-view-title><span class=av-desc></span></h2><button type=button class=av-more data-testid=agent-view-more aria-label=More aria-haspopup=menu>⋯</button></div><div class=\"av-row av-meta\"><span class=av-spacer>"), CD = /*#__PURE__*/ U("<button type=button class=av-latest data-testid=agent-view-latest>↓ Latest"), wD = /*#__PURE__*/ U("<div class=agent-view data-testid=agent-view role=region aria-label=Agent><div class=av-content>"), TD = /*#__PURE__*/ U("<div class=ag-note data-testid=agent-status-only>Steps are not recorded for this agent."), ED = 40, DD = (e) => e === void 0 ? "" : new Date(e).toLocaleTimeString([], {
	hour: "2-digit",
	minute: "2-digit"
});
function OD(e) {
	let t, n, r, [i, a] = C(!0), o = za, s = () => {
		let t = o();
		return t ? e.session.agents.summary(t) : void 0;
	}, c = () => {
		let t = Ra();
		return t.length > 1 ? e.session.agents.summary(t[t.length - 2].agent) : void 0;
	}, l = () => ih(s()), u = !0, d = 0, f = null, p = () => t.scrollHeight - t.clientHeight - t.scrollTop, m = () => {
		let e = p() <= ED;
		e ? u = !0 : performance.now() < d && (u = !1), a(u || e);
	}, h = () => {
		f = null, t.scrollTop = t.scrollHeight, u = !0, a(!0);
	}, g = () => {
		d = performance.now() + 800, f = null;
	};
	N(() => {
		let e = new ResizeObserver(() => {
			Ba() && (f && performance.now() < f.until ? Math.abs(t.scrollTop - f.top) >= 1 && (t.scrollTop = f.top) : (f = null, u && !Kh() ? t.scrollTop = t.scrollHeight : a(p() <= ED)));
		});
		e.observe(n), P(() => e.disconnect()), P(Za());
	}), E(M(() => Ra().map((e) => e.agent).join("/"), (e, n) => {
		if (!e) {
			f = null;
			return;
		}
		let i = !!n && n.startsWith(`${e}/`), o = Ra().at(-1).scrollTop;
		u = !i && o === 0 && l().ticking, f = i ? {
			top: o,
			until: performance.now() + 1500
		} : null, queueMicrotask(() => {
			u ? t.scrollTop = t.scrollHeight : t.scrollTop !== o && (t.scrollTop = o), a(u || p() <= ED), n || r?.focus({ preventScroll: !0 });
		});
	}));
	let _ = (e) => {
		b(!1), qa(e, t.scrollTop);
	}, v = () => {
		b(!1), Ja();
	}, [y, b] = C(!1);
	E(M(za, () => b(!1))), N(() => {
		let e = (e) => {
			if (!Ba() || e.isComposing || gn() || d0() || Av() || so()) return;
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
				case "e": e.repeat || (e.preventDefault(), hn());
			}
		};
		addEventListener("keydown", e), P(() => removeEventListener("keydown", e));
	});
	let x = () => (() => {
		var t = _D(), n = t.firstChild, i = n.firstChild;
		i.firstChild;
		var a = i.nextSibling, o = a.firstChild, u = n.nextSibling;
		i.$$click = v, J(i, R(B, {
			get when() {
				return c();
			},
			fallback: "Conversation",
			children: (e) => (() => {
				var t = vD();
				return J(t, () => e().description || e().type), t;
			})()
		}), null);
		var d = r;
		return typeof d == "function" ? q(d, a) : r = a, J(a, R(B, {
			get when() {
				return s()?.type;
			},
			get children() {
				var e = pD();
				return J(e, () => s().type), e;
			}
		}), o), J(o, () => s()?.description ?? ""), J(u, R(l2, { get st() {
			return l();
		} }), null), J(u, () => nh(s()).map((e) => (() => {
			var t = yD();
			return J(t, e), t;
		})()), null), J(u, R(B, {
			get when() {
				return s()?.name;
			},
			get children() {
				var e = mD();
				return e.firstChild, J(e, () => s().name, null), e;
			}
		}), null), J(u, R(B, {
			get when() {
				return Qm(s()?.model);
			},
			children: (e) => (() => {
				var t = bD();
				return J(t, e), T(() => G(t, "title", s()?.model)), t;
			})()
		}), null), J(u, R(B, {
			get when() {
				return s()?.startedAt;
			},
			get children() {
				var e = hD();
				return e.firstChild, J(e, () => DD(s().startedAt), null), e;
			}
		}), null), J(u, R(B, {
			get when() {
				return s()?.turn !== void 0;
			},
			get children() {
				var e = gD();
				return e.firstChild, J(e, () => s().turn, null), e;
			}
		}), null), J(u, R(Sy, {
			get session() {
				return e.session;
			},
			get summary() {
				return s();
			},
			place: "view"
		}), null), t;
	})();
	return R(Cy.Provider, {
		value: {
			push: _,
			scroller: () => t
		},
		get children() {
			var a = wD(), u = a.firstChild;
			a.addEventListener("scroll", m), a.$$keydown = (e) => {
				/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key) && g();
			}, a.$$pointerdown = (e) => {
				e.target === t && g();
			}, a.$$touchmove = g, a.addEventListener("wheel", (e) => {
				e.stopPropagation(), g();
			});
			var d = t;
			typeof d == "function" ? q(d, a) : t = a, J(a, R(B, {
				get when() {
					return pr();
				},
				get fallback() {
					return x();
				},
				get children() {
					var t = SD(), n = t.firstChild, i = n.firstChild, a = i.nextSibling, o = a.firstChild, u = a.nextSibling, d = n.nextSibling, f = d.firstChild;
					i.$$click = v;
					var p = r;
					return typeof p == "function" ? q(p, a) : r = a, J(a, R(B, {
						get when() {
							return s()?.type;
						},
						get children() {
							var e = pD();
							return J(e, () => s().type), e;
						}
					}), o), J(o, () => s()?.description ?? ""), u.$$click = () => b(!y()), J(d, R(l2, { get st() {
						return l();
					} }), f), J(d, R(B, {
						get when() {
							return Qm(s()?.model);
						},
						children: (e) => (() => {
							var t = bD();
							return J(t, e), T(() => G(t, "title", s()?.model)), t;
						})()
					}), f), J(d, R(B, {
						get when() {
							return H(() => !!s())() && wf();
						},
						get children() {
							return R(St, {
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
					}), null), J(t, R(B, {
						get when() {
							return H(() => !!y())() && s();
						},
						get children() {
							var t = xD(), n = t.firstChild;
							return n.$$click = () => {
								b(!1), py(e.session, s().id);
							}, J(n, () => s().turn === void 0 ? "Show call (not placed yet)" : "Show call"), J(t, R(B, {
								get when() {
									return Sf();
								},
								get children() {
									return R(St, {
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
						return t !== e.e && G(i, "aria-label", e.e = t), n !== e.t && G(u, "aria-expanded", e.t = n), e;
					}, {
						e: void 0,
						t: void 0
					}), t;
				}
			}), u);
			var f = n;
			return typeof f == "function" ? q(f, u) : n = u, J(u, R(B, {
				get when() {
					return o();
				},
				keyed: !0,
				children: (t) => R(B, {
					get when() {
						return !s()?.statusOnly;
					},
					get fallback() {
						return TD();
					},
					get children() {
						return R(zy, {
							get session() {
								return e.session;
							},
							agent: t,
							depth: 0
						});
					}
				})
			})), J(a, R(B, {
				get when() {
					return H(() => !!Ba())() && !i();
				},
				get children() {
					var e = CD();
					return e.$$click = h, e;
				}
			}), null), T((e) => {
				var t = !!Ba(), n = !Ba();
				return t !== e.e && a.classList.toggle("open", e.e = t), n !== e.t && (a.hidden = e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), a;
		}
	});
}
W([
	"click",
	"touchmove",
	"pointerdown",
	"keydown"
]);
// src/web/conversation/agents/AgentsChip.tsx
var kD = /*#__PURE__*/ U("<button type=button class=agents-chip data-testid=agents-chip title=\"Agents (A)\"><span class=ag-spin aria-hidden=true></span><span>");
function AD(e) {
	let t = () => e.session.agents.on() ? e.session.agents.running() : 0, n = () => pr() ? `${t()} agent${t() === 1 ? "" : "s"}` : `${t()} agent${t() === 1 ? "" : "s"} running`;
	return R(B, {
		get when() {
			return H(() => t() > 0)() && !(pr() && x1());
		},
		get children() {
			var e = kD(), r = e.firstChild.nextSibling;
			return e.$$click = (e) => no(!eo(), e.currentTarget), J(r, n), T((n) => {
				var r = eo(), i = `${t()} agent${t() === 1 ? "" : "s"} running: show the agents`;
				return r !== n.e && G(e, "aria-expanded", n.e = r), i !== n.t && G(e, "aria-label", n.t = i), n;
			}, {
				e: void 0,
				t: void 0
			}), e;
		}
	});
}
W(["click"]);
// src/web/conversation/App.tsx
var jD = /*#__PURE__*/ U("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function MD(e) {
	let t = ur(), n = () => t() === "phone";
	return E(() => {
		X().classList.toggle("turns-open", on());
	}), E(() => {
		X().classList.toggle("files-pinned", vn());
	}), E(() => {
		X().classList.toggle("file-open", !!Y()), Y() && Mo();
	}), E(() => {
		X().classList.toggle("agent-open", Ba());
	}), E(() => {
		X().classList.toggle("agents-open", eo() && e.session.agents.on());
	}), E(() => Jy(e.session.agents.clockOffset())), P(() => X().classList.remove("turns-open", "files-pinned", "file-open", "agent-open", "agents-open")), P(Ap), _s(e.session, Ot()), N(() => P(n() ? s7() : c4(e.session))), E(() => {
		n() && Y() && (yn(!1), sn(!1));
	}), E(() => {
		n() && eo() && sn(!1);
	}), E(() => {
		n() && on() && no(!1);
	}), E(() => {
		n() && (Y() || yi()) && no(!1);
	}), [
		R(B, {
			get when() {
				return n();
			},
			get fallback() {
				return R(Zc, { get session() {
					return e.session;
				} });
			},
			get children() {
				return R(IE, { get session() {
					return e.session;
				} });
			}
		}),
		R(Gh, { get session() {
			return e.session;
		} }),
		R(B, {
			get when() {
				return H(() => !!n())() && (on() || vn() || eo() && e.session.agents.on());
			},
			get children() {
				var e = jD();
				return e.$$click = () => {
					sn(!1), yn(!1), no(!1);
				}, e;
			}
		}),
		R(hg, {}),
		R(s5, { get session() {
			return e.session;
		} }),
		R(P2, { get session() {
			return e.session;
		} }),
		R(d5, { get session() {
			return e.session;
		} }),
		R(B, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return R(OD, { get session() {
					return e.session;
				} });
			}
		}),
		R(B, {
			get when() {
				return n();
			},
			get fallback() {
				return R(n7, { get session() {
					return e.session;
				} });
			},
			get children() {
				return R(P7, { get session() {
					return e.session;
				} });
			}
		}),
		R(Vh, { get session() {
			return e.session;
		} }),
		R(AD, { get session() {
			return e.session;
		} }),
		R(tC, { get session() {
			return e.session;
		} }),
		R(Wx, { get session() {
			return e.session;
		} }),
		R(M9, { get session() {
			return e.session;
		} }),
		R(B, {
			get when() {
				return e.session.agents.on();
			},
			get children() {
				return [R(lD, { get session() {
					return e.session;
				} }), R(fD, { get session() {
					return e.session;
				} })];
			}
		}),
		R(Om, {}),
		R(B, {
			get when() {
				return !n();
			},
			get children() {
				return R(wE, { get session() {
					return e.session;
				} });
			}
		}),
		R(B, {
			get when() {
				return !n();
			},
			get children() {
				return R(EE, { get session() {
					return e.session;
				} });
			}
		}),
		R(B, {
			get when() {
				return !n();
			},
			get children() {
				return R(aC, {});
			}
		})
	];
}
W(["click"]);
// src/web/conversation/data/controls.ts
function ND(e, t) {
	if (!e || !t.available || !e.available) return t;
	let n = PD(e), r = PD(t);
	return n !== void 0 && r !== void 0 && r !== n ? r > n ? t : e : t.state ? e.state && t.state.rev < e.state.rev ? e : t : e.state ? e : t;
}
var PD = (e) => e.epoch ?? e.state?.epoch;
function FD(e, t) {
	return e?.available ? ND(e, {
		available: !0,
		...t.epoch === void 0 ? {} : { epoch: t.epoch },
		state: t
	}) : e;
}
// src/web/conversation/data/sse.ts
function ID(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !Tt.includes(e)) return;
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
var LD = { state: "unloaded" }, RD = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function zD(e, t = {}) {
	let n = t.transport ?? Mt(e), r = t.maxConcurrent ?? 6, [i, a] = Zt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: [],
		queued: [],
		controls: null,
		protocol: null,
		sessionStatus: null
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), m = [], h, g = !1, _ = ay(n, {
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
					g || v.get(e) !== r || (i.turns[e]?.state === "data" ? w(e, !1) : a("turns", e, LD));
				}, 2e3);
			} finally {
				b--, x();
			}
		}), x();
	}
	let w = (e, t) => a("turns", e, an((e) => {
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
		if (a("queued", tn(e.pending, { key: "id" })), e.ended && !d.has(e.ended.id)) {
			d.add(e.ended.id);
			for (let t of u) t(e.ended);
		}
	}, N = (e) => {
		let t = ND(i.controls, e);
		t !== i.controls && a("controls", tn(t));
	}, P = (e) => {
		a("sessionStatus", tn(e));
	}, F = (e) => {
		let { prompt: t, asks: n, queued: r, controls: o, status: s, ...c } = e;
		if (s && P(s), e.protocol && a("protocol", { ...e.protocol }), o && N(o), r && a("queued", tn(r, { key: "id" })), n) for (let e of n) k(e);
		t && a("prompt", t);
		let l = i.index?.turns.length;
		A(() => {
			a("index", tn(c, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = c.turns[t - 1], r = i.turns[t];
				!n || n.n !== t ? (v.set(t, (v.get(t) ?? 0) + 1), a("turns", t, LD)) : (r.state === "data" && n.sealed && r.rev < n.rev || r.state === "data" && r.turn.sealed !== n.sealed && n.sealed) && D(t);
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
		let t = i.turns[e.n], n = RD(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - RD(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? D(e.n) : A(() => {
				a("turns", e.n, an((t) => {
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
			h = ID(n, {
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
			}), () => i.turns[t()] ?? LD;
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
			let t = FD(i.controls, e);
			t && t !== i.controls && a("controls", tn(t));
		},
		agents: _,
		close() {
			g = !0, _.close(), clearTimeout(te), h?.close();
		}
	};
}
function BD(e, t) {
	return x((n) => {
		let r = zD(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function VD(e) {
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
function HD(e) {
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
				let c = new TextDecoder(), l = VD((e, t, r) => {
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
var UD = /*#__PURE__*/ U("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), WD = Ct.major, GD;
function KD() {
	return UD();
}
var qD = (e) => !e || e.major === WD;
function JD(e) {
	let [t, n] = C("pending");
	E(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if (qD(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: WD
		});
	});
	let r = e.options.on ?? {};
	return E(M([Tn, Dn], ([e, t]) => r.turn?.(e, t))), E(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: f9(e)
		}));
		r.ask?.(t);
	}), E(M(() => K1() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), E(M(() => e.session.state.status, (e) => r.status?.(e))), R(Ve, { get children() {
		return [R(V, {
			get when() {
				return t() === "update";
			},
			get children() {
				return R(KD, {});
			}
		}), R(V, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return R(Dt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return R(mr, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return R(MD, { get session() {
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
function YD(e, t) {
	if (GD) throw Error("a conversation is already mounted: unmount it first");
	let n = {
		x: window.scrollX,
		y: window.scrollY
	};
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), Kn(!0), qn(e), Hr(e), Xn(), cr(t.actions ?? []), ti(), t.theme ? oi(t.theme) : Jr();
	let r = BD(t.session, {
		transport: t.transport,
		reload: () => {}
	}), i = Qe(() => R(JD, {
		session: r,
		options: t
	}), e), a = !1, o = () => {
		if (a) return;
		a = !0, GD = void 0, i(), r.close(), ql(), Ql(), Qn(void 0), u0(), Zv(), Xn(), cr([]);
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
		qn(void 0), Kn(!1), Hr(void 0), window.scrollTo(n.x, n.y), requestAnimationFrame(() => window.scrollTo(n.x, n.y));
	};
	return GD = o, Object.assign(o, {
		unmount: o,
		openAsk: I0
	});
}
export { Tt as SSE_NAMES, WD as SUPPORTED_PROTOCOL_MAJOR, HD as fetchEvents, YD as mountConversation };
