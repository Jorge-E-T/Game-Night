/* Cathedral: a walled medieval city. Light places the Cathedral, then players take turns
   placing buildings. Enclose areas holding at most one building (or the Cathedral) to claim them.
   Fewest unplaced squares at the end wins. */
(function () {
  'use strict';
  const T = THREE, N = 10;
  const SHAPES = {
    tavern: [[0, 0]], stable: [[0, 0], [1, 0]], inn: [[0, 0], [1, 0], [0, 1]], bridge: [[0, 0], [1, 0], [2, 0]],
    square: [[0, 0], [1, 0], [0, 1], [1, 1]], manor: [[0, 0], [1, 0], [2, 0], [1, 1]],
    abbey: [[1, 0], [2, 0], [0, 1], [1, 1]], infirmary: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
    castle: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], tower: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],
    academy: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    cathedral: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]],
  };
  const SET = { tavern: 2, stable: 2, inn: 2, bridge: 1, square: 1, manor: 1, abbey: 1, infirmary: 1, castle: 1, tower: 1, academy: 1 };
  const ORDER = ['academy', 'castle', 'infirmary', 'tower', 'abbey', 'manor', 'square', 'bridge', 'inn', 'stable', 'tavern'];
  const HEIGHT = { tavern: .42, stable: .4, inn: .46, bridge: .3, square: .5, manor: .5, abbey: .56, infirmary: .52, castle: .46, tower: .62, academy: .56, cathedral: .64 };
  const CHIRAL = new Set(['abbey', 'academy']);
  const SIZE = t => SHAPES[t].length;
  const PAL = { light: { wall: '#f1dcb2', roof: '#c4492b', css: '#f3d9a6', terr: 0xe8a066 }, dark: { wall: '#6a4128', roof: '#2f4f78', css: '#6b4426', terr: 0x4d78ad } };

  /* shape cells for a type, color and rotation, normalised so the smallest x and y are 0 */
  const shapeCache = new Map();
  function shape(t, dark, rot) {
    const key = t + dark + rot; if (shapeCache.has(key)) return shapeCache.get(key);
    let cs = SHAPES[t].map(([x, y]) => [x, y]);
    if (dark && CHIRAL.has(t)) cs = cs.map(([x, y]) => [-x, y]);
    for (let k = 0; k < rot; k++) cs = cs.map(([x, y]) => [-y, x]);
    const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1]));
    cs = cs.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    shapeCache.set(key, cs); return cs;
  }
  function rotations(t, dark) { const seen = new Set(), out = []; for (let r = 0; r < 4; r++) { const k = JSON.stringify(shape(t, dark, r)); if (!seen.has(k)) { seen.add(k); out.push(r); } } return out; }
  const isDark = (s, seat) => seat !== s.light;

  const rules = {
    init({ first = 0 }) {
      return { b: Array(N * N).fill(-1), terr: Array(N * N).fill(-1), pcs: {}, uid: 1, sup: [Object.assign({}, SET), Object.assign({}, SET)], light: first, turn: first, phase: 'cathedral', built: [0, 0], res: null, n: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    cells(s, m, seat) { const cs = shape(m.t, m.t !== 'cathedral' && isDark(s, seat), m.rot); return cs.map(([x, y]) => [m.x + x, m.y + y]); },
    fits(s, m, seat) {
      const opp = 1 - seat;
      for (const [x, y] of rules.cells(s, m, seat)) { if (x < 0 || y < 0 || x >= N || y >= N) return false; const i = y * N + x; if (s.b[i] >= 0) return false; if (m.t !== 'cathedral' && s.terr[i] === opp) return false; }
      return true;
    },
    legalFor(s, seat, onlyType) {
      const out = [];
      if (s.res) return out;
      const types = s.phase === 'cathedral' ? (seat === s.light ? ['cathedral'] : []) : Object.keys(s.sup[seat]).filter(t => s.sup[seat][t] > 0);
      for (const t of types) {
        if (onlyType && t !== onlyType) continue;
        for (const rot of rotations(t, t !== 'cathedral' && isDark(s, seat))) {
          const cs = shape(t, t !== 'cathedral' && isDark(s, seat), rot), w = Math.max(...cs.map(c => c[0])) + 1, h = Math.max(...cs.map(c => c[1])) + 1;
          for (let y = 0; y + h <= N; y++) for (let x = 0; x + w <= N; x++) { const m = { t, rot, x, y }; if (rules.fits(s, m, seat)) out.push(m); }
        }
      }
      return out;
    },
    legal: s => rules.legalFor(s, s.turn),
    canMove(s, seat) { // quick check: is there any legal placement?
      if (s.phase === 'cathedral') return seat === s.light;
      const types = Object.keys(s.sup[seat]).filter(t => s.sup[seat][t] > 0).sort((a, b) => SIZE(a) - SIZE(b));
      for (const t of types) for (const rot of rotations(t, isDark(s, seat))) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (rules.fits(s, { t, rot, x, y }, seat)) return true;
      return false;
    },
    apply(s, m, seat) {
      s = GN.clone(s); s.n++;
      const cells = rules.cells(s, m, seat), uid = s.uid++, owner = m.t === 'cathedral' ? 2 : seat;
      s.pcs[uid] = { t: m.t, o: owner, cells: cells.map(([x, y]) => y * N + x) };
      for (const i of s.pcs[uid].cells) s.b[i] = uid;
      s.last = { uid, captured: [] };
      if (m.t === 'cathedral') { s.phase = 'build'; s.turn = 1 - s.light; return s; }
      s.sup[seat][m.t]--;
      if (s.built[seat]++ > 0) claim(s, seat);
      // whose turn next? the other player if they can move; otherwise the same player keeps going
      const other = 1 - seat;
      if (rules.canMove(s, other)) s.turn = other;
      else if (rules.canMove(s, seat)) s.turn = seat;
      else finish(s);
      return s;
    },
    result: s => s.res,
    left: (s, seat) => Object.entries(s.sup[seat]).reduce((a, [t, n]) => a + n * SIZE(t), 0),
  };
  /* territory: areas closed off by the mover's buildings (and the city wall) holding at most one other building.
     Walls must meet side to side; the Cathedral never counts as a wall. */
  function regions(b, pcs, seat) {
    const seen = new Uint8Array(N * N), out = [];
    for (let i = 0; i < N * N; i++) {
      if (seen[i] || (b[i] >= 0 && pcs[b[i]].o === seat)) continue;
      const cells = [], ids = new Set(), st = [i]; seen[i] = 1;
      while (st.length) {
        const k = st.pop(); cells.push(k); if (b[k] >= 0) ids.add(b[k]);
        const x = k % N, y = (k / N) | 0;
        // 8 directions: buildings touching only corner to corner do not seal an area (official rule)
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1]]) { if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (seen[j] || (b[j] >= 0 && pcs[b[j]].o === seat)) continue; seen[j] = 1; st.push(j); }
      }
      out.push({ cells, ids });
    }
    return out;
  }
  function claim(s, seat) {
    const rs = regions(s.b, s.pcs, seat); if (rs.length < 2) return;
    const big = Math.max(...rs.map(r => r.cells.length));
    for (const r of rs) {
      if (r.cells.length === big || r.ids.size > 1) continue;
      if (r.cells.every(k => s.terr[k] === seat)) continue;
      for (const uid of r.ids) { // capture: the building goes back to its owner (the Cathedral leaves the game)
        const p = s.pcs[uid]; for (const k of p.cells) s.b[k] = -1;
        if (p.o !== 2) s.sup[p.o][p.t]++;
        s.last.captured.push({ uid, t: p.t, o: p.o }); delete s.pcs[uid];
      }
      for (const k of r.cells) s.terr[k] = seat;
      s.last.claimed = (s.last.claimed || []).concat(r.cells);
    }
  }
  function finish(s) {
    const a = rules.left(s, 0), b = rules.left(s, 1);
    s.res = a === b ? { draw: true, left: [a, b] } : { winners: [a < b ? 0 : 1], left: [a, b] };
  }

  /* ---- computer player ---- */
  function quick(s, m, seat) { // fast score of a placement without copying the whole game
    const b = s.b.slice(), pcs = Object.assign({}, s.pcs), cells = rules.cells(s, m, seat).map(([x, y]) => y * N + x);
    pcs[-9] = { o: seat, t: m.t, cells }; for (const k of cells) b[k] = -9;
    let gain = 0, cap = 0;
    if (s.built[seat] > 0) {
      const rs = regions(b, pcs, seat), big = Math.max(...rs.map(r => r.cells.length));
      for (const r of rs) if (r.cells.length !== big && r.ids.size <= 1) { gain += r.cells.filter(k => s.terr[k] !== seat).length; for (const u of r.ids) cap += pcs[u].o === 2 ? 6 : SIZE(pcs[u].t) * 1.4; }
    }
    // hugging walls and own buildings helps build enclosures later
    let hug = 0; for (const k of cells) { const x = k % N, y = (k / N) | 0; for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (nx < 0 || ny < 0 || nx >= N || ny >= N) { hug += .35; continue; } const j = ny * N + nx; if (b[j] >= 0 && b[j] !== -9 && pcs[b[j]].o === seat) hug += .25; } }
    const intoOwn = cells.filter(k => s.terr[k] === seat).length; // filling own land early wastes it
    return gain * 1.25 + cap * 2 + SIZE(m.t) * 2.2 + hug - intoOwn * (s.n < 30 ? 1.6 : .3);
  }
  function ai(s, seat, level, rnd = Math.random) {
    const legal = rules.legalFor(s, seat); if (!legal.length) return null;
    if (s.phase === 'cathedral') { const mid = legal.filter(m => m.x >= 2 && m.x <= 6 && m.y >= 2 && m.y <= 5); return GN.pick(mid.length ? mid : legal, rnd); }
    if (level === 'easy') {
      const big = Math.max(...legal.map(m => SIZE(m.t)));
      const pool = rnd() < .6 ? legal.filter(m => SIZE(m.t) >= big - 1) : legal;
      if (rnd() < .4) { let b = null, bv = -1e9; for (let k = 0; k < 40; k++) { const m = GN.pick(pool, rnd), v = quick(s, m, seat); if (v > bv) { bv = v; b = m; } } return b; }
      return GN.pick(pool, rnd);
    }
    const scored = legal.map(m => ({ m, v: quick(s, m, seat) + rnd() * 1.2 })).sort((a, b) => b.v - a.v);
    if (level === 'normal') return scored[Math.min(scored.length - 1, rnd() < .25 ? 1 : 0)].m;
    // hard: look one reply ahead for the best few candidates
    let best = scored[0].m, bv = -1e9;
    for (const { m, v } of scored.slice(0, 7)) {
      const n = rules.apply(s, m, seat); if (n.res) { const mine = rules.left(n, seat), theirs = rules.left(n, 1 - seat); if (mine < theirs) return m; }
      let reply = 0; if (n.turn === 1 - seat) { const opp = rules.legalFor(n, 1 - seat); let top = 0; for (let k = 0; k < opp.length; k += Math.max(1, Math.floor(opp.length / 400))) top = Math.max(top, quick(n, opp[k], 1 - seat)); reply = top; } else reply = -8; // they are stuck: great
      const val = v - reply * .85;
      if (val > bv) { bv = val; best = m; }
    }
    return best;
  }

  /* ---------- 3D ---------- */
  const S = .66, OFF = (N - 1) / 2, TOP = .34;
  const cx = x => (x - OFF) * S, cz = y => (y - OFF) * S;
  const C = E.col;
  const geoCache = new Map();
  function bodyGeo(t, cells, h) { // walls: the building's outline, slightly inset, extruded with bevels
    const key = t + JSON.stringify(cells); if (geoCache.has(key)) return geoCache.get(key);
    const loop = E.insetLoop(E.polyominoOutline(cells), .055);
    const sh = new T.Shape(); loop.forEach(([x, y], i) => { const px = x * S, py = -y * S; i ? sh.lineTo(px, py) : sh.moveTo(px, py); });
    const g = E.extrudeUp(sh, h, .025, 2, 4); g.userData.shared = true; geoCache.set(key, g); return g;
  }
  let roofG = null, chimG = null, flagG = null, poleG = null, spireG = null;
  function building(t, cells, kind) { // kind: 'light' | 'dark' | 'cathedral'
    const g = new T.Group(), h = HEIGHT[t];
    const wallMat = kind === 'cathedral' ? E.mat.wood(E.tex.speckle('stone', '#c9c3ba', '#8f8880', '#ece7df', 9), 0xffffff, { roughness: .55, clearcoat: .3 })
      : E.mat.wood(E.tex.wood(kind, kind === 'light' ? '#e9cf9c' : '#5e3a22', kind === 'light' ? '#b8925c' : '#2c170a', kind === 'light' ? '#fff0cc' : '#8a5a36', kind === 'light' ? 21 : 33), 0xffffff, { roughness: .4, clearcoat: .8 });
    const roofMat = E.mat.plastic(kind === 'cathedral' ? 0x5d6270 : PAL[kind].roof, { roughness: .55, clearcoat: .35, clearcoatRoughness: .3 });
    const body = new T.Mesh(bodyGeo(t, cells, h), wallMat); g.add(body);
    roofG = roofG || (() => { const r = new T.ConeGeometry(S * .64, .44, 4, 1); r.rotateY(Math.PI / 4); r.userData.shared = true; return r; })();
    for (const [x, y] of cells) {
      const r = new T.Mesh(roofG, roofMat); r.position.set((x + .5) * S, h + .21, (y + .5) * S); g.add(r);
    }
    // little details: chimneys, flags, the Cathedral's spire
    const one = cells[0];
    if (kind !== 'cathedral' && (t === 'manor' || t === 'inn' || t === 'square' || t === 'academy')) {
      chimG = chimG || (() => { const q = E.roundedBox(.09, .22, .09, .02, .01); q.userData.shared = true; return q; })();
      const ch = new T.Mesh(chimG, wallMat); const c2 = cells[cells.length - 1]; ch.position.set((c2[0] + .78) * S, h + .02, (c2[1] + .3) * S); g.add(ch);
    }
    if (t === 'castle' || t === 'tower' || t === 'cathedral') {
      poleG = poleG || (() => { const q = new T.CylinderGeometry(.012, .012, .5, 6); q.translate(0, .25, 0); q.userData.shared = true; return q; })();
      flagG = flagG || (() => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(.2, -.06); sh.lineTo(0, -.13); sh.lineTo(0, 0); const q = new T.ShapeGeometry(sh); q.userData.shared = true; return q; })();
      const top = t === 'cathedral' ? [1, 1] : t === 'tower' ? cells[2] : one;
      const pole = new T.Mesh(poleG, E.mat.metal(0xd8b25a)); pole.position.set((top[0] + .5) * S, h + .26, (top[1] + .5) * S);
      if (t === 'cathedral') {
        spireG = spireG || (() => { const q = new T.ConeGeometry(.16, .9, 8); q.translate(0, .45, 0); q.userData.shared = true; return q; })();
        const sp = new T.Mesh(spireG, roofMat); sp.position.set((top[0] + .5) * S, h + .1, (top[1] + .5) * S); g.add(sp);
        const tower = new T.Mesh(E.roundedBox(.34, .36, .34, .04, .02), wallMat); tower.position.set((top[0] + .5) * S, h - .1, (top[1] + .5) * S); g.add(tower);
        pole.position.y = h + .95; pole.scale.setScalar(.6);
        const orb = new T.Mesh(new T.SphereGeometry(.05, 16, 12), E.mat.metal(0xffd66b, { roughness: .15 })); orb.position.set(pole.position.x, h + 1.0, pole.position.z); g.add(orb);
      } else {
        g.add(pole);
        const flag = new T.Mesh(flagG, new T.MeshStandardMaterial({ color: C(kind === 'light' ? 0xd9372b : 0x2c6fd1), side: T.DoubleSide, roughness: .6 }));
        flag.position.set(pole.position.x + .01, pole.position.y + .5, pole.position.z); g.add(flag); g.userData.flag = flag;
      }
    }
    g.userData.h = h;
    return g;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 50, size: [8.2, 1.1, 8.2], shadowSize: 6, key: 2.3, keyPos: [-5, 10, 4], hemi: .3 });
      const stone = E.tex.speckle('board', '#a3957c', '#6b604f', '#cbbd9f', 4, 256);
      // base plinth and the city floor
      const plinth = new T.Mesh(E.roundedBox(N * S + 1.5, .22, N * S + 1.5, .5, .08, 4), E.mat.wood(E.tex.wood('plinth', '#3a2a1e', '#1b120b', '#5a4330', 41), 0xffffff, { roughness: .35, clearcoat: 1 }));
      st.add(plinth);
      st.root.add(GN.softRect(N * S + 4, N * S + 4, .8));
      const floorTex = E.tex.canvas('cobble', 512, 512, (x, w) => {
        const r = E.rng(77); x.fillStyle = '#b9a47e'; x.fillRect(0, 0, w, w);
        const cs = w / N;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          // each square is a slightly different paving slab with a fine edge
          const l = 62 + r() * 9; x.fillStyle = `hsl(${34 + r() * 8},${26 + r() * 8}%,${l}%)`;
          x.fillRect(i * cs + 2, j * cs + 2, cs - 4, cs - 4);
          for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(90,70,40,${r() * .08})`; x.fillRect(i * cs + r() * cs, j * cs + r() * cs, 2, 2); }
        }
        x.strokeStyle = 'rgba(70,52,30,.55)'; x.lineWidth = 3; for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(i * cs, 0); x.lineTo(i * cs, w); x.stroke(); x.beginPath(); x.moveTo(0, i * cs); x.lineTo(w, i * cs); x.stroke(); }
      });
      const floor = new T.Mesh(E.roundedBox(N * S + .12, .14, N * S + .12, .06, .03), [E.mat.matte(0xc8b896)]);
      floor.position.y = .2; st.add(floor, { cast: false });
      const top = new T.Mesh(new T.PlaneGeometry(N * S, N * S), new T.MeshStandardMaterial({ map: floorTex, roughness: .75 }));
      top.rotation.x = -Math.PI / 2; top.position.y = TOP + .002; top.receiveShadow = true; st.root.add(top); this.floorMesh = top;
      // the city wall with battlements and corner towers
      const wallMat = E.mat.wood(stone, 0xffffff, { roughness: .7, clearcoat: .1 });
      const half = N * S / 2 + .24, wallH = .34;
      const seg = E.roundedBox(N * S + .7, wallH, .26, .05, .02);
      for (const [x, z, ry] of [[0, half, 0], [0, -half, 0], [half, 0, Math.PI / 2], [-half, 0, Math.PI / 2]]) {
        const m = new T.Mesh(seg, wallMat); m.position.set(x, .2, z); m.rotation.y = ry; st.add(m);
        const merl = E.roundedBox(.16, .14, .26, .02, .015);
        for (let k = -N / 2; k <= N / 2; k++) { if (k === 0) continue; const b = new T.Mesh(merl, wallMat); const a = k * S * .98; b.position.set(ry ? x : a, .2 + wallH, ry ? a : z); b.rotation.y = ry; st.add(b); }
      }
      const towerG = new T.CylinderGeometry(.32, .36, .78, 20), capG = new T.ConeGeometry(.42, .5, 20), capMat = E.mat.plastic(0x7a3b2a, { roughness: .4 });
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const big = x && z; const t = new T.Mesh(towerG, wallMat); t.position.set(x * half, .55, z * half); t.scale.setScalar(big ? 1 : .72); st.add(t);
        const c = new T.Mesh(capG, capMat); c.position.set(x * half, big ? 1.19 : 1.01, z * half); c.scale.setScalar(big ? 1 : .72); st.add(c);
      }
      this.terrG = new T.Group(); st.root.add(this.terrG);
      this.blds = new Map(); this.ghost = null; this.sel = null; this.rot = 0; this.anchor = null; this.cursorOn = false; this.mode = 'pick';
      return st;
    }
    kindOf(o) { return o === 2 ? 'cathedral' : (o === this.state.light ? 'light' : 'dark'); }
    put(uid, p) {
      const xs = p.cells.map(k => k % N), ys = p.cells.map(k => (k / N) | 0), mx = Math.min(...xs), my = Math.min(...ys);
      const local = p.cells.map(k => [k % N - mx, ((k / N) | 0) - my]);
      const g = building(p.t, local, this.kindOf(p.o)); g.position.set(cx(mx) - S / 2, TOP, cz(my) - S / 2);
      this.stage.add(g); this.blds.set(uid, g); return g;
    }
    drawTerritory() {
      while (this.terrG.children.length) { const m = this.terrG.children.pop(); m.geometry.dispose(); }
      const s = this.state;
      for (let i = 0; i < N * N; i++) {
        const o = s.terr[i]; if (o < 0) continue;
        const m = new T.Mesh(new T.PlaneGeometry(S * .94, S * .94), new T.MeshBasicMaterial({ color: C(PAL[this.kindOf(o)].terr), transparent: true, opacity: .5, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(cx(i % N), TOP + .006, cz((i / N) | 0)); this.terrG.add(m);
      }
    }
    async sync(state, ev) {
      const fresh = !this.state || !ev, prev = this.state; this.state = state;
      if (fresh) { for (const g of this.blds.values()) this.stage.root.remove(g); this.blds.clear(); this.sel = null; }
      this.clearGhost();
      if (ev && state.last) {
        for (const c of state.last.captured || []) { // captured buildings rise and fade away
          const g = this.blds.get(c.uid); if (!g) continue; this.blds.delete(c.uid);
          this.ctx.sfx('capture');
          const p = g.position.clone().add(new T.Vector3(S, .3, S));
          this.stage.particles.emit({ pos: p, count: 40, color: 0xffe9a8, color2: 0xffffff, speed: 3, size: .16, life: 900, gravity: 1 });
          E.tween(g.position, { y: g.position.y + 1.6 }, { dur: 700, ease: 'inCubic' }); GN.popOut(g, 700).then(() => this.stage.root.remove(g));
        }
      }
      for (const uid in state.pcs) {
        if (this.blds.has(+uid)) continue;
        const g = this.put(+uid, state.pcs[uid]);
        if (ev && state.last && +uid === state.last.uid) {
          this.ctx.sfx('lift');
          await GN.dropIn(g, { height: 1.8, dur: 460, onLand: () => { this.ctx.sfx('wood'); this.ctx.buzz(14); const c = g.position.clone().add(new T.Vector3(S, 0, S)); this.stage.smoke.emit({ pos: c, count: 22, color: 0xe8dcc4, speed: 1.6, size: .5, life: 900, gravity: .4, spread: .6, grow: 1.2 }); } });
        }
      }
      // remove anything no longer on the board (full resync)
      for (const [uid, g] of this.blds) if (!state.pcs[uid]) { this.stage.root.remove(g); this.blds.delete(uid); }
      if (ev && state.last && state.last.claimed && state.last.claimed.length) { this.ctx.sfx('claim'); for (const k of state.last.claimed.filter((_, i) => i % 2 === 0)) this.stage.particles.emit({ pos: new T.Vector3(cx(k % N), TOP + .1, cz((k / N) | 0)), count: 3, color: PAL[this.kindOf(state.terr[k])].terr, color2: 0xffffff, speed: 1, size: .14, life: 900, gravity: 1.5 }); }
      this.drawTerritory();
      void prev;
      this.syncTray();
    }
    setTurn(seat) {
      this.my = seat;
      if (seat != null) {
        const s = this.state, avail = s.phase === 'cathedral' ? ['cathedral'] : ORDER.filter(t => s.sup[seat][t] > 0 && rules.legalFor(s, seat, t).length);
        if (!this.sel || !avail.includes(this.sel)) { this.sel = avail[0] || null; this.rot = 0; this.anchor = null; }
        this.mode = this.cursorOn ? 'place' : 'pick';
      }
      this.syncTray(); this.updateGhost();
      if (seat != null && !this.tipped && this.ctx.touch && this.ctx.touch() && !(this.ctx.tutoring && this.ctx.tutoring())) { this.tipped = true; this.ctx.hint(this.ctx.t('cathTip')); }
    }
    /* ---- the tray of buildings at the bottom of the screen ---- */
    syncTray() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker cath'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          if (b.dataset.act === 'rot') { this.rotate(1); return; }
          if (b.dataset.act === 'place') { this.confirm(); return; }
          this.sel = b.dataset.t; this.rot = 0; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick');  if (this.anchor) this.snapAnchor(); this.syncTray(); this.updateGhost();
        });
      }
      const s = this.state, seat = this.my;
      if (seat == null || !s || s.res) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      const kind = s.phase === 'cathedral' ? 'cathedral' : this.kindOf(seat), dark = kind === 'dark';
      const types = s.phase === 'cathedral' ? ['cathedral'] : ORDER;
      const icon = (t) => { const cs = shape(t, t !== 'cathedral' && dark, 0), w = Math.max(...cs.map(c => c[0])) + 1, h = Math.max(...cs.map(c => c[1])) + 1; return `<svg viewBox="-.1 -.1 ${w + .2} ${h + .2}" style="aspect-ratio:${w + .2}/${h + .2}">${cs.map(([x, y]) => `<rect x="${x + .06}" y="${y + .06}" width=".88" height=".88" rx=".18"/>`).join('')}</svg>`; };
      const can = new Set(types.filter(t => (t === 'cathedral' || s.sup[seat][t] > 0) && rules.legalFor(s, seat, t).length));
      const ready = this.anchor && this.sel && rules.fits(s, { t: this.sel, rot: this.rot, x: this.anchor[0], y: this.anchor[1] }, seat);
      this.hudEl.innerHTML = `<div class="tray k-${kind}">${types.map(t => { const n = t === 'cathedral' ? 1 : s.sup[seat][t]; if (!n) return ''; return `<button class="tp ${this.sel === t ? 'on' : ''}" data-t="${t}" ${can.has(t) ? '' : 'disabled'} title="${this.ctx.t('b_' + t)}">${icon(t)}${n > 1 ? `<b>${n}</b>` : ''}</button>`; }).join('')}</div>
        <div class="tray-act"><button class="ta" data-act="rot" aria-label="${this.ctx.t('rotate')}"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="ta go" data-act="place" ${ready ? '' : 'disabled'}>${this.ctx.t('place')}</button></div>`;
    }
    rotate(d) { if (!this.sel) return; const rs = rotations(this.sel, this.sel !== 'cathedral' && this.kindOf(this.my) === 'dark'); let k = rs.indexOf(this.rot); this.rot = rs[(k + d + rs.length) % rs.length]; this.ctx.sfx('tick'); if (this.anchor) this.snapAnchor(); this.updateGhost(); this.syncTray(); }
    dims() { const cs = shape(this.sel, this.sel !== 'cathedral' && this.kindOf(this.my) === 'dark', this.rot); return [Math.max(...cs.map(c => c[0])) + 1, Math.max(...cs.map(c => c[1])) + 1]; }
    snapAnchor() { const [w, h] = this.dims(); this.anchor = [E.clamp(this.anchor[0], 0, N - w), E.clamp(this.anchor[1], 0, N - h)]; }
    setAnchorFromCell(x, y) { const [w, h] = this.dims(); this.anchor = [Math.round(x - (w - 1) / 2), Math.round(y - (h - 1) / 2)]; this.snapAnchor(); }
    clearGhost() { if (this.ghost) { this.stage.root.remove(this.ghost); this.ghost = null; } }
    updateGhost() {
      this.clearGhost();
      if (this.my == null || !this.sel || !this.anchor || !this.state || this.state.res) return;
      const m = { t: this.sel, rot: this.rot, x: this.anchor[0], y: this.anchor[1] }, ok = rules.fits(this.state, m, this.my);
      const kind = this.sel === 'cathedral' ? 'cathedral' : this.kindOf(this.my);
      const g = building(this.sel, shape(this.sel, kind === 'dark', this.rot), kind);
      GN.ghostify(g, ok ? .6 : .4, ok ? 0x3cff8a : 0xff3355);
      g.position.set(cx(m.x) - S / 2, TOP + (ok ? .04 : .2), cz(m.y) - S / 2);
      const pad = new T.Group(); // glowing footprint under the ghost
      for (const [x, y] of shape(this.sel, kind === 'dark', this.rot)) { const q = new T.Mesh(new T.PlaneGeometry(S * .96, S * .96), E.mat.glow(ok ? 0x3cff8a : 0xff3355, .35)); q.rotation.x = -Math.PI / 2; q.position.set((x + .5) * S, -(ok ? .03 : .19) + .01, (y + .5) * S); pad.add(q); }
      g.add(pad);
      this.ghost = g; this.stage.root.add(g);
    }
    cellAt(x, y) { const p = E.rayPlane(x, y, TOP); if (!p) return null; const c = Math.floor(p.x / S + N / 2), r = Math.floor(p.z / S + N / 2); return c >= 0 && r >= 0 && c < N && r < N ? [c, r] : null; }
    wantsDrag(e) { return this.my != null && !!this.sel && e && e.pointerType !== 'mouse' && !!this.cellAt(e.clientX, e.clientY); }
    pointer(type, x, y, e) {
      if (this.my == null || !this.sel) return;
      const cell = this.cellAt(x, y), touch = e && e.pointerType !== 'mouse';
      if (type === 'move' && !touch) { this.cursorOn = false; if (cell) { this.setAnchorFromCell(...cell); this.updateGhost(); this.syncTray(); } }
      if (type === 'drag' && touch && cell) { this.setAnchorFromCell(...cell); this.updateGhost(); this.syncTray(); }
      if (type === 'tap' && cell) {
        const inside = this.anchor && shape(this.sel, this.sel !== 'cathedral' && this.kindOf(this.my) === 'dark', this.rot).some(([a, b]) => a + this.anchor[0] === cell[0] && b + this.anchor[1] === cell[1]);
        if (!touch || inside) { if (!touch) this.setAnchorFromCell(...cell); this.confirm(); }
        else { this.setAnchorFromCell(...cell); this.ctx.sfx('tick'); this.updateGhost(); this.syncTray(); }
      }
      if (type === 'wheel') this.rotate(e.deltaY > 0 ? 1 : -1);
      if (type === 'context') this.rotate(1);
    }
    confirm() {
      if (this.my == null || !this.sel || !this.anchor) return;
      const m = { t: this.sel, rot: this.rot, x: this.anchor[0], y: this.anchor[1] };
      if (!rules.fits(this.state, m, this.my)) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('cantPlace')); return; }
      this.anchor = null; this.clearGhost(); this.ctx.onMove(m);
    }
    /* r1 wheel / keyboard: choose a building, then step through every spot it fits */
    hwCycle(d) {
      if (this.my == null) return; this.cursorOn = true;
      const s = this.state, avail = s.phase === 'cathedral' ? ['cathedral'] : ORDER.filter(t => s.sup[this.my][t] > 0 && rules.legalFor(s, this.my, t).length);
      if (this.mode === 'pick') { let k = avail.indexOf(this.sel); this.sel = avail[(k + d + avail.length) % avail.length]; this.rot = 0; this.anchor = null; this.ctx.hint(this.ctx.t('hwPick')); if (s.phase !== 'cathedral') this.ctx.event && this.ctx.event('pick');  }
      else {
        const lg = rules.legalFor(s, this.my, this.sel); if (!lg.length) return;
        this.hk = ((this.hk ?? -1) + d + lg.length) % lg.length; const m = lg[this.hk]; this.rot = m.rot; this.anchor = [m.x, m.y];
      }
      this.ctx.sfx('tick'); this.syncTray(); this.updateGhost();
    }
    hwArrow(dx, dy) { if (this.my == null || !this.sel) return; this.cursorOn = true; this.mode = 'place'; if (!this.anchor) this.anchor = [4, 4]; this.anchor = [this.anchor[0] + dx, this.anchor[1] + dy]; this.snapAnchor(); this.ctx.sfx('tick'); this.updateGhost(); this.syncTray(); }
    hwOk() {
      if (this.my == null) return;
      if (this.mode === 'pick') { this.mode = 'place'; this.cursorOn = true; this.hk = -1; this.hwCycle(1); this.ctx.hint(this.ctx.t('hwPlace')); return; }
      this.confirm(); this.mode = 'pick';
    }
    hwBack() { if (this.mode === 'place') { this.mode = 'pick'; this.anchor = null; this.updateGhost(); this.ctx.hint(this.ctx.t('hwPick')); return true; } return false; }
    hwKey(k) {
      if (k === 'r' || k === 'R') { this.rotate(1); return true; }
      if (k === 'Tab' || k === 'q' || k === 'e') { const s = this.state, avail = s.phase === 'cathedral' ? ['cathedral'] : ORDER.filter(t => s.sup[this.my][t] > 0); let i = avail.indexOf(this.sel); this.sel = avail[(i + (k === 'q' ? -1 : 1) + avail.length) % avail.length]; this.rot = 0; this.ctx.event && this.ctx.event('pick');  if (this.anchor) this.snapAnchor(); this.ctx.sfx('tick'); this.syncTray(); this.updateGhost(); return true; }
      return false;
    }
    win(res) {
      if (!res || res.draw) return;
      const w = res.winners[0];
      let k = 0; for (const [uid, g] of this.blds) { const p = this.state.pcs[uid]; if (p && p.o === w) { GN.hop(g, k * 60, .4); k++; } }
    }
    demo() {
      let s = rules.init({ first: 0 });
      const mv = [[0, { t: 'cathedral', rot: 0, x: 4, y: 3 }], [1, { t: 'castle', rot: 2, x: 0, y: 0 }], [0, { t: 'academy', rot: 0, x: 6, y: 6 }], [1, { t: 'tower', rot: 1, x: 7, y: 0 }], [0, { t: 'infirmary', rot: 0, x: 1, y: 6 }], [1, { t: 'manor', rot: 0, x: 0, y: 3 }], [0, { t: 'square', rot: 0, x: 8, y: 8 }], [1, { t: 'abbey', rot: 0, x: 6, y: 3 }], [0, { t: 'bridge', rot: 1, x: 4, y: 7 }], [1, { t: 'inn', rot: 0, x: 3, y: 0 }]];
      for (const [seat, m] of mv) if (rules.fits(s, m, seat)) s = rules.apply(s, m, seat);
      this.sync(s, null);
    }
  }
  GN.register({
    id: 'cathedral', min: 2, max: 2, soloMax: 1, theme: 'cathedral', usesWheel: true,
    seatColor: (s, seat) => (s ? seat === s.light : seat === 0) ? PAL.light.css : PAL.dark.css,
    chip: (s, seat) => String(rules.left(s, seat)),
    myStatus: s => s.phase === 'cathedral' ? 'placeCathedral' : 'yourTurn',
    hero: () => { const a = building('cathedral', shape('cathedral', false, 0), 'cathedral'), b = building('castle', shape('castle', false, 0), 'light'), c = building('tower', shape('tower', true, 0), 'dark'); return [a, b, c].map(g => { const w = new T.Group(); g.position.set(-S * 1.5, 0, -S * 1.5); w.add(g); return w; }); },
    ...rules, ai, View,
  });
})();
