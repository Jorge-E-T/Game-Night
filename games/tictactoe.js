/* Tic Tac Toe: candy-glass pieces on a frosted tile board. */
(function () {
  'use strict';
  const T = THREE, L = GN.LINES3;
  const COL = { X: 0xff3f74, O: 0x1fd2b0 };
  const CSS = { X: '#ff3f74', O: '#1fd2b0' };

  const rules = {
    init({ first = 0 }) { const sym = []; sym[first] = 'X'; sym[1 - first] = 'O'; return { b: Array(9).fill(-1), turn: first, sym, n: 0, res: null }; },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.res ? [] : s.b.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0),
    apply(s, m, seat) {
      s = GN.clone(s); s.b[m] = seat; s.n++;
      for (const ln of L) if (ln.every(i => s.b[i] === seat)) { s.res = { winners: [seat], line: ln }; return s; }
      if (s.n >= 9) s.res = { draw: true }; else s.turn = 1 - seat;
      return s;
    },
    result: s => s.res,
  };
  function winnerOf(b) { for (const ln of L) { const v = b[ln[0]]; if (v >= 0 && v === b[ln[1]] && v === b[ln[2]]) return v; } return b.includes(-1) ? null : -2; }
  function minimax(b, me, who, depth) {
    const w = winnerOf(b); if (w === me) return 10 - depth; if (w === -2) return 0; if (w !== null) return depth - 10;
    let best = who === me ? -99 : 99;
    for (let i = 0; i < 9; i++) if (b[i] < 0) { b[i] = who; const v = minimax(b, me, 1 - who, depth + 1); b[i] = -1; best = who === me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  function ai(s, seat, level, rnd = Math.random) {
    const legal = rules.legal(s);
    const scored = legal.map(i => { const b = s.b.slice(); b[i] = seat; return { i, v: minimax(b, seat, 1 - seat, 1) + rnd() * .01 }; }).sort((a, b) => b.v - a.v);
    const winNow = legal.find(i => { const b = s.b.slice(); b[i] = seat; return winnerOf(b) === seat; });
    const block = legal.find(i => { const b = s.b.slice(); b[i] = 1 - seat; return winnerOf(b) === 1 - seat; });
    if (level === 'easy') { if (winNow != null && rnd() < .6) return winNow; if (block != null && rnd() < .35) return block; return GN.pick(legal, rnd); }
    if (level === 'normal') { if (winNow != null) return winNow; if (block != null && rnd() < .9) return block; return rnd() < .7 ? scored[0].i : GN.pick(legal, rnd); }
    if (s.n === 0) return GN.pick([0, 2, 4, 6, 8], rnd);
    return scored[0].i;
  }

  /* ---------- 3D ---------- */
  const STEP = 1.18, TILE_Y = .34;
  const cellPos = i => new T.Vector3(((i % 3) - 1) * STEP, TILE_Y + .14, (Math.floor(i / 3) - 1) * STEP);
  let geoX = null, geoO = null;
  function makeX(mat) {
    const g = new T.Group();
    geoX = geoX || E.roundedBox(1.0, .26, .24, .12, .1, 4);
    for (const a of [1, -1]) { const m = new T.Mesh(geoX, mat); m.rotation.y = a * Math.PI / 4; g.add(m); }
    return g;
  }
  function makeO(mat) {
    geoO = geoO || new T.TorusGeometry(.34, .13, 28, 64);
    const m = new T.Mesh(geoO, mat); m.rotation.x = -Math.PI / 2; m.position.y = .13;
    const g = new T.Group(); g.add(m); return g;
  }
  const piece = (sym, o = {}) => sym === 'X' ? makeX(E.mat.candy(COL.X, o)) : makeO(E.mat.candy(COL.O, o));

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [3.9, .9, 3.9], shadowSize: 4, key: 2.0, keyPos: [-3, 9, 5] });
      // frosted base
      const base = new T.Mesh(E.roundedBox(3.95, .32, 3.95, .5, .12, 5), E.mat.plastic(0x7a4dff, { roughness: .3, clearcoat: 1 }));
      st.add(base);
      const rim = new T.Mesh(E.roundedBox(4.15, .14, 4.15, .58, .06, 4), E.mat.plastic(0xffd34d, { roughness: .25 }));
      rim.position.y = -.02; st.add(rim);
      st.root.add(GN.softRect(6, 6, .7));
      this.tiles = [];
      const tileGeo = E.roundedBox(1.06, .12, 1.06, .2, .05, 4);
      for (let i = 0; i < 9; i++) {
        const m = new T.Mesh(tileGeo, E.mat.plastic((i % 2) ? 0xf3ecff : 0xfff1f7, { roughness: .2, clearcoat: 1, emissive: 0xffd84d, emissiveIntensity: 0 }));
        const p = cellPos(i); m.position.set(p.x, .28, p.z); m.userData.cell = i;
        st.add(m, { cast: false }); this.tiles.push(m);
      }
      this.pieces = Array(9).fill(null);
      this.ghost = null; this.hover = -1;
      this.ring = GN.cursorRing(.62); this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => { this.ring.userData.tick(); for (const p of this.pieces) if (p && p.userData.idle) p.rotation.y += .0004 * 16; });
      return st;
    }
    sym(seat) { return this.state.sym[seat]; }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state;
      if (fresh) { this.pieces.forEach(p => p && this.stage.root.remove(p)); this.pieces = Array(9).fill(null); if (this.beam) { this.beam.userData.dispose(); this.beam = null; } }
      this.clearGhost();
      for (let i = 0; i < 9; i++) {
        const v = state.b[i]; if (v < 0 || this.pieces[i]) continue;
        const p = piece(this.sym(v)); p.position.copy(cellPos(i)); p.rotation.y = (Math.random() - .5) * .3;
        const ao = GN.blob(1.15, 1.15, .42, -.07); p.add(ao);
        this.stage.add(p); this.pieces[i] = p;
        if (ev && ev.move === i) {
          this.ctx.sfx('pop');
          await GN.dropIn(p, { height: 2.4, spin: Math.PI, onLand: () => { this.ctx.sfx('tock'); this.stage.particles.emit({ pos: p.position.clone().setY(.5), count: 18, color: COL[this.sym(v)], color2: 0xffffff, speed: 3, size: .16, life: 600, gravity: -4 }); } });
        }
      }
    }
    setTurn(seat) { this.my = seat; this.updateGhost(); }
    clearGhost() { if (this.ghost) { this.stage.root.remove(this.ghost); this.ghost = null; } this.tiles.forEach(t => t.material.emissiveIntensity = 0); }
    updateGhost() {
      this.clearGhost();
      const i = this.cursorOn ? this.cursor : this.hover;
      this.ring.visible = this.cursorOn && this.my != null;
      if (this.ring.visible) this.ring.position.copy(cellPos(this.cursor)).setY(.36);
      if (this.my == null || i < 0 || !this.state || this.state.b[i] >= 0) return;
      this.tiles[i].material.emissiveIntensity = .18;
      this.ghost = GN.ghostify(piece(this.sym(this.my)), .42); this.ghost.position.copy(cellPos(i)); this.stage.root.add(this.ghost);
    }
    pointer(type, x, y) {
      const h = E.pick(x, y, this.tiles), i = h ? h.object.userData.cell : -1;
      if (type === 'move') { this.cursorOn = false; if (i !== this.hover) { this.hover = i; this.updateGhost(); } }
      if (type === 'tap' && this.my != null && i >= 0 && this.state.b[i] < 0) this.ctx.onMove(i);
    }
    hwCycle(d) { const legal = rules.legal(this.state); if (!legal.length) return; this.cursorOn = true; let k = legal.indexOf(this.cursor); k = k < 0 ? 0 : (k + d + legal.length) % legal.length; this.cursor = legal[k]; this.ctx.sfx('tick'); this.updateGhost(); }
    hwArrow(dx, dy) { if (!this.cursorOn) { this.cursorOn = true; this.cursor = 4; } else { const c = Math.max(0, Math.min(2, this.cursor % 3 + dx)), r = Math.max(0, Math.min(2, Math.floor(this.cursor / 3) + dy)); this.cursor = r * 3 + c; } this.ctx.sfx('tick'); this.updateGhost(); }
    hwOk() { if (!this.cursorOn) { this.hwCycle(0); return; } if (this.my != null && this.state.b[this.cursor] < 0) this.ctx.onMove(this.cursor); }
    win(res) {
      if (!res || !res.line) return;
      const [a, , c] = res.line, sym = this.sym(res.winners[0]);
      res.line.forEach((i, k) => this.pieces[i] && GN.hop(this.pieces[i], k * 110));
      const pa = cellPos(a).setY(.62), pc = cellPos(c).setY(.62), dir = pc.clone().sub(pa).normalize().multiplyScalar(.45);
      this.beam = GN.beam(this.stage, pa.sub(dir), pc.add(dir), COL[sym]);
      this.stage.particles.emit({ pos: cellPos(res.line[1]).setY(.8), count: 60, color: COL[sym], color2: 0xfff4a0, speed: 5, size: .18, life: 1100, gravity: -3 });
    }
    demo() { const s = rules.init({ first: 0 }); [4, 0, 2, 6, 3].forEach((m, k) => { s.b[m] = k % 2; }); s.n = 5; this.sync(s, null); }
  }
  GN.register({
    id: 'ttt', min: 2, max: 2, soloMax: 1, icon: '#️⃣', theme: 'ttt',
    seatColor: (s, seat) => CSS[s ? s.sym[seat] : (seat ? 'O' : 'X')],
    seatMark: (s, seat) => s ? s.sym[seat] : (seat ? 'O' : 'X'),
    hero: () => [piece('X'), piece('O')],
    ...rules, ai, View,
  });
})();
