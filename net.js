/* Online link for Multiplayer games.
   Uses Firebase Realtime Database + anonymous sign-in (set up once: see SETUP-ONLINE.md).
   Rooms live at rooms/<4-digit code>. Nothing personal is stored: just nicknames, the chosen game
   and the moves of each game. Rooms delete themselves when the host leaves.
   Test double: in test mode, ?mock links two tabs/frames of the same browser instead of Firebase. */
(function (global) {
  'use strict';
  const cfg = global.FIREBASE_CONFIG || {};
  const MOCK = /[?&]mock\b/.test(location.search) && (/[?&]test\b/.test(location.search) || (global.GAME_CONFIG || {}).testMode);
  const ready = () => MOCK || !!(cfg.apiKey && cfg.databaseURL && cfg.appId && !/PASTE_/.test(JSON.stringify(cfg)));
  const LIB = ['lib/firebase/firebase-app-compat.js', 'lib/firebase/firebase-auth-compat.js', 'lib/firebase/firebase-database-compat.js'];
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = res; s.onerror = () => rej(new Error('load')); document.head.appendChild(s); });

  function firebaseLink() {
    let db, off = 0, uid = null;
    return {
      async init() {
        if (!global.firebase) for (const s of LIB) await load(s);
        const fb = global.firebase; if (!fb.apps.length) fb.initializeApp(cfg);
        db = fb.database();
        const cred = fb.auth().currentUser || (await fb.auth().signInAnonymously()).user;
        uid = cred.uid;
        db.ref('.info/serverTimeOffset').on('value', s => { off = s.val() || 0; });
      },
      get uid() { return uid; },
      now: () => Date.now() + off,
      async get(p) { return (await db.ref(p).get()).val(); },
      set: (p, v) => db.ref(p).set(v),
      update: (p, v) => db.ref(p).update(v),
      remove: p => db.ref(p).remove(),
      on(p, cb) { const r = db.ref(p), f = s => cb(s.val()); r.on('value', f); return () => r.off('value', f); },
      dropOnLeave: p => db.ref(p).onDisconnect().remove(),
      keepOnLeave: p => db.ref(p).onDisconnect().cancel(),
      async claim(p, make) { // write only if empty or stale; true when it worked
        // applyLocally = false: without it, Firebase shows this screen its own guess at once, before the server answers.
        // When two players send a move at the same moment, the loser would then apply its own move in the slot the other
        // player won, skip the winner's move for good, and wait forever (Scattergories: one screen never reached the review).
        const r = await db.ref(p).transaction(cur => (cur && cur.ts && Date.now() + off - cur.ts < 3 * 3600e3) ? undefined : make(), undefined, false);
        return r.committed;
      }
    };
  }

  function mockLink() { // two pages of the same browser share one pretend database in localStorage
    const KEY = 'gamenightMockDB', subs = [], drops = new Set();
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
    const parts = p => p.split('/').filter(Boolean);
    const at = (t, p) => parts(p).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), t);
    const put = (t, p, v) => { const ks = parts(p); let o = t; for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; } if (v === null || v === undefined) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v)); };
    const fire = () => { const t = read(); for (const s of subs) { const j = JSON.stringify(at(t, s.p) ?? null); if (j !== s.last) { s.last = j; s.cb(JSON.parse(j)); } } };
    // tabs take turns writing (like the real database), so two screens saving at once never overwrite each other
    const lock = fn => navigator.locks ? navigator.locks.request(KEY, fn) : Promise.resolve().then(fn);
    const write = f => lock(() => { const t = read(); const r = f(t); localStorage.setItem(KEY, JSON.stringify(t)); setTimeout(fire, 0); return r; });
    addEventListener('storage', e => { if (e.key === KEY) fire(); });
    addEventListener('pagehide', () => { if (drops.size) write(t => drops.forEach(p => put(t, p, null))); });
    const uid = 'u' + Math.random().toString(36).slice(2, 9);
    return {
      async init() {}, uid, now: () => Date.now(),
      async get(p) { return at(read(), p) ?? null; },
      async set(p, v) { await write(t => put(t, p, v)); },
      async update(p, v) { await write(t => { for (const k in v) put(t, p + '/' + k, v[k]); }); },
      async remove(p) { await write(t => put(t, p, null)); },
      on(p, cb) { const s = { p, cb, last: undefined }; subs.push(s); setTimeout(fire, 0); return () => subs.splice(subs.indexOf(s), 1); },
      dropOnLeave(p) { drops.add(p); }, keepOnLeave(p) { drops.delete(p); },
      async claim(p, make) { return lock(() => { const t = read(), cur = at(t, p); if (cur && cur.ts && Date.now() - cur.ts < 3 * 3600e3) return false; put(t, p, make()); localStorage.setItem(KEY, JSON.stringify(t)); setTimeout(fire, 0); return true; }); }
    };
  }

  let link = null, starting = null;
  global.NET = {
    ready,
    mock: MOCK,
    start() { // sign in (anonymous) and connect; resolves to the link
      if (!ready()) return Promise.reject(new Error('not-set-up'));
      return starting || (starting = (async () => { const l = MOCK ? mockLink() : firebaseLink(); await l.init(); link = l; return l; })().catch(e => { starting = null; throw e; }));
    },
    get link() { return link; }
  };
})(window);
