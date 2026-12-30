/* Backgammon: 15 checkers each, two dice, doubling cube. Hit single checkers (blots) to the bar; a checker on the
   bar must come back in first. Bear off once all 15 are home. Gammon x2, backgammon x3, times the cube.
   Points are indexed 0..23. Seat 0 (white) moves 23 -> 0 and its home is 0..5; seat 1 (black) moves 0 -> 23, home 18..23. */
(function () {
  'use strict';
  const T = THREE, BAR = -1, OFF = -2;
  const SEAT = ['#f3ead8', '#2b2420'];
  const sgn = seat => seat === 0 ? 1 : -1;
  const homeOf = seat => seat === 0 ? [0, 5] : [18, 23];
  const inHome = (seat, i) => seat === 0 ? i <= 5 : i >= 18;
  const dist = (seat, i) => seat === 0 ? i + 1 : 24 - i; // pips needed to bear this checker off
  const mine = (s, seat, i) => s.pts[i] * sgn(seat) > 0;
  function allHome(s, seat) { if (s.bar[seat]) return false; for (let i = 0; i < 24; i++) if (mine(s, seat, i) && !inHome(seat, i)) return false; return true; }
  /* one checker moved by one die, or null if not allowed */
  function step(s, seat, from, d) {
    const k = sgn(seat);
    if (s.bar[seat] && from !== BAR) return null;
    let to;
    if (from === BAR) { if (!s.bar[seat]) return null; to = seat === 0 ? 24 - d : d - 1; }
    else { if (!mine(s, seat, from)) return null; to = from - d * k; }
    if (to < 0 || to > 23) { // bearing off
      if (from === BAR || !allHome(s, seat)) return null;
      const need = dist(seat, from);
      if (d === need) return OFF;
      if (d < need) return null;
      for (let i = 0; i < 24; i++) if (mine(s, seat, i) && dist(seat, i) > need) return null; // a higher die may only bear off the farthest checker
      return OFF;
    }
    if (s.pts[to] * k <= -2) return null; // blocked by two or more
    return to;
  }
  function doStep(s, seat, from, to) {
    const k = sgn(seat); let hit = false;
    if (from === BAR) s.bar[seat]--; else s.pts[from] -= k;
    if (to === OFF) s.off[seat]++;
    else { if (s.pts[to] === -k) { s.pts[to] = 0; s.bar[1 - seat]++; hit = true; } s.pts[to] += k; }
    return hit;
  }
  const cloneB = s => ({ pts: s.pts.slice(), bar: s.bar.slice(), off: s.off.slice() });
  /* every way to play the dice; the rules say use as many dice as possible, and the larger one if only one fits */
  function sequences(s, seat, dice) {
    const out = [], uniq = new Set();
    function rec(b, left, seq) {
      let any = false; const tried = new Set();
      for (let j = 0; j < left.length; j++) {
        const d = left[j]; if (tried.has(d)) continue; tried.add(d);
        const froms = b.bar[seat] ? [BAR] : [...Array(24).keys()].filter(i => mine(b, seat, i));
        for (const f of froms) {
          const to = step(b, seat, f, d); if (to == null) continue;
          any = true; const nb = cloneB(b); doStep(nb, seat, f, to);
          rec(nb, left.slice(0, j).concat(left.slice(j + 1)), seq.concat([{ from: f, to, d }]));
        }
      }
      if (!any) { const key = seq.map(m => m.from + '>' + m.to).join(','); if (!uniq.has(key)) { uniq.add(key); out.push(seq); } }
    }
    rec(cloneB(s), dice.slice(), []);
    const max = Math.max(0, ...out.map(q => q.length));
    let best = out.filter(q => q.length === max);
    if (max === 1 && dice.length === 2 && dice[0] !== dice[1]) { const hi = Math.max(...dice); if (best.some(q => q[0].d === hi)) best = best.filter(q => q[0].d === hi); }
    return max ? best : [];
  }
  const sameStep = (a, b) => a.from === b.from && a.to === b.to && a.d === b.d;

  const rules = {
    init({ first = 0 }) {
      const pts = Array(24).fill(0);
      pts[23] = 2; pts[12] = 5; pts[7] = 3; pts[5] = 5; // white
      pts[0] = -2; pts[11] = -5; pts[16] = -3; pts[18] = -5; // black
      return { pts, bar: [0, 0], off: [0, 0], turn: first, first, phase: 'open', dice: [], rolled: [], cube: 1, owner: -1, res: null, last: null, n: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      const seat = s.turn;
      if (s.phase === 'open') return [{ t: 'open' }];
      if (s.phase === 'double') return [{ t: 'take' }, { t: 'drop' }];
      if (s.phase === 'roll') return [{ t: 'roll' }].concat(s.owner === -1 || s.owner === seat ? [{ t: 'dbl' }] : []);
      const seen = [], out = [];
      for (const q of sequences(s, seat, s.dice)) { const m = q[0]; if (!seen.some(x => sameStep(x, m))) { seen.push(m); out.push({ t: 'mv', from: m.from, to: m.to, d: m.d }); } }
      return out;
    },
    apply(s, m, seat) {
      s = GN.clone(s); s.n++; const L = s.last = { t: m.t, seat };
      const rollPair = () => m.d && m.d.length === 2 ? m.d : [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
      const startMoving = () => { if (!sequences(s, s.turn, s.dice).length) { L.blocked = true; s.dice = []; s.turn = 1 - s.turn; s.phase = 'roll'; } };
      if (m.t === 'open') { // each player rolls one die; the higher plays both numbers
        const d = rollPair(); L.d = d;
        if (d[0] === d[1]) { L.tie = true; return s; }
        s.turn = d[0] > d[1] ? 0 : 1; s.rolled = d.slice(); s.dice = d.slice(); s.phase = 'move'; startMoving(); return s;
      }
      if (m.t === 'roll') { const d = rollPair(); L.d = d; s.rolled = d.slice(); s.dice = d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : d.slice(); s.phase = 'move'; startMoving(); return s; }
      if (m.t === 'dbl') { s.phase = 'double'; s.turn = 1 - seat; L.v = s.cube * 2; return s; }
      if (m.t === 'take') { s.cube *= 2; s.owner = seat; s.phase = 'roll'; s.turn = 1 - seat; L.v = s.cube; return s; }
      if (m.t === 'drop') { s.res = { winners: [1 - seat], pts: s.cube, kind: 'drop' }; return s; }
      if (m.t === 'mv') {
        L.from = m.from; L.to = m.to; L.d = m.d;
        L.hit = doStep(s, seat, m.from, m.to);
        const i = s.dice.indexOf(m.d); if (i >= 0) s.dice.splice(i, 1);
        if (s.off[seat] === 15) {
          const o = 1 - seat; let mult = 1;
          if (!s.off[o]) { mult = 2; let back = s.bar[o] > 0; for (let p = 0; p < 24; p++) if (mine(s, o, p) && inHome(seat, p)) back = true; if (back) mult = 3; }
          s.res = { winners: [seat], pts: s.cube * mult, kind: mult === 3 ? 'bg' : mult === 2 ? 'gammon' : 'single' }; return s;
        }
        if (!s.dice.length || !sequences(s, seat, s.dice).length) { s.dice = []; s.turn = 1 - seat; s.phase = 'roll'; }
        return s;
      }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function pips(b, seat) { let n = b.bar[seat] * 25; for (let i = 0; i < 24; i++) if (b.pts[i] * sgn(seat) > 0) n += Math.abs(b.pts[i]) * dist(seat, i); return n; }
  function evalB(b, seat) {
    const o = 1 - seat, k = sgn(seat);
    let v = (pips(b, o) - pips(b, seat)) * 1.0 + b.off[seat] * 6 + b.bar[o] * 14 - b.bar[seat] * 14;
    let contact = false; { let myBack = 99, theirBack = -1; for (let i = 0; i < 24; i++) { if (b.pts[i] * k > 0) myBack = Math.min(myBack, dist(seat, i)); if (b.pts[i] * k < 0) theirBack = Math.max(theirBack, dist(seat, i)); } contact = b.bar[0] || b.bar[1] || 25 - theirBack > myBack ? true : myBack > 25 - theirBack; }
    for (let i = 0; i < 24; i++) {
      const c = b.pts[i] * k;
      if (c >= 2) { v += 2.2 + (inHome(seat, i) ? 2.5 : 0) + (dist(seat, i) >= 4 && dist(seat, i) <= 9 ? 1.2 : 0); }
      if (c === 1 && contact) { // a blot: count enemy checkers that could reach it
        let shots = 0; for (let j = 0; j < 24; j++) if (b.pts[j] * k < 0) { const dd = seat === 0 ? i - j : j - i; if (dd < 0 && -dd <= 12) shots += -dd <= 6 ? 3 : 1; }
        if (b.bar[o]) shots += 2;
        v -= Math.min(10, shots * 1.1) * (1 + (24 - dist(seat, i)) / 30);
      }
    }
    return v;
  }
  function ai(s, seat, level, rand = Math.random) {
    const o = 1 - seat;
    if (s.phase === 'open') return { t: 'open', d: [1 + Math.floor(rand() * 6), 1 + Math.floor(rand() * 6)] };
    if (s.phase === 'double') { const lead = (pips(s, o) - pips(s, seat)) / Math.max(1, pips(s, o)); return { t: level === 'easy' || lead > -.25 ? 'take' : 'drop' }; }
    if (s.phase === 'roll') {
      const lead = (pips(s, o) - pips(s, seat)) / Math.max(1, pips(s, seat));
      if (level !== 'easy' && (s.owner === -1 || s.owner === seat) && s.cube < 64 && lead > (level === 'hard' ? .12 : .2) && !s.bar[seat]) return { t: 'dbl' };
      return { t: 'roll', d: [1 + Math.floor(rand() * 6), 1 + Math.floor(rand() * 6)] };
    }
    const seqs = sequences(s, seat, s.dice); if (!seqs.length) return null;
    if (level === 'easy' && rand() < .5) { const q = GN.pick(seqs, rand); return { t: 'mv', ...q[0] }; }
    let best = null, bv = -1e9;
    for (const q of seqs) { const b = cloneB(s); for (const m of q) doStep(b, seat, m.from, m.to); const v = evalB(b, seat) + (level === 'hard' ? 0 : rand() * 4); if (v > bv) { bv = v; best = q; } }
    return { t: 'mv', from: best[0].from, to: best[0].to, d: best[0].d };
  }

  /* ---------------- 3D board ---------------- */
  const PW = .9, CR = .4, HALF = 6 * PW, BARW = .9, DEPTH = 10.4;
  function pointX(i) { const q = i % 12, side = q < 6 ? 1 : -1, j = q % 6; return side * (BARW / 2 + PW / 2 + (5 - j) * PW) * (i < 12 ? 1 : -1); }
  const pointZ = i => i < 12 ? DEPTH / 2 - .25 : -DEPTH / 2 + .25; // the tip of every point faces the middle
  const towardMid = i => i < 12 ? -1 : 1;
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 62, size: [2 * HALF + BARW + 2.6, 1, DEPTH + .8], target: [.3, 0, 0], margin: .03, shadowSize: 8, key: 2.3, keyPos: [-4, 12, 6] });
      st.root.add(GN.softRect(16, 13, .7));
      const wood = E.mat.wood(E.tex.wood('bgw', '#6a3a1c', '#2e1508', '#8a5230', 77), 0xffffff, { roughness: .32, clearcoat: 1 });
      const W = 2 * HALF + BARW + 1.1;
      st.add(new T.Mesh(E.roundedBox(W + 1.4, .3, DEPTH + .7, .3, .08, 3), wood));
      const felt = new T.MeshStandardMaterial({ map: E.tex.speckle('bgfelt', '#1f5a3c', '#123a26', '#2e7452', 5), roughness: .95 });
      for (const sd of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(HALF, DEPTH - .2), felt); f.rotation.x = -Math.PI / 2; f.position.set(sd * (HALF / 2 + BARW / 2), .305, 0); f.receiveShadow = true; st.root.add(f); }
      const bar = new T.Mesh(E.roundedBox(BARW, .22, DEPTH, .1, .04, 2), wood); bar.position.y = .3; st.add(bar);
      this.tray = new T.Mesh(E.roundedBox(1.0, .12, DEPTH - .4, .12, .04, 2), wood); this.tray.position.set(W / 2 + .2, .3, 0); st.add(this.tray);
      const triG = new T.BufferGeometry(); triG.setAttribute('position', new T.Float32BufferAttribute([-PW * .46, 0, 0, PW * .46, 0, 0, 0, 0, 1], 3)); triG.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
      const triM = [E.mat.plastic(0xb8322a, { roughness: .6 }), E.mat.plastic(0xe9dcc0, { roughness: .6 })];
      this.ptHit = [];
      for (let i = 0; i < 24; i++) {
        const t = new T.Mesh(triG, triM[i % 2]); const L = 4.3; t.scale.set(1, 1, L * towardMid(i)); t.position.set(pointX(i), .31, pointZ(i) + (i < 12 ? .25 : -.25)); if (i < 12) t.scale.z = -L; st.root.add(t);
        const hit = new T.Mesh(new T.PlaneGeometry(PW, 4.6), new T.MeshBasicMaterial({ visible: false })); hit.rotation.x = -Math.PI / 2; hit.position.set(pointX(i), .32, pointZ(i) + towardMid(i) * 2.3); hit.userData.pt = i; st.root.add(hit); this.ptHit.push(hit);
      }
      this.offHit = new T.Mesh(new T.PlaneGeometry(1, DEPTH), new T.MeshBasicMaterial({ visible: false })); this.offHit.rotation.x = -Math.PI / 2; this.offHit.position.set(W / 2 + .2, .45, 0); this.offHit.userData.pt = OFF; st.root.add(this.offHit);
      this.barHit = new T.Mesh(new T.PlaneGeometry(BARW, DEPTH), new T.MeshBasicMaterial({ visible: false })); this.barHit.rotation.x = -Math.PI / 2; this.barHit.position.y = .55; this.barHit.userData.pt = BAR; st.root.add(this.barHit);
      this.checkers = []; this.chkM = [E.mat.plastic(0xf3ead8, { roughness: .3, clearcoat: .8 }), E.mat.plastic(0x2b2420, { roughness: .3, clearcoat: .8 })];
      this.chkG = new T.CylinderGeometry(CR, CR, .16, 40); this.chkG.translate(0, .08, 0);
      this.ringG = new T.TorusGeometry(CR * .62, .025, 8, 40); this.ringG.rotateX(Math.PI / 2); this.ringG.translate(0, .165, 0);
      for (let seat = 0; seat < 2; seat++) for (let k = 0; k < 15; k++) { const g = new T.Group(); g.add(new T.Mesh(this.chkG, this.chkM[seat])); g.add(new T.Mesh(this.ringG, this.chkM[1 - seat])); g.userData = { seat, k }; E.markShadows(g, {}); st.add(g); this.checkers.push(g); }
      this.dice = [GN.dieMesh(), GN.dieMesh(), GN.dieMesh(), GN.dieMesh()]; this.dice.forEach(d => { d.scale.setScalar(1.25); d.visible = false; st.add(d); });
      this.cube = new T.Group(); const cb = new T.Mesh(E.roundedBox(.55, .55, .55, .08, .06, 2), E.mat.plastic(0xfaf6ea, { roughness: .4 })); this.cube.add(cb);
      this.cubeFace = new T.Mesh(new T.PlaneGeometry(.46, .46), new T.MeshStandardMaterial({ map: this.cubeTex(64), roughness: .4 })); this.cubeFace.rotation.x = -Math.PI / 2; this.cubeFace.position.y = .552; this.cube.add(this.cubeFace); st.add(this.cube);
      this.marks = new T.Group(); st.root.add(this.marks);
      this.sel = null; this.cur = -1;
      if (this.me() === 1) st.root.rotation.y = Math.PI; // black looks at the board from the other side
      return st;
    }
    cubeTex(v) { return E.tex.canvas('bgcube' + v, 128, 128, (x) => { x.fillStyle = '#faf6ea'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#2b2420'; x.font = `400 ${v >= 10 ? 62 : 78}px "Lilita One", Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(v), 64, 70); }, true); }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    slot(i, k, n) { // where the k-th checker of a stack of n sits
      const W = 2 * HALF + BARW + 1.1;
      if (i === BAR) return new T.Vector3(0, .52 + Math.floor(k / 5) * .17, (this.cs === 0 ? 1 : -1) * (.6 + (k % 5) * .82));
      if (i === OFF) return new T.Vector3(W / 2 + .2, .37 + k * .02, (this.cs === 0 ? 1 : -1) * (DEPTH / 2 - .6 - k * .27 * 0 - 0) - (this.cs === 0 ? 1 : -1) * k * .3);
      const gap = n > 5 ? 4 * .82 / (n - 1) : .82, y = .31 + (n > 5 && k >= 5 ? .0 : 0);
      return new T.Vector3(pointX(i), y, pointZ(i) + towardMid(i) * (CR + .02 + k * gap));
    }
    layout(anim) {
      const s = this.state, used = [0, 0], put = (seat, i, k, n) => {
        const g = this.checkers[seat * 15 + used[seat]++]; this.cs = seat; const p = this.slot(i, k, n);
        if (anim) E.tween(g.position, { x: p.x, y: p.y, z: p.z }, { dur: 260, ease: 'outCubic' }); else { E.stopTweens(g.position); g.position.copy(p); }
        g.rotation.set(i === OFF ? Math.PI / 2 : 0, 0, 0); g.userData.at = i; g.userData.idx = k; g.userData.n = n;
      };
      for (let i = 0; i < 24; i++) { const n = Math.abs(s.pts[i]); if (!n) continue; const seat = s.pts[i] > 0 ? 0 : 1; for (let k = 0; k < n; k++) put(seat, i, k, n); }
      for (let seat = 0; seat < 2; seat++) { for (let k = 0; k < s.bar[seat]; k++) put(seat, BAR, k, s.bar[seat]); for (let k = 0; k < s.off[seat]; k++) put(seat, OFF, k, s.off[seat]); }
      this.cube.position.set(-(HALF + BARW / 2 + .75), .3, s.owner === -1 ? 0 : (s.owner === 0 ? 1 : -1) * (DEPTH / 2 - 1.2));
      this.cubeFace.material.map = this.cubeTex(s.owner === -1 ? 64 : s.cube); this.cubeFace.material.needsUpdate = true;
    }
    showDice(anim) {
      const s = this.state, d = s.rolled || [], show = s.phase === 'move' || (s.last && (s.last.t === 'open' || s.last.t === 'roll'));
      this.dice.forEach((g, i) => { g.visible = show && i < 2 && d.length === 2; });
      if (!show || d.length !== 2) return;
      const side = s.turn === 0 ? 1 : -1;
      d.forEach((n, i) => { const g = this.dice[i], [rx, rz] = GN.FACE_UP[n]; g.position.set(side * (BARW / 2 + HALF / 2) + (i - .5) * .8, .31, 0); const used = s.phase === 'move' && s.dice.filter(x => x === n).length < (d[0] === d[1] ? (i === 0 ? 3 : 1) : 1) && (d[0] !== d[1] || s.dice.length <= (i === 0 ? 2 : 0)); g.userData.inner.rotation.set(rx, 0, rz); if (anim) { const r = g.userData.inner.rotation; r.set(Math.random() * 6, 0, Math.random() * 6); g.position.y = 1.8; E.tween(r, { x: rx + 4 * Math.PI, z: rz + 2 * Math.PI }, { dur: 620, ease: 'outCubic' }); E.tween(g.position, { y: .31 }, { dur: 620, ease: 'outBounce' }); } g.traverse(m => { if (m.material && m.material.opacity !== undefined && m.isMesh) { m.material.transparent = true; } }); });
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      if (!prev || !ev || !L) { this.layout(false); this.showDice(false); }
      else {
        if (L.t === 'open' || L.t === 'roll') { this.ctx.sfx('dice'); this.showDice(true); await E.wait(650); if (L.tie) this.ctx.toast(t('bgTie'), 1400); else if (L.t === 'open') this.ctx.toast(t('bgFirst', nm(state.turn)), 1600); if (L.blocked) this.ctx.toast(t('bgBlocked', nm(L.seat)), 1800); }
        if (L.t === 'mv') { this.layout(true); this.ctx.sfx(L.hit ? 'capture' : 'clack'); if (L.hit) this.ctx.toast(t('bgHit'), 1000); await E.wait(280); if (state.turn !== L.seat && !state.res) this.showDice(false); }
        if (L.t === 'dbl') { this.ctx.toast(t('bgOffers', nm(L.seat), L.v), 2000); this.ctx.sfx('pop'); }
        if (L.t === 'take') { this.ctx.toast(t('bgTakes', nm(L.seat), L.v), 1600); this.layout(true); }
        if (L.t === 'drop') this.ctx.toast(t('bgDrops', nm(L.seat)), 1800);
      }
      this.marksUpdate(); this.syncHud();
    }
    moves() { return this.my == null || !this.state || this.state.phase !== 'move' ? [] : rules.legal(this.state).filter(m => m.t === 'mv'); }
    marksUpdate() {
      this.marks.clear(); const mv = this.moves(); if (!mv.length) return;
      const mk = (pos, col, r = .3) => { const m = new T.Mesh(new T.RingGeometry(r, r + .07, 32), new T.MeshBasicMaterial({ color: E.col(col), transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(pos); this.marks.add(m); };
      this.cs = this.my;
      if (this.sel == null) { const fr = new Set(mv.map(m => m.from)); for (const f of fr) { const n = f === BAR ? this.state.bar[this.my] : Math.abs(this.state.pts[f]); const p = this.slot(f, Math.max(0, n - 1), n); p.y += .22; mk(p, 0xffd34d, CR * .9); } }
      else for (const m of mv.filter(m => m.from === this.sel)) { const n = m.to === OFF ? this.state.off[this.my] : Math.max(0, this.state.pts[m.to] * sgn(this.my)); const p = this.slot(m.to, n, n + 1); p.y = Math.max(p.y, .33) + .02; mk(p, 0x34d27a, CR * .8); }
    }
    setTurn(seat) { this.my = seat; this.sel = null; this.cur = -1; if (this.state) this.marksUpdate(); this.syncHud(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker bg'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.my == null) return; this.act(b.dataset.act); }); }
      const s = this.state, t = this.ctx.t;
      if (this.my == null || !s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      let h = '';
      if (s.phase === 'open') h = `<div class="tray-act"><button class="ta go big" data-act="open">${t('bgOpenRoll')}</button></div>`;
      else if (s.phase === 'roll') h = `<div class="tray-act">${s.owner === -1 || s.owner === this.my ? `<button class="ta" data-act="dbl">${t('bgDouble', s.cube * 2)}</button>` : ''}<button class="ta go big" data-act="roll">${t('pcRollBtn')}</button></div>`;
      else if (s.phase === 'double') h = `<p class="hud-note">${t('bgDoubleQ', s.cube * 2)}</p><div class="tray-act"><button class="ta" data-act="drop">${t('bgDrop')}</button><button class="ta go" data-act="take">${t('bgTake')}</button></div>`;
      else h = `<p class="hud-note">${t('bgMoveN', s.dice.join(' · '))}</p>`;
      this.hudEl.hidden = false; this.hudEl.innerHTML = h; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a) {
      const roll = () => [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
      if (a === 'open') this.ctx.onMove({ t: 'open', d: roll() });
      else if (a === 'roll') { this.ctx.event && this.ctx.event('roll'); this.ctx.onMove({ t: 'roll', d: roll() }); }
      else if (a === 'dbl' || a === 'take' || a === 'drop') this.ctx.onMove({ t: a });
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return;
      const s = this.state; if (s.phase !== 'move') { if (s.phase === 'roll') this.act('roll'); else if (s.phase === 'open') this.act('open'); return; }
      const objs = [...this.ptHit, this.offHit, this.barHit, ...this.checkers]; const h = E.pick(x, y, objs); if (!h) { this.sel = null; this.marksUpdate(); return; }
      let o = h.object; while (o.parent && !objs.includes(o)) o = o.parent;
      const at = o.userData.pt !== undefined ? o.userData.pt : o.userData.at;
      this.tapAt(at);
    }
    tapAt(at) {
      const mv = this.moves();
      if (this.sel != null) {
        const opts = mv.filter(m => m.from === this.sel && m.to === at);
        if (opts.length) { const m = opts.sort((a, b) => b.d - a.d)[opts.length > 1 ? 1 : 0]; this.sel = null; this.ctx.event && this.ctx.event('move'); return this.ctx.onMove(m); }
      }
      if (mv.some(m => m.from === at)) {
        const dests = [...new Set(mv.filter(m => m.from === at).map(m => m.to))];
        if (dests.length === 1 && this.sel === at) { const m = mv.filter(m => m.from === at)[0]; this.sel = null; return this.ctx.onMove(m); }
        this.sel = at; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('select'); this.marksUpdate(); return;
      }
      this.sel = null; this.marksUpdate();
    }
    /* r1 / keyboard: step through every legal checker move */
    hwCycle(d) {
      if (this.my == null) return; const s = this.state;
      if (s.phase !== 'move') return;
      const mv = this.moves(); if (!mv.length) return; this.cur = ((this.cur < 0 ? -1 : this.cur) + d + mv.length) % mv.length; const m = mv[this.cur];
      this.sel = m.from; this.marksUpdate(); this.ctx.sfx('tick');
      const nmP = p => p === BAR ? this.ctx.t('bgBar') : p === OFF ? this.ctx.t('bgOff') : String(this.my === 0 ? p + 1 : 24 - p);
      this.ctx.hint && this.ctx.hint(`${nmP(m.from)} → ${nmP(m.to)} (${m.d})`);
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      if (this.my == null) return; const s = this.state;
      if (s.phase === 'open') return this.act('open'); if (s.phase === 'roll') return this.act('roll'); if (s.phase === 'double') return this.act('take');
      const mv = this.moves(); if (this.cur < 0 || this.cur >= mv.length) return this.hwCycle(1);
      const m = mv[this.cur]; this.cur = -1; this.sel = null; this.ctx.onMove(m);
    }
    hwKey(k) { if (k === 'd' && this.my != null && this.state.phase === 'roll') { this.act('dbl'); return true; } if (k === 'r' && this.my != null) { this.hwOk(); return true; } return false; }
    win(res) { if (res && res.winners) this.ctx.toast(this.ctx.t(res.kind === 'bg' ? 'bgWinBg' : res.kind === 'gammon' ? 'bgWinGammon' : 'bgWinPts', this.ctx.name(res.winners[0]), res.pts), 3200); }
    demo() { const s = rules.init({ first: 0 }); s.phase = 'move'; s.rolled = [6, 3]; s.dice = [6, 3]; this.sync(s, null); }
  }
  GN.register({
    id: 'bg', min: 2, max: 2, soloMax: 1, theme: 'bg',
    seatColor: (s, seat) => seat === 0 ? '#f3ead8' : '#3a302a',
    chip: (s, seat) => s ? `${s.off[seat]}/15` : '',
    myStatus: s => ({ open: 'bgOpenS', roll: 'bgRollS', double: 'bgDoubleS' }[s.phase] || 'bgMoveS'),
    hero: () => { const g = new T.Group(); const G = new T.CylinderGeometry(CR, CR, .16, 40); [0, 1, 0, 1, 0].forEach((c, i) => { const m = new T.Mesh(G, E.mat.plastic(c ? 0x2b2420 : 0xf3ead8, { roughness: .3, clearcoat: .8 })); m.position.set(i < 3 ? 0 : .85, .08 + (i < 3 ? i : i - 3) * .17, i < 3 ? 0 : .2); g.add(m); }); return [g]; },
    ...rules, ai, View, sequences,
  });
})();
