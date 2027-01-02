/* One small tree database, two drivers: Firebase Realtime Database for real phones, and a stand-in shared between
   tabs of one browser (?local) for testing. The stand-in does NOT enforce the access rules. */
"use strict";
const Net = (() => {
  const Q = new URLSearchParams(location.search), local = Q.has("local");
  const api = { local, uid: null, ready: () => local || !!window.FIREBASE_CONFIG };

  if (local) {
    const KEY = "alameen.mockdb", chan = new BroadcastChannel("alameen"), subs = new Set(), drops = [];
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
    const at = (tree, path) => path.split("/").reduce((o, k) => o?.[k], tree) ?? null;
    const fire = () => { const t = read(); for (const s of subs) { const v = JSON.stringify(at(t, s.path)); if (v !== s.last) { s.last = v; s.cb(JSON.parse(v)); } } };
    const write = (path, val) => {
      const t = read(), keys = path.split("/"), last = keys.pop();
      let o = t; for (const k of keys) o = o[k] ||= {};
      val === null ? delete o[last] : o[last] = val;
      localStorage.setItem(KEY, JSON.stringify(t)); chan.postMessage(1); setTimeout(fire, 0);
    };
    chan.onmessage = fire;
    addEventListener("storage", fire);     // a message can arrive before this tab sees the new data; this one cannot
    addEventListener("pagehide", () => drops.forEach(([p, v]) => write(p, v)));
    return Object.assign(api, {
      async init() { api.uid = Q.get("u") || sessionStorage.getItem("uid") || "u" + Math.random().toString(36).slice(2, 12); sessionStorage.setItem("uid", api.uid); },
      now: () => Date.now(), stamp: () => Date.now(),
      async get(p) { return at(read(), p); },
      async set(p, v) { write(p, v); },
      async remove(p) { write(p, null); },
      on(p, cb) { const s = { path: p, cb, last: undefined }; subs.add(s); setTimeout(fire, 0); return () => subs.delete(s); },
      onDrop(p, v) { drops.push([p, v]); },
      onLine(cb) { setTimeout(() => cb(true), 0); },
      async expired() { return Object.entries(read().expiry || {}).filter(([, t]) => t < Date.now() - 864e5).map(([c]) => c); },
    });
  }

  let db, offset = 0;
  /* a part that does not arrive must end in a message, not in waiting for ever */
  const within = (p, ms = 15000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("ما قدرنا نتصل")), ms))]);
  const load = src => within(new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("ما قدرنا نتصل")); }; s.addEventListener("error", e => e.stopPropagation()); document.head.appendChild(s); }));
  return Object.assign(api, {
    async init() {
      const v = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
      await load(v + "app-compat.js"); await load(v + "auth-compat.js"); await load(v + "database-compat.js");
      if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
      // the same anonymous id comes back after a refresh or a locked phone
      const auth = firebase.auth();
      const user = await within(new Promise(r => { const off = auth.onAuthStateChanged(u => { off(); r(u); }); }));
      api.uid = (user || (await within(auth.signInAnonymously())).user).uid;
      db = firebase.database();
      db.ref(".info/serverTimeOffset").on("value", s => offset = s.val() || 0);
    },
    now: () => Date.now() + offset,
    stamp: () => firebase.database.ServerValue.TIMESTAMP,
    async get(p) { return (await within(db.ref(p).get())).val(); },
    set: (p, v) => db.ref(p).set(v),
    remove: p => db.ref(p).remove(),
    on(p, cb) { const ref = db.ref(p), f = s => cb(s.val()); ref.on("value", f, () => cb(null)); return () => ref.off("value", f); },
    onDrop(p, v) { db.ref(p).onDisconnect().set(v); },
    onLine(cb) { db.ref(".info/connected").on("value", s => cb(!!s.val())); },
    async expired() { return Object.keys((await db.ref("expiry").orderByValue().endAt(api.now() - 864e5 - 6e4).get()).val() || {}); },
  });
})();
