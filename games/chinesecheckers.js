/* Chinese Checkers: a 121-hole star. Move one marble a step, or hop in a chain over any marbles.
   First to fill the opposite triangle wins. 2, 3, 4 or 6 players, 10 marbles each. */
(function () {
  'use strict';
  const T = THREE, SQ3 = Math.sqrt(3);
  const COL = [0xe8323f, 0x2f7cf6, 0x21b874, 0xffc21a, 0x9c55f2, 0xff7a1a], CSS = ['#e8323f', '#2f7cf6', '#21b874', '#ffc21a', '#9c55f2', '#ff7a1a'];
  /* board: cube coordinates (x,y,z) with x+y+z=0; the star is two big triangles overlapping */
  const CELLS = [], IDX = new Map();
  for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) { const z = -x - y; if (z < -8 || z > 8) continue; if ((x <= 4 && y <= 4 && z <= 4) || (x >= -4 && y >= -4 && z >= -4)) { IDX.set(x + ',' + y, CELLS.length); CELLS.push([x, y, z]); } }
  const DIRS = [[1, -1, 0], [1, 0, -1], [0, 1, -1], [-1, 1, 0], [-1, 0, 1], [0, -1, 1]];
  const at = (x, y) => { const k = IDX.get(x + ',' + y); return k == null ? -1 : k; };
  const NB = CELLS.map(([x, y]) => DIRS.map(([dx, dy]) => at(x + dx, y + dy)));
  const px = ([x, , z]) => [SQ3 * (x + z / 2), 1.5 * z]; // screen position (z grows towards the viewer)
  /* the six points of the star, in clockwise order starting at the bottom */
  const cornerTest = [c => c[2] > 4, c => c[0] < -4, c => c[1] > 4, c => c[2] < -4, c => c[0] > 4, c => c[1] < -4];
  const CORNER = CELLS.map(c => cornerTest.findIndex(f => f(c)));
  const cornerCells = k => CELLS.map((_, i) => i).filter(i => CORNER[i] === k);
  const TIP = [0, 1, 2, 3, 4, 5].map(k => { const cs = cornerCells(k); let best = cs[0], bd = -1; for (const i of cs) { const [a, b, c] = CELLS[i], d = Math.max(Math.abs(a), Math.abs(b), Math.abs(c)); if (d > bd) { bd = d; best = i; } } return best; });
  const hexDist = (i, j) => { const a = CELLS[i], b = CELLS[j]; return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); };
  const LAYOUT = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 6: [0, 1, 2, 3, 4, 5] };

  /* ---------------- rules ---------------- */
  const rules = {
    init({ n = 2, first = 0 }) {
      const corners = LAYOUT[n], b = Array(CELLS.length).fill(-1);
      corners.forEach((k, seat) => cornerCells(k).forEach(i => { b[i] = seat; }));
      return { n, corners, goal: corners.map(k => (k + 3) % 6), b, turn: first, res: null, cnt: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    /* where a marble may end its move: the middle, its own start point or its goal point (not other points) */
    canEnd: (s, seat, i) => CORNER[i] < 0 || CORNER[i] === s.corners[seat] || CORNER[i] === s.goal[seat],
    movesFrom(s, i) {
      const seat = s.b[i], out = [];
      for (const j of NB[i]) if (j >= 0 && s.b[j] < 0 && rules.canEnd(s, seat, j)) out.push({ f: i, t: j, p: [i, j] });
      // chains of hops over any marble (no captures); you may stop after any hop
      const seen = new Map([[i, [i]]]), q = [i];
      while (q.length) {
        const c = q.shift();
        for (let d = 0; d < 6; d++) { const m = NB[c][d]; if (m < 0 || s.b[m] < 0) continue; const l = NB[m][d]; if (l < 0 || l === i || seen.has(l) || s.b[l] >= 0) continue; seen.set(l, [...seen.get(c), l]); q.push(l); }
      }
      for (const [l, p] of seen) if (l !== i && rules.canEnd(s, seat, l)) out.push({ f: i, t: l, p });
      return out;
    },
    legalFor(s, seat) { const out = []; if (s.res) return out; for (let i = 0; i < CELLS.length; i++) if (s.b[i] === seat) out.push(...rules.movesFrom(s, i)); return out; },
    legal: s => rules.legalFor(s, s.turn),
    won(s, seat) { // all ten home, or the goal is full and holds your marbles (an opponent who never leaves can't block you)
      const g = cornerCells(s.goal[seat]); const mine = g.filter(i => s.b[i] === seat).length;
      return mine === 10 || (mine > 0 && g.every(i => s.b[i] >= 0));
    },
    apply(s, m, seat) {
      s = GN.clone(s); s.cnt++;
      s.b[m.f] = -1; s.b[m.t] = seat; s.last = { seat, p: m.p };
      if (rules.won(s, seat)) { s.res = { winners: [seat] }; return s; }
      for (let k = 1; k <= s.n; k++) { const t = (seat + k) % s.n; if (rules.legalFor(s, t).length) { s.turn = t; return s; } }
      s.res = { draw: true }; return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: greedy progress towards the goal tip, with an eye on stragglers ---------------- */
  function value(s, seat, b) {
    const tip = TIP[s.goal[seat]]; let sum = 0, worst = 0;
    for (let i = 0; i < b.length; i++) if (b[i] === seat) { const d = hexDist(i, tip); sum += d; worst = Math.max(worst, d); }
    return -sum - worst * .6;
  }
  function ai(s, seat, level, rnd = Math.random) {
    const ms = rules.legalFor(s, seat); if (!ms.length) return null;
    const base = value(s, seat, s.b);
    const scoreMove = (m) => { const b = s.b.slice(); b[m.f] = -1; b[m.t] = seat; let v = value(s, seat, b) - base; if (CORNER[m.t] === s.goal[seat]) v += .5; if (CORNER[m.f] === s.corners[seat]) v += .3; return { v, b }; };
    if (level === 'easy') { const sc = ms.map(m => ({ m, v: scoreMove(m).v + rnd() * 4 })); sc.sort((a, b) => b.v - a.v); return sc[Math.floor(rnd() * Math.min(4, sc.length))].m; }
    let best = ms[0], bv = -1e9;
    for (const m of ms) {
      let { v, b } = scoreMove(m);
      if (level === 'hard') { // look one more of our own moves ahead (hops this move sets up)
        const s2 = { b, n: s.n, corners: s.corners, goal: s.goal }; let follow = 0;
        for (let i = 0; i < b.length; i++) if (b[i] === seat) for (const m2 of rules.movesFrom(s2, i)) { const b2 = b.slice(); b2[m2.f] = -1; b2[m2.t] = seat; follow = Math.max(follow, value(s, seat, b2) - value(s, seat, b)); }
        v += follow * .45;
      }
      v += rnd() * .05;
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }

  /* ---------------- 3D: a lacquered star with glassy marbles ---------------- */
  const SC = .34, TOP = .3;
  const wpos = i => { const [a, b] = px(CELLS[i]); return new T.Vector3(a * SC, TOP, b * SC); };
  let mg = null;
  const marbleGeo = () => mg || (mg = Object.assign(new T.SphereGeometry(.15, 28, 20), {}));
  const marble = seat => { const m = new T.Mesh(marbleGeo(), E.mat.candy(COL[seat], { roughness: .06, clearcoat: 1, clearcoatRoughness: 0, emissive: COL[seat], emissiveIntensity: 0 })); m.position.y = .13; const g = new T.Group(); g.add(m); g.userData.mesh = m; return g; };

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 64, size: [8.8, .6, 9.2], shadowSize: 5, key: 2.4, keyPos: [-4, 10, 5] });
      // the star: two big triangles of lacquered wood
      const star = new T.Shape(), rOut = 12 * SC + .48, rIn = 4 * SQ3 * SC + .42; // star tips sit 12 hex-steps out, inner corners 4*sqrt3
      for (let k = 0; k < 12; k++) { const a = Math.PI / 2 + k * Math.PI / 6, r = k % 2 ? rIn : rOut; const x = Math.cos(a) * r, y = Math.sin(a) * r; k ? star.lineTo(x, y) : star.moveTo(x, y); }
      const g = E.extrudeUp(star, .26, .06, 3, 1);
      const board = new T.Mesh(g, E.mat.wood(E.tex.wood('ccs', '#7b3f1c', '#3d1a08', '#a0603a', 99), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(board);
      st.root.add(GN.blob(9, 9, .55));
      const holeG = new T.CircleGeometry(.1, 20); holeG.rotateX(-Math.PI / 2);
      const holeM = new T.MeshBasicMaterial({ color: E.col(0x2a1206), toneMapped: false });
      const tintM = COL.map(c => new T.MeshBasicMaterial({ color: E.col(c), transparent: true, opacity: .35, toneMapped: false, depthWrite: false }));
      this.hits = [];
      CELLS.forEach((c, i) => {
        const p = wpos(i), h = new T.Mesh(holeG, holeM); h.position.copy(p).setY(TOP + .005); st.root.add(h);
        const hit = new T.Mesh(new T.CircleGeometry(.24, 12), new T.MeshBasicMaterial({ visible: false })); hit.rotation.x = -Math.PI / 2; hit.position.copy(p); hit.userData.cell = i; st.root.add(hit); this.hits.push(hit);
      });
      this.tintM = tintM; this.tints = new T.Group(); st.root.add(this.tints);
      this.marbles = new Map(); this.pads = new T.Group(); st.root.add(this.pads); this.sel = -1; this.cursorOn = false; this.hk = -1;
      this.ring = GN.cursorRing(.2); this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => { this.ring.userData.tick(); for (const m of this.pads.children) m.material.opacity = .45 + Math.sin(E.time * .008) * .2; });
      return st;
    }
    paintCorners() { // each player's start point is tinted with their colour
      this.tints.clear(); const s = this.state;
      s.corners.forEach((k, seat) => cornerCells(k).forEach(i => { const m = new T.Mesh(new T.CircleGeometry(.2, 20), this.tintM[seat]); m.rotation.x = -Math.PI / 2; m.position.copy(wpos(i)).setY(TOP + .003); this.tints.add(m); }));
    }
    facing() { const me = this.ctx.mySeat(), k = this.state.corners[me == null ? 0 : me] || 0; this.stage.frame({ azim: -k * 60 }); }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state; this.pads.clear(); this.ring.visible = false;
      if (fresh || !state.last) {
        for (const g of this.marbles.values()) this.stage.root.remove(g); this.marbles.clear();
        state.b.forEach((v, i) => { if (v >= 0) { const g = marble(v); g.position.copy(wpos(i)); this.stage.add(g); this.marbles.set(i, g); } });
        this.paintCorners(); this.facing();
      } else {
        const L = state.last, g = this.marbles.get(L.p[0]); this.marbles.delete(L.p[0]);
        for (let k = 1; k < L.p.length; k++) { // roll a step, or bounce from hop to hop
          const from = g.position.clone(), to = wpos(L.p[k]), hop = hexDist(L.p[k - 1], L.p[k]) > 1, o = { t: 0 };
          await E.tween(o, { t: 1 }, { dur: hop ? 300 : 240, ease: 'inOutCubic', onUpdate: () => { g.position.lerpVectors(from, to, o.t); g.position.y = TOP + Math.sin(o.t * Math.PI) * (hop ? .45 : .08); } });
          this.ctx.sfx(hop ? 'clack' : 'tick');
        }
        this.marbles.set(L.p[L.p.length - 1], g);
      }
    }
    setTurn(seat) { this.my = seat; this.sel = -1; this.showPads(); }
    showPads() {
      this.pads.clear(); this.ring.visible = false; for (const g of this.marbles.values()) g.userData.mesh.material.emissiveIntensity = 0;
      if (this.my == null || !this.state || this.state.res) return;
      if (this.cursorOn && this.hk >= 0) { const m = rules.legalFor(this.state, this.my)[this.hk]; if (m) { this.marbles.get(m.f).userData.mesh.material.emissiveIntensity = .4; this.pad(m.t); } return; }
      if (this.sel < 0) { for (const [i, g] of this.marbles) if (this.state.b[i] === this.my && rules.movesFrom(this.state, i).length) g.userData.mesh.material.emissiveIntensity = .15; return; }
      this.marbles.get(this.sel).userData.mesh.material.emissiveIntensity = .5; this.ring.visible = true; this.ring.position.copy(wpos(this.sel)).setY(TOP + .01);
      rules.movesFrom(this.state, this.sel).forEach(m => this.pad(m.t));
    }
    pad(i) { const m = new T.Mesh(new T.CircleGeometry(.19, 24), new T.MeshBasicMaterial({ color: E.col(0x34d27a), transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(wpos(i)).setY(TOP + .008); this.pads.add(m); }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return;
      const h = E.pick(x, y, this.hits); if (!h) return; const i = h.object.userData.cell; this.cursorOn = false;
      if (this.state.b[i] === this.my) { this.sel = i; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick'); this.showPads(); return; }
      if (this.sel >= 0) { const m = rules.movesFrom(this.state, this.sel).find(x => x.t === i); if (m) { this.ctx.onMove(m); return; } }
      this.ctx.sfx('nope');
    }
    hwCycle(d) { const lg = rules.legalFor(this.state, this.my == null ? 0 : this.my); if (!lg.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + lg.length) % lg.length; this.ctx.sfx('tick'); this.showPads(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const lg = rules.legalFor(this.state, this.my); if (!this.cursorOn || this.hk < 0) return this.hwCycle(1); const m = lg[this.hk]; this.hk = -1; this.cursorOn = false; if (m) this.ctx.onMove(m); }
    win(res) { if (!res || res.draw) return; let k = 0; for (const [i, g] of this.marbles) if (this.state.b[i] === res.winners[0]) GN.hop(g, (k++) * 60, .45); }
    demo() { let s = rules.init({ n: 6, first: 0 }); for (let k = 0; k < 18; k++) { const m = ai(s, s.turn, 'normal'); s = rules.apply(s, m, s.turn); } this.sync(s, null); }
  }
  GN.register({
    id: 'chinese', min: 2, max: 6, counts: [2, 3, 4, 6], soloMax: 5, theme: 'chinese',
    seatColor: (s, seat) => CSS[seat],
    chip: (s, seat) => s ? cornerCells(s.goal[seat]).filter(i => s.b[i] === seat).length + '/10' : '',
    hero: () => { const g = new T.Group(); [0, 1, 3, 4].forEach((c, k) => { const m = marble(c); m.position.set((k % 2) * .34 - .17, (k >> 1) * .26, (k >> 1) * -.1); g.add(m); }); return [g]; },
    ...rules, ai, View, CELLS,
  });
})();
