/* UNO, classic rules (108 cards, 2 to 10 players). Match the top card by colour, number or symbol, or play a Wild.
   No match: draw one, and play it if it fits. Wild Draw Four only without a card of the current colour (the next
   player may challenge). Say UNO when you're down to one card, or draw 2 if you're caught before the next player
   starts. First player out of cards wins the hand and scores what everyone else still holds; hands go on until
   someone reaches the target (500, as in Mattel's official rules).
   The deck is shuffled from a seed shared by every screen. */
(function () {
  'use strict';
  const T = THREE;

  /* ============ YOUR CARD BACK: change these and save ============
     name      the word printed in the oval (short names look best, up to about 10 letters)
     card      colour of the card
     border    colour of the thin edge around the card
     oval      colour of the oval
     text      colour of the letters
     outline   colour of the outline around the letters
     tilt      how far the oval leans, in degrees (0 = straight, UNO leans about -20)
     Colours can be names ('red', 'black', 'gold') or codes ('#d4202c'). */
  const BACK = {
    name: 'UNO',
    card: '#0b0b0d',
    border: '#ffffff',
    oval: '#d81f2a',
    text: '#ffcc2e',
    outline: '#000000',
    tilt: -20,
  };
  /* ============================================================== */
  const CC = ['#e3202c', '#f6c200', '#11a650', '#1a64d6'], CHEX = [0xe3202c, 0xf6c200, 0x11a650, 0x1a64d6]; // strong, saturated card colours
  const SEAT = ['#ff5c6c', '#ffc94a', '#3ddc97', '#5aa0ff', '#c07bff', '#ff9a4d', '#4fe0e8', '#ff7ac8', '#b6e05a', '#e8e8f0'];
  /* the deck: per colour one 0, two each of 1-9, Skip, Reverse, Draw Two; then 4 Wild and 4 Wild Draw Four */
  const DECK = [];
  for (let c = 0; c < 4; c++) {
    DECK.push({ c, k: 'n', v: 0 });
    for (let v = 1; v <= 9; v++) DECK.push({ c, k: 'n', v }, { c, k: 'n', v });
    for (const k of ['skip', 'rev', 'd2']) DECK.push({ c, k }, { c, k });
  }
  for (let i = 0; i < 4; i++) DECK.push({ c: 4, k: 'w' });
  for (let i = 0; i < 4; i++) DECK.push({ c: 4, k: 'w4' });
  const card = id => DECK[id];
  const points = id => { const d = DECK[id]; return d.k === 'n' ? d.v : d.c === 4 ? 50 : 20; };
  const faceKey = id => { const d = DECK[id]; return d.k === 'n' ? d.c + 'n' + d.v : d.c + d.k; };

  /* seeded random numbers kept inside the game state, so every screen reshuffles the same way */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const nxt = (s, from, k = 1) => ((from + s.dir * k) % s.n + s.n * 2) % s.n;
  function draw(s, seat, k) {
    const got = [];
    for (let i = 0; i < k; i++) {
      if (!s.deck.length) { if (s.disc.length < 2) break; const top = s.disc.pop(); s.deck = shuffle(s, s.disc); s.disc = [top]; s.reshuf = (s.reshuf || 0) + 1; }
      const id = s.deck.pop(); s.hands[seat].push(id); got.push(id);
    }
    return got;
  }
  function playable(s, id) {
    const d = card(id); if (d.c === 4) return true;
    if (d.c === s.color) return true;
    const top = card(s.disc[s.disc.length - 1]);
    return d.k === 'n' ? top.k === 'n' && top.v === d.v : top.k === d.k;
  }
  const hasColor = (s, seat, col) => s.hands[seat].some(id => card(id).c === col);
  /* is this move allowed for this player right now? (checked before anything changes, so no screen ever shows a bad move) */
  function validMove(s, m, seat) {
    if (!m || s.res) return false;
    if (m.t === 'uno' || m.t === 'catch') return rules.anytime(s, m, seat);
    if (seat !== s.turn) return false;
    const ph = s.phase, wildOk = id => card(id).c !== 4 || (m.col >= 0 && m.col <= 3);
    if (ph === 'target') return m.t === 'target' && TARGETS.includes(m.v);
    if (ph === 'hand') return m.t === 'next';
    if (ph === 'color') return m.t === 'col' && m.col >= 0 && m.col <= 3;
    if (ph === 'w4') return m.t === 'take' || m.t === 'chal';
    if (ph === 'drawn') return m.t === 'pass' || (m.t === 'play' && m.c === s.drawn && wildOk(m.c));
    if (m.t === 'draw') return true;
    return m.t === 'play' && s.hands[seat].includes(m.c) && playable(s, m.c) && wildOk(m.c);
  }
  const TARGET = 500, TARGETS = [500, 300, 200, 100]; // official: 500, or any number the players agree on
  const handPts = h => h.reduce((a, id) => a + points(id), 0);
  /* shuffle and deal a fresh hand; the player left of the dealer goes first */
  function deal(s, first) {
    const n = s.n;
    Object.assign(s, { deck: shuffle(s, DECK.map((_, i) => i)), disc: [], hands: Array.from({ length: n }, () => []), turn: first, dir: 1, color: 0, phase: 'play', drawn: null, w4: null, uno: null, first });
    const dealer = (first - 1 + n) % n;
    for (let r = 0; r < 7; r++) for (let k = 1; k <= n; k++) draw(s, (dealer + k) % n, 1);
    let top = s.deck.pop();
    while (card(top).k === 'w4') { s.deck.push(top); shuffle(s, s.deck); top = s.deck.pop(); } // a Wild Draw Four goes back in
    s.disc.push(top);
    const d = card(top); s.color = d.c === 4 ? 0 : d.c; s.last = { t: 'start', k: d.k, hand: s.hand };
    if (d.k === 'd2') { s.last.drew = draw(s, first, 2).length; s.last.victim = first; s.turn = nxt(s, first); }
    else if (d.k === 'skip') { s.last.victim = first; s.turn = nxt(s, first); }
    else if (d.k === 'rev') { s.dir = -1; s.turn = n === 2 ? nxt(s, first) : dealer; }
    else if (d.k === 'w') s.phase = 'color';
    return s;
  }

  const rules = {
    init({ n = 2, first = 0, seed }) {
      // before the first deal the host (seat 0) agrees the winning score with the table
      return { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, last: null, res: null, mv: 0, score: Array(n).fill(0), target: TARGET, hand: 1, round: null, phase: 'target', turn: 0, first, deck: [], disc: [], hands: Array.from({ length: n }, () => []), dir: 1, color: 0, drawn: null, w4: null, uno: null };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      const seat = s.turn, out = [];
      const add = id => { if (card(id).c === 4) for (let col = 0; col < 4; col++) out.push({ t: 'play', c: id, col }); else out.push({ t: 'play', c: id }); };
      if (s.phase === 'target') return TARGETS.map(v => ({ t: 'target', v }));
      if (s.phase === 'hand') return [{ t: 'next' }];
      if (s.phase === 'color') return [0, 1, 2, 3].map(col => ({ t: 'col', col }));
      if (s.phase === 'w4') return [{ t: 'take' }, { t: 'chal' }];
      if (s.phase === 'drawn') { add(s.drawn); out.push({ t: 'pass' }); return out; }
      const seen = new Set();
      for (const id of s.hands[seat]) { const f = faceKey(id); if (!seen.has(f) && playable(s, id)) { seen.add(f); add(id); } }
      out.push({ t: 'draw' });
      return out;
    },
    /* calling UNO and catching someone who didn't can happen out of turn */
    anytime(s, m, seat) {
      if (s.res || !s.uno) return false;
      if (m.t === 'uno') return s.uno.seat === seat;
      if (m.t === 'catch') return s.uno.seat !== seat && s.hands[s.uno.seat].length === 1;
      return false;
    },
    apply(s, m, seat) {
      if (!validMove(s, m, seat)) return s; // a move that isn't allowed right now changes nothing at all
      s = GN.clone(s); s.mv++;
      const L = s.last = { t: m.t, seat };
      if (m.t === 'uno') { if (s.uno && s.uno.seat === seat) { s.uno = null; L.ok = true; } return s; }
      if (m.t === 'catch') { if (s.uno && s.uno.seat !== seat) { L.who = s.uno.seat; L.drew = draw(s, s.uno.seat, 2).length; s.uno = null; } return s; }
      if (m.t === 'target') { if (s.phase !== 'target' || !TARGETS.includes(m.v)) return s; s.target = m.v; deal(s, s.first); s.last.target = m.v; return s; }
      if (m.t === 'next') { if (s.phase !== 'hand') return s; s.hand++; s.round = null; deal(s, (s.first + 1) % s.n); s.mv = s.mv; return s; } // the deal passes left
      if (s.uno) s.uno = null; // the next turn has begun: too late to catch
      if (m.t === 'col') { s.color = m.col; s.phase = 'play'; L.col = m.col; return s; }
      if (m.t === 'draw') {
        const got = draw(s, seat, 1); L.drew = got.length;
        if (got.length && playable(s, got[0])) { s.phase = 'drawn'; s.drawn = got[0]; L.can = true; }
        else s.turn = nxt(s, seat);
        return s;
      }
      if (m.t === 'pass') { s.phase = 'play'; s.drawn = null; s.turn = nxt(s, seat); return s; }
      if (m.t === 'take') { L.drew = draw(s, seat, 4).length; s.w4 = null; s.phase = 'play'; s.turn = nxt(s, seat); return s; }
      if (m.t === 'chal') {
        const w = s.w4; s.w4 = null; s.phase = 'play'; L.by = w.by;
        if (w.illegal) { L.won = true; L.drew = draw(s, w.by, 4).length; } // caught bluffing: the player of the Wild Draw Four draws 4 and the challenger plays on
        else { L.won = false; L.drew = draw(s, seat, 6).length; s.turn = nxt(s, seat); } // the challenge failed: draw 4 plus 2 and lose the turn
        return s;
      }
      if (m.t === 'play') {
        const hand = s.hands[seat], i = hand.indexOf(m.c); if (i < 0) return s;
        const d = card(m.c), prevColor = s.color;
        hand.splice(i, 1); s.disc.push(m.c); s.drawn = null; s.phase = 'play';
        s.color = d.c === 4 ? (m.col | 0) : d.c;
        Object.assign(L, { c: m.c, col: s.color });
        if (hand.length === 1) { if (m.uno) L.uno = true; else s.uno = { seat, mv: s.mv }; }
        const victim = nxt(s, seat);
        if (!hand.length) { // out! a Draw card played last still counts for the next player
          if (d.k === 'd2') L.drew = draw(s, victim, 2).length; else if (d.k === 'w4') L.drew = draw(s, victim, 4).length;
          if (L.drew) L.victim = victim;
          const left = s.hands.map(handPts), pts = left.reduce((a, v, k) => a + (k === seat ? 0 : v), 0);
          s.score[seat] += pts; s.uno = null;
          s.round = { seat, pts, left, hand: s.hand };
          if (s.score[seat] >= s.target) s.res = { winners: [seat], pts: s.score[seat], score: s.score.slice() };
          else { s.phase = 'hand'; s.turn = seat; } // the hand's winner deals the next one in
          return s;
        }
        if (d.k === 'skip') { L.victim = victim; s.turn = nxt(s, seat, 2); }
        else if (d.k === 'rev') { if (s.n === 2) { L.victim = victim; s.turn = seat; } else { s.dir *= -1; s.turn = nxt(s, seat); } }
        else if (d.k === 'd2') { L.victim = victim; L.drew = draw(s, victim, 2).length; s.turn = nxt(s, seat, 2); }
        else if (d.k === 'w4') { s.w4 = { by: seat, illegal: hand.some(id => card(id).c === prevColor) }; s.phase = 'w4'; s.turn = victim; L.victim = victim; }
        else s.turn = victim;
        return s;
      }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function bestColor(hand, rand) { const n = [0, 0, 0, 0]; for (const id of hand) { const c = card(id).c; if (c < 4) n[c] += 1 + (card(id).k !== 'n' ? .3 : 0); } let b = Math.floor(rand() * 4); for (let c = 0; c < 4; c++) if (n[c] > n[b]) b = c; return b; }
  function ai(s, seat, level, rand = Math.random) {
    // [chance to catch someone who forgot UNO, chance to remember to say UNO itself, ...]: computers forget sometimes, so you can catch them
    const P = { easy: [.25, .55, .1], normal: [.6, .72, .2], hard: [.9, .85, .28] }[level] || [.6, .72, .2];
    if (s.uno && s.uno.seat !== seat && s.hands[s.uno.seat].length === 1 && rand() < P[0]) return { t: 'catch' };
    if (s.uno && s.uno.seat === seat) return { t: 'uno' };
    if (s.phase === 'target') return { t: 'target', v: TARGET };
    if (s.phase === 'hand') return { t: 'next' };
    const hand = s.hands[seat];
    if (s.phase === 'color') return { t: 'col', col: bestColor(hand, rand) };
    if (s.phase === 'w4') return { t: rand() < P[2] ? 'chal' : 'take' };
    const callUno = hand.length === 2 && rand() < P[1];
    const nextN = s.hands[nxt(s, seat)].length;
    if (s.phase === 'drawn') {
      const d = card(s.drawn);
      if (d.k === 'w4' && hasColor(s, seat, s.color)) return { t: 'pass' }; // never bluff
      return Object.assign({ t: 'play', c: s.drawn, uno: callUno }, d.c === 4 ? { col: bestColor(hand.filter(x => x !== s.drawn), rand) } : {});
    }
    let opts = hand.filter(id => playable(s, id) && !(card(id).k === 'w4' && hasColor(s, seat, s.color)));
    if (!opts.length) return { t: 'draw' };
    let pick;
    if (level === 'easy') pick = GN.pick(opts, rand);
    else {
      let bv = -1e9;
      for (const id of opts) {
        const d = card(id), rest = hand.filter(x => x !== id);
        let v = d.k === 'n' ? 10 + d.v * (level === 'hard' ? .4 : .1) : d.c === 4 ? (d.k === 'w4' ? 1 : 2) : 8;
        if (d.c < 4) v += rest.filter(x => card(x).c === d.c).length * 1.5; // keep a colour we hold plenty of
        if (nextN <= 2 && (d.k === 'd2' || d.k === 'skip' || d.k === 'w4' || (d.k === 'rev' && s.n === 2))) v += 25; // stop someone about to go out
        if (level === 'hard' && rest.length <= 2 && d.c === 4) v += 6;
        v += rand() * (level === 'hard' ? .5 : 3);
        if (v > bv) { bv = v; pick = id; }
      }
    }
    const d = card(pick);
    return Object.assign({ t: 'play', c: pick, uno: callUno }, d.c === 4 ? { col: bestColor(hand.filter(x => x !== pick), rand) } : {});
  }

  /* ---------------- card art (original design: number cards, action symbols, wilds) ---------------- */
  const CW = .62, CH = .92, CT = .014;
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function glyph(x, d, cx, cy, sz, ink) {
    x.save(); x.translate(cx, cy); x.fillStyle = ink; x.strokeStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    const font = f => `400 ${f}px "Lilita One", Fredoka, sans-serif`;
    if (d.k === 'n') { x.font = font(sz); x.fillText(String(d.v), 0, sz * .05); if (d.v === 6 || d.v === 9) { x.fillRect(-sz * .2, sz * .42, sz * .4, sz * .07); } }
    else if (d.k === 'd2' || d.k === 'w4') { x.font = font(sz * .78); x.fillText(d.k === 'd2' ? '+2' : '+4', 0, sz * .05); }
    else if (d.k === 'skip') { x.lineWidth = sz * .13; x.beginPath(); x.arc(0, 0, sz * .34, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-sz * .24, sz * .24); x.lineTo(sz * .24, -sz * .24); x.stroke(); }
    else if (d.k === 'rev') {
      x.lineWidth = sz * .12; x.lineCap = 'round';
      for (const sg of [1, -1]) {
        x.save(); x.scale(sg, sg); x.beginPath(); x.arc(0, 0, sz * .3, Math.PI * 1.05, Math.PI * 1.85); x.stroke();
        const a = Math.PI * 1.85, px = Math.cos(a) * sz * .3, py = Math.sin(a) * sz * .3;
        x.beginPath(); x.moveTo(px + sz * .14, py - sz * .02); x.lineTo(px - sz * .06, py - sz * .16); x.lineTo(px - sz * .04, py + sz * .12); x.closePath(); x.fill(); x.restore();
      }
    } else if (d.k === 'w') { x.font = font(sz * .5); x.fillText('W', 0, sz * .04); }
    x.restore();
  }
  function wheel(x, cx, cy, r) { for (let q = 0; q < 4; q++) { x.fillStyle = CC[q]; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, -Math.PI / 2 + q * Math.PI / 2, q * Math.PI / 2); x.closePath(); x.fill(); } x.lineWidth = r * .08; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
  /* a number or symbol with a bold black outline, so it stands out on any colour */
  function inked(x, d, cx, cy, sz, ink, line) {
    const o = line || sz * .07;
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; glyph(x, d, cx + Math.cos(a) * o, cy + Math.sin(a) * o, sz, '#111'); }
    glyph(x, d, cx, cy, sz, ink);
  }
  function faceTex(id) {
    const d = card(id);
    return E.tex.canvas('uno4' + faceKey(id), 512, 760, (x) => {
      x.scale(2, 2); const w = 256, h = 380;
      x.fillStyle = '#fbfaf6'; rr(x, 0, 0, w, h, 26); x.fill();
      const base = d.c === 4 ? '#18161e' : CC[d.c];
      x.fillStyle = base; rr(x, 14, 14, w - 28, h - 28, 18); x.fill(); // one solid colour: no shading behind the numbers
      const cx = w / 2, cy = h / 2;
      if (d.c === 4) { wheel(x, cx, cy, 78); if (d.k === 'w4') { x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(cx, cy, 44, 0, 7); x.fill(); inked(x, d, cx, cy + 2, 86, '#fff', 4); } }
      else {
        // the classic tilted white oval, with the number in the card's colour, outlined in black
        x.save(); x.translate(cx, cy); x.rotate(-.5); x.scale(.72, 1.06); x.fillStyle = '#fbfaf6'; x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill(); x.restore();
        inked(x, d, cx, cy, 120, base, 6);
      }
      // corner indexes: white with a black outline
      const ink = '#fff', cd = d.k === 'w' ? { k: 'w' } : d;
      inked(x, cd, 50, 60, 72, ink, 4.5); // big corner numbers: these are what show when cards overlap in your hand
      x.save(); x.translate(w - 50, h - 60); x.rotate(Math.PI); inked(x, cd, 0, 0, 72, ink, 4.5); x.restore();
      if (d.c === 4) { wheel(x, w - 44, 50, 16); x.save(); x.translate(44, h - 50); wheel(x, 0, 0, 16); x.restore(); }
    }, true);
  }
  function shade(hex, p) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + v * p / 100 + (p > 0 ? p : 0)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); }
  function backTex() { // your branded back: see BACK at the top of this file
    const key = 'unoBack-' + JSON.stringify(BACK); // a new look gets a new picture
    return E.tex.canvas(key, 512, 760, (x, w, h) => {
      x.fillStyle = BACK.border; rr(x, 0, 0, w, h, 52); x.fill();
      x.fillStyle = BACK.card; rr(x, 30, 30, w - 60, h - 60, 36); x.fill();
      x.save(); x.translate(w / 2, h / 2); x.rotate((BACK.tilt || 0) * Math.PI / 180);
      const rx = 196, ry = 300; /* the oval, with a soft shadow and a thin ring of the border colour */
      x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 24; x.fillStyle = BACK.oval; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = BACK.border; x.globalAlpha = .9; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, rx - 14, ry - 14, 0, 0, 7); x.stroke(); x.globalAlpha = 1;
      /* the name across the oval: as big as fits, gold-style letters with a thick outline */
      const word = String(BACK.name || '').toUpperCase(); let fs = 170;
      const font = n => `400 ${n}px "Lilita One", Fredoka, sans-serif`;
      x.font = font(fs); while (fs > 40 && x.measureText(word).width > rx * 1.95) { fs -= 4; x.font = font(fs); }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineJoin = 'round'; x.strokeStyle = BACK.outline; x.lineWidth = Math.max(10, fs * .16); x.strokeText(word, 0, 4);
      x.fillStyle = BACK.text; x.fillText(word, 0, 4);
      x.restore();
    }, true);
  }
  let geo = null;
  function G() {
    if (geo) return geo;
    const body = E.roundedBox(CW, CT, CH, .06, .005, 3); body.userData.shared = true;
    const face = new T.PlaneGeometry(CW * .995, CH * .995); face.rotateX(-Math.PI / 2); face.userData.shared = true;
    const back = new T.PlaneGeometry(CW * .995, CH * .995); back.rotateX(Math.PI / 2); back.userData.shared = true;
    return (geo = { body, face, back });
  }
  const matCache = {};
  // toneMapped off so the printed colours stay deep and the numbers stay crisp
  const faceMat = id => matCache[faceKey(id)] || (matCache[faceKey(id)] = new T.MeshBasicMaterial({ map: faceTex(id), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }) /* the printed face always wins over its own card body */);
  let backM = null, edgeM = null;
  function cardMesh(id) {
    const g = new T.Group();
    edgeM = edgeM || E.mat.plastic(0xf6f4ee, { roughness: .4, clearcoat: .3 });
    backM = backM || new T.MeshStandardMaterial({ map: backTex(), roughness: .6, envMapIntensity: .25, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
    const b = new T.Mesh(G().body, edgeM); g.add(b);
    const back = new T.Mesh(G().back, backM); back.position.y = -.0008; g.add(back);
    const f = new T.Mesh(G().face, id == null ? backM : faceMat(id)); f.position.y = CT + .0008; g.add(f);
    g.userData.face = f; g.userData.id = id;
    return g;
  }
  function setFace(g, id) { if (g.userData.id === id) return; g.userData.id = id; g.userData.face.material = id == null ? backM : faceMat(id); }

  /* ---------------- 3D: a felt table, the piles, your fanned hand and everyone else's cards ---------------- */
  const TABLE_Y = .3, HAND_Z = 3.15, HS = 1.7; // your cards are drawn a bit bigger than the ones on the table
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [6.0, 1.3, 6.4], target: [0, .3, .45], margin: .02, maxZoom: 3, shadowSize: 6, key: 2.2, keyPos: [-3, 10, 5] });
      const rim = new T.Mesh(E.ring(0, 4.2, .3, .08, 96), E.mat.wood(E.tex.wood('unot', '#5a2c18', '#2a120a', '#7a4428', 55), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(rim, { cast: false });
      const felt = new T.Mesh(new T.CircleGeometry(3.92, 96), new T.MeshStandardMaterial({ map: E.tex.speckle('unofelt', '#1f6e4a', '#0d3d28', '#3a9a6c', 5), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = TABLE_Y + .012; felt.material.polygonOffset = true; felt.material.polygonOffsetFactor = -1; felt.material.polygonOffsetUnits = -2; felt.receiveShadow = true; st.root.add(felt);
      st.root.add(GN.softRect(10, 10, .7));
      // the colour in play glows round the discard pile; arrows show the direction of play
      this.colorRing = new T.Mesh(new T.RingGeometry(.72, .86, 64), new T.MeshBasicMaterial({ color: E.col(CHEX[0]), transparent: true, opacity: .85, toneMapped: false, depthWrite: false })); this.colorRing.rotation.x = -Math.PI / 2; this.colorRing.position.set(.55, TABLE_Y + .022, -.25); st.root.add(this.colorRing);
      this.dirG = new T.Group(); this.dirG.position.set(0, TABLE_Y + .02, -.25); st.root.add(this.dirG);
      const arrM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false, toneMapped: false });
      for (let i = 0; i < 3; i++) { const a = new T.Mesh(new T.RingGeometry(1.55, 1.68, 40, 1, i * Math.PI * 2 / 3 + .25, Math.PI * 2 / 3 - .7), arrM); a.rotation.x = -Math.PI / 2; this.dirG.add(a); const tip = new T.Mesh(new T.CircleGeometry(.16, 3), arrM); tip.rotation.x = -Math.PI / 2; const ang = i * Math.PI * 2 / 3 + .25 + Math.PI * 2 / 3 - .7; tip.position.set(Math.cos(ang) * 1.615, 0, -Math.sin(ang) * 1.615); tip.rotation.z = ang + Math.PI / 2; tip.userData.ang = ang; this.dirG.add(tip); }
      this.deckG = new T.Group(); this.deckG.position.set(-.6, TABLE_Y, -.25); st.root.add(this.deckG);
      this.discG = new T.Group(); this.discG.position.set(.55, TABLE_Y, -.25); st.root.add(this.discG);
      this.handG = new T.Group(); st.root.add(this.handG);
      this.oppG = new T.Group(); st.root.add(this.oppG);
      this.mine = new Map(); this.opp = []; this.hi = -1; this.cursorOn = false; this.pendWild = null;
      st.onUpdate(() => {
        const { W, H } = E.size(), key = W + 'x' + H + ':' + E.inset.top + ':' + E.inset.bottom; // the screen turned or resized: fit the hand again
        if (this.state && this.sizeKey !== key) { if (this.sizeKey) this.layoutHand(true); this.sizeKey = key; }
        if (this.state) this.dirG.rotation.y += (this.state.dir > 0 ? -1 : 1) * .0025;
        this.colorRing.material.opacity = .7 + Math.sin(E.time * .005) * .15;
      });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    /* where each other player sits round the far side of the table, in turn order from your left */
    oppPos(seat) {
      const s = this.state, me = this.me(), k = ((seat - me) % s.n + s.n) % s.n, m = s.n - 1;
      const a = m === 1 ? Math.PI / 2 : Math.PI * (.93 - .86 * (k - 1) / (m - 1));
      return { x: Math.cos(a) * 2.85, z: -Math.sin(a) * 2.6 - .1, a };
    }
    deckLook() { // a little stack that shrinks as cards are drawn
      const s = this.state, n = Math.max(1, Math.min(14, Math.ceil(s.deck.length / 8)));
      while (this.deckG.children.length > n) this.deckG.remove(this.deckG.children[this.deckG.children.length - 1]);
      while (this.deckG.children.length < n) { const c = cardMesh(null), i = this.deckG.children.length; c.position.set(0, .01 + i * .018, 0); c.rotation.y = (i % 3 - 1) * .02; E.markShadows(c, {}); this.deckG.add(c); }
      this.deckG.visible = s.deck.length > 0;
    }
    discLook() {
      const s = this.state, show = s.disc.slice(-5);
      this.discG.clear();
      show.forEach((id, i) => { const c = cardMesh(id), r = ((id * 37 + s.disc.length - show.length + i) % 13 - 6) * .045; c.position.set(Math.sin(id) * .04, .01 + i * .016, Math.cos(id) * .04); c.rotation.y = r; E.markShadows(c, {}); this.discG.add(c); });
      this.colorRing.material.color.copy(E.col(CHEX[s.color]));
    }
    handOrder() { const h = this.state.hands[this.me()] || []; return h.slice().sort((a, b) => { const A = card(a), B = card(b); return A.c - B.c || ['n', 'skip', 'rev', 'd2', 'w', 'w4'].indexOf(A.k) - ['n', 'skip', 'rev', 'd2', 'w', 'w4'].indexOf(B.k) || (A.v || 0) - (B.v || 0) || a - b; }); }
    /* fan your cards along the near edge; two rows when there are many on a narrow screen */
    /* how wide the table looks at your hand, in the fitted (not zoomed) view: the hand is laid out to fit inside it */
    handWidth() {
      const st = this.stage, v = st.view, g = st.goal || st.computeCam(), { W, H } = E.size(), availH = Math.max(40, H - E.inset.top - E.inset.bottom);
      const el = v.elev * Math.PI / 180, az = v.azim * Math.PI / 180, dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const cam = g.tgt.clone().sub(v.pan || new T.Vector3()).addScaledVector(dir, g.fitDist), p = new T.Vector3(0, TABLE_Y + .62, HAND_Z);
      const depth = p.sub(cam).dot(dir.clone().negate()), fov = (st.camera.userData.fov0 || st.camera.fov) * Math.PI / 360;
      return Math.min(7.2, 2 * depth * Math.tan(fov) * (W / availH) * .9); // a little room at both edges
    }
    handSlots() {
      const ids = this.handOrder(), n = ids.length, width = this.handWidth(), cw = CW * HS;
      /* one row while each card still shows its corner number; otherwise two (or three) rows */
      let rows = 1; while (rows < 3 && Math.ceil(n / rows) > 1 && (width - cw) / (Math.ceil(n / rows) - 1) < cw * .4) rows++;
      const per = Math.ceil(n / rows), sp = Math.min(cw * .9, per > 1 ? (width - cw) / (per - 1) : 0);
      return ids.map((id, i) => { const r = Math.floor(i / per), j = i - r * per, cnt = Math.min(per, n - r * per), x = (j - (cnt - 1) / 2) * sp; return { id, x, z: HAND_Z - r * .75, y: TABLE_Y + .62 + r * .5 + j * .004, rz: -x * .025 }; });
    }
    layoutHand(anim = true, fromDeck = []) {
      const slots = this.handSlots(), keep = new Set(slots.map(s => s.id)), can = this.canPlay();
      for (const [id, g] of this.mine) if (!keep.has(id)) { this.handG.remove(g); this.mine.delete(id); }
      slots.forEach((sl, i) => {
        let g = this.mine.get(sl.id), isNew = false;
        if (!g) { g = cardMesh(sl.id); g.scale.setScalar(HS); E.markShadows(g, {}); this.handG.add(g); this.mine.set(sl.id, g); isNew = true; if (anim) { g.position.copy(this.deckG.position).setY(TABLE_Y + .3); g.rotation.set(0, 0, 0); } }
        const lift = (can.has(sl.id) ? .26 : 0) + (i === this.hi ? .16 : 0); // playable cards stand clearly higher
        /* cards stand tilted towards you: lift along the card's own face (never back into the card behind it),
           and each card sits a hair in front of the one to its left, so neighbours never cut into each other */
        const UP = [.813, -.582], NRM = [.582, .813], step = i * .022;
        const to = { x: sl.x, y: sl.y + lift * UP[0] + step * NRM[0], z: sl.z + lift * UP[1] + step * NRM[1] };
        g.renderOrder = i; g.traverse(m => { m.renderOrder = 20 + i; });
        const tilt = .95; // stand the cards up towards you
        const dim = this.my != null && this.canDim() && !can.has(sl.id);
        g.userData.face.material = sl.id == null ? backM : faceMat(sl.id);
        g.userData.face.visible = true; g.children[0].visible = true;
        this.dim(g, dim);
        if (anim) { const d = isNew ? 80 * fromDeck.indexOf(sl.id) : 0; E.tween(g.position, to, { dur: isNew ? 460 : 240, delay: Math.max(0, d), ease: 'outCubic' }); E.tween(g.rotation, { x: tilt, y: sl.rz, z: 0 }, { dur: isNew ? 460 : 240, delay: Math.max(0, d), ease: 'outCubic' }); }
        else { g.position.set(to.x, to.y, to.z); g.rotation.set(tilt, sl.rz, 0); } /* the fan turns each card flat in its own plane (a roll would tip its edges through the next card) */
      });
    }
    dim(g, on) { const f = g.userData.face; f.material = g.userData.id == null ? backM : faceMat(g.userData.id); } // cards keep their true colours; playable ones are lifted up instead
    canDim() { const s = this.state; return s && !s.res && s.turn === this.me() && (s.phase === 'play' || s.phase === 'drawn'); }
    canPlay() {
      const s = this.state, out = new Set(); if (this.my == null || !s || s.res) return out;
      if (s.phase === 'play') for (const id of s.hands[this.my]) if (playable(s, id)) out.add(id);
      if (s.phase === 'drawn') out.add(s.drawn);
      return out;
    }
    layoutOpps() {
      const s = this.state, me = this.me();
      if (this.opp.length !== s.n) { this.oppG.clear(); this.opp = []; for (let seat = 0; seat < s.n; seat++) { const g = new T.Group(); this.oppG.add(g); this.opp.push({ g, cards: [], label: null }); } }
      for (let seat = 0; seat < s.n; seat++) {
        const o = this.opp[seat]; o.g.visible = seat !== me; if (seat === me) continue;
        const p = this.oppPos(seat), cnt = s.hands[seat].length, show = Math.min(cnt, 12), sc = s.n > 6 ? .62 : .8;
        o.g.position.set(p.x, TABLE_Y + .02, p.z); o.g.rotation.y = p.a - Math.PI / 2;
        while (o.cards.length > show) o.g.remove(o.cards.pop());
        while (o.cards.length < show) { const c = cardMesh(null); c.scale.setScalar(sc); E.markShadows(c, {}); o.g.add(c); o.cards.push(c); }
        o.cards.forEach(c => c.scale.setScalar(sc));
        o.cards.forEach((c, i) => { const x = (i - (show - 1) / 2) * .13 * sc / .8; c.position.set(x, .01 + i * .01, Math.abs(x) * .18); c.rotation.set(0, -x * .5, 0); });
        const nmS = this.ctx.name(seat) || 'P' + (seat + 1);
        if (!o.label || o.label.userData.txt !== cnt + nmS) { if (o.label) o.g.remove(o.label); o.label = this.label(nmS, cnt, SEAT[seat % SEAT.length]); o.label.position.set(0, .75, .7); o.g.add(o.label); o.label.userData.txt = cnt + nmS; }
      }
    }
    label(name, n, col) {
      const tex = E.tex.canvas('unolab' + name + n + col + Math.random(), 340, 96, (x, w, h) => {
        x.fillStyle = 'rgba(14,10,30,.78)'; rr(x, 4, 8, w - 8, h - 16, 36); x.fill();
        x.fillStyle = col; x.beginPath(); x.arc(42, h / 2, 16, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '600 30px Fredoka, sans-serif'; x.textBaseline = 'middle'; x.fillText(name.length > 13 ? name.slice(0, 12) + '…' : name, 68, h / 2 + 1);
        x.font = '400 34px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'right'; x.fillStyle = n === 1 ? '#ffd45c' : '#fff'; x.fillText(String(n), w - 22, h / 2 + 2);
      }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(2.1, .6, 1); sp.renderOrder = 40; return sp;
    }
    seatSpot(seat) { if (seat === this.me()) return new T.Vector3(0, TABLE_Y + .65, HAND_Z); const p = this.oppPos(seat); return new T.Vector3(p.x, TABLE_Y + .3, p.z); }
    async flyToDiscard(id, seat) {
      const from = seat === this.me() && this.mine.get(id) ? this.mine.get(id).position.clone() : this.seatSpot(seat);
      if (this.mine.get(id)) { this.handG.remove(this.mine.get(id)); this.mine.delete(id); }
      const c = cardMesh(id); E.markShadows(c, {}); c.position.copy(from); if (seat === this.me()) { c.scale.setScalar(HS); E.tween(c.scale, { x: 1, y: 1, z: 1 }, { dur: 380, ease: 'outCubic' }); } c.rotation.set(seat === this.me() ? .95 : 0, 0, seat === this.me() ? 0 : Math.PI); this.stage.root.add(c);
      const to = this.discG.position.clone().setY(TABLE_Y + .1 + Math.min(5, this.state.disc.length) * .016);
      const o = { t: 0 }, a = from.clone(), rx = c.rotation.x, rz = c.rotation.z, ry = ((id * 37) % 13 - 6) * .045;
      this.ctx.sfx('slide');
      await E.tween(o, { t: 1 }, { dur: 380, ease: 'outCubic', onUpdate: () => { c.position.lerpVectors(a, to, o.t); c.position.y += Math.sin(o.t * Math.PI) * .7; c.rotation.set(rx * (1 - o.t), ry * o.t, rz * (1 - o.t)); } });
      this.stage.root.remove(c); this.ctx.sfx('clack');
    }
    async flyDraws(seat, k) {
      for (let i = 0; i < k; i++) {
        const c = cardMesh(null); c.position.copy(this.deckG.position).setY(TABLE_Y + .3); this.stage.root.add(c);
        const to = this.seatSpot(seat), a = c.position.clone(), o = { t: 0 };
        this.ctx.sfx('tick');
        E.tween(o, { t: 1 }, { dur: 320, ease: 'inOutCubic', onUpdate: () => { c.position.lerpVectors(a, to, o.t); c.position.y += Math.sin(o.t * Math.PI) * .5; } }).then(() => this.stage.root.remove(c));
        await E.wait(90);
      }
      await E.wait(260);
    }
    async sync(state, ev) {
      const prev = this.state, fresh = !prev || !ev; this.state = state;
      const t = this.ctx.t, L = state.last, me = this.me(), nm = i => this.ctx.name(i);
      if (fresh) {
        this.deckLook(); this.discLook(); this.layoutOpps(); this.layoutHand(false);
        if (L && L.t === 'start' && !ev && prev == null && state.mv === 0) this.startNote(state);
      } else if (L) {
        const before = new Set(prev.hands[me]), got = state.hands[me].filter(id => !before.has(id));
        if (L.t === 'start') { // a new hand: gather the old cards and deal again
          this.hideBoard(); this.ctx.sfx('slide');
          for (const g of this.mine.values()) this.handG.remove(g); this.mine.clear();
          this.deckLook(); this.discLook(); this.layoutOpps(); this.layoutHand(true, this.handOrder());
          this.ctx.toast(L.target ? this.ctx.t('unoPlayTo', L.target) : this.ctx.t('unoHandN', state.hand), 1800); this.startNote(state);
        } else if (L.t === 'play') {
          await this.flyToDiscard(L.c, L.seat); this.discLook(); this.layoutOpps(); this.layoutHand(true);
          const d = card(L.c);
          if (d.c === 4) this.ctx.toast(t('unoColorIs', t('unoColors')[L.col]), 1400);
          if (L.uno) { this.ctx.toast(t('unoSays', nm(L.seat)), 1500); this.ctx.sfx('claim'); }
          if ((d.k === 'skip' || (d.k === 'rev' && state.n === 2)) && L.victim != null) this.ctx.toast(t('unoSkipped', nm(L.victim)), 1400); // nobody is skipped when that card ends the hand
          else if (d.k === 'rev') this.ctx.toast(t('unoReversed'), 1200);
          if (L.drew) { this.ctx.toast(t('unoDraws', nm(L.victim), L.drew), 1500); await this.flyDraws(L.victim, L.drew); }
          if (d.k === 'w4' && state.phase === 'w4' && state.turn === me) this.ctx.sfx('nope');
        } else if (L.t === 'draw' || L.t === 'take' || L.t === 'catch' || L.t === 'chal') {
          const who = L.t === 'catch' ? L.who : L.t === 'chal' ? (L.won ? L.by : L.seat) : L.seat;
          if (L.t === 'catch') { this.ctx.toast(t('unoCaught', nm(L.seat), nm(L.who)), 2000); this.ctx.sfx('capture'); }
          if (L.t === 'chal') { this.ctx.toast(t(L.won ? 'unoChalWon' : 'unoChalLost', nm(L.seat), nm(L.by)), 2600); this.ctx.sfx(L.won ? 'claim' : 'lose'); }
          if (L.drew) await this.flyDraws(who, L.drew);
          this.deckLook(); this.discLook(); this.layoutOpps(); this.layoutHand(true, got);
          if (L.t === 'draw' && L.seat !== me) this.ctx.toast(t('unoDrew', nm(L.seat)), 900);
        } else {
          if (L.t === 'uno' && L.ok) { this.ctx.toast(t('unoSays', nm(L.seat)), 1500); this.ctx.sfx('claim'); }
          if (L.t === 'col') this.ctx.toast(t('unoColorIs', t('unoColors')[L.col]), 1400);
          this.discLook(); this.layoutOpps(); this.layoutHand(true);
        }
        if (state.reshuf !== prev.reshuf) this.ctx.toast(t('unoReshuffle'), 1400);
        this.deckLook();
      }
      if (state.phase === 'target') this.showTarget(state); else if (state.round && (state.phase === 'hand' || state.res)) this.showBoard(state); else this.hideBoard();
      if (state.uno && state.uno.seat !== me && this.ctx.mySeat() != null && !this.ctx.spectator()) this.ctx.event && this.ctx.event('canCatch');
      this.syncHud();
    }
    /* the scoreboard between hands: what each player was left holding, and the running totals */
    showBoard(s) {
      const t = this.ctx.t, r = s.round, me = this.ctx.mySeat(); this.boardBox();
      const order = [...Array(s.n).keys()].sort((a, b) => s.score[b] - s.score[a]);
      const rows = order.map(i => `<tr class="${i === r.seat ? 'won' : ''}"><td><i style="background:${SEAT[i % SEAT.length]}"></i>${esc(this.ctx.name(i) || 'P' + (i + 1))}</td><td>${i === r.seat ? '+' + r.pts : r.left[i] ? '<span>' + t('unoLeft', r.left[i]) + '</span>' : '0'}</td><td><b>${s.score[i]}</b></td></tr>`).join('');
      const over = !!s.res, mine = !over && this.my != null && s.turn === me;
      const foot = over ? `<p class="uno-b-note">${t('unoGameWon', esc(this.ctx.name(r.seat)), s.target)}</p>` : mine ? `<button class="ta go big" data-act="next">${t('unoNextHand')}</button>` : `<p class="uno-b-note">${t('unoNextBy', esc(this.ctx.name(s.turn)))}</p>`;
      this.boardEl.innerHTML = `<div class="uno-b-in"><h3>${t('unoHandOver', r.hand, esc(this.ctx.name(r.seat)))}</h3><p class="uno-b-sub">${t('unoTo', s.target)}</p><table><tr><th></th><th>${t('unoThisHand')}</th><th>${t('unoTotal')}</th></tr>${rows}</table>${foot}</div>`;
      this.boardEl.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
      if (!this.boardShown) { this.boardShown = true; this.ctx.sfx(r.seat === me ? 'win' : 'claim'); }
    }
    /* the host picks the winning score before the first deal */
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.my == null) return; if (b.dataset.act === 'next') this.ctx.onMove({ t: 'next' }); if (b.dataset.act === 'target') this.ctx.onMove({ t: 'target', v: +b.dataset.v }); }); }
      return this.boardEl;
    }
    showTarget(s) {
      const t = this.ctx.t, el = this.boardBox(), mine = this.my != null && s.turn === this.ctx.mySeat();
      const btns = TARGETS.map((v, i) => `<button class="ta ${v === TARGET ? 'go' : ''} ${this.cursorOn && this.hi === i ? 'on' : ''}" data-act="target" data-v="${v}">${v}${v === TARGET ? ' ★' : ''}</button>`).join('');
      el.innerHTML = `<div class="uno-b-in"><h3>${t('unoPlayToQ')}</h3><p class="uno-b-sub">${t('unoTargetSub')}</p>${mine ? `<div class="uno-targets">${btns}</div><p class="uno-b-note">${t('unoOfficial')}</p>` : `<p class="uno-b-note">${t('unoChoosing', esc(this.ctx.name(s.turn)))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideBoard() { this.boardShown = false; if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    startNote(s) {
      const L = s.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      if (L.k === 'd2') this.ctx.toast(t('unoStartD2', nm(L.victim)), 2200);
      else if (L.k === 'skip' && L.victim != null) this.ctx.toast(t('unoSkipped', nm(L.victim)), 2000);
      else if (L.k === 'rev') this.ctx.toast(t('unoReversed'), 1800);
    }
    setTurn(seat) { this.my = seat; this.hi = -1; this.cursorOn = false; this.pendWild = null; if (this.state) { this.layoutHand(true); const st = this.state; if (st.phase === 'target') this.showTarget(st); else if (st.round && st.phase === 'hand') this.showBoard(st); } this.syncHud(); }
    /* the bottom bar: Draw / Keep / colour picker / Challenge, plus UNO! and Catch! at any moment */
    /* a player who reaches one card gets 2 silent seconds to call UNO before anyone can catch them */
    catchOpen() {
      const s = this.state; if (!s || !s.uno || s.uno.seat === this.ctx.mySeat()) return false;
      const key = s.uno.seat + ':' + s.uno.mv;
      if (this.unoKey !== key) { this.unoKey = key; this.unoAt = performance.now(); clearTimeout(this.unoT); this.unoT = setTimeout(() => { if (this.state === s) this.syncHud(); }, 2050); }
      return performance.now() - this.unoAt >= 2000;
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker uno'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; this.act(b.dataset.act, b.dataset.v); });
      }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat(), spec = this.ctx.spectator();
      if (!s || s.res || s.phase === 'hand' || s.phase === 'target' || spec || me == null) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const parts = [], mine = this.my != null;
      if (s.uno && s.uno.seat === me) parts.push(`<button class="ta go big uno-call" data-act="uno">${t('unoCall')}</button>`);
      if (s.uno && s.uno.seat !== me && s.hands[s.uno.seat].length === 1 && this.catchOpen()) parts.push(`<button class="ta go big uno-catch" data-act="catch">${t('unoCatch', esc(this.ctx.name(s.uno.seat)))}</button>`);
      if (mine) {
        if (this.pendWild != null || s.phase === 'color') parts.push(`<p class="hud-note">${t('unoPickColor')}</p><div class="uno-cols">${[0, 1, 2, 3].map(c => `<button class="uno-col ${this.cursorOn && this.hi === c ? 'on' : ''}" data-act="col" data-v="${c}" style="--pc:${CC[c]}" aria-label="${t('unoColors')[c]}"></button>`).join('')}</div>${s.phase === 'color' ? '' : `<div class="tray-act"><button class="ta" data-act="cancel">${t('cancel')}</button></div>`}`);
        else if (s.phase === 'w4') parts.push(`<p class="hud-note">${t('unoW4Q', esc(this.ctx.name(s.w4.by)))}</p><div class="tray-act"><button class="ta" data-act="chal">${t('unoChallenge')}</button><button class="ta go" data-act="take">${t('unoTake4')}</button></div>`);
        else if (s.phase === 'drawn') parts.push(`<p class="hud-note">${t('unoDrawnQ')}</p><div class="tray-act"><button class="ta" data-act="pass">${t('unoKeep')}</button><button class="ta go" data-act="playDrawn">${t('unoPlayIt')}</button></div>`);
        else {
          const two = s.hands[me].length === 2;
          parts.push(`<div class="tray-act"><span class="uno-now" style="--pc:${CC[s.color]}">${t('unoColors')[s.color]}</span><button class="ta ${this.canPlay().size ? '' : 'go'}" data-act="draw">${t('unoDraw')}</button>${two ? `<button class="ta uno-arm ${this.armed ? 'on' : ''}" data-act="arm">${this.armed ? '✓ ' : ''}${t('unoCall')}</button>` : ''}</div>`);
        }
      }
      this.hudEl.hidden = !parts.length; this.hudEl.innerHTML = parts.join('');
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state;
      if (a === 'uno') { this.ctx.onMove({ t: 'uno' }); this.ctx.event && this.ctx.event('uno'); return; }
      if (a === 'catch') { if (!this.catchOpen()) return; this.ctx.onMove({ t: 'catch' }); this.ctx.event && this.ctx.event('catch'); return; }
      if (this.my == null) return;
      if (a === 'arm') { this.armed = !this.armed; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('uno'); this.syncHud(); return; }
      if (a === 'draw') { this.ctx.event && this.ctx.event('draw'); return this.send({ t: 'draw' }); }
      if (a === 'pass') return this.send({ t: 'pass' });
      if (a === 'playDrawn') return this.tryPlay(s.drawn);
      if (a === 'take') return this.send({ t: 'take' });
      if (a === 'chal') return this.send({ t: 'chal' });
      if (a === 'cancel') { this.pendWild = null; this.hi = -1; this.cursorOn = false; this.syncHud(); return; }
      if (a === 'col') { const col = +v; if (s.phase === 'color') return this.send({ t: 'col', col }); const id = this.pendWild; this.pendWild = null; return this.send({ t: 'play', c: id, col }); }
    }
    send(m) {
      if (m.t === 'play' && this.state.hands[this.my].length === 2) { m.uno = !!this.armed; }
      this.armed = false; this.pendWild = null; this.hi = -1; this.cursorOn = false;
      if (m.t === 'play') this.ctx.event && this.ctx.event('play');
      this.ctx.onMove(m);
    }
    tryPlay(id) {
      const s = this.state;
      if (this.my == null || !(s.phase === 'play' || s.phase === 'drawn')) return;
      if (!this.canPlay().has(id)) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t(s.phase === 'drawn' ? 'unoOnlyDrawn' : 'unoNoMatch'), 1400); return; }
      if (card(id).c === 4) { this.pendWild = id; this.hi = -1; this.cursorOn = false; this.ctx.sfx('tick'); this.syncHud(); return; }
      this.send({ t: 'play', c: id });
    }
    hitCard(x, y) {
      const objs = [...this.mine.values()]; const h = E.pick(x, y, objs); if (!h) return null;
      let o = h.object; while (o.parent && !objs.includes(o)) o = o.parent; return o.userData.id;
    }
    pointer(type, x, y) {
      if (this.my == null || !this.state) return;
      if (type === 'move') { const id = this.hitCard(x, y), i = id == null ? -1 : this.handOrder().indexOf(id); if (i !== this.hi && !this.cursorOn) { this.hi = i; this.layoutHand(true); } return; }
      if (type !== 'tap') return;
      if (this.pendWild != null || this.state.phase === 'color') return;
      const id = this.hitCard(x, y);
      if (id != null) return this.tryPlay(id);
      const deck = E.pick(x, y, [this.deckG]); if (deck && this.state.phase === 'play') { this.ctx.event && this.ctx.event('draw'); this.send({ t: 'draw' }); }
    }
    /* keyboard / r1: step through the playable cards, then Draw (or the colours, when choosing) */
    options() {
      const s = this.state;
      if (this.pendWild != null || s.phase === 'color') return [0, 1, 2, 3].map(c => ({ col: c }));
      if (s.phase === 'w4') return [{ act: 'take' }, { act: 'chal' }];
      const ids = this.handOrder().filter(id => this.canPlay().has(id)).map(id => ({ id }));
      return s.phase === 'drawn' ? [...ids, { act: 'pass' }] : [...ids, { act: 'draw' }];
    }
    hwCycle(d) {
      if (this.my == null) return;
      if (this.state && this.state.phase === 'target') { this.cursorOn = true; this.hi = ((this.hi < 0 ? -1 : this.hi) + d + TARGETS.length) % TARGETS.length; this.ctx.sfx('tick'); this.showTarget(this.state); return; } const op = this.options(); if (!op.length) return;
      this.cursorOn = true; this.cur = ((this.cur == null || this.cur < 0 ? -1 : this.cur) + d + op.length) % op.length;
      const o = op[this.cur]; this.ctx.sfx('tick');
      if (o.col != null) { this.hi = o.col; this.syncHud(); return; }
      this.hi = o.id != null ? this.handOrder().indexOf(o.id) : -1; this.layoutHand(true);
      if (o.act) this.ctx.hint && this.ctx.hint(this.ctx.t({ draw: 'unoDraw', pass: 'unoKeep', take: 'unoTake4', chal: 'unoChallenge' }[o.act]));
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      if (this.state && this.state.phase === 'hand') { if (this.my != null) this.ctx.onMove({ t: 'next' }); return; }
      if (this.state && this.state.phase === 'target') { if (this.my != null) this.ctx.onMove({ t: 'target', v: TARGETS[this.cursorOn && this.hi >= 0 ? this.hi : 0] }); return; }
      if (this.my == null) { const s = this.state; if (s && s.uno && (s.uno.seat === this.ctx.mySeat() || this.catchOpen())) this.act(s.uno.seat === this.ctx.mySeat() ? 'uno' : 'catch'); return; }
      const s = this.state; if (s.uno && (s.uno.seat === this.my || this.catchOpen())) return this.act(s.uno.seat === this.my ? 'uno' : 'catch'); // UNO! / Catch! first, then play
      const op = this.options(); if (!this.cursorOn || this.cur == null || this.cur < 0) return this.hwCycle(1);
      const o = op[this.cur % op.length]; this.cur = -1; this.cursorOn = false;
      if (o.col != null) return this.act('col', o.col);
      if (o.id != null) return this.tryPlay(o.id);
      return this.act(o.act);
    }
    hwKey(k) {
      const s = this.state; if (!s) return false;
      if (k === 'u') { if (s.uno && s.uno.seat === this.ctx.mySeat()) this.act('uno'); else if (this.my != null && s.hands[this.my].length === 2) this.act('arm'); return true; }
      if (k === 'c' && s.uno && s.uno.seat !== this.ctx.mySeat()) { this.act('catch'); return true; }
      if (k === 'd' && this.my != null && s.phase === 'play') { this.act('draw'); return true; }
      const n = '1234'.indexOf(k); if (n >= 0 && this.my != null && (this.pendWild != null || s.phase === 'color')) { this.act('col', n); return true; }
      return false;
    }
    win(res) {
      if (!res || !res.winners) return;
      const w = res.winners[0];
      if (w === this.me()) [...this.mine.values()].forEach((g, i) => GN.hop(g, i * 60, .4));
      if (!this.boardEl || this.boardEl.hidden) this.ctx.toast(this.ctx.t('unoGameWon', this.ctx.name(w), this.state ? this.state.target : TARGET), 3200); // the scoreboard already says it
    }
    demo() {
      const s = deal(rules.init({ n: 4, first: 0, seed: 7 }), 0);
      s.hands[0] = [3, 30, 52, 80, 100, 104, 60]; s.disc = [12, 33, 5]; s.color = 0;
      this.sync(s, null);
    }
  }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  GN.register({
    id: 'uno', min: 2, max: 10, soloMax: 5, theme: 'uno',
    aiPace: s => (s.phase === 'hand' ? 5200 : s.uno ? 2300 : 560), // a player down to one card gets 2 quiet seconds to say UNO before a computer can catch them
    // a computer that won the hand waits so everyone can read the scores
    overDelay: () => 4200,
    seatColor: (s, seat) => SEAT[seat % SEAT.length],
    chip: (s, seat) => s ? '🂠 ' + s.hands[seat].length + ' · ★ ' + (s.score ? s.score[seat] : 0) : '',
    myStatus: s => ({ target: 'unoTargetS', hand: 'unoNextS', color: 'unoColorS', w4: 'unoW4S', drawn: 'unoDrawnS' }[s.phase] || 'unoPlayS'),
    hero: () => { const g = new T.Group(); [3, 52, 100, 104].forEach((id, i) => { const c = cardMesh(id); c.rotation.set(-1.25, 0, (i - 1.5) * -.22); c.position.set((i - 1.5) * .3, Math.abs(i - 1.5) * -.05 + .5, i * .02); g.add(c); }); return [g]; },
    ...rules, ai, View, DECK, playable,
  });
})();
