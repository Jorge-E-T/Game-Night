/* Checkers (American / English draughts): men move diagonally forward, jumps are compulsory,
   multi-jumps must be finished, reaching the far row crowns a king (and ends the move). */
(function () {
  'use strict';
  const T = THREE, N = 8;
  const CSS = ['#26262c', '#d42a35'];
  const dark = i => ((i % N) + ((i / N) | 0)) % 2 === 1;

  /* ---------------- rules ----------------
     board: -1 empty, otherwise seat*2 + (king ? 1 : 0). The first player has the dark (black) pieces,
     starts on rows 5-7 and moves "up" the board (towards row 0). */
  const owner = v => v >> 1, isKing = v => (v & 1) === 1;
  function init({ first = 0 }) {
    const b = Array(N * N).fill(-1);
    for (let i = 0; i < N * N; i++) if (dark(i)) { const r = (i / N) | 0; if (r <= 2) b[i] = (1 - first) * 2; if (r >= 5) b[i] = first * 2; }
    return { b, first, turn: first, res: null, n: 0, quiet: 0 };
  }
  const fwd = (s, seat) => seat === s.first ? -1 : 1; // row direction a man moves
  function stepsOf(s, i) {
    const v = s.b[i], seat = owner(v), dys = isKing(v) ? [-1, 1] : [fwd(s, seat)], out = [];
    for (const dy of dys) for (const dx of [-1, 1]) { const x = i % N + dx, y = ((i / N) | 0) + dy; if (x >= 0 && y >= 0 && x < N && y < N) out.push([dx, dy]); }
    return out;
  }
  function jumpsFrom(s, b, i, v, path, caps, out) {
    const seat = owner(v), x0 = i % N, y0 = (i / N) | 0, dys = isKing(v) ? [-1, 1] : [fwd(s, seat)];
    let any = false;
    for (const dy of dys) for (const dx of [-1, 1]) {
      const mx = x0 + dx, my = y0 + dy, tx = x0 + 2 * dx, ty = y0 + 2 * dy;
      if (tx < 0 || ty < 0 || tx >= N || ty >= N) continue;
      const m = my * N + mx, t = ty * N + tx;
      if (b[m] < 0 || owner(b[m]) === seat || b[t] >= 0 || caps.includes(m)) continue;
      any = true;
      const crown = !isKing(v) && (ty === (seat === s.first ? 0 : N - 1));
      const nb = b.slice(); nb[i] = -1; nb[t] = v; // the jumped piece stays until the move ends, but can't be jumped twice
      if (crown) out.push({ p: [...path, t], c: [...caps, m] }); // becoming a king ends the move
      else jumpsFrom(s, nb, t, v, [...path, t], [...caps, m], out);
    }
    if (!any && caps.length) out.push({ p: path, c: caps });
  }
  function legalFor(s, seat) {
    if (s.res) return [];
    const caps = [], simple = [];
    for (let i = 0; i < N * N; i++) {
      const v = s.b[i]; if (v < 0 || owner(v) !== seat) continue;
      jumpsFrom(s, s.b, i, v, [i], [], caps);
      for (const [dx, dy] of stepsOf(s, i)) { const t = i + dy * N + dx; if (s.b[t] < 0) simple.push({ p: [i, t], c: [] }); }
    }
    return caps.length ? caps : simple; // a jump must be taken when one is possible
  }
  const same = (a, b) => a.p.length === b.p.length && a.p.every((x, k) => x === b.p[k]);
  const rules = {
    init, turn: s => s.res ? -1 : s.turn,
    legal: s => legalFor(s, s.turn),
    apply(s, m, seat) {
      s = GN.clone(s); s.n++;
      const mv = legalFor(s, seat).find(x => same(x, m)) || m;
      const from = mv.p[0], to = mv.p[mv.p.length - 1]; let v = s.b[from];
      s.b[from] = -1; for (const c of mv.c) s.b[c] = -1;
      const crowned = !isKing(v) && ((to / N) | 0) === (seat === s.first ? 0 : N - 1);
      if (crowned) v |= 1; s.b[to] = v;
      s.last = { p: mv.p, c: mv.c, crowned, seat };
      s.quiet = mv.c.length || crowned ? 0 : s.quiet + 1;
      const other = 1 - seat;
      if (!legalFor(s, other).length) s.res = { winners: [seat] };         // the other player can't move: they lose
      else if (s.quiet >= 80) s.res = { draw: true, rule40: true };         // 40 moves each with no capture or crowning
      else s.turn = other;
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: alpha-beta ---------------- */
  function evalB(s, b, seat) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const x = b[i]; if (x < 0) continue;
      const me = owner(x) === seat, r = (i / N) | 0, adv = owner(x) === s.first ? 7 - r : r, c = i % N;
      let w = isKing(x) ? 165 : 100 + adv * 4;
      if (!isKing(x) && adv === 0) w += 6; // back row guards
      if (c >= 2 && c <= 5 && r >= 2 && r <= 5) w += 4;
      v += me ? w : -w;
    }
    return v;
  }
  function search(s, seat, d, al, be, clock) {
    if ((++clock.n & 511) === 0 && performance.now() > clock.end) clock.out = true;
    if (clock.out) return 0;
    const ms = legalFor(s, seat); if (!ms.length) return -100000;
    if (d <= 0 && !ms[0].c.length) return evalB(s, s.b, seat);
    let best = -1e9;
    for (const m of ms) {
      const n = applyFast(s, m, seat);
      const v = -search(n, 1 - seat, d - 1, -be, -al, clock);
      if (v > best) best = v; if (v > al) al = v; if (al >= be) break;
    }
    return best;
  }
  function applyFast(s, m, seat) {
    const b = s.b.slice(), from = m.p[0], to = m.p[m.p.length - 1]; let v = b[from]; b[from] = -1;
    for (const c of m.c) b[c] = -1;
    if (!isKing(v) && ((to / N) | 0) === (seat === s.first ? 0 : N - 1)) v |= 1; b[to] = v;
    return { b, first: s.first, res: null };
  }
  function ai(s, seat, level, rnd = Math.random) {
    const ms = legalFor(s, seat); if (!ms.length) return null;
    if (ms.length === 1) return ms[0];
    if (level === 'easy' && rnd() < .5) return GN.pick(ms, rnd);
    const maxD = level === 'easy' ? 1 : level === 'normal' ? 4 : 12, clock = { n: 0, out: false, end: performance.now() + (level === 'hard' ? 1000 : 400) };
    let best = ms[0];
    for (let d = 1; d <= maxD; d++) {
      let bv = -1e9, bm = null;
      for (const m of ms) { const v = -search(applyFast(s, m, seat), 1 - seat, d - 1, -1e9, 1e9, clock) + rnd() * (level === 'hard' ? .5 : 8); if (clock.out) break; if (v > bv) { bv = v; bm = m; } }
      if (clock.out) break; best = bm; ms.sort((a, b) => (a === bm ? -1 : b === bm ? 1 : 0));
    }
    return best;
  }

  /* ---------------- 3D: walnut and maple board, glossy stacked checkers ---------------- */
  const S = .72, TOP = .32;
  const cpos = i => new T.Vector3(((i % N) - 3.5) * S, TOP, (((i / N) | 0) - 3.5) * S);
  let ck = null;
  function checkerGeo() {
    if (ck) return ck;
    // top face with a recessed ring, a ridged edge (like a real checker), flat base
    const R = .29, H = .12, prof = [[0, H], [R * .55, H], [R * .6, H - .02], [R * .7, H], [R * .85, H], [R - .015, H - .015], [R, H - .03], [R - .007, .078], [R, .066], [R - .007, .054], [R, .042], [R, .03], [R - .015, 0], [0, 0]];
    const g = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)).reverse(), 48); /* bottom-up: faces point outwards */ g.computeVertexNormals(); g.userData.shared = true;
    return (ck = { g, H });
  }
  const mats = {};
  const pieceMat = seat => mats[seat] || (mats[seat] = E.mat.plastic(seat === 'dark' ? 0x24242a : 0xd42a35, { roughness: .25, emissive: 0xffd34d, emissiveIntensity: 0 }));
  function crown() { const c = new T.Mesh(new T.TorusGeometry(.17, .025, 10, 40), E.mat.metal(0xf3c548, { roughness: .2 })); c.rotation.x = Math.PI / 2; return c; }
  function checker(kind, king) {
    const { g, H } = checkerGeo(), grp = new T.Group(), m = pieceMat(kind);
    const a = new T.Mesh(g, m); grp.add(a);
    if (king) { const b = new T.Mesh(g, m); b.position.y = H; grp.add(b); const c = crown(); c.position.y = H * 2 + .005; grp.add(c); }
    grp.userData.king = king; return grp;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 56, size: [6.6, .7, 6.6], shadowSize: 5, key: 2.4, keyPos: [-4, 10, 5] });
      const frame = new T.Mesh(E.roundedBox(6.7, .3, 6.7, .35, .1, 4), E.mat.wood(E.tex.wood('ckf', '#4a2412', '#1c0c05', '#7a4526', 63), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(frame);
      st.root.add(GN.softRect(9, 9, .75));
      const lightM = E.mat.wood(E.tex.wood('maple2', '#e6c391', '#b8915e', '#f6dcb0', 71), 0xffffff, { roughness: .35, clearcoat: .8 });
      const darkM = E.mat.wood(E.tex.wood('wal2', '#5b3520', '#2a150a', '#7d4c2e', 73), 0xffffff, { roughness: .35, clearcoat: .8 });
      const sq = E.roundedBox(S, .04, S, .01, .006, 1);
      this.hits = [];
      for (let i = 0; i < 64; i++) { const m = new T.Mesh(sq, dark(i) ? darkM : lightM); m.position.copy(cpos(i)).setY(TOP - .04); m.userData.cell = i; st.add(m, { cast: false }); this.hits.push(m); }
      this.pieces = new Map(); this.pads = new T.Group(); st.root.add(this.pads); this.sel = -1; this.path = []; this.cursorOn = false; this.hk = -1;
      this.ring = GN.cursorRing(.34); this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => { this.ring.userData.tick(); for (const m of this.pads.children) m.material.opacity = .45 + Math.sin(E.time * .008) * .2; });
      return st;
    }
    kind(seat) { return seat === this.state.first ? 'dark' : 'red'; }
    facing() { const me = this.ctx.mySeat(); this.stage.frame({ azim: me === this.state.first || me == null ? 0 : 180 }); }
    place(i, v) { const g = checker(this.kind(owner(v)), isKing(v)); g.position.copy(cpos(i)); this.stage.add(g); this.pieces.set(i, g); return g; }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state; this.clearPads();
      if (fresh || !state.last) {
        for (const g of this.pieces.values()) this.stage.root.remove(g); this.pieces.clear();
        for (let i = 0; i < 64; i++) if (state.b[i] >= 0) this.place(i, state.b[i]);
        this.facing();
      } else {
        const L = state.last; let g = this.pieces.get(L.p[0]); this.pieces.delete(L.p[0]);
        if (!g) g = this.place(L.p[0], state.b[L.p[L.p.length - 1]]);
        for (let k = 1; k < L.p.length; k++) { // hop along the path, removing each captured piece
          const to = cpos(L.p[k]), from = g.position.clone(), jump = L.c.length > 0, o = { t: 0 };
          this.ctx.sfx(jump ? 'lift' : 'tick');
          await E.tween(o, { t: 1 }, { dur: jump ? 360 : 260, ease: 'inOutCubic', onUpdate: () => { g.position.lerpVectors(from, to, o.t); g.position.y = TOP + Math.sin(o.t * Math.PI) * (jump ? .6 : .25); } });
          this.ctx.sfx('clack');
          if (jump) { const c = L.c[k - 1], cg = this.pieces.get(c); if (cg) { this.pieces.delete(c); this.ctx.sfx('capture'); this.stage.particles.emit({ pos: cpos(c).setY(TOP + .15), count: 18, color: 0xffe08a, color2: 0xffffff, speed: 2.5, size: .14, life: 600, gravity: -2 }); E.tween(cg.position, { y: TOP + .8 }, { dur: 380, ease: 'outCubic' }); GN.popOut(cg, 380).then(() => this.stage.root.remove(cg)); } }
        }
        const to = L.p[L.p.length - 1]; this.pieces.set(to, g);
        if (L.crowned) { // a second checker drops on top with a gold crown
          this.stage.root.remove(g); const kg = this.place(to, state.b[to]); const top = kg.children.slice(1);
          top.forEach(m => { m.position.y += 1.2; E.tween(m.position, { y: m.position.y - 1.2 }, { dur: 420, ease: 'outBounce' }); });
          this.ctx.sfx('claim'); this.stage.particles.emit({ pos: cpos(to).setY(TOP + .3), count: 40, color: 0xffd34d, color2: 0xffffff, speed: 3, size: .16, life: 900, gravity: -1 });
          this.ctx.toast(this.ctx.t('ckKing'));
        }
      }
      this.sel = -1; this.path = [];
    }
    /* ---- choosing a move: tap a piece, then tap each square it lands on ---- */
    setTurn(seat) { this.my = seat; this.sel = -1; this.path = []; this.showPads(); }
    legal() { return this.my == null || !this.state ? [] : legalFor(this.state, this.my); }
    clearPads() { this.pads.clear(); this.ring.visible = false; for (const g of this.pieces.values()) GN.setTint(g, 0xffd34d, 0); }
    ringAt(i) { const m = new T.Mesh(new T.RingGeometry(.3, .36, 40), new T.MeshBasicMaterial({ color: E.col(0x34d27a), transparent: true, opacity: .6, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(cpos(i)).setY(TOP + .004); this.pads.add(m); }
    pad(i, color) { const m = new T.Mesh(new T.PlaneGeometry(S * .8, S * .8), new T.MeshBasicMaterial({ color: E.col(color), transparent: true, opacity: .5, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(cpos(i)).setY(TOP + .004); this.pads.add(m); }
    showPads() {
      this.clearPads(); const lg = this.legal(); if (!lg.length) return;
      if (this.cursorOn && this.hk >= 0) { const m = lg[this.hk % lg.length]; this.ringAt(m.p[0]); m.p.slice(1).forEach(i => this.pad(i, 0x34d27a)); return; }
      if (this.sel < 0) { new Set(lg.map(m => m.p[0])).forEach(i => this.ringAt(i)); return; } // a soft green ring under every piece that can move
      GN.setTint(this.pieces.get(this.sel), 0xffd34d, this.kind(this.my) === 'dark' ? .18 : .3);
      const pre = this.path.length; lg.filter(m => m.p[0] === this.sel && this.path.every((x, k) => m.p[k] === x)).forEach(m => { if (m.p[pre] != null) this.pad(m.p[pre], 0x34d27a); });
      this.ring.visible = true; this.ring.position.copy(cpos(this.path[this.path.length - 1])).setY(TOP + .01);
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return;
      const h = E.pick(x, y, [...this.hits, ...this.pieces.values()]); if (!h) return;
      let o = h.object; while (o && o.userData.cell == null && o.parent && ![...this.pieces.values()].includes(o)) o = o.parent;
      const i = o.userData.cell != null ? o.userData.cell : [...this.pieces].find(([, g]) => g === o)?.[0]; if (i == null) return;
      this.cursorOn = false; const lg = this.legal();
      if (lg.some(m => m.p[0] === i) && this.path.length <= 1) { this.sel = i; this.path = [i]; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick'); this.showPads(); return; }
      if (this.sel < 0) { this.ctx.sfx('nope'); if (lg[0] && lg[0].c.length) this.ctx.toast(this.ctx.t('ckMust')); return; }
      const next = [...this.path, i], cand = lg.filter(m => m.p[0] === this.sel && next.every((x, k) => m.p[k] === x));
      if (!cand.length) { this.ctx.sfx('nope'); return; }
      const done = cand.find(m => m.p.length === next.length);
      if (done && cand.length === 1) { this.ctx.onMove(done); return; }
      this.path = next; this.ctx.sfx('tick'); this.showPads(); // more jumps to go: tap the next landing square
    }
    hwCycle(d) { const lg = this.legal(); if (!lg.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + lg.length) % lg.length; this.ctx.sfx('tick'); this.showPads(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const lg = this.legal(); if (!this.cursorOn || this.hk < 0) return this.hwCycle(1); const m = lg[this.hk % lg.length]; this.hk = -1; this.cursorOn = false; this.ctx.onMove(m); }
    win(res) { if (!res || res.draw) return; let k = 0; for (const [i, g] of this.pieces) if (owner(this.state.b[i]) === res.winners[0]) GN.hop(g, (k++) * 60, .4); }
    demo() { let s = init({ first: 0 }); for (let k = 0; k < 10; k++) { const lg = rules.legal(s); s = rules.apply(s, lg[(k * 7) % lg.length], s.turn); } this.sync(s, null); }
  }
  GN.register({
    id: 'checkers', min: 2, max: 2, soloMax: 1, theme: 'checkers',
    seatColor: (s, seat) => CSS[s ? (seat === s.first ? 0 : 1) : seat],
    chip: (s, seat) => s ? String(s.b.filter(v => v >= 0 && owner(v) === seat).length) : '',
    hero: () => [checker('red', true), checker('dark', false)],
    ...rules, ai, View,
  });
})();
