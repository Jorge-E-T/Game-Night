/* Mancala (Kalah), the standard rules.
   A board of 6 pits on each side and a store (Mancala) at each end; each player owns the 6 pits nearest them and the store
   on their right. 4 stones start in every pit. On your turn pick up all the stones of one of your pits and sow them one by
   one, counter-clockwise, into the following pits and your own store (skip the other player's store).
   Last stone in your store: you go again. Last stone in an EMPTY pit of yours with stones in the pit straight across:
   capture both into your store. The game ends when all six pits on one side are empty; the other player puts the stones
   left on their side into their store. Most stones wins. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { mancala: 'Mancala' }, tags: { mancala: 'Sow the stones, fill your store' },
      rules: { mancala: [
        '<b>2 players.</b> The board has <b>6 pits</b> on each side and a big <b>store</b> (the Mancala) at each end. You own the 6 pits nearest you and the store on your <b>right</b>. Every pit starts with <b>4 stones</b>.',
        '<b>On your turn</b> pick up all the stones from one of your pits and drop them one at a time into each following pit, going <b>counter-clockwise</b> (to your right). Drop one in your own store as you pass it, then carry on along the other side. <b>Skip</b> the other player\'s store.',
        '<b>Free turn:</b> if your last stone lands in <b>your store</b>, you go again.',
        '<b>Capture:</b> if your last stone lands in an <b>empty pit on your side</b> and the pit straight across has stones, you capture them all, together with your stone, into your store.',
        '<b>The end:</b> as soon as all six pits on one side are empty, the game ends. The other player puts every stone left on their side into their own store. The player with <b>more stones</b> in their store wins; equal stores is a draw.',
      ] },
      ctl: { mancala: [
        '<b>Phone:</b> tap one of your pits (the row nearest you) to sow its stones. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click one of your pits. The number beside every pit shows how many stones are in it.',
        '<b>rabbit r1:</b> scroll to choose a pit and press the side button.',
      ] },
      tut: { mancala: [
        { t: 'Tap one of your pits, in the row nearest you. Its stones are sown one by one to the right.', k: 'Click one of your pits, in the row nearest you.', r: 'Scroll to a pit and press the side button.' },
        { t: 'Land your last stone in your store (the big hollow on your right) to go again!', k: 'Land your last stone in your store, on your right, to go again!', r: 'Land your last stone in your store, on your right, to go again!' },
      ] },
      mcAgain: n => `${n} goes again!`, mcCapture: (n, k) => `${n} captures ${k} stones!`, mcEnd: 'One side is empty: the stones left go to their owner\'s store', mcPickS: 'Choose a pit',
      mcStore: 'Store', mcYouAgain: 'Your last stone is in your store: go again!',
    });
    add('es', {
      names: { mancala: 'Mancala' }, tags: { mancala: 'Siembra las piedras y llena tu almacén' },
      rules: { mancala: [
        '<b>2 jugadores.</b> El tablero tiene <b>6 hoyos</b> a cada lado y un gran <b>almacén</b> (la Mancala) en cada extremo. Tuyos son los 6 hoyos más cercanos y el almacén de tu <b>derecha</b>. Cada hoyo empieza con <b>4 piedras</b>.',
        '<b>En tu turno</b> toma todas las piedras de uno de tus hoyos y deja caer una en cada hoyo siguiente, en sentido <b>contrario a las agujas del reloj</b> (hacia tu derecha). Deja una en tu almacén al pasar y sigue por el otro lado. <b>Sáltate</b> el almacén del rival.',
        '<b>Turno extra:</b> si tu última piedra cae en <b>tu almacén</b>, vuelves a jugar.',
        '<b>Captura:</b> si tu última piedra cae en un <b>hoyo vacío de tu lado</b> y el hoyo de enfrente tiene piedras, capturas todas, junto con tu piedra, y las pones en tu almacén.',
        '<b>El final:</b> en cuanto los seis hoyos de un lado quedan vacíos, la partida termina. El otro jugador pone las piedras que quedan en su lado en su propio almacén. Gana quien tenga <b>más piedras</b> en su almacén; si hay las mismas, es empate.',
      ] },
      ctl: { mancala: [
        '<b>Móvil:</b> toca uno de tus hoyos (la fila más cercana) para sembrar sus piedras. Pellizca para hacer zoom y arrastra para mirar.',
        '<b>Ordenador:</b> haz clic en uno de tus hoyos. El número junto a cada hoyo indica cuántas piedras tiene.',
        '<b>rabbit r1:</b> desplázate para elegir un hoyo y pulsa el botón lateral.',
      ] },
      tut: { mancala: [
        { t: 'Toca uno de tus hoyos, en la fila más cercana. Sus piedras se siembran una a una hacia la derecha.', k: 'Haz clic en uno de tus hoyos, en la fila más cercana.', r: 'Elige un hoyo y pulsa el botón lateral.' },
        { t: '¡Si tu última piedra cae en tu almacén (el hueco grande a tu derecha), vuelves a jugar!', k: '¡Si tu última piedra cae en tu almacén, a tu derecha, vuelves a jugar!', r: '¡Si tu última piedra cae en tu almacén, a tu derecha, vuelves a jugar!' },
      ] },
      mcAgain: n => `¡${n} vuelve a jugar!`, mcCapture: (n, k) => `¡${n} captura ${k} piedras!`, mcEnd: 'Un lado está vacío: las piedras que quedan van al almacén de su dueño', mcPickS: 'Elige un hoyo',
      mcStore: 'Almacén', mcYouAgain: 'Tu última piedra está en tu almacén: ¡vuelve a jugar!',
    });
  })();

  /* ---------------- rules ----------------
     b[0..5] seat 0's pits (left to right as seat 0 sees them), b[6] seat 0's store, b[7..12] seat 1's pits, b[13] seat 1's store */
  const STORE = [6, 13], PITS = [[0, 1, 2, 3, 4, 5], [7, 8, 9, 10, 11, 12]], SEEDS = 4;
  const owner = i => i < 6 ? 0 : i > 6 && i < 13 ? 1 : -1, opp = i => 12 - i;
  /* sow from pit i for seat p; returns the new board and what happened (pure, so the computer can search with it) */
  function sow(b0, p, i) {
    const b = b0.slice(); let n = b[i], at = i; b[i] = 0; const path = [];
    while (n > 0) { at = (at + 1) % 14; if (at === STORE[1 - p]) continue; b[at]++; n--; path.push(at); }
    let again = at === STORE[p], cap = null;
    if (!again && owner(at) === p && b[at] === 1 && b[opp(at)] > 0) { cap = { at, from: opp(at), k: b[opp(at)] + 1 }; b[STORE[p]] += b[opp(at)] + 1; b[opp(at)] = 0; b[at] = 0; }
    let end = null;
    if (PITS[0].every(x => !b[x]) || PITS[1].every(x => !b[x])) { end = [0, 1].map(q => PITS[q].filter(x => b[x]).map(x => [x, b[x]])); for (let q = 0; q < 2; q++) for (const x of PITS[q]) { b[STORE[q]] += b[x]; b[x] = 0; } again = false; }
    return { b, path, again, cap, end };
  }
  const rules = {
    init({ n = 2, first = 0 }) { const b = Array(14).fill(SEEDS); b[6] = b[13] = 0; return { n: 2, b, turn: first % 2, res: null, last: null, cnt: 0 }; },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.res ? [] : PITS[s.turn].filter(i => s.b[i] > 0).map(i => ({ t: 'sow', i })),
    apply(s0, m, seat) {
      if (!m || m.t !== 'sow' || s0.res || seat !== s0.turn || owner(m.i) !== seat || !s0.b[m.i]) return s0;
      const s = GN.clone(s0), r = sow(s.b, seat, m.i); s.cnt++;
      s.last = { seat, i: m.i, k: s0.b[m.i], path: r.path, again: r.again, cap: r.cap, end: r.end }; s.b = r.b;
      if (r.end) { const a = s.b[6], c = s.b[13]; s.res = a === c ? { draw: true, winners: [] } : { winners: [a > c ? 0 : 1] }; }
      else if (!r.again) s.turn = 1 - seat;
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: alpha-beta search (a free turn keeps the same player to move) ---------------- */
  function search(b, p, me, depth, a, z) {
    const moves = PITS[p].filter(i => b[i]);
    if (!depth || !moves.length) return b[STORE[me]] - b[STORE[1 - me]];
    let best = p === me ? -1e9 : 1e9;
    /* look at free turns and captures first: they prune best */
    moves.sort((x, y) => ((y + b[y]) % 14 === STORE[p]) - ((x + b[x]) % 14 === STORE[p]));
    for (const i of moves) {
      const r = sow(b, p, i), v = r.end ? (r.b[STORE[me]] - r.b[STORE[1 - me]]) * 100 : search(r.b, r.again ? p : 1 - p, me, depth - 1, a, z);
      if (p === me) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < z) z = best; }
      if (a >= z) break;
    }
    return best;
  }
  function ai(s, seat, level = 'normal', r = Math.random) {
    const L = rules.legal(s); if (!L.length) return null; const wait = 650 + r() * 500;
    if (level === 'easy' && r() < .4) return Object.assign({}, L[Math.floor(r() * L.length)], { wait });
    const depth = level === 'easy' ? 2 : level === 'hard' ? 9 : 5;
    let best = L[0], bv = -1e9;
    for (const m of L) { const x = sow(s.b, seat, m.i), v = (x.end ? (x.b[STORE[seat]] - x.b[STORE[1 - seat]]) * 100 : search(x.b, x.again ? seat : 1 - seat, seat, depth, -1e9, 1e9)) + r() * (level === 'hard' ? .01 : .6); if (v > bv) { bv = v; best = m; } }
    return Object.assign({}, best, { wait });
  }

  /* ---------------- 3D: a carved hardwood board with real hollows and glass stones ---------------- */
  const PX = i => -2.75 + i * 1.1, PR = .5, TOPY = .42, DEEP = .3;
  /* where pit index i sits, in board space (seat 0 nearest the camera, +z) */
  function pitXZ(i) { if (i === 6) return [3.9, 0]; if (i === 13) return [-3.9, 0]; return i < 6 ? [PX(i), .7] : [PX(12 - i), -.7]; }
  const GEM = [0x1456e0, 0xe0142e, 0x0fa86a, 0xf0a800, 0x8a2be2, 0x0aa8d8, 0xe85a0a, 0xd8e4f0];
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 56, size: [9.8, 1, 4.4], target: [0, .2, .1], margin: .04, maxZoom: 3.2, shadowSize: 6, key: 2.1, keyPos: [-3, 10, 5] });
      st.root.add(GN.softRect(12, 6, .7));
      this.g = new T.Group(); st.root.add(this.g);
      const wood = E.tex.wood('mcwood', '#7a3e1a', '#4a2208', '#a55a28', 47);
      /* the board top: one slab with the hollows cut right through it */
      const W = 9.4, D = 3.1, rr = .7, sh = new T.Shape();
      sh.moveTo(-W / 2 + rr, -D / 2); sh.lineTo(W / 2 - rr, -D / 2); sh.quadraticCurveTo(W / 2, -D / 2, W / 2, -D / 2 + rr); sh.lineTo(W / 2, D / 2 - rr); sh.quadraticCurveTo(W / 2, D / 2, W / 2 - rr, D / 2);
      sh.lineTo(-W / 2 + rr, D / 2); sh.quadraticCurveTo(-W / 2, D / 2, -W / 2, D / 2 - rr); sh.lineTo(-W / 2, -D / 2 + rr); sh.quadraticCurveTo(-W / 2, -D / 2, -W / 2 + rr, -D / 2);
      for (let i = 0; i < 14; i++) { const [x, z] = pitXZ(i), hp = new T.Path(); if (i === 6 || i === 13) { const ry = 1.05, rx = .5; hp.moveTo(x + rx, -z); hp.absellipse(x, -z, rx, ry, 0, Math.PI * 2, true); } else hp.absarc(x, -z, PR, 0, Math.PI * 2, true); sh.holes.push(hp); }
      const slabG = new T.ExtrudeGeometry(sh, { depth: TOPY - .06, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 4, curveSegments: 40 });
      slabG.rotateX(-Math.PI / 2);
      const wt = wood.clone(); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(1 / 9.8, 1 / 9.8); wt.offset.set(.5, .5); wt.needsUpdate = true; /* the slab's own coordinates run -4.7..4.7: shift them to 0..1 so the grain never wraps on the board */
      const woodM = new T.MeshPhysicalMaterial({ map: wt, roughness: .38, clearcoat: .8, clearcoatRoughness: .2 });
      const slab = new T.Mesh(slabG, woodM); slab.castShadow = true; slab.receiveShadow = true; this.g.add(slab);
      /* a darker plinth underneath, and brass feet */
      const plinth = new T.Mesh(E.roundedBox(W + .2, .16, D + .2, .5, .05, 3), new T.MeshPhysicalMaterial({ color: 0x2a1206, roughness: .45, clearcoat: .6 })); plinth.position.y = -.16; plinth.receiveShadow = true; this.g.add(plinth);
      const brass = E.mat.metal(0xd8a84a, { roughness: .3 });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => { const f = new T.Mesh(new T.SphereGeometry(.16, 20, 12), brass); f.position.set(a * (W / 2 - .4), -.2, c * (D / 2 - .3)); f.scale.y = .6; this.g.add(f); });
      /* hollows: polished bowls with a darker grain, set into the holes */
      const bowlTex = E.tex.canvas('mcbowl', 256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#2a1006'); g.addColorStop(.7, '#4a220c'); g.addColorStop(1, '#7a3e1a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2; for (let r = 10; r < w / 2; r += 9) { x.beginPath(); x.arc(w / 2 + Math.sin(r) * 4, h / 2, r, 0, 7); x.stroke(); } }, true);
      const bowlM = new T.MeshPhysicalMaterial({ map: bowlTex, roughness: .32, clearcoat: .7, side: T.DoubleSide });
      this.hits = [];
      for (let i = 0; i < 14; i++) {
        const [x, z] = pitXZ(i), store = i === 6 || i === 13, b = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bowlM);
        b.scale.set(store ? .5 : PR, DEEP + (store ? .02 : 0), store ? 1.05 : PR); b.position.set(x, TOPY, z); b.receiveShadow = true; this.g.add(b);
        const hit = new T.Mesh(store ? new T.CylinderGeometry(.55, .55, .5, 20) : new T.CylinderGeometry(PR, PR, .5, 24), new T.MeshBasicMaterial({ visible: false })); if (store) hit.scale.z = 2; hit.position.set(x, TOPY, z); hit.userData.i = i; this.g.add(hit); this.hits.push(hit);
      }
      /* glowing rings that mark the pits you may play */
      this.rings = []; for (let i = 0; i < 14; i++) { if (i === 6 || i === 13) { this.rings.push(null); continue; } const [x, z] = pitXZ(i), m = new T.Mesh(new T.TorusGeometry(PR + .03, .035, 10, 40), new T.MeshBasicMaterial({ color: 0x5dffb0, transparent: true, opacity: 0, toneMapped: false })); m.rotation.x = Math.PI / 2; m.position.set(x, TOPY + .03, z); this.g.add(m); this.rings.push(m); }
      /* count labels */
      this.labels = []; for (let i = 0; i < 14; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false })); const [x, z] = pitXZ(i); const store = i === 6 || i === 13; sp.position.set(x + (store ? 0 : 0), TOPY + .1, store ? (z + 1.45) * 1 : z + (z > 0 ? .78 : -.78)); sp.scale.set(.62, .4, 1); sp.renderOrder = 25; this.g.add(sp); this.labels.push(sp); }
      /* the stones: glossy glass gems */
      this.gemG = new T.SphereGeometry(.12, 20, 12); this.gemM = GEM.map(c => E.mat.candy(new T.Color(c).multiplyScalar(.55).getHex(), { roughness: .18, envMapIntensity: .5 }));
      this.stones = []; this.pitOf = [];
      for (let k = 0; k < 48; k++) { const m = new T.Mesh(this.gemG, this.gemM[k % GEM.length]); m.scale.set(1.25, .72, 1.05); m.rotation.y = k * 2.39; m.castShadow = true; this.g.add(m); this.stones.push(m); }
      this.hk = -1; this.hot = -1;
      st.onUpdate(() => { const tall = innerHeight > innerWidth * 1.15 && !document.body.classList.contains('r1'); if (this.state && tall !== this.tall) this.orient(); const tt = E.time * .006; this.rings.forEach((r, i) => { if (!r) return; const on = r.userData.on; r.material.opacity = on ? (i === this.hot || i === this.hkPit ? .95 : .45 + Math.sin(tt) * .2) : 0; }); });
      return st;
    }
    /* a stone's resting spot: the k-th stone in pit i, spiralling out and then stacking up */
    spot(i, k) {
      const [x, z] = pitXZ(i), store = i === 6 || i === 13, per = store ? 26 : 9, layer = Math.floor(k / per), j = k % per;
      const R = store ? .36 : .32, ang = j * 2.39996 + layer * .8 + i, rad = Math.sqrt((j + .5) / per) * R, dx = Math.cos(ang) * rad, dz = Math.sin(ang) * rad * (store ? 2.3 : 1);
      const ex = store ? dx / .5 : dx / PR, ez = store ? dz / 1.05 : dz / PR, d = Math.min(.95, Math.hypot(ex, ez));
      return new T.Vector3(x + dx, TOPY - DEEP * Math.sqrt(1 - d * d) + .08 + layer * .11, z + dz);
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    placeAll(b) {
      this.pitOf = []; let k = 0;
      for (let i = 0; i < 14; i++) for (let j = 0; j < b[i]; j++) { const s = this.stones[k++]; s.position.copy(this.spot(i, j)); s.visible = true; this.pitOf.push(i); }
      for (; k < 48; k++) this.stones[k].visible = false;
      this.counts(b);
    }
    counts(b) { b.forEach((n, i) => { const store = i === 6 || i === 13, own = owner(i) === this.me() || STORE[this.me()] === i, col = store ? (own ? '#ffd86a' : '#ffffff') : own ? '#b8ffd8' : '#ffffff';
      this.labels[i].material.map = E.tex.canvas('mcn' + n + col, 128, 80, (x, w, h) => { x.fillStyle = 'rgba(20,10,4,.78)'; x.beginPath(); x.roundRect ? x.roundRect(14, 8, w - 28, h - 16, 30) : x.rect(14, 8, w - 28, h - 16); x.fill(); x.fillStyle = col; x.font = '800 50px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), w / 2, h / 2 + 2); }, true); this.labels[i].material.needsUpdate = true; }); }
    /* turn the board so that my own pits are the near row */
    /* turn the board so that my own pits are the near row; on a phone held upright the board runs top to bottom (my pits on the right) */
    orient() { const tall = innerHeight > innerWidth * 1.15 && !document.body.classList.contains('r1'); this.tall = tall;
      this.g.rotation.y = (tall ? Math.PI / 2 : 0) + (this.me() === 1 ? Math.PI : 0);
      this.stage.frame({ size: tall ? [4.6, 1, 10] : [9.8, 1, 4.4] }, true); }
    stonesIn(i) { const out = []; this.pitOf.forEach((p, k) => { if (p === i) out.push(k); }); return out; }
    async sync(state, ev) {
      const prev = this.state; this.state = state;
      if (!prev || !ev || !state.last) { this.orient(); this.placeAll(state.b); this.marks(); return; }
      const L = state.last, t = this.ctx.t, nm = this.ctx.name(L.seat);
      this.marks(true);
      /* pick up the stones of the pit and sow them one by one */
      const hand = this.stonesIn(L.i), cnt = prev.b.slice(); cnt[L.i] = 0; this.counts(cnt);
      const [hx, hz] = pitXZ(L.i);
      await Promise.all(hand.map((k, j) => E.tween(this.stones[k].position, { x: hx + (j % 3 - 1) * .09, y: TOPY + .55 + Math.floor(j / 3) * .08, z: hz + ((j / 3 | 0) % 2 - .5) * .1 }, { dur: 240, ease: 'outCubic' })));
      this.ctx.sfx('lift');
      const pace = Math.max(110, 190 - hand.length * 4);
      for (let j = 0; j < L.path.length; j++) {
        const k = hand[j], to = L.path[j], dst = this.spot(to, cnt[to]); cnt[to]++; this.pitOf[k] = to;
        const s = this.stones[k], from = s.position.clone(), o = { t: 0 };
        await E.tween(o, { t: 1 }, { dur: pace, ease: 'inOutSine', onUpdate: () => { s.position.lerpVectors(from, dst, o.t); s.position.y += Math.sin(o.t * Math.PI) * .45; } });
        this.ctx.sfx('clack'); this.counts(cnt);
      }
      if (L.cap) {
        await E.wait(160); this.ctx.sfx('capture'); this.ctx.buzz && this.ctx.buzz(25);
        const st = STORE[L.seat], ks = this.stonesIn(L.cap.at).concat(this.stonesIn(L.cap.from)); let base = cnt[st]; cnt[L.cap.at] = cnt[L.cap.from] = 0;
        await Promise.all(ks.map((k, j) => { this.pitOf[k] = st; const d = this.spot(st, base + j), s = this.stones[k], f = s.position.clone(), o = { t: 0 }; return E.tween(o, { t: 1 }, { dur: 520, delay: j * 40, ease: 'inOutCubic', onUpdate: () => { s.position.lerpVectors(f, d, o.t); s.position.y += Math.sin(o.t * Math.PI) * .9; } }); }));
        cnt[st] += ks.length; this.counts(cnt); this.ctx.toast('💎 ' + t('mcCapture', nm, L.cap.k), 1500);
        const p = this.g.localToWorld(this.spot(st, 0)); this.stage.particles && this.stage.particles.emit({ pos: p, count: 26, color: 0xffd86a, speed: 2.2 });
      }
      if (L.again) { this.ctx.toast('✨ ' + (L.seat === this.ctx.mySeat() ? t('mcYouAgain') : t('mcAgain', nm)), 1400); this.ctx.sfx('claim'); }
      if (L.end) {
        await E.wait(400); this.ctx.toast(t('mcEnd'), 2000); this.ctx.sfx('slide');
        for (let q = 0; q < 2; q++) { const st = STORE[q]; const ks = PITS[q].flatMap(i => this.stonesIn(i)); let base = cnt[st];
          await Promise.all(ks.map((k, j) => { this.pitOf[k] = st; const d = this.spot(st, base + j), s = this.stones[k], f = s.position.clone(), o = { t: 0 }; return E.tween(o, { t: 1 }, { dur: 560, delay: j * 35, ease: 'inOutCubic', onUpdate: () => { s.position.lerpVectors(f, d, o.t); s.position.y += Math.sin(o.t * Math.PI) * .8; } }); }));
          PITS[q].forEach(i => cnt[i] = 0); cnt[st] += ks.length; this.counts(cnt); }
      }
      this.placeAll(state.b); this.marks();
    }
    myTurn() { const s = this.state; return s && !s.res && this.my != null && s.turn === this.my && !this.ctx.spectator(); }
    legalPits() { return this.myTurn() ? PITS[this.my].filter(i => this.state.b[i] > 0) : []; }
    marks(off) { const L = off ? [] : this.legalPits(); this.rings.forEach((r, i) => { if (r) r.userData.on = L.includes(i); }); this.hkPit = this.hk >= 0 && L.length ? L[this.hk % L.length] : -1; }
    setTurn(seat) { super.setTurn(seat); this.hk = -1; this.marks(); }
    pickPit(x, y) { const h = E.pick(x, y, this.hits); return h ? h.object.userData.i : -1; }
    pointer(type, x, y) {
      if (type === 'move') { const i = this.pickPit(x, y), on = this.legalPits().includes(i) ? i : -1; if (on !== this.hot) { this.hot = on; document.body.style.cursor = on >= 0 ? 'pointer' : ''; } return; }
      if (type !== 'tap') return; const i = this.pickPit(x, y);
      if (this.legalPits().includes(i)) this.play(i); else if (i >= 0 && owner(i) === this.my && this.myTurn()) this.ctx.sfx('nope');
    }
    play(i) { if (!this.myTurn()) return; this.hk = -1; this.hot = -1; document.body.style.cursor = ''; this.marks(true); this.ctx.event && this.ctx.event('sow'); this.ctx.onMove({ t: 'sow', i }); }
    hwCycle(d) { const L = this.legalPits(); if (!L.length) return; this.hk = ((this.hk < 0 ? (d > 0 ? -1 : 0) : this.hk) + d + L.length) % L.length; this.ctx.sfx('tick'); this.marks(); }
    hwArrow(dx, dy) { this.hwCycle(dx || -dy || 1); }
    hwOk() { const L = this.legalPits(); if (!L.length) return; if (this.hk < 0) return this.hwCycle(1); this.play(L[this.hk % L.length]); }
    hwKey(k) { if (/^[1-6]$/.test(k) && this.myTurn()) { const i = PITS[this.my][+k - 1]; if (this.state.b[i]) this.play(i); return true; } return false; }
    win(res) { if (!res || !res.winners) return; res.winners.forEach(w => this.stonesIn(STORE[w]).forEach((k, j) => GN.hop(this.stones[k], j * 25, .35))); }
    demo() { const s = rules.init({}); s.b = [0, 5, 6, 1, 4, 7, 9, 3, 0, 6, 5, 2, 4, 2]; s.b[6] = 48 - s.b.reduce((a, x, i) => i === 6 ? a : a + x, 0); this.sync(s, null); }
  }
  GN.register({
    id: 'mancala', min: 2, max: 2, soloMax: 1, theme: 'mancala', aiPace: 650,
    seatColor: (s, seat) => ['#2a7fff', '#ff3b5c'][seat],
    chip: (s, seat) => s ? '💎' + s.b[STORE[seat]] : '',
    myStatus: () => 'mcPickS', overDelay: () => 2600,
    hero: () => { const g = new T.Group(); for (let k = 0; k < 7; k++) { const m = new T.Mesh(new T.SphereGeometry(.16, 20, 12), new T.MeshPhysicalMaterial({ color: GEM[k], roughness: .06, clearcoat: 1, transmission: .5, thickness: .3 })); m.scale.y = .7; m.position.set(Math.cos(k * 2.4) * k * .05, k * .02, Math.sin(k * 2.4) * k * .05); g.add(m); } return [g]; },
    ...rules, ai, View, _test: { sow, search, STORE, PITS },
  });
})();
