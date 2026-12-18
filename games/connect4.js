/* Connect 4: a glossy blue grid standing on the table; discs drop with gravity and bounce. */
(function () {
  'use strict';
  const T = THREE, COLS = 7, ROWS = 6;
  const COL = { R: 0xe8102c, Y: 0xffb300 }, CSS = { R: '#f2304a', Y: '#ffc21a' };

  const idx = (c, r) => r * COLS + c;
  const rules = {
    init({ first = 0 }) { const col = []; col[first] = 'R'; col[1 - first] = 'Y'; return { b: Array(COLS * ROWS).fill(-1), turn: first, col, n: 0, res: null }; },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.res ? [] : [3, 2, 4, 1, 5, 0, 6].filter(c => s.b[idx(c, ROWS - 1)] < 0),
    drop: (b, c) => { for (let r = 0; r < ROWS; r++) if (b[idx(c, r)] < 0) return r; return -1; },
    apply(s, c, seat) {
      s = GN.clone(s); const r = rules.drop(s.b, c); s.b[idx(c, r)] = seat; s.n++; s.last = idx(c, r);
      const line = lineAt(s.b, c, r, seat);
      if (line) s.res = { winners: [seat], line };
      else if (s.n >= COLS * ROWS) s.res = { draw: true };
      else s.turn = 1 - seat;
      return s;
    },
    result: s => s.res,
  };
  function lineAt(b, c, r, p) {
    for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const cells = [idx(c, r)];
      for (const sgn of [1, -1]) { let cc = c + dc * sgn, rr = r + dr * sgn; while (cc >= 0 && cc < COLS && rr >= 0 && rr < ROWS && b[idx(cc, rr)] === p) { sgn > 0 ? cells.push(idx(cc, rr)) : cells.unshift(idx(cc, rr)); cc += dc * sgn; rr += dr * sgn; } }
      if (cells.length >= 4) return cells;
    }
    return null;
  }
  /* ---- computer player: negamax with alpha-beta, iterative deepening and a time budget ---- */
  const WINDOWS = []; (() => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const w = []; for (let k = 0; k < 4; k++) { const cc = c + dc * k, rr = r + dr * k; if (cc < 0 || cc >= COLS || rr < 0 || rr >= ROWS) break; w.push(idx(cc, rr)); } if (w.length === 4) WINDOWS.push(w); } })();
  function evalB(b, me) {
    let s = 0;
    for (let r = 0; r < ROWS; r++) { const v = b[idx(3, r)]; if (v === me) s += 3; else if (v >= 0) s -= 3; }
    for (const w of WINDOWS) { let m = 0, o = 0; for (const i of w) { const v = b[i]; if (v === me) m++; else if (v >= 0) o++; } if (m && o) continue; if (m === 3) s += 6; else if (m === 2) s += 2; if (o === 3) s -= 7; else if (o === 2) s -= 2; }
    return s;
  }
  const ORDER = [3, 2, 4, 1, 5, 0, 6];
  function negamax(b, depth, alpha, beta, p, n, deadline, stat) {
    if (++stat.nodes % 2048 === 0 && performance.now() > deadline) stat.out = true;
    if (stat.out) return 0;
    if (n >= 42) return 0;
    for (const c of ORDER) { const r = rules.drop(b, c); if (r < 0) continue; b[idx(c, r)] = p; const w = lineAt(b, c, r, p); b[idx(c, r)] = -1; if (w) return 10000 - n; }
    if (depth === 0) return evalB(b, p);
    let best = -1e9;
    for (const c of ORDER) {
      const r = rules.drop(b, c); if (r < 0) continue;
      b[idx(c, r)] = p; const v = -negamax(b, depth - 1, -beta, -alpha, 1 - p, n + 1, deadline, stat); b[idx(c, r)] = -1;
      if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
    }
    return best;
  }
  function ai(s, seat, level, rnd = Math.random) {
    const b = s.b.slice(), legal = rules.legal(s);
    const maxD = level === 'easy' ? 2 : level === 'normal' ? 5 : 12, budget = level === 'hard' ? 900 : 300;
    if (level === 'easy' && rnd() < .35) return GN.pick(legal, rnd);
    const deadline = performance.now() + budget; let bestC = legal[0];
    for (let d = 1; d <= maxD; d++) {
      const stat = { nodes: 0, out: false }; let bv = -1e9, bc = null; const scores = [];
      for (const c of ORDER) {
        const r = rules.drop(b, c); if (r < 0) continue;
        b[idx(c, r)] = seat; const win = lineAt(b, c, r, seat);
        const v = win ? 1e5 : -negamax(b, d - 1, -1e9, 1e9, 1 - seat, s.n + 1, deadline, stat);
        b[idx(c, r)] = -1; if (stat.out) break;
        scores.push([c, v]); if (v > bv) { bv = v; bc = c; }
      }
      if (stat.out) break;
      if (bc != null) { bestC = bc; if (level === 'normal' && rnd() < .15) { const ok = scores.filter(x => x[1] > bv - 4 && x[1] > -5000); if (ok.length) bestC = GN.pick(ok, rnd)[0]; } }
      if (bv > 5000) break;
    }
    return bestC;
  }

  /* ---------- 3D ---------- */
  const SP = 1.0, HOLE = .4, BX = c => (c - 3) * SP, BY = r => .72 + r * SP, PANEL_Z = .2;
  let discGeo = null;
  function discGeom() {
    if (discGeo) return discGeo;
    // disc with a raised rim and a recessed face, built as a revolved profile
    const p = [], R = .44, H = .26;
    const pts = [[0, 0], [R * .62, 0], [R * .66, .012], [R * .9, .012], [R - .02, .02], [R, .05], [R, H - .05], [R - .02, H - .02], [R * .92, H], [R * .8, H], [R * .74, H - .045], [R * .2, H - .045], [0, H - .045]];
    for (const [x, y] of pts) p.push(new T.Vector2(x, y - H / 2));
    discGeo = new T.LatheGeometry(p, 56); discGeo.computeVertexNormals(); discGeo.userData.shared = true;
    return discGeo;
  }
  // mirror the profile so both faces have the recess
  let discFullGeo = null;
  function disc(colorKey, o = {}) {
    if (!discFullGeo) {
      const H = .26, R = .44, f = H / 2;
      // face: recessed centre with two fine concentric ridges, raised outer rim
      const face = [[0, f - .05], [R * .22, f - .05], [R * .26, f - .03], [R * .3, f - .05], [R * .5, f - .05], [R * .54, f - .03], [R * .58, f - .05], [R * .72, f - .05], [R * .8, f], [R * .92, f], [R - .02, f - .02], [R, f - .05]];
      const prof = face.map(([x, y]) => [x, -y]).concat(face.slice().reverse());
      discFullGeo = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), 56); discFullGeo.computeVertexNormals(); discFullGeo.userData.shared = true;
    }
    const m = new T.Mesh(discFullGeo, E.mat.plastic(COL[colorKey], Object.assign({ roughness: .24, clearcoatRoughness: .06, emissive: COL[colorKey], emissiveIntensity: 0 }, o)));
    m.rotation.x = Math.PI / 2; const g = new T.Group(); g.add(m); g.userData.mesh = m; return g;
  }
  void discGeom;

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 15, azim: -18, size: [8.4, 7.2, 1.2], target: [0, 0, 0], shadowSize: 6, key: 2.3, keyPos: [-5, 9, 8], fov: 32 });
      const blue = E.mat.plastic(0x1448e0, { roughness: .18, clearcoat: 1, clearcoatRoughness: .04 });
      // grid panel with holes
      const w = COLS * SP + .5, h = ROWS * SP + .42;
      const shape = E.roundedRectShape(w, h, .3);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const hole = new T.Path(); hole.absarc(BX(c), BY(r) - (.72 + (ROWS - 1) * SP / 2), HOLE, 0, Math.PI * 2, true); shape.holes.push(hole); }
      const pg = new T.ExtrudeGeometry(shape, { depth: .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4, curveSegments: 28 });
      const cy = .72 + (ROWS - 1) * SP / 2;
      for (const z of [PANEL_Z, -PANEL_Z - .1]) { const m = new T.Mesh(pg, blue); m.position.set(0, cy, z); st.add(m); }
      // side posts, top rail edges and base
      const post = E.roundedBox(.34, h + .5, .62, .12, .05);
      for (const sx of [-1, 1]) { const m = new T.Mesh(post, blue); m.position.set(sx * (w / 2 + .1), cy - h / 2 - .2, 0); st.add(m); }
      const footG = E.roundedBox(.5, .22, 2.6, .2, .08);
      for (const sx of [-1, 1]) { const m = new T.Mesh(footG, E.mat.plastic(0x173fc2, { roughness: .25 })); m.position.set(sx * (w / 2 + .1), 0, 0); st.add(m); }
      const tray = new T.Mesh(E.roundedBox(w + .2, .16, .66, .08, .05), blue); tray.position.set(0, cy - h / 2 - .2, 0); st.add(tray);
      // inner back for depth (dark slot between panels)
      st.root.add(GN.softRect(w + 2.4, 3.6, .55));
      // column hit-boxes
      this.colHits = [];
      for (let c = 0; c < COLS; c++) { const m = new T.Mesh(new T.BoxGeometry(SP, h + 2.4, 1.2), new T.MeshBasicMaterial({ visible: false })); m.position.set(BX(c), cy + .9, 0); m.userData.col = c; st.root.add(m); this.colHits.push(m); }
      this.discs = new Map(); this.ghost = null; this.hover = -1; this.cursor = 3; this.cursorOn = false;
      this.arrow = new T.Mesh(new T.ConeGeometry(.16, .28, 3), E.mat.glow(0xffffff, .9)); this.arrow.rotation.x = Math.PI; this.arrow.visible = false; st.root.add(this.arrow);
      st.onUpdate(() => { if (this.arrow.visible) this.arrow.position.y = BY(ROWS - 1) + 1.55 + Math.sin(E.time * .006) * .08; if (this.winSet) for (const d of this.winSet) d.userData.mesh.material.emissiveIntensity = .25 + Math.sin(E.time * .008) * .2; });
      return st;
    }
    colorOf(seat) { return this.state.col[seat]; }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state;
      if (fresh) { for (const d of this.discs.values()) this.stage.root.remove(d); this.discs.clear(); this.winSet = null; if (this.beam) { this.beam.userData.dispose(); this.beam = null; } }
      this.clearGhost();
      for (let i = 0; i < state.b.length; i++) {
        const v = state.b[i]; if (v < 0 || this.discs.has(i)) continue;
        const c = i % COLS, r = Math.floor(i / COLS), d = disc(this.colorOf(v));
        d.position.set(BX(c), BY(r), 0); this.stage.add(d, { receive: false }); this.discs.set(i, d);
        if (ev && ev.move === c) {
          const top = BY(ROWS - 1) + 1.3, fall = top - BY(r), dur = 220 + Math.sqrt(fall) * 170;
          d.position.y = top; this.ctx.sfx('slide');
          await E.tween(d.position, { y: BY(r) }, { dur, ease: 'inCubic' });
          this.ctx.sfx('clack'); this.ctx.buzz(12);
          await E.tween(d.position, { y: BY(r) + .16 }, { dur: 90, ease: 'outCubic' });
          await E.tween(d.position, { y: BY(r) }, { dur: 130, ease: 'outBounce' });
        }
      }
      this.updateGhost();
    }
    setTurn(seat) { this.my = seat; this.updateGhost(); }
    clearGhost() { if (this.ghost) { this.stage.root.remove(this.ghost); this.ghost = null; } this.arrow.visible = false; }
    updateGhost() {
      this.clearGhost();
      const c = this.cursorOn ? this.cursor : this.hover;
      if (this.my == null || c < 0 || !this.state || this.state.res) return;
      if (rules.drop(this.state.b, c) < 0) return;
      this.ghost = disc(this.colorOf(this.my), { transparent: true, opacity: .55 }); this.ghost.position.set(BX(c), BY(ROWS - 1) + 1.15, 0); this.stage.root.add(this.ghost);
      this.arrow.visible = true; this.arrow.position.x = BX(c);
    }
    pointer(type, x, y) {
      const h = E.pick(x, y, this.colHits), c = h ? h.object.userData.col : -1;
      if (type === 'move' || type === 'down') { this.cursorOn = false; if (c !== this.hover) { this.hover = c; this.updateGhost(); } }
      if (type === 'tap' && this.my != null && c >= 0 && rules.drop(this.state.b, c) >= 0) this.ctx.onMove(c);
    }
    hwCycle(d) { this.cursorOn = true; for (let k = 0; k < COLS; k++) { this.cursor = (this.cursor + d + COLS) % COLS; if (rules.drop(this.state.b, this.cursor) >= 0) break; } this.ctx.sfx('tick'); this.updateGhost(); }
    hwArrow(dx, dy) { if (dy > 0 && this.cursorOn) return this.hwOk(); this.hwCycle(dx || 1); }
    hwOk() { if (!this.cursorOn) { this.cursorOn = true; this.updateGhost(); return; } if (this.my != null && rules.drop(this.state.b, this.cursor) >= 0) this.ctx.onMove(this.cursor); }
    win(res) {
      if (!res || !res.line) return;
      this.winSet = res.line.map(i => this.discs.get(i)).filter(Boolean);
      const p = i => new T.Vector3(BX(i % COLS), BY(Math.floor(i / COLS)), .3);
      const a = p(res.line[0]), b = p(res.line[res.line.length - 1]), dir = b.clone().sub(a).normalize().multiplyScalar(.4);
      const col = COL[this.colorOf(res.winners[0])];
      this.beam = GN.beam(this.stage, a.sub(dir), b.add(dir), col, .08);
      this.winSet.forEach((d, k) => E.tween(d.position, { z: .35 }, { dur: 300, delay: k * 90, ease: 'outBack' }));
      this.stage.particles.emit({ pos: p(res.line[1]), count: 70, color: col, color2: 0xffffff, speed: 6, size: .2, life: 1200, gravity: -4 });
    }
    demo() { const s = rules.init({ first: 0 }); let seat = 0; for (const c of [3, 3, 2, 4, 4, 2, 5, 3, 1, 5, 4, 6]) { s.b[idx(c, rules.drop(s.b, c))] = seat; seat = 1 - seat; s.n++; } this.sync(s, null); }
  }
  GN.register({
    id: 'c4', min: 2, max: 2, soloMax: 1, theme: 'c4',
    seatColor: (s, seat) => CSS[s ? s.col[seat] : (seat ? 'Y' : 'R')],
    hero: () => [disc('R'), disc('Y')],
    ...rules, ai, View,
  });
})();
