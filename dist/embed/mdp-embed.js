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
	return () => O(() => Se(e));
}
function S(e, t) {
	t = t ? Object.assign({}, s, t) : s;
	let n = {
		value: e,
		observers: null,
		observerSlots: null,
		comparator: t.equals || void 0
	};
	return [de.bind(n), (e) => (typeof e == "function" && (e = h && h.running && h.sources.has(n) ? e(n.tValue) : e(n.value)), fe(n, e))];
}
function C(e, t, n) {
	M(me(e, t, !0, u));
}
function w(e, t, n) {
	M(me(e, t, !1, u));
}
function T(e, t, n) {
	l = ve;
	let r = me(e, t, !1, u), i = le && se(le);
	i && (r.suspense = i), n && n.render || (r.user = !0), v ? v.push(r) : M(r);
}
function E(e, t, n) {
	n = n ? Object.assign({}, s, n) : s;
	let r = me(e, t, !0, 0);
	return r.observers = null, r.observerSlots = null, r.comparator = n.equals || void 0, M(r), de.bind(r);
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
			h.running = !0, ne(t, n);
		}, !1)) : ne(t, n)), t;
	}
	function ne(e, t) {
		N(() => {
			t === void 0 && b(() => e), k(t === void 0 ? f ? "ready" : "unresolved" : "errored"), w(t);
			for (let e of v.keys()) e.decrement();
			v.clear();
		}, !1);
	}
	function ie() {
		let e = le && se(le), t = y(), n = x();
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
		if (n !== void 0) A(s, void 0, we(n), t);
		else return ee(r) ? (s = r, "v" in r ? (r.s === 1 ? A(s, r.v, void 0, t) : A(s, void 0, we(r.v), t), r) : (d = !0, queueMicrotask(() => d = !1), N(() => {
			k(f ? "refreshing" : "pending"), te();
		}, !1), r.then((e) => A(r, e, void 0, t), (e) => A(r, void 0, we(e), t)))) : (A(s, r, void 0, t), r);
	}
	Object.defineProperties(ie, {
		state: { get: () => D() },
		error: { get: () => x() },
		loading: { get() {
			let e = D();
			return e === "pending" || e === "refreshing";
		} },
		latest: { get() {
			if (!f) return ie();
			let e = x();
			if (e && !s) throw e;
			return y();
		} }
	});
	let oe = m;
	return _ ? C(() => (oe = m, ae(!1))) : ae(!1), [ie, {
		refetch: (e) => re(oe, () => ae(e)),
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
function ne() {
	return g;
}
function re(e, t) {
	let n = m, r = g;
	m = e, g = null;
	try {
		return N(t, !0);
	} catch (e) {
		Ee(e);
	} finally {
		m = n, g = r;
	}
}
var [ie, ae] = /*@__PURE__*/ S(!1);
function oe(e, t) {
	let n = Symbol("context");
	return {
		id: n,
		Provider: Oe(n),
		defaultValue: e
	};
}
function se(e) {
	let t;
	return m && m.context && (t = m.context[e.id]) !== void 0 ? t : e.defaultValue;
}
function ce(e) {
	let t = E(e), n = E(() => De(t()));
	return n.toArray = () => {
		let e = n();
		return Array.isArray(e) ? e : e == null ? [] : [e];
	}, n;
}
var le;
function ue(e) {
	e.observerSlots = e.observers.map((t, n) => {
		let r = t.sources;
		if (!r) return -1;
		for (let i = r.length - 1; i >= 0; i--) if (r[i] === e && t.sourceSlots && t.sourceSlots[i] === n) return i;
		return r.lastIndexOf(e);
	});
}
function de() {
	let e = h && h.running;
	if (this.sources && (e ? this.tState : this.state)) {
		if ((e ? this.tState : this.state) === u) M(this);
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
			if (e) this.observerSlots && this.observerSlots.length === e.length || ue(this), e.push(g), this.observerSlots.push(g.sources.length - 1);
			else {
				let e = [g], t = [g.sources.length - 1];
				this.observers = e, this.observerSlots = t;
			}
		}
	}
	return e && h.sources.has(this) ? this.tValue : this.value;
}
function fe(e, t, n) {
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
function M(e) {
	if (!e.fn) return;
	Se(e, !0);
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
		return e.pure && (h && h.running ? (e.tState = u, e.tOwned && e.tOwned.forEach((e) => Se(e)), e.tOwned = void 0) : (e.state = u, e.owned && e.owned.forEach((e) => Se(e)), e.owned = null)), e.updatedAt = n + 1, Ee(t);
	} finally {
		g = a, m = i;
	}
	(!e.updatedAt || e.updatedAt <= n) && (e.updatedAt != null && "observers" in e ? fe(e, r, !0) : h && h.running && e.pure ? (h.sources.has(e) || (e.value = r), h.sources.add(e), e.tValue = r) : e.value = r, e.updatedAt = n);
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
		if ((t ? e.tState : e.state) === u) M(e);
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
		n || (v = null), _ = null, Ee(e);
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
				for (let e of n) Se(e);
				for (let t of e) {
					if (t.value = t.tValue, t.owned) for (let e = 0, n = t.owned.length; e < n; e++) Se(t.owned[e]);
					t.tOwned && (t.owned = t.tOwned), delete t.tValue, delete t.tOwned, t.tState = 0;
				}
				ae(!1);
			}, !1);
		} else if (h.running) {
			h.running = !1, h.effects.push.apply(h.effects, v), v = null, ae(!0);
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
function Se(e, t) {
	let n;
	if (e.sources) for (; e.sources.length;) {
		let n = e.sources.pop(), r = e.sourceSlots.pop(), i = n.observers;
		if (i && i.length) {
			n.observerSlots && n.observerSlots.length === i.length || ue(n);
			let e = i.pop(), t = n.observerSlots.pop();
			r < i.length && (e.sourceSlots[t] = r, i[r] = e, n.observerSlots[r] = t);
		}
		t || i && i.length || !h || xe(n);
	}
	if (e.tOwned) {
		for (n = e.tOwned.length - 1; n >= 0; n--) Se(e.tOwned[n]);
		delete e.tOwned;
	}
	if (h && h.running && e.pure) Ce(e, !0);
	else if (e.owned) {
		for (n = e.owned.length - 1; n >= 0; n--) Se(e.owned[n]);
		e.owned = null;
	}
	if (t || xe(e), e.cleanups) {
		for (n = e.cleanups.length - 1; n >= 0; n--) e.cleanups[n]();
		e.cleanups = null;
	}
	h && h.running ? e.tState = 0 : e.state = 0;
}
function Ce(e, t) {
	if (t || (e.tState = 0, h.disposed.add(e), xe(e)), e.owned) for (let t = 0; t < e.owned.length; t++) Ce(e.owned[t]);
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
function Ee(e, t = m) {
	let n = c && t && t.context && t.context[c], r = we(e);
	if (!n) throw r;
	v ? v.push({
		fn() {
			Te(r, n, t);
		},
		state: u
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
		return w(() => n = O(() => (m.context = {
			...m.context,
			[e]: t.value
		}, ce(() => t.children))), void 0), n;
	};
}
var ke = Symbol("fallback");
function Ae(e) {
	for (let t = 0; t < e.length; t++) e[t]();
}
function je(e, t, n = {}) {
	let r = [], i = [], a = [], s = 0, c = t.length > 1 ? [] : null;
	return j(() => Ae(a)), () => {
		let l = e() || [], u = l.length, d, f;
		return l[o], O(() => {
			let e, t, o, m, h, g, _, v, y;
			if (u === 0) s !== 0 && (Ae(a), a = [], r = [], i = [], s = 0, c &&= []), n.fallback && (r = [ke], i[0] = b((e) => (a[0] = e, n.fallback())), s = 1);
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
function Me(e, t, n = {}) {
	let r = [], i = [], a = [], s = [], c = 0, l;
	return j(() => Ae(a)), () => {
		let u = e() || [], d = u.length;
		return u[o], O(() => {
			if (d === 0) return c !== 0 && (Ae(a), a = [], r = [], i = [], c = 0, s = []), n.fallback && (r = [ke], i[0] = b((e) => (a[0] = e, n.fallback())), c = 1), i;
			for (r[0] === ke && (a[0](), a = [], r = [], i = [], c = 0), l = 0; l < d; l++) l < r.length && r[l] !== u[l] ? s[l](() => u[l]) : l >= r.length && (i[l] = b(f));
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
function P(e, t) {
	return O(() => e(t || {}));
}
var Ne = (e) => `Stale read from <${e}>.`;
function F(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return E(je(() => e.each, e.children, t || void 0));
}
function Pe(e) {
	let t = "fallback" in e && { fallback: () => e.fallback };
	return E(Me(() => e.each, e.children, t || void 0));
}
function I(e) {
	let t = e.keyed, n = E(() => e.when, void 0, void 0), r = t ? n : E(n, void 0, { equals: (e, t) => !e == !t });
	return E(() => {
		let i = r();
		if (i) {
			let a = e.children;
			return typeof a == "function" && a.length > 0 ? O(() => a(t ? i : () => {
				if (!O(r)) throw Ne("Show");
				return n();
			})) : a;
		}
		return e.fallback;
	}, void 0, void 0);
}
function Fe(e) {
	let t = ce(() => e.children), n = E(() => {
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
			if (O(n)()?.[0] !== r) throw Ne("Match");
			return i();
		})) : o;
	}, void 0, void 0);
}
function Ie(e) {
	return e;
}
// node_modules/solid-js/web/dist/web.js
var Le = /*#__PURE__*/ new Set([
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
]), Re = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]), ze = /*#__PURE__*/ Object.assign(Object.create(null), {
	className: "class",
	htmlFor: "for"
}), Be = /*#__PURE__*/ Object.assign(Object.create(null), {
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
function Ve(e, t) {
	let n = Be[e];
	return typeof n == "object" ? n[t] ? n.$ : void 0 : n;
}
var He = /*#__PURE__*/ new Set([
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
]), Ue = {
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
}, L = (e) => E(() => e());
function We(e, t, n) {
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
var Ge = "_$DX_DELEGATE";
function Ke(e, t, n, r = {}) {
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
	let n = t[Ge] || (t[Ge] = /* @__PURE__ */ new Set());
	for (let r = 0, i = e.length; r < i; r++) {
		let i = e[r];
		n.has(i) || (n.add(i), t.addEventListener(i, at));
	}
}
function B(e, t, n) {
	tt(e) || (n == null ? e.removeAttribute(t) : e.setAttribute(t, n));
}
function qe(e, t, n, r) {
	tt(e) || (r == null ? e.removeAttributeNS(t, n) : e.setAttributeNS(t, n, r));
}
function Je(e, t, n) {
	tt(e) || (n ? e.setAttribute(t, "") : e.removeAttribute(t));
}
function Ye(e, t) {
	tt(e) || (t == null ? e.removeAttribute("class") : e.className = t);
}
function V(e, t, n, r) {
	if (r) Array.isArray(n) ? (e[`$$${t}`] = n[0], e[`$$${t}Data`] = n[1]) : e[`$$${t}`] = n;
	else if (Array.isArray(n)) {
		let r = n[0];
		e.addEventListener(t, n[0] = (t) => r.call(e, n[1], t));
	} else e.addEventListener(t, n, typeof n != "function" && n);
}
function Xe(e, t, n = {}) {
	let r = Object.keys(t || {}), i = Object.keys(n), a, o;
	for (a = 0, o = i.length; a < o; a++) {
		let r = i[a];
		r && r !== "undefined" && !t[r] && (rt(e, r, !1), delete n[r]);
	}
	for (a = 0, o = r.length; a < o; a++) {
		let i = r[a], o = !!t[i];
		i && i !== "undefined" && n[i] !== o && o && (rt(e, i, !0), n[i] = o);
	}
	return n;
}
function Ze(e, t, n) {
	if (!t) return n ? B(e, "style") : t;
	let r = e.style;
	if (typeof t == "string") return r.cssText = t;
	typeof n == "string" && (r.cssText = n = void 0), n ||= {}, t ||= {};
	let i, a;
	for (a in n) t[a] ?? r.removeProperty(a), delete n[a];
	for (a in t) i = t[a], i !== n[a] && (r.setProperty(a, i), n[a] = i);
	return n;
}
function Qe(e, t, n) {
	n == null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
}
function $e(e, t = {}, n, r) {
	let i = {};
	return r || w(() => i.children = ot(e, t.children, i.children)), w(() => typeof t.ref == "function" && H(t.ref, e)), w(() => et(e, t, n, !0, i, !0)), i;
}
function H(e, t, n) {
	return O(() => e(t, n));
}
function U(e, t, n, r) {
	if (n !== void 0 && !r && (r = []), typeof t != "function") return ot(e, t, r, n);
	w((r) => ot(e, t(), r, n), r);
}
function et(e, t, n, r, i = {}, a = !1) {
	t ||= {};
	for (let r in i) if (!(r in t)) {
		if (r === "children") continue;
		i[r] = it(e, r, null, i[r], n, a, t);
	}
	for (let o in t) o === "children" ? r || ot(e, t.children) : i[o] = it(e, o, t[o], i[o], n, a, t);
}
function tt(e) {
	return !!t.context && !t.done && (!e || e.isConnected);
}
function nt(e) {
	return e.toLowerCase().replace(/-([a-z])/g, (e, t) => t.toUpperCase());
}
function rt(e, t, n) {
	let r = t.trim().split(/\s+/);
	for (let t = 0, i = r.length; t < i; t++) e.classList.toggle(r[t], n);
}
function it(e, t, n, r, i, a, o) {
	let s, c, l, u, d;
	if (t === "style") return Ze(e, n, r);
	if (t === "classList") return Xe(e, n, r);
	if (n === r) return r;
	if (t === "ref") a || n(e);
	else if (t.slice(0, 3) === "on:") {
		let i = t.slice(3);
		r && e.removeEventListener(i, r, typeof r != "function" && r), n && e.addEventListener(i, n, typeof n != "function" && n);
	} else if (t.slice(0, 10) === "oncapture:") {
		let i = t.slice(10);
		r && e.removeEventListener(i, r, !0), n && e.addEventListener(i, n, !0);
	} else if (t.slice(0, 2) === "on") {
		let i = t.slice(2).toLowerCase(), a = He.has(i);
		if (!a && r) {
			let t = Array.isArray(r) ? r[0] : r;
			e.removeEventListener(i, t);
		}
		(a || n) && (V(e, i, n, a), a && z([i]));
	} else if (t.slice(0, 5) === "attr:") B(e, t.slice(5), n);
	else if (t.slice(0, 5) === "bool:") Je(e, t.slice(5), n);
	else if ((d = t.slice(0, 5) === "prop:") || (l = Re.has(t)) || !i && ((u = Ve(t, e.tagName)) || (c = Le.has(t))) || (s = e.nodeName.includes("-") || "is" in o)) {
		if (d) t = t.slice(5), c = !0;
		else if (tt(e)) return n;
		t === "class" || t === "className" ? Ye(e, n) : s && !c && !l ? e[nt(t)] = n : (t === "value" || t === "defaultValue") && (e.nodeName === "INPUT" || e.nodeName === "TEXTAREA") ? e[u || t] = n ?? "" : e[u || t] = n;
	} else {
		let r = i && t.indexOf(":") > -1 && Ue[t.split(":")[0]];
		r ? qe(e, r, t, n) : B(e, ze[t] || t, n);
	}
	return n;
}
function at(e) {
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
function ot(e, t, n, r, i) {
	let a = tt(e);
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
			i && i.nodeType === 3 ? i.data !== t && (i.data = t) : i = document.createTextNode(t), n = lt(e, n, r, i);
		} else n = n !== "" && typeof n == "string" ? e.firstChild.data = t : e.textContent = t;
	} else if (t == null || o === "boolean") {
		if (a) return n;
		n = lt(e, n, r);
	} else if (o === "function") return w(() => {
		let i = t();
		for (; typeof i == "function";) i = i();
		n = ot(e, i, n, r);
	}), () => n;
	else if (Array.isArray(t)) {
		let o = [], c = n && Array.isArray(n);
		if (st(o, t, n, i)) return w(() => n = ot(e, o, n, r, !0)), () => n;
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
			if (n = lt(e, n, r), s) return n;
		} else c ? n.length === 0 ? ct(e, o, r) : We(e, n, o) : (n && lt(e), ct(e, o));
		n = o;
	} else if (t.nodeType) {
		if (a && t.parentNode) return n = s ? [t] : t;
		if (Array.isArray(n)) {
			if (s) return n = lt(e, n, r, t);
			lt(e, n, null, t);
		} else n == null || n === "" || !e.firstChild ? e.appendChild(t) : e.replaceChild(t, e.firstChild);
		n = t;
	}
	return n;
}
function st(e, t, n, r) {
	let i = !1;
	for (let a = 0, o = t.length; a < o; a++) {
		let o = t[a], s = n && n[e.length], c;
		if (o != null && o !== !0 && o !== !1) {
			if ((c = typeof o) == "object" && o.nodeType) e.push(o);
			else if (Array.isArray(o)) i = st(e, o, s) || i;
			else if (c === "function") {
				if (r) {
					for (; typeof o == "function";) o = o();
					i = st(e, Array.isArray(o) ? o : [o], Array.isArray(s) ? s : [s]) || i;
				} else e.push(o), i = !0;
			} else {
				let t = String(o);
				s && s.nodeType === 3 && s.data === t ? e.push(s) : e.push(document.createTextNode(t));
			}
		}
	}
	return i;
}
function ct(e, t, n = null) {
	for (let r = 0, i = t.length; r < i; r++) e.insertBefore(t[r], n);
}
function lt(e, t, n, r) {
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
var ut = {
	major: 1,
	minor: 0
}, dt = [{
	id: "allow_once",
	label: "Allow once"
}, {
	id: "deny",
	label: "Deny and interrupt"
}], ft = [
	"version",
	"index",
	"turn",
	"live",
	"file",
	"style",
	"draft",
	"prompt",
	"ask",
	"ask-done"
], pt = oe(), mt = pt.Provider;
function ht() {
	let e = se(pt);
	if (!e) throw Error("no Transport in context (wrap the app in <TransportProvider>)");
	return e;
}
function gt(e, t = {}) {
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
			for (let e of ft) a.addEventListener(e, (t) => {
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
var _t = Symbol("store-raw"), vt = Symbol("store-node"), yt = Symbol("store-has"), bt = Symbol("store-self");
function xt(e) {
	let t = e[a];
	if (!t && (Object.defineProperty(e, a, { value: t = new Proxy(e, kt) }), !Array.isArray(e))) {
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
function St(e) {
	let t;
	return typeof e == "object" && !!e && (e[a] || !(t = Object.getPrototypeOf(e)) || t === Object.prototype || Array.isArray(e));
}
function Ct(e, t = /* @__PURE__ */ new Set()) {
	let n, r, i, a;
	if (n = e != null && e[_t]) return n;
	if (!St(e) || t.has(e)) return e;
	if (Array.isArray(e)) {
		Object.isFrozen(e) ? e = e.slice(0) : t.add(e);
		for (let n = 0, a = e.length; n < a; n++) i = e[n], (r = Ct(i, t)) !== i && (e[n] = r);
	} else {
		Object.isFrozen(e) ? e = Object.assign({}, e) : t.add(e);
		let n = Object.keys(e), o = Object.getOwnPropertyDescriptors(e);
		for (let s = 0, c = n.length; s < c; s++) a = n[s], o[a].get || (i = e[a], (r = Ct(i, t)) !== i && (e[a] = r));
	}
	return e;
}
function wt(e, t) {
	let n = e[t];
	return n || Object.defineProperty(e, t, { value: n = Object.create(null) }), n;
}
function Tt(e, t, n) {
	if (e[t]) return e[t];
	let [r, i] = S(n, {
		equals: !1,
		internal: !0
	});
	return r.$ = i, e[t] = r;
}
function Et(e, t) {
	let n = Reflect.getOwnPropertyDescriptor(e, t);
	return !n || n.get || !n.configurable || t === a || t === vt || (delete n.value, delete n.writable, n.get = () => e[a][t]), n;
}
function Dt(e) {
	ne() && Tt(wt(e, vt), bt)();
}
function Ot(e) {
	return Dt(e), Reflect.ownKeys(e);
}
var kt = {
	get(e, t, n) {
		if (t === _t) return e;
		if (t === a) return n;
		if (t === o) return Dt(e), n;
		let r = wt(e, vt), i = r[t], s = i ? i() : e[t];
		if (t === vt || t === yt || t === "__proto__") return s;
		if (!i) {
			let n = Object.getOwnPropertyDescriptor(e, t);
			ne() && (typeof s != "function" || Object.prototype.hasOwnProperty.call(e, t)) && !(n && n.get) && (s = Tt(r, t, s)());
		}
		return St(s) ? xt(s) : s;
	},
	has(e, t) {
		return t === _t || t === a || t === o || t === vt || t === yt || t === "__proto__" || (ne() && Tt(wt(e, yt), t)(), t in e);
	},
	set() {
		return !0;
	},
	deleteProperty() {
		return !0;
	},
	ownKeys: Ot,
	getOwnPropertyDescriptor: Et
};
function W(e, t, n, r = !1) {
	if (t === "__proto__" || !r && e[t] === n) return;
	let i = e[t], a = e.length;
	n === void 0 ? (delete e[t], e[yt] && e[yt][t] && i !== void 0 && e[yt][t].$()) : (e[t] = n, e[yt] && e[yt][t] && i === void 0 && e[yt][t].$());
	let o = wt(e, vt), s;
	if ((s = Tt(o, t, i)) && s.$(() => n), Array.isArray(e) && e.length !== a) {
		for (let t = e.length; t < a; t++) (s = o[t]) && s.$();
		(s = Tt(o, "length", a)) && s.$(e.length);
	}
	(s = o[bt]) && s.$();
}
function At(e, t) {
	let n = Object.keys(t);
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r];
		jt(i) || W(e, i, t[i]);
	}
}
function jt(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Mt(e, t) {
	if (typeof t == "function" && (t = t(e)), t = Ct(t), Array.isArray(t)) {
		if (e === t) return;
		let n = 0, r = t.length;
		for (; n < r; n++) {
			let r = t[n];
			e[n] !== r && W(e, n, r);
		}
		W(e, "length", r);
	} else At(e, t);
}
function Nt(e, t, n = []) {
	let r, i = e;
	if (t.length > 1) {
		r = t.shift();
		let a = typeof r, o = Array.isArray(e);
		if (a === "string" && (r === "__proto__" || t.length > 1 && jt(r))) return;
		if (Array.isArray(r)) {
			for (let i = 0; i < r.length; i++) Nt(e, [r[i]].concat(t), n);
			return;
		}
		if (o && a === "function") {
			for (let i = 0; i < e.length; i++) r(e[i], i) && Nt(e, [i].concat(t), n);
			return;
		}
		if (o && a === "object") {
			let { from: i = 0, to: a = e.length - 1, by: o = 1 } = r;
			for (let r = i; r <= a; r += o) Nt(e, [r].concat(t), n);
			return;
		}
		if (t.length > 1) {
			Nt(e[r], t, [r].concat(n));
			return;
		}
		i = e[r], n = [r].concat(n);
	}
	let a = t[0];
	typeof a == "function" && (a = a(i, n), a === i) || (r !== void 0 || a != null) && (a = Ct(a), r === void 0 || St(i) && St(a) && !Array.isArray(a) ? At(i, a) : W(e, r, a));
}
function Pt(...[e, t]) {
	let n = Ct(e || {}), r = Array.isArray(n), i = xt(n);
	function a(...e) {
		D(() => {
			r && e.length === 1 ? Mt(n, e[0]) : Nt(n, e);
		});
	}
	return [i, a];
}
var Ft = Symbol("store-root");
function It(e) {
	return e === "__proto__" || e === "constructor" || e === "prototype";
}
function Lt(e, t, n, r, i) {
	if (It(n)) return;
	let a = t[n];
	if (e === a) return;
	let o = Array.isArray(e);
	if (n !== Ft && (!St(e) || !St(a) || o !== Array.isArray(a) || i && e[i] !== a[i])) {
		W(t, n, e);
		return;
	}
	if (o) {
		if (e.length && a.length && (!r || i && e[0] && e[0][i] != null)) {
			let t, n, o, s, c, l, u, d;
			for (o = 0, s = Math.min(a.length, e.length); o < s && (a[o] === e[o] || i && a[o] && e[o] && a[o][i] && a[o][i] === e[o][i]); o++) Lt(e[o], a, o, r, i);
			let f = Array(e.length), p = /* @__PURE__ */ new Map();
			for (s = a.length - 1, c = e.length - 1; s >= o && c >= o && (a[s] === e[c] || i && a[s] && e[c] && a[s][i] && a[s][i] === e[c][i]); s--, c--) f[c] = a[s];
			if (o > c || o > s) {
				for (n = o; n <= c; n++) W(a, n, e[n]);
				for (; n < e.length; n++) W(a, n, f[n]), Lt(e[n], a, n, r, i);
				a.length !== e.length && W(a, "length", e.length);
				return;
			}
			for (u = Array(c + 1), n = c; n >= o; n--) l = e[n], d = i && l ? l[i] : l, t = p.get(d), u[n] = t === void 0 ? -1 : t, p.set(d, n);
			for (t = o; t <= s; t++) l = a[t], d = i && l ? l[i] : l, n = p.get(d), n !== void 0 && n !== -1 && (f[n] = a[t], n = u[n], p.set(d, n));
			for (n = o; n < e.length; n++) n in f ? (W(a, n, f[n]), Lt(e[n], a, n, r, i)) : W(a, n, e[n]);
		} else for (let t = 0, n = e.length; t < n; t++) Lt(e[t], a, t, r, i);
		a.length !== e.length && W(a, "length", e.length);
		return;
	}
	let s = Object.keys(e);
	for (let t = 0, n = s.length; t < n; t++) It(s[t]) || Lt(e[s[t]], a, s[t], r, i);
	let c = Object.keys(a);
	for (let t = 0, n = c.length; t < n; t++) e[c[t]] === void 0 && W(a, c[t], void 0);
}
function Rt(e, t = {}) {
	let { merge: n, key: r = "id" } = t, i = Ct(e);
	return (e) => {
		if (!St(e) || !St(i)) return i;
		let t = Lt(i, { [Ft]: e }, Ft, n, r);
		return t === void 0 ? e : t;
	};
}
var zt = /* @__PURE__ */ new WeakMap(), Bt = {
	get(e, t) {
		if (t === _t) return e;
		let n = e[t];
		if (t === a || t === o || t === vt || t === yt || t === "__proto__") return n;
		let r;
		return St(n) ? zt.get(n) || (zt.set(n, r = new Proxy(n, Bt)), r) : n;
	},
	set(e, t, n) {
		return W(e, t, Ct(n)), !0;
	},
	deleteProperty(e, t) {
		return W(e, t, void 0, !0), !0;
	}
};
function Vt(e) {
	return (t) => {
		if (St(t)) {
			let n;
			(n = zt.get(t)) || zt.set(t, n = new Proxy(t, Bt)), e(n);
		}
		return t;
	};
}
// src/web/conversation/ui.ts
var [Ht, Ut] = S(!1), [Wt, Gt] = S(!1), [Kt, qt] = Pt({}), Jt = (e) => Kt[e] ?? Wt();
function Yt(e, t) {
	Jt(e) !== t && qt(e, t);
}
function Xt(e) {
	D(() => {
		Gt(e), qt(Rt({}));
	});
}
var Zt = () => Xt(!Wt()), [Qt, $t] = S(!1), [en, tn] = S(!1), nn = () => {
	tn(!en());
}, [rn, an] = S(!1), [G, on] = S(!0), [K, sn] = S(0), [cn, ln] = S(0), [un, dn] = S(0), [q, fn] = S(null), pn = { backAt: -1e9 }, mn, hn = () => mn ?? document.body, gn = !1, _n = () => gn, vn = (e) => {
	gn = e;
}, yn = (e) => {
	mn = e;
};
function bn() {
	D(() => {
		Ut(!1), Gt(!1), $t(!1), tn(!1), an(!1), on(!0), sn(0), ln(0), dn(0), fn(null), qt(Rt({}));
	});
}
// src/web/conversation/nav.ts
var xn, Sn = (e) => {
	xn = e;
};
function Cn(e, t) {
	xn && xn.scrollToTurn(Math.min(Math.max(1, Math.round(e)), Math.max(1, xn.count())), t);
}
var wn = (e) => xn?.scrollToEnd(e);
function Tn(e) {
	e ? wn() : on(!1);
}
var En = () => Tn(!G()), Dn = () => xn?.userScroll(), On = () => xn?.count() ?? 0, [kn, An] = S([]), jn = oe(() => "desktop"), Mn = () => se(jn), [Nn, Pn] = S("desktop"), Fn = () => Nn() === "phone";
function In(e) {
	let t = () => typeof e.layout == "function" ? e.layout() : e.layout;
	return T(() => {
		let e = t();
		Pn(e), hn().classList.toggle("layout-phone", e === "phone");
	}), j(() => {
		Pn("desktop"), hn().classList.remove("layout-phone");
	}), P(jn.Provider, {
		value: t,
		get children() {
			return e.children;
		}
	});
}
// src/web/conversation/files.ts
var [Ln, Rn] = S(!1), zn, Bn = () => {
	clearTimeout(zn), Rn(!0);
}, Vn = () => {
	clearTimeout(zn), zn = setTimeout(() => Rn(!1), 250);
}, Hn = () => en() || !Fn() && Ln(), [Un, Wn] = S(!1);
function Gn(e, t) {
	let n = (e ?? "").replace(/\/+$/, "");
	return n && t.startsWith(n + "/") ? t.slice(n.length + 1) : t;
}
function Kn(e, t, n) {
	let r = e?.files ?? [];
	return n ? r : r.filter((e) => e.turns.includes(t));
}
var qn = /* @__PURE__ */ new Set([
	"Edit",
	"Write",
	"MultiEdit",
	"NotebookEdit"
]);
function Jn(e) {
	let t = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(e);
	if (t) try {
		return JSON.parse(t[1]);
	} catch {
		return;
	}
}
function Yn(e) {
	_n() || (q() === null ? history.pushState({ mdpFile: e }, "", location.href) : history.replaceState({ mdpFile: e }, "", location.href)), fn(e);
}
function Xn() {
	q() !== null && (!_n() && history.state?.mdpFile ? history.back() : (pn.backAt = performance.now(), fn(null)));
}
function Zn() {
	if (_n()) return () => {};
	let e = () => {
		let e = history.state?.mdpFile ?? null;
		e === null && (pn.backAt = performance.now()), fn(e);
	};
	return addEventListener("popstate", e), () => removeEventListener("popstate", e);
}
// src/web/conversation/data/blobs.ts
var Qn = 200, $n = 4, er = /* @__PURE__ */ new Map(), tr = /* @__PURE__ */ new Map(), nr = [], rr = 0;
function ir() {
	for (; rr < $n && nr.length;) rr++, nr.shift()();
}
function ar(e, t, n, r = !1) {
	let i = `${t}/${n}/${+!!r}`, a = er.get(i);
	if (a) return Promise.resolve(a);
	let o = tr.get(i);
	return o || (o = new Promise((t, a) => {
		nr.push(() => {
			e.fetch(`blob/${n}${r ? "?full=1" : ""}`).then(async (e) => {
				if (!e.ok) throw Error(`blob ${e.status}`);
				let t = e.headers.get("x-mdp-truncated");
				return {
					text: await e.text(),
					truncated: t && Number(t) || null
				};
			}).then((e) => {
				er.set(i, e), er.size > Qn && er.delete(er.keys().next().value), t(e);
			}, a).finally(() => {
				rr--, tr.delete(i), ir();
			});
		}), ir();
	}), tr.set(i, o), o);
}
// src/web/conversation/prefs.ts
var or = {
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
}, sr = document.documentElement, cr = (e) => {
	sr = e ?? document.documentElement;
}, [lr, ur] = S(sr.dataset.theme || "dark"), dr = "cp-theme:default";
function fr() {
	let e = getComputedStyle(sr), t = e.getPropertyValue("--configured-mode").trim();
	return {
		name: e.getPropertyValue("--configured-theme").trim() || "default",
		mode: t === "light" || t === "dark" ? t : ""
	};
}
function pr(e) {
	sr.dataset.theme = e, ur(e);
}
function mr() {
	let e = fr();
	dr = `cp-theme:${e.name}`;
	let t = or.get(dr);
	pr(t === "light" || t === "dark" ? t : e.mode || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
}
function hr() {
	let e = lr() === "dark" ? "light" : "dark";
	or.set(dr, e), pr(e);
}
var gr = [
	50,
	70,
	95
], [_r, vr] = S(70);
function yr(e) {
	let t = Math.min(100, Math.max(50, Math.round(e)));
	sr.style.setProperty("--w", String(t / 100)), vr(t), or.set("cp-width", String(t));
}
var br = () => yr(gr.find((e) => e > _r()) ?? gr[0]), xr = () => yr(Number(or.get("cp-width")) || 70), [Sr, Cr] = S(or.get("cp-header") === "pinned");
function wr() {
	let e = !Sr();
	or.set("cp-header", e ? "pinned" : "collapsed"), Cr(e);
}
var Tr = or, Er = (e) => pr(e), Dr = {
	base: 60,
	promptLine: 26,
	perItem: 260,
	perCode: 180,
	perDiagram: 320
}, Or = (e) => Math.round(e / 60) * 60;
function kr(e, t, n = Ar()) {
	let r = `mdp:h:${e}`, i = Or(t), a = t, o = {};
	try {
		o = JSON.parse(n?.getItem(r) ?? "{}");
	} catch {
		o = {};
	}
	let s = (e) => `${e.n}:${e.rev}:${i}`, c = /* @__PURE__ */ new Map(), l = 0, u = 0, d = (e) => {
		let t = Math.max(30, (a - 90) / 8.2), n = Math.min(4, Math.max(1, Math.ceil(e.prompt.length / t)));
		return Dr.base + n * Dr.promptLine + e.items * Dr.perItem + e.counts.code * Dr.perCode + e.counts.diagrams * Dr.perDiagram;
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
			let t = Or(e);
			t !== i && (i = t, c.clear(), l = u = 0);
		},
		perItem(e) {
			let t = o[s(e)];
			return t === void 0 ? void 0 : Math.max(60, Math.round(t / Math.max(1, e.items)));
		},
		flush: h
	};
}
function Ar() {
	try {
		return sessionStorage;
	} catch {
		return;
	}
}
var jr = 44, Mr = (e, t, n) => Math.min(n, Math.max(t, e));
function Nr(e) {
	let t = document.documentElement, n = () => document.scrollingElement ?? t, r = () => document.getElementById("content"), i = () => document.querySelector("header"), a = i()?.offsetHeight || 50, o = kr(e.id, (() => {
		let e = r();
		if (!e) return window.innerWidth * .7;
		let t = getComputedStyle(e);
		return e.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
	})()), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = !1, f = window.scrollY, p = 0, m = !1, h = !1, g = null, _, v = !1, y = !1, b = () => performance.now(), x = (e) => {
		p = b() + (e ? 2500 : 150);
	}, S = () => {
		G() && on(!1);
	}, C = () => {
		D(() => {
			on(!0), dn(0);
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
		e !== K() && j(e);
	}, j = (e) => {
		sn(e), F();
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
		}, e(a + jr));
		for (let e of s.values()) ne.observe(e.sentinel), re.observe(e.sentinel);
	}
	let ae, oe = () => {
		clearTimeout(ae), ae = setTimeout(ie, 150);
	};
	window.addEventListener("resize", oe), ie();
	let se = document.createElement("div");
	se.className = "end-sentinel", se.setAttribute("aria-hidden", "true");
	let ce = new IntersectionObserver((e) => {
		for (let t of e) h = t.isIntersecting && se.getBoundingClientRect().top <= window.innerHeight + 1, h && m && !G() && C();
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
		t ??= n, M && (t = M.el);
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
	let M = null, pe, me = [], he = !1, N = () => {
		he || (he = !0, requestAnimationFrame(() => {
			he = !1, G() || de();
		}));
	}, ge = new ResizeObserver((e) => {
		let t = !1;
		for (let n of e) {
			let e = c.get(n.target);
			if (!e) continue;
			let r = n.borderBoxSize?.[0]?.blockSize ?? n.contentRect.height;
			u.set(e.n, r), o.set(e.entry(), r), g && g.n === e.n && (t = !0);
		}
		G() || fe(), t && g && je(g.n, g.align, !1), G() || de();
		for (let e of me) e();
	}), _e = new ResizeObserver((e) => {
		let t = e[e.length - 1];
		t && o.setWidth(t.contentRect.width);
		let r = n().scrollHeight;
		r < ye - .5 && (be = b()), ye = r, G() && w();
	}), ve = new ResizeObserver((e) => {
		let n = e[e.length - 1]?.borderBoxSize?.[0]?.blockSize ?? i()?.offsetHeight ?? a;
		t.style.setProperty("--header-h", `${n}px`), Math.abs(n - a) >= 1 && (a = n, ie());
	}), ye = n().scrollHeight, be = -1e9, xe = () => {
		let e = window.scrollY, t = e - f;
		if (f = e, Math.abs(t) < .5) return;
		N();
		let r = n().scrollHeight, i = t < 0 && G() && !Ce && b() >= Se && (r < ye - .5 || b() - be < 500);
		if (ye = r, !(b() < p)) {
			if (g && (g = null, clearTimeout(_)), M = null, t < 0) {
				if (i) return;
				S(), m = !1;
			} else !G() && (Ce || b() < Se) && (m = !0, h && C());
		}
	}, Se = 0, Ce = !1, we = () => {
		p = 0, Se = b() + 800;
	}, Te = we, Ee = (e) => {
		q() || (we(), M = null, e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey && (S(), m = !1, g = null));
	}, De = (e) => {
		if (q() || e.metaKey || e.ctrlKey || e.altKey) return;
		let t = e.target;
		t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || (we(), window.scrollY > 0 && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Home" || e.key === " " && e.shiftKey) && (S(), m = !1, g = null));
	};
	window.addEventListener("wheel", Ee, { passive: !0 }), window.addEventListener("keydown", De, { passive: !0 }), window.addEventListener("touchmove", Te, { passive: !0 });
	let Oe = (e) => {
		e.target === t && (we(), Ce = !0);
	}, ke = () => {
		Ce = !1;
	};
	window.addEventListener("pointerdown", Oe, { passive: !0 }), window.addEventListener("pointerup", ke, { passive: !0 }), window.addEventListener("pointercancel", ke, { passive: !0 });
	let Ae = () => {
		p = Math.min(p, b() + 60);
	};
	window.addEventListener("scroll", xe, { passive: !0 }), window.addEventListener("scrollend", Ae, { passive: !0 });
	function je(e, t, n) {
		let r = s.get(e);
		if (!r) return;
		let i = r.el.getBoundingClientRect(), o = window.scrollY, c = t === "end" ? i.bottom + o - window.innerHeight + 24 : i.top + o - a - 6;
		x(n), window.scrollTo({
			top: Math.max(0, c),
			behavior: n ? "smooth" : "auto"
		}), n || (f = window.scrollY, requestAnimationFrame(de)), N();
	}
	function Me(e, t, n) {
		let r = t.align ?? "start", i = t.behavior === "smooth";
		S(), m = n, clearTimeout(_), g = !i && r === "end" ? {
			n: e,
			align: r
		} : null, g && (_ = setTimeout(() => {
			g = null;
		}, 1500)), clearTimeout(pe), M = s.get(e) ?? null, pe = setTimeout(() => {
			M = null;
		}, 2e3), je(e, r, i), n && requestAnimationFrame(() => requestAnimationFrame(() => {
			m && !G() && se.getBoundingClientRect().top <= window.innerHeight + 1 && C();
		}));
	}
	let P = {
		heights: o,
		register(e) {
			return s.set(e.n, e), c.set(e.el, e), l.set(e.sentinel, e), u.set(e.n, e.height()), ln(s.size), ee.observe(e.el), te.observe(e.el), ne.observe(e.sentinel), re.observe(e.sentinel), K() || A(), () => {
				if (ee.unobserve(e.el), te.unobserve(e.el), ne.unobserve(e.sentinel), re.unobserve(e.sentinel), ge.unobserve(e.el), s.delete(e.n), c.delete(e.el), l.delete(e.sentinel), u.delete(e.n), O.delete(e.n) && e.n === k) {
					k = 0;
					for (let e of O) e > k && (k = e);
				}
				ln(s.size), A();
			};
		},
		start() {
			history.scrollRestoration = "manual", y = !0;
			let e = r();
			e && (e.append(se), ce.observe(se), _e.observe(e));
			let t = i();
			t && ve.observe(t);
			let n = _n() ? null : /^#turn-(\d+)$/.exec(location.hash), a = n ? Number(n[1]) : 0;
			a >= 1 && a <= s.size ? Me(a, { align: "start" }, !1) : (C(), w()), requestAnimationFrame(() => requestAnimationFrame(() => {
				v = !0, F();
			}));
		},
		scrollToTurn: (e, t = {}) => Me(e, t, !0),
		scrollToEnd(e = {}) {
			g = null, C(), w(e.behavior === "smooth");
		},
		scrollToTop(e = {}) {
			S(), m = !0, g = null;
			let t = e.behavior === "smooth";
			x(t), window.scrollTo({
				top: 0,
				behavior: t ? "smooth" : "auto"
			}), t || (f = window.scrollY);
		},
		scheduleHash: F,
		count: () => s.size,
		userScroll: we,
		onLayout: (e) => void me.push(e),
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
				ge,
				_e,
				ve
			]) e.disconnect();
			window.removeEventListener("scroll", xe), window.removeEventListener("scrollend", Ae), window.removeEventListener("wheel", Ee), window.removeEventListener("keydown", De), window.removeEventListener("touchmove", Te), window.removeEventListener("pointerdown", Oe), window.removeEventListener("pointerup", ke), window.removeEventListener("pointercancel", ke), window.removeEventListener("hashchange", Pe), window.removeEventListener("resize", oe), Sn(void 0);
		}
	}, Ne;
	function F() {
		_n() || !v || Ne || (Ne = setTimeout(() => {
			if (Ne = void 0, d || q()) return;
			let e = G() || !K() ? "" : `#turn-${K()}`;
			location.hash !== e && history.replaceState(history.state, "", location.pathname + location.search + e);
		}, 200));
	}
	let Pe = () => {
		if (performance.now() - pn.backAt < 400) return;
		let e = /^#turn-(\d+)$/.exec(location.hash);
		e && Number(e[1]) !== K() && Me(Mr(Number(e[1]), 1, s.size), { align: "start" }, !0);
	};
	return _n() || window.addEventListener("hashchange", Pe), Sn(P), P;
}
// src/web/conversation/viewport.ts
var Pr = 8, Fr = () => document.querySelector("header")?.getBoundingClientRect().height || 49, Ir = () => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), Lr = () => Fr() + Pr + Ir(), Rr = (e) => document.querySelector(`section.turn[data-n="${e}"]`);
function zr(e, t = 5e3, n = () => !1) {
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
var Br = () => new Promise((e) => {
	let t = new MessageChannel();
	t.port1.onmessage = () => e(), t.port2.postMessage(0);
});
function Vr(e, t = () => !1, n = 4, r = 2e3) {
	let i = 0, a = "";
	return zr(() => {
		let t = `${Math.round(e.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`;
		return i = t === a ? i + 1 : 0, a = t, i >= n;
	}, r, t).then(() => void 0);
}
// src/web/conversation/search/matches.ts
var Hr = () => typeof CSS < "u" && "highlights" in CSS && typeof Highlight < "u", Ur = ".sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel";
function Wr(e) {
	return e.closest("details.tool-group") ? "tools" : e.closest(".code-wrap") ? "code" : e.closest(".user-prompt") ? "prompts" : e.closest(".assistant-msg") ? "responses" : null;
}
var Gr = 10;
async function Kr(e, t, n, r = () => !1) {
	let i = [], a = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (e) => e.nodeType === 1 ? e.matches(Ur) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT }), o = performance.now();
	for (let e = a.nextNode(); e; e = a.nextNode()) {
		if (performance.now() - o > Gr) {
			if (await Br(), r()) return i;
			o = performance.now();
		}
		let a = e.data;
		if (a.length < t.length) continue;
		let s = a.toLowerCase();
		if (s.length !== a.length) continue;
		let c = s.indexOf(t);
		if (c < 0) continue;
		let l = e.parentElement && Wr(e.parentElement);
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
		i.sort((e, t) => Jr(e).compareBoundaryPoints(Range.START_TO_START, Jr(t)));
	}
	return i;
}
var qr = /* @__PURE__ */ new WeakMap();
function Jr(e) {
	if (e.range) return e.range;
	let t = qr.get(e);
	return t || (t = document.createRange(), t.selectNode(e.block), qr.set(e, t)), t;
}
var Yr = (e) => (e.block ?? e.range).getBoundingClientRect(), Xr = [];
function Zr() {
	for (let e of Xr) {
		let t = e.parentNode;
		t && (e.replaceWith(document.createTextNode(e.textContent ?? "")), t.normalize());
	}
	Xr.length = 0;
}
function Qr() {
	Hr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current")), Zr();
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
}
function $r(e, t) {
	Hr() && (CSS.highlights.delete("search-hit"), CSS.highlights.delete("search-current"));
	for (let e of document.querySelectorAll(".search-hit-block")) e.classList.remove("search-hit-block", "current");
	let n = e.filter((e) => e.range && e !== t).map((e) => e.range);
	for (let t of e) t.block && t.block.classList.add("search-hit-block");
	if (t?.block && t.block.classList.add("search-hit-block", "current"), Hr()) {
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
		Xr.push(i);
	}
}
// src/web/conversation/search/state.ts
var ei = [
	"prompts",
	"responses",
	"tools",
	"code",
	"diagrams"
];
function ti() {
	let e = Object.fromEntries(ei.map((e) => [e, !0]));
	try {
		Object.assign(e, JSON.parse(Tr.get("cp-search-in") || "{}"));
	} catch {}
	return e;
}
var [ni, ri] = S(""), [ii, ai] = S(Tr.get("cp-search-all") === "1" ? "all" : "turn"), [oi, si] = S(ti()), [ci, li] = S({
	cur: 0,
	total: 0,
	turns: 0,
	busy: !1,
	error: !1
}), [ui, di] = S(0);
function fi(e) {
	Tr.set("cp-search-all", e === "all" ? "1" : "0"), ai(e);
}
function pi(e) {
	let t = {
		...oi(),
		[e]: !oi()[e]
	};
	Tr.set("cp-search-in", JSON.stringify(t)), si(t);
}
function mi() {
	q() || (an(!0), di((e) => e + 1));
}
function hi() {
	an(!1);
}
var gi = () => rn() ? hi() : mi(), _i, vi, yi = 0, J = 0, bi = 0, xi = [], Si = 0, Y = null, Ci = /* @__PURE__ */ new Map(), wi = Promise.resolve(), Ti, Ei, Di = () => ni().toLowerCase(), Oi = () => new Set(ei.filter((e) => oi()[e])), ki = () => rn() && !!ni().trim() && Oi().size > 0, Ai = () => xi.map((e) => e.turn);
function ji(e = !1, t = !1) {
	if (!ki()) {
		li({
			cur: 0,
			total: 0,
			turns: 0,
			busy: !1,
			error: !1
		});
		return;
	}
	let n = (e) => ii() === "turn" ? Ci.get(e.turn)?.length ?? 0 : Y?.turn === e.turn && Ci.has(e.turn) ? Ci.get(e.turn).length : e.count, r = 0, i = 0;
	for (let e of xi) Y && e.turn < Y.turn && (i += n(e)), r += n(e);
	li({
		cur: Y ? i + Y.i + 1 : 0,
		total: r,
		turns: xi.length,
		busy: e,
		error: t
	});
}
var Mi = () => Y ? Ci.get(Y.turn)?.[Y.i] : void 0, Ni = Promise.resolve();
function Pi() {
	let e = ++bi;
	return Ni = Fi(e), Ni.then(() => e === bi ? void 0 : Ni);
}
async function Fi(e) {
	if (!ki()) return;
	let t = Di(), n = Oi();
	Hr() || Zr();
	let r = /* @__PURE__ */ new Map(), i = [...document.querySelectorAll("section.turn[data-mounted=\"true\"]")].filter((e) => ii() === "all" || Number(e.dataset.n) === Si);
	for (let a of i) {
		let i = await Kr(a, t, n, () => e !== bi);
		if (e !== bi) return;
		r.set(Number(a.dataset.n), i);
	}
	Ci = r;
	let a = Y ? Ci.get(Y.turn)?.length : void 0;
	Y && a !== void 0 && Y.i >= a && (Y.i = Math.max(0, a - 1)), $r([...Ci.values()].flat(), Mi()), Ei?.takeRecords(), ji();
}
var Ii, Li = () => {
	clearTimeout(Ii), Ii = setTimeout(() => void Pi(), 150);
};
async function Ri(e, t, n) {
	if (!oi().tools || !_i) return;
	_i.ensureLoaded(e);
	let r = await zr(() => {
		let t = _i.state.turns[e];
		return t?.state === "data" ? t : null;
	}, 5e3, () => n !== J);
	if (!r || n !== J) return;
	let i = async (e) => {
		if (!e) return !1;
		try {
			return (await ar(vi, _i.id, e)).text.toLowerCase().includes(t);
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
			Yt(`g:${e.calls[0].id}`, !0);
			for (let e of o) Yt(`c:${e.id}`, !0);
			a = !0;
		}
	}
	a && await zr(() => {
		let t = Rr(e);
		return t && [...t.querySelectorAll("details.tool-call[open] .call-part")].every((e) => e.querySelector(".md-block")) ? t : null;
	}, 4e3, () => n !== J);
}
async function zi(e, t) {
	let n = Rr(e);
	return n && n.dataset.mounted === "true" || Cn(e, { align: "start" }), n = await zr(() => {
		let t = Rr(e);
		return t?.dataset.ready === "true" ? t : null;
	}, 8e3, () => t !== J), !n || t !== J || (await Ri(e, Di(), t), t !== J) || (await Vr(n, () => t !== J), t !== J) ? [] : (await Pi(), Ci.get(e) ?? []);
}
function Bi(e, t) {
	let n = (e) => {
		let t = Mi();
		if (!t) return !1;
		let n = t.range?.startContainer.parentElement ?? t.block, r = n?.closest(".user-prompt.collapsed");
		if (r) return r.querySelector(".prompt-more")?.click(), !0;
		let i = Yr(t), a = Lr(), o = window.innerHeight;
		if (!e && i.top >= a + 8 && i.bottom <= o - 8) return !1;
		let s = i.top - (a + (o - a) * .3), c = n?.closest("section.turn");
		return c && (s = Math.max(s, c.getBoundingClientRect().top - Fr() - 6)), Math.abs(s) < 2 ? !1 : (Dn(), window.scrollBy({
			top: s,
			behavior: "instant"
		}), !0);
	}, r = 0, i = (t) => {
		e === J && r++ < 4 && n(t) && setTimeout(() => i(!1), 120);
	};
	i(t);
}
async function Vi(e, t = !1) {
	Hr() ? $r([...Ci.values()].flat(), Mi()) : await Pi(), e === J && (ji(), Bi(e, t));
}
async function Hi(e, t, n, r = Ai().length) {
	let i = await zi(e, n);
	if (n === J) {
		if (i.length) Y = {
			turn: e,
			i: t === "first" ? 0 : i.length - 1
		}, await Vi(n, !0);
		else {
			let i = Ai(), a = i[(i.indexOf(e) + (t === "first" ? 1 : -1) + i.length) % i.length];
			if (r > 1 && a !== void 0 && a !== e) return Hi(a, t, n, r - 1);
			Y = null, ji();
		}
	}
}
function Ui() {
	let e = Ai();
	return e.find((e) => e >= K()) ?? e[0];
}
async function Wi(e) {
	if (!ki()) return;
	if (qi) {
		clearTimeout(Ki), qi = !1, wi = Gi(!0), await wi;
		return;
	}
	if (await wi, qi) return;
	let t = ++J, n = Ai();
	if (!n.length) return;
	if (!Y) {
		let n = Ui();
		n !== void 0 && await Hi(n, e > 0 ? "first" : "last", t);
		return;
	}
	let r = Ci.get(Y.turn) ?? [], i = Y.i + e;
	if (i >= 0 && i < r.length) {
		Y = {
			turn: Y.turn,
			i
		}, await Vi(t);
		return;
	}
	let a = n.indexOf(Y.turn);
	await Hi(a < 0 ? Ui() : n[(a + e + n.length) % n.length], e > 0 ? "first" : "last", t);
}
async function Gi(e) {
	let t = ++yi;
	if (++J, ++bi, Ti?.abort(), Y = null, Ci = /* @__PURE__ */ new Map(), xi = [], !ki()) Qr(), ji();
	else {
		if (Si = K(), ji(!0), ii() === "turn") xi = [{
			turn: Si,
			count: 0,
			kinds: {}
		}];
		else {
			Ti = new AbortController();
			let e = ei.filter((e) => oi()[e]).join(",");
			try {
				let n = await vi.fetch(`search?q=${encodeURIComponent(ni().slice(0, 200))}&in=${e}`, { signal: Ti.signal });
				if (!n.ok) throw Error(String(n.status));
				let r = await n.json();
				if (t !== yi) return;
				xi = r.hits;
			} catch (e) {
				t === yi && e.name !== "AbortError" && (Qr(), ji(!1, !0));
				return;
			}
		}
		if (t === yi) {
			if (await Pi(), e) {
				let e = ii() === "turn" ? Si : Ui(), t = ++J;
				e !== void 0 && xi.length ? await Hi(e, "first", t) : ji();
			}
			ji();
		}
	}
}
var Ki, qi = !1;
function Ji(e, t = 180) {
	clearTimeout(Ki), qi = e, Ki = setTimeout(() => {
		qi = !1, wi = Gi(e);
	}, t);
}
function Yi() {
	clearTimeout(Ki), yi++, J++, bi++, Ti?.abort(), Y = null, Ci = /* @__PURE__ */ new Map(), xi = [], Qr(), ri(""), ji();
}
function Xi(e, t) {
	_i = e, vi = t, T(k([
		ni,
		ii,
		oi
	], () => {
		rn() && Ji(!0);
	}, { defer: !0 })), T(k(K, () => {
		rn() && ii() === "turn" && ni().trim() && Ji(!1, 250);
	}, { defer: !0 })), T(k(rn, (e) => {
		if (!e) {
			Ei?.disconnect(), Ei = void 0, Yi();
			return;
		}
		let t = document.getElementById("content");
		t && !Ei && (Ei = new MutationObserver(() => {
			ki() && Li();
		}), Ei.observe(t, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}));
	})), j(() => {
		Ei?.disconnect(), clearTimeout(Ki), clearTimeout(Ii);
	});
}
// src/web/conversation/icons.tsx
var Zi = /*#__PURE__*/ R("<svg viewBox=\"0 0 24 24\"fill=none>"), Qi = /*#__PURE__*/ R("<svg><path d=\"M4 6h16M4 12h10M4 18h13\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), $i = /*#__PURE__*/ R("<svg><path d=\"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"></svg>", !1, !0, !1), ea = /*#__PURE__*/ R("<svg><path d=\"M12 4v14M6 12l6 6 6-6M5 21h14\"></svg>", !1, !0, !1), ta = /*#__PURE__*/ R("<svg><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"stroke=currentColor stroke-width=2 stroke-linejoin=round></svg>", !1, !0, !1), na = /*#__PURE__*/ R("<svg><path d=\"M14 3v5h5M9 13h6M9 17h4\"></svg>", !1, !0, !1), ra = /*#__PURE__*/ R("<svg><circle cx=11 cy=11 r=7 stroke=currentColor stroke-width=2></svg>", !1, !0, !1), ia = /*#__PURE__*/ R("<svg><path d=\"m20 20-3.5-3.5\"stroke=currentColor stroke-width=2 stroke-linecap=round></svg>", !1, !0, !1), aa = /*#__PURE__*/ R("<svg><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\"stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></svg>", !1, !0, !1), oa = /*#__PURE__*/ R("<svg><circle cx=12 cy=12 r=4 stroke=currentColor stroke-width=1.5></svg>", !1, !0, !1), sa = /*#__PURE__*/ R("<svg><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"stroke=currentColor stroke-width=1.5 stroke-linecap=round></svg>", !1, !0, !1), ca = /*#__PURE__*/ R("<svg width=12 height=12 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), la = /*#__PURE__*/ R("<svg><path d=\"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"></svg>", !1, !0, !1), ua = /*#__PURE__*/ R("<svg><circle cx=6 cy=5 r=2></svg>", !1, !0, !1), da = /*#__PURE__*/ R("<svg><circle cx=6 cy=19 r=2></svg>", !1, !0, !1), fa = /*#__PURE__*/ R("<svg><circle cx=18 cy=8 r=2></svg>", !1, !0, !1), pa = /*#__PURE__*/ R("<svg><path d=\"M6 7v10M18 10c0 4-6 3-11.3 7.4\"></svg>", !1, !0, !1), ma = /*#__PURE__*/ R("<svg><circle cx=18 cy=19 r=2></svg>", !1, !0, !1), ha = /*#__PURE__*/ R("<svg><path d=\"M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3\"></svg>", !1, !0, !1), ga = /*#__PURE__*/ R("<svg><path d=\"M4 9h16M4 15h16M10 3 8 21M16 3l-2 18\"></svg>", !1, !0, !1), _a = /*#__PURE__*/ R("<svg><path d=\"M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z\"stroke=currentColor stroke-width=1.6 stroke-linejoin=round></svg>", !1, !0, !1), va = /*#__PURE__*/ R("<svg><path d=\"M12 15v5\"stroke=currentColor stroke-width=1.6 stroke-linecap=round></svg>", !1, !0, !1), ya = (e, t, n = {}) => (() => {
	var r = Zi();
	return B(r, "width", e), B(r, "height", e), $e(r, n, !0, !0), U(r, t), r;
})(), ba = {
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, xa = (e) => ya(e.size ?? 16, Qi()), Sa = (e) => ya(e.size ?? 14, (() => {
	var e = $i();
	return $e(e, ba, !0, !1), e;
})()), Ca = (e) => ya(e.size ?? 15, (() => {
	var e = ea();
	return $e(e, ba, !0, !1), e;
})()), wa = (e) => ya(e.size ?? 14, [ta(), (() => {
	var e = na();
	return $e(e, ba, !0, !1), e;
})()]), Ta = (e) => ya(e.size ?? 15, [ra(), ia()]), Ea = (e) => ya(e.size ?? 16, aa()), Da = (e) => ya(e.size ?? 16, [oa(), sa()]), Oa = (e) => (() => {
	var t = ca();
	return U(t, e), t;
})(), ka = () => Oa(la()), Aa = () => Oa([
	ua(),
	da(),
	fa(),
	pa()
]), ja = () => Oa([
	ua(),
	da(),
	ma(),
	ha()
]), Ma = () => Oa(ga()), Na = (e) => ya(e.size ?? 15, [_a(), va()]), Pa = /*#__PURE__*/ R("<span>"), Fa = /*#__PURE__*/ R("<a target=_blank rel=\"noopener noreferrer\">"), Ia = /*#__PURE__*/ R("<button>"), La = /*#__PURE__*/ R("<span class=updated data-testid=conn>"), Ra = /*#__PURE__*/ R("<div class=files-ctl><button class=\"btn btn-text\"title=\"Files Claude edited: hover to peek, click or F to keep open\"data-testid=files-btn><span>"), za = /*#__PURE__*/ R("<header data-testid=header><div class=header-bar><button class=btn title=\"Turns (t)\"data-testid=turns-btn></button><h1 data-testid=title></h1><div class=meta data-testid=meta></div><button class=\"btn btn-text\"title=\"Expand / collapse all tool calls (e)\"data-testid=tools-btn>Tools</button><div class=width-ctl><button class=\"btn btn-text\"title=\"Content width: click for 50 / 70 / 95% (w), hover for a slider\"data-testid=width-btn><span data-testid=width-label>%</span></button><div class=width-pop><input type=range min=50 max=100 step=1 aria-label=\"Content width\"data-testid=width-slider></div></div><button class=btn title=\"Follow new messages (f)\"data-testid=follow-btn></button><button class=btn title=\"Search (/ or Ctrl+F)\"data-testid=search-btn></button><button class=btn title=\"Toggle light/dark\"data-testid=theme-btn></button><button class=btn data-testid=header-pin>"), Ba = /*#__PURE__*/ R("<button class=\"btn btn-text\">");
function Va(e) {
	let t = [L(() => e.icon), (() => {
		var t = Pa();
		return U(t, () => e.text), t;
	})()];
	return e.href ? (() => {
		var n = Fa();
		return U(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.href, a = e.title;
			return r !== t.e && Ye(n, t.e = r), i !== t.t && B(n, "href", t.t = i), a !== t.a && B(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : e.onClick ? (() => {
		var n = Ia();
		return V(n, "click", e.onClick, !0), U(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = !!e.copied, a = e.title;
			return r !== t.e && Ye(n, t.e = r), i !== t.t && n.classList.toggle("copied", t.t = i), a !== t.a && B(n, "title", t.a = a), t;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})() : (() => {
		var n = Pa();
		return U(n, t), w((t) => {
			var r = `meta-chip ${e.cls}`, i = e.title;
			return r !== t.e && Ye(n, t.e = r), i !== t.t && B(n, "title", t.t = i), t;
		}, {
			e: void 0,
			t: void 0
		}), n;
	})();
}
var Ha = (e, t) => `${e}/tree/${t.split("/").map(encodeURIComponent).join("/")}`;
function Ua(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => n()?.id || e.session.id, i = () => t()?.title || n()?.title || "Conversation", [a, o] = S(!1);
	T(() => {
		document.title = `${i()} - Markdown preview`;
	});
	let s = () => {
		navigator.clipboard?.writeText(r()).then(() => {
			o(!0), setTimeout(() => o(!1), 1200);
		}, () => {});
	};
	return (() => {
		var o = za(), c = o.firstChild, l = c.firstChild, u = l.nextSibling, d = u.nextSibling, f = d.nextSibling, p = f.nextSibling, m = p.firstChild, h = m.firstChild, g = h.firstChild, _ = m.nextSibling.firstChild, v = p.nextSibling, y = v.nextSibling, b = y.nextSibling, x = b.nextSibling;
		return l.$$click = () => Ut(!Ht()), U(l, P(xa, {})), U(u, i), U(d, P(I, {
			get when() {
				return n()?.workspace;
			},
			children: (e) => P(Va, {
				cls: "meta-ws",
				get icon() {
					return P(ka, {});
				},
				get text() {
					return e().split("/").filter(Boolean).at(-1) || e();
				},
				get title() {
					return `Workspace: ${e()}`;
				}
			})
		}), null), U(d, P(I, {
			get when() {
				return n()?.branch;
			},
			children: (e) => P(Va, {
				cls: "meta-branch",
				get icon() {
					return P(Aa, {});
				},
				get text() {
					return e();
				},
				get title() {
					return `Branch: ${e()}`;
				},
				get href() {
					return L(() => !!n().repoUrl)() ? Ha(n().repoUrl, e()) : void 0;
				}
			})
		}), null), U(d, P(I, {
			get when() {
				return L(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
			},
			children: (e) => {
				let t = () => String(e().state || "").toLowerCase();
				return P(Va, {
					get cls() {
						return `meta-pr pr-${t()}`;
					},
					get icon() {
						return P(ja, {});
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
		}), null), U(d, P(Va, {
			cls: "meta-id",
			get icon() {
				return P(Ma, {});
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
		}), null), U(c, P(I, {
			get when() {
				return e.session.state.status === "offline" || e.session.state.status === "connecting";
			},
			get children() {
				var t = La();
				return U(t, () => e.session.state.status === "offline" ? "offline, reconnecting…" : ""), t;
			}
		}), f), V(f, "click", Zt, !0), V(m, "click", br, !0), U(m, P(Sa, {}), h), U(h, _r, g), _.$$input = (e) => yr(Number(e.currentTarget.value)), V(v, "click", En, !0), U(v, P(Ca, {})), U(c, P(I, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Ra(), n = e.firstChild, r = n.firstChild;
				return V(e, "mouseleave", Vn), V(e, "mouseenter", Bn), V(n, "click", nn, !0), U(n, P(wa, {}), r), U(r, () => t().files.length), w(() => n.classList.toggle("active", !!en())), e;
			}
		}), y), V(y, "click", gi, !0), U(y, P(Ta, {})), V(b, "click", hr, !0), U(b, P(I, {
			get when() {
				return lr() === "dark";
			},
			get fallback() {
				return P(Da, {});
			},
			get children() {
				return P(Ea, {});
			}
		})), U(c, P(F, {
			get each() {
				return kn();
			},
			children: (e) => (() => {
				var t = Ba();
				return V(t, "click", e.onClick, !0), U(t, () => e.label), w((n) => {
					var r = e.title ?? e.label, i = `action-${e.id}`;
					return r !== n.e && B(t, "title", n.e = r), i !== n.t && B(t, "data-testid", n.t = i), n;
				}, {
					e: void 0,
					t: void 0
				}), t;
			})()
		}), x), V(x, "click", wr, !0), U(x, P(Na, {})), w((e) => {
			var t = !!Sr(), n = !!Ht(), r = !!Wt(), i = _r() > 50, a = !!G(), s = !!rn(), c = !!Sr(), u = Sr() ? "Collapse the header to a strip that opens on hover (H)" : "Keep the header open (H)";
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
		}), w(() => _.value = _r()), o;
	})();
}
z(["click", "input"]);
// src/web/render/enhance.ts
var Wa = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></svg>", Ga = "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M20 6 9 17l-5-5\"/></svg>", Ka = (e) => e.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
function qa(e, t = document) {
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
function Ja(e, t = document) {
	e.querySelectorAll("pre > code").forEach((e) => {
		let n = e.parentElement;
		if (n.parentElement?.classList.contains("code-wrap")) return;
		let r = /language-(\S+)/.exec(e.className)?.[1], i = t.createElement("div");
		if (i.className = "code-wrap", n.replaceWith(i), i.appendChild(n), r) {
			let e = t.createElement("span");
			e.className = "code-lang", e.textContent = r, i.appendChild(e);
		}
		let a = t.createElement("button");
		a.className = "copy-btn", a.title = "Copy", a.innerHTML = Wa, a.onclick = async () => {
			try {
				await navigator.clipboard.writeText(e.textContent ?? "");
			} catch {
				return;
			}
			a.innerHTML = Ga, a.classList.add("copied"), setTimeout(() => {
				a.innerHTML = Wa, a.classList.remove("copied");
			}, 1500);
		}, i.appendChild(a);
	});
}
function Ya(e) {
	e.querySelectorAll("a[href^=\"http\"]").forEach((e) => {
		e.target = "_blank", e.rel = "noopener noreferrer";
	});
}
function Xa(e, t = document) {
	let n = /* @__PURE__ */ new Map();
	e.querySelectorAll("h1,h2,h3,h4").forEach((e) => {
		let r = e.dataset.slug;
		r === void 0 && (r = Ka(e.textContent ?? ""), e.dataset.slug = r);
		let i = r, a = n.get(r) ?? 0;
		n.set(r, a + 1), a && (i += `-${a}`), e.id = i;
		let o = e.querySelector(":scope > a.anchor-link");
		o || (o = t.createElement("a"), o.className = "anchor-link", o.textContent = "#", e.appendChild(o)), o.href = `#${i}`;
	});
}
function Za(e) {
	qa(e, e.ownerDocument), Ja(e, e.ownerDocument), Ya(e);
}
// src/web/diagrams/contrast.ts
var Qa;
function $a(e) {
	if (!e || e === "none" || (Qa === void 0 && (Qa = document.createElement("canvas").getContext("2d")), !Qa)) return null;
	Qa.fillStyle = "#010203", Qa.fillStyle = e;
	let t = Qa.fillStyle;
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
function eo(e, t) {
	let n = (e) => !!e && e.a > .3 && (t ? e.lum > .4 : e.lum < .1);
	e.querySelectorAll("rect.rect").forEach((e) => {
		n($a(e.getAttribute("fill"))) && e.setAttribute("fill-opacity", "0.14");
	}), e.querySelectorAll(".node").forEach((e) => {
		let t = e.querySelector("rect, polygon, circle, ellipse, path"), r = t && $a(getComputedStyle(t).fill);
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
var to = .2, no = 8, ro = 1.25, io = /* @__PURE__ */ new Map(), ao = /* @__PURE__ */ new WeakMap();
function oo(e) {
	ao.get(e)?.(), ao.delete(e), e.classList.remove("mmd-pz", "mmd-failed", "mmd-moved", "mmd-dragging", "has-title"), e.removeAttribute("title");
}
function so(e, t, n, r = {}) {
	let i = !!r.full, a = document.createElement("div");
	a.className = "mmd-stage", a.innerHTML = n;
	let o = a.querySelector("svg");
	if (!o) {
		co(e, t, "Mermaid produced no SVG");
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
	}, u = io.get(s) ?? {
		x: 0,
		y: 0,
		k: 1
	}, d = () => {
		a.style.transform = `translate(${u.x}px,${u.y}px) scale(${u.k})`, _.textContent = `${Math.round(u.k * 100)}%`, e.classList.toggle("mmd-moved", u.x !== 0 || u.y !== 0 || u.k !== 1), u.x === 0 && u.y === 0 && u.k === 1 ? io.delete(s) : io.set(s, u);
	}, f = (e, t, n) => {
		let r = Math.min(no, Math.max(to, u.k * e)), i = r / u.k;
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
	}, h = i ? "scroll" : "Ctrl + scroll", g = Fn();
	l("−", `Zoom out (${h})`, () => {
		let e = p();
		f(1 / ro, e.px, e.py);
	});
	let _ = l("100%", "Reset", m);
	_.classList.add("mmd-pct"), l("+", `Zoom in (${h})`, () => {
		let e = p();
		f(ro, e.px, e.py);
	}), l("⟲", "Reset", m), i ? l("✕", "Close (Esc or double-click)", _o) : l("⛶", "Full screen (or double-click)", () => go(e));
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
	let S = !i && Fn(), C = /* @__PURE__ */ new Map(), w = null, T = null, E = 0, ee = !1, te = (t) => {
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
				let { a: e, b: t } = D(), n = Math.min(no, Math.max(to, T.k * (Math.hypot(e.x - t.x, e.y - t.y) / T.d))), r = te({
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
			}, d(), yo(e < 0 ? 1 : -1));
		}
	};
	e.addEventListener("pointerup", O, b), e.addEventListener("pointercancel", O, b), S && e.addEventListener("click", (t) => {
		E > 8 || t.target.closest(".mmd-tools, a") || go(e);
	}, b), e.addEventListener("dblclick", (t) => {
		t.target.closest(".mmd-tools, .mmd-nav") || (i ? _o() : go(e));
	}, b), ao.set(e, () => y.abort());
}
function co(e, t, n) {
	let r = Number(/\bline (\d+)/i.exec(n)?.[1]) || 0;
	e.classList.add("mmd-failed");
	let i = document.createElement("div");
	i.className = "mermaid-error", i.dataset.testid = "mermaid-error";
	let a = document.createElement("div");
	a.className = "mmd-err-head";
	let o = document.createElement("span");
	o.textContent = "Mermaid error";
	let s = document.createElement("button");
	s.className = "mmd-err-copy", s.title = "Copy error and diagram source", s.innerHTML = Wa, s.onclick = async () => {
		try {
			await navigator.clipboard.writeText(`Mermaid error:\n${n}\n\n\`\`\`mermaid\n${t}\n\`\`\`\n`);
		} catch {
			return;
		}
		s.innerHTML = Ga, s.classList.add("copied"), setTimeout(() => {
			s.innerHTML = Wa, s.classList.remove("copied");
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
var lo = null, uo = null, fo = "", po = 0, mo = 0;
function ho(e) {
	return [...(e.closest("section.turn, .doc-body") ?? document).querySelectorAll(".mermaid-block:not(.mmd-full)")];
}
function go(e) {
	let t = e.dataset.source ?? "", n = Io(t);
	if (!n) return;
	let r = !lo;
	vo(!0), uo = e, fo = t;
	let i = document.createElement("div");
	i.className = "mmd-overlay", i.dataset.testid = "mmd-overlay";
	let a = document.createElement("div");
	a.className = "mermaid-block mmd-full", a.dataset.source = t, io.delete(`full:${t}`), so(a, t, n, { full: !0 }), i.append(a), i.addEventListener("click", (e) => {
		e.target === i && _o();
	}), r && (mo = window.scrollY, addEventListener("keydown", bo, !0)), hn().append(i), hn().classList.add("mmd-locked"), lo = i, $t(!0);
	let o = ho(e), s = o.indexOf(e);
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
				e.stopPropagation(), yo(r);
			}, i.addEventListener("pointerdown", (e) => e.stopPropagation()), i.addEventListener("dblclick", (e) => e.stopPropagation()), a.append(i);
		};
		e("prev", "‹", "Previous diagram (←)", -1), e("next", "›", "Next diagram (→)", 1);
	}
}
var _o = () => vo(!1);
function vo(e) {
	lo && (lo.remove(), lo = null, uo = null, e || (removeEventListener("keydown", bo, !0), hn().classList.remove("mmd-locked"), $t(!1), Math.abs(window.scrollY - mo) > 1 && window.scrollTo({
		top: mo,
		behavior: "instant"
	})));
}
async function yo(e) {
	if (!lo || !uo) return;
	let t = ++po, n = ho(uo.isConnected ? uo : document.body), r = n.indexOf(uo);
	for (r < 0 && (r = n.findIndex((e) => e.dataset.source === fo)), r += e; n[r]; r += e) {
		let e = await Fo(n[r]);
		if (t !== po || !lo) return;
		if (e) {
			go(n[r]);
			return;
		}
	}
}
function bo(e) {
	if (!(!lo || e.metaKey || e.ctrlKey || e.altKey)) {
		if (e.key === "Escape") _o();
		else if (e.key === "ArrowLeft") yo(-1);
		else if (e.key === "ArrowRight") yo(1);
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}
}
// src/web/diagrams/index.ts
var xo = /* @__PURE__ */ new Map(), So = /* @__PURE__ */ new WeakMap(), Co = (e, t) => `${e ? "d" : "l"}\n${t}`, wo = () => lr() === "dark", To, Eo = () => To ??= import("./assets/mermaid-engine-B3wUiEwb.js").then((e) => e.t), Do = Promise.resolve(), Oo = () => new Promise((e) => requestAnimationFrame(() => e()));
function ko(e) {
	let t = Do.then(e);
	return Do = t.then(Oo, Oo), t;
}
var Ao;
function jo(e, t) {
	Ao || (Ao = document.createElement("div"), Ao.setAttribute("aria-hidden", "true"), Ao.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none"), document.body.append(Ao), Ao.innerHTML = e;
	let n = Ao.querySelector("svg");
	n && eo(n, t);
	let r = Ao.innerHTML;
	return Ao.replaceChildren(), Ao.remove(), r;
}
var Mo = /* @__PURE__ */ new Map();
function No(e, t) {
	let n = Co(t, e), r = xo.get(n);
	if (r) return Promise.resolve(r);
	let i = Mo.get(n);
	return i || (i = ko(async () => {
		let r = xo.get(n);
		if (r) return r;
		let i;
		try {
			let { renderSvg: n } = await Eo();
			i = { svg: jo(await n(e, t), t) };
		} catch (e) {
			i = { error: String(e?.message ?? e) };
		}
		return xo.set(n, i), i;
	}).finally(() => Mo.delete(n)), Mo.set(n, i)), i;
}
function Po(e, t, n, r) {
	return t.shown = Co(r, t.source), oo(e), n.error === void 0 ? so(e, t.source, n.svg) : co(e, t.source, n.error), n.error === void 0;
}
function Fo(e) {
	let t = So.get(e);
	if (!t) return Promise.resolve(!1);
	let n = wo(), r = Co(n, t.source), i = xo.get(r);
	if (i) return t.shown !== r && Po(e, t, i, n), Promise.resolve(i.error === void 0);
	if (t.pending) return t.pending;
	let a = No(t.source, n).then((r) => (t.pending = null, !e.isConnected || wo() !== n ? r.error === void 0 : Po(e, t, r, n)));
	return t.pending = a, a;
}
var Io = (e) => xo.get(Co(wo(), e))?.svg, Lo;
function Ro() {
	return Lo || typeof IntersectionObserver > "u" ? Lo : Lo = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = So.get(e);
			!n || !e.isConnected ? Lo.unobserve(e) : (n.near = t.isIntersecting, n.near && n.shown !== Co(wo(), n.source) && Fo(e));
		}
	}, { rootMargin: "200% 0px" });
}
function zo(e) {
	let t = e.dataset.source ?? "", n = So.get(e);
	if (!n) {
		n = {
			source: t,
			shown: null,
			title: e.dataset.title,
			near: !1,
			pending: null
		}, So.set(e, n);
		let r = xo.get(Co(wo(), t));
		r && Po(e, n, r, wo()), Ro()?.observe(e);
	} else if (n.title !== e.dataset.title) {
		n.title = e.dataset.title;
		let t = n.shown === null ? void 0 : xo.get(n.shown);
		t && Po(e, n, t, n.shown.startsWith("d"));
	}
}
b(() => {
	T(k(lr, () => {
		_o(), document.querySelectorAll(".mermaid-block").forEach((e) => {
			let t = So.get(e);
			t?.near && t.shown !== Co(wo(), t.source) && Fo(e);
		});
	}, { defer: !0 }));
});
function Bo() {
	Lo?.disconnect(), Lo = void 0, _o();
}
// src/web/render/md.ts
var Vo, Ho = 1, Uo = /* @__PURE__ */ new Map();
function Wo() {
	if (Vo) return Vo;
	let e = new Worker(new URL(
		/* @vite-ignore */
		new URL("assets/md.worker-BvQVQRdT.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
	return e.onmessage = (e) => {
		let t = Uo.get(e.data.id);
		t && (Uo.delete(e.data.id), e.data.error ? t.reject(Error(e.data.error)) : t.resolve(e.data.blocks));
	}, e.onerror = (e) => {
		for (let t of Uo.values()) t.reject(Error(e.message || "markdown worker failed"));
		Uo.clear(), Vo = void 0;
	}, Vo = e, e;
}
function Go() {
	Vo?.terminate(), Vo = void 0;
	for (let e of Uo.values()) e.reject(/* @__PURE__ */ Error("markdown worker stopped"));
	Uo.clear();
}
function Ko(e, t = { demote: !1 }) {
	let n = Ho++;
	return new Promise((r, i) => {
		Uo.set(n, {
			resolve: r,
			reject: i
		});
		let a = {
			id: n,
			md: e,
			opts: t
		};
		Wo().postMessage(a);
	});
}
var qo = "data-key", Jo = /* @__PURE__ */ new Set(["heading"]);
function Yo(t) {
	return e.sanitize(t);
}
function Xo(e) {
	return e.querySelector("pre > code");
}
function Zo(t, n) {
	let r = t.createElement("div");
	return r.className = "md-block", r.setAttribute(qo, n.key), r.dataset.kind = n.kind, r.innerHTML = e.sanitize(n.html, n.kind === "mermaid" ? { SAFE_FOR_XML: !1 } : {}), Za(r), r;
}
function Qo(e, t, n, r) {
	let i = Xo(e);
	if (i) for (let e = n; e < r; e++) i.insertAdjacentHTML("beforeend", Yo(t[e]));
}
async function $o(e, t, n = 6) {
	let r = e.ownerDocument, i = /* @__PURE__ */ new Map();
	for (let t of Array.from(e.children)) {
		let e = t.getAttribute(qo);
		e !== null && i.set(e, t);
	}
	let a = new Set(t.map((e) => e.key));
	for (let [e, t] of i) a.has(e) || t.remove();
	let o = [], s = e.firstChild, c = performance.now();
	for (let a of t) {
		performance.now() - c > n && (await es(), c = performance.now());
		let t = i.get(a.key), l = !t;
		if (t ||= Zo(r, a), o.push(t), t === s ? s = s.nextSibling : e.insertBefore(t, s), l && a.more) {
			let e = 0;
			for (; e < a.more.length;) performance.now() - c > n && (await es(), c = performance.now()), Qo(t, a.more, e, e + 1), e++;
		}
	}
	return ns(e, o, t), o;
}
function es() {
	return new Promise((e) => requestAnimationFrame(() => e()));
}
function ts(e) {
	return Array.from(e.childNodes).filter((e) => !(e instanceof Element && e.classList.contains("anchor-link"))).map((e) => e.textContent ?? "").join("").trim();
}
function ns(e, t, n) {
	Xa(e, e.ownerDocument);
	let r = "";
	t.forEach((e, t) => {
		let i = n[t].kind;
		if (Jo.has(i)) {
			let t = e.querySelector("h1,h2,h3,h4,h5,h6");
			r = t ? ts(t) : "";
		} else if (i === "mermaid") {
			let t = e.querySelector(".mermaid-block");
			t && (r ? t.dataset.title = r : delete t.dataset.title, zo(t));
		}
	});
}
// src/web/conversation/Md.tsx
var rs = /*#__PURE__*/ R("<div>"), is = 300, as = /* @__PURE__ */ new Map();
function os(e) {
	let t = as.get(e);
	return t ? (as.delete(e), as.set(e, t), Promise.resolve(t)) : Ko(e, { demote: !0 }).then((t) => (as.set(e, t), as.size > is && as.delete(as.keys().next().value), t));
}
function ss(e) {
	let t, n = 0;
	return T(() => {
		let r = e.text, i = ++n;
		os(r).then(async (r) => {
			i === n && (await $o(t, r), i === n && e.onSettled?.());
		}, () => {
			i === n && (t.textContent = r, e.onSettled?.());
		});
	}), j(() => {
		n++;
	}), (() => {
		var n = rs(), r = t;
		return typeof r == "function" ? H(r, n) : t = n, w(() => Ye(n, `md ${e.class ?? ""}`)), n;
	})();
}
// src/web/conversation/ToolCalls.tsx
var cs = /*#__PURE__*/ R("<div class=call-part><div class=call-part-title>"), ls = /*#__PURE__*/ R("<div class=call-loading>Loading…"), us = /*#__PURE__*/ R("<div class=call-truncated data-testid=call-truncated>Showing the first <!> of <!>. <button type=button class=call-full data-testid=call-full>"), ds = /*#__PURE__*/ R("<div class=call-loading>(empty)"), fs = /*#__PURE__*/ R("<span class=call-status>"), ps = /*#__PURE__*/ R("<div class=call-loading data-testid=call-running>Running…"), ms = /*#__PURE__*/ R("<div class=call-body>"), hs = /*#__PURE__*/ R("<details data-testid=tool-call><summary><b></b> <span class=call-label>"), gs = /*#__PURE__*/ R("<span class=tg-failed data-testid=tg-failed> · <!> failed"), _s = /*#__PURE__*/ R("<div class=tool-calls>"), vs = /*#__PURE__*/ R("<details class=tool-group data-testid=tool-group><summary><span class=tg-count> tool call</span>: "), ys = /*#__PURE__*/ R("<span class=tg-running data-testid=tg-running> · running: "), bs = (e) => e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(1)} MB`;
function xs(e, t) {
	let n = Math.max(2, ...(e.match(/`+/g) ?? []).map((e) => e.length)), r = "`".repeat(n + 1);
	return `${r}${t}\n${e.replace(/\n$/, "")}\n${r}`;
}
var Ss = (e) => e.label.startsWith(e.name) ? e.label : `${e.name} ${e.label}`;
function Cs(e) {
	let t = ht(), [n, r] = S(!1), [i] = te(() => ({
		h: e.hash,
		f: n()
	}), (n) => ar(t, e.session, n.h, n.f).catch(() => ({
		text: "Could not load this.",
		truncated: null
	})));
	return (() => {
		var t = cs();
		return U(t.firstChild, () => e.title), U(t, P(I, {
			get when() {
				return i.latest;
			},
			get fallback() {
				return ls();
			},
			children: (t) => [P(I, {
				get when() {
					return t().text;
				},
				get fallback() {
					return ds();
				},
				get children() {
					return P(ss, { get text() {
						return xs(t().text, e.lang);
					} });
				}
			}), P(I, {
				get when() {
					return t().truncated !== null;
				},
				get children() {
					var e = us(), n = e.firstChild.nextSibling, a = n.nextSibling.nextSibling, o = a.nextSibling.nextSibling;
					return U(e, () => bs(new Blob([t().text]).size), n), U(e, () => bs(t().truncated), a), o.$$click = () => r(!0), U(o, () => i.loading ? "Loading…" : "Load full"), w(() => o.disabled = i.loading), e;
				}
			})]
		}), null), w(() => B(t, "data-testid", `call-${e.title.toLowerCase()}`)), t;
	})();
}
function ws(e) {
	let t = () => `c:${e.call.id}`, n = () => Jt(t()), r;
	return (() => {
		var i = hs(), a = i.firstChild, o = a.firstChild, s = o.nextSibling.nextSibling;
		i.addEventListener("toggle", () => Yt(t(), r.open));
		var c = r;
		return typeof c == "function" ? H(c, i) : r = i, U(o, () => e.call.name), U(s, (() => {
			var t = L(() => !!e.call.label.startsWith(e.call.name));
			return () => t() ? e.call.label.slice(e.call.name.length) : e.call.label;
		})()), U(a, P(I, {
			get when() {
				return e.call.status !== "done";
			},
			get children() {
				var t = fs();
				return U(t, () => e.call.status), t;
			}
		}), null), U(i, P(I, {
			get when() {
				return n();
			},
			get children() {
				var t = ms();
				return U(t, P(Cs, {
					get session() {
						return e.session;
					},
					title: "Input",
					get hash() {
						return e.call.inRef;
					},
					lang: "json"
				}), null), U(t, P(Fe, { get children() {
					return [P(Ie, {
						get when() {
							return e.call.outRef;
						},
						children: (t) => P(Cs, {
							get session() {
								return e.session;
							},
							title: "Output",
							get hash() {
								return t();
							},
							lang: "text"
						})
					}), P(Ie, {
						get when() {
							return e.call.status === "running";
						},
						get children() {
							return ps();
						}
					})];
				} }), null), t;
			}
		}), null), w((t) => {
			var r = `tool-call call-${e.call.status}`, a = n();
			return r !== t.e && Ye(i, t.e = r), a !== t.t && (i.open = t.t = a), t;
		}, {
			e: void 0,
			t: void 0
		}), i;
	})();
}
function Ts(e) {
	let t = () => `g:${e.calls[0]?.id ?? ""}`, n = () => Jt(t()), r = () => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.calls) t.set(n.name, (t.get(n.name) ?? 0) + 1);
		return [...t].map(([e, t]) => t > 1 ? `${e} ×${t}` : e).join(", ");
	}, i = () => e.calls.filter((e) => e.status === "failed").length, a = () => e.calls.findLast((e) => e.status === "running"), o;
	return (() => {
		var s = vs(), c = s.firstChild, l = c.firstChild, u = l.firstChild;
		l.nextSibling, s.addEventListener("toggle", () => Yt(t(), o.open));
		var d = o;
		return typeof d == "function" ? H(d, s) : o = s, U(l, () => e.calls.length, u), U(l, () => e.calls.length === 1 ? "" : "s", null), U(c, r, null), U(c, P(I, {
			get when() {
				return i() > 0;
			},
			get children() {
				var e = gs(), t = e.firstChild.nextSibling;
				return t.nextSibling, U(e, i, t), e;
			}
		}), null), U(c, P(I, {
			get when() {
				return a();
			},
			children: (e) => (() => {
				var t = ys();
				return t.firstChild, U(t, () => Ss(e()), null), t;
			})()
		}), null), U(s, P(I, {
			get when() {
				return n();
			},
			get children() {
				var t = _s();
				return U(t, P(F, {
					get each() {
						return e.calls;
					},
					children: (t) => P(ws, {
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
z(["click"]);
// src/web/conversation/TurnView.tsx
var Es = /*#__PURE__*/ R("<button type=button class=prompt-more data-testid=prompt-more>"), Ds = /*#__PURE__*/ R("<div class=user-prompt data-testid=user-prompt><div class=prompt-body>"), Os = /*#__PURE__*/ R("<div class=prompt-text>"), ks = /*#__PURE__*/ R("<div class=sticky-prompt data-testid=sticky-prompt title=\"Back to the start of this turn\"><span class=sp-n></span><span class=sp-text data-testid=sticky-text>"), As = /*#__PURE__*/ R("<div class=turn-skeleton aria-hidden=true><i></i><i></i><i style=width:60%>"), js = /*#__PURE__*/ R("<div class=turn-items>"), Ms = /*#__PURE__*/ R("<div class=assistant-msg>"), Ns = /* @__PURE__ */ new Set();
function Ps(e) {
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
function Fs(e) {
	let [t, n] = S(null), [r, i] = S(Ns.has(e.n)), a, o = 0, s = !1, c = () => {
		cancelAnimationFrame(o), o = requestAnimationFrame(() => {
			s = !0, n(Ps(a));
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
		t ? Ns.add(e.n) : Ns.delete(e.n), i(t);
	};
	return (() => {
		var n = Ds(), i = n.firstChild, o = a;
		return typeof o == "function" ? H(o, i) : a = i, U(i, P(I, {
			get when() {
				return e.turn;
			},
			get fallback() {
				return (() => {
					var t = Os();
					return U(t, () => e.entry.prompt), t;
				})();
			},
			children: (e) => P(ss, {
				class: "prompt-text",
				get text() {
					return e().prompt;
				},
				onSettled: l
			})
		})), U(n, P(I, {
			get when() {
				return t() !== null;
			},
			get children() {
				var e = Es();
				return e.$$click = u, U(e, () => r() ? "Show less" : "Read more"), w(() => B(e, "aria-expanded", r())), e;
			}
		}), null), w((e) => {
			var a = !(t() === null || r()), o = t() !== null, s = t() === null ? void 0 : `${t()}px`;
			return a !== e.e && n.classList.toggle("collapsed", e.e = a), o !== e.t && n.classList.toggle("expandable", e.t = o), s !== e.a && Qe(i, "--prompt-cut", e.a = s), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), n;
	})();
}
function Is(e) {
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
			var t = ks(), n = t.firstChild, r = n.nextSibling;
			return V(t, "click", e.onBar, !0), U(n, () => e.entry.n), U(r, () => e.entry.prompt), t;
		})(),
		P(Fs, {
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
			var t = js();
			return U(t, P(I, {
				get when() {
					return !n();
				},
				get children() {
					var e = As();
					return e.firstChild.nextSibling.nextSibling, e;
				}
			}), null), U(t, P(Pe, {
				get each() {
					return n()?.items ?? [];
				},
				children: (t) => P(Fe, { get children() {
					return [P(Ie, {
						get when() {
							return t().kind === "text";
						},
						get children() {
							var e = Ms();
							return U(e, P(ss, {
								get text() {
									return t().md;
								},
								get onSettled() {
									return c();
								}
							})), e;
						}
					}), P(Ie, {
						get when() {
							return t().kind === "tools";
						},
						get children() {
							return P(Ts, {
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
z(["click"]);
// src/web/conversation/ConversationList.tsx
var Ls = /*#__PURE__*/ R("<section class=turn data-testid=turn><div class=turn-sentinel aria-hidden=true>"), Rs = /*#__PURE__*/ R("<button type=button class=new-pill data-testid=new-pill>"), zs = /*#__PURE__*/ R("<div class=turn-counter data-testid=turn-counter aria-live=off>Turn <!> / "), Bs = /*#__PURE__*/ R("<div class=status-msg>No messages yet."), Vs = /*#__PURE__*/ R("<main id=content data-testid=conversation>"), Hs = /*#__PURE__*/ R("<div class=status-msg>");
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
		var n = Ls(), o = n.firstChild, d = s;
		typeof d == "function" ? H(d, n) : s = n, B(n, "data-n", l);
		var f = c;
		return typeof f == "function" ? H(f, o) : c = o, U(n, P(I, {
			get when() {
				return t();
			},
			get children() {
				return P(Is, {
					get session() {
						return e.session;
					},
					get entry() {
						return e.entry;
					},
					onReady: () => i(!0),
					onBar: () => Cn(l, { align: "start" })
				});
			}
		}), null), w((i) => {
			var o = t(), s = t() ? "mounted" : "standin", c = t() && r(), l = !!e.entry.failed, d = t() ? void 0 : `${a()}px`, f = t() && !r() ? `${a()}px` : void 0, p = u() ? `${u()}px` : void 0;
			return o !== i.e && B(n, "data-mounted", i.e = o), s !== i.t && B(n, "data-state", i.t = s), c !== i.a && B(n, "data-ready", i.a = c), l !== i.o && n.classList.toggle("failed", i.o = l), d !== i.i && Qe(n, "height", i.i = d), f !== i.n && Qe(n, "min-height", i.n = f), p !== i.s && Qe(n, "--ih", i.s = p), i;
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
	let e = Mn(), t = () => !G() && (un() > 0 || e() === "phone");
	return (() => {
		var e = Rs();
		return e.$$click = () => wn(), U(e, P(I, {
			get when() {
				return un() > 0;
			},
			fallback: "↓ Follow",
			get children() {
				return [
					"↓ ",
					L(() => un()),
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
function Gs() {
	return (() => {
		var e = zs(), t = e.firstChild.nextSibling;
		return t.nextSibling, U(e, K, t), U(e, cn, null), w(() => e.classList.toggle("shown", cn() > 0)), e;
	})();
}
function Ks(e) {
	let t = Nr(e.session);
	return j(() => t.dispose()), A(() => queueMicrotask(() => t.start())), e.session.onActivity((e) => {
		!G() && e.added > 0 && dn((t) => t + e.added);
	}), T(k(G, () => t.scheduleHash(), { defer: !0 })), T(() => {
		document.documentElement.dataset.currentTurn = String(K());
	}), window.__list = { ctrl: t }, [P(F, {
		get each() {
			return e.turns;
		},
		children: (n) => P(Us, {
			entry: n,
			ctrl: t,
			get session() {
				return e.session;
			}
		})
	}), P(I, {
		get when() {
			return e.turns.length === 0;
		},
		get children() {
			return Bs();
		}
	})];
}
function qs(e) {
	return [
		(() => {
			var t = Vs();
			return U(t, P(I, {
				get when() {
					return e.session.state.index;
				},
				get fallback() {
					return (() => {
						var t = Hs();
						return U(t, () => e.session.state.status === "missing" ? "No such conversation yet. Waiting for it…" : "Loading…"), t;
					})();
				},
				children: (t) => P(Js, {
					get session() {
						return e.session;
					},
					count: () => t().turns.length,
					turns: () => t().turns
				})
			})), t;
		})(),
		P(Ws, {}),
		P(Gs, {})
	];
}
function Js(e) {
	return P(I, {
		get when() {
			return e.count() > 0;
		},
		get fallback() {
			return Bs();
		},
		get children() {
			return P(Ks, {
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
var Ys = /*#__PURE__*/ R("<aside class=turns-panel data-testid=turns-panel aria-label=Turns><ol>"), Xs = /*#__PURE__*/ R("<li data-testid=turns-item><button type=button><span class=tp-n></span><span class=tp-text>");
function Zs(e) {
	let t;
	return T(k([K, Ht], ([e, n]) => {
		if (!n) return;
		let r = t?.querySelector(`[data-n="${e}"]`);
		if (!r) return;
		let i = t.parentElement, a = r.offsetTop;
		a < i.scrollTop + 8 ? i.scrollTop = Math.max(0, a - 8) : a + r.offsetHeight > i.scrollTop + i.clientHeight - 8 && (i.scrollTop = a + r.offsetHeight - i.clientHeight + 8);
	})), P(I, {
		get when() {
			return Ht();
		},
		get children() {
			var n = Ys(), r = n.firstChild, i = t;
			return typeof i == "function" ? H(i, r) : t = r, U(r, P(F, {
				get each() {
					return e.session.state.index?.turns ?? [];
				},
				children: (e) => (() => {
					var t = Xs(), n = t.firstChild, r = n.firstChild, i = r.nextSibling;
					return n.$$click = () => {
						Cn(e.n, { align: "start" }), Fn() && Ut(!1);
					}, U(r, () => e.n), U(i, () => e.prompt), w((r) => {
						var i = e.n, a = K() === e.n, o = !!e.failed, s = e.prompt;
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
var Qs = /*#__PURE__*/ R("<svg class=chip-icon width=15 height=15 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>"), $s = /*#__PURE__*/ R("<svg><path d=\"m5 7 5 5-5 5\"></svg>", !1, !0, !1), ec = /*#__PURE__*/ R("<svg><path d=\"M13 17h6\"></svg>", !1, !0, !1), tc = /*#__PURE__*/ R("<svg><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z\"></svg>", !1, !0, !1), nc = /*#__PURE__*/ R("<svg><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z\"></svg>", !1, !0, !1), rc = /*#__PURE__*/ R("<svg><path d=\"m8 8-4 4 4 4\"></svg>", !1, !0, !1), ic = /*#__PURE__*/ R("<svg><path d=\"m16 8 4 4-4 4\"></svg>", !1, !0, !1), ac = /*#__PURE__*/ R("<svg><path d=\"m13.5 5-3 14\"></svg>", !1, !0, !1), oc = /*#__PURE__*/ R("<svg><rect x=3 y=3 width=7 height=5 rx=1></svg>", !1, !0, !1), sc = /*#__PURE__*/ R("<svg><rect x=14 y=16 width=7 height=5 rx=1></svg>", !1, !0, !1), cc = /*#__PURE__*/ R("<svg><path d=\"M6.5 8v4.5h11V16\"></svg>", !1, !0, !1), lc = /*#__PURE__*/ R("<div id=searchBar data-testid=search-bar role=search><div class=search-row><div class=search-field><input type=search data-testid=search-input autocomplete=off aria-label=Search><span class=search-count data-testid=search-count></span></div><button class=btn title=\"Previous match (Shift+Enter)\"data-testid=search-prev>↑</button><button class=btn title=\"Next match (Enter)\"data-testid=search-next>↓</button><button class=btn title=\"Close (Esc)\"data-testid=search-close>✕</button></div><div class=search-section><span class=search-heading>Scope</span><label class=search-switch data-tip><span class=\"sw-side sw-off\">This turn</span><input type=checkbox data-testid=search-scope><span class=sw-track><span class=sw-knob></span></span><span class=\"sw-side sw-on\">All turns</span><kbd>⌥A</kbd></label></div><div class=search-section><span class=search-heading>Search in</span><div class=search-chips>"), uc = /*#__PURE__*/ R("<label class=search-chip data-tip><input type=checkbox><span></span><kbd>⌥"), dc = /*#__PURE__*/ R("<div class=search-tip data-testid=search-tip><div class=tip-text><strong></strong></div><div class=tip-demo aria-hidden=true><div class=\"demo-turn demo-cur\"><div class=demo-prompt data-part=prompts>&gt; why does the build fail?</div><div class=demo-reply data-part=responses><i></i>The lockfile is out of date.</div><div class=demo-tool data-part=tools>🔧 Bash — npm ci</div><div class=demo-code data-part=code><b>npm</b> install --save-dev</div><div class=demo-diagram data-part=diagrams><span>lock</span><em></em><span>build</span></div></div><div class=\"demo-turn demo-other\"><div></div><div></div><div></div></div><div class=\"demo-turn demo-other\"><div></div><div>"), fc = (e) => (() => {
	var t = Qs();
	return U(t, e), t;
})(), pc = [
	{
		kind: "prompts",
		label: "Prompts",
		key: "P",
		code: "KeyP",
		tip: "What you typed, from the purple blocks marked with “>”.",
		icon: () => fc([$s(), ec()])
	},
	{
		kind: "responses",
		label: "Responses",
		key: "R",
		code: "KeyR",
		tip: "Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.",
		icon: () => fc(tc())
	},
	{
		kind: "tools",
		label: "Tools",
		key: "T",
		code: "KeyT",
		tip: "Tool calls: the name and summary line, the input and the output. A call with a match opens.",
		icon: () => fc(nc())
	},
	{
		kind: "code",
		label: "Code",
		key: "C",
		code: "KeyC",
		tip: "Fenced code blocks in prompts and replies. Inline code counts as text.",
		icon: () => fc([
			rc(),
			ic(),
			ac()
		])
	},
	{
		kind: "diagrams",
		label: "Diagrams",
		key: "D",
		code: "KeyD",
		tip: "Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.",
		icon: () => fc([
			oc(),
			sc(),
			cc()
		])
	}
], mc = "Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.";
function hc() {
	let e, [t, n] = S(null);
	T(k(ui, () => queueMicrotask(() => {
		e?.focus(), e?.select();
	}), { defer: !0 })), T(k(rn, (t) => {
		t || (e?.blur(), n(null));
	}, { defer: !0 }));
	let r = (e) => n({
		title: e.label,
		text: e.tip,
		focus: e.kind
	}), i = () => n({
		title: ii() === "all" ? "Scope: all turns" : "Scope: this turn",
		text: mc,
		focus: ii() === "all" ? "all" : "this"
	}), a = (e) => {
		if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), hi();
		else if (e.altKey && !e.ctrlKey && !e.metaKey) {
			if (e.code === "KeyA") {
				e.preventDefault(), fi(ii() === "all" ? "turn" : "all");
				return;
			}
			let t = pc.find((t) => t.code === e.code);
			t && (e.preventDefault(), pi(t.kind));
		}
	}, o = () => {
		let e = ci();
		return ni().trim() ? e.error ? "search failed" : e.busy && e.total === 0 ? "…" : e.total === 0 ? "0/0" : `${e.cur || "–"}/${e.total}` : "";
	};
	return P(I, {
		get when() {
			return rn();
		},
		get children() {
			var s = lc(), c = s.firstChild, l = c.firstChild, u = l.firstChild, d = u.nextSibling, f = l.nextSibling, p = f.nextSibling, m = p.nextSibling, h = c.nextSibling, g = h.firstChild.nextSibling, _ = g.firstChild.nextSibling, v = h.nextSibling.firstChild.nextSibling;
			s.$$focusout = (e) => {
				e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget) || n(null);
			}, s.addEventListener("mouseleave", () => {
				document.querySelector("#searchBar [data-tip]:focus-within") || n(null);
			}), s.$$keydown = a, U(l, P(Ta, { size: 14 }), u), u.$$keydown = (e) => {
				e.key === "Enter" && (e.preventDefault(), Wi(e.shiftKey ? -1 : 1));
			}, u.$$input = (e) => ri(e.currentTarget.value);
			var y = e;
			return typeof y == "function" ? H(y, u) : e = u, U(d, o), f.$$click = () => void Wi(-1), p.$$click = () => void Wi(1), V(m, "click", hi, !0), g.$$focusin = i, g.addEventListener("mouseenter", i), _.addEventListener("change", (e) => {
				fi(e.currentTarget.checked ? "all" : "turn"), i();
			}), U(v, P(F, {
				each: pc,
				children: (e) => (() => {
					var t = uc(), n = t.firstChild, i = n.nextSibling, a = i.nextSibling;
					return a.firstChild, t.$$focusin = () => r(e), t.addEventListener("mouseenter", () => r(e)), n.addEventListener("change", () => {
						pi(e.kind), r(e);
					}), U(t, () => e.icon(), i), U(i, () => e.label), U(a, () => e.key, null), w(() => B(n, "data-testid", `search-kind-${e.kind}`)), w(() => n.checked = oi()[e.kind]), t;
				})()
			})), U(s, P(I, {
				get when() {
					return t();
				},
				children: (e) => (() => {
					var t = dc(), n = t.firstChild, r = n.firstChild, i = n.nextSibling;
					return U(r, () => e().title), U(n, () => e().text, null), w(() => B(i, "data-focus", e().focus)), t;
				})()
			}), null), w((e) => {
				var t = ii() === "all" ? "Search all turns…" : "Search this turn…", n = ci().turns ? `${ci().turns} turn${ci().turns === 1 ? "" : "s"} with matches` : "";
				return t !== e.e && B(u, "placeholder", e.e = t), n !== e.t && B(d, "title", e.t = n), e;
			}, {
				e: void 0,
				t: void 0
			}), w(() => u.value = ni()), w(() => _.checked = ii() === "all"), s;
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
// src/web/conversation/draft.ts
var [X, gc] = S(""), [_c, vc] = S(!1), [yc, bc] = S(!1), [xc, Sc] = S(null), [Cc, wc] = S(null), [Tc, Ec] = S(!1), Dc, Oc, kc = 0, Ac = "", jc = null, Mc, Nc = (e) => {
	Mc = e;
}, Pc = (e, t = {}) => Oc.fetch(e, {
	...t,
	headers: t.body ? { "content-type": "application/json" } : {}
}), Fc = () => !Rc() && !!Dc?.state.prompt?.reachable, Ic = () => !!Dc?.state.prompt?.ops.steer;
function Lc(e, t) {
	Dc = e, Oc = t, e.onDraft((e) => {
		zc(!1), xc() || jc !== null || (_c() ? e.rev <= kc || (e.text === X() ? (kc = e.rev, Ac = e.text, bc(!1)) : bc(!0)) : e.rev >= kc && D(() => {
			kc = e.rev, Ac = e.text, gc(e.text), bc(!1);
		}));
	});
}
var [Rc, zc] = S(!1);
function Bc(e) {
	return e === 404 && (zc(!0), !0);
}
async function Vc() {
	if (!Dc) return;
	let e;
	try {
		e = await Pc("draft");
	} catch {
		return;
	}
	if (!e.ok) {
		Bc(e.status);
		return;
	}
	let t = await e.json();
	xc() || D(() => {
		X() === Ac ? (kc = t.rev, Ac = t.text, gc(t.text), bc(!1)) : t.text === Ac ? kc = t.rev : bc(!0);
	});
}
async function Hc(e = !1) {
	if (!Dc || Tc() || xc() && !e) return;
	let t = e ? xc().mine : X();
	if (e || t !== Ac && jc !== t) {
		jc = t;
		try {
			let n = await Pc("draft", {
				method: "POST",
				keepalive: !0,
				body: JSON.stringify({
					text: t,
					base: e ? xc().rev : kc,
					...e ? { force: !0 } : {}
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				kc = r.rev, Ac = t, gc(t), Sc(null), bc(!1), wc(null);
			}) : n.status === 409 ? D(() => {
				gc(t), Sc({
					mine: t,
					theirs: r.text ?? "",
					rev: r.rev
				}), bc(!1);
			}) : Bc(n.status) || wc(`Could not save the draft (${r.message ?? n.status}).`);
		} catch {
			wc("Could not save the draft: the viewer is not reachable.");
		} finally {
			jc = null;
		}
	}
}
var Uc = () => Hc(!0);
function Wc() {
	let e = xc();
	e && D(() => {
		kc = e.rev, Ac = e.theirs, gc(e.theirs), Sc(null), bc(!1);
	});
}
var Gc = {
	unsupported: "The agent cannot do that",
	not_applied: "The agent did not take it (a dialog may be open, or its box is busy)",
	expired: "The agent did not answer in time",
	unavailable: "The agent is not reachable",
	unknown_agent: "No agent is linked to this session",
	bad_request: "Nothing to send"
};
async function Kc(e) {
	if (!Dc || Tc() || e === "steer" && !Ic()) return;
	let t = X();
	if (t.trim()) {
		Ec(!0), wc(null);
		try {
			let n = await Pc("submit", {
				method: "POST",
				body: JSON.stringify({
					text: t,
					mode: e
				})
			}), r = await n.json().catch(() => ({}));
			n.ok ? D(() => {
				kc = r.rev ?? kc, Ac = r.text ?? "", gc(Ac), Sc(null), bc(!1);
			}) : wc(`${Gc[r.error] ?? `Failed (${n.status})`}${r.message ? `: ${r.message}` : ""}`);
		} catch {
			wc("Could not send: the viewer is not reachable.");
		} finally {
			Ec(!1);
		}
	}
}
function qc() {
	Mc?.focus();
}
function Jc() {
	let e = () => !!Mc && document.activeElement === Mc, t = () => {
		e() && (document.hidden ? Hc() : Vc());
	}, n = () => {
		e() && Hc();
	}, r = () => {
		e() && Vc();
	};
	return document.addEventListener("visibilitychange", t), window.addEventListener("blur", n), window.addEventListener("focus", r), () => {
		document.removeEventListener("visibilitychange", t), window.removeEventListener("blur", n), window.removeEventListener("focus", r);
	};
}
function Yc() {
	D(() => {
		gc(""), vc(!1), bc(!1), Sc(null), wc(null), Ec(!1), zc(!1);
	}), Dc = void 0, Oc = void 0, Mc = void 0, kc = 0, Ac = "", jc = null;
}
// src/web/conversation/asks/state.ts
var [Xc, Zc] = S(!1), [Qc, $c] = S(null), [el, tl] = S(!1), [nl, rl] = S(null), [il, al] = S(null), [ol, sl] = S(/* @__PURE__ */ new Set()), [cl, ll] = S(), ul, dl = "desktop", fl = /* @__PURE__ */ new Map(), pl = 1500, Z = () => (cl()?.state.asks ?? []).filter((e) => !ol().has(e.id)), ml = () => {
	let e = Z();
	return e.find((e) => e.id === il()) ?? e[0];
}, hl = () => ({
	i: Math.max(0, Z().findIndex((e) => e.id === ml()?.id)),
	n: Z().length
});
function gl() {
	Z().length && (rl(null), Zc(!0));
}
function _l(e) {
	return Z().some((t) => t.id === e) ? (al(e), gl(), !0) : !1;
}
function vl() {
	Zc(!1), $c(null), rl(null);
}
function yl(e) {
	let t = Z(), n = t[(t.findIndex((e) => e.id === ml()?.id) + e + t.length) % t.length];
	n && (al(n.id), rl(null));
}
var bl = {
	terminal: "computer",
	phone: "phone",
	desktop: "page"
};
function xl(e) {
	return /cancel|interrupt/i.test(e.outcome ?? "") ? "This ask was cancelled" : /session|end/i.test(e.outcome ?? "") ? "The session ended" : `Answered on the ${bl[e.by]}`;
}
function Sl(e, t, n = "desktop") {
	ll(e), dl = n, ul = t, T(() => {
		for (let t of e.state.asks) fl.set(t.id, t);
	});
	let r = e.onAskDone((e) => {
		let t = Xc() && ml()?.id === e.id ? fl.get(e.id) : void 0;
		fl.delete(e.id), t && e.by !== dl ? ($c({
			ask: t,
			note: xl(e)
		}), setTimeout(() => {
			Qc()?.ask.id === e.id && ($c(null), Z().length || Zc(!1));
		}, pl)) : Z().length || Zc(!1);
	});
	return () => {
		r(), ll(void 0), ul = void 0, fl.clear(), Zc(!1), $c(null), sl(/* @__PURE__ */ new Set()), al(null);
	};
}
var Cl = {
	409: "Already answered elsewhere.",
	410: "This ask is closed.",
	503: "The agent is not listening for an answer. Try again, or answer on the computer.",
	400: "The answer was not accepted."
};
async function wl(e, t) {
	if (ul && !el()) {
		tl(!0), rl(null);
		try {
			let n = await ul.fetch(`asks/${encodeURIComponent(e.id)}/answer`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					answer: t,
					from: dl
				})
			});
			n.ok ? (sl(/* @__PURE__ */ new Set([...ol(), e.id])), Z().length === 0 ? vl() : rl(null)) : rl(Cl[n.status] ?? `Failed (${n.status}).`);
		} catch {
			rl("Could not send: the viewer is not reachable.");
		} finally {
			tl(!1);
		}
	}
}
// src/web/conversation/steps.ts
var Tl = {
	code: ".user-prompt .code-wrap, .assistant-msg .code-wrap",
	diagram: ".user-prompt .mermaid-block, .assistant-msg .mermaid-block"
}, El = (e, t) => (t === "code" ? e?.counts.code : e?.counts.diagrams) ?? 0, Dl = 0, Ol = null;
function kl() {
	Dl++, Ol = null;
}
var Al = (e, t) => [...e.querySelectorAll(Tl[t])], jl = (e) => !!e && e.dataset.ready === "true";
function Ml(e, t, n) {
	Ol = e;
	let r = () => {
		let t = e.getBoundingClientRect().top - n;
		return Math.abs(t) < 2 ? !1 : (Dn(), window.scrollBy({
			top: t,
			behavior: "instant"
		}), !0);
	};
	r();
	let i = 0, a = () => {
		t !== Dl || !e.isConnected || i++ >= 4 || r() && setTimeout(a, 120);
	};
	setTimeout(a, 120);
}
async function Nl(e, t, n) {
	let r = ++Dl, i = Lr() + 6, a = On();
	if (!a) return;
	let o = Math.min(Math.max(1, K() || 1), a), s = (e) => Rr(e)?.getBoundingClientRect().top ?? 1e400;
	for (; o < a && s(o + 1) <= i;) o++;
	for (; o > 1 && s(o) > i;) o--;
	let c = Rr(o);
	if (c && c.dataset.mounted === "true" && !jl(c) && await zr(() => jl(c), 3e3, () => r !== Dl), r === Dl) {
		if (jl(c)) {
			let e = Al(c, t), a = n > 0 ? e.find((e) => e !== Ol && e.getBoundingClientRect().top > i + 2) : e.findLast((e) => e !== Ol && e.getBoundingClientRect().top < i - 2);
			if (a) return Ml(a, r, i);
		}
		for (let s = o + n; s >= 1 && s <= a; s += n) {
			let a = El(e[s - 1], t);
			if (a === 0) continue;
			Cn(s, { align: "start" });
			let o = await zr(() => {
				let e = Rr(s);
				return jl(e) && Al(e, t).length >= a ? e : null;
			}, 6e3, () => r !== Dl);
			if (r !== Dl) return;
			let c = o ?? Rr(s), l = c ? Al(c, t) : [];
			if (l.length) return Ml(n > 0 ? l[0] : l.at(-1), r, i);
		}
	}
}
// src/web/conversation/keys.ts
var Pl = 1700, Fl = 2400, Il = 84, Ll = 0, Rl = !1, zl = 0, Bl = 0, Vl = null, Hl = 0, Ul = 0, Wl = 0, Gl = [], Kl = () => document.documentElement.scrollHeight - window.innerHeight;
function ql(e) {
	let t = e + Hl, n = Math.round(t);
	Hl = t - n, n !== 0 && (Dn(), window.scrollBy({
		top: n,
		behavior: "instant"
	}));
}
function Jl(e) {
	Ul = 0;
	let t = Math.min(.05, Math.max(.001, (e - Wl) / 1e3));
	if (Wl = e, Ll) {
		zl = Math.min(Pl, zl + Fl * t);
		let e = zl * t;
		Rl || (e = Math.min(e, Bl)), Bl = Math.max(0, Bl - e), ql(Ll * e), !Rl && Bl <= 0 && (Ll = 0, zl = 0);
	}
	if (Vl !== null) {
		let e = Vl - window.scrollY;
		ql(Math.abs(e) < 1.5 ? e : e * (1 - Math.exp(-t * 14))), Math.abs(Vl - window.scrollY) < 1 && (Vl = null);
	}
	(Ll || Vl !== null) && (Ul = requestAnimationFrame(Jl));
}
function Yl() {
	Ul ||= (Wl = performance.now(), requestAnimationFrame(Jl));
}
function Xl() {
	Ll = 0, Rl = !1, zl = 0, Bl = 0, Vl = null, Hl = 0, Gl.length = 0, cancelAnimationFrame(Ul), Ul = 0;
}
function Zl(e, t) {
	Gl.includes(e) || Gl.push(e), Ll === t && Rl || (zl = 0, Hl = 0), Ll = t, Rl = !0, Bl = Il, Vl = null, Yl();
}
function Ql(e) {
	let t = Gl.indexOf(e);
	if (t < 0) return;
	Gl.splice(t, 1);
	let n = Gl.at(-1);
	n ? Ll = n === "j" ? 1 : -1 : Rl = !1;
}
function $l(e) {
	Ll = 0, Rl = !1, Vl = Math.min(Math.max(0, (Vl ?? window.scrollY) + e), Math.max(0, Kl())), Yl();
}
function eu() {
	let e = K();
	e && ((Rr(e)?.getBoundingClientRect().top ?? 0) < Fr() + 6 - 4 ? Cn(e, { align: "start" }) : e > 1 && Cn(e - 1, { align: "start" }));
}
function tu() {
	let e = K();
	e && (e >= On() ? wn() : Cn(e + 1, { align: "start" }));
}
var nu = (e) => e instanceof HTMLElement ? e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "SELECT" ? !0 : e.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset)$/.test(e.type) : !1, ru = (e) => e instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(e.tagName) || e.tagName === "INPUT" && /^(checkbox|radio)$/.test(e.type));
function iu(e) {
	let t = (t) => {
		if (t.isComposing || Qt() || Xc()) return;
		if (q()) {
			if (t.ctrlKey || t.metaKey || t.altKey || nu(t.target)) return;
			t.key === "w" && !t.repeat ? (t.preventDefault(), br()) : t.key === "F" && !t.repeat && (t.preventDefault(), nn());
			return;
		}
		if ((t.ctrlKey || t.metaKey) && !t.altKey && !t.shiftKey && t.key.toLowerCase() === "f") {
			t.preventDefault(), mi();
			return;
		}
		if (t.ctrlKey || t.metaKey || t.altKey || nu(t.target) || t.key === " " && ru(t.target)) return;
		let n = !t.repeat, r = () => t.preventDefault(), i = t.key;
		if (i !== "Shift" && i !== "CapsLock") switch ("[]{}".includes(i) && i.length === 1 || kl(), i) {
			case "h":
			case "ArrowLeft":
				r(), Xl(), eu();
				break;
			case "l":
			case "ArrowRight":
				r(), Xl(), tu();
				break;
			case "j":
				r(), Zl("j", 1);
				break;
			case "k":
				r(), Zl("k", -1);
				break;
			case "d":
				r(), $l(window.innerHeight / 2);
				break;
			case "u":
				r(), $l(-window.innerHeight / 2);
				break;
			case " ": {
				r();
				let e = Math.max(80, window.innerHeight - Lr() - 24);
				$l(t.shiftKey ? -e : e);
				break;
			}
			case "g":
				n && (r(), Xl(), Cn(1, { align: "start" }));
				break;
			case "G":
				n && (r(), Xl(), wn());
				break;
			case "t":
				n && (r(), Ut(!Ht()));
				break;
			case "f":
				n && (r(), Xl(), En());
				break;
			case "e":
				n && (r(), Zt());
				break;
			case "w":
				n && (r(), br());
				break;
			case "F":
				n && (r(), nn());
				break;
			case "H":
				n && (r(), wr());
				break;
			case "a":
				n && Z().length && (r(), gl());
				break;
			case "i":
				n && (r(), qc());
				break;
			case "/":
				n && (r(), mi());
				break;
			case "r":
				n && (r(), location.reload());
				break;
			case "]":
				r(), n && Nl(e.state.index?.turns ?? [], "code", 1);
				break;
			case "[":
				r(), n && Nl(e.state.index?.turns ?? [], "code", -1);
				break;
			case "}":
				r(), n && Nl(e.state.index?.turns ?? [], "diagram", 1);
				break;
			case "{":
				r(), n && Nl(e.state.index?.turns ?? [], "diagram", -1);
				break;
			case "Escape": rn() && (r(), hi());
		}
	}, n = (e) => {
		(e.key === "j" || e.key === "k") && Ql(e.key);
	}, r = () => {
		Vl = null, kl();
	};
	return window.addEventListener("keydown", t), window.addEventListener("keyup", n), window.addEventListener("blur", Xl), window.addEventListener("wheel", r, { passive: !0 }), window.addEventListener("touchstart", r, { passive: !0 }), document.addEventListener("visibilitychange", Xl), () => {
		Xl(), window.removeEventListener("keydown", t), window.removeEventListener("keyup", n), window.removeEventListener("blur", Xl), window.removeEventListener("wheel", r), window.removeEventListener("touchstart", r), document.removeEventListener("visibilitychange", Xl);
	};
}
// src/web/conversation/Composer.tsx
var au = /*#__PURE__*/ R("<div class=composer-note data-testid=composer-elsewhere>Changed elsewhere. Your text is kept; saving will ask which to keep."), ou = /*#__PURE__*/ R("<div class=\"composer-note err\"role=alert data-testid=composer-error>"), su = /*#__PURE__*/ R("<div class=composer-conflict role=alert data-testid=composer-conflict><div class=cc-head>The draft changed elsewhere while you edited. Nothing was overwritten.</div><div class=cc-cols><div><div class=cc-label>Yours</div><pre data-testid=conflict-mine></pre></div><div><div class=cc-label>Theirs</div><pre data-testid=conflict-theirs></pre></div></div><div class=cc-actions><button type=button class=\"btn btn-text\"data-testid=keep-mine>Keep mine</button><button type=button class=\"btn btn-text\"data-testid=take-theirs>Take theirs"), cu = /*#__PURE__*/ R("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer title=\"Steer the running turn (Alt+Enter)\">Steer"), lu = /*#__PURE__*/ R("<div class=composer data-testid=composer><textarea data-testid=composer-input rows=1 placeholder=\"Write the next prompt (i)\"aria-label=\"Next prompt\"></textarea><div class=composer-row><div class=composer-hint data-testid=composer-hint></div><button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>Send"), uu = /*#__PURE__*/ R("<span class=composer-flag aria-hidden=true>!"), du = /*#__PURE__*/ R("<div class=\"composer composer-bar\"data-testid=composer><button type=button class=composer-open data-testid=composer-open>"), fu = /*#__PURE__*/ R("<span class=composer-ph>Write the next prompt"), pu = /*#__PURE__*/ R("<button type=button class=\"btn btn-text composer-btn\"data-testid=composer-steer>Steer"), mu = /*#__PURE__*/ R("<div class=\"sheet composer-sheet\"data-testid=composer-sheet role=dialog aria-modal=true aria-label=\"Next prompt\"><div class=sheet-head><span class=sheet-title>Next prompt</span><button type=button class=\"btn btn-text\"data-testid=composer-done>Done</button></div><textarea class=sheet-text data-testid=composer-input placeholder=\"Write the next prompt\"aria-label=\"Next prompt\"></textarea><div class=composer-row><button type=button class=\"btn btn-text composer-btn primary\"data-testid=composer-send>Send"), hu = /Mac|iPhone|iPad/.test(navigator.platform);
function gu(e) {
	Lc(e.session, ht());
	let t = Mn();
	return P(I, {
		get when() {
			return Fc();
		},
		get children() {
			return P(I, {
				get when() {
					return t() === "phone";
				},
				get fallback() {
					return P(vu, {});
				},
				get children() {
					return P(yu, {});
				}
			});
		}
	});
}
function _u() {
	return [
		P(I, {
			get when() {
				return xc();
			},
			children: (e) => (() => {
				var t = su(), n = t.firstChild.nextSibling, r = n.firstChild, i = r.firstChild.nextSibling, a = r.nextSibling.firstChild.nextSibling, o = n.nextSibling.firstChild, s = o.nextSibling;
				return U(i, () => e().mine), U(a, () => e().theirs), o.$$click = () => void Uc(), V(s, "click", Wc, !0), t;
			})()
		}),
		P(I, {
			get when() {
				return L(() => !!yc())() && !xc();
			},
			get children() {
				return au();
			}
		}),
		P(I, {
			get when() {
				return Cc();
			},
			get children() {
				var e = ou();
				return U(e, Cc), e;
			}
		})
	];
}
function vu() {
	let e, t;
	A(() => {
		Nc(t), j(Jc()), j(() => Nc(void 0));
	});
	let n = () => {
		t.style.height = "auto", t.style.height = `${Math.min(t.scrollHeight, window.innerHeight / 3)}px`;
	};
	T(() => {
		X(), _c(), queueMicrotask(() => t && n());
	});
	let r = new ResizeObserver(() => {
		let t = e?.offsetHeight ?? 0;
		document.documentElement.style.setProperty("--composer-h", `${t}px`), G() && wn();
	});
	A(() => r.observe(e)), j(() => {
		r.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let i = (e) => {
		e.isComposing || (e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), Hc(), t.blur()) : e.key === "Enter" && (e.metaKey || e.ctrlKey) ? (e.preventDefault(), Kc("submit")) : e.key === "Enter" && e.altKey && (e.preventDefault(), Ic() && Kc("steer")));
	}, a = hu ? "⌘" : "Ctrl";
	return (() => {
		var r = lu(), o = r.firstChild, s = o.nextSibling, c = s.firstChild, l = c.nextSibling, u = e;
		typeof u == "function" ? H(u, r) : e = r, U(r, P(_u, {}), o), o.$$keydown = i, o.addEventListener("blur", () => {
			vc(!1), Hc();
		}), o.addEventListener("focus", () => {
			vc(!0), Vc();
		}), o.$$input = (e) => {
			gc(e.currentTarget.value), n();
		};
		var d = t;
		return typeof d == "function" ? H(d, o) : t = o, B(o, "spellcheck", !1), U(c, P(I, {
			get when() {
				return _c();
			},
			get children() {
				return [
					a,
					"+Enter send",
					L(() => Ic() ? " · Alt+Enter steer" : ""),
					" · Esc leave"
				];
			}
		})), U(s, P(I, {
			get when() {
				return Ic();
			},
			get children() {
				var e = cu();
				return e.$$click = () => void Kc("steer"), e.$$mousedown = (e) => e.preventDefault(), w(() => e.disabled = Tc() || !X().trim()), e;
			}
		}), l), l.$$click = () => void Kc("submit"), l.$$mousedown = (e) => e.preventDefault(), B(l, "title", `Send (${a}+Enter)`), w((e) => {
			var t = !!_c(), n = !!Tc(), i = Tc() || !X().trim();
			return t !== e.e && r.classList.toggle("focused", e.e = t), n !== e.t && r.classList.toggle("sending", e.t = n), i !== e.a && (l.disabled = e.a = i), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0
		}), w(() => o.value = X()), r;
	})();
}
function yu() {
	let e, [t, n] = S(!1), r = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--composer-h", `${e?.offsetHeight ?? 0}px`), G() && wn();
	});
	A(() => {
		r.observe(e), j(Jc());
	}), j(() => {
		r.disconnect(), document.documentElement.style.removeProperty("--composer-h");
	});
	let i = () => X().trim().split("\n")[0] ?? "";
	return [(() => {
		var t = du(), r = t.firstChild, a = e;
		return typeof a == "function" ? H(a, t) : e = t, r.$$click = () => n(!0), U(r, P(I, {
			get when() {
				return i();
			},
			get fallback() {
				return fu();
			},
			get children() {
				return i();
			}
		})), U(t, P(I, {
			get when() {
				return xc() || yc() || Cc();
			},
			get children() {
				return uu();
			}
		}), null), w(() => t.classList.toggle("sending", !!Tc())), t;
	})(), P(I, {
		get when() {
			return t();
		},
		get children() {
			return P(bu, { onClose: () => n(!1) });
		}
	})];
}
function bu(e) {
	let t;
	A(() => {
		Nc(t), t.focus(), t.setSelectionRange(t.value.length, t.value.length);
	}), j(() => Nc(void 0));
	let n = async () => {
		await Hc(), xc() || (t.blur(), e.onClose());
	}, r = async (t) => {
		await Kc(t), !Cc() && !X() && (e.onClose(), wn());
	};
	return (() => {
		var e = mu(), i = e.firstChild, a = i.firstChild.nextSibling, o = i.nextSibling, s = o.nextSibling, c = s.firstChild;
		a.$$click = () => void n(), U(e, P(_u, {}), o), o.addEventListener("blur", () => {
			vc(!1), Hc();
		}), o.addEventListener("focus", () => {
			vc(!0), Vc();
		}), o.$$input = (e) => gc(e.currentTarget.value);
		var l = t;
		return typeof l == "function" ? H(l, o) : t = o, B(o, "spellcheck", !1), U(s, P(I, {
			get when() {
				return Ic();
			},
			get children() {
				var e = pu();
				return e.$$click = () => void r("steer"), e.$$mousedown = (e) => e.preventDefault(), w(() => e.disabled = Tc() || !X().trim()), e;
			}
		}), c), c.$$click = () => void r("submit"), c.$$mousedown = (e) => e.preventDefault(), w((t) => {
			var n = !!Tc(), r = Tc() || !X().trim();
			return n !== t.e && e.classList.toggle("sending", t.e = n), r !== t.t && (c.disabled = t.t = r), t;
		}, {
			e: void 0,
			t: void 0
		}), w(() => o.value = X()), e;
	})();
}
z([
	"click",
	"input",
	"keydown",
	"mousedown"
]);
// src/web/conversation/FilesPanel.tsx
var xu = /*#__PURE__*/ R("<div class=files-edge data-testid=files-edge>"), Su = /*#__PURE__*/ R("<ul>"), Cu = /*#__PURE__*/ R("<aside class=files-panel data-testid=files-panel aria-label=\"Edited files\"><div class=fp-head><span class=fp-title></span><button type=button class=fp-btn data-testid=files-all title=\"Show the files of every turn\">All turns</button><button type=button class=fp-btn data-testid=files-pin title=\"Keep open (F)\">Pin"), wu = /*#__PURE__*/ R("<div class=fp-empty data-testid=files-empty>No files edited in this turn."), Tu = /*#__PURE__*/ R("<span class=fp-nomd>not Markdown"), Eu = /*#__PURE__*/ R("<li><button type=button class=fp-file data-testid=files-item><span class=fp-path></span><span class=fp-meta>");
function Du(e, t) {
	let n = ht(), r = e.useTurn(t), [i] = te(() => {
		let e = r();
		return e.state === "data" ? [t(), e.rev] : void 0;
	}, async () => {
		let t = r(), i = /* @__PURE__ */ new Map();
		if (t.state !== "data") return i;
		let a = t.turn.items.flatMap((e) => e.kind === "tools" ? e.calls : []).filter((e) => qn.has(e.name));
		return await Promise.all(a.map(async (t) => {
			let r = Jn((await ar(n, e.id, t.inRef).catch(() => ({ text: "" }))).text);
			if (!r) return;
			let a = i.get(r) ?? [];
			a.includes(t.name) || a.push(t.name), i.set(r, a);
		})), i;
	});
	return (e) => i()?.get(e) ?? [];
}
function Ou(e) {
	let t = () => e.session.state.index, n = () => t()?.meta?.workspace, r = E(() => Kn(t(), K(), Un())), i = Du(e.session, K), a = () => t()?.files.length ?? 0;
	return T(() => {
		hn().classList.toggle("files-visible", Hn());
	}), P(I, {
		get when() {
			return a() > 0;
		},
		get children() {
			return [(() => {
				var e = xu();
				return V(e, "mouseleave", Vn), V(e, "mouseenter", Bn), e;
			})(), (() => {
				var e = Cu(), t = e.firstChild.firstChild, a = t.nextSibling, o = a.nextSibling;
				return V(e, "mouseleave", Vn), V(e, "mouseenter", Bn), U(t, (() => {
					var e = L(() => !!Un());
					return () => e() ? "All edited files" : `Edited in turn ${K()}`;
				})()), a.$$click = () => Wn(!Un()), V(o, "click", nn, !0), U(e, P(I, {
					get when() {
						return r().length;
					},
					get fallback() {
						return wu();
					},
					get children() {
						var e = Su();
						return U(e, P(F, {
							get each() {
								return r();
							},
							children: (e) => (() => {
								var t = Eu(), r = t.firstChild, a = r.firstChild, o = a.nextSibling;
								return r.$$click = () => Yn(e.path), U(a, () => Gn(n(), e.path)), U(o, P(I, {
									get when() {
										return !Un();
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
								}), null), U(o, P(I, {
									get when() {
										return !e.isMarkdown;
									},
									get children() {
										return Tu();
									}
								}), null), w((t) => {
									var n = q() === e.path, i = e.path;
									return n !== t.e && r.classList.toggle("active", t.e = n), i !== t.t && B(r, "title", t.t = i), t;
								}, {
									e: void 0,
									t: void 0
								}), t;
							})()
						})), e;
					}
				}), null), w((t) => {
					var n = !!Hn(), r = !!en(), i = !Hn(), s = !!Un(), c = !!en();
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
var ku = /*#__PURE__*/ R("<div class=file-view data-testid=file-view role=region aria-label=\"Edited file\"><div class=fv-bar><button type=button class=\"btn btn-text\"data-testid=file-back title=\"Back to the conversation (Esc)\">← Conversation</button><span class=fv-path data-testid=file-path></span></div><div class=fv-content><div class=\"md doc-body\"data-testid=file-doc>"), Au = /*#__PURE__*/ R("<div class=fv-msg data-testid=file-msg><div class=fv-full>");
function ju(e) {
	let t = ht(), n, r, [i, a] = S(null), [o, s] = S(null), c = 0, l = 0;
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
		let e = q();
		l++, c++, a(null), s(null), e && (r.replaceChildren(), u(e));
	}), A(() => {
		j(e.session.onFile((e) => {
			let t = q();
			t && e.path === t && u(t);
		})), j(Zn());
	});
	let d = e.session.state.status;
	T(() => {
		let t = e.session.state.status, n = q();
		t === "live" && d !== "live" && n && u(n), d = t;
	}), T(() => {
		let e = i();
		if (e === null) return;
		let t = ++c, a = n.scrollTop;
		Ko(e, { demote: !1 }).then(async (e) => {
			t === c && (await $o(r, e), t === c && (Xa(r), a > 0 && Math.abs(n.scrollTop - a) > 1 && (n.scrollTop = a), r.dataset.ready = String(t)));
		}, () => {
			t === c && (r.textContent = e);
		});
	}), A(() => {
		let e = (e) => {
			if (!q() || Qt() || e.isComposing) return;
			let t = e.target;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			if (e.key === "Escape") {
				e.preventDefault(), Xn();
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
		var e = ku(), t = e.firstChild, i = t.firstChild, a = i.nextSibling, s = t.nextSibling, c = s.firstChild;
		e.addEventListener("wheel", (e) => e.stopPropagation());
		var l = n;
		typeof l == "function" ? H(l, e) : n = e, V(i, "click", Xn, !0), U(a, (() => {
			var e = L(() => !!q());
			return () => e() ? Gn(f(), q()) : "";
		})()), U(e, P(I, {
			get when() {
				return o();
			},
			children: (e) => (() => {
				var t = Au(), n = t.firstChild;
				return U(t, e, n), U(n, q), t;
			})()
		}), s);
		var u = r;
		return typeof u == "function" ? H(u, c) : r = c, w((t) => {
			var n = !!q(), r = !q(), i = q() ?? "";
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
var Mu = /*#__PURE__*/ R("<div class=ask-tool>"), Nu = /*#__PURE__*/ R("<pre class=ask-input>"), Pu = /*#__PURE__*/ R("<div class=ask-qtext>"), Fu = /*#__PURE__*/ R("<ul class=ask-opts-ro>"), Iu = /*#__PURE__*/ R("<div class=\"ask-form ask-readonly\"data-testid=ask-readonly><div class=ask-computer data-testid=ask-computer>Answer on the computer"), Lu = /*#__PURE__*/ R("<div class=ask-q><div class=ask-qtext></div><ul class=ask-opts-ro>"), Ru = /*#__PURE__*/ R("<span class=ask-desc> "), zu = /*#__PURE__*/ R("<li>"), Bu = /*#__PURE__*/ R("<li> <span class=ask-desc>"), Vu = /*#__PURE__*/ R("<div class=ask-err role=alert>"), Hu = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=question><div class=ask-actions><button type=button class=\"ask-btn primary\"data-testid=ask-submit>Submit</button><span class=ask-hint>↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close"), Uu = /*#__PURE__*/ R("<div class=ask-qhead>"), Wu = /*#__PURE__*/ R("<span class=ask-desc> (pick any)"), Gu = /*#__PURE__*/ R("<div class=ask-q><div class=ask-qtext></div><div class=\"ask-opt ask-other\"data-o=other><span class=ask-key></span><span class=ask-mark></span><input type=text data-nav data-testid=ask-other placeholder=Other…>"), Ku = /*#__PURE__*/ R("<button type=button class=ask-opt data-nav data-testid=ask-option><span class=ask-key></span><span class=ask-mark></span><span class=ask-label>"), qu = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=plan><div class=ask-plan-wrap></div><div class=ask-choices><button type=button class=\"ask-btn danger\"data-nav data-testid=ask-reject><span class=ask-key></span>Reject</button></div><textarea class=ask-feedback data-nav data-testid=ask-feedback rows=2 placeholder=\"Feedback for Claude when rejecting (optional)\"aria-label=\"Feedback when rejecting\"></textarea><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), Ju = /*#__PURE__*/ R("<button type=button class=ask-btn data-nav data-testid=ask-choice><span class=ask-key>"), Yu = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=permission><div class=ask-tool data-testid=ask-tool></div><pre class=ask-input data-testid=ask-input></pre><div class=ask-choices></div><div class=ask-hint>↑↓ move · 1-<!> pick · Esc close"), Xu = /*#__PURE__*/ R("<div class=ask-form data-testid=ask-form data-kind=elicitation><div class=ask-qtext></div><div class=ask-actions><button type=button class=\"ask-btn primary\"data-nav data-testid=ask-accept>Accept</button><button type=button class=ask-btn data-nav data-testid=ask-decline>Decline</button><button type=button class=ask-btn data-nav data-testid=ask-cancel>Cancel"), Zu = /*#__PURE__*/ R("<span class=ask-req title=required> *"), Qu = /*#__PURE__*/ R("<label class=ask-field><span class=ask-flabel><span class=ask-desc> "), $u = /*#__PURE__*/ R("<input type=checkbox data-nav data-testid=ask-field>"), ed = /*#__PURE__*/ R("<select data-nav data-testid=ask-field><option value>—"), td = /*#__PURE__*/ R("<option>"), nd = /*#__PURE__*/ R("<input data-nav data-testid=ask-field>"), Q = (e) => e && typeof e == "object" ? e : {}, $ = (e) => typeof e == "string" ? e : e == null ? "" : String(e), rd = (e) => typeof e == "string" ? { label: e } : {
	label: $(Q(e).label),
	description: $(Q(e).description) || void 0
}, id = (e) => {
	let t = Q(e).questions;
	return (Array.isArray(t) ? t : []).map((e) => ({
		question: $(Q(e).question),
		header: $(Q(e).header) || void 0,
		multiSelect: !!Q(e).multiSelect,
		options: (Array.isArray(Q(e).options) ? Q(e).options : []).map(rd)
	}));
}, ad = (e, t) => {
	let n = Array.isArray(e) ? e.map((e) => ({
		id: $(Q(e).id) || $(Q(e).label),
		label: $(Q(e).label) || $(Q(e).id),
		description: $(Q(e).description) || void 0
	})).filter((e) => e.id) : [];
	return n.length ? n : [...t];
}, od = (e) => {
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
function sd(e) {
	let t = Q(e.payload);
	if (e.kind === "question") {
		let t = id(e.payload)[0];
		return t && (t.question || t.header) || "A question";
	}
	return e.kind === "plan" ? "Plan approval" : e.kind === "permission" ? [$(t.tool), $(t.summary) || $(t.input)].filter(Boolean).join(": ") || "Permission" : $(t.message) || "A form from an MCP server";
}
var cd = (e) => ({
	question: "Question",
	plan: "Plan",
	permission: "Permission",
	elicitation: "Elicitation"
})[e.kind], ld = (e) => e instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(e.type) : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
function ud(e, t) {
	if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return !1;
	let n = e.target;
	if (ld(n) && !(n instanceof HTMLInputElement && n.type === "text")) return !1;
	let r = [...t.querySelectorAll("[data-nav]:not(:disabled)")], i = r.indexOf(n);
	return i < 0 && r.length === 0 ? !1 : (e.preventDefault(), r[Math.max(0, Math.min(r.length - 1, i < 0 ? 0 : i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(), !0);
}
var dd = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
function fd(e) {
	queueMicrotask(() => e.querySelector("[data-nav]:not(:disabled)")?.focus());
}
function pd(e) {
	return P(I, {
		get when() {
			return e.ask.answerable;
		},
		get fallback() {
			return P(md, { get ask() {
				return e.ask;
			} });
		},
		get children() {
			return L(() => e.ask.kind === "question")() ? P(hd, e) : L(() => e.ask.kind === "plan")() ? P(gd, e) : L(() => e.ask.kind === "permission")() ? P(_d, e) : P(vd, e);
		}
	});
}
function md(e) {
	let t = Q(e.ask.payload);
	return (() => {
		var n = Iu(), r = n.firstChild;
		return U(n, P(I, {
			get when() {
				return e.ask.kind === "question";
			},
			get children() {
				return P(F, {
					get each() {
						return id(e.ask.payload);
					},
					children: (e) => (() => {
						var t = Lu(), n = t.firstChild, r = n.nextSibling;
						return U(n, () => e.question), U(r, P(F, {
							get each() {
								return e.options;
							},
							children: (e) => (() => {
								var t = zu();
								return U(t, () => e.label, null), U(t, P(I, {
									get when() {
										return e.description;
									},
									get children() {
										var t = Ru();
										return t.firstChild, U(t, () => e.description, null), t;
									}
								}), null), t;
							})()
						})), t;
					})()
				});
			}
		}), r), U(n, P(I, {
			get when() {
				return e.ask.kind === "plan";
			},
			get children() {
				return P(ss, {
					get text() {
						return $(t.plan);
					},
					class: "ask-plan"
				});
			}
		}), r), U(n, P(I, {
			get when() {
				return e.ask.kind === "permission";
			},
			get children() {
				return [(() => {
					var e = Mu();
					return U(e, () => $(t.tool)), e;
				})(), (() => {
					var e = Nu();
					return U(e, () => $(t.summary) || $(t.input)), e;
				})()];
			}
		}), r), U(n, P(I, {
			get when() {
				return e.ask.kind === "elicitation";
			},
			get children() {
				return [(() => {
					var e = Pu();
					return U(e, () => $(t.message)), e;
				})(), (() => {
					var t = Fu();
					return U(t, P(F, {
						get each() {
							return od(e.ask.payload);
						},
						children: (e) => (() => {
							var t = Bu(), n = t.firstChild, r = n.nextSibling;
							return U(t, () => e.label ?? e.name, n), U(t, () => e.required ? " *" : "", n), U(r, () => e.type), t;
						})()
					})), t;
				})()];
			}
		}), r), n;
	})();
}
function hd(e) {
	let t, n = id(e.ask.payload), [r, i] = S(n.map(() => [])), [a, o] = S(n.map(() => "")), [s, c] = S(n.map(() => !1)), [l, u] = S("");
	A(() => fd(t));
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
		if (e.isComposing || ud(e, t)) return;
		if (e.key === "Enter" && !e.shiftKey && !e.altKey) return e.preventDefault(), m();
		if (ld(e.target)) return;
		let i = e.target.closest("[data-q]"), a = i ? Number(i.dataset.q) : Math.max(0, r().findIndex((e, t) => !e.length && !s()[t]));
		if (e.key === " " && i) {
			e.preventDefault(), i.dataset.o === "other" ? (p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()) : f(a, Number(i.dataset.o));
			return;
		}
		let o = dd(e), c = n[a];
		o < 0 || !c || (o < c.options.length ? (e.preventDefault(), f(a, o), c.multiSelect || (a === n.length - 1 && r().every((e, t) => e.length || s()[t]) ? m() : t.querySelector(`[data-q="${a + 1}"][data-nav]`)?.focus())) : o === c.options.length && (e.preventDefault(), p(a), t.querySelector(`[data-q="${a}"] input[type=text]`)?.focus()));
	};
	return (() => {
		var i = Hu(), c = i.firstChild, u = c.firstChild;
		i.$$keyup = (e) => {
			e.key === " " && !ld(e.target) && e.preventDefault();
		}, i.$$keydown = h;
		var g = t;
		return typeof g == "function" ? H(g, i) : t = i, U(i, P(F, {
			each: n,
			children: (t, n) => (() => {
				var i = Gu(), c = i.firstChild, l = c.nextSibling, u = l.firstChild, m = u.nextSibling, h = m.nextSibling;
				return U(i, P(I, {
					get when() {
						return t.header;
					},
					get children() {
						var e = Uu();
						return U(e, () => t.header), e;
					}
				}), c), U(c, () => t.question, null), U(c, P(I, {
					get when() {
						return t.multiSelect;
					},
					get children() {
						return Wu();
					}
				}), null), U(i, P(F, {
					get each() {
						return t.options;
					},
					children: (i, a) => (() => {
						var o = Ku(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling;
						return o.$$click = () => f(n(), a()), U(s, () => a() + 1), U(c, () => t.multiSelect ? "☐" : "○"), U(l, () => i.label, null), U(l, P(I, {
							get when() {
								return i.description;
							},
							get children() {
								var e = Ru();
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
		}), c), U(i, P(I, {
			get when() {
				return l();
			},
			get children() {
				var e = Vu();
				return U(e, l), e;
			}
		}), c), u.$$click = m, w(() => u.disabled = e.busy), i;
	})();
}
function gd(e) {
	let t, n = Q(e.ask.payload), r = ad(n.choices, [{
		id: "approve",
		label: "Approve"
	}]), [i, a] = S("");
	A(() => fd(t));
	let o = (t) => e.onSubmit({
		decision: "approve",
		choice: t.id
	}), s = () => e.onSubmit({
		decision: "reject",
		...i().trim() ? { feedback: i().trim() } : {}
	}), c = (e) => {
		if (e.isComposing || ud(e, t) || ld(e.target)) return;
		let n = dd(e);
		n >= 0 && n < r.length ? (e.preventDefault(), o(r[n])) : n === r.length && (e.preventDefault(), s());
	};
	return (() => {
		var l = qu(), u = l.firstChild, d = u.nextSibling, f = d.firstChild, p = f.firstChild, m = d.nextSibling, h = m.nextSibling, g = h.firstChild.nextSibling;
		g.nextSibling, l.$$keydown = c;
		var _ = t;
		return typeof _ == "function" ? H(_, l) : t = l, U(u, P(ss, {
			get text() {
				return $(n.plan);
			},
			class: "ask-plan"
		})), U(d, P(F, {
			each: r,
			children: (t, n) => (() => {
				var r = Ju(), i = r.firstChild;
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
function _d(e) {
	let t, n = Q(e.ask.payload), r = ad(n.choices, dt);
	A(() => fd(t));
	let i = (t) => e.onSubmit({ choice: t.id }), a = (e) => {
		if (e.isComposing || ud(e, t)) return;
		let n = dd(e);
		n >= 0 && n < r.length && (e.preventDefault(), i(r[n]));
	};
	return (() => {
		var o = Yu(), s = o.firstChild, c = s.nextSibling, l = c.nextSibling, u = l.nextSibling, d = u.firstChild.nextSibling;
		d.nextSibling, o.$$keydown = a;
		var f = t;
		return typeof f == "function" ? H(f, o) : t = o, U(s, () => $(n.tool)), U(c, () => $(n.summary) || $(n.input)), U(l, P(F, {
			each: r,
			children: (t, n) => (() => {
				var r = Ju(), a = r.firstChild;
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
function vd(e) {
	let t, n = od(e.ask.payload), [r, i] = S(Object.fromEntries(n.map((e) => [e.name, e.type === "boolean" ? !!e.default : e.default == null ? "" : String(e.default)]))), [a, o] = S("");
	A(() => fd(t));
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
		e.isComposing || ud(e, t) || e.key === "Enter" && !e.shiftKey && e.target.tagName !== "BUTTON" && (e.preventDefault(), c());
	};
	return (() => {
		var i = Xu(), o = i.firstChild, u = o.nextSibling, d = u.firstChild, f = d.nextSibling, p = f.nextSibling;
		i.$$keydown = l;
		var m = t;
		return typeof m == "function" ? H(m, i) : t = i, U(o, () => $(Q(e.ask.payload).message)), U(i, P(F, {
			each: n,
			children: (t) => (() => {
				var n = Qu(), i = n.firstChild, a = i.firstChild;
				return a.firstChild, U(i, () => t.label ?? t.name, a), U(i, P(I, {
					get when() {
						return t.required;
					},
					get children() {
						return Zu();
					}
				}), a), U(a, () => t.description, null), U(n, (() => {
					var n = L(() => t.type === "boolean");
					return () => n() ? (() => {
						var n = $u();
						return n.addEventListener("change", (e) => s(t.name, e.currentTarget.checked)), w((r) => {
							var i = t.name, a = e.busy;
							return i !== r.e && B(n, "data-name", r.e = i), a !== r.t && (n.disabled = r.t = a), r;
						}, {
							e: void 0,
							t: void 0
						}), w(() => n.checked = r()[t.name]), n;
					})() : L(() => t.type === "enum")() ? (() => {
						var n = ed();
						return n.firstChild, n.addEventListener("change", (e) => s(t.name, e.currentTarget.value)), U(n, P(F, {
							get each() {
								return (t.options ?? []).map(rd);
							},
							children: (e) => (() => {
								var t = td();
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
						var n = nd();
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
		}), u), U(i, P(I, {
			get when() {
				return a();
			},
			get children() {
				var e = Vu();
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
var yd = /*#__PURE__*/ R("<span class=ask-count data-testid=ask-count> asks"), bd = /*#__PURE__*/ R("<span class=ask-count>answer on the computer"), xd = /*#__PURE__*/ R("<div class=ask-banner role=status data-testid=ask-banner><span class=ask-pulse aria-hidden=true></span><span class=ask-banner-text><b>Claude is asking</b> · <!>: <span class=ask-banner-title></span></span><button type=button class=\"ask-btn primary\"data-testid=ask-open> <kbd>a"), Sd = /*#__PURE__*/ R("<span class=ask-step><button type=button class=ask-btn aria-label=\"Previous ask\"data-testid=ask-prev>‹</button><span data-testid=ask-pos> of </span><button type=button class=ask-btn aria-label=\"Next ask\"data-testid=ask-next>›"), Cd = /*#__PURE__*/ R("<div class=ask-overlay data-testid=ask-overlay><div class=ask-dialog role=dialog aria-modal=true aria-label=\"Claude is asking\"><div class=ask-head><span class=ask-kind></span><button type=button class=\"ask-btn ask-close\"aria-label=\"Close (the ask stays open)\"data-testid=ask-close>✕"), wd = /*#__PURE__*/ R("<div class=ask-err role=alert data-testid=ask-error>"), Td = /*#__PURE__*/ R("<div class=ask-ended role=status data-testid=ask-ended>");
function Ed(e) {
	let t = Mn();
	return A(() => j(Sl(e.session, ht(), t() === "phone" ? "phone" : "desktop"))), [P(I, {
		get when() {
			return Z().length;
		},
		get children() {
			return P(Dd, {});
		}
	}), P(I, {
		get when() {
			return L(() => !!Xc())() && (ml() || Qc());
		},
		get children() {
			return P(Od, {});
		}
	})];
}
function Dd() {
	let e, t = new ResizeObserver(() => {
		document.documentElement.style.setProperty("--ask-h", `${e?.offsetHeight ?? 0}px`), G() && wn();
	});
	A(() => t.observe(e)), j(() => {
		t.disconnect(), document.documentElement.style.removeProperty("--ask-h");
	});
	let n = () => Z()[0];
	return (() => {
		var t = xd(), r = t.firstChild.nextSibling, i = r.firstChild.nextSibling.nextSibling, a = i.nextSibling.nextSibling, o = r.nextSibling, s = o.firstChild;
		V(t, "click", gl, !0);
		var c = e;
		return typeof c == "function" ? H(c, t) : e = t, U(r, () => cd(n()), i), U(a, () => sd(n())), U(t, P(I, {
			get when() {
				return Z().length > 1;
			},
			get children() {
				var e = yd();
				return U(e, () => Z().length, e.firstChild), e;
			}
		}), o), U(t, P(I, {
			get when() {
				return !n().answerable;
			},
			get children() {
				return bd();
			}
		}), o), o.$$click = (e) => {
			e.stopPropagation(), gl();
		}, U(o, () => n().answerable ? "Answer" : "View", s), t;
	})();
}
function Od() {
	let e = Mn(), t, n = () => Qc()?.ask ?? ml(), r = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), vl());
	};
	return A(() => {
		let e = (e) => {
			t.contains(e.target) || t.querySelector("[data-nav]:not(:disabled)")?.focus();
		};
		document.addEventListener("focusin", e), j(() => document.removeEventListener("focusin", e));
	}), (() => {
		var i = Cd(), a = i.firstChild, o = a.firstChild, s = o.firstChild, c = s.nextSibling;
		i.$$mousedown = (e) => {
			e.target === e.currentTarget && vl();
		}, i.$$keydown = r;
		var l = t;
		return typeof l == "function" ? H(l, a) : t = a, U(s, () => cd(n())), U(o, P(I, {
			get when() {
				return L(() => hl().n > 1)() && !Qc();
			},
			get children() {
				var e = Sd(), t = e.firstChild, n = t.nextSibling, r = n.firstChild, i = n.nextSibling;
				return t.$$click = () => yl(-1), U(n, () => hl().i + 1, r), U(n, () => hl().n, null), i.$$click = () => yl(1), e;
			}
		}), c), V(c, "click", vl, !0), U(a, P(I, {
			get when() {
				return Qc();
			},
			get fallback() {
				return [P(I, {
					get when() {
						return ml();
					},
					keyed: !0,
					children: (e) => P(pd, {
						ask: e,
						get busy() {
							return el();
						},
						onSubmit: (t) => void wl(e, t)
					})
				}), P(I, {
					get when() {
						return nl();
					},
					get children() {
						var e = wd();
						return U(e, nl), e;
					}
				})];
			},
			children: (e) => (() => {
				var t = Td();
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
// src/web/conversation/phone/PhoneHeader.tsx
var kd = /*#__PURE__*/ R("<button type=button class=\"btn btn-text ph-action\">"), Ad = /*#__PURE__*/ R("<button type=button class=\"btn btn-text\"title=\"Files Claude edited\"aria-label=\"Edited files\"data-testid=files-btn><span>"), jd = /*#__PURE__*/ R("<span class=updated data-testid=conn>offline, reconnecting…"), Md = /*#__PURE__*/ R("<div class=ph-meta data-testid=meta>"), Nd = /*#__PURE__*/ R("<div class=ph-more data-testid=more-menu role=menu><button type=button class=\"btn btn-text\"data-testid=tools-btn></button><button type=button class=\"btn btn-text\"data-testid=theme-btn><span>"), Pd = /*#__PURE__*/ R("<header class=\"pinned phone-header\"data-testid=header><div class=header-bar><div class=ph-row><button type=button class=btn title=Turns aria-label=Turns data-testid=turns-btn></button><h1 data-testid=title></h1><button type=button class=btn title=Search aria-label=Search data-testid=search-btn></button><button type=button class=btn title=More aria-label=More data-testid=more-btn>⋯");
function Fd(e) {
	let t = () => e.session.state.index, n = () => t()?.meta ?? null, r = () => t()?.title || n()?.title || "Conversation", [i, a] = S(!1);
	T(() => {
		document.title = `${r()} - Markdown preview`;
	});
	let o = (e) => kn().filter((t) => (t.placement ?? "end") === e), s = (e) => (() => {
		var t = kd();
		return V(t, "click", e.onClick, !0), U(t, () => e.label), w((n) => {
			var r = e.title ?? e.label, i = `action-${e.id}`;
			return r !== n.e && B(t, "title", n.e = r), i !== n.t && B(t, "data-testid", n.t = i), n;
		}, {
			e: void 0,
			t: void 0
		}), t;
	})(), c = () => e.session.state.status;
	return (() => {
		var e = Pd(), l = e.firstChild, u = l.firstChild, d = u.firstChild, f = d.nextSibling, p = f.nextSibling, m = p.nextSibling;
		return U(u, P(F, {
			get each() {
				return o("start");
			},
			children: s
		}), d), d.$$click = () => Ut(!Ht()), U(d, P(xa, {})), U(f, r), V(p, "click", gi, !0), U(p, P(Ta, {})), U(u, P(I, {
			get when() {
				return (t()?.files.length ?? 0) > 0;
			},
			get children() {
				var e = Ad(), n = e.firstChild;
				return V(e, "click", nn, !0), U(e, P(wa, {}), n), U(n, () => t().files.length), w(() => e.classList.toggle("active", !!en())), e;
			}
		}), m), U(u, P(F, {
			get each() {
				return o("end");
			},
			children: s
		}), m), m.$$click = () => a(!i()), U(l, P(I, {
			get when() {
				return n()?.branch || n()?.pr || c() === "offline";
			},
			get children() {
				var e = Md();
				return U(e, P(I, {
					get when() {
						return n()?.branch;
					},
					children: (e) => P(Va, {
						cls: "meta-branch",
						get icon() {
							return P(Aa, {});
						},
						get text() {
							return e();
						},
						get title() {
							return `Branch: ${e()}`;
						},
						get href() {
							return L(() => !!n().repoUrl)() ? Ha(n().repoUrl, e()) : void 0;
						}
					})
				}), null), U(e, P(I, {
					get when() {
						return L(() => !!(n()?.pr && /^https?:\/\//.test(n().pr.url)))() ? n().pr : void 0;
					},
					children: (e) => P(Va, {
						get cls() {
							return `meta-pr pr-${String(e().state || "").toLowerCase()}`;
						},
						get icon() {
							return P(ja, {});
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
				}), null), U(e, P(I, {
					get when() {
						return c() === "offline";
					},
					get children() {
						return jd();
					}
				}), null), e;
			}
		}), null), U(l, P(I, {
			get when() {
				return i();
			},
			get children() {
				var e = Nd(), t = e.firstChild, n = t.nextSibling, r = n.firstChild;
				return t.$$click = () => {
					Zt(), a(!1);
				}, U(t, () => Wt() ? "Collapse tool calls" : "Expand tool calls"), n.$$click = () => {
					hr(), a(!1);
				}, U(n, P(I, {
					get when() {
						return lr() === "dark";
					},
					get fallback() {
						return P(Da, {});
					},
					get children() {
						return P(Ea, {});
					}
				}), r), U(r, () => lr() === "dark" ? "Light theme" : "Dark theme"), w(() => t.classList.toggle("active", !!Wt())), e;
			}
		}), null), w((e) => {
			var t = !!Ht(), n = !!rn(), r = !!i(), a = i();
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
var Id = 60, Ld = 700;
function Rd(e, t = null) {
	for (let n = e; n && n !== t && n !== document.body; n = n.parentElement) {
		if (n.matches(".mermaid-block, .code-wrap, pre, table, input, textarea, select")) return !0;
		if (n.scrollWidth > n.clientWidth + 1) {
			let e = getComputedStyle(n).overflowX;
			if (e === "auto" || e === "scroll") return !0;
		}
	}
	return !1;
}
function zd() {
	let e = null, t = (t) => {
		if (e = null, t.touches.length !== 1) return;
		let n = t.target, r = document.getElementById("content");
		n && r && r.contains(n) && !Rd(n, r) && (e = {
			x: t.touches[0].clientX,
			y: t.touches[0].clientY,
			t: t.timeStamp
		});
	}, n = (t) => {
		let n = e;
		if (e = null, !n || t.changedTouches.length !== 1 || t.touches.length || Qt() || q() || Xc() || Ht()) return;
		let r = t.changedTouches[0], i = r.clientX - n.x, a = r.clientY - n.y;
		t.timeStamp - n.t > Ld || Math.abs(i) < Id || Math.abs(i) < 1.6 * Math.abs(a) || (i > 0 ? eu() : tu());
	}, r = () => {
		e = null;
	};
	return document.addEventListener("touchstart", t, { passive: !0 }), document.addEventListener("touchend", n, { passive: !0 }), document.addEventListener("touchcancel", r, { passive: !0 }), () => {
		document.removeEventListener("touchstart", t), document.removeEventListener("touchend", n), document.removeEventListener("touchcancel", r);
	};
}
// src/web/conversation/App.tsx
var Bd = /*#__PURE__*/ R("<div class=sheet-backdrop data-testid=sheet-backdrop>");
function Vd(e) {
	let t = Mn(), n = () => t() === "phone";
	return T(() => {
		hn().classList.toggle("turns-open", Ht());
	}), T(() => {
		hn().classList.toggle("files-pinned", en());
	}), T(() => {
		hn().classList.toggle("file-open", !!q()), q() && hi();
	}), j(() => hn().classList.remove("turns-open", "files-pinned", "file-open")), Xi(e.session, ht()), A(() => j(n() ? zd() : iu(e.session))), T(() => {
		n() && q() && (tn(!1), Ut(!1));
	}), [
		P(I, {
			get when() {
				return n();
			},
			get fallback() {
				return P(Ua, { get session() {
					return e.session;
				} });
			},
			get children() {
				return P(Fd, { get session() {
					return e.session;
				} });
			}
		}),
		P(Zs, { get session() {
			return e.session;
		} }),
		P(I, {
			get when() {
				return L(() => !!n())() && (Ht() || en());
			},
			get children() {
				var e = Bd();
				return e.$$click = () => {
					Ut(!1), tn(!1);
				}, e;
			}
		}),
		P(hc, {}),
		P(Ou, { get session() {
			return e.session;
		} }),
		P(ju, { get session() {
			return e.session;
		} }),
		P(qs, { get session() {
			return e.session;
		} }),
		P(gu, { get session() {
			return e.session;
		} }),
		P(Ed, { get session() {
			return e.session;
		} })
	];
}
z(["click"]);
// src/web/conversation/data/sse.ts
function Hd(e, t) {
	let n, r, i = !1, a = t.since, o = 0, s, c = t.minDelay ?? 400, l = t.maxDelay ?? 8e3, u = () => {
		if (i) return;
		t.onStatus?.("connecting");
		let d = !0, f = () => {
			d = !1, n?.(), n = void 0;
		};
		n = e.events(`events?since=${a}`, (e, n, r) => {
			if (!d || !ft.includes(e)) return;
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
var Ud = { state: "unloaded" }, Wd = (e) => e.reduce((e, t) => e + (t.kind === "text" ? 1 : t.calls.length), 0);
function Gd(e, t = {}) {
	let n = t.transport ?? gt(e), r = t.maxConcurrent ?? 6, [i, a] = Pt({
		index: null,
		status: "connecting",
		turns: {},
		prompt: null,
		asks: []
	}), o = [], s = /* @__PURE__ */ new Set(), c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = [], f, p = !1, m = /* @__PURE__ */ new Map(), h = [], g = 0, _ = () => {
		for (; g < r && h.length;) g++, h.shift()();
	}, v = (e) => {
		let t = i.index?.turns[e - 1];
		return t && t.n === e && t.sealed ? t.rev : void 0;
	};
	function y(e, t) {
		let r = (m.get(e) ?? 0) + 1;
		m.set(e, r), h.push(async () => {
			try {
				let o = await n.fetch(`t/${e}${t === void 0 ? "" : `?rev=${t}`}`);
				if (!o.ok) throw Error(`turn ${e}: ${o.status}`);
				let s = await o.json();
				if (p || m.get(e) !== r) return;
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
					p || m.get(e) !== r || (i.turns[e]?.state === "data" ? b(e, !1) : a("turns", e, Ud));
				}, 2e3);
			} finally {
				g--, _();
			}
		}), _();
	}
	let b = (e, t) => a("turns", e, Vt((e) => {
		e.state === "data" && (e.stale = t);
	}));
	function x(e) {
		a("turns", e, {
			state: "loading",
			rev: v(e) ?? 0
		}), y(e, v(e));
	}
	function S(e) {
		let t = i.turns[e];
		t && t.state !== "unloaded" && (t.state === "data" && b(e, !0), y(e, v(e)));
	}
	let C = (e) => {
		e.ops && a("prompt", {
			reachable: Object.values(e.ops).some(Boolean),
			ops: e.ops
		});
		for (let t of c) t(e);
	}, w = (e) => {
		u.has(e.id) || e.state === "closed" || i.asks.findIndex((t) => t.id === e.id) < 0 && a("asks", i.asks.length, e);
	}, E = (e) => {
		let t = !u.has(e.id);
		if (u.add(e.id), t) for (let t of l) t(e);
		a("asks", i.asks.filter((t) => t.id !== e.id));
	}, ee = (e) => {
		let { prompt: t, asks: n, ...r } = e;
		if (n) for (let e of n) w(e);
		t && a("prompt", t);
		let o = i.index?.turns.length;
		D(() => {
			a("index", Rt(r, {
				key: "n",
				merge: !0
			}));
			for (let e of Object.keys(i.turns)) {
				let t = Number(e), n = r.turns[t - 1], o = i.turns[t];
				!n || n.n !== t ? (m.set(t, (m.get(t) ?? 0) + 1), a("turns", t, Ud)) : (o.state === "data" && n.sealed && o.rev < n.rev || o.state === "data" && o.turn.sealed !== n.sealed && n.sealed) && S(t);
			}
		});
		let s = r.turns.at(-1);
		if (s && !s.sealed && (i.turns[s.n]?.state ?? "unloaded") === "unloaded" && x(s.n), o !== void 0 && r.turns.length > o) for (let e of d) e({
			n: r.turns.length,
			live: !1,
			added: r.turns.length - o
		});
	}, te = ({ n: e }) => {
		S(e);
		for (let t of d) t({
			n: e,
			live: !1,
			added: 0
		});
	}, O = (e) => {
		let t = i.turns[e.n], n = Wd(e.items);
		if (t?.state === "data") {
			if (e.rev <= t.rev) return;
			e.fromItem <= t.turn.items.length && (n = Math.max(0, n - Wd(t.turn.items.slice(e.fromItem)))), e.fromItem > t.turn.items.length ? S(e.n) : D(() => {
				a("turns", e.n, Vt((t) => {
					t.state === "data" && (t.turn.items.splice(e.fromItem, t.turn.items.length - e.fromItem, ...e.items), t.rev = e.rev, t.turn.rev = e.rev);
				}));
			});
		} else t?.state === "loading" && y(e.n, void 0);
		for (let t of d) t({
			n: e.n,
			live: !0,
			added: n
		});
	}, k;
	async function A(e = 0) {
		if (!p) try {
			let e = await n.fetch("index");
			if (e.status === 404) throw Error("missing");
			if (!e.ok) throw Error(String(e.status));
			let r = await e.json();
			if (p || (ee(r), p)) return;
			f = Hd(n, {
				since: r.seq,
				reload: t.reload,
				minDelay: t.minDelay,
				maxDelay: t.maxDelay,
				onStatus: (e) => a("status", e),
				handlers: {
					index: ee,
					turn: te,
					live: O,
					style: () => o.forEach((e) => e()),
					file: (e) => s.forEach((t) => t(e)),
					draft: C,
					prompt: (e) => a("prompt", e),
					ask: w,
					"ask-done": E
				}
			});
		} catch (t) {
			if (p) return;
			a("status", t.message === "missing" ? "missing" : "offline"), k = setTimeout(() => void A(e + 1), Math.min(5e3, 500 * 2 ** e));
		}
	}
	return A(), {
		id: e,
		state: i,
		ensureLoaded(e) {
			(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && x(e);
		},
		useTurn(e) {
			let t = typeof e == "function" ? e : () => e;
			return T(() => {
				let e = t();
				(i.turns[e]?.state ?? "unloaded") === "unloaded" && i.index?.turns[e - 1] && x(e);
			}), () => i.turns[t()] ?? Ud;
		},
		onStyle: (e) => void o.push(e),
		onFile(e) {
			return s.add(e), () => void s.delete(e);
		},
		onDraft: (e) => void c.push(e),
		onAskDone(e) {
			return l.add(e), () => void l.delete(e);
		},
		onActivity: (e) => void d.push(e),
		close() {
			p = !0, clearTimeout(k), f?.close();
		}
	};
}
function Kd(e, t) {
	return b((n) => {
		let r = Gd(e, t), i = r.close;
		return r.close = () => {
			i(), n();
		}, r;
	});
}
// src/web/conversation/data/fetch-events.ts
function qd(e) {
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
function Jd(e) {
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
				let c = new TextDecoder(), l = qd((e, t, r) => {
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
var Yd = /*#__PURE__*/ R("<div class=mdp-update role=alert data-testid=update-notice><h2>Update needed</h2><p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation."), Xd = ut.major, Zd;
function Qd() {
	return Yd();
}
var $d = (e) => !e || e.major === Xd;
function ef(e) {
	let [t, n] = S("pending");
	T(() => {
		if (t() !== "pending") return;
		let r = e.session.state;
		if (!r.index && r.status !== "missing") return;
		let i = r.index?.protocol;
		if ($d(i)) return n("ok");
		n("update"), e.session.close(), e.options.on?.update?.({
			daemon: i ?? null,
			supported: Xd
		});
	});
	let r = e.options.on ?? {};
	return T(k([K, cn], ([e, t]) => r.turn?.(e, t))), T(() => {
		let t = e.session.state.asks.map((e) => ({
			id: e.id,
			kind: e.kind,
			answerable: e.answerable,
			title: sd(e)
		}));
		r.ask?.(t);
	}), T(k(() => Rc() ? "ended" : e.session.state.prompt ? e.session.state.prompt.reachable ? "reachable" : "unavailable" : void 0, (e) => {
		e && r.agent?.(e);
	})), T(k(() => e.session.state.status, (e) => r.status?.(e))), P(Fe, { get children() {
		return [P(Ie, {
			get when() {
				return t() === "update";
			},
			get children() {
				return P(Qd, {});
			}
		}), P(Ie, {
			get when() {
				return t() === "ok";
			},
			get children() {
				return P(mt, {
					get value() {
						return e.options.transport;
					},
					get children() {
						return P(In, {
							get layout() {
								return e.options.layout ?? "phone";
							},
							get children() {
								return P(Vd, { get session() {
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
function tf(e, t) {
	if (Zd) throw Error("a conversation is already mounted: unmount it first");
	e.classList.add("mdp-embed"), navigator.userAgentData && e.classList.add("cv"), vn(!0), yn(e), cr(e), bn(), An(t.actions ?? []), xr(), t.theme ? Er(t.theme) : mr();
	let n = Kd(t.session, {
		transport: t.transport,
		reload: () => {}
	}), r = Ke(() => P(ef, {
		session: n,
		options: t
	}), e), i = !1, a = () => {
		if (i) return;
		i = !0, Zd = void 0, r(), n.close(), Bo(), Go(), Sn(void 0), Yc(), bn(), An([]);
		let t = document.documentElement;
		for (let e of [
			"--composer-h",
			"--ask-h",
			"--header-h"
		]) t.style.removeProperty(e);
		window.__list = void 0, e.replaceChildren(), e.classList.remove("mdp-embed", "cv", "layout-phone", "turns-open", "files-pinned", "files-visible", "file-open", "mmd-locked"), e.removeAttribute("data-theme"), e.style.removeProperty("--w");
		for (let t of ["class", "style"]) e.getAttribute(t) || e.removeAttribute(t);
		yn(void 0), vn(!1), cr(void 0);
	};
	return Zd = a, Object.assign(a, {
		unmount: a,
		openAsk: _l
	});
}
export { ft as SSE_NAMES, Xd as SUPPORTED_PROTOCOL_MAJOR, Jd as fetchEvents, tf as mountConversation };
