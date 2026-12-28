/* Quoridor: race your pawn to the far side. Each turn move one square or place a wall.
   Walls may never cut anyone off completely. 2 players (10 walls each) or 4 players (5 walls each). */
(function () {
  'use strict';
  const T = THREE, N = 9;
  const COL = [0xf2f2ec, 0x2b2b31, 0xe8323f, 0x2f7cf6], CSS = ['#f2f2ec', '#2b2b31', '#e8323f', '#2f7cf6'];
  /* seats sit bottom, left, top, right (2 players: bottom and top); each races to the opposite side */
  const SIDES2 = ['B', 'T'], SIDES4 = ['B', 'L', 'T', 'R'];
  const START = { B: [4, 8], T: [4, 0], L: [0, 4], R: [8, 4] };
  const atGoal = (side, c, r) => side === 'B' ? r === 0 : side === 'T' ? r === N - 1 : side === 'L' ? c === N - 1 : c === 0;
  const key = (c, r) => r * N + c;

  /* ---------------- rules ---------------- */
  const wallKey = w => w.o + w.x + ',' + w.y;
  function blocked(walls, c, r, dc, dr) { // is the edge from (c,r) to (c+dc,r+dr) blocked?
    if (dr) { const y = dr > 0 ? r : r - 1; return walls.has('h' + c + ',' + y) || walls.has('h' + (c - 1) + ',' + y); }
    const x = dc > 0 ? c : c - 1; return walls.has('v' + x + ',' + r) || walls.has('v' + x + ',' + (r - 1));
  }
  const inB = (c, r) => c >= 0 && r >= 0 && c < N && r < N;
  function dist(walls, c0, r0, side) { // shortest path length to the goal side (pawns ignored)
    const seen = new Int16Array(N * N).fill(-1), q = [[c0, r0]]; seen[key(c0, r0)] = 0;
    for (let h = 0; h < q.length; h++) {
      const [c, r] = q[h], d = seen[key(c, r)]; if (atGoal(side, c, r)) return d;
      for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const nc = c + dc, nr = r + dr; if (!inB(nc, nr) || seen[key(nc, nr)] >= 0 || blocked(walls, c, r, dc, dr)) continue; seen[key(nc, nr)] = d + 1; q.push([nc, nr]); }
    }
    return -1;
  }
  const wallSet = s => new Set(s.walls.map(wallKey));
  function pawnMoves(s, seat, walls = wallSet(s)) {
    const [c, r] = s.pos[seat], occ = new Set(s.pos.map(([a, b]) => key(a, b))), out = [];
    for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nc = c + dc, nr = r + dr; if (!inB(nc, nr) || blocked(walls, c, r, dc, dr)) continue;
      if (!occ.has(key(nc, nr))) { out.push([nc, nr]); continue; }
      // another pawn is there: jump straight over it, or step diagonally around it if the jump is blocked
      const jc = nc + dc, jr = nr + dr;
      if (inB(jc, jr) && !blocked(walls, nc, nr, dc, dr) && !occ.has(key(jc, jr))) { out.push([jc, jr]); continue; }
      for (const [sc, sr] of dc ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]) { const dc2 = nc + sc, dr2 = nr + sr; if (inB(dc2, dr2) && !blocked(walls, nc, nr, sc, sr) && !occ.has(key(dc2, dr2))) out.push([dc2, dr2]); }
    }
    return out;
  }
  function wallOk(s, w, walls = wallSet(s)) {
    if (w.x < 0 || w.y < 0 || w.x > N - 2 || w.y > N - 2) return false;
    const o = w.o, x = w.x, y = w.y;
    if (walls.has(wallKey(w)) || walls.has((o === 'h' ? 'v' : 'h') + x + ',' + y)) return false; // same spot, or crossing
    if (o === 'h' && (walls.has('h' + (x - 1) + ',' + y) || walls.has('h' + (x + 1) + ',' + y))) return false;
    if (o === 'v' && (walls.has('v' + x + ',' + (y - 1)) || walls.has('v' + x + ',' + (y + 1)))) return false;
    walls.add(wallKey(w));
    const ok = s.pos.every(([c, r], i) => dist(walls, c, r, s.sides[i]) >= 0); // nobody may be shut in
    walls.delete(wallKey(w));
    return ok;
  }
  const rules = {
    init({ n = 2, first = 0 }) {
      const sides = n === 4 ? SIDES4 : SIDES2;
      return { n, sides, pos: sides.map(sd => START[sd].slice()), left: sides.map(() => n === 4 ? 5 : 10), walls: [], turn: first, res: null, cnt: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      const seat = s.turn, walls = wallSet(s), out = pawnMoves(s, seat, walls).map(([c, r]) => ({ t: 'p', c, r }));
      if (s.left[seat] > 0) for (const o of ['h', 'v']) for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const w = { t: 'w', o, x, y }; if (wallOk(s, w, walls)) out.push(w); }
      return out;
    },
    apply(s, m, seat) {
      s = GN.clone(s); s.cnt++;
      if (m.t === 'p') { s.last = { t: 'p', seat, from: s.pos[seat].slice() }; s.pos[seat] = [m.c, m.r]; if (atGoal(s.sides[seat], m.c, m.r)) { s.res = { winners: [seat] }; return s; } }
      else { s.walls.push({ o: m.o, x: m.x, y: m.y }); s.left[seat]--; s.last = { t: 'w', seat }; }
      s.turn = (seat + 1) % s.n;
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: shortest-path race with smart walls ---------------- */
  function candidateWalls(s, target, walls) { // walls along the target's shortest path
    const [c0, r0] = s.pos[target], side = s.sides[target], prev = new Map(), q = [[c0, r0]]; prev.set(key(c0, r0), null);
    let end = null;
    for (let h = 0; h < q.length && !end; h++) { const [c, r] = q[h]; if (atGoal(side, c, r)) { end = [c, r]; break; } for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const nc = c + dc, nr = r + dr; if (!inB(nc, nr) || prev.has(key(nc, nr)) || blocked(walls, c, r, dc, dr)) continue; prev.set(key(nc, nr), [c, r]); q.push([nc, nr]); } }
    const out = new Map();
    for (let p = end; p && prev.get(key(...p)); p = prev.get(key(...p))) {
      const [c, r] = p, [pc, pr] = prev.get(key(c, r));
      if (pr !== r) { const y = Math.min(r, pr); for (const x of [c - 1, c]) out.set('h' + x + ',' + y, { t: 'w', o: 'h', x, y }); }
      else { const x = Math.min(c, pc); for (const y of [r - 1, r]) out.set('v' + x + ',' + y, { t: 'w', o: 'v', x, y }); }
    }
    return [...out.values()];
  }
  function ai(s, seat, level, rnd = Math.random) {
    const walls = wallSet(s), my = () => dist(walls, ...s.pos[seat], s.sides[seat]);
    const pm = pawnMoves(s, seat, walls);
    const bestStep = () => { let b = pm[0], bv = 1e9; for (const [c, r] of pm) { const d = atGoal(s.sides[seat], c, r) ? -1 : dist(walls, c, r, s.sides[seat]) + rnd() * .1; if (d < bv) { bv = d; b = [c, r]; } } return { t: 'p', c: b[0], r: b[1] }; };
    if (pm.some(([c, r]) => atGoal(s.sides[seat], c, r))) return bestStep();
    const others = s.pos.map((_, i) => i).filter(i => i !== seat);
    const od = others.map(i => dist(walls, ...s.pos[i], s.sides[i])), lead = others[od.indexOf(Math.min(...od))], leadD = Math.min(...od), myD = my();
    if (level === 'easy') { if (s.left[seat] && rnd() < .2) { const cw = candidateWalls(s, lead, walls).filter(w => wallOk(s, w, walls)); if (cw.length) return GN.pick(cw, rnd); } return rnd() < .8 ? bestStep() : { t: 'p', c: GN.pick(pm, rnd)[0], r: GN.pick(pm, rnd)[1] }; }
    // place a wall when the leader is ahead of us (or close to winning) and a wall slows them more than it slows us
    if (s.left[seat] > 0 && (leadD <= myD || leadD <= (level === 'hard' ? 4 : 3))) {
      let best = null, bv = level === 'hard' ? .6 : .95;
      for (const w of candidateWalls(s, lead, walls)) {
        if (!wallOk(s, w, walls)) continue;
        walls.add(wallKey(w)); const gain = dist(walls, ...s.pos[lead], s.sides[lead]) - leadD, cost = my() - myD; walls.delete(wallKey(w));
        const v = gain - cost * 1.2 + rnd() * .2; if (v > bv) { bv = v; best = w; }
      }
      if (best) return best;
    }
    return bestStep();
  }

  /* ---------------- 3D: a grooved walnut board, turned wooden pawns, maple walls ---------------- */
  const S = .66, G = .12, CELL = S - G, TOP = .3;
  const cpos = (c, r) => new T.Vector3((c - 4) * S, TOP, (r - 4) * S);
  const wpos = w => new T.Vector3((w.x - 3.5) * S, TOP, (w.y - 3.5) * S);
  let pg = null;
  function pawnGeo() { if (pg) return pg; const pr = [[0, 0], [.22, 0], [.22, .05], [.15, .1], [.1, .3], [.12, .36], [.08, .4], [0, .4]].map(([x, y]) => new T.Vector2(x, y)); const g = new T.LatheGeometry(pr, 36); g.computeVertexNormals(); g.userData.shared = true; const h = new T.SphereGeometry(.12, 24, 16); h.userData.shared = true; return (pg = { g, h }); }
  function pawn(seat) { const { g, h } = pawnGeo(), m = E.mat.plastic(COL[seat], { roughness: .25, emissive: COL[seat], emissiveIntensity: 0 }), grp = new T.Group(), b = new T.Mesh(g, m), hd = new T.Mesh(h, m); hd.position.y = .48; grp.add(b, hd); return grp; }
  const wallMat = () => E.mat.wood(E.tex.wood('qw', '#e9c99a', '#b88d58', '#f8e2bd', 91), 0xffffff, { roughness: .35, clearcoat: .8 });
  function wallMesh(o) { const m = new T.Mesh(E.roundedBox(o === 'h' ? S * 2 - G * .6 : G * .8, .32, o === 'h' ? G * .8 : S * 2 - G * .6, .03, .02), wallMat()); return m; }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [7.2, .8, 7.2], shadowSize: 5, key: 2.4, keyPos: [-4, 10, 5] });
      const base = new T.Mesh(E.roundedBox(7.3, .3, 7.3, .45, .1, 4), E.mat.wood(E.tex.wood('qb', '#4a2614', '#1e0e06', '#7a4426', 93), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(base);
      st.root.add(GN.softRect(10, 10, .75));
      const cellM = E.mat.wood(E.tex.wood('qc', '#8a5532', '#4e2b16', '#a8693f', 95), 0xffffff, { roughness: .4, clearcoat: .7 });
      const cg = E.roundedBox(CELL, .06, CELL, .04, .02, 2); this.cells = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const m = new T.Mesh(cg, cellM); m.position.copy(cpos(c, r)).setY(TOP - .03); m.userData.cell = [c, r]; st.add(m, { cast: false }); this.cells.push(m); }
      // wall trays along each player's side
      this.pawns = []; this.wallMeshes = []; this.pads = new T.Group(); st.root.add(this.pads); this.mode = 'move'; this.ghost = null; this.gw = null; this.cursorOn = false; this.hk = -1;
      st.onUpdate(() => { for (const m of this.pads.children) m.material.opacity = .45 + Math.sin(E.time * .008) * .2; });
      return st;
    }
    facing() { const me = this.ctx.mySeat(), side = this.state.sides[me == null ? 0 : me] || 'B'; this.stage.frame({ azim: { B: 0, T: 180, L: -90, R: 90 }[side] }); }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state; this.clearGhost(); this.pads.clear();
      if (fresh || !state.last) {
        this.pawns.forEach(p => this.stage.root.remove(p)); this.wallMeshes.forEach(w => this.stage.root.remove(w));
        this.pawns = state.pos.map((p, i) => { const g = pawn(i); g.position.copy(cpos(...p)); this.stage.add(g); return g; });
        this.wallMeshes = state.walls.map(w => { const m = wallMesh(w.o); m.position.copy(wpos(w)).setY(TOP - .05); this.stage.add(m); return m; });
        this.facing();
      } else if (state.last.t === 'p') {
        const g = this.pawns[state.last.seat], to = cpos(...state.pos[state.last.seat]), from = g.position.clone(), o = { k: 0 };
        this.ctx.sfx('lift');
        await E.tween(o, { k: 1 }, { dur: 380, ease: 'inOutCubic', onUpdate: () => { g.position.lerpVectors(from, to, o.k); g.position.y = TOP + Math.sin(o.k * Math.PI) * .45; } });
        this.ctx.sfx('wood');
      } else {
        const w = state.walls[state.walls.length - 1], m = wallMesh(w.o); m.position.copy(wpos(w)).setY(TOP - .05); this.stage.add(m); this.wallMeshes.push(m);
        this.ctx.sfx('wood'); await GN.dropIn(m, { height: 1.4, dur: 420, onLand: () => this.ctx.buzz(14) });
      }
      this.syncHud();
    }
    setTurn(seat) { this.my = seat; this.mode = 'move'; this.gw = null; this.showPads(); this.syncHud(); }
    clearGhost() { if (this.ghost) { this.stage.root.remove(this.ghost); this.ghost = null; } }
    showPads() {
      this.pads.clear(); this.pawns.forEach(p => GN.setTint(p, 0xffffff, 0));
      if (this.my == null || !this.state || this.state.res) return;
      GN.setTint(this.pawns[this.my], 0xffd34d, .25);
      if (this.cursorOn && this.hk >= 0) { const m = rules.legal(this.state)[this.hk]; if (m && m.t === 'p') this.pad(m.c, m.r); else if (m) this.showGhost(m, true); return; }
      if (this.mode === 'move') pawnMoves(this.state, this.my).forEach(([c, r]) => this.pad(c, r));
    }
    pad(c, r) { const m = new T.Mesh(new T.PlaneGeometry(CELL * .8, CELL * .8), new T.MeshBasicMaterial({ color: E.col(0x34d27a), transparent: true, opacity: .5, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(cpos(c, r)).setY(TOP + .006); this.pads.add(m); }
    showGhost(w, ok) { this.clearGhost(); const m = wallMesh(w.o); GN.ghostify(m, .55, ok ? 0x3cff8a : 0xff3355); m.position.copy(wpos(w)).setY(TOP + (ok ? .02 : .2)); this.ghost = m; this.stage.root.add(m); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker quor'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.act;
          if (a === 'move' || a === 'wall') { this.mode = a; this.gw = null; this.clearGhost(); this.ctx.sfx('tick'); if (a === 'wall') this.ctx.event && this.ctx.event('wallmode'); this.showPads(); this.syncHud(); }
          if (a === 'turn') this.turnWall();
          if (a === 'place') this.placeWall();
        });
      }
      const s = this.state, t = this.ctx.t;
      if (this.my == null || !s || s.res) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      const ok = this.gw && wallOk(s, this.gw);
      this.hudEl.innerHTML = `<div class="seg2"><button class="ta ${this.mode === 'move' ? 'on' : ''}" data-act="move">${t('qMove')}</button><button class="ta ${this.mode === 'wall' ? 'on' : ''}" data-act="wall" ${s.left[this.my] ? '' : 'disabled'}>${t('qWall')} · ${s.left[this.my]}</button></div>${this.mode === 'wall' ? `<div class="tray-act"><button class="ta" data-act="turn">${t('rotate')}</button><button class="ta go" data-act="place" ${ok ? '' : 'disabled'}>${t('place')}</button></div>` : ''}`;
    }
    wallAt(x, y) { // nearest groove crossing to the pointer
      const p = E.rayPlane(x, y, TOP); if (!p) return null;
      const wx = Math.round(p.x / S + 3.5), wy = Math.round(p.z / S + 3.5);
      if (wx < 0 || wy < 0 || wx > 7 || wy > 7) return null;
      return { t: 'w', o: this.gw ? this.gw.o : 'h', x: wx, y: wy };
    }
    turnWall() { if (!this.gw) return; this.gw = Object.assign({}, this.gw, { o: this.gw.o === 'h' ? 'v' : 'h' }); this.ctx.sfx('tick'); this.showGhost(this.gw, wallOk(this.state, this.gw)); this.syncHud(); }
    placeWall() { if (!this.gw || !wallOk(this.state, this.gw)) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('qNoWall')); return; } const w = this.gw; this.gw = null; this.clearGhost(); this.ctx.onMove(w); }
    pointer(type, x, y, e) {
      if (this.my == null || !this.state || this.state.res) return;
      const touch = e && e.pointerType !== 'mouse';
      if (this.mode === 'wall') {
        if (type === 'context' || type === 'wheel') return this.turnWall();
        const w = this.wallAt(x, y); if (!w) return;
        if (type === 'move' && !touch) { this.gw = w; this.showGhost(w, wallOk(this.state, w)); this.syncHud(); }
        if (type === 'tap') {
          const same = this.gw && this.gw.x === w.x && this.gw.y === w.y && this.gw.o === w.o;
          if (!touch || same) { this.gw = w; return this.placeWall(); }
          this.gw = w; this.ctx.sfx('tick'); this.showGhost(w, wallOk(this.state, w)); this.syncHud();
        }
        return;
      }
      if (type !== 'tap') return;
      const h = E.pick(x, y, this.cells); if (!h) return; const [c, r] = h.object.userData.cell;
      if (pawnMoves(this.state, this.my).some(([a, b]) => a === c && b === r)) this.ctx.onMove({ t: 'p', c, r }); else this.ctx.sfx('nope');
    }
    hwCycle(d) { const lg = rules.legal(this.state); if (this.my == null || !lg.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + lg.length) % lg.length; this.ctx.sfx('tick'); this.showPads(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const lg = rules.legal(this.state); if (!this.cursorOn || this.hk < 0) return this.hwCycle(1); const m = lg[this.hk]; this.hk = -1; this.cursorOn = false; this.clearGhost(); if (m) this.ctx.onMove(m); }
    hwKey(k) { if (k === 'w' || k === 'W') { this.mode = this.mode === 'wall' ? 'move' : 'wall'; this.showPads(); this.syncHud(); return true; } if (k === 'r' || k === 'R') { this.turnWall(); return true; } return false; }
    win(res) { if (res && res.winners) { const g = this.pawns[res.winners[0]]; GN.hop(g, 0, .8); this.stage.particles.emit({ pos: g.position.clone().setY(TOP + .6), count: 70, color: COL[res.winners[0]], color2: 0xffe27a, speed: 5, size: .18, life: 1200, gravity: -2 }); } }
    demo() { let s = rules.init({ n: 4, first: 0 }); s.walls = [{ o: 'h', x: 3, y: 2 }, { o: 'v', x: 5, y: 4 }, { o: 'h', x: 1, y: 5 }, { o: 'v', x: 2, y: 1 }]; s.pos = [[4, 6], [2, 4], [5, 2], [7, 3]]; this.sync(s, null); }
  }
  GN.register({
    id: 'quoridor', min: 2, max: 4, counts: [2, 4], soloMax: 3, theme: 'quoridor', usesWheel: true,
    seatColor: (s, seat) => CSS[seat],
    chip: (s, seat) => s ? '▮' + s.left[seat] : '',
    hero: () => { const g = new T.Group(); const p = pawn(2); g.add(p); const w = wallMesh('h'); w.position.set(0, 0, .35); g.add(w); return [g]; },
    ...rules, ai, View,
  });
})();
