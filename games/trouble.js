/* Trouble (Kohner Bros. / Milton Bradley, now Hasbro): race your four pegs once around the 28-space track and into
   your four FINISH holes. Press the Pop-O-Matic dome to roll the die.
   Classic rules: a 6 brings a peg from HOME to START (or moves 6) and you pop again; you need the exact count to
   fill a FINISH hole. Today's rules (newer boxes): a 1 lets every other player bring a peg out, Double Trouble
   spaces give an extra pop, only one extra pop per turn, and a peg reaching FINISH goes to the deepest open hole.
   Both: you can't land on your own peg; landing on another player's peg sends it back HOME. 2 to 4 players. */
(function () {
  'use strict';
  const T = THREE;
  const COL = [0xe8323f, 0x2f7cf6, 0x21b874, 0xf2c21a], CSS = ['#e8323f', '#2f7cf6', '#21b874', '#f2c21a'];
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    const common = [
      '<b>2 to 4 players</b>, four pegs each. Pegs start in your <b>HOME</b>. Race them clockwise once around the 28-space track and into your four <b>FINISH</b> holes. The first to fill all four wins.',
      '<b>Pop the Pop-O-Matic</b> (tap the dome) to roll the die, then move one peg that many spaces. If no peg can move, the roll is lost.',
      '<b>To leave HOME you need a 6:</b> put a peg on your START space (or move a peg 6). A 6 always earns another pop.',
      '<b>You can\'t land on your own peg.</b> Land on another player\'s peg and it goes back to its HOME. If another peg sits on your START when you bring one out, it goes HOME too. Pegs in FINISH are safe.',
    ];
    const commonES = [
      '<b>De 2 a 4 jugadores</b>, cuatro fichas cada uno. Empiezan en tu <b>CASA</b>. Llévalas en el sentido de las agujas del reloj una vuelta a las 28 casillas y a tus cuatro huecos de <b>META</b>. Gana quien llene los cuatro.',
      '<b>Pulsa el Pop-O-Matic</b> (toca la cúpula) para tirar el dado y mueve una ficha esas casillas. Si ninguna puede moverse, la tirada se pierde.',
      '<b>Para salir de CASA necesitas un 6:</b> pon una ficha en tu SALIDA (o mueve una ficha 6). Un 6 siempre da otra tirada.',
      '<b>No puedes caer sobre tu propia ficha.</b> Si caes sobre la de otro jugador, vuelve a su CASA. Si al sacar una ficha hay otra en tu SALIDA, también vuelve a CASA. Las fichas en la META están a salvo.',
    ];
    const ctlEN = ['<b>Phone:</b> tap the dome (or <b>Pop!</b>) to roll, then tap a glowing peg or its green landing spot. Pinch to zoom, drag to look around.', '<b>Computer:</b> click the dome or press Enter to pop, then click a glowing peg.', '<b>rabbit r1:</b> press the side button to pop, scroll through the possible moves and press again to make one.'];
    const ctlES = ['<b>Móvil:</b> toca la cúpula (o <b>¡Pop!</b>) para tirar y luego una ficha brillante o su casilla verde. Pellizca para hacer zoom y arrastra para mirar.', '<b>Ordenador:</b> haz clic en la cúpula o pulsa Intro para tirar y luego en una ficha brillante.', '<b>rabbit r1:</b> pulsa el botón lateral para tirar, desplázate por los movimientos y pulsa otra vez para hacerlo.'];
    const tutEN = [{ t: 'Tap the dome to pop the die. You need a 6 to bring a peg out.', k: 'Click the dome or press Enter to pop.', r: 'Press the side button to pop.' }, { t: 'Tap a glowing peg to move it. Land on another peg to send it home!', k: 'Click a glowing peg to move it.', r: 'Scroll to a move and press the side button.' }];
    const tutES = [{ t: 'Toca la cúpula para tirar. Necesitas un 6 para sacar una ficha.', k: 'Haz clic en la cúpula o pulsa Intro.', r: 'Pulsa el botón lateral para tirar.' }, { t: 'Toca una ficha brillante para moverla. ¡Cae sobre otra para mandarla a casa!', k: 'Haz clic en una ficha brillante.', r: 'Elige un movimiento y pulsa el botón lateral.' }];
    add('en', {
      names: { trouble: 'Trouble', trouble2: 'Trouble' }, verNames: { trouble: 'Classic rules', trouble2: 'Today\'s rules' },
      tags: { trouble: 'Pop the dome, race your pegs home', trouble2: 'Pop the dome, with Double Trouble spaces' },
      rules: { trouble: common.concat(['<b>Classic rules:</b> every 6 earns another pop. You must roll the <b>exact number</b> to move a peg into a FINISH hole, and you can\'t land on a FINISH hole you already filled.']),
        trouble2: common.concat(['<b>Today\'s rules:</b> rolling a <b>1</b> moves nothing of yours; instead every other player may bring one peg from HOME to START.', 'Landing on a <b>Double Trouble</b> space (the starred spaces) earns another pop, but you get <b>only one extra pop per turn</b>.', 'No exact count is needed: a peg that reaches the FINISH zone goes to the <b>deepest open FINISH hole</b>.']) },
      ctl: { trouble: ctlEN, trouble2: ctlEN }, tut: { trouble: tutEN, trouble2: tutEN },
      tbPop: 'Pop!', tbPick: 'Pick a peg to move', tbPopS: 'Pop the die', tbMoveS: 'Move a peg', tbRolled: (n, d) => `${n} popped a ${d}`, tbNoMove: n => Y(n) ? 'No move this time' : `${n} can't move`,
      tbAgain: n => Y(n) ? 'A 6: pop again!' : `${n} pops again`, tbDT: n => Y(n) ? 'Double Trouble: pop again!' : `${n} lands on Double Trouble`, tbBumped: (a, b) => `${a} sent ${b} back HOME!`, tbOut: n => `${n} brings a peg out`, tbOne: 'A 1: everyone else may bring a peg out', tbFinish: n => `${n} reaches FINISH`, tbHomeN: n => `🏁 ${n}/4`,
    });
    add('es', {
      names: { trouble: 'Trouble', trouble2: 'Trouble' }, verNames: { trouble: 'Reglas clásicas', trouble2: 'Reglas actuales' },
      tags: { trouble: 'Pulsa la cúpula y lleva tus fichas a la meta', trouble2: 'Pulsa la cúpula, con casillas Double Trouble' },
      rules: { trouble: commonES.concat(['<b>Reglas clásicas:</b> cada 6 da otra tirada. Necesitas el <b>número exacto</b> para meter una ficha en un hueco de META, y no puedes caer en un hueco que ya ocupaste.']),
        trouble2: commonES.concat(['<b>Reglas actuales:</b> si sacas un <b>1</b> no mueves; en su lugar cada uno de los demás puede sacar una ficha de CASA a SALIDA.', 'Caer en una casilla <b>Double Trouble</b> (las de estrella) da otra tirada, pero solo hay <b>una tirada extra por turno</b>.', 'No hace falta el número exacto: la ficha que llega a la META va al <b>hueco libre más profundo</b>.']) },
      ctl: { trouble: ctlES, trouble2: ctlES }, tut: { trouble: tutES, trouble2: tutES },
      tbPop: '¡Pop!', tbPick: 'Elige una ficha', tbPopS: 'Tira el dado', tbMoveS: 'Mueve una ficha', tbRolled: (n, d) => `${n} sacó un ${d}`, tbNoMove: n => TU(n) ? 'Esta vez no puedes mover' : `${n} no puede mover`,
      tbAgain: n => TU(n) ? 'Un 6: ¡tira otra vez!' : `${n} tira otra vez`, tbDT: n => TU(n) ? 'Double Trouble: ¡tira otra vez!' : `${n} cae en Double Trouble`, tbBumped: (a, b) => `¡${a} manda a ${b} a CASA!`, tbOut: n => `${n} saca una ficha`, tbOne: 'Un 1: los demás pueden sacar una ficha', tbFinish: n => `${n} llega a la META`, tbHomeN: n => `🏁 ${n}/4`,
    });
  })();

  /* ---------------- rules ---------------- */
  /* a peg's place: -1 HOME, 0..27 on the track counted from its START, 28..31 its FINISH holes (31 deepest) */
  const TRACK = 28, FIN = 28, LAST = 31;
  const startOf = c => 7 * c + 4;                                  /* each colour starts on the 5th space of its side */
  const absOf = (c, rel) => (startOf(c) + rel) % TRACK;
  const DT = new Set([0, 1, 2, 3].map(c => (7 * c + 6) % TRACK)); /* Double Trouble spaces, where two colours meet */
  const modern = s => s.ver === 'trouble2';
  function occ(s) { const m = new Map(); s.p.forEach((ps, seat) => ps.forEach((r, k) => { if (r >= 0 && r < FIN) m.set(absOf(s.cols[seat], r), [seat, k]); })); return m; }
  function movesFor(s, seat) {
    if (s.res || s.phase !== 'move' || seat !== s.turn) return [];
    const d = s.die, c = s.cols[seat], o = occ(s), out = [], mine = s.p[seat];
    if (modern(s) && d === 1) return [];
    mine.forEach((r, k) => {
      if (r === -1) { if (d !== 6) return; const at = o.get(startOf(c)); if (at && at[0] === seat) return; if (out.some(m => m.t === 'out')) return; out.push({ t: 'out', k, to: 0, cap: at || null }); return; }
      let to = r + d;
      if (r >= FIN || to >= FIN) {
        if (modern(s)) { if (r >= FIN) return; /* in FINISH: done moving */ let h = LAST; while (h >= FIN && mine.includes(h)) h--; if (h < FIN) return; to = h; }
        else { if (to > LAST) return; if (mine.some((x, j) => j !== k && x === to)) return; }
        out.push({ t: 'mv', k, to, cap: null }); return;
      }
      const at = o.get(absOf(c, to)); if (at && at[0] === seat) return;
      out.push({ t: 'mv', k, to, cap: at || null });
    });
    return out;
  }
  function endTurn(s, seat, again) {
    if (s.p[seat].every(r => r >= FIN)) { s.res = { winners: [seat] }; s.phase = 'done'; return; }
    s.phase = 'roll'; if (again) { s.extras++; return; } s.turn = (seat + 1) % s.n; s.extras = 0;
  }
  function makeRules(ver) {
    const R = {
      init({ n = 2, first = 0 }) { const cols = n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3]; return { ver, n, cols, p: Array.from({ length: n }, () => [-1, -1, -1, -1]), turn: first % n, phase: 'roll', die: 0, extras: 0, res: null, cnt: 0, last: null }; },
      turn: s => s.res ? -1 : s.turn,
      legal: s => s.phase === 'roll' ? [{ t: 'pop', d: 1 }] : movesFor(s, s.turn),
      apply(s0, m, seat) {
        if (s0.res || seat !== s0.turn) return s0; const s = GN.clone(s0); s.cnt++;
        const canExtra = () => modern(s) ? s.extras < 1 : true;
        if (m.t === 'pop') {
          if (s.phase !== 'roll') return s0; const d = Math.max(1, Math.min(6, m.d | 0)); s.die = d; s.last = { t: 'pop', seat, d, ev: [] };
          if (modern(s) && d === 1) { /* every other player may bring one peg out */
            const o = occ(s); for (let q = 1; q < s.n; q++) { const p = (seat + q) % s.n, k = s.p[p].indexOf(-1); if (k < 0) continue; const at = o.get(startOf(s.cols[p])); if (at && at[0] === p) continue; if (at) { s.p[at[0]][at[1]] = -1; s.last.ev.push({ t: 'cap', seat: p, of: at }); } s.p[p][k] = 0; o.set(startOf(s.cols[p]), [p, k]); s.last.ev.push({ t: 'out', seat: p, k }); }
            endTurn(s, seat, false); s.last.one = true; return s;
          }
          s.phase = 'move';
          if (!movesFor(s, seat).length) { s.last.none = true; endTurn(s, seat, d === 6 && canExtra()); s.last.again = s.phase === 'roll' && s.turn === seat; }
          return s;
        }
        if (s.phase !== 'move') return s0;
        const mv = movesFor(s, seat).find(x => x.t === m.t && x.k === m.k); if (!mv) return s0;
        const from = s.p[seat][mv.k]; s.p[seat][mv.k] = mv.to; if (mv.cap) s.p[mv.cap[0]][mv.cap[1]] = -1;
        const dt = modern(s) && mv.to < FIN && DT.has(absOf(s.cols[seat], mv.to));
        const again = (s.die === 6 || dt) && canExtra();
        s.last = { t: mv.t, seat, k: mv.k, from, to: mv.to, cap: mv.cap, dt, again, fin: mv.to >= FIN && from < FIN };
        endTurn(s, seat, again); return s;
      },
      result: s => s.res,
    };
    return R;
  }
  const RULES = { trouble: makeRules('trouble'), trouble2: makeRules('trouble2') };
  const rulesOf = s => RULES[s && s.ver] || RULES.trouble;

  /* ---------------- computer ---------------- */
  function threat(s, seat, rel) { /* opponents that could land on this track space with one roll */
    if (rel < 0 || rel >= FIN) return 0; const a = absOf(s.cols[seat], rel); let n = 0;
    s.p.forEach((ps, o) => { if (o === seat) return; ps.forEach(r => { if (r < 0 || r >= FIN) return; const b = absOf(s.cols[o], r), gap = (a - b + TRACK) % TRACK; if (gap >= 1 && gap <= 6) n++; }); });
    return n;
  }
  function ai(s, seat, level = 'normal', rnd = Math.random) {
    const wait = 500 + rnd() * 500;
    if (s.phase === 'roll') return { t: 'pop', d: 1 + Math.floor(rnd() * 6), wait };
    const L = movesFor(s, seat); if (!L.length) return null;
    if (level === 'easy' && rnd() < .45) return Object.assign({}, L[Math.floor(rnd() * L.length)], { wait });
    let best = L[0], bv = -1e9;
    for (const m of L) {
      const from = s.p[seat][m.k]; let v = 0;
      if (m.cap) v += 60 + (s.p[m.cap[0]][m.cap[1]]) * 1.5;
      if (m.t === 'out') v += 45;
      if (m.to >= FIN && from < FIN) v += 50;
      v += (m.to - Math.max(0, from)) * 1.2;
      if (level !== 'easy') { v -= threat(s, seat, m.to) * 22; v += threat(s, seat, from) * 16; if (modern(s) && m.to < FIN && DT.has(absOf(s.cols[seat], m.to))) v += 18; }
      v += rnd() * (level === 'hard' ? 1 : 6);
      if (v > bv) { bv = v; best = m; }
    }
    return Object.assign({}, best, { wait });
  }

  /* ---------------- 3D: a glossy board, tapered pegs and the Pop-O-Matic bubble ---------------- */
  const R = 3.15, GAP = 2 * R / 7, TOP = .18, BS = 10.6;
  function trackPos(a) { const side = Math.floor(a / 7), j = a % 7, u = R - (j + .5) * GAP;
    return side === 0 ? new T.Vector3(u, TOP, R) : side === 1 ? new T.Vector3(-R, TOP, u) : side === 2 ? new T.Vector3(-u, TOP, -R) : new T.Vector3(R, TOP, -u); }
  const inward = c => [new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), new T.Vector3(0, 0, 1), new T.Vector3(-1, 0, 0)][c];
  const along = c => [new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), new T.Vector3(0, 0, 1)][c];
  function relPos(c, rel, k) {
    if (rel < 0) { const s = trackPos(startOf(c)), out = inward(c).clone().multiplyScalar(-1), al = along(c); return s.clone().add(out.multiplyScalar(1.05 + (k > 1 ? .5 : 0))).add(al.multiplyScalar(((k % 2) - .5) * .55 + .25)); }
    if (rel >= FIN) { const e = trackPos((startOf(c) + TRACK - 1) % TRACK); return e.clone().add(inward(c).multiplyScalar(.56 + (rel - FIN) * .44)); }
    return trackPos(absOf(c, rel));
  }
  let pegG = null;
  function peg(c) {
    if (!pegG) { const pr = [[0, 0], [.13, 0], [.135, .02], [.12, .05], [.075, .1], [.06, .3], [.075, .36], [.085, .41], [.06, .46], [0, .48]].map(([x, y]) => new T.Vector2(x, y)); pegG = new T.LatheGeometry(pr, 32); pegG.computeVertexNormals(); }
    const m = new T.MeshPhysicalMaterial({ color: [0xb00c1a, 0x0f47c8, 0x078a4c, 0xd89a00][c], envMapIntensity: .7, roughness: .2, clearcoat: 1, clearcoatRoughness: .08, transmission: 0, emissive: COL[c], emissiveIntensity: 0 });
    const g = new T.Group(), b = new T.Mesh(pegG, m); b.castShadow = true; g.add(b); g.userData.mat = m; return g;
  }
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [11, 1.2, 11], target: [0, .2, 0], margin: .03, maxZoom: 3, shadowSize: 7, key: 2.2, keyPos: [-4, 11, 6] });
      st.root.add(GN.softRect(13.5, 13.5, .75));
      /* the board: deep midnight lacquer with jewel-coloured quarters, gold inlay, home pads and finish lanes */
      const FS = BS - .3, cs = ['#ff3b4a', '#3f8cff', '#27d184', '#ffcc22'], csd = ['#3a0610', '#061a44', '#03281a', '#3a2a00'], csm = ['#9a1622', '#1a4aa8', '#0e7a48', '#a87c08'];
      const bt = E.tex.canvas('trboard6', 2048, 2048, (x, w, h) => {
        const mid = w / 2, sc = w / FS, P = v => [mid + v.x * sc, mid + v.z * sc];
        const rr = (X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
        let g = x.createRadialGradient(mid, mid, 60, mid, mid, w * .72); g.addColorStop(0, '#26305a'); g.addColorStop(.55, '#141a36'); g.addColorStop(1, '#070914'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        /* jewel quarters, bright at the rim, fading to the middle */
        [[0, h, w, h], [0, 0, 0, h], [w, 0, 0, 0], [w, h, w, 0]].forEach((p, c) => {
          const ex = (p[0] + p[2]) / 2, ey = (p[1] + p[3]) / 2, q = x.createLinearGradient(ex, ey, mid, mid); q.addColorStop(0, csm[c]); q.addColorStop(.5, csd[c]); q.addColorStop(1, 'rgba(0,0,0,0)');
          x.globalAlpha = .5; x.fillStyle = q; x.beginPath(); x.moveTo(mid, mid); x.lineTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.closePath(); x.fill(); });
        x.globalAlpha = 1;
        /* fine diamond lattice */
        x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = 2; for (let i = -w; i < w * 2; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); }
        /* the diagonals between the quarters, in gold */
        x.strokeStyle = 'rgba(232,190,90,.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(40, 40); x.lineTo(w - 40, h - 40); x.moveTo(w - 40, 40); x.lineTo(40, h - 40); x.stroke();
        /* gold double border */
        x.strokeStyle = '#e8be5a'; x.lineWidth = 12; rr(34, 34, w - 68, h - 68, 70); x.stroke(); x.strokeStyle = 'rgba(232,190,90,.5)'; x.lineWidth = 4; rr(62, 62, w - 124, h - 124, 52); x.stroke();
        /* centre medallion: rays and gold rings behind the bubble */
        for (let i = 0; i < 32; i++) { const an = i * Math.PI / 16; x.fillStyle = i % 2 ? 'rgba(255,214,120,.10)' : 'rgba(255,255,255,.04)'; x.beginPath(); x.moveTo(mid, mid); x.arc(mid, mid, 1.15 * sc, an, an + Math.PI / 16); x.closePath(); x.fill(); }
        x.strokeStyle = '#e8be5a'; x.lineWidth = 8; x.beginPath(); x.arc(mid, mid, 1.08 * sc, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(mid, mid, 1.17 * sc, 0, 7); x.stroke();
        /* the track: a dark groove edged in gold */
        const tw = .62 * sc; x.lineJoin = 'round'; x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = tw; x.strokeRect(mid - R * sc, mid - R * sc, 2 * R * sc, 2 * R * sc);
        x.strokeStyle = '#e8be5a'; x.lineWidth = 5; x.strokeRect(mid - R * sc - tw / 2, mid - R * sc - tw / 2, 2 * R * sc + tw, 2 * R * sc + tw); x.strokeRect(mid - R * sc + tw / 2, mid - R * sc + tw / 2, 2 * R * sc - tw, 2 * R * sc - tw);
        for (let c = 0; c < 4; c++) {
          /* finish lane: a coloured channel from the track into the middle */
          const a0 = P(relPos(c, FIN, 0)), a3 = P(relPos(c, LAST, 0)), e = P(trackPos((startOf(c) + TRACK - 1) % TRACK));
          const lw = .5 * sc, minX = Math.min(e[0], a3[0]) - lw / 2, minY = Math.min(e[1], a3[1]) - lw / 2, W = Math.abs(e[0] - a3[0]) + lw, H = Math.abs(e[1] - a3[1]) + lw;
          let lg = x.createLinearGradient(e[0], e[1], a3[0], a3[1]); lg.addColorStop(0, csd[c]); lg.addColorStop(1, cs[c]); x.fillStyle = lg; rr(minX, minY, W, H, lw / 2); x.fill(); x.strokeStyle = '#e8be5a'; x.lineWidth = 4; x.stroke();
          /* home pad: a rounded jewel tile holding the four waiting pegs */
          const hp = [0, 1, 2, 3].map(k => P(relPos(c, -1, k))), hx = Math.min(...hp.map(p => p[0])) - .38 * sc, hy = Math.min(...hp.map(p => p[1])) - .38 * sc, hW = Math.max(...hp.map(p => p[0])) + .38 * sc - hx, hH = Math.max(...hp.map(p => p[1])) + .38 * sc - hy;
          let hg = x.createRadialGradient(hx + hW / 2, hy + hH / 2, 10, hx + hW / 2, hy + hH / 2, hW); hg.addColorStop(0, cs[c]); hg.addColorStop(1, csd[c]); x.fillStyle = hg; x.shadowColor = cs[c]; x.shadowBlur = 40; rr(hx, hy, hW, hH, .22 * sc); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#e8be5a'; x.lineWidth = 6; x.stroke();
          /* start space: a glowing coloured disc */
          const sp = P(trackPos(startOf(c))); x.shadowColor = cs[c]; x.shadowBlur = 50; x.fillStyle = cs[c]; x.beginPath(); x.arc(sp[0], sp[1], .3 * sc, 0, 7); x.fill(); x.shadowBlur = 0;
        }
        /* Double Trouble stars, glowing gold */
        DT.forEach(a => { const [X, Y] = P(trackPos(a)); x.shadowColor = '#ffd24a'; x.shadowBlur = 36; x.fillStyle = '#ffd24a'; x.beginPath(); for (let i = 0; i < 10; i++) { const r2 = (i % 2 ? .14 : .33) * sc, an = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(X + Math.cos(an) * r2, Y + Math.sin(an) * r2); } x.closePath(); x.fill(); x.shadowBlur = 0; });
      }, true);
      /* a red lacquer lip under a midnight board */
      const lip = new T.Mesh(E.roundedBox(BS + .24, .14, BS + .24, .7, .05, 4), E.mat.plastic(0xb3141f, { roughness: .25, clearcoat: 1 })); lip.position.y = -.02; lip.receiveShadow = true; st.add(lip);
      const board = new T.Mesh(E.roundedBox(BS, .16, BS, .6, .06, 4), [E.mat.plastic(0x10142a, { roughness: .2, clearcoat: 1 })]); board.receiveShadow = true; st.add(board);
      const face = new T.Mesh(new T.PlaneGeometry(FS, FS), new T.MeshPhysicalMaterial({ map: bt, roughness: .28, clearcoat: .9, clearcoatRoughness: .12 })); face.rotation.x = -Math.PI / 2; face.position.y = .161; face.receiveShadow = true; st.root.add(face);
      /* holes: deep wells with polished rims (gold on the track, coloured on START, FINISH and HOME) */
      const holeG = new T.CylinderGeometry(.15, .15, .03, 28), rimG = new T.TorusGeometry(.17, .035, 12, 32), dark = E.mat.plastic(0x05060c, { roughness: .6 });
      const gold = E.mat.metal ? E.mat.metal(0xe0b54e, { roughness: .28 }) : E.mat.plastic(0xe0b54e, { roughness: .25 });
      const rimM = c => c == null ? gold : E.mat.plastic(COL[c], { roughness: .2, clearcoat: 1 });
      const hole = (p, c) => { const h = new T.Mesh(holeG, dark); h.position.copy(p).setY(.165); st.root.add(h); const r = new T.Mesh(rimG, rimM(c)); r.rotation.x = Math.PI / 2; r.position.copy(p).setY(.172); st.root.add(r); };
      for (let a = 0; a < TRACK; a++) { const c = [0, 1, 2, 3].find(c => startOf(c) === a); hole(trackPos(a), c == null ? null : c); }
      for (let c = 0; c < 4; c++) { for (let f = FIN; f <= LAST; f++) hole(relPos(c, f, 0), c); for (let k = 0; k < 4; k++) hole(relPos(c, -1, k), c); }
      /* the Pop-O-Matic: a clear bubble on a red ring, with the die inside (sized to stay clear of the FINISH holes) */
      const base = new T.Mesh(new T.CylinderGeometry(.84, .92, .22, 48), E.mat.plastic(0xc81e2c, { roughness: .25, clearcoat: 1 })); base.position.y = .27; st.add(base); this.popBase = base;
      const ring = new T.Mesh(new T.TorusGeometry(.78, .055, 12, 48), gold); ring.rotation.x = Math.PI / 2; ring.position.y = .38; st.root.add(ring);
      const floor = new T.Mesh(new T.CylinderGeometry(.76, .76, .02, 48), E.mat.plastic(0xffc61a, { roughness: .35 })); floor.position.y = .385; st.root.add(floor);
      this.dome = new T.Mesh(new T.SphereGeometry(.76, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transmission: .92, thickness: .2, transparent: true, opacity: .35, clearcoat: 1, depthWrite: false }));
      this.dome.position.y = .38; this.dome.renderOrder = 5; st.root.add(this.dome);
      this.die = GN.dieMesh(); this.die.scale.setScalar(1.15); this.die.position.set(0, .4, 0); st.root.add(this.die);
      this.pegs = []; this.pads = new T.Group(); st.root.add(this.pads); this.hk = -1; this.cursorOn = false;
      st.onUpdate(() => { for (const m of this.pads.children) m.material.opacity = .45 + Math.sin(E.time * .008) * .2; });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    facing() { const me = this.me(), c = me >= 0 && this.state ? this.state.cols[me] : 0; this.stage.frame({ azim: [0, -90, 180, 90][c] }); }
    place(s) { this.pegs.forEach((ps, seat) => ps.forEach((g, k) => g.position.copy(relPos(s.cols[seat], s.p[seat][k], k)).setY(TOP))); }
    async pop(d) {
      this.ctx.sfx('popomatic'); this.ctx.buzz && this.ctx.buzz(30);
      await E.tween(this.dome.scale, { y: .86 }, { dur: 90 }); E.tween(this.dome.scale, { y: 1 }, { dur: 260, ease: 'outBack' });
      const r = this.die.userData.inner.rotation, [rx, rz] = GN.FACE_UP[d];
      r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      await Promise.all([E.tween(this.die.position, { y: .6 }, { dur: 200, ease: 'outCubic' }).then(() => E.tween(this.die.position, { y: .4 }, { dur: 330, ease: 'outBounce' })), E.tween(r, { x: rx + 4 * Math.PI, y: 0, z: rz + 2 * Math.PI }, { dur: 520, ease: 'outCubic' })]);
      this.ctx.sfx('clack');
    }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state; this.pads.clear(); const t = this.ctx.t, nm = i => this.ctx.name(i);
      if (fresh || !this.pegs.length) {
        this.pegs.forEach(ps => ps.forEach(g => this.stage.root.remove(g)));
        this.pegs = state.p.map((ps, seat) => ps.map(() => { const g = peg(state.cols[seat]); this.stage.root.add(g); return g; }));
        this.place(state); this.facing();
        if (state.die) { const [rx, rz] = GN.FACE_UP[state.die]; this.die.userData.inner.rotation.set(rx, 0, rz); }
      } else {
        const L = state.last;
        if (L && L.t === 'pop') {
          await this.pop(L.d); this.ctx.toast(t('tbRolled', nm(L.seat), L.d), 1000);
          if (L.one) { this.ctx.toast(t('tbOne'), 1600); for (const e of L.ev) { if (e.t === 'cap') { const g = this.pegs[e.of[0]][e.of[1]]; await this.hopTo(g, relPos(state.cols[e.of[0]], -1, e.of[1])); } else { const g = this.pegs[e.seat][e.k]; this.ctx.toast(t('tbOut', nm(e.seat)), 900); await this.hopTo(g, relPos(state.cols[e.seat], 0, e.k)); } } }
          if (L.none) { await E.wait(400); this.ctx.toast(t('tbNoMove', nm(L.seat)), 1200); if (L.again) this.ctx.toast(t('tbAgain', nm(L.seat)), 1200); }
        } else if (L) {
          const c = state.cols[L.seat], g = this.pegs[L.seat][L.k];
          if (L.t === 'out') await this.hopTo(g, relPos(c, 0, L.k));
          else { const path = []; const fin = L.to >= FIN; const end = fin && L.from < FIN ? FIN - 1 : L.to; for (let r = L.from + 1; r <= Math.min(end, L.to); r++) path.push(r); if (fin) path.push(L.to); for (const r of path) await this.hopTo(g, relPos(c, r, L.k), 130, .35); }
          this.ctx.sfx('clack');
          if (L.cap) { this.ctx.sfx('capture'); this.ctx.toast(t('tbBumped', nm(L.seat), nm(L.cap[0])), 1600); const v = this.pegs[L.cap[0]][L.cap[1]]; this.stage.particles && this.stage.particles.emit({ pos: v.position.clone().setY(TOP + .3), count: 36, color: COL[state.cols[L.cap[0]]], color2: 0xffffff, speed: 3, size: .14, life: 800, gravity: -6 }); await this.hopTo(v, relPos(state.cols[L.cap[0]], -1, L.cap[1]), 520, 1.2); }
          if (L.fin) { this.ctx.sfx('claim'); this.ctx.toast(t('tbFinish', nm(L.seat)), 1200); }
          if (L.dt) this.ctx.toast(t('tbDT', nm(L.seat)), 1400); else if (L.again) this.ctx.toast(t('tbAgain', nm(L.seat)), 1200);
        }
        this.place(state);
      }
      this.syncHud();
    }
    async hopTo(g, to, dur = 260, hgt = .7) { const from = g.position.clone(), o = { t: 0 }; await E.tween(o, { t: 1 }, { dur, ease: 'inOutSine', onUpdate: () => { g.position.lerpVectors(from, to, o.t); g.position.y = TOP + Math.sin(o.t * Math.PI) * hgt; } }); }
    setTurn(seat) { this.my = seat; this.hk = -1; this.cursorOn = false; this.showPads(); this.syncHud(); }
    legal() { const s = this.state; return this.my == null || !s || s.turn !== this.my ? [] : movesFor(s, this.my); }
    showPads() {
      this.pads.clear(); this.pegs.forEach(ps => ps.forEach(g => GN.setTint(g, 0xffd34d, 0)));
      const L = this.legal(); if (!L.length) return; const c = this.state.cols[this.my];
      const list = this.cursorOn && this.hk >= 0 ? [L[this.hk % L.length]] : L;
      list.forEach(m => { GN.setTint(this.pegs[this.my][m.k], 0xffd34d, this.cursorOn ? .55 : .35); const p = relPos(c, m.to, m.k), pd = new T.Mesh(new T.CircleGeometry(.2, 24), new T.MeshBasicMaterial({ color: 0x34d27a, transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); pd.rotation.x = -Math.PI / 2; pd.position.copy(p).setY(TOP + .02); pd.userData.m = m; this.pads.add(pd); });
    }
    syncHud() {
      if (!this.ctx.hud) return; const s = this.state, t = this.ctx.t;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.act === 'pop') this.doPop(); }); }
      if (this.my == null || !s || s.res || s.turn !== this.my) { this.hudEl.hidden = true; this.showPads(); return; }
      this.hudEl.hidden = false; this.showPads();
      this.hudEl.innerHTML = s.phase === 'roll' ? `<div class="tray-act"><button class="ta go big" data-act="pop">🫧 ${t('tbPop')}</button></div>` : `<p class="hud-note">${t('tbPick')} · <b>${s.die}</b></p>`;
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    doPop() { if (this.my == null || !this.state || this.state.phase !== 'roll' || this.state.turn !== this.my || this.popping) return; this.popping = true; setTimeout(() => { this.popping = false; }, 700); this.ctx.event && this.ctx.event('pop'); this.ctx.onMove({ t: 'pop', d: 1 + Math.floor(Math.random() * 6) }); }
    pickPeg(k) { const m = this.legal().find(x => x.k === k); if (!m) { this.ctx.sfx('nope'); return; } this.ctx.event && this.ctx.event('move'); this.ctx.onMove({ t: m.t, k: m.k }); }
    pointer(type, x, y) {
      if (type === 'move') { const on = this.my != null && this.state && this.state.phase === 'roll' && this.state.turn === this.my && !!E.pick(x, y, [this.dome, this.die, this.popBase]); document.body.style.cursor = on ? 'pointer' : ''; if (on !== this.domeHot) { this.domeHot = on; E.tween(this.dome.scale, { x: on ? 1.04 : 1, z: on ? 1.04 : 1 }, { dur: 150 }); } return; }
      if (type !== 'tap' || this.my == null || !this.state) return;
      if (this.state.phase === 'roll') { /* press the bubble in the middle (or anywhere close to it) to pop the die */ const p = E.rayPlane(x, y, .4); if (E.pick(x, y, [this.dome, this.die, this.popBase]) || (p && Math.hypot(p.x, p.z) < 1.0)) this.doPop(); return; }
      const hp = E.pick(x, y, this.pads.children); if (hp) return this.pickPeg(hp.object.userData.m.k);
      const pegs = this.pegs[this.my]; const h = E.pick(x, y, pegs); if (h) { let o = h.object; while (o.parent && !pegs.includes(o)) o = o.parent; const k = pegs.indexOf(o); if (k >= 0) return this.pickPeg(k); }
      const p = E.rayPlane(x, y, TOP); if (!p) return; let bk = -1, bd = .35; pegs.forEach((g, k) => { const d = Math.hypot(g.position.x - p.x, g.position.z - p.z); if (d < bd) { bd = d; bk = k; } }); if (bk >= 0) this.pickPeg(bk);
    }
    hwCycle(d) { if (!this.state || this.state.phase === 'roll') return; const L = this.legal(); if (!L.length) return; this.cursorOn = true; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + L.length) % L.length; this.ctx.sfx('tick'); this.showPads(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.my == null || !this.state) return; if (this.state.phase === 'roll') return this.doPop(); const L = this.legal(); if (!L.length) return; if (!this.cursorOn || this.hk < 0) { if (L.length === 1) return this.pickPeg(L[0].k); return this.hwCycle(1); } const m = L[this.hk % L.length]; this.hk = -1; this.cursorOn = false; this.pickPeg(m.k); }
    hwKey(k) { if (k === ' ' || k === 'Enter') { this.hwOk(); return true; } return false; }
    win(res) { if (res && res.winners) this.pegs[res.winners[0]].forEach((g, k) => GN.hop && GN.hop(g, k * 90, .6)); }
    demo() { const s = RULES.trouble.init({ n: 4, first: 0 }); s.p = [[3, 12, -1, 29], [8, -1, -1, 30], [-1, 20, 2, -1], [5, -1, -1, 28]]; s.die = 6; this.sync(s, null); }
  }
  const common = {
    min: 2, max: 4, soloMax: 3, theme: 'trouble', aiPace: 420, family: 'trouble',
    seatColor: (s, seat) => CSS[s ? s.cols[seat] : [0, 2, 1, 3][seat]],
    chip: (s, seat) => s ? '🏁' + s.p[seat].filter(r => r >= FIN).length : '',
    myStatus: s => s.phase === 'roll' ? 'tbPopS' : 'tbMoveS',
    hero: () => { const g = new T.Group(); const d = GN.dieMesh(); d.rotation.set(.3, .5, .2); g.add(d); [0, 1, 3].forEach((c, i) => { const p = peg(c); p.position.set(.45 + i * .3, 0, .1 + (i % 2) * .25); g.add(p); }); return [g]; },
    ai, View, _test: { movesFor, startOf, absOf, DT, FIN },
  };
  GN.register(Object.assign({ id: 'trouble' }, common, RULES.trouble));
  GN.register(Object.assign({ id: 'trouble2' }, common, RULES.trouble2));
})();
