/* Parcheesi (Hasbro rules): race four pawns from START around the 68-space track and up your home path.
   Enter on a 5. Each die moves separately. Captures earn 20, reaching HOME earns 10.
   Two pawns of one colour make a blockade nobody can pass. Doublets roll again. 2 to 4 players. */
(function () {
  'use strict';
  const T = THREE, G19 = 19;
  const COL = [0xf2c21a, 0x2f7cf6, 0xe8323f, 0x21b874], CSS = ['#f2c21a', '#2f7cf6', '#e8323f', '#21b874'];
  /* ---- the board: a cross on a 19x19 grid, track of 68 spaces going counter-clockwise ---- */
  const LOOP = [];
  for (let r = 11; r <= 18; r++) LOOP.push([8, r]); LOOP.push([9, 18]); for (let r = 18; r >= 11; r--) LOOP.push([10, r]);   // bottom arm
  for (let c = 11; c <= 18; c++) LOOP.push([c, 10]); LOOP.push([18, 9]); for (let c = 18; c >= 11; c--) LOOP.push([c, 8]);   // right arm
  for (let r = 7; r >= 0; r--) LOOP.push([10, r]); LOOP.push([9, 0]); for (let r = 0; r <= 7; r++) LOOP.push([8, r]);         // top arm
  for (let c = 7; c >= 0; c--) LOOP.push([c, 8]); LOOP.push([0, 9]); for (let c = 0; c <= 7; c++) LOOP.push([c, 10]);         // left arm
  const ARM = [0, 3, 2, 1];                                    // seats sit bottom, left, top, right (play passes to the left)
  const ENTER = a => 17 * a + 12, SAFE = new Set(); for (let a = 0; a < 4; a++) [4, 12, 16].forEach(k => SAFE.add(17 * a + k));
  const HOMEPATH = [[[9, 17], [9, 16], [9, 15], [9, 14], [9, 13], [9, 12], [9, 11]], null, null, null];
  HOMEPATH[1] = HOMEPATH[0].map(([c, r]) => [r, 18 - c]); HOMEPATH[2] = HOMEPATH[0].map(([c, r]) => [18 - c, 18 - r]); HOMEPATH[3] = HOMEPATH[0].map(([c, r]) => [18 - r, c]);
  const NESTS = [[14.5, 14.5], [3.5, 14.5], [3.5, 3.5], [14.5, 3.5]]; // corner nests: START is on each player's right
  const NEST_OF_ARM = [0, 3, 2, 1].map((_, a) => [[14.5, 14.5], [14.5, 3.5], [3.5, 3.5], [3.5, 14.5]][a]);
  void NESTS;
  /* positions: -1 START, 0..64 on the track counted from your ENTER space, 65..71 your home path, 72 HOME */
  const HOME = 72, TRACK_END = 64;
  const trackIdx = (arm, rel) => (ENTER(arm) + rel) % 68;

  /* ---------------- rules ---------------- */
  function cellKey(s, seat, rel) { if (rel < 0 || rel >= HOME) return null; const arm = s.arms[seat]; return rel <= TRACK_END ? 't' + trackIdx(arm, rel) : 'h' + seat + ':' + rel; }
  function occupants(s) { const m = new Map(); s.p.forEach((ps, seat) => ps.forEach((rel, k) => { const key = cellKey(s, seat, rel); if (key) { if (!m.has(key)) m.set(key, []); m.get(key).push([seat, k]); } })); return m; }
  const isBlockade = list => list && list.length === 2 && list[0][0] === list[1][0];
  function canLand(s, seat, from, v, occ, k) { // returns null if not allowed, else {to, cap}
    const to = from + v; if (to > HOME) return null;            // HOME needs an exact roll
    for (let r = from + 1; r <= Math.min(to, HOME - 1); r++) { if (isBlockade(occ.get(cellKey(s, seat, r)))) return null; } // no passing or landing on a blockade
    if (to === HOME) return { to, cap: null };
    const here = occ.get(cellKey(s, seat, to)) || [];
    if (here.length >= 2) return null;
    if (here.length === 1 && here[0][0] !== seat) {
      const t = trackIdx(s.arms[seat], to);
      if (to > TRACK_END || SAFE.has(t)) return null;            // safety spaces: no capture, no sharing
      return { to, cap: here[0] };
    }
    if (s.moved.some(m => m.k !== k && m.from === from && m.to === to)) return null; // a blockade can't move on together
    return { to, cap: null };
  }
  function enterOpts(s, seat, occ) { // can a pawn enter, and does it capture someone sitting on our ENTER space?
    if (!s.p[seat].includes(-1)) return null;
    const here = occ.get('t' + ENTER(s.arms[seat])) || [];
    if (isBlockade(here) || here.length >= 2) return null;
    return { cap: here.length === 1 && here[0][0] !== seat ? here[0] : null };
  }
  function rawMoves(s, seat) {
    const out = [], occ = occupants(s), vals = s.vals;
    if (s.phase !== 'move') return out;
    if (!vals.length) { // bonus: one pawn moves the full bonus
      if (!s.bonus.length) return out;
      const v = s.bonus[0];
      s.p[seat].forEach((rel, k) => { if (rel >= 0 && rel < HOME) { const l = canLand(s, seat, rel, v, occ, k); if (l) out.push({ t: 'mv', k, bonus: true, v, to: l.to, cap: l.cap }); } });
      return out;
    }
    const en = enterOpts(s, seat, occ), k0 = s.p[seat].indexOf(-1);
    if (en) { vals.forEach((v, i) => { if (v === 5) out.push({ t: 'en', k: k0, use: [i], cap: en.cap }); }); if (vals.length === 2 && vals[0] + vals[1] === 5 && !s.four) out.push({ t: 'en', k: k0, use: [0, 1], cap: en.cap }); }
    const mustEnter = out.length > 0, singleFive = out.some(m => m.use.length === 1);
    const seenV = new Set();
    vals.forEach((v, i) => {
      if (seenV.has(v)) return; seenV.add(v);
      if (mustEnter && (!singleFive || v === 5)) return; // a 5 that can enter must enter
      s.p[seat].forEach((rel, k) => { if (rel >= 0 && rel < HOME) { const l = canLand(s, seat, rel, v, occ, k); if (l) out.push({ t: 'mv', k, use: [i], v, to: l.to, cap: l.cap }); } });
    });
    return out;
  }
  function step(s, m, seat) { // apply one part of a turn (mutates s)
    const occ = occupants(s); void occ;
    if (m.t === 'en') { s.p[seat][m.k] = 0; m.use.slice().sort((a, b) => b - a).forEach(i => s.vals.splice(i, 1)); s.moved.push({ k: m.k, from: -1, to: 0 }); }
    else { const from = s.p[seat][m.k]; s.p[seat][m.k] = m.to; if (m.bonus) s.bonus.shift(); else s.vals.splice(m.use[0], 1); s.moved.push({ k: m.k, from, to: m.to }); }
    if (m.cap) { s.p[m.cap[0]][m.cap[1]] = -1; s.bonus.push(20); }
    if (m.t === 'mv' && m.to === HOME) s.bonus.push(10);
  }
  const memo = new Map();
  function maxUse(s, seat, depth = 0) { // most dice that can still be used this roll
    if (!s.vals.length || depth > 4) return 0;
    const key = seat + JSON.stringify(s.p) + s.vals.join() + JSON.stringify(s.moved);
    if (memo.has(key)) return memo.get(key);
    if (memo.size > 20000) memo.clear();
    let best = 0;
    for (const m of rawMoves(s, seat)) { if (m.bonus) continue; const c = GN.clone(s); step(c, m, seat); best = Math.max(best, m.use.length + maxUse(c, seat, depth + 1)); if (best >= s.vals.length) break; }
    memo.set(key, best); return best;
  }
  function legalFor(s, seat) {
    if (s.res || s.phase !== 'move') return [];
    const raw = rawMoves(s, seat); if (!s.vals.length) return raw;
    const need = maxUse(s, seat);
    if (s.four && need < s.vals.length) return [];              // with a doublet's four moves: all or nothing
    return raw.filter(m => { const c = GN.clone(s); step(c, m, seat); return m.use.length + maxUse(c, seat) >= need; }); // use as many dice as possible
  }
  function endTurn(s, seat) {
    s.vals = []; s.bonus = []; s.moved = []; s.four = false;
    if (s.p[seat].every(r => r === HOME)) { s.res = { winners: [seat] }; return; }
    if (s.again) { s.again = false; s.phase = 'roll'; return; }   // a doublet: roll again
    s.dbl = 0; s.turn = (seat + 1) % s.n; s.phase = 'roll';
  }
  function settle(s, seat) { // after each part: drop unusable dice, then bonuses, then end the turn
    for (let guard = 0; guard < 12; guard++) {
      if (s.res) return;
      if (s.vals.length && legalFor(s, seat).length) return;
      s.vals = [];
      if (s.bonus.length) { if (rawMoves(s, seat).length) return; s.bonus.shift(); continue; } // no pawn can move the full bonus: lost
      endTurn(s, seat); return;
    }
  }
  const rules = {
    init({ n = 2, first = 0 }) {
      const arms = n === 2 ? [0, 2] : ARM.slice(0, n);
      return { n, arms, p: Array.from({ length: n }, () => [-1, -1, -1, -1]), turn: first, phase: 'roll', vals: [], bonus: [], moved: [], four: false, again: false, dbl: 0, dice: null, res: null, cnt: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.phase === 'roll' ? [{ t: 'roll', d: [1, 1] }] : legalFor(s, s.turn),
    apply(s, m, seat) {
      s = GN.clone(s); s.cnt++;
      if (m.t === 'roll') {
        const [a, b] = m.d; s.dice = [a, b]; s.last = { t: 'roll', seat, d: [a, b] };
        const dbl = a === b; s.dbl = dbl ? s.dbl + 1 : 0;
        if (dbl && s.dbl >= 3) { // third doublet in a row: no move; the pawn closest to HOME goes back to START
          let k = -1, far = -1; s.p[seat].forEach((r, i) => { if (r >= 0 && r < HOME && r > far) { far = r; k = i; } });
          if (k >= 0) s.p[seat][k] = -1; s.last.penalty = k; s.dbl = 0; s.again = false; s.vals = [];
          s.turn = (seat + 1) % s.n; s.phase = 'roll'; return s;
        }
        s.again = dbl; s.phase = 'move'; s.moved = [];
        s.four = dbl && !s.p[seat].includes(-1);                // all pawns out: tops and bottoms, 14 spaces in all
        s.vals = s.four ? [a, a, 7 - a, 7 - a] : [a, b];
        settle(s, seat); return s;
      }
      const ok = legalFor(s, seat).find(x => x.t === m.t && x.k === m.k && (m.bonus ? x.bonus : JSON.stringify(x.use) === JSON.stringify(m.use)));
      if (!ok) return s;
      const from = s.p[seat][ok.k]; step(s, ok, seat);
      s.last = { t: ok.t, seat, k: ok.k, from, to: ok.t === 'en' ? 0 : ok.to, cap: ok.cap, bonus: !!ok.bonus, home: ok.t === 'mv' && ok.to === HOME };
      settle(s, seat); return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function danger(s, seat, rel) { // how many opponent pawns could land here next roll
    if (rel <= 0 || rel > TRACK_END) return 0; const t = trackIdx(s.arms[seat], rel); if (SAFE.has(t)) return 0;
    let d = 0; s.p.forEach((ps, o) => { if (o === seat) return; ps.forEach(r => { if (r < 0 || r > TRACK_END) return; const ot = trackIdx(s.arms[o], r), gap = (t - ot + 68) % 68; if (gap >= 1 && gap <= 12) d++; }); });
    return d;
  }
  function evalPos(s, seat) {
    let v = 0;
    s.p[seat].forEach(r => { if (r === HOME) v += 120; else if (r >= 0) { v += 20 + r * 1.1 - danger(s, seat, r) * 7; if (r > TRACK_END) v += 15; } });
    s.p.forEach((ps, o) => { if (o !== seat) ps.forEach(r => { if (r >= 0) v -= (r === HOME ? 40 : r * .5); }); });
    return v;
  }
  function ai(s, seat, level, rnd = Math.random) {
    if (s.phase === 'roll') return { t: 'roll', d: [1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 6)] };
    const lg = legalFor(s, seat); if (!lg.length) return null;
    if (level === 'easy' && rnd() < .5) return GN.pick(lg, rnd);
    let best = lg[0], bv = -1e9;
    for (const m of lg) {
      const c = rules.apply(s, m, seat); let v = evalPos(c, seat) + (m.cap ? 40 : 0);
      if (level === 'hard' && c.turn === seat && c.phase === 'move') { let b2 = -1e9; for (const m2 of legalFor(c, seat).slice(0, 12)) b2 = Math.max(b2, evalPos(rules.apply(c, m2, seat), seat) + (m2.cap ? 40 : 0)); if (b2 > -1e9) v = Math.max(v, b2); }
      v += rnd() * (level === 'hard' ? .5 : 4);
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }

  /* ---------------- 3D: a lacquered cross board with turned pawns and tumbling dice ---------------- */
  const S = .44, TOP = .3;
  const gpos = ([c, r]) => new T.Vector3((c - 9) * S, TOP, (r - 9) * S);
  function relPos(s, seat, rel, k) {
    const arm = s.arms[seat];
    if (rel < 0) { const [c, r] = NEST_OF_ARM[arm]; return gpos([c + (k % 2 ? .6 : -.6), r + (k > 1 ? .6 : -.6)]); }
    if (rel === HOME) { const d = gpos(HOMEPATH[arm][6]).setY(0).normalize(), side = new T.Vector3(-d.z, 0, d.x); return d.multiplyScalar(.3).add(side.multiplyScalar((k - 1.5) * .15)).setY(TOP); }
    if (rel > TRACK_END) return gpos(HOMEPATH[arm][rel - TRACK_END - 1]);
    return gpos(LOOP[trackIdx(arm, rel)]);
  }
  const colOf = (s, seat) => [0, 3, 2, 1][s.arms[seat]];
  let pawnG = null;
  function pawn(seat) {
    if (!pawnG) { const pr = [[0, 0], [.15, 0], [.15, .03], [.1, .07], [.065, .2], [.08, .24], [.05, .27], [0, .27]].map(([x, y]) => new T.Vector2(x, y)); pawnG = { b: new T.LatheGeometry(pr, 32), h: new T.SphereGeometry(.085, 20, 14) }; pawnG.b.computeVertexNormals(); pawnG.b.userData.shared = pawnG.h.userData.shared = true; }
    const m = E.mat.plastic(COL[seat], { roughness: .22, emissive: COL[seat], emissiveIntensity: 0 }), g = new T.Group(), b = new T.Mesh(pawnG.b, m), h = new T.Mesh(pawnG.h, m); h.position.y = .33; g.add(b, h); g.userData.mat = m; return g;
  }
  function dieMesh() { // a rounded ivory die with red pips; opposite faces add up to 7
    const faces = [1, 6, 2, 5, 3, 4].map(n => E.tex.canvas('die' + n, 128, 128, (x) => {
      x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#c8202f';
      const P = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[30, 30], [98, 30], [64, 64], [30, 98], [98, 98]], 6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]] }[n];
      for (const [a, b] of P) { x.beginPath(); x.arc(a, b, 12, 0, 7); x.fill(); }
    }));
    const g = new T.Group(), inner = new T.Group(); g.add(inner);
    const body = new T.Mesh(E.roundedBox(.42, .42, .42, .07, .06, 3), E.mat.plastic(0xfffdf6, { roughness: .35 })); body.position.y = -.21; inner.add(body);
    const fg = new T.PlaneGeometry(.35, .35), h = .2115;
    // faces in order +y, -y, +x, -x, +z, -z
    [[0, h, 0, -Math.PI / 2, 0], [0, -h, 0, Math.PI / 2, 0], [h, 0, 0, 0, Math.PI / 2], [-h, 0, 0, 0, -Math.PI / 2], [0, 0, h, 0, 0], [0, 0, -h, 0, Math.PI]].forEach(([x, y, z, rx, ry], i) => {
      const f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: faces[i], roughness: .35 })); f.position.set(x, y, z); f.rotation.set(rx, ry, 0); inner.add(f);
    });
    inner.position.y = .21; g.userData.inner = inner; return g;
  }
  const FACE_UP = { 1: [0, 0], 6: [Math.PI, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2], 3: [-Math.PI / 2, 0], 4: [Math.PI / 2, 0] }; // rotations (x, z) that put each number on top
  GN.dieMesh = dieMesh; GN.FACE_UP = FACE_UP; // shared with Backgammon and Life Road

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 60, size: [9.4, .8, 9.2], target: [.3, 0, 0], shadowSize: 6, key: 2.4, keyPos: [-4, 11, 6] });
      const base = new T.Mesh(E.roundedBox(G19 * S + .6, .3, G19 * S + .6, .5, .1, 4), E.mat.wood(E.tex.wood('pcb', '#2a3e5c', '#14203a', '#3e5a80', 101), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(base);
      st.root.add(GN.softRect(12, 12, .75));
      const ivory = E.mat.plastic(0xf6efdf, { roughness: .45, clearcoat: .4 }), blue = E.mat.plastic(0x5aa9e6, { roughness: .35 }), cellG = E.roundedBox(S * .9, .05, S * .9, .04, .015, 2);
      LOOP.forEach((p, i) => { const m = new T.Mesh(cellG, SAFE.has(i) ? blue : ivory); m.position.copy(gpos(p)).setY(TOP - .03); st.add(m, { cast: false }); });
      for (let a = 0; a < 4; a++) { // home paths and nests in each colour (the seat that uses arm a gets its colour)
        const seatCol = [0, 3, 2, 1][a]; const hm = E.mat.plastic(COL[seatCol], { roughness: .35 });
        HOMEPATH[a].forEach(p => { const m = new T.Mesh(cellG, hm); m.position.copy(gpos(p)).setY(TOP - .03); st.add(m, { cast: false }); });
        const [nc, nr] = NEST_OF_ARM[a], nest = new T.Mesh(E.ring(1.05, 1.35, .06, .02, 64), hm); nest.position.copy(gpos([nc, nr])).setY(TOP - .03); st.add(nest, { cast: false });
        const pad = new T.Mesh(new T.CircleGeometry(1.05, 48), new T.MeshStandardMaterial({ color: E.col(COL[seatCol]), roughness: .8, transparent: true, opacity: .25 })); pad.rotation.x = -Math.PI / 2; pad.position.copy(gpos([nc, nr])).setY(TOP + .002); st.root.add(pad);
      }
      // HOME: four coloured triangles in the middle
      for (let a = 0; a < 4; a++) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(-1.5 * S, 1.5 * S); sh.lineTo(1.5 * S, 1.5 * S); sh.lineTo(0, 0); const m = new T.Mesh(E.extrudeUp(sh, .06, .01, 1, 1), E.mat.plastic(COL[[0, 3, 2, 1][a]], { roughness: .3 })); m.rotation.y = -a * Math.PI / 2; m.position.y = TOP - .03; st.add(m, { cast: false }); }
      this.dice = [dieMesh(), dieMesh()]; this.dice.forEach((d, i) => { d.position.set(G19 * S / 2 + .7, .02, (i - .5) * .7); this.stage.add(d); });
      this.pawns = []; this.pads = new T.Group(); st.root.add(this.pads); this.cursorOn = false; this.hk = -1;
      st.onUpdate(() => { for (const m of this.pads.children) m.material.opacity = .45 + Math.sin(E.time * .008) * .2; });
      return st;
    }
    facing() { const me = this.ctx.mySeat(), arm = this.state.arms[me == null ? 0 : me] || 0; this.stage.frame({ azim: [0, -90, 180, 90][arm] }); }
    stackOffset(s, seat, k) { // two pawns on one space sit side by side
      const rel = s.p[seat][k]; if (rel < 0 || rel === HOME) return 0;
      const key = cellKey(s, seat, rel), occ = occupants(s).get(key) || []; if (occ.length < 2) return 0;
      return occ.findIndex(([a, b]) => a === seat && b === k) ? .1 : -.1;
    }
    place(s) { this.pawns.forEach((ps, seat) => ps.forEach((g, k) => { const p = relPos(s, seat, s.p[seat][k], k); const off = this.stackOffset(s, seat, k); g.position.set(p.x + off, TOP, p.z + off); })); }
    async rollDice(d) {
      this.ctx.sfx('slide'); this.ctx.buzz(20);
      await Promise.all(this.dice.map((g, i) => { const r = g.userData.inner.rotation, [rx, rz] = FACE_UP[d[i]], y0 = g.position.y; g.position.y = y0 + 1.6; r.set(Math.random() * 6, 0, Math.random() * 6); E.tween(r, { x: rx + 4 * Math.PI, z: rz + 2 * Math.PI }, { dur: 700, ease: 'outCubic' }).then(() => r.set(rx, 0, rz)); return E.tween(g.position, { y: y0 }, { dur: 700, ease: 'outBounce' }); }));
      this.ctx.sfx('clack');
    }
    async sync(state, ev) {
      const fresh = !this.state || !ev, prev = this.state; this.state = state; this.pads.clear();
      if (fresh || !this.pawns.length) {
        this.pawns.forEach(ps => ps.forEach(g => this.stage.root.remove(g)));
        this.pawns = state.p.map((ps, seat) => ps.map(() => { const g = pawn(colOf(state, seat)); this.stage.add(g); return g; }));
        this.place(state); this.facing();
        if (state.dice) state.dice.forEach((n, i) => { const [rx, rz] = FACE_UP[n]; this.dice[i].userData.inner.rotation.set(rx, 0, rz); });
      } else {
        const L = state.last;
        if (L && L.t === 'roll') { await this.rollDice(L.d); if (L.d[0] === L.d[1]) this.ctx.toast(this.ctx.t(L.penalty != null ? 'pcPenalty' : 'pcDoublet')); if (state.turn !== L.seat && L.penalty == null && !state.vals.length) this.ctx.toast(this.ctx.t('pcNoMove')); }
        else if (L) {
          const g = this.pawns[L.seat][L.k], steps = [], seat = L.seat;
          for (let r = Math.max(0, L.from + 1); r <= L.to; r++) steps.push(r); if (L.from < 0) steps.splice(0, steps.length, 0);
          for (const r of steps) { const to = relPos(state, seat, r, L.k), from = g.position.clone(), o = { t: 0 }; await E.tween(o, { t: 1 }, { dur: 120, ease: 'inOutSine', onUpdate: () => { g.position.lerpVectors(from, to, o.t); g.position.y = TOP + Math.sin(o.t * Math.PI) * .22; } }); this.ctx.sfx('tick'); }
          if (L.cap) { this.ctx.sfx('capture'); this.ctx.toast(this.ctx.t('pcCapture')); this.stage.particles.emit({ pos: g.position.clone().setY(TOP + .3), count: 40, color: COL[colOf(state, L.cap[0])], color2: 0xffffff, speed: 3, size: .16, life: 900, gravity: -2 }); }
          if (L.home) { this.ctx.sfx('claim'); this.ctx.toast(this.ctx.t('pcHome')); }
          void prev;
        }
        this.place(state);
      }
      this.syncHud();
    }
    setTurn(seat) { this.my = seat; this.hk = -1; this.cursorOn = false; this.showPads(); this.syncHud(); }
    legal() { return this.my == null || !this.state ? [] : legalFor(this.state, this.my); }
    showPads() {
      this.pads.clear(); this.pawns.forEach(ps => ps.forEach(g => GN.setTint(g, 0xffd34d, 0)));
      const lg = this.legal(); if (!lg.length) return;
      if (this.cursorOn && this.hk >= 0) { const m = lg[this.hk % lg.length]; GN.setTint(this.pawns[this.my][m.k], 0xffd34d, .5); this.pad(m.t === 'en' ? 0 : m.to, m.k); return; }
      new Set(lg.map(m => m.k)).forEach(k => GN.setTint(this.pawns[this.my][k], 0xffd34d, .35));
    }
    pad(rel, k) { const p = relPos(this.state, this.my, rel, k), m = new T.Mesh(new T.CircleGeometry(.17, 24), new T.MeshBasicMaterial({ color: E.col(0x34d27a), transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(p).setY(TOP + .02); this.pads.add(m); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker parch'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.act === 'roll') this.roll(); else if (b.dataset.m != null) { const m = this.choices[+b.dataset.m]; this.choices = null; this.ctx.onMove(m); } });
      }
      const s = this.state, t = this.ctx.t;
      if (this.my == null || !s || s.res) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      const dice = s.phase === 'move' ? `<div class="pc-vals">${s.vals.map(v => `<b>${v}</b>`).join('')}${!s.vals.length ? s.bonus.map(v => `<b class="bn">+${v}</b>`).join('') : ''}</div>` : '';
      const ch = this.choices ? `<div class="tray-act">${this.choices.map((m, i) => `<button class="ta go" data-m="${i}">${m.t === 'en' ? t('pcEnter') : m.bonus ? t('pcBonus', m.v) : t('pcMoveN', m.v)}</button>`).join('')}</div>` : '';
      this.hudEl.innerHTML = s.phase === 'roll' ? `<div class="tray-act"><button class="ta go big" data-act="roll">🎲 ${t('pcRollBtn')}</button></div>` : `<p class="hud-note">${t('pcPick')}</p>${dice}${ch}`;
    }
    roll() { if (this.my == null || this.state.phase !== 'roll') return; this.ctx.onMove({ t: 'roll', d: [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)] }); }
    pickPawn(k) {
      const opts = this.legal().filter(m => m.k === k); if (!opts.length) { this.ctx.sfx('nope'); return; }
      // the same result two ways (e.g. both dice show 3) counts once
      const uniq = []; for (const m of opts) if (!uniq.some(u => u.t === m.t && u.to === m.to && u.use && m.use && u.use.length === m.use.length)) uniq.push(m);
      this.ctx.event && this.ctx.event('pick');
      if (uniq.length === 1) { this.ctx.onMove(uniq[0]); return; }
      this.choices = uniq; this.ctx.sfx('tick'); GN.setTint(this.pawns[this.my][k], 0xffd34d, .6); this.syncHud();
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return;
      if (this.state.phase === 'roll') { this.roll(); return; }
      const h = E.pick(x, y, this.pawns[this.my]); if (h) { let o = h.object; while (o.parent && !this.pawns[this.my].includes(o)) o = o.parent; const k = this.pawns[this.my].indexOf(o); if (k >= 0) return this.pickPawn(k); }
      // tapping a pawn's square works too
      const p = E.rayPlane(x, y, TOP); if (!p) return; let bk = -1, bd = .3; this.pawns[this.my].forEach((g, k) => { const d = Math.hypot(g.position.x - p.x, g.position.z - p.z); if (d < bd) { bd = d; bk = k; } }); if (bk >= 0) this.pickPawn(bk);
    }
    hwCycle(d) { if (this.state.phase === 'roll') return; const lg = this.legal(); if (!lg.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + lg.length) % lg.length; this.ctx.sfx('tick'); this.showPads(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.my == null) return; if (this.state.phase === 'roll') return this.roll(); const lg = this.legal(); if (!this.cursorOn || this.hk < 0) return this.hwCycle(1); const m = lg[this.hk % lg.length]; this.hk = -1; this.cursorOn = false; this.ctx.onMove(m); }
    win(res) { if (res && res.winners) this.pawns[res.winners[0]].forEach((g, k) => GN.hop(g, k * 90, .6)); }
    demo() { const s = rules.init({ n: 4, first: 0 }); s.p = [[3, 20, -1, 66], [10, -1, -1, 40], [-1, 52, 30, -1], [5, 5, -1, -1]]; s.dice = [5, 3]; this.sync(s, null); }
  }
  GN.register({
    id: 'parcheesi', min: 2, max: 4, soloMax: 3, theme: 'parcheesi', aiPace: 420,
    seatColor: (s, seat) => CSS[s ? [0, 3, 2, 1][s.arms[seat]] : seat],
    chip: (s, seat) => s ? '🏠' + s.p[seat].filter(r => r === HOME).length : '',
    myStatus: s => s.phase === 'roll' ? 'pcRollS' : 'pcMoveS',
    hero: () => { const g = new T.Group(); const d = dieMesh(); d.rotation.set(.3, .5, .2); g.add(d); const p = pawn(2); p.position.set(.45, 0, .1); g.add(p); return [g]; },
    ...rules, ai, View,
  });
})();
