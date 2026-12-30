/* Mahjong Solitaire (Shanghai), one of Game Night's Mahjong versions. The classic "Turtle": 144 tiles in five layers.
   A tile is free when no tile lies on top of it and its left or right side is open. Remove free tiles in matching pairs:
   identical tiles, any flower with any flower, any season with any season. Clear the board to win. Every deal can be
   cleared (it is built backwards from a solved board); shuffles keep that promise too. */
(function () {
  'use strict';
  const T = THREE, MJ = GN.MJ, kindOf = MJ.kindOf;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { mjsol: 'Mahjong Solitaire' }, tags: { mjsol: 'Match free tiles, clear the turtle' },
      rules: { mjsol: [
        'A game for one, played with the 144 Mahjong tiles stacked in the classic <b>Turtle</b>: five layers, the highest in the middle.',
        'A tile is <b>free</b> when no tile lies on top of it and it can slide out to the <b>left or the right</b> (nothing touching it on at least one of those sides). Tiles that aren\'t free look a little darker.',
        'Remove free tiles <b>two at a time</b> when they match: two identical tiles, <b>any flower with any flower</b>, or <b>any season with any season</b>.',
        'Clear all 144 tiles to win. Every deal can be cleared, but the order you choose matters: free the tiles that block the most first.',
        'Stuck? <b>Hint</b> shows a pair you can take, <b>Undo</b> takes back a pair (as often as you like), and <b>Shuffle</b> mixes the tiles that are left (3 per game). When no pairs are left and no shuffles, the game is over.',
      ] },
      ctl: { mjsol: [
        '<b>Phone:</b> tap a free tile, then tap its match. Tap a tile again to let go of it. Pinch or use + and − to zoom in on the stack.',
        '<b>Computer:</b> click a free tile, then its match. H for a hint, U to undo, S to shuffle.',
        '<b>rabbit r1:</b> scroll through the free tiles, press to pick one, then scroll to its match and press again.',
      ] },
      tut: { mjsol: [
        { t: 'Tap a free tile: one with nothing on top and an open left or right side. Brighter tiles are free.', k: 'Click a free tile: one with nothing on top and an open left or right side. Brighter tiles are free.', r: 'Scroll to a free tile and press to pick it.' },
        { t: 'Now tap a matching free tile to remove the pair.', k: 'Now click a matching free tile to remove the pair.', r: 'Scroll to its match and press to remove the pair.' },
        { t: 'Keep going! Free the tiles that block others first. Hint shows a pair if you are stuck.', k: 'Keep going! Free the tiles that block others first. Press H for a hint if you are stuck.', r: 'Keep matching pairs; the hint button helps when stuck.' },
      ] },
      msLeft: n => n === 1 ? '1 pair left' : `${n} pairs left`, msMoves: n => n === 1 ? '1 pair you can take' : `${n} pairs you can take`, msNoMoves: 'No pairs left to take: shuffle or undo',
      msHint: 'Hint', msUndo: 'Undo', msShuffle: n => `Shuffle (${n})`, msCleared: 'You cleared the turtle!', msStuck: n => `No pairs left: ${n} pairs remained`, msNope: 'That tile is blocked', msPickS: 'Match two free tiles',
    });
    add('es', {
      names: { mjsol: 'Mahjong Solitario' }, tags: { mjsol: 'Empareja fichas libres, despeja la tortuga' },
      rules: { mjsol: [
        'Un juego para uno, con las 144 fichas del Mahjong apiladas en la clásica <b>Tortuga</b>: cinco capas, la más alta en el centro.',
        'Una ficha está <b>libre</b> cuando no tiene ninguna encima y puede salir por la <b>izquierda o la derecha</b> (nada la toca en al menos uno de esos lados). Las fichas que no están libres se ven un poco más oscuras.',
        'Quita fichas libres <b>de dos en dos</b> cuando coinciden: dos fichas iguales, <b>cualquier flor con cualquier flor</b> o <b>cualquier estación con cualquier estación</b>.',
        'Quita las 144 fichas para ganar. Toda partida se puede resolver, pero el orden importa: libera primero las fichas que bloquean a más.',
        '¿Atascado? <b>Pista</b> muestra una pareja que puedes quitar, <b>Deshacer</b> devuelve una pareja (todas las veces que quieras) y <b>Barajar</b> mezcla las fichas que quedan (3 por partida). Si no quedan parejas ni barajadas, se acaba la partida.',
      ] },
      ctl: { mjsol: [
        '<b>Teléfono:</b> toca una ficha libre y luego su pareja. Tócala otra vez para soltarla. Pellizca o usa + y − para acercarte.',
        '<b>Computadora:</b> haz clic en una ficha libre y luego en su pareja. H para una pista, U para deshacer, S para barajar.',
        '<b>rabbit r1:</b> gira para recorrer las fichas libres, pulsa para elegir una y luego gira hasta su pareja y pulsa otra vez.',
      ] },
      tut: { mjsol: [
        { t: 'Toca una ficha libre: sin nada encima y con un lado izquierdo o derecho abierto. Las más brillantes están libres.', k: 'Haz clic en una ficha libre: sin nada encima y con un lado abierto. Las más brillantes están libres.', r: 'Gira hasta una ficha libre y pulsa para elegirla.' },
        { t: 'Ahora toca una ficha libre igual para quitar la pareja.', k: 'Ahora haz clic en una ficha libre igual para quitar la pareja.', r: 'Gira hasta su pareja y pulsa para quitarlas.' },
        { t: '¡Sigue! Libera primero las fichas que bloquean a otras. Pista te muestra una pareja si te atascas.', k: '¡Sigue! Libera primero las fichas que bloquean a otras. Pulsa H para una pista si te atascas.', r: 'Sigue emparejando; el botón de pista ayuda si te atascas.' },
      ] },
      msLeft: n => `quedan ${n} parejas`, msMoves: n => n === 1 ? '1 pareja disponible' : `${n} parejas disponibles`, msNoMoves: 'No quedan parejas: baraja o deshaz',
      msHint: 'Pista', msUndo: 'Deshacer', msShuffle: n => `Barajar (${n})`, msCleared: '¡Despejaste la tortuga!', msStuck: n => `No quedan parejas: quedaron ${n}`, msNope: 'Esa ficha está bloqueada', msPickS: 'Empareja dos fichas libres',
    });
  })();

  /* ---------------- the Turtle ---------------- */
  const POS = [];
  const rowsL0 = [[1, 12], [3, 10], [2, 11], [1, 12], [1, 12], [2, 11], [3, 10], [1, 12]];
  rowsL0.forEach(([a, b], y) => { for (let x = a; x <= b; x++) POS.push({ x, y, z: 0 }); });
  POS.push({ x: 0, y: 3.5, z: 0 }, { x: 13, y: 3.5, z: 0 }, { x: 14, y: 3.5, z: 0 });
  for (let y = 1; y <= 6; y++) for (let x = 4; x <= 9; x++) POS.push({ x, y, z: 1 });
  for (let y = 2; y <= 5; y++) for (let x = 5; x <= 8; x++) POS.push({ x, y, z: 2 });
  for (let y = 3; y <= 4; y++) for (let x = 6; x <= 7; x++) POS.push({ x, y, z: 3 });
  POS.push({ x: 6.5, y: 3.5, z: 4 });
  const N = POS.length; // 144
  /* who sits on whom, and who touches whom on the left and right, worked out once */
  const ON = POS.map(() => []), LEFT = POS.map(() => []), RIGHT = POS.map(() => []);
  POS.forEach((p, i) => POS.forEach((q, j) => {
    if (i === j) return;
    if (q.z === p.z + 1 && Math.abs(q.x - p.x) < 1 && Math.abs(q.y - p.y) < 1) ON[i].push(j);
    if (q.z === p.z && Math.abs(q.y - p.y) < 1) { if (Math.abs(q.x - (p.x - 1)) < .01) LEFT[i].push(j); if (Math.abs(q.x - (p.x + 1)) < .01) RIGHT[i].push(j); }
  }));
  const isFree = (alive, i) => alive[i] && !ON[i].some(j => alive[j]) && (!LEFT[i].some(j => alive[j]) || !RIGHT[i].some(j => alive[j]));
  const cls = id => { const k = kindOf(id); return k < 34 ? k : k < 38 ? 'F' : 'S'; };
  const match = (a, b) => cls(a) === cls(b);
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  /* lay matching pairs onto the given places by clearing them backwards, so the result can always be cleared */
  function layPairs(s, places, pairs) {
    for (let tries = 0; tries < 400; tries++) {
      const alive = Array(N).fill(false); for (const i of places) alive[i] = true;
      const order = pairs.slice(); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const put = {}, seq = []; let ok = true;
      for (const [a, b] of order) {
        const free = places.filter(i => isFree(alive, i)); if (free.length < 2) { ok = false; break; }
        const i = free.splice(Math.floor(rnd(s) * free.length), 1)[0], j = free[Math.floor(rnd(s) * free.length)];
        put[i] = a; put[j] = b; alive[i] = alive[j] = false; seq.push([i, j]);
      }
      if (ok) { put.seq = seq; return put; }
    }
    return null;
  }
  const pairsOf = ids => { const by = {}; for (const id of ids) (by[cls(id)] = by[cls(id)] || []).push(id); const out = []; for (const k in by) for (let i = 0; i + 1 < by[k].length; i += 2) out.push([by[k][i], by[k][i + 1]]); return out; };
  const openPairs = s => { const free = [...Array(N).keys()].filter(i => isFree(s.alive, i)), out = []; for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) if (match(s.tiles[free[a]], s.tiles[free[b]])) out.push([free[a], free[b]]); return out; };
  function checkEnd(s) {
    const left = s.alive.filter(Boolean).length;
    if (!left) { s.res = { winners: [0], cleared: true }; return; }
    if (!openPairs(s).length && !s.shuffles) s.res = { winners: [], stuck: true, left: left / 2 };
  }
  const rules = {
    init({ seed }) {
      const s = { n: 1, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, tiles: Array(N).fill(-1), alive: Array(N).fill(true), hist: [], shuffles: 3, res: null, last: null, mv: 0 };
      const put = layPairs(s, [...Array(N).keys()], pairsOf([...Array(144).keys()]));
      for (const i in put) if (i !== 'seq') s.tiles[i] = put[i];
      s.sol = put.seq; // one way through (the order the deal was built in), kept for the tests
      return s;
    },
    turn: s => s.res ? -1 : 0,
    legal: s => s.res ? [] : openPairs(s).map(([a, b]) => ({ t: 'pair', a, b })).concat(s.shuffles ? [{ t: 'shuffle' }] : [], s.hist.length ? [{ t: 'undo' }] : []),
    apply(s, m, seat) {
      if (s.res || seat !== 0 || !m) return s;
      if (m.t === 'pair') { if (m.a === m.b || !isFree(s.alive, m.a) || !isFree(s.alive, m.b) || !match(s.tiles[m.a], s.tiles[m.b])) return s;
        s = GN.clone(s); s.mv++; s.alive[m.a] = s.alive[m.b] = false; s.hist.push([m.a, m.b]); s.last = { t: 'pair', a: m.a, b: m.b }; checkEnd(s); return s; }
      if (m.t === 'undo') { if (!s.hist.length) return s; s = GN.clone(s); s.mv++; const [a, b] = s.hist.pop(); s.alive[a] = s.alive[b] = true; s.last = { t: 'undo', a, b }; return s; }
      if (m.t === 'shuffle') { if (!s.shuffles) return s; s = GN.clone(s); s.mv++;
        const places = [...Array(N).keys()].filter(i => s.alive[i]), put = layPairs(s, places, pairsOf(places.map(i => s.tiles[i]))); if (!put) return s;
        for (const i in put) if (i !== 'seq') s.tiles[i] = put[i]; s.sol = put.seq; s.shuffles--; s.hist = []; s.last = { t: 'shuffle' }; checkEnd(s); return s; }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- 3D ---------------- */
  const GX = MJ.MW + .014, GZ = MJ.MHt + .014;
  const wpos = p => new T.Vector3((p.x - 7) * GX - p.z * .07, MJ.TY + .012 + p.z * MJ.MT, (p.y - 3.5) * GZ - p.z * .1); // higher layers sit a little up and to the left, so the stack shows its height
  let glowM = null; const matGlow = () => glowM || (glowM = (() => { const m = MJ.mat().clone(); m.emissive = new T.Color(0xffc21f); m.emissiveIntensity = .55; return m; })());
  let dimM = null; const matDim = () => dimM || (dimM = (() => { const m = MJ.mat().clone(); m.color = new T.Color(.62, .62, .66); return m; })());
  class View extends GN.BaseView {
    build() {
      MJ.atlasTex();
      const st = this.stage = new E.Stage({ elev: 54, size: [5.9, 1.8, 4.5], target: [0, .55, .0], margin: .03, maxZoom: 3.4, shadowSize: 6, key: 2.3, keyPos: [-3, 10, 6] });
      const frame = new T.Mesh(E.roundedBox(7.6, .3, 5.8, .45, .1, 4), E.mat.wood(E.tex.wood('mswood', '#5a1a14', '#2a0a08', '#7a2a1c', 23), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(frame, { cast: false });
      const felt = new T.Mesh(new T.PlaneGeometry(6.9, 5.1), new T.MeshStandardMaterial({ map: E.tex.speckle('msfelt', '#1f6e4a', '#0d3d28', '#3a9a6c', 5), roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      felt.rotation.x = -Math.PI / 2; felt.position.y = MJ.TY + .012; felt.receiveShadow = true; st.root.add(felt);
      st.root.add(GN.softRect(12, 10, .7));
      this.tileG = new T.Group(); st.root.add(this.tileG); this.meshes = []; this.sel = -1; this.hint = null; this.hk = -1;
      st.onUpdate(() => { if (this.hint && E.time > this.hint.until) { this.hint = null; this.look(); } });
      return st;
    }
    look() {
      const s = this.state; if (!s) return;
      const hint = this.hint ? this.hint.pair : [];
      for (let i = 0; i < N; i++) {
        let m = this.meshes[i];
        if (!m) { m = MJ.tileMesh(s.tiles[i], true); m.userData.i = i; this.tileG.add(m); this.meshes[i] = m; m.position.copy(wpos(POS[i])); }
        if (m.userData.id !== s.tiles[i]) { m.geometry = MJ.tileGeo(kindOf(s.tiles[i])); m.userData.id = s.tiles[i]; }
        m.visible = s.alive[i] || !!m.userData.leaving;
        const free = isFree(s.alive, i), on = i === this.sel || hint.includes(i) || (this.cursorOn && this.hwList()[this.hk] === i);
        if (!m.userData.leaving) { m.material = on ? matGlow() : free ? MJ.mat() : matDim(); const p = wpos(POS[i]); E.tween(m.position, { x: p.x, y: p.y + (on ? .2 : 0), z: p.z }, { dur: 160, ease: 'outCubic' }); }
      }
      this.syncHud();
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last;
      if (!prev || !ev) { this.tileG.clear(); this.meshes = []; }
      this.sel = -1; this.hint = null;
      if (prev && L && L.t === 'pair') { // the pair rises, meets and vanishes in a burst
        const a = this.meshes[L.a], b = this.meshes[L.b]; if (a && b) {
          a.userData.leaving = b.userData.leaving = true; this.ctx.sfx('claim');
          const mid = a.position.clone().add(b.position).multiplyScalar(.5).setY(Math.max(a.position.y, b.position.y) + .9);
          await Promise.all([a, b].map(m => E.tween(m.position, { x: mid.x + (m === a ? -.2 : .2), y: mid.y, z: mid.z }, { dur: 300, ease: 'outCubic' })));
          this.stage.particles.emit({ pos: mid, count: 26, color: 0xffe08a, color2: 0xffffff, speed: 2.4, size: .13, life: 600, gravity: -1.5 });
          await Promise.all([GN.popOut(a, 200), GN.popOut(b, 200)]); a.userData.leaving = b.userData.leaving = false; a.scale.setScalar(1); b.scale.setScalar(1);
        }
      }
      if (prev && L && L.t === 'undo') this.ctx.sfx('slide');
      if (prev && L && L.t === 'shuffle') { this.ctx.sfx('shuffle'); for (const m of this.meshes) if (m && m.visible) { m.position.y += .5; } }
      this.look();
    }
    setTurn(seat) { this.my = seat; this.look(); }
    tap(i) {
      const s = this.state; if (!s || s.res || this.my == null) return;
      if (!isFree(s.alive, i)) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('msNope'), 900); return; }
      if (this.sel === i) { this.sel = -1; this.look(); return; }
      if (this.sel >= 0 && match(s.tiles[this.sel], s.tiles[i])) { const a = this.sel; this.sel = -1; this.ctx.onMove({ t: 'pair', a, b: i }); this.ctx.event && this.ctx.event('match'); return; }
      this.sel = i; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('select'); this.look();
    }
    pointer(type, x, y) { if (type !== 'tap') return; const h = E.pick(x, y, this.meshes.filter(m => m && m.visible)); if (h) this.tap(h.object.userData.i); }
    /* keyboard / r1: step through the free tiles */
    hwList() { const s = this.state; return s ? [...Array(N).keys()].filter(i => isFree(s.alive, i)).sort((a, b) => POS[a].y - POS[b].y || POS[a].x - POS[b].x) : []; }
    hwCycle(d) { const l = this.hwList(); if (!l.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + l.length) % l.length; this.ctx.sfx('tick'); this.look(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const l = this.hwList(); if (!this.cursorOn || this.hk < 0) return this.hwCycle(1); const i = l[this.hk]; this.tap(i); this.hk = Math.min(this.hk, this.hwList().length - 1); }
    hwKey(k) { k = k.toLowerCase(); if (k === 'h') { this.act('hint'); return true; } if (k === 'u') { this.act('undo'); return true; } if (k === 's') { this.act('shuffle'); return true; } return false; }
    act(a) {
      const s = this.state; if (!s || s.res || this.my == null) return;
      if (a === 'hint') { const p = openPairs(s)[0]; if (!p) { this.ctx.toast(this.ctx.t('msNoMoves'), 1600); return; } this.hint = { pair: p, until: E.time + 2400 }; this.ctx.sfx('tick'); this.look(); }
      if (a === 'undo' && s.hist.length) this.ctx.onMove({ t: 'undo' });
      if (a === 'shuffle' && s.shuffles) this.ctx.onMove({ t: 'shuffle' });
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker mjsol'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.act); }); }
      const s = this.state, t = this.ctx.t; if (!s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const left = s.alive.filter(Boolean).length / 2, open = openPairs(s).length;
      this.hudEl.innerHTML = `<p class="hud-note">${t('msLeft', left)} · ${open ? t('msMoves', open) : t('msNoMoves')}</p><div class="tray-act"><button class="ta go" data-act="hint">💡 ${t('msHint')}</button><button class="ta" data-act="undo" ${s.hist.length ? '' : 'disabled'}>↶ ${t('msUndo')}</button><button class="ta" data-act="shuffle" ${s.shuffles ? '' : 'disabled'}>⟲ ${t('msShuffle', s.shuffles)}</button></div>`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    win() { this.stage.particles.emit({ pos: new T.Vector3(0, 1, 0), count: 80, color: 0xffd34d, color2: 0xff6b9a, speed: 4, size: .18, life: 1400, gravity: -2 }); }
    demo() { let s = rules.init({ seed: 5 }); for (let k = 0; k < 8; k++) { const p = openPairs(s)[0]; if (p) s = rules.apply(s, { t: 'pair', a: p[0], b: p[1] }, 0); } this.sync(s, null); }
  }
  GN.register({
    id: 'mjsol', family: 'mahjong', min: 1, max: 1, soloMax: 0, soloCounts: [1], soloOnly: true, noAI: true, theme: 'mahjong',
    seatColor: () => '#ff5c6c', chip: s => s && s.alive ? '▮ ' + s.alive.filter(Boolean).length : '',
    myStatus: () => 'msPickS', overSub: (res, t) => res && res.stuck ? t('msStuck', res.left) : res && res.cleared ? t('msCleared') : '',
    ai: () => null, ...rules, View, _test: { POS, isFree, openPairs },
  });
})();
