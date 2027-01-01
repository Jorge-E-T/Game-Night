/* Game Night: the hub, settings, the match controller (vs computer or online) and all input. */
(function () {
  'use strict';
  const T = THREE, $ = id => document.getElementById(id), root = document.documentElement;
  const CFG = Object.assign({ name: 'GAME NIGHT', shortName: 'Game Night' }, window.GAME_CONFIG || {});
  // BUILD changes with every update, so the menu pictures are redrawn to match how the games look now
  const BUILD = '83', APP = 'gamenight', THUMB_V = 'gn-thumb-b' + BUILD + '-', ROOM_MAX = 10;
  try { Object.keys(localStorage).forEach(k => { if (k.startsWith('gn-thumb-') && !k.startsWith(THUMB_V)) localStorage.removeItem(k); }); } catch (e) {}
  const TEST = /[?&]test\b/.test(location.search) || !!CFG.testMode;

  /* ---------------- device ---------------- */
  let R1 = false, TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  function detect() {
    R1 = Math.min(innerWidth, innerHeight) <= 320 || /[?&]r1\b/.test(location.search) || /rabbit/i.test(navigator.userAgent);
    root.classList.toggle('r1', R1); root.style.setProperty('--H', innerHeight + 'px');
  }
  detect();

  /* ---------------- save ---------------- */
  const KEY = 'gamenight-v1';
  let save = { lang: /^es\b/i.test(navigator.language || '') ? 'es' : 'en', snd: true, mus: true, vib: true, gfx: 'auto', nick: '', lvl: {}, opp: {}, stats: {}, games: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) save = Object.assign(save, o); } catch (e) { /* first visit */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage full or blocked */ } };

  /* ---------------- words ---------------- */
  const t = (k, ...a) => { const v = (I18N[save.lang] || I18N.en)[k] ?? I18N.en[k]; return typeof v === 'function' ? v(...a) : v ?? k; };
  const gname = gid => t('names')[gid] || gid;
  const sortedGames = () => GAME_ORDER.slice().sort((a, b) => gname(a).localeCompare(gname(b), save.lang, { sensitivity: 'base' }));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function applyLang() {
    root.lang = save.lang;
    document.querySelectorAll('[data-t]').forEach(el => { const v = t(el.dataset.t); if (typeof v === 'string') el.innerHTML = v; });
    document.querySelectorAll('[data-ta]').forEach(el => el.setAttribute('aria-label', t(el.dataset.ta)));
    $('appName').textContent = CFG.name; document.title = CFG.shortName || CFG.name;
    renderCards(); if (M) renderPlayers();
  }

  /* ---------------- feedback ---------------- */
  const sfx = n => AUDIO.sfx(n);
  const buzz = p => { if (save.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* not allowed */ } };
  let toastT = 0;
  function toast(msg, ms = 1700) { const el = $('toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms); }
  let hintT = 0;
  function hint(msg) { const el = $('hint'); el.textContent = msg; el.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => el.classList.remove('on'), Math.max(2600, msg.length * 65)); }

  /* ---------------- overlays ---------------- */
  const stack = [];
  function openOv(id) { const el = $(id); if (!stack.includes(id)) stack.push(id); el.hidden = false; focusFirst(el); AUDIO.duck(true); }
  function closeOv(id) { id = id || stack[stack.length - 1]; if (!id) return; $(id).hidden = true; if (id === 'overOv') setTimeout(updateInsets, 0); const i = stack.indexOf(id); if (i >= 0) stack.splice(i, 1); if (!stack.length) AUDIO.duck(false); const top = stack[stack.length - 1]; if (top) focusFirst($(top)); }
  function closeAll() { while (stack.length) closeOv(); }
  const topOv = () => stack[stack.length - 1] || null;
  function focusFirst(el) { if (!R1 && !kbUsed) return; setTimeout(() => { const f = el.querySelector('.btn.go:not([disabled])') || el.querySelector('button:not([disabled]):not(.x),input'); if (f) f.focus({ preventScroll: true }); }, 30); }
  let kbUsed = false; addEventListener('keydown', () => { kbUsed = true; }, true); addEventListener('pointerdown', () => { kbUsed = false; }, true);
  document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) { sfx('ui'); closeOv(); } });

  /* ---------------- engine & hub ---------------- */
  const gl = $('gl');
  function chooseQuality() { const q = save.gfx === 'auto' ? (R1 ? 'lite' : 'full') : save.gfx; root.classList.toggle('lite', q === 'lite'); E.setQuality(q); }
  E.quality = (save.gfx === 'lite' || (save.gfx === 'auto' && R1)) ? 'lite' : 'full';
  root.classList.toggle('lite', E.quality === 'lite');
  E.init(gl);
  E.onSlow = () => { if (save.gfx === 'auto') { root.classList.add('lite'); E.setQuality('lite'); } };

  let hub = null;
  /* the hub showcase: a slowly turning walnut turntable displaying pieces from every game */
  function buildHub() {
    const st = new E.Stage({ elev: 26, size: [7.2, 1.6, 7.2], target: [0, 0, 0], sway: 1.2, key: 2.4, keyPos: [-5, 10, 6], hemi: .45, margin: .02, shadowSize: 5, shadowOpacity: .3 });
    const table = new T.Group(); st.root.add(table);
    if (!R1) {
      const wood = E.tex.wood('hub', '#5b2f17', '#24100a', '#8e5532', 61);
      const top = new T.Mesh(E.ring(0, 3.3, .32, .1, 96), E.mat.wood(wood, 0xffffff, { roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }));
      st.add(top, { cast: false });
      const rim = new T.Mesh(new T.TorusGeometry(3.28, .05, 12, 120), E.mat.metal(0xe0b354, { roughness: .2 })); rim.rotation.x = Math.PI / 2; rim.position.y = .29; st.add(rim, { cast: false });
      const felt = new T.Mesh(new T.CircleGeometry(3.05, 96), new T.MeshStandardMaterial({ color: E.col(0x3a1b6e), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = .323; felt.receiveShadow = true; st.root.add(felt);
      st.root.add(GN.blob(9.5, 9.5, .6, .002));
      st.root.remove(top); st.root.remove(rim); st.root.remove(felt); table.add(top, rim, felt);
      const Y = .33;
      const place = (obj, size, x, z, ry = 0, lift = 0) => {
        const holder = new T.Group(); holder.add(obj); holder.rotation.y = ry;
        const box = new T.Box3().setFromObject(holder), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
        const k = size / Math.max(sz.x, sz.z, sz.y * .9); obj.position.sub(new T.Vector3(c.x, box.min.y, c.z));
        const g = new T.Group(); g.add(holder); g.scale.setScalar(k); g.position.set(x, Y + lift, z); E.markShadows(g, {}); table.add(g); return g;
      };
      const H = n => GAMES[n].hero();
      const cath = H('cathedral');
      place(cath[0], 1.7, -.15, -1.55, .3);                       // the Cathedral at the back
      place(cath[1], 1.2, 1.55, -.9, -.6);                        // a castle beside it
      const ship = place(H('bship')[0], 2.3, -1.6, .35, 1.1);     // a battleship
      const [x, o] = H('ttt'); const px = place(x, .95, .45, 1.75, .4), po = place(o, .9, 1.4, 1.05);
      const ot = place(H('otrio')[0], 1.2, -.25, .35);            // a stack of Otrio rings in the middle
      const flat = d => { const g = new T.Group(); d.rotation.x = Math.PI / 2; g.add(d); return g; };
      [0, 1, 0].forEach((k, i) => place(flat(H('c4')[k]), .86, 2.2 + (i % 2) * .05, .5 - (i % 2) * .04, 0, i * .24)); // a little stack of discs
      const stand = place(H('c4')[0], .9, -1.15, 1.8, .5);         // a red disc standing on edge
      if (GAMES.santorini) place(H('santorini')[0], 1.1, -2.05, -1.2, .5); // a little Santorini tower with its blue dome
      const bob = [px, po, stand, ot, ship].map((g, i) => ({ g, y: g.position.y, ph: i * 1.3 }));
      st.onUpdate(dt => {
        const tm = E.time / 1000; table.rotation.y += dt * .00009;
        for (const b of bob) b.g.position.y = b.y + (b === bob[4] ? 0 : Math.max(0, Math.sin(tm * 1.4 + b.ph)) * .06);
        px.rotation.y += dt * .0003; po.rotation.y -= dt * .0002;
      });
    }
    let sparkT = 0;
    st.onUpdate(dt => {
      const { W, H } = E.size(), narrow = W / Math.max(1, H - E.inset.top - E.inset.bottom) < 1.25;
      if (narrow !== st.narrow) { st.narrow = narrow; st.frame({ size: narrow ? [6.8, 1.4, 6.8] : [6.6, 1.4, 6.6], elev: narrow ? 30 : 24 }); }
      sparkT += dt;
      if (sparkT > 160 && !R1) { sparkT = 0; st.particles.emit({ pos: new T.Vector3((Math.random() - .5) * 7, .6 + Math.random() * 2.2, (Math.random() - .5) * 7), count: 1, color: 0xfff1b0, color2: 0xff9de2, speed: .15, size: .1, life: 2400, gravity: .12, fade: 'in-out' }); }
    });
    return st;
  }

  /* ---------------- cards & thumbnails ---------------- */
  const CARD_TINT = { carc: ['#8bc05a', '#3a5a20'], pandemic: ['#4fd1ff', '#0a2a4a'], scatter: ['#ff6a5a', '#2a3c8a'], mancala: ['#d88a4a', '#4a2208'], trouble: ['#ff6a5a', '#2a3a8c'], azul: ['#7fc0ff', '#1a3a7a'], codenames: ['#efe3c6', '#1e3a2a'], clue: ['#e8d79a', '#6a1e1e'], ttr: ['#efe2c0', '#8a3a1e'], catan: ['#f3d68a', '#1f6fb0'], hive: ['#f1e8d2', '#2d5a4a'], telestrations: ['#f5efe0', '#3a6f8f'], monopoly: ['#d8ecd9', '#1f7a3e'], qwirkle: ['#3a3a40', '#0e0e12'], diamant: ['#e0a04a', '#6b3412'], ligretto: ['#4fd18a', '#1d6b4a'], spotit: ['#ff8a4c', '#b0234f'], ttt: ['#c06bff', '#5a1fc4'], otrio: ['#ff9b6a', '#8a2c63'], cathedral: ['#7fb2e6', '#2b4475'], c4: ['#6fd3ff', '#2346c4'], bship: ['#2f8fc0', '#07304d'], santorini: ['#8fdcff', '#1f6fb8'], checkers: ['#e05a4a', '#5a1a14'], reversi: ['#3fc47e', '#0e4a2c'], quoridor: ['#d79a5a', '#4a2614'], chinese: ['#ff8a5a', '#6a1f3e'], parcheesi: ['#ffcf4a', '#2a3e8c'], mastermind: ['#9c7cff', '#2a1660'], uno: ['#ff5a4a', '#1a6a44'], guesswho: ['#5aa8ff', '#6a1f6e'], bg: ['#c8844a', '#2a1a10'], sweet: ['#ff9ac8', '#7a4ac0'], life: ['#6ad08a', '#1f5a8a'], words: ['#f0c070', '#1f5f4a'], chess: ['#d8b07a', '#3a2212'], domino: ['#6ad0b8', '#16404a'], mahjong: ['#ff8a6a', '#6a1424'] };
  const THEME_BG = { carc: ['#6f9a3e', '#34501c', '#121c08'], pandemic: ['#1a4a7a', '#0a1e3a', '#030a16'], scatter: ['#3a52b8', '#1a2462', '#080c26'], mancala: ['#b5652a', '#5a2a0e', '#1e0c04'], trouble: ['#e8504a', '#7a1a2a', '#1e0610'], azul: ['#3a7ac8', '#163a70', '#061428'], codenames: ['#2a4a3a', '#14261c', '#050c08'], clue: ['#6a2a2a', '#3a1414', '#140606'], ttr: ['#6b4a2e', '#3a2414', '#140a04'], catan: ['#2f86c8', '#164f80', '#06203a'], hive: ['#2f6a58', '#173a30', '#06140f'], telestrations: ['#3a6f8f', '#1f3f5a', '#0b1a28'], monopoly: ['#2f8f55', '#145a33', '#06240f'], qwirkle: ['#3b3f4a', '#1a1c22', '#08090c'], diamant: ['#4a2e18', '#22140a', '#0a0503'], ligretto: ['#46c983', '#1a5e40', '#071f15'], spotit: ['#ff7a4a', '#9c1f52', '#2a0818'], ttt: ['#b25cff', '#4f1ab8', '#170838'], otrio: ['#ff8f5a', '#8a2c63', '#250a25'], cathedral: ['#6aa0d8', '#2b4475', '#0e1630'], c4: ['#5ec8ff', '#2546b8', '#0b1446'], bship: ['#2a7ca8', '#0c3653', '#03101d'], santorini: ['#9fe2ff', '#2a7fd0', '#0a2a5c'], checkers: ['#ff7a5c', '#8a2418', '#2a0806'], reversi: ['#5ce0a0', '#16704a', '#062418'], quoridor: ['#f0b878', '#8a4a20', '#2a1206'], chinese: ['#ffa47a', '#a8325a', '#2a0a1e'], parcheesi: ['#ffd86a', '#3a56b8', '#0e1640'], mastermind: ['#b9a0ff', '#4a2ab8', '#140a3a'], uno: ['#5ee0a0', '#17704a', '#06241a'], guesswho: ['#ffb36a', '#c0406a', '#2a0a2e'], bg: ['#d8a070', '#6a3a1c', '#1e0e06'], sweet: ['#ffc2dc', '#c06ab0', '#3a1650'], life: ['#9ee6a8', '#3a8ac0', '#0e2a40'], words: ['#ffe0a0', '#2f7a5c', '#0a2a20'], chess: ['#e0c090', '#6a4426', '#1a0e06'], domino: ['#7ad8c0', '#1d5a66', '#061a22'], mahjong: ['#ffa080', '#9a1f34', '#2a0610'] };
  const THUMB_ZOOM = { mancala: 1.55, codenames: 1.12, clue: 1.05, chess: 1.15, checkers: 1.12, reversi: 1.12, quoridor: 1.12, bg: 1.08, words: 1.1, diamant: 1.6, hive: 1.55, ligretto: 1.45, telestrations: 1.6, spotit: 1.3, uno: 1.3, domino: 1.45, mahjong: 1.25, chinese: 1.3, mastermind: 1.15, qwirkle: 1.5, monopoly: 1.15, otrio: 1.12, parcheesi: 1.1, ttr: 1.15, cathedral: 1.1, sweet: 1.05, guesswho: 1.05 };
  const thumbs = {};
  function renderCards() {
    $('cards').innerHTML = sortedGames().map((gid, i) => `<button class="gcard" role="listitem" data-g="${gid}" style="--c1:${CARD_TINT[gid][0]};--c2:${CARD_TINT[gid][1]};animation-delay:${i * 70}ms"><div class="art"><img alt="" ${thumbs[gid] ? `src="${thumbs[gid]}" class="on"` : ''}></div><div class="meta"><b>${esc(gname(gid))}</b><small>${esc(t('tags')[gid])}</small></div></button>`).join('');
  }
  $('cards').addEventListener('click', e => { const b = e.target.closest('.gcard'); if (!b) return; AUDIO.init(); sfx('ui'); openSheet(b.dataset.g); });
  function makeThumb(gid) {
    try { const c = localStorage.getItem(THUMB_V + gid); if (c) return c; } catch (e) { /* none */ }
    /* previews are drawn as on a landscape screen, so games that pull the camera back for tall phones still fill the picture */
    const realSize = E.size; E.size = () => ({ W: 1200, H: 900 });
    try {
    const G = GAMES[gid], v = new G.View(G, Object.assign(makeCtx(), { hud: null, mySeat: () => 0 }));
    const st = v.build(); v.demo('thumb');
    const w = R1 ? 240 : 560, h = Math.round(w * .75);
    for (let i = 0; i < 3; i++) st.update(16);
    /* frame every preview the same way: the board and its pieces filling the picture, not a far-off table */
    const tz = THUMB_ZOOM[gid] || 1; if (tz !== 1 && st.view) { st.view.zoom = tz; st.view.pan.set(0, 0, 0); }
    const [a, b, c] = THEME_BG[gid];
    const url = E.snapshot(st, w, h, (x, W, H) => { const g = x.createRadialGradient(W / 2, -H * .1, 0, W / 2, H * .3, W * .95); g.addColorStop(0, a); g.addColorStop(.55, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    v.dispose();
    try { localStorage.setItem(THUMB_V + gid, url); } catch (e) { /* quota */ }
    return url;
    } finally { E.size = realSize; }
  }
  async function makeThumbs() {
    for (const gid of GAME_ORDER) {
      if (thumbs[gid]) continue;
      await new Promise(r => setTimeout(r, 40));
      try { thumbs[gid] = makeThumb(gid); } catch (e) { console.warn('thumb', gid, e); continue; }
      const img = document.querySelector(`.gcard[data-g="${gid}"] img`); if (img) { img.src = thumbs[gid]; requestAnimationFrame(() => img.classList.add('on')); }
      if (sheetG === gid) $('shArt').src = thumbs[gid];
    }
  }

  /* ---------------- hub & sheet ---------------- */
  function setTheme(th) { document.body.dataset.theme = th; }
  function goHub() {
    closeAll(); endMatch();
    $('hud').hidden = true; $('hub').hidden = false; setTheme('hub');
    E.setStage(hub); updateInsets();
    setTimeout(() => { if (R1 || kbUsed) { const f = document.querySelector('.gcard'); if (f) f.focus({ preventScroll: true }); } }, 60);
  }
  /* player counts a game allows, e.g. Chinese Checkers [2,3,4,6]; others: every number from min to max */
  const counts = G => G.counts || Array.from({ length: G.max - G.min + 1 }, (_, i) => G.min + i);
  /* the version of a family the player picked on its screen (Mahjong: Hong Kong, Riichi, ...) */
  /* hints (which cards or tiles you can play): on unless switched off for that game */
  GN.hintsOn = fam => !(save.hints && save.hints[fam] === false);
  const verOf = gid => { const f = GN.FAM[gid], v = (save.ver || {})[gid]; return f && f.includes(v) ? v : gid; };
  const oppChoices = G => (G.soloCounts || counts(G)).map(n => n - 1).filter(o => o >= 1 && o <= G.soloMax); // a game can play solo only at some sizes (Mahjong: always 4)
  const seatsFor = (G, have) => Math.max(0, ...counts(G).filter(n => n <= have)); // most players that can sit down
  let sheetG = null;
  function openSheet(gid) {
    sheetG = gid; const fam = GN.FAM[gid], vg = verOf(gid), G = GAMES[vg];
    $('shName').textContent = gname(gid); $('shTag').textContent = t('tags')[vg] || t('tags')[gid];
    if (thumbs[gid]) $('shArt').src = thumbs[gid]; else $('shArt').removeAttribute('src'); /* no picture yet: show nothing rather than a broken image */
    $('shVerBox').hidden = !fam;
    $('shVer').classList.toggle('wrap', !!fam && fam.length > 3); /* more than three versions: two rows, so none is cut off */
    if (fam) $('shVer').innerHTML = fam.map(id => `<button data-v="${id}" aria-pressed="${id === vg}">${(t('verNames') || {})[id] || gname(id)}</button>`).join('');
    $('shLevel').hidden = $('shLvlLab').hidden = !!G.noAI; $('shMp').hidden = !!G.soloOnly; // Solitaire has no computer and no online game
    gid = vg;
    const lvl = save.lvl[gid] || 'normal';
    $('shLevel').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === lvl));
    $('shHintBox').hidden = !G.hintsOption; if (G.hintsOption) { const on = GN.hintsOn(sheetG); $('shHint').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'on') === on)); }
    const ch = oppChoices(G); $('shOppBox').hidden = ch.length < 2;
    const opp = ch.includes(save.opp[gid]) ? save.opp[gid] : ch[0];
    $('shOpp').innerHTML = ch.map(v => `<button data-v="${v}" aria-pressed="${v === opp}">${v}</button>`).join('');
    const st = (save.stats[gid] || {})[lvl];
    $('shRec').textContent = G.noAI ? (st ? t('recordSolo', st.w || 0, st.l || 0) : t('noRecordSolo')) : st ? t('record', st.w || 0, st.l || 0, st.d || 0) : t('noRecord');
    { const sp = $('shPlay').querySelector('span'); sp.dataset.t = G.noAI ? 'play' : 'vsComputer'; sp.textContent = t(sp.dataset.t); } // a game for one is just "Play"
    /* an online-only game (Telestrations): no computer players, only Multiplayer */
    $('shPlay').hidden = !!G.onlineOnly; if (G.onlineOnly) { $('shLevel').hidden = $('shLvlLab').hidden = $('shOppBox').hidden = true; $('shRec').textContent = t('onlineOnly'); }
    openOv('sheetOv');
  }
  $('shHint').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sfx('tick'); save.hints = save.hints || {}; save.hints[sheetG] = b.dataset.v === 'on'; persist(); openSheetRefresh(); });
  $('shLevel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sfx('tick'); save.lvl[verOf(sheetG)] = b.dataset.v; persist(); openSheetRefresh(); });
  $('shOpp').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sfx('tick'); save.opp[verOf(sheetG)] = +b.dataset.v; persist(); openSheetRefresh(); });
  $('shVer').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sfx('tick'); save.ver = save.ver || {}; save.ver[sheetG] = b.dataset.v; persist(); openSheetRefresh(); });
  function openSheetRefresh() { const id = sheetG; const keep = document.activeElement; closeOv('sheetOv'); openSheet(id); if (keep && keep.isConnected) keep.focus({ preventScroll: true }); }
  $('shPlay').onclick = () => { sfx('start'); startSolo(verOf(sheetG)); };
  $('shMp').onclick = () => { sfx('ui'); openMp(verOf(sheetG)); };
  $('shHow').onclick = () => { sfx('ui'); openHelp(verOf(sheetG)); };
  /* How to play: the rules, the controls for phone / computer / rabbit r1, and the shared notes */
  let helpG = null;
  function openHelp(gid) {
    helpG = gid;
    $('helpTitle').textContent = gname(gid);
    const li = a => a.map(r => `<li>${r}</li>`).join('');
    $('helpList').innerHTML = li(t('rules')[gid]);
    const ctl = t('ctl')[gid] || [], order = R1 ? [2, 0, 1] : TOUCH ? [0, 1, 2] : [1, 0, 2]; // the device in use comes first
    $('helpCtl').innerHTML = li(order.map(i => ctl[i]).filter(Boolean).concat(t('zoomHelp')));
    $('helpMore').innerHTML = li([t('helpLevels'), t('helpMp'), t('helpMenu')]);
    $('tutBtn').hidden = !(t('tut') || {})[gid] || !!(M && M.online) || !!(GAMES[gid] && GAMES[gid].onlineOnly); /* online-only games teach in the first online game */
    openOv('helpOv');
  }
  $('tutBtn').onclick = () => { sfx('start'); startSolo(helpG, { tut: true }); };

  /* ---------------- tutorial: short lessons on the first game, each finished by doing it ---------------- */
  const TUT_ON = {
    codenames: [['guess'], ['guess', 'pass']], cnspy: [['clue'], ['clue']], cnduet: [['guess'], ['guess', 'pass']], cnduetspy: [['clue'], ['clue']],
    ttt: [['move'], ['move']], c4: [['move'], ['move']],
    otrio: [['size'], ['move'], ['move']],
    cathedral: [['move'], ['pick'], ['move'], ['move']],
    bship: [['select'], ['ready'], ['move'], ['move']],
    santorini: [['move', 2], ['pick', 'cycle'], ['moved', 'move'], ['move']],
    checkers: [['pick', 'move'], ['move'], ['move']], reversi: [['move'], ['move']],
    quoridor: [['move'], ['wallmode'], ['move'], ['move']], chinese: [['pick', 'move'], ['move'], ['move']],
    parcheesi: [['move'], ['move'], ['pick', 'move'], ['move']], mastermind: [['color'], ['move'], ['move']],
    uno: [['play', 'draw'], ['move', 2], ['uno', 'move'], ['move']],
    unoflip: [['target'], ['play', 'draw'], ['move', 2]], unonm: [['target'], ['play', 'draw'], ['move', 2]], unowild: [['target'], ['play', 'draw'], ['move', 2]], unoattack: [['target'], ['play', 'draw'], ['move', 2]], unoflex: [['target'], ['play', 'draw'], ['move', 2]], guesswho: [['ready'], ['ask'], ['ask'], ['guessmode', 'pick'], ['ask', 'guess']],
    bg: [['roll'], ['select'], ['move'], ['move', 2]], sweet: [['draw'], ['draw'], ['draw']], life: [['choose'], ['spin'], ['spin', 2], ['spin']], words: [['select'], ['place'], ['play'], ['play']],
    chess: [['pick'], ['move'], ['move', 2]],
    domino: [['setup'], ['play'], ['play', 2]],
    domino6: [['setup'], ['play'], ['play', 2]],
    ttr: [['keep'], ['draw'], ['claim']],
    clue: [['roll'], ['suggest'], ['accuse']],
    catan: [['settle'], ['road'], ['roll']],
    hive: [['place', 'queen'], ['queen'], ['move']],
    telestrations: [['sketch'], ['guess'], ['award']],
    monopoly: [['roll'], ['buy'], ['end']],
    qwirkle: [['select'], ['place'], ['play']],
    mancala: [['sow'], ['sow']],
    carc: [['spot'], ['place']],
    pandemic: [['city'], ['city']], pandemic4: [['city'], ['city']], pandemic6: [['city'], ['city']],
    scatter: [['roll'], ['write'], ['review']],
    trouble: [['pop'], ['move']], trouble2: [['pop'], ['move']], azul: [['take'], ['place']],
    diamant: [['dec'], ['dec'], ['dec']],
    ligretto: [['rounds'], ['play'], ['flip', 'play']],
    spotit: [['mode'], ['spot'], ['spot', 2]],
    mahjong: [['setup'], ['discard'], ['discard', 2]],
    mjsol: [['select'], ['match'], ['match', 2]],
    mjriichi: [['setup'], ['discard'], ['discard', 2]],
  };
  const devKey = () => R1 ? 'r' : TOUCH ? 't' : 'k';
  let TUT = null;
  function tutStart(gid) {
    const lessons = (t('tut') || {})[gid], on = TUT_ON[gid]; if (!lessons || !on) return;
    TUT = { gid, i: 0, n: 0, lessons, on }; tutShow();
  }
  function tutShow() {
    if (!TUT) { $('coach').hidden = true; updateInsets(); return; }
    const L = TUT.lessons[TUT.i], d = devKey();
    $('coachStep').textContent = t('tutStep', TUT.i + 1, TUT.lessons.length);
    $('coachText').textContent = L[d] || L.t; $('coach').classList.remove('good'); $('coach').hidden = false;
    updateInsets();
  }
  function tutEvent(name) {
    if (!TUT || !M || (M.online && !(GAMES[M.gid] && GAMES[M.gid].onlineOnly))) return; /* online-only games teach during the online game */
    // find the first lesson from here that this action completes (so skipping ahead never gets stuck)
    for (let j = TUT.i; j < TUT.on.length; j++) {
      const [ev, ...rest] = TUT.on[j], names = [ev, ...rest.filter(x => typeof x === 'string')], need = rest.find(x => typeof x === 'number') || 1;
      if (!names.includes(name)) continue;
      if (j === TUT.i && ++TUT.n < need) return;
      TUT.i = j + 1; TUT.n = 0;
      if (TUT.i >= TUT.lessons.length) { tutEnd(true); return; }
      $('coachText').textContent = t('tutGood'); $('coach').classList.add('good'); sfx('claim');
      const keep = TUT; setTimeout(() => { if (TUT === keep) tutShow(); }, 900);
      return;
    }
  }
  function tutEnd(done) {
    if (!TUT) return;
    save.tut = save.tut || {}; save.tut[TUT.gid + devKey()] = 1; persist();
    TUT = null; $('coach').hidden = true; updateInsets();
    if (done) { toast(t('tutDone'), 2200); sfx('win'); }
  }
  $('coachSkip').onclick = () => { sfx('ui'); tutEnd(false); };
  $('helpDone').onclick = () => { sfx('ui'); closeOv('helpOv'); };

  /* ---------------- settings ---------------- */
  function renderSettings() {
    $('sLang').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === save.lang));
    $('sGfx').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === save.gfx));
    $('sSnd').checked = save.snd; $('sMus').checked = save.mus; $('sVib').checked = save.vib;
  }
  $('setBtn').onclick = () => { AUDIO.init(); sfx('ui'); renderSettings(); openOv('setOv'); };
  $('pSet').onclick = () => { sfx('ui'); renderSettings(); openOv('setOv'); };
  $('setDone').onclick = () => { sfx('ui'); closeOv('setOv'); };
  $('sLang').onclick = e => { const b = e.target.closest('button'); if (!b) return; save.lang = b.dataset.v; persist(); applyLang(); renderSettings(); if (stack.includes('sheetOv')) { $('shName').textContent = gname(sheetG); $('shTag').textContent = t('tags')[sheetG]; } };
  $('sGfx').onclick = e => { const b = e.target.closest('button'); if (!b) return; save.gfx = b.dataset.v; persist(); chooseQuality(); renderSettings(); sfx('tick'); };
  $('sSnd').onchange = () => { save.snd = $('sSnd').checked; AUDIO.sound = save.snd; persist(); sfx('ui'); };
  $('sMus').onchange = () => { save.mus = $('sMus').checked; persist(); AUDIO.init(); AUDIO.setMusic(save.mus); };
  $('sVib').onchange = () => { save.vib = $('sVib').checked; persist(); buzz(20); };
  AUDIO.sound = save.snd;

  /* =====================================================================
     MATCH: one game being played, against the computer or online
     ===================================================================== */
  let M = null;
  function makeCtx() {
    return {
      onMove: m => humanMove(m), sfx, buzz, t, toast, hint, event: n => tutEvent(n),
      hud: $('hudBottom'),
      mySeat: () => M ? (M.me != null ? M.me : 0) : 0,
      spectator: () => !!(M && M.me == null),
      refreshHud: () => updateInsets(),
      touch: () => TOUCH && !R1,
      tutoring: () => !!TUT,
      name: i => M && M.seats[i] ? seatName(i) : '',
    };
  }
  function seatName(i) { const s = M.seats[i]; if (!s) return t('cpuN', i - M.seats.length + 1); // a computer filling an empty seat inside the game (Mahjong)
    return s.kind === 'me' ? (M.online ? s.name : t(M.G.youLabel || 'you')) : s.name; } // a game can call the local player something else
  function startSolo(gid, o = {}) {
    // the tutorial runs on the first game of each game on this device, or when asked for (then: you start, vs Easy)
    const tut = o.tut || !(save.tut || {})[gid + devKey()];
    const G = GAMES[gid], level = o.tut ? 'easy' : (save.lvl[gid] || 'normal'), opp = (o.tut ? oppChoices(G)[0] : (oppChoices(G).includes(save.opp[gid]) ? save.opp[gid] : oppChoices(G)[0])) || 0, n = 1 + opp; // 0: a game for one (Solitaire)
    const g = save.games[gid] = (save.games[gid] || 0) + 1; persist();
    const seats = [{ kind: 'me', name: t('you') }];
    for (let i = 1; i < n; i++) seats.push({ kind: 'ai', name: n > 2 ? t('cpuN', i) : t('computer'), level });
    startMatch({ gid, seats, me: 0, first: tut ? 0 : (g - 1) % n, level: o.tut ? null : level, aiLevel: level });
    if (tut) tutStart(gid);
  }
  function startMatch(o) {
    closeAll(); endMatch(); TUT = null; $('coach').hidden = true;
    const G = GAMES[o.gid];
    M = { gid: o.gid, G, n: o.seats.length, seats: o.seats, me: o.me, level: o.level, online: !!o.online, round: o.round || 0, first: o.first, applied: 0, seen: 0, rdy: {}, priv: {}, q: Promise.resolve(), over: false, lock: false, token: Math.random(), lastTurn: null };
    M.state = G.init({ n: M.n, first: o.first, seed: o.seed });
    if (G.private) M.seats.forEach((s, i) => { if (s.kind === 'me' || s.kind === 'ai') M.priv[i] = G.initPrivate(i, Math.random); });
    $('hub').hidden = true; $('hud').hidden = false; $('hudBottom').innerHTML = ''; setTheme(G.theme);
    M.view = new G.View(G, makeCtx());
    const st = M.view.build(); E.setStage(st); setTimeout(() => { showZoom(); placeZoom(); }, 0); // a new table starts fitted, zoom buttons in step
    if (M.view.setPrivate && M.priv[M.me]) M.view.setPrivate(M.priv[M.me]);
    renderPlayers(); updateInsets();
    const token = M.token;
    M.view.sync(M.state, null).then(() => { if (M && M.token === token) { sfx('start'); pump(); } });
    if (R1) hint(t('hintHw'));
  }
  function endMatch() {
    if (TUT) { TUT = null; $('coach').hidden = true; }
    if (!M) return;
    M.token = -1; M.over = true;
    if (M.view) { E.cancelTweens(); M.view.dispose(); }
    $('hudBottom').innerHTML = ''; $('status').textContent = '';
    M = null;
  }
  function humanMove(m) {
    if (!M || M.over || M.lock || M.busy) return;
    const t0 = M.G.turn(M.state);
    if (m && m.t === 'ready') { if (t0 !== -2 || M.state.ready[M.me]) return; }
    else if (t0 !== -3 && t0 !== M.me && !(M.G.anytime && M.me != null && M.G.anytime(M.state, m, M.me))) return; // some calls (UNO!) can be made out of turn; -3: everyone plays at once
    commit(m, M.me);
    tutEvent(m && m.t === 'ready' ? 'ready' : 'move');
  }
  function commit(m, seat) {
    if (!M || M.over) return;
    if (M.online) {
      const L = NET.link; if (!L || !MPL) return;
      M.lock = true;
      // every move, Ready included, goes into one ordered log, so all screens apply the same moves in the same order.
      // Claim the next free slot; if another screen took it first, wait for that move to arrive and try the next slot,
      // as long as this move still makes sense then.
      const token = M.token;
      const still = () => { if (!M || M.token !== token || M.over) return false; const st = M.state, tn = M.G.turn(st);
        if (m && m.t === 'ready') return tn === -2 && !st.ready[seat];
        return tn === seat || tn === -3 || !!(M.G.anytime && M.G.anytime(st, m, seat)); };
      const attempt = tries => L.claim(roomPath() + '/g/m/' + mkey(M.seen), () => ({ s: seat, m, ts: L.now() })).then(ok => {
        if (ok || !M || M.token !== token) return;
        if (tries >= 8) { M.lock = false; return; }
        setTimeout(() => { if (!M || M.token !== token) return; M.q.then(() => { if (still()) attempt(tries + 1); else if (M && M.token === token) M.lock = false; }); }, 300);
      }).catch(() => { if (M) M.lock = false; toast(t('mpNoNet')); });
      attempt(0);
      return;
    }
    enqueue(() => applyMove(m, seat));
  }
  const mkey = i => 'k' + String(i).padStart(4, '0');
  function enqueue(fn) { const token = M.token; M.q = M.q.then(() => (M && M.token === token) ? fn() : null).catch(e => console.error(e)); }
  async function applyMove(m, seat, fromLog) {
    if (!M || M.over) return;
    const token = M.token;
    M.busy = true; M.view.setTurn(null);
    M.state = M.G.apply(M.state, m, seat);
    if (fromLog) M.applied++;
    M.lock = false;
    renderPlayers(); setStatus('');
    try { await M.view.sync(M.state, { move: m, seat }); } catch (e) { console.error(e); } // a display problem must never freeze the game
    if (!M || M.token !== token) return;
    M.busy = false;
    renderPlayers(); pump();
  }
  function pump() {
    if (!M || M.over || M.busy) return;
    const G = M.G, s = M.state, res = G.result(s);
    if (res) return finish(res);
    const tn = G.turn(s);
    if (tn === -3) { /* a speed game: everyone plays at once. Each computer looks again after every move, and plays after its own reaction time */
      M.view.setTurn(M.me); setStatus(t(G.myStatus ? G.myStatus(s) : 'yourTurn'), true);
      const token = M.token, snap = s;
      M.seats.forEach((st, i) => { if (st.kind !== 'ai') return; const mv = G.ai(snap, i, st.level, Math.random); if (!mv) return;
        setTimeout(() => { if (M && M.token === token && M.state === snap && !M.busy) commit(mv, i); else if (M && M.token === token && M.state === snap) setTimeout(() => M && M.state === snap && pump(), 120); }, Math.max(40, mv.wait || 800)); });
      return;
    }
    if (tn === -2) { // everyone sets up at once (Battleship)
      M.seats.forEach((st, i) => { if (st.kind === 'ai' && !s.ready[i]) enqueue(() => applyMove({ t: 'ready' }, i)); });
      if (M.me != null && !s.ready[M.me]) { M.view.setTurn(M.me); setStatus(''); }
      else { M.view.setTurn(null); const wait = M.seats.findIndex((st, i) => !s.ready[i] && i !== M.me); setStatus(wait >= 0 ? t(G.setupWait || 'theyAreSetting', esc(seatName(wait))) : t(G.setupAll || 'settingUp'), false, true); } // each game words its own setup step
      return;
    }
    const kind = M.seats[tn].kind;
    if (G.private && s.pending && (tn === M.me || kind === 'ai')) { // my screen answers a shot fired at me
      M.view.setTurn(null);
      const token = M.token; setTimeout(() => { if (M && M.token === token && !M.busy) commit(G.reply(M.state, M.priv[tn], tn), tn); }, 120);
      return;
    }
    if (tn === M.me) {
      M.view.setTurn(tn); setStatus(t(G.myStatus ? G.myStatus(s) : 'yourTurn'), true);
      if (M.lastTurn !== tn && M.n > 1) { sfx('turn'); buzz(15); }
      M.lastTurn = tn; return;
    }
    M.lastTurn = tn;
    M.view.setTurn(null);
    if (G.private && s.pending) { setStatus(''); return; } // waiting for the other screen to answer
    if (kind === 'ai') {
      setStatus(`${esc(seatName(tn))} · ${t('thinking')}`, false, true);
      const token = M.token, t0 = performance.now(), snap = s;
      setTimeout(() => {
        if (!M || M.token !== token || M.state !== snap) return;
        const mv = G.ai(snap, tn, M.seats[tn].level, Math.random);
        const pace = typeof G.aiPace === 'function' ? G.aiPace(snap) : G.aiPace, wait = Math.max(0, (pace || (G.id === 'bship' ? 450 : 650)) + Math.random() * (pace ? 200 : 450) - (performance.now() - t0));
        setTimeout(() => { if (M && M.token === token && M.state === snap && mv != null) commit(mv, tn); }, wait);
      }, 60);
    } else setStatus(t('waitingFor', esc(seatName(tn))), false, true);
  }
  function setStatus(html, me = false, dots = false) {
    const el = $('status'); el.className = me ? 'me' : ''; el.innerHTML = html ? (dots ? html.replace(/…$/, '') + '<span class="dots"></span>' : html) : '';
  }
  function renderPlayers() {
    if (!M) return;
    const G = M.G, s = M.state, tn = G.turn(s), cur = tn === -2 ? -1 : (G.private && s.pending ? s.pending.by : tn);
    $('players').innerHTML = M.seats.map((st, i) => {
      const col = G.seatColor(s, i), mark = G.seatMark ? G.seatMark(s, i) : '', chip = G.chip ? G.chip(s, i) : '', pill = G.pill ? G.pill(s, i, t) : '';
      const ready = tn === -2 && s.ready[i] ? ' ✓' : '';
      const sub = G.id === 'cathedral' ? `${chip} ${t('squaresLeft')}` : chip;
      return `<div class="pl ${i === cur ? 'on' : ''} ${st.gone ? 'out' : ''}"><i style="background:${col}">${esc(mark)}</i><span>${esc(seatName(i))}${st.kind === 'ai' && st.level ? ` <em>${esc(t(st.level))}</em>` : ''}${ready}${pill ? ` <b class="pl-pill">${esc(pill)}</b>` : ''}</span>${sub ? `<em>${esc(sub)}</em>` : ''}</div>`;
    }).join('');
    updateInsets();
  }
  function finish(res) {
    if (M.over) return;
    M.over = true; M.view.setTurn(null); setStatus('');
    renderPlayers();
    M.view.win(res);
    const me = M.me, won = res.coop ? !!res.won && me != null : !res.draw && me != null && res.winners.includes(me), lost = res.coop ? !res.won && me != null : !res.draw && me != null && !won; // coop: the whole team wins or loses together
    if (won) { sfx('win'); buzz([40, 60, 120]); const st = E.getStage(); st.confetti.burst(st.view.target.clone().add(new T.Vector3(0, 1.2, 0)), ['#ffd45c', '#ff5c93', '#4ff0c0', '#7aa8ff', '#ffffff', '#ff8a3d']); }
    else if (lost) { sfx('lose'); buzz(80); } else sfx(res.draw ? 'draw' : 'win');
    if (!M.online && M.level) {
      const st = (save.stats[M.gid] = save.stats[M.gid] || {}), r = st[M.level] = st[M.level] || { w: 0, l: 0, d: 0 };
      if (won) r.w++; else if (lost) r.l++; else r.d++; persist();
    }
    const token = M.token;
    setTimeout(() => { if (M && M.token === token) showOver(res); }, M.G.overDelay ? M.G.overDelay(res, M.state) : M.G.id === 'bship' ? 1900 : 1500); // a game can ask for time to show its own ending first
  }
  function showOver(res, why) {
    const me = M.me;
    let icon = '🏆', title, sub = '';
    if (why) { icon = '👋'; title = t('abandoned'); sub = why; }
    else if (res.coop) { icon = res.won ? '🏆' : '☣️'; title = t(res.won ? 'coopWin' : 'coopLose'); }
    else if (res.draw) { icon = '🤝'; title = t('draw'); }
    else if (me != null && res.winners.includes(me)) { icon = '🏆'; title = t('youWin'); }
    else if (me != null) { icon = '💫'; title = M.online || M.n > 2 ? t('winsTitle', seatName(res.winners[0])) : t('youLose'); }
    else title = t('wins', seatName(res.winners[0]));
    if (!why && M.gid === 'cathedral' && res.left) sub = M.seats.map((s, i) => `${seatName(i)}: ${res.left[i]} ${t('squaresLeft')}`).join(' · ');
    else if (!why && M.G.overSub) { try { sub = M.G.overSub(res, t, seatName, M.me) || ''; } catch (e) { sub = ''; } } // a game can explain how it ended
    $('ovIcon').textContent = icon; $('ovTitle').textContent = title; $('ovSub').textContent = sub; $('ovSub').hidden = !sub;
    // standings for 3+ players
    const st = $('ovStand');
    if (!why && M.n > 2 && !res.coop) { st.hidden = false; st.innerHTML = M.seats.map((s, i) => ({ i, w: res.winners && res.winners.includes(i) })).sort((a, b) => b.w - a.w).map(e => `<li class="${e.i === me ? 'me' : ''}"><i style="background:${M.G.seatColor(M.state, e.i)}"></i><span>${esc(seatName(e.i))}</span><b>${e.w ? '🏆' : ''}</b></li>`).join(''); }
    else st.hidden = true;
    const again = $('ovAgain'), menu = $('ovMenu');
    if (M.online) {
      const host = MPL && MPL.role === 'host';
      again.disabled = !host || !!why; again.textContent = host ? t('rematch') : t('waitRematch');
      menu.textContent = host ? t('mpBackRoom') : t('leave');
    } else { again.disabled = false; again.textContent = t('playAgain'); menu.textContent = t('menu'); }
    openOv('overOv');
    requestAnimationFrame(() => { const c = $('overOv').querySelector('.card').getBoundingClientRect(); E.inset = { top: E.inset.top, bottom: Math.max(E.inset.bottom, innerHeight - c.top + 6) }; const st = E.getStage(); if (st) st.frame({}); });
  }
  $('ovAgain').onclick = () => {
    sfx('start');
    if (M && M.online) { if (MPL && MPL.role === 'host') mpStart(); return; }
    const gid = M ? M.gid : sheetG; startSolo(gid);
  };
  $('ovMenu').onclick = () => {
    sfx('ui');
    if (M && M.online && MPL && MPL.role === 'host') { goHub(); MPL.view = 'room'; renderMp(); openOv('mpOv'); return; }
    if (M && M.online) mpCleanup();
    goHub();
  };

  /* ---------------- pause / leave ---------------- */
  function openPause() { if (!M) return; sfx('ui'); openOv('pauseOv'); }
  $('pauseBtn').onclick = () => { AUDIO.init(); openPause(); };
  $('resumeBtn').onclick = () => { sfx('ui'); closeOv('pauseOv'); };
  $('pHow').onclick = () => { sfx('ui'); openHelp(M ? M.gid : sheetG); };
  $('pLeave').onclick = () => { sfx('ui'); if (M && !M.over) openOv('leaveOv'); else leaveNow(); };
  $('leaveNo').onclick = () => { sfx('ui'); closeOv('leaveOv'); };
  $('leaveYes').onclick = () => { sfx('ui'); leaveNow(); };
  function leaveNow() { if (M && M.online) mpCleanup(); goHub(); }

  /* ---------------- layout: keep the board clear of the HUD ---------------- */
  const keep = { m: null, w: 0, h: 0, bot: 0 };
  function updateInsets() {
    const H = innerHeight;
    if (!$('hud').hidden) {
      const top = ($('coach').hidden ? $('status') : $('coach')).getBoundingClientRect(), bot = $('hudBottom').getBoundingClientRect();
      const hasBot = $('hudBottom').querySelector('.picker:not([hidden])');
      // The bottom space only grows during a match, so buttons appearing and disappearing (Roll, pickers) never make the board jump.
      if (keep.m !== M || keep.w !== innerWidth || keep.h !== H) Object.assign(keep, { m: M, w: innerWidth, h: H, bot: 0 });
      keep.bot = Math.max(keep.bot, hasBot ? Math.max(0, H - bot.top) + 4 : 8);
      E.inset = { top: Math.max($('hudTop').getBoundingClientRect().bottom, top.bottom) + 4, bottom: keep.bot };
    } else if (!$('hub').hidden) {
      const a = document.querySelector('.hub-top').getBoundingClientRect(), b = document.querySelector('.pick').getBoundingClientRect();
      E.inset = { top: a.bottom, bottom: Math.max(0, H - b.top) };
    }
    const st = E.getStage(); if (st) st.frame({});
  }
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => updateInsets()); ro.observe($('hudBottom')); ro.observe($('hudTop')); ro.observe($('cards')); }
  addEventListener('resize', () => { detect(); if (M && M.view) M.view.resize(); setTimeout(updateInsets, 50); });

  /* ---------------- pointer input on the 3D board ---------------- */
  let pd = null;
  /* zoom: pinch and two-finger drag on touch screens, the wheel and right-button drag with a mouse, and the +/- buttons */
  const touches = new Map(); let pinch = null, rpan = null, noCtx = false;
  const zst = () => M && E.getStage();
  const showZoom = () => { const st = zst(), z = st ? st.view.zoom : 1, el = $('zoomCtl'); if (el) { el.classList.toggle('zoomed', Math.abs(z - 1) > .02); const tb = el.querySelector('[data-zoom="top"]'); if (tb) tb.classList.toggle('on', !!(st && st.topOn)); el.querySelector('[data-zoom="out"]').disabled = z <= E.minZoom + .001; el.querySelector('[data-zoom="in"]').disabled = z >= (st && st.o.maxZoom || 3.2) - .001; } };
  const zoomBy = (k, x, y) => { const st = zst(); if (!st) return; st.setZoom(st.view.zoom * k, x, y); showZoom(); };
  $('zoomCtl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const st = zst(); if (!st) return;
    const cx = innerWidth / 2, cy = E.inset.top + (innerHeight - E.inset.top - E.inset.bottom) / 2;
    if (b.dataset.zoom === 'in') zoomBy(1.35, cx, cy); else if (b.dataset.zoom === 'out') zoomBy(1 / 1.35, cx, cy); else if (b.dataset.zoom === 'top') { st.setTop(!st.topOn); b.classList.toggle('on', !!st.topOn); } else { st.resetZoom(); showZoom(); } AUDIO.sfx && AUDIO.sfx('tick'); });
  const twoPts = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  gl.addEventListener('pointerdown', e => {
    AUDIO.init(); if (save.mus) AUDIO.setMusic(true);
    if (!M || topOv()) return;
    if (e.pointerType === 'touch') { touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { // a second finger: this is a pinch, not a tap or a drag on the board
        if (pd) { M.view.pointer('up', pd.x, pd.y, e); pd = null; }
        const st = zst(); pinch = { ...twoPts(), z: st ? st.view.zoom : 1 }; return; }
      if (touches.size > 2) return; }
    if (e.pointerType === 'mouse' && (e.button === 2 || e.button === 1)) { rpan = { x: e.clientX, y: e.clientY, moved: false }; if (e.button === 1) e.preventDefault(); return; }
    pd = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, moved: false };
    M.view.pointer('down', e.clientX, e.clientY, e);
  });
  gl.addEventListener('pointermove', e => {
    const st = E.getStage(); if (st) { st.pointer.x = (e.clientX / innerWidth - .5) * 2; st.pointer.y = (e.clientY / innerHeight - .5) * 2; }
    if (!M || topOv()) return;
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) { touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2 && st) { const p = twoPts(); st.setZoom(pinch.z * p.d / Math.max(20, pinch.d), p.x, p.y); st.panBy(p.x - pinch.x, p.y - pinch.y); pinch.x = p.x; pinch.y = p.y; showZoom(); return; } }
    if (rpan && st) { const dx = e.clientX - rpan.x, dy = e.clientY - rpan.y; if (Math.hypot(dx, dy) > 4) { rpan.moved = true; noCtx = true; } st.panBy(dx, dy); rpan.x = e.clientX; rpan.y = e.clientY; return; }
    if (pd && e.pointerId === pd.id) {
      if (!pd.moved && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 10) { pd.moved = true; /* a drag pans the board, unless the game is using this drag itself (moving a ship, placing a piece) */ pd.pan = !(M.view.wantsDrag && M.view.wantsDrag(e)); pd.lx = pd.x; pd.ly = pd.y; }
      if (pd.moved) { if (pd.pan && st) { st.panBy(e.clientX - pd.lx, e.clientY - pd.ly); pd.lx = e.clientX; pd.ly = e.clientY; } else M.view.pointer('drag', e.clientX, e.clientY, e); } }
    else if (e.pointerType === 'mouse') M.view.pointer('move', e.clientX, e.clientY, e);
  });
  const up = e => {
    if (e.pointerType === 'touch') { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; }
    if (rpan && e.pointerType === 'mouse') { rpan = null; return; }
    if (!M || !pd || e.pointerId !== pd.id) { pd = null; return; }
    if (!pd.moved && performance.now() - pd.t < 800 && !topOv()) M.view.pointer('tap', e.clientX, e.clientY, e);
    M.view.pointer('up', e.clientX, e.clientY, e); pd = null;
  };
  gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', e => { pd = null; touches.delete(e.pointerId); if (touches.size < 2) pinch = null; rpan = null; });
  gl.addEventListener('wheel', e => { if (!M || topOv()) return; e.preventDefault();
    // the wheel zooms, except in games that turn a piece with it: there Ctrl + wheel zooms
    if (M.G.usesWheel && !e.ctrlKey) return M.view.pointer('wheel', e.clientX, e.clientY, e);
    zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .004), e.clientX, e.clientY); }, { passive: false });
  gl.addEventListener('contextmenu', e => { e.preventDefault(); if (noCtx) { noCtx = false; return; } if (M && !topOv()) M.view.pointer('context', e.clientX, e.clientY, e); });
  E.onZoomReset = showZoom;
  /* narrow portrait phones: the zoom buttons go in a row under the top status bar, so they never sit over cards or faces at the board's edge */
  const placeZoom = () => { const el = $('zoomCtl'); if (!el) return; const row = !R1 && innerWidth < 600 && innerHeight > innerWidth * 1.15; el.classList.toggle('row', row);
    if (!row) { el.style.top = ''; return; } const pl = $('players').getBoundingClientRect(), stt = $('status').getBoundingClientRect();
    el.style.top = Math.round(Math.max(pl.bottom, stt.top + Math.max(stt.height, 34)) + 8) + 'px'; };
  addEventListener('resize', placeZoom); try { const ro = new ResizeObserver(placeZoom); ro.observe($('players')); ro.observe($('status')); } catch (e) {} setTimeout(placeZoom, 0);

  /* ---------------- keyboard & rabbit r1 hardware ---------------- */
  function focusables() {
    const ov = topOv(), scope = ov ? $(ov) : (!$('hub').hidden ? $('hub') : $('hud'));
    return [...scope.querySelectorAll('button:not([disabled]),input,label.tg')].filter(el => el.offsetParent !== null && !el.closest('[hidden]') && !(el.tagName === 'INPUT' && el.type === 'checkbox'));
  }
  function focusStep(d) {
    const list = focusables(); if (!list.length) return;
    let i = list.indexOf(document.activeElement); i = i < 0 ? (d > 0 ? 0 : list.length - 1) : (i + d + list.length) % list.length;
    list[i].focus({ preventScroll: false }); list[i].scrollIntoView({ block: 'nearest' }); sfx('tick');
  }
  function activate() {
    const a = document.activeElement;
    if (a && a !== document.body && focusables().includes(a)) { if (a.tagName === 'LABEL') { const i = a.querySelector('input'); i.checked = !i.checked; i.dispatchEvent(new Event('change')); } else a.click(); }
    else focusStep(1);
  }
  function inGame() { return M && !topOv() && !$('hud').hidden; }
  function back() {
    const ov = topOv();
    if (ov === 'overOv') { $('ovMenu').click(); return; }
    if (ov === 'mpOv') { mpBack(); return; }
    if (ov) { sfx('ui'); closeOv(); return; }
    if (M) { if (M.view.hwBack && M.view.hwBack()) return; openPause(); }
  }
  const once = f => e => { if (e) { if (e.__gn) return; try { e.__gn = 1; } catch (_) { /* frozen */ } } f(); };
  function hwWheel(d) { AUDIO.init(); if (inGame()) { M.view.hwCycle(d); return; } focusStep(d); }
  function hwSide() { AUDIO.init(); if (inGame()) { M.view.hwOk(); return; } activate(); }
  for (const tg of [window, document]) {
    tg.addEventListener('scrollUp', once(() => hwWheel(-1)));
    tg.addEventListener('scrollDown', once(() => hwWheel(1)));
    tg.addEventListener('sideClick', once(hwSide));
    tg.addEventListener('longPressStart', once(back));
  }
  addEventListener('keydown', e => {
    AUDIO.init();
    if (e.target && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { if (e.key === 'Escape') e.target.blur(); return; }
    const k = e.key;
    if (topOv() === 'mpOv' && MPL && MPL.view === 'join') return; // the code keypad handles its own keys
    if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); back(); return; }
    if (inGame()) {
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if (dir) { e.preventDefault(); M.view.hwArrow(...dir); return; }
      if (k === 'Enter' || k === ' ') { e.preventDefault(); M.view.hwOk(); return; }
      if (k === 'PageUp' || k === '[') { M.view.hwCycle(-1); return; }
      if (k === 'PageDown' || k === ']') { M.view.hwCycle(1); return; }
      if (M.view.hwKey(k)) e.preventDefault();
      return;
    }
    if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); focusStep(1); }
    if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); focusStep(-1); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) AUDIO.suspend(); else AUDIO.resume(); });
  document.addEventListener('pointerdown', () => { AUDIO.init(); if (save.mus) AUDIO.setMusic(true); }, { passive: true });

  /* =====================================================================
     MULTIPLAYER ONLINE: rooms with a 4-digit code (same Firebase setup as Crossy Road)
     ===================================================================== */
  let MPL = null;
  const COLS = ['#ff4f8b', '#3a86ff', '#ff9416', '#22b35a', '#8e5cf7', '#13a8a0'];
  const cleanNick = s => String(s || '').replace(/[<>&"'\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  const myNick = () => cleanNick(save.nick) || t('player');
  const roomPath = () => 'rooms/' + MPL.code;
  const myInfo = () => ({ uid: NET.link.uid, nick: myNick(), ts: NET.link.now() });
  function roomPlayers(r) { r = r || (MPL && MPL.room); if (!r || !r.pl) return []; return Object.values(r.pl).filter(p => p && p.uid).sort((a, b) => a.uid === r.hostUid ? -1 : b.uid === r.hostUid ? 1 : (a.ts || 0) - (b.ts || 0)); }
  function openMp(gid) {
    if (!MPL) MPL = { view: NET.ready() ? 'home' : 'setup', err: '', typed: '', pick: { game: gid || 'ttt' } };
    else if (gid && MPL.role !== 'guest' && !MPL.code) MPL.pick = { game: gid };
    renderMp(); openOv('mpOv');
  }
  function needNick() {
    const n = cleanNick($('mpNick') ? $('mpNick').value : save.nick);
    if (!n) { MPL.err = t('mpNeedName'); renderMp(); sfx('nope'); const i = $('mpNick'); if (i) i.focus(); return false; }
    save.nick = n; persist(); return true;
  }
  async function mpConnect() {
    MPL.view = 'connecting'; MPL.err = ''; renderMp();
    try { await NET.start(); return true; } catch (e) { MPL.view = 'home'; MPL.err = t('mpNoNet'); renderMp(); return false; }
  }
  async function mpMake() {
    if (!needNick() || !(await mpConnect())) return;
    const L = NET.link;
    for (let k = 0; k < 8; k++) {
      const code = String(1000 + Math.floor(Math.random() * 9000));
      try {
        const pick = { game: (MPL.pick && MPL.pick.game) || 'ttt' };
        const ok = await L.claim('rooms/' + code, () => ({ ts: L.now(), app: APP, hostUid: L.uid, pl: { [L.uid]: myInfo() }, pick }));
        if (!ok) continue;
        Object.assign(MPL, { code, role: 'host', round: 0, view: 'room', pick });
        L.dropOnLeave('rooms/' + code); mpWatch(); renderMp(); sfx('join'); return;
      } catch (e) { break; }
    }
    MPL.view = 'home'; MPL.err = t('mpNoNet'); renderMp();
  }
  async function mpJoin() {
    const code = MPL.typed; if (code.length !== 4) return;
    if (!(await mpConnect())) return;
    const L = NET.link;
    try {
      const r = await L.get('rooms/' + code);
      if (!r || !r.hostUid || r.app !== APP) { MPL.view = 'join'; MPL.err = t('mpNoRoom'); renderMp(); sfx('nope'); return; }
      const ps = roomPlayers(r);
      if (ps.length >= ROOM_MAX && !ps.some(p => p.uid === L.uid)) { MPL.view = 'join'; MPL.err = t('mpFull', ROOM_MAX); renderMp(); sfx('nope'); return; }
      await L.set('rooms/' + code + '/pl/' + L.uid, myInfo());
      Object.assign(MPL, { code, role: 'guest', round: r.go ? r.go.round : 0, view: 'room' });
      L.dropOnLeave('rooms/' + code + '/pl/' + L.uid);
      mpWatch(); renderMp(); sfx('join');
    } catch (e) { MPL.view = 'join'; MPL.err = t('mpNoNet'); renderMp(); }
  }
  function mpWatch() {
    if (MPL.off) MPL.off();
    let known = new Set();
    MPL.off = NET.link.on(roomPath(), r => {
      if (!MPL) return;
      const before = MPL.room; MPL.room = r;
      if (!r || !r.hostUid || !r.pl || !r.pl[r.hostUid]) { mpGone(t('mpClosed')); return; }
      const now = new Set(roomPlayers(r).map(p => p.uid));
      const joined = [...now].filter(u => !known.has(u) && u !== NET.link.uid);
      if (known.size && joined.length) { sfx('join'); buzz(20); }
      // someone in the game left: the game ends
      if (M && M.online && !M.over) for (const [i, s] of M.seats.entries()) if (s.uid && !now.has(s.uid)) { s.gone = true; M.over = true; renderPlayers(); toast(t('mpLeft', s.name)); setTimeout(() => { if (M) showOver({}, t('mpLeft', s.name)); }, 900); break; }
      known = now;
      if (r.go && r.go.round > (MPL.round || 0)) { MPL.round = r.go.round; startOnline(r.go); }
      else if (M && M.online && r.go && r.go.round === M.round) feedMoves(r);
      if (topOv() === 'mpOv' && (!before || JSON.stringify([before.pl, before.pick]) !== JSON.stringify([r.pl, r.pick]))) renderMp();
    });
  }
  function feedMoves(r) {
    const g = r.g; if (!g || g.r !== M.round) return;
    const keys = Object.keys(g.m || {}).sort(), sig = e => e ? e.s + '@' + e.ts : '';
    // safety net: if a move this screen already played has since changed in the log, this screen has gone out of step,
    // so it replays the whole game from the log and lands exactly where the other screens are.
    if (M.sig && M.sig.some((x, i) => x !== sig(g.m[keys[i]]))) { M.sig = null; return startOnline(r.go); }
    M.sig = M.sig || [];
    while (M.seen < keys.length) { const e = g.m[keys[M.seen]]; M.sig[M.seen] = sig(e); M.seen++; enqueue(() => applyMove(e.m, e.s, true)); }
  }
  function startOnline(go) {
    const ps = roomPlayers(), G = GAMES[go.game]; if (!G) return;
    const seats = go.ids.map(uid => { const p = ps.find(x => x.uid === uid) || { nick: t('player') }; return { kind: uid === NET.link.uid ? 'me' : 'net', name: cleanNick(p.nick) || t('player'), uid }; });
    const me = go.ids.indexOf(NET.link.uid);
    startMatch({ gid: go.game, seats, me: me >= 0 ? me : null, first: go.first, online: true, round: go.round, seed: go.seed });
    if (GAMES[go.game] && GAMES[go.game].onlineOnly && me >= 0 && !(save.tut || {})[go.game + devKey()]) tutStart(go.game);
    if (me < 0) toast(t('mpWatching'));
    if (MPL.room) feedMoves(MPL.room);
  }
  function mpGone(msg) {
    const inGame = M && M.online;
    if (MPL && MPL.off) MPL.off();
    MPL = { view: 'home', err: msg, typed: '', pick: MPL && MPL.pick };
    if (inGame) { if (!M.over) { M.over = true; showOver({}, msg); } else toast(msg); return; }
    if (topOv() === 'mpOv') renderMp();
  }
  function mpCleanup() {
    if (MPL && MPL.off) MPL.off();
    if (MPL && MPL.code && NET.link) {
      const L = NET.link;
      if (MPL.role === 'host') L.remove(roomPath()).catch(() => {});
      else L.remove(roomPath() + '/pl/' + L.uid).catch(() => {});
    }
    MPL = null;
  }
  function mpStart() {
    const ps = roomPlayers(), G = GAMES[MPL.pick.game];
    if (MPL.role !== 'host' || ps.length < G.min) return;
    const seated = ps.slice(0, seatsFor(G, ps.length)), round = (MPL.round || 0) + 1, prev = MPL.room && MPL.room.go;
    const first = prev && prev.game === G.id && prev.ids.length === seated.length ? (prev.first + 1) % seated.length : Math.floor(Math.random() * seated.length);
    const go = { round, game: G.id, ids: seated.map(p => p.uid), first, seed: Math.floor(Math.random() * 2e9) };
    NET.link.update(roomPath(), { g: { r: round }, go }).catch(() => toast(t('mpNoNet')));
  }
  function renderMp() {
    const el = $('mpBody'); if (!MPL) MPL = { view: 'home', err: '', typed: '', pick: { game: 'ttt' } };
    const v = MPL.view, err = MPL.err ? `<p class="mp-err">${esc(MPL.err)}</p>` : '';
    let h = '';
    if (v === 'setup') h = `<p>${t('mpNotSet')}</p>`;
    else if (v === 'home') h = `<p>${t('mpIntro', ROOM_MAX)}</p><label class="mp-name"><small>${t('mpYourName')}</small><input id="mpNick" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(save.nick || '')}" placeholder="${esc(t('mpNameHint'))}"></label>${err}<button class="btn big go" data-mp="make">${t('mpMake')}</button><button class="btn big mp" data-mp="join">${t('mpJoin')}</button>`;
    else if (v === 'connecting') h = `<p class="mp-wait">${t('mpConnecting').replace(/…$/, '')}</p>`;
    else if (v === 'join') {
      const d = MPL.typed.padEnd(4, ' ').split('').map(c => `<i>${c.trim()}</i>`).join('');
      h = `<p>${t('mpEnter')}</p><div class="mp-code">${d}</div>${err}<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button class="btn ${k === '✓' ? 'go' : 'alt'}" data-key="${k}" ${k === '✓' && MPL.typed.length < 4 ? 'disabled' : ''}>${k}</button>`).join('')}</div>`;
    } else if (v === 'room') {
      const r = MPL.room || {}, ps = roomPlayers(r), host = MPL.role === 'host', pick = (host ? MPL.pick : r.pick) || { game: 'ttt' }, G = GAMES[pick.game];
      h = `<div class="mp-codebox"><small>${t('mpCode')}</small><div class="mp-code big">${MPL.code.split('').map(c => `<i>${c}</i>`).join('')}</div>${host ? `<small>${t('mpTell')}</small>` : ''}</div>`;
      h += `<div class="mp-pls">${ps.map((p, i) => `<div class="mp-pl"><i style="background:${COLS[i % COLS.length]}"></i><b>${esc(cleanNick(p.nick) || t('player'))}${p.uid === NET.link.uid ? ' · ' + t('you') : ''}</b><small>${p.uid === r.hostUid ? '★ ' + t('mpHost') : ''}</small></div>`).join('')}</div><small>${t('mpCount', ps.length, ROOM_MAX)}</small>`;
      const fam = (GAMES[pick.game] && GAMES[pick.game].family) || pick.game;
      h += `<p class="lab">${t('mpGame')}</p><div class="chips">${sortedGames().map(g => `<button class="chip" data-game="${g}" aria-pressed="${fam === g}" ${host ? '' : 'disabled'}>${esc(gname(g))}</button>`).join('')}</div>`;
      if (GN.FAM[fam]) h += `<p class="lab">${t('version')}</p><div class="chips">${GN.FAM[fam].filter(g => !GAMES[g].soloOnly).map(g => `<button class="chip" data-game="${g}" aria-pressed="${pick.game === g}" ${host ? '' : 'disabled'}>${esc((t('verNames') || {})[g] || gname(g))}</button>`).join('')}</div>`; // Mahjong: pick the version
      const sit = seatsFor(G, ps.length), note = ps.length < G.min ? t('mpNeedMore', gname(G.id), G.min) : sit < ps.length ? t('mpWatchers', gname(G.id), sit) : '';
      if (note) h += `<p class="mp-rule">${esc(note)}</p>`;
      const hostNick = (ps.find(p => p.uid === r.hostUid) || {}).nick;
      h += host ? `<button class="btn big go" data-mp="start" ${ps.length < G.min ? 'disabled' : ''}>${t('mpStart')}</button>${ps.length < 2 ? `<p class="mp-wait">${t('mpWaitFriend').replace(/…$/, '')}</p>` : ''}` : `<p class="mp-wait">${t('mpWaitHost', esc(cleanNick(hostNick) || t('player'))).replace(/…$/, '')}</p>`;
      h += `<button class="btn alt" data-mp="how">${t('howTo')} · ${esc(gname(G.id))}</button>`;
    }
    el.innerHTML = h;
    const nk = $('mpNick'); if (nk) nk.addEventListener('change', () => { save.nick = cleanNick(nk.value); nk.value = save.nick; persist(); });
    if ((R1 || kbUsed) && v !== 'home') { const f = el.querySelector('.btn.go:not([disabled])') || el.querySelector('button:not([disabled])'); if (f) f.focus({ preventScroll: true }); }
  }
  $('mpBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || !MPL) return;
    sfx('ui');
    if (b.dataset.mp === 'make') mpMake();
    else if (b.dataset.mp === 'join') { if (!needNick()) return; MPL.view = 'join'; MPL.err = ''; MPL.typed = ''; renderMp(); }
    else if (b.dataset.mp === 'start') mpStart();
    else if (b.dataset.mp === 'how') openHelp((MPL.role === 'host' ? MPL.pick : (MPL.room && MPL.room.pick) || MPL.pick).game);
    else if (b.dataset.key !== undefined) {
      const k = b.dataset.key; MPL.err = '';
      if (k === '⌫') MPL.typed = MPL.typed.slice(0, -1); else if (k === '✓') { mpJoin(); return; } else if (MPL.typed.length < 4) MPL.typed += k;
      renderMp(); const again = $('mpBody').querySelector(`[data-key="${k}"]`); if (again && (R1 || kbUsed)) again.focus({ preventScroll: true });
    } else if (b.dataset.game && MPL.role === 'host') { MPL.pick = { game: b.dataset.game }; NET.link.set(roomPath() + '/pick', MPL.pick).catch(() => {}); renderMp(); }
  });
  document.addEventListener('keydown', e => {
    if (topOv() !== 'mpOv' || !MPL || MPL.view !== 'join') return;
    if (/^[0-9]$/.test(e.key) && MPL.typed.length < 4) { MPL.typed += e.key; MPL.err = ''; renderMp(); e.preventDefault(); }
    else if (e.key === 'Backspace') { MPL.typed = MPL.typed.slice(0, -1); renderMp(); e.preventDefault(); }
    else if (e.key === 'Enter' && MPL.typed.length === 4) { mpJoin(); e.preventDefault(); }
    else if (e.key === 'Escape') { mpBack(); e.preventDefault(); }
  });
  function mpBack() {
    sfx('ui');
    if (MPL && MPL.view === 'join') { MPL.view = 'home'; MPL.err = ''; renderMp(); return; }
    if (MPL && MPL.code) mpCleanup();
    MPL = null; closeOv('mpOv');
  }
  $('mpX').onclick = mpBack;

  /* ---------------- start up ---------------- */
  async function boot() {
    const bar = document.querySelector('.sp-bar i');
    bar.style.width = '30%';
    applyLang(); renderSettings();
    await new Promise(r => setTimeout(r, 30));
    hub = buildHub(); bar.style.width = '70%';
    E.setStage(hub); E.start(); updateInsets();
    await new Promise(r => setTimeout(r, 350)); bar.style.width = '100%';
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]);
    setTimeout(() => { $('splash').classList.add('out'); setTimeout(() => $('splash').remove(), 800); }, 150);
    goHub();
    makeThumbs();
    if (TEST) window.__gn = { hub: () => hub, M: () => M, MPL: () => MPL, startSolo, openSheet, openMp, save: () => save, GAMES, E, mpStart, renderMp };
  }
  boot();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
