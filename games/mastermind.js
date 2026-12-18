/* Mastermind: the codemaker hides 4 pegs (6 colours, repeats allowed); the codebreaker has 10 rows.
   Black key = right colour, right place; white key = right colour, wrong place.
   The codemaker scores 1 point per row used (11 if the code isn't cracked). Players swap roles;
   after both rounds the higher score wins. The secret code stays on the codemaker's own screen. */
(function () {
  'use strict';
  const T = THREE, ROWS = 10, PEGS = 4, NC = 6;
  const COLS = [0xe8323f, 0x2f7cf6, 0x21b874, 0xffc21a, 0xf4f4f0, 0x2a2a30], CSS = ['#e8323f', '#2f7cf6', '#21b874', '#ffc21a', '#f4f4f0', '#2a2a30'];
  const SEAT = ['#7c5cff', '#ff8a3d'];
  function score(code, g) {
    let b = 0, w = 0; const cc = Array(NC).fill(0), gc = Array(NC).fill(0);
    for (let i = 0; i < PEGS; i++) { if (code[i] === g[i]) b++; else { cc[code[i]]++; gc[g[i]]++; } }
    for (let c = 0; c < NC; c++) w += Math.min(cc[c], gc[c]);
    return { b, w };
  }
  const ALL = []; for (let i = 0; i < 1296; i++) ALL.push([i % 6, ((i / 6) | 0) % 6, ((i / 36) | 0) % 6, ((i / 216) | 0) % 6]);

  /* ---------------- rules ---------------- */
  const roles = (s, r) => ({ maker: (s.first + 1 + r) % 2, breaker: (s.first + r) % 2 }); // the first player cracks first
  const rules = {
    private: true,
    init({ first = 0 }) { return { first, round: 0, rounds: 2, phase: 'set', rows: [], pending: null, scores: [0, 0], codes: [], res: null, n: 0 }; },
    initPrivate: (seat, rnd = Math.random) => ({ codes: [0, 1].map(() => Array.from({ length: PEGS }, () => Math.floor(rnd() * NC))) }),
    turn(s) { if (s.res) return -1; const r = roles(s, s.round); return s.phase === 'set' || s.pending ? r.maker : r.breaker; },
    legal(s) { return s.res ? [] : s.phase === 'set' ? [{ t: 'set' }] : s.pending ? [] : [{ t: 'guess', g: [0, 0, 1, 1] }]; },
    apply(s, m, seat) {
      s = GN.clone(s); s.n++;
      if (m.t === 'set') { s.phase = 'guess'; s.last = { t: 'set', seat }; return s; }
      if (m.t === 'guess') { s.pending = { by: seat, g: m.g.slice(0, PEGS) }; s.last = { t: 'guess', seat }; return s; }
      if (m.t === 'fb') {
        const g = s.pending.g; s.pending = null; s.rows.push({ g, b: m.b, w: m.w });
        s.last = { t: 'fb', b: m.b, w: m.w, row: s.rows.length - 1 };
        if (m.b === PEGS || s.rows.length >= ROWS) { // the round is over: the codemaker scores
          const r = roles(s, s.round), pts = m.b === PEGS ? s.rows.length : ROWS + 1;
          s.scores[r.maker] += pts; s.codes[s.round] = m.code;
          s.last.end = { round: s.round, solved: m.b === PEGS, pts, maker: r.maker, code: m.code };
          if (s.round + 1 >= s.rounds) { const [a, b] = s.scores; s.res = a === b ? { draw: true, scores: s.scores } : { winners: [a > b ? 0 : 1], scores: s.scores }; }
          else { s.round++; s.rows = []; s.phase = 'set'; }
        }
        return s;
      }
      return s;
    },
    /* the codemaker's screen scores each guess from its secret code */
    reply(s, priv, seat) {
      const code = priv.codes[s.round], f = score(code, s.pending.g), end = f.b === PEGS || s.rows.length + 1 >= ROWS;
      return Object.assign({ t: 'fb' }, f, end ? { code } : {});
    },
    result: s => s.res,
  };

  /* ---------------- computer: codemaker picks at random; codebreaker deduces ---------------- */
  function ai(s, seat, level, rnd = Math.random) {
    if (s.phase === 'set') return { t: 'set' };
    let cand = ALL.filter(c => s.rows.every(r => { const f = score(c, r.g); return f.b === r.b && f.w === r.w; }));
    if (!s.rows.length) return { t: 'guess', g: level === 'easy' ? GN.pick(ALL, rnd) : [0, 0, 1, 1] }; // Knuth's classic opening
    if (level === 'easy') return { t: 'guess', g: rnd() < .45 ? GN.pick(ALL, rnd) : GN.pick(cand, rnd) };
    if (level === 'normal' || cand.length > 300) return { t: 'guess', g: GN.pick(cand, rnd) };
    // hard: pick the guess whose worst-case answer leaves the fewest codes (Knuth's minimax)
    let best = cand[0], bv = 1e9;
    const pool = cand.length <= 60 ? ALL : cand;
    for (const g of pool) {
      const parts = new Map(); for (const c of cand) { const f = score(c, g), k = f.b * 10 + f.w; parts.set(k, (parts.get(k) || 0) + 1); }
      let worst = 0; for (const v of parts.values()) worst = Math.max(worst, v);
      const v = worst - (cand.some(c => c.every((x, i) => x === g[i])) ? .5 : 0);
      if (v < bv) { bv = v; best = g; }
    }
    return { t: 'guess', g: best };
  }

  /* ---------------- 3D: a wooden decoding board with a hinged shield ---------------- */
  const RS = .62, PX = .5, KS = .13;
  const rowZ = r => 2.7 - r * RS, pegX = i => (i - 1.5) * PX - .35;
  const keyPos = (r, k) => new T.Vector3(1.32 + (k % 2) * KS * 1.6 - KS * .8, .34, rowZ(r) + ((k >> 1) - .5) * KS * 1.6);
  let geo = null;
  function G() {
    if (geo) return geo;
    const prof = [[0, .36], [.1, .35], [.17, .3], [.2, .22], [.19, .16], [.13, .12], [.07, .11], [.06, 0], [0, 0]].map(([x, y]) => new T.Vector2(x, y)).reverse();
    const peg = new T.LatheGeometry(prof, 36); peg.computeVertexNormals(); peg.userData.shared = true;
    const key = new T.SphereGeometry(.055, 16, 12); key.userData.shared = true;
    const hole = new T.CircleGeometry(.11, 24); hole.rotateX(-Math.PI / 2); hole.userData.shared = true;
    const khole = new T.CircleGeometry(.045, 16); khole.rotateX(-Math.PI / 2); khole.userData.shared = true;
    return (geo = { peg, key, hole, khole });
  }
  const pegMats = COLS.map(c => null);
  const pegMat = c => pegMats[c] || (pegMats[c] = E.mat.plastic(COLS[c], { roughness: c === 5 ? .3 : .2, clearcoatRoughness: .05 }));
  const peg = c => { const m = new T.Mesh(G().peg, pegMat(c)); m.scale.setScalar(.85); return m; };

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 68, size: [3.6, .6, 7.6], target: [0, 0, -.3], margin: .04, shadowSize: 6, key: 2.4, keyPos: [-4, 10, 6] });
      const wood = E.mat.wood(E.tex.wood('mmb', '#3b2a4f', '#1c1228', '#5a4475', 81), 0xffffff, { roughness: .3, clearcoat: 1 });
      const board = new T.Mesh(E.roundedBox(3.5, .3, 7.6, .35, .1, 4), wood); board.position.z = -.3; st.add(board);
      st.root.add(GN.softRect(5.5, 10, .75));
      const holeM = new T.MeshBasicMaterial({ color: E.col(0x0f0a16), toneMapped: false });
      for (let r = 0; r < ROWS; r++) {
        for (let i = 0; i < PEGS; i++) { const h = new T.Mesh(G().hole, holeM); h.position.set(pegX(i), .305, rowZ(r)); st.root.add(h); }
        for (let k = 0; k < 4; k++) { const h = new T.Mesh(G().khole, holeM); h.position.copy(keyPos(r, k)).setY(.305); st.root.add(h); }
        const num = new T.Mesh(new T.PlaneGeometry(.22, .22), new T.MeshBasicMaterial({ map: this.numTex(r + 1), transparent: true, toneMapped: false, depthWrite: false })); num.rotation.x = -Math.PI / 2; num.position.set(-1.55, .306, rowZ(r)); st.root.add(num);
      }
      // the secret code slots at the far end, under a hinged shield
      const codeZ = rowZ(ROWS) - .25; this.codeZ = codeZ;
      for (let i = 0; i < PEGS; i++) { const h = new T.Mesh(G().hole, holeM); h.position.set(pegX(i), .305, codeZ); st.root.add(h); }
      this.hinge = new T.Group(); this.hinge.position.set(-.35, .32, codeZ - .32); st.root.add(this.hinge);
      const shield = new T.Mesh(E.roundedBox(2.3, .08, .62, .08, .03), E.mat.plastic(0x1b1430, { roughness: .35 })); shield.position.z = .31; this.hinge.add(shield);
      const q = new T.Mesh(new T.PlaneGeometry(1.2, .38), new T.MeshBasicMaterial({ map: this.qTex(), transparent: true, toneMapped: false })); q.rotation.x = -Math.PI / 2; q.position.set(0, .045, .31); this.hinge.add(q);
      E.markShadows(this.hinge, {});
      this.hinge.position.y = .7; this.hinge.rotation.x = 0;
      this.rowPegs = []; this.keyPegs = []; this.codePegs = []; this.draft = [-1, -1, -1, -1]; this.slot = 0; this.draftPegs = [];
      this.slotRing = GN.cursorRing(.2); this.slotRing.visible = false; st.root.add(this.slotRing);
      st.onUpdate(() => { this.slotRing.userData.tick(); });
      return st;
    }
    numTex(n) { return E.tex.canvas('mmn' + n, 64, 64, (x) => { x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '600 38px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 32, 34); }, true); }
    qTex() { return E.tex.canvas('mmq', 256, 80, (x) => { x.fillStyle = '#ffd45c'; x.font = '700 56px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('? ? ? ?', 128, 44); }, true); }
    setPrivate(priv) { this.priv = priv; }
    me() { return this.ctx.mySeat(); }
    isMaker() { const s = this.state; return s && !s.res && roles(s, s.round).maker === this.me() && !this.ctx.spectator(); }
    async shield(open) { await E.tween(this.hinge.rotation, { x: open ? -1.9 : 0 }, { dur: 500, ease: 'inOutCubic' }); }
    clearBoard() { for (const m of [...this.rowPegs.flat(), ...this.keyPegs.flat(), ...this.codePegs, ...this.draftPegs]) this.stage.root.remove(m); this.rowPegs = []; this.keyPegs = []; this.codePegs = []; this.draftPegs = []; }
    putRow(r, row, anim) {
      const ps = row.g.map((c, i) => { const p = peg(c); p.position.set(pegX(i), .3, rowZ(r)); this.stage.add(p); if (anim) { p.visible = false; E.wait(i * 70).then(() => GN.dropIn(p, { height: .9, dur: 320 })); } return p; });
      this.rowPegs[r] = ps;
    }
    putKeys(r, b, w, anim) {
      const ks = []; for (let k = 0; k < b + w; k++) { const m = new T.Mesh(G().key, E.mat.plastic(k < b ? 0x18181c : 0xf6f6f2, { roughness: .25 })); m.position.copy(keyPos(r, k)).setY(.36); this.stage.add(m); ks.push(m); if (anim) { m.visible = false; E.wait(k * 110).then(() => { this.ctx.sfx('tick'); GN.popIn(m, 220); }); } }
      this.keyPegs[r] = ks;
    }
    showCode(code) { for (const m of this.codePegs) this.stage.root.remove(m); this.codePegs = code.map((c, i) => { const p = peg(c); p.position.set(pegX(i), .3, this.codeZ); this.stage.add(p); return p; }); }
    async sync(state, ev) {
      const fresh = !this.state || !ev, prev = this.state; this.state = state;
      const L = state.last;
      if (fresh || !L) {
        this.clearBoard(); state.rows.forEach((row, r) => { this.putRow(r, row); this.putKeys(r, row.b, row.w); });
      } else if (L.t === 'guess') { this.clearDraft(); this.putRow(state.rows.length, state.pending, true); this.ctx.sfx('pop'); await E.wait(450); }
      else if (L.t === 'fb') {
        if (!this.rowPegs[L.row]) this.putRow(L.row, state.rows[L.row] || prev.pending, false);
        this.putKeys(L.row, L.b, L.w, true); await E.wait(200 + (L.b + L.w) * 110);
        if (L.end) { // reveal the code, show the round score, then clear the board for the next round
          this.showCode(L.end.code); await this.shield(true); this.ctx.sfx(L.end.solved ? 'claim' : 'lose');
          if (L.end.solved) this.rowPegs[L.row].forEach((p, k) => GN.hop(p, k * 80, .35));
          this.ctx.toast(this.ctx.t(L.end.solved ? 'mmCracked' : 'mmNotCracked', L.end.pts, this.ctx.name(L.end.maker)), 2600);
          await E.wait(2200);
          if (!state.res) { for (const m of [...this.rowPegs.flat(), ...this.keyPegs.flat()]) GN.popOut(m, 300); await E.wait(320); this.clearBoard(); await this.shield(false); }
        }
      }
      if (this.isMaker() && this.priv && state.phase === 'guess') this.showCode(this.priv.codes[state.round]); // the codemaker can always see their own code
      this.syncHud();
    }
    setTurn(seat) {
      this.my = seat; const s = this.state;
      if (seat != null && s.phase === 'set' && this.isMaker()) { this.draft = this.priv ? this.priv.codes[s.round].slice() : [0, 1, 2, 3]; this.slot = 0; this.drawDraft(true); }
      else if (seat != null && s.phase === 'guess' && !s.pending) { this.draft = [-1, -1, -1, -1]; this.slot = 0; this.drawDraft(); }
      else this.clearDraft();
      this.syncHud();
    }
    /* the guess (or code) being built, shown on the board */
    clearDraft() { for (const m of this.draftPegs) this.stage.root.remove(m); this.draftPegs = []; this.slotRing.visible = false; }
    drawDraft(code) {
      this.clearDraft(); const z = code ? this.codeZ : rowZ(this.state.rows.length);
      this.draft.forEach((c, i) => { if (c < 0) return; const p = peg(c); p.position.set(pegX(i), .3, z); this.stage.root.add(p); this.draftPegs.push(p); });
      this.slotRing.visible = true; this.slotRing.position.set(pegX(this.slot), .32, z);
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker mm'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          if (b.dataset.c != null) this.pickColor(+b.dataset.c);
          else if (b.dataset.slot != null) { this.slot = +b.dataset.slot; this.ctx.sfx('tick'); this.drawDraft(this.state.phase === 'set'); this.syncHud(); }
          else if (b.dataset.act === 'clear') { this.draft = [-1, -1, -1, -1]; this.slot = 0; this.drawDraft(this.state.phase === 'set'); this.syncHud(); }
          else if (b.dataset.act === 'go') this.submit();
        });
      }
      const s = this.state, t = this.ctx.t, active = this.my != null && s && !s.res && (s.phase === 'set' || !s.pending);
      if (!active) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      const setting = s.phase === 'set', full = this.draft.every(c => c >= 0);
      this.hudEl.innerHTML = `<p class="hud-note">${setting ? t('mmMake') : t('mmRow', s.rows.length + 1)}</p>
        <div class="mm-slots">${this.draft.map((c, i) => `<button class="mm-slot ${i === this.slot ? 'on' : ''}" data-slot="${i}" style="--pc:${c >= 0 ? CSS[c] : 'transparent'}" aria-label="${i + 1}"></button>`).join('')}</div>
        <div class="mm-pal">${CSS.map((c, i) => `<button class="mm-col" data-c="${i}" style="--pc:${c}" aria-label="${t('mmColors')[i]}"></button>`).join('')}</div>
        <div class="tray-act"><button class="ta" data-act="clear">${t('mmClear')}</button><button class="ta go" data-act="go" ${full ? '' : 'disabled'}>${setting ? t('mmHide') : t('mmCheck')}</button></div>`;
    }
    pickColor(c) { this.draft[this.slot] = c; this.slot = (this.slot + 1) % PEGS; this.ctx.sfx('pop'); this.ctx.event && this.ctx.event('color'); this.drawDraft(this.state.phase === 'set'); this.syncHud(); }
    submit() {
      if (!this.draft.every(c => c >= 0) || this.my == null) return;
      const s = this.state;
      if (s.phase === 'set') { this.priv.codes[s.round] = this.draft.slice(); this.clearDraft(); this.showCode(this.draft); this.ctx.onMove({ t: 'set' }); }
      else { this.clearDraft(); this.ctx.onMove({ t: 'guess', g: this.draft.slice() }); }
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return;
      const p = E.rayPlane(x, y, .3); if (!p) return;
      const z = this.state.phase === 'set' ? this.codeZ : rowZ(this.state.rows.length);
      if (Math.abs(p.z - z) < RS / 2) { const i = Math.round((p.x + .35) / PX + 1.5); if (i >= 0 && i < PEGS) { this.slot = i; this.ctx.sfx('tick'); this.drawDraft(this.state.phase === 'set'); this.syncHud(); } }
    }
    /* r1 wheel: change the colour in the current hole; press: next hole, and on the last full hole, submit */
    hwCycle(d) { if (this.my == null) return; const c = this.draft[this.slot] < 0 ? 0 : (this.draft[this.slot] + d + NC) % NC; this.draft[this.slot] = c; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('color'); this.drawDraft(this.state.phase === 'set'); this.syncHud(); }
    hwArrow(dx, dy) { if (dy) return this.hwCycle(dy > 0 ? 1 : -1); this.slot = (this.slot + dx + PEGS) % PEGS; this.ctx.sfx('tick'); this.drawDraft(this.state.phase === 'set'); this.syncHud(); }
    hwOk() { if (this.my == null) return; if (this.draft.every(c => c >= 0) && this.slot === PEGS - 1) return this.submit(); if (this.draft[this.slot] < 0) this.draft[this.slot] = 0; this.slot = (this.slot + 1) % PEGS; this.drawDraft(this.state.phase === 'set'); this.syncHud(); }
    hwKey(k) { const n = '123456'.indexOf(k); if (n >= 0 && this.my != null) { this.pickColor(n); return true; } return false; }
    win() {}
    demo() {
      let s = rules.init({ first: 0 }); s.phase = 'guess';
      const code = [2, 0, 3, 1]; for (const g of [[0, 0, 1, 1], [2, 2, 3, 0], [2, 0, 1, 3], [2, 0, 3, 5]]) { const f = score(code, g); s.rows.push({ g, b: f.b, w: f.w }); }
      this.sync(s, null);
    }
  }
  GN.register({
    id: 'mastermind', min: 2, max: 2, soloMax: 1, theme: 'mastermind',
    seatColor: (s, seat) => SEAT[seat],
    chip: (s, seat) => s ? String(s.scores[seat]) + ' ' + (roles(s, s.round).maker === seat ? '🔒' : '🔍') : '',
    myStatus: s => s.phase === 'set' ? 'mmMakeS' : 'mmGuessS',
    hero: () => { const g = new T.Group(); [0, 1, 2, 3].forEach(i => { const p = peg(i); p.position.set((i - 1.5) * .45, 0, 0); g.add(p); }); return [g]; },
    ...rules, ai, View, score,
  });
})();
