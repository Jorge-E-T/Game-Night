/* Reversi (Othello rules): outflank to flip discs; most discs at the end wins. */
(function () {
  'use strict';
  const T = THREE, N = 8;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const CSS = { B: '#1d1d22', W: '#f4f4f0' };

  /* ---------------- rules ---------------- */
  function flipsFor(b, i, p) {
    if (b[i] >= 0) return null;
    const x0 = i % N, y0 = (i / N) | 0, out = [];
    for (const [dx, dy] of DIRS) {
      let x = x0 + dx, y = y0 + dy; const run = [];
      while (x >= 0 && y >= 0 && x < N && y < N && b[y * N + x] === 1 - p) { run.push(y * N + x); x += dx; y += dy; }
      if (run.length && x >= 0 && y >= 0 && x < N && y < N && b[y * N + x] === p) out.push(...run);
    }
    return out.length ? out : null;
  }
  const movesOf = (b, p) => { const m = []; for (let i = 0; i < N * N; i++) if (b[i] < 0 && flipsFor(b, i, p)) m.push(i); return m; };
  const count = (b, p) => b.reduce((a, v) => a + (v === p), 0);
  const rules = {
    init({ first = 0 }) {
      const b = Array(N * N).fill(-1), black = first, white = 1 - first;
      b[27] = white; b[36] = white; b[28] = black; b[35] = black; // the centre four, each colour on a diagonal
      const col = []; col[first] = 'B'; col[1 - first] = 'W';
      return { b, col, turn: first, res: null, n: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.res ? [] : movesOf(s.b, s.turn),
    apply(s, i, seat) {
      s = GN.clone(s); s.n++;
      const fl = flipsFor(s.b, i, seat); s.b[i] = seat; for (const k of fl) s.b[k] = seat;
      s.last = { i, flips: fl, passed: null };
      const other = 1 - seat;
      if (movesOf(s.b, other).length) s.turn = other;
      else if (movesOf(s.b, seat).length) { s.turn = seat; s.last.passed = other; } // no legal move: that player passes
      else { const a = count(s.b, 0), c = count(s.b, 1); s.res = a === c ? { draw: true, discs: [a, c] } : { winners: [a > c ? 0 : 1], discs: [a, c] }; }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: alpha-beta with corner-aware weights and mobility ---------------- */
  const W8 = [120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5, 5, -5, 3, 3, 3, 3, -5, 5, 20, -5, 15, 3, 3, 15, -5, 20, -20, -40, -5, -5, -5, -5, -40, -20, 120, -20, 20, 5, 5, 20, -20, 120];
  function evalB(b, p) {
    let pos = 0, empty = 0; for (let i = 0; i < 64; i++) { if (b[i] === p) pos += W8[i]; else if (b[i] === 1 - p) pos -= W8[i]; else empty++; }
    const mob = movesOf(b, p).length - movesOf(b, 1 - p).length;
    return empty < 12 ? pos + (count(b, p) - count(b, 1 - p)) * 6 + mob * 4 : pos + mob * 8;
  }
  function search(b, p, d, al, be, clock, passed) {
    if ((++clock.n & 255) === 0 && performance.now() > clock.end) clock.out = true;
    if (clock.out) return 0;
    const ms = movesOf(b, p);
    if (!ms.length) {
      if (passed) { const diff = count(b, p) - count(b, 1 - p); return diff > 0 ? 10000 + diff : diff < 0 ? -10000 + diff : 0; }
      return -search(b, 1 - p, d, -be, -al, clock, true);
    }
    if (d === 0) return evalB(b, p);
    ms.sort((x, y) => W8[y] - W8[x]);
    let best = -1e9;
    for (const i of ms) {
      const fl = flipsFor(b, i, p); b[i] = p; for (const k of fl) b[k] = p;
      const v = -search(b, 1 - p, d - 1, -be, -al, clock, false);
      b[i] = -1; for (const k of fl) b[k] = 1 - p;
      if (v > best) best = v; if (v > al) al = v; if (al >= be) break;
    }
    return best;
  }
  function ai(s, seat, level, rnd = Math.random) {
    const ms = movesOf(s.b, seat); if (!ms.length) return null;
    if (level === 'easy') { if (rnd() < .5) return GN.pick(ms, rnd); return ms.slice().sort((a, b) => flipsFor(s.b, b, seat).length - flipsFor(s.b, a, seat).length)[0]; }
    const b = s.b.slice(), empties = b.filter(v => v < 0).length;
    const maxD = level === 'normal' ? 3 : empties <= 12 ? 20 : 9, clock = { n: 0, out: false, end: performance.now() + (level === 'hard' ? 1000 : 400) };
    let best = ms[0];
    for (let d = 1; d <= maxD; d++) {
      let bv = -1e9, bm = null;
      for (const i of ms) {
        const fl = flipsFor(b, i, seat); b[i] = seat; for (const k of fl) b[k] = seat;
        const v = -search(b, 1 - seat, d - 1, -1e9, 1e9, clock, false) + rnd() * (level === 'hard' ? .1 : 6);
        b[i] = -1; for (const k of fl) b[k] = 1 - seat;
        if (clock.out) break; if (v > bv) { bv = v; bm = i; }
      }
      if (clock.out) break; best = bm; ms.sort((x, y) => (x === bm ? -1 : y === bm ? 1 : 0));
    }
    return best;
  }

  /* ---------------- 3D: green baize in a walnut tray, discs that flip ---------------- */
  const S = .7, TOP = .3;
  const cpos = i => new T.Vector3(((i % N) - 3.5) * S, TOP, (((i / N) | 0) - 3.5) * S);
  let dg = null;
  function discGeo() {
    if (dg) return dg;
    const R = .3, h = .055, p = [[0, h], [R - .035, h], [R - .004, h - .02], [R, h - .035], [R, 0]].map(([x, y]) => new T.Vector2(x, y)).reverse(); // traced bottom-up so the surface faces outwards
    const half = new T.LatheGeometry(p, 48); half.computeVertexNormals(); half.userData.shared = true;
    return (dg = { half, h });
  }
  const black = () => E.mat.plastic(0x1c1c22, { roughness: .28, clearcoatRoughness: .12 });
  const white = () => E.mat.plastic(0xf2f1ea, { roughness: .3 });
  function disc(colorUp) { // a two-sided disc: black on one face, white on the other
    const g = discGeo(), grp = new T.Group(), inner = new T.Group();
    const top = new T.Mesh(g.half, black()), bot = new T.Mesh(g.half, white()); bot.rotation.x = Math.PI;
    inner.add(top, bot); inner.position.y = g.h; grp.add(inner); grp.userData.inner = inner;
    if (colorUp === 'W') inner.rotation.x = Math.PI;
    return grp;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [6.6, .7, 6.6], shadowSize: 5, key: 2.4, keyPos: [-4, 10, 5] });
      const frame = new T.Mesh(E.roundedBox(6.6, .3, 6.6, .4, .1, 4), E.mat.wood(E.tex.wood('rev', '#5a3018', '#25110a', '#8a5333', 51), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(frame);
      st.root.add(GN.softRect(9, 9, .75));
      const felt = new T.Mesh(new T.PlaneGeometry(N * S, N * S), new T.MeshStandardMaterial({ map: E.tex.speckle('felt', '#137a4a', '#0b5a35', '#1f9a5e', 8, 256), roughness: .95 }));
      felt.rotation.x = -Math.PI / 2; felt.position.y = TOP + .001; felt.receiveShadow = true; st.root.add(felt);
      const lineM = new T.MeshBasicMaterial({ color: E.col(0x0a3d24), toneMapped: false });
      for (let k = 0; k <= N; k++) { const a = (k - 4) * S; for (const [w, d, x, z] of [[N * S, .02, 0, a], [.02, N * S, a, 0]]) { const l = new T.Mesh(new T.PlaneGeometry(w, d), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, TOP + .003, z); st.root.add(l); } }
      for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const dot = new T.Mesh(new T.CircleGeometry(.05, 16), lineM); dot.rotation.x = -Math.PI / 2; dot.position.set(x * S, TOP + .004, z * S); st.root.add(dot); }
      this.hits = []; for (let i = 0; i < N * N; i++) { const h = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshBasicMaterial({ visible: false })); h.rotation.x = -Math.PI / 2; h.position.copy(cpos(i)); h.userData.cell = i; st.root.add(h); this.hits.push(h); }
      this.discs = new Map(); this.hintG = new T.Group(); st.root.add(this.hintG); this.ghost = null; this.hover = -1; this.cursor = 27; this.cursorOn = false;
      this.ring = GN.cursorRing(.36); this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => { this.ring.userData.tick(); });
      return st;
    }
    colOf(seat) { return this.state.col[seat]; }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state; this.clearGhost(); this.hintG.clear();
      if (fresh) { for (const d of this.discs.values()) this.stage.root.remove(d); this.discs.clear(); }
      const setDisc = (i, v) => { let d = this.discs.get(i); if (!d) { d = disc(this.colOf(v)); d.position.copy(cpos(i)); this.stage.add(d); this.discs.set(i, d); } d.userData.inner.rotation.x = this.colOf(v) === 'W' ? Math.PI : 0; return d; };
      if (fresh || !state.last) { for (let i = 0; i < 64; i++) if (state.b[i] >= 0) setDisc(i, state.b[i]); }
      else {
        const L = state.last, seat = state.b[L.i], d = setDisc(L.i, seat);
        this.ctx.sfx('pop'); await GN.dropIn(d, { height: 1.4, dur: 360, onLand: () => this.ctx.sfx('clack') });
        // flip the outflanked discs in a ripple outward from the new disc
        const p0 = cpos(L.i), ws = [];
        for (const k of L.flips) {
          const dk = this.discs.get(k), delay = cpos(k).distanceTo(p0) / S * 70, inner = dk.userData.inner, target = this.colOf(seat) === 'W' ? Math.PI : 0;
          ws.push(E.wait(delay).then(() => { this.ctx.sfx('tick'); E.tween(dk.position, { y: TOP + .35 }, { dur: 150, ease: 'outCubic' }).then(() => E.tween(dk.position, { y: TOP }, { dur: 200, ease: 'outBounce' })); return E.tween(inner.rotation, { x: target }, { dur: 330, ease: 'inOutCubic' }); }));
        }
        await Promise.all(ws);
        if (L.passed != null) this.ctx.toast(this.ctx.t('rvPass', this.ctx.name(L.passed)));
      }
      this.showHints();
    }
    setTurn(seat) { this.my = seat; this.showHints(); }
    showHints() {
      this.hintG.clear(); this.clearGhost(); this.ring.visible = false;
      if (this.my == null || !this.state || this.state.res) return;
      const ms = movesOf(this.state.b, this.my), m = E.mat.glow(this.colOf(this.my) === 'B' ? 0x7dffb0 : 0xfff6a0, .5);
      for (const i of ms) { const d = new T.Mesh(new T.CircleGeometry(.08, 20), m); d.rotation.x = -Math.PI / 2; d.position.copy(cpos(i)).setY(TOP + .006); this.hintG.add(d); }
      const i = this.cursorOn ? this.cursor : this.hover;
      if (this.cursorOn) { this.ring.visible = true; this.ring.position.copy(cpos(this.cursor)).setY(TOP + .01); }
      if (i >= 0 && ms.includes(i)) { this.ghost = GN.ghostify(disc(this.colOf(this.my)), .5); this.ghost.position.copy(cpos(i)); this.stage.root.add(this.ghost); }
    }
    clearGhost() { if (this.ghost) { this.stage.root.remove(this.ghost); this.ghost = null; } }
    pointer(type, x, y) {
      const h = E.pick(x, y, this.hits), i = h ? h.object.userData.cell : -1;
      if (type === 'move') { this.cursorOn = false; if (i !== this.hover) { this.hover = i; this.showHints(); } }
      if (type === 'tap' && this.my != null && i >= 0) { if (movesOf(this.state.b, this.my).includes(i)) this.ctx.onMove(i); else this.ctx.sfx('nope'); }
    }
    hwCycle(d) { const ms = movesOf(this.state.b, this.my == null ? 0 : this.my); if (!ms.length) return; this.cursorOn = true; let k = ms.indexOf(this.cursor); k = k < 0 ? 0 : (k + d + ms.length) % ms.length; this.cursor = ms[k]; this.ctx.sfx('tick'); this.showHints(); }
    hwArrow(dx, dy) { this.cursorOn = true; this.cursor = E.clamp(((this.cursor / N) | 0) + dy, 0, 7) * N + E.clamp(this.cursor % N + dx, 0, 7); this.ctx.sfx('tick'); this.showHints(); }
    hwOk() { if (!this.cursorOn) return this.hwCycle(0); if (this.my != null && movesOf(this.state.b, this.my).includes(this.cursor)) this.ctx.onMove(this.cursor); }
    win(res) { if (!res || res.draw) return; let k = 0; for (const [i, d] of this.discs) if (this.state.b[i] === res.winners[0] && k < 40) GN.hop(d, (k++) * 25, .25); }
    demo() { const s = rules.init({ first: 0 }); let st = s; for (const m of [19, 18, 17, 34, 20, 26, 43, 42]) { const lg = rules.legal(st); st = rules.apply(st, lg.includes(m) ? m : lg[0], st.turn); } this.sync(st, null); }
  }
  GN.register({
    id: 'reversi', min: 2, max: 2, soloMax: 1, theme: 'reversi',
    seatColor: (s, seat) => CSS[s ? s.col[seat] : (seat ? 'W' : 'B')],
    chip: (s, seat) => s ? String(count(s.b, seat)) : '',
    hero: () => [disc('B'), disc('W')],
    ...rules, ai, View,
  });
})();
