/* Otrio: rings in three sizes on a lacquered walnut board. 2 to 4 players.
   With 2 players each player controls the two colors that sit opposite each other. */
(function () {
  'use strict';
  const T = THREE, L = GN.LINES3;
  const COL = [0xe8323f, 0x2f7cf6, 0x21b874, 0x9c55f2];
  const CSS = ['#e8323f', '#2f7cf6', '#21b874', '#9c55f2'];
  const PAT = []; // every winning pattern as three slots (cell*3 + size)
  for (let c = 0; c < 9; c++) PAT.push([c * 3, c * 3 + 1, c * 3 + 2]);
  for (const ln of L) { for (let z = 0; z < 3; z++) PAT.push(ln.map(c => c * 3 + z)); PAT.push([ln[0] * 3, ln[1] * 3 + 1, ln[2] * 3 + 2]); PAT.push([ln[0] * 3 + 2, ln[1] * 3 + 1, ln[2] * 3]); }

  const seatColors = (n, seat) => n === 2 ? [seat, seat + 2] : [seat];
  const rules = {
    init({ n = 2, first = 0 }) {
      const seats = []; for (let i = 0; i < n; i++) seats.push(seatColors(n, i));
      return { b: Array(27).fill(-1), sup: [0, 1, 2, 3].map(() => [3, 3, 3]), seats, n, turn: first, cnt: 0, res: null, active: seats.flat() };
    },
    turn: s => s.res ? -1 : s.turn,
    legalFor(s, seat) {
      const out = []; if (s.res) return out;
      for (const c of s.seats[seat]) for (let z = 2; z >= 0; z--) if (s.sup[c][z] > 0) for (let i = 0; i < 9; i++) if (s.b[i * 3 + z] < 0) out.push({ c, z, i });
      return out;
    },
    legal: s => rules.legalFor(s, s.turn),
    apply(s, m, seat) {
      s = GN.clone(s); s.b[m.i * 3 + m.z] = m.c; s.sup[m.c][m.z]--; s.cnt++; s.last = m;
      const p = PAT.find(pt => pt.every(k => s.b[k] === m.c));
      if (p) { s.res = { winners: [seat], pattern: p, color: m.c }; return s; }
      // next player who can still move (players with no legal move skip their turn)
      for (let k = 1; k <= s.n; k++) { const t = (seat + k) % s.n; if (rules.legalFor(s, t).length) { s.turn = t; return s; } }
      s.res = { draw: true }; return s;
    },
    result: s => s.res,
  };
  const seatOfColor = (s, c) => s.seats.findIndex(cs => cs.includes(c));
  function winsFor(s, seat) { // moves that win immediately for seat
    const out = [];
    for (const c of s.seats[seat]) for (const pt of PAT) {
      let mine = 0, empty = -1; for (const k of pt) { if (s.b[k] === c) mine++; else if (s.b[k] < 0) empty = k; }
      if (mine === 2 && empty >= 0 && s.sup[c][empty % 3] > 0) out.push({ c, z: empty % 3, i: Math.floor(empty / 3) });
    }
    return out;
  }
  function potential(s, seat) {
    let v = 0;
    for (const c of s.seats[seat]) for (const pt of PAT) {
      let mine = 0, dead = false; for (const k of pt) { const x = s.b[k]; if (x === c) mine++; else if (x >= 0) { dead = true; break; } }
      if (dead) continue;
      const need = pt.filter(k => s.b[k] < 0).every(k => s.sup[c][k % 3] > 0);
      if (!need) continue;
      v += mine === 2 ? 12 : mine === 1 ? 2 : .2;
    }
    return v;
  }
  function ai(s, seat, level, rnd = Math.random) {
    const legal = rules.legal(s); if (!legal.length) return null;
    const win = winsFor(s, seat); if (win.length && (level !== 'easy' || rnd() < .7)) return win[0];
    if (level === 'easy') {
      const nxt = (seat + 1) % s.n, threat = winsFor(s, nxt);
      if (threat.length && rnd() < .4) { const t = threat[0], b = legal.find(m => m.i === t.i && m.z === t.z); if (b) return b; }
      return GN.pick(legal, rnd);
    }
    let best = null, bv = -1e9;
    for (const m of legal) {
      const n = rules.apply(s, m, seat);
      let v = potential(n, seat) * (level === 'hard' ? 1.2 : 1);
      const myWins = winsFor(n, seat); const distinct = new Set(myWins.map(w => w.i * 3 + w.z)).size;
      if (distinct >= 2) v += 60; else if (distinct === 1) v += 14;
      for (let k = 1; k < s.n; k++) {
        const t = (seat + k) % s.n; const w = winsFor(n, t);
        if (w.length) v -= (k === 1 ? 1000 : 400 / k) * Math.min(2, new Set(w.map(x => x.i * 3 + x.z)).size);
        v -= potential(n, t) * (level === 'hard' ? .9 : .6) / k;
      }
      if (m.i === 4) v += 1.5;
      v += rnd() * (level === 'hard' ? .5 : 3);
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }

  /* ---------- 3D ---------- */
  const SP = 1.62, SIZES = [{ ri: 0, ro: .2, h: .26 }, { ri: .31, ro: .45, h: .22 }, { ri: .54, ro: .69, h: .2 }];
  const cellPos = i => new T.Vector3(((i % 3) - 1) * SP, .3, (Math.floor(i / 3) - 1) * SP);
  // storage: color c sits on side c (0 bottom/front, 1 left, 2 top/back, 3 right); 3 wells per side
  const STORE_D = 3.32;
  function storePos(c, k) {
    const a = (k - 1) * SP;
    return [new T.Vector3(a, .3, STORE_D), new T.Vector3(-STORE_D, .3, a), new T.Vector3(-a, .3, -STORE_D), new T.Vector3(STORE_D, .3, -a)][c];
  }
  const geos = [];
  const pieceGeo = z => geos[z] || (geos[z] = Object.assign(E.ring(SIZES[z].ri, SIZES[z].ro, SIZES[z].h, z ? .05 : .07, 72), {}));
  const mats = new Map();
  const pieceMat = c => { if (!mats.has(c)) mats.set(c, E.mat.plastic(COL[c], { roughness: .22, clearcoatRoughness: .05, emissive: COL[c], emissiveIntensity: 0 })); return mats.get(c); };
  function piece(c, z, ghost = false) {
    const m = new T.Mesh(pieceGeo(z), ghost ? Object.assign(pieceMat(c).clone(), { transparent: true, opacity: .45, depthWrite: false }) : pieceMat(c).clone());
    m.position.y = 0; const g = new T.Group(); g.add(m); g.userData = { c, z }; return g;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 62, size: [8.9, .6, 8.9], shadowSize: 6, key: 2.2, keyPos: [-4, 10, 5] });
      const wood = E.tex.wood('walnut', '#6b3a1f', '#2e1608', '#a5653a', 11);
      const boardMat = E.mat.wood(wood, 0xffffff, { roughness: .35, clearcoat: 1, clearcoatRoughness: .12 });
      const base = new T.Mesh(E.roundedBox(8.9, .3, 8.9, 1.0, .1, 5), boardMat); st.add(base);
      st.root.add(GN.softRect(11.6, 11.6, .75));
      // inlaid play area
      const inlay = new T.Mesh(E.roundedBox(5.02, .04, 5.02, .45, .015, 3), E.mat.wood(E.tex.wood('maple', '#d9a66b', '#9a6a3c', '#f0c98f', 5), 0xffffff, { roughness: .3, clearcoat: 1 }));
      inlay.position.y = .29; st.add(inlay, { cast: false });
      const gold = E.mat.metal(0xd8a84a, { roughness: .25 });
      const wellG = new T.TorusGeometry(.74, .035, 12, 72);
      this.cellHits = [];
      for (let i = 0; i < 9; i++) {
        const p = cellPos(i);
        const ring = new T.Mesh(wellG, gold); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, .335, p.z); st.add(ring, { cast: false });
        const well = new T.Mesh(new T.CircleGeometry(.72, 48), E.mat.matte(0x5a3218, { roughness: .6 })); well.rotation.x = -Math.PI / 2; well.position.set(p.x, .332, p.z); well.receiveShadow = true; st.root.add(well);
        const hit = new T.Mesh(new T.CylinderGeometry(.8, .8, .6, 24), new T.MeshBasicMaterial({ visible: false })); hit.position.set(p.x, .4, p.z); hit.userData.cell = i; st.root.add(hit); this.cellHits.push(hit);
      }
      // storage wells around the edge, tinted with each color
      for (let c = 0; c < 4; c++) for (let k = 0; k < 3; k++) {
        const p = storePos(c, k);
        const ring = new T.Mesh(wellG, E.mat.metal(COL[c], { roughness: .3, metalness: .6 })); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, .305, p.z); ring.scale.setScalar(.95); st.add(ring, { cast: false });
      }
      this.placed = new Map(); this.store = []; this.ghost = null; this.hover = -1; this.sel = null; this.cursorOn = false; this.cursorK = 0;
      this.ring = GN.cursorRing(.85); this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => { this.ring.userData.tick(); if (this.winSet) for (const m of this.winSet) m.children[0].material.emissiveIntensity = .3 + Math.sin(E.time * .008) * .25; });
      return st;
    }
    resetStore(s) {
      for (const g of this.store.flat(2)) if (g) this.stage.root.remove(g);
      this.store = [0, 1, 2, 3].map(() => [0, 1, 2].map(() => [null, null, null]));
      for (const c of s.active) for (let z = 0; z < 3; z++) for (let k = 0; k < s.sup[c][z]; k++) {
        const g = piece(c, z); g.position.copy(storePos(c, k)); this.stage.add(g); this.store[c][k][z] = g;
      }
    }
    takeFromStore(c, z) { for (let k = 2; k >= 0; k--) { const g = this.store[c][k][z]; if (g) { this.store[c][k][z] = null; return g; } } return null; }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state;
      if (fresh) { for (const g of this.placed.values()) this.stage.root.remove(g); this.placed.clear(); this.resetStore(state); this.winSet = null; if (this.beam) { this.beam.userData.dispose(); this.beam = null; } this.sel = null; }
      this.clearGhost();
      for (let k = 0; k < 27; k++) {
        const c = state.b[k]; if (c < 0 || this.placed.has(k)) continue;
        const i = Math.floor(k / 3), z = k % 3, to = cellPos(i);
        let g = ev ? this.takeFromStore(c, z) : null;
        if (!g) { g = piece(c, z); g.position.copy(to); this.stage.add(g); this.placed.set(k, g); continue; }
        this.placed.set(k, g);
        // lift from the storage well, glide over and settle with a bounce
        const from = g.position.clone(); this.ctx.sfx('lift');
        await E.tween(g.position, { y: from.y + 1.1 }, { dur: 200, ease: 'outCubic' });
        await E.tween(g.position, { x: to.x, z: to.z }, { dur: 380, ease: 'inOutCubic', onUpdate: (e) => { g.position.y = from.y + 1.1 + Math.sin(e * Math.PI) * .5; } });
        await E.tween(g.position, { y: to.y + z * .012 }, { dur: 300, ease: 'outBounce' });
        this.ctx.sfx('tock'); this.ctx.buzz(10);
        this.stage.particles.emit({ pos: to.clone().setY(.45), count: 14, color: COL[c], color2: 0xffffff, speed: 2.2, size: .14, life: 500, gravity: -2, cone: .5 });
      }
      this.syncPicker();
    }
    /* ---- picker (choose color & size) ---- */
    setTurn(seat) {
      this.my = seat;
      if (seat != null) { const ok = rules.legalFor(this.state, seat); if (!this.sel || !ok.some(m => m.c === this.sel.c && m.z === this.sel.z)) { const same = this.sel && ok.find(m => m.c === this.sel.c); this.sel = same ? { c: same.c, z: same.z } : ok.length ? { c: ok[0].c, z: ok[0].z } : null; }
        const cs = this.state.seats[seat]; if (cs.length > 1 && !this.told) { this.told = true; const cn = this.ctx.t('otColors'); this.ctx.toast(this.ctx.t('otTwo', cn[cs[0]], cn[cs[1]]), 4200); } }
      this.syncPicker(); this.updateGhost();
    }
    syncPicker() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker otrio'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; this.sel = { c: +b.dataset.c, z: +b.dataset.z }; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('size');  this.syncPicker(); this.updateGhost(); }); }
      const s = this.state, seat = this.my;
      if (seat == null || !s || s.res) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      const names = this.ctx.t('sizes');
      const cn = this.ctx.t('otColors');
      this.hudEl.innerHTML = s.seats[seat].map(c => `<div class="pk-row"><span class="pk-name" style="--pc:${CSS[c]}">${cn[c]}</span>${[2, 1, 0].map(z => { const n = s.sup[c][z], on = this.sel && this.sel.c === c && this.sel.z === z, can = n > 0 && s.b.some((v, k) => k % 3 === z && v < 0); return `<button class="pk ${on ? 'on' : ''}" data-c="${c}" data-z="${z}" ${can ? '' : 'disabled'} style="--pc:${CSS[c]}" aria-label="${names[z]} ×${n}"><i class="ot ot${z}"></i><b>${n}</b></button>`; }).join('')}</div>`).join('');
    }
    clearGhost() { if (this.ghost) { this.stage.root.remove(this.ghost); this.ghost = null; } }
    moveAt(i) { // best move for the chosen piece at cell i (falls back to another size that fits)
      const s = this.state; if (this.my == null || !this.sel) return null;
      const ok = rules.legalFor(s, this.my).filter(m => m.i === i);
      return ok.find(m => m.c === this.sel.c && m.z === this.sel.z) || null;
    }
    updateGhost() {
      this.clearGhost(); this.ring.visible = false;
      if (this.my == null || !this.state || this.state.res) return;
      let m = null;
      if (this.cursorOn) { const lg = rules.legal(this.state); m = lg[this.cursorK % Math.max(1, lg.length)] || null; }
      else if (this.hover >= 0) m = this.moveAt(this.hover);
      if (this.cursorOn && m) { this.ring.visible = true; this.ring.position.copy(cellPos(m.i)).setY(.36); }
      if (!m) return;
      this.ghost = piece(m.c, m.z, true); this.ghost.position.copy(cellPos(m.i)).setY(.32); this.stage.root.add(this.ghost);
      this.pending = m;
    }
    pointer(type, x, y) {
      const h = E.pick(x, y, this.cellHits), i = h ? h.object.userData.cell : -1;
      if (type === 'move' || type === 'down') { this.cursorOn = false; if (i !== this.hover) { this.hover = i; this.updateGhost(); } }
      if (type === 'tap' && i >= 0 && this.my != null) { const m = this.moveAt(i); if (m) this.ctx.onMove(m); else { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('otNoFit', this.ctx.t('sizes')[this.sel.z].toLowerCase())); } }
    }
    hwCycle(d) { const lg = rules.legal(this.state); if (!lg.length) return; if (!this.cursorOn) { this.cursorOn = true; this.cursorK = 0; } else this.cursorK = (this.cursorK + d + lg.length) % lg.length; const m = lg[this.cursorK]; this.sel = { c: m.c, z: m.z }; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('size');  this.syncPicker(); this.updateGhost(); }
    hwOk() { if (!this.cursorOn) return this.hwCycle(0); const lg = rules.legal(this.state), m = lg[this.cursorK]; if (m) this.ctx.onMove(m); }
    win(res) {
      if (!res || !res.pattern) return;
      this.winSet = res.pattern.map(k => this.placed.get(k)).filter(Boolean);
      this.winSet.forEach((g, k) => GN.hop(g, k * 120, .7));
      const cells = [...new Set(res.pattern.map(k => Math.floor(k / 3)))];
      if (cells.length > 1) { const a = cellPos(cells[0]).setY(.72), b = cellPos(cells[cells.length - 1]).setY(.72), d = b.clone().sub(a).normalize().multiplyScalar(.6); this.beam = GN.beam(this.stage, a.sub(d), b.add(d), COL[res.color], .08); }
      this.stage.particles.emit({ pos: cellPos(cells[Math.floor(cells.length / 2)]).setY(.8), count: 70, color: COL[res.color], color2: 0xfff2b0, speed: 5, size: .18, life: 1100, gravity: -3 });
    }
    demo() {
      let s = rules.init({ n: 4, first: 0 });
      for (const [c, z, i] of [[0, 2, 4], [1, 1, 0], [2, 0, 4], [3, 2, 2], [0, 1, 8], [1, 2, 6], [2, 1, 1], [3, 0, 5], [0, 0, 2]]) s = rules.apply(s, { c, z, i }, seatOfColor(s, c));
      this.sync(s, null);
    }
  }
  GN.register({
    id: 'otrio', min: 2, max: 4, soloMax: 3, theme: 'otrio',
    seatColor: (s, seat) => { const cs = s ? s.seats[seat] : [seat]; return cs.length > 1 ? `linear-gradient(135deg,${CSS[cs[0]]} 50%,${CSS[cs[1]]} 50%)` : CSS[cs[0]]; },
    colorsCss: CSS,
    hero: () => { const g = new T.Group(); [[2, 2], [1, 0], [0, 1]].forEach(([z, c]) => g.add(piece(c, z))); return [g, piece(3, 2)]; },
    ...rules, ai, View,
  });
})();
