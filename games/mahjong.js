/* Hong Kong Mahjong (Cantonese, "old style"). 144 tiles: three suits (dots, bamboo, characters) 1-9 x4, winds and
   dragons x4, and 8 bonus tiles (4 flowers, 4 seasons). Four players, 13 tiles each; East (the dealer) starts with 14.
   Draw, then discard. Claim a discard for a pung or kong (anyone), a chow (only from the player on your left) or to win;
   a win beats a pung or kong, which beats a chow, and if two can win the next in turn takes it. Concealed and added
   kongs draw a replacement; an added kong can be robbed by a player who wins on it. Bonus tiles are set aside and
   replaced. A winning hand is four sets and a pair (or Thirteen Orphans) worth at least the table minimum in faan
   (3 is usual; bonus tiles don't count towards it). The limit is 13 faan. The dealer stays on after winning or a
   drawn hand. Sources: Wikipedia "Hong Kong mahjong scoring rules", sloperama.com (HK Old Style), Mahjong Council of HK. */
(function () {
  'use strict';
  const T = THREE;
  /* ---------------- tiles ----------------
     kinds 0-8 dots 1-9, 9-17 bamboo 1-9, 18-26 characters 1-9, 27-30 East South West North, 31-33 red green white dragon,
     34-37 flowers 1-4, 38-41 seasons 1-4. Tile ids 0-135 are kind*4+copy, 136-143 the bonus tiles. */
  const kindOf = id => id < 136 ? id >> 2 : 34 + (id - 136);
  const isBonus = k => k >= 34, isHonor = k => k >= 27 && k < 34, isWind = k => k >= 27 && k <= 30, isDragon = k => k >= 31 && k <= 33;
  const suitOf = k => k < 27 ? Math.floor(k / 9) : -1, rankOf = k => k < 27 ? k % 9 + 1 : 0;
  const isTerm = k => k < 27 && (k % 9 === 0 || k % 9 === 8), isTermHon = k => isTerm(k) || isHonor(k);
  const ORPHANS = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  const MIN_CHOICES = [3, 1, 0], LENGTHS = ['east', 'full'];
  const HALF_SPICY = [1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384]; // base points by faan (Hong Kong "half spicy")
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const counts = ids => { const c = Array(34).fill(0); for (const id of ids) { const k = kindOf(id); if (k < 34) c[k]++; } return c; };
  const seatWind = (s, seat) => (seat - s.dealer + 4) % 4; // 0 East ... 3 North

  /* ---------------- hand analysis ---------------- */
  /* every way to split concealed tile counts into sets and exactly one pair */
  function decompose(c) {
    const out = [], sets = [];
    const rec = (pair) => {
      let i = 0; while (i < 34 && !c[i]) i++;
      if (i === 34) { if (pair >= 0) out.push({ pair, sets: sets.slice() }); return; }
      if (c[i] >= 3) { c[i] -= 3; sets.push({ t: 'pung', k: i }); rec(pair); sets.pop(); c[i] += 3; }
      if (i < 27 && i % 9 <= 6 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; sets.push({ t: 'chow', k: i }); rec(pair); sets.pop(); c[i]++; c[i + 1]++; c[i + 2]++; }
      if (pair < 0 && c[i] >= 2) { c[i] -= 2; rec(i); c[i] += 2; }
    };
    rec(-1); return out;
  }
  const thirteen = c => ORPHANS.every(k => c[k] >= 1) && ORPHANS.some(k => c[k] === 2) && c.reduce((a, v) => a + v, 0) === 14;
  /* faan for one arrangement; ctx: { seat, s, self, rob, last, rep, heaven, earth } */
  function scoreArrangement(s, seat, melds, dec, ctx, flowers) {
    const all = melds.map(m => ({ t: m.t === 'chow' ? 'chow' : 'pung', k: m.k, open: m.open, kong: m.t === 'kong' })).concat(dec.sets.map(x => ({ t: x.t, k: x.k, open: false, kong: false })));
    if (ctx.winDiscard != null && dec.claimSet != null) all[melds.length + dec.claimSet].open = true; // the set finished by a claimed discard counts as exposed
    const items = [], kinds = [dec.pair]; for (const m of all) { kinds.push(m.k); if (m.t === 'chow') kinds.push(m.k + 1, m.k + 2); }
    const suits = new Set(kinds.filter(k => k < 27).map(suitOf)), honors = kinds.some(isHonor);
    const pungs = all.filter(m => m.t === 'pung'), chows = all.filter(m => m.t === 'chow');
    const sw = 27 + seatWind(s, seat), pw = 27 + s.round, concealed = melds.every(m => !m.open);
    const dragonP = pungs.filter(m => isDragon(m.k)).length, windP = pungs.filter(m => isWind(m.k)).length;
    /* limit hands */
    const lim = [];
    if (kinds.every(isHonor)) lim.push(['allHonors', 10]);
    if (kinds.every(isTerm)) lim.push(['orphans', 10]);
    if (pungs.length === 4 && all.every(m => !m.open)) lim.push(['selfTriplets', 10]);
    if (windP === 4) lim.push(['greatWinds', 13]);
    if (all.filter(m => m.kong).length === 4) lim.push(['allKongs', 13]);
    if (ctx.heaven) lim.push(['heavenly', 13]); if (ctx.earth) lim.push(['earthly', 13]);
    if (concealed && melds.length === 0 && suits.size === 1 && !honors) { // nine gates: 1112345678999 plus one
      const c = Array(9).fill(0), cc = ctx.conc; const su = [...suits][0]; for (let r = 0; r < 9; r++) c[r] = cc[su * 9 + r];
      const need = [3, 1, 1, 1, 1, 1, 1, 1, 3]; if (c.every((v, r) => v >= need[r])) lim.push(['nineGates', 10]);
    }
    if (lim.length) { const best = lim.reduce((a, b) => b[1] > a[1] ? b : a); return { faan: Math.min(13, best[1]), core: Math.min(13, best[1]), items: [best], limit: true }; }
    if (chows.length === 4) items.push(['common', 1]);
    if (pungs.length === 4) items.push(['triplets', 3]);
    if (suits.size === 1 && honors) items.push(['mixedSuit', 3]);
    if (suits.size === 1 && !honors) items.push(['pureSuit', 7]);
    if (kinds.every(isTermHon) && honors && kinds.some(isTerm)) items.push(['mixedOrphans', 1]);
    if (dragonP === 3) items.push(['greatDragons', 5]); else if (dragonP === 2 && isDragon(dec.pair)) items.push(['smallDragons', 3]);
    if (windP === 3 && isWind(dec.pair)) items.push(['smallWinds', 6]);
    for (const m of pungs) { if (isDragon(m.k)) items.push(['dragon', 1]); if (m.k === sw) items.push(['seatWind', 1]); if (m.k === pw) items.push(['roundWind', 1]); }
    if (ctx.self) items.push(['selfDraw', 1]);
    if (concealed) items.push(['concealed', 1]);
    if (ctx.rob) items.push(['robKong', 1]); if (ctx.last) items.push(['lastTile', 1]); if (ctx.rep) items.push(['kongWin', 1]);
    const core = items.reduce((a, x) => a + x[1], 0);
    /* bonus tiles: extra faan that never count towards the minimum */
    const fk = flowers.map(kindOf), bonus = [], my = seatWind(s, seat);
    if (!fk.length) bonus.push(['noFlowers', 1]);
    if (fk.includes(34 + my)) bonus.push(['ownFlower', 1]); if (fk.includes(38 + my)) bonus.push(['ownSeason', 1]);
    if ([34, 35, 36, 37].every(k => fk.includes(k))) bonus.push(['allFlowers', 2]); if ([38, 39, 40, 41].every(k => fk.includes(k))) bonus.push(['allSeasons', 2]);
    const faan = Math.min(13, core + bonus.reduce((a, x) => a + x[1], 0));
    return { faan, core, items: items.concat(bonus), limit: false };
  }
  /* the best score for a seat holding these concealed tiles (14 including the winning tile), or null if not a win */
  function evalWin(s, seat, conc, ctx) {
    const c = counts(conc), melds = s.melds[seat], flowers = s.flowers[seat];
    if (melds.length === 0 && thirteen(c)) return { faan: 13, core: 13, items: [['thirteen', 13]], limit: true };
    let best = null; const wk = ctx.winKind;
    for (const dec of decompose(c.slice())) {
      if (dec.sets.length + melds.length !== 4) continue;
      /* when winning on a discard, the set that used the discard counts as exposed (try each set that could have) */
      const cands = ctx.winDiscard != null ? dec.sets.map((x, i) => (x.t === 'pung' ? x.k === wk : wk >= x.k && wk <= x.k + 2) ? i : -1).filter(i => i >= 0).concat(dec.pair === wk ? [null] : []) : [null];
      for (const cs of cands) { const r = scoreArrangement(s, seat, melds, Object.assign({}, dec, { claimSet: cs }), Object.assign({ conc: c }, ctx), flowers); if (!best || r.faan > best.faan || (r.faan === best.faan && r.core > best.core)) best = r; }
    }
    return best;
  }
  const meetsMin = (s, r) => r && (r.limit || r.core >= s.min);
  function canWinOn(s, seat, id, ctx = {}) { const conc = s.hands[seat].concat([id]); const r = evalWin(s, seat, conc, Object.assign({ winKind: kindOf(id), winDiscard: id }, ctx)); return meetsMin(s, r) ? r : null; }
  function canSelfWin(s, seat) { const r = evalWin(s, seat, s.hands[seat], { self: true, winKind: kindOf(s.lastDraw), rep: s.afterKong, last: s.wall.length === 0, heaven: s.first && seat === s.dealer }); return meetsMin(s, r) ? r : null; }

  /* ---------------- shanten (tiles away from ready) ---------------- */
  function shanten(c, done) {
    let best = 8; const memo = new Map();
    const rec = (i, sets, part, pair) => {
      while (i < 34 && !c[i]) i++;
      if (i >= 34) { const p = Math.min(part, 4 - sets - done); const v = 8 - 2 * (sets + done) - p - pair; if (v < best) best = v; return; }
      const key = c.join('') + i + ':' + sets + part + pair; if (memo.has(key)) return; memo.set(key, 1);
      if (c[i] >= 3) { c[i] -= 3; rec(i, sets + 1, part, pair); c[i] += 3; }
      if (i < 27 && i % 9 <= 6 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; rec(i, sets + 1, part, pair); c[i]++; c[i + 1]++; c[i + 2]++; }
      if (c[i] >= 2) { c[i] -= 2; if (!pair) rec(i, sets, part, 1); rec(i, sets, part + 1, pair); c[i] += 2; }
      if (i < 27 && i % 9 <= 7 && c[i + 1]) { c[i]--; c[i + 1]--; rec(i, sets, part + 1, pair); c[i]++; c[i + 1]++; }
      if (i < 27 && i % 9 <= 6 && c[i + 2]) { c[i]--; c[i + 2]--; rec(i, sets, part + 1, pair); c[i]++; c[i + 2]++; }
      const keep = c[i]; c[i] = 0; rec(i + 1, sets, part, pair); c[i] = keep;
    };
    rec(0, 0, 0, 0); return best;
  }
  /* how good a hand is for the computer: the best of several plans that can reach the minimum */
  function handValue(s, seat, c, done, level) {
    const sw = 27 + seatWind(s, seat), pw = 27 + s.round, melds = s.melds[seat];
    const valueK = k => isDragon(k) || k === sw || k === pw;
    let freeF = 0; for (let k = 27; k < 34; k++) if (valueK(k)) { if (c[k] >= 3) freeF += 1 + (k === sw && k === pw ? 1 : 0); else if (c[k] === 2) freeF += .75; }
    for (const m of melds) if (m.t !== 'chow' && valueK(m.k)) freeF += 1;
    const open = melds.some(m => m.open); freeF += open ? .3 : 1.1; // self-draw / concealed are likely extra faan
    const plans = [{ v: freeF, c }];
    if (level !== 'easy') {
      for (let su = 0; su < 3; su++) {
        if (melds.some(m => m.k < 27 && suitOf(m.k) !== su)) continue;
        const cm = c.slice(); for (let k = 0; k < 27; k++) if (suitOf(k) !== su) cm[k] = 0;
        plans.push({ v: 3 + freeF * .6, c: cm });
        if (!melds.some(m => isHonor(m.k))) { const cp = cm.slice(); for (let k = 27; k < 34; k++) cp[k] = 0; plans.push({ v: 7, c: cp }); }
      }
      if (!melds.some(m => m.t === 'chow')) { let p3 = 0, p2 = 0; for (let k = 0; k < 34; k++) { if (c[k] >= 3) p3++; else if (c[k] === 2) p2++; } plans.push({ v: 3 + freeF * .7, sh: Math.max(-1, 8 - 2 * (p3 + done) - Math.min(p2, 5 - p3 - done)) }); }
    }
    let best = -1e9;
    for (const p of plans) { const sh = p.sh != null ? p.sh : shanten(p.c.slice(), done); const short = Math.max(0, s.min - p.v); const val = -(sh + short * 1.5) * 10 + Math.min(p.v, 8) * .8; /* a hand that cannot reach the minimum is worth nothing: each missing faan counts like extra tiles to find */ if (val > best) best = val; }
    return best;
  }
  /* rough usefulness of a single tile, to break ties between discards */
  function tileUse(c, k) {
    if (isHonor(k)) return c[k] >= 2 ? 6 : 0;
    let u = c[k] >= 2 ? 4 : 0; const r = k % 9;
    if (r >= 1 && c[k - 1]) u += 3; if (r <= 7 && c[k + 1]) u += 3; if (r >= 2 && c[k - 2]) u += 1.5; if (r <= 6 && c[k + 2]) u += 1.5;
    return u + (isTerm(k) ? 0 : 1);
  }

  /* ---------------- the table ---------------- */
  function draw(s, seat, back) {
    for (;;) {
      if (!s.wall.length) return null;
      const id = back ? s.wall.pop() : s.wall.shift(); if (back) s.back++; else s.front++;
      if (isBonus(kindOf(id))) { s.flowers[seat].push(id); s.events.push({ t: 'flower', seat, id }); back = true; continue; } // a bonus tile: set it aside and draw a replacement from the back
      s.hands[seat].push(id); s.lastDraw = id; return id;
    }
  }
  function deal(s) {
    const ids = Array.from({ length: 144 }, (_, i) => i); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    Object.assign(s, { wall: ids, hands: [[], [], [], []], melds: [[], [], [], []], flowers: [[], [], [], []], discards: [[], [], [], []], phase: 'play', claim: null, lastDiscard: null, afterKong: false, first: true, round_: null, events: [] });
    s.front = 52; s.back = 0;
    for (let r = 0; r < 13; r++) for (let k = 0; k < 4; k++) s.hands[(s.dealer + k) % 4].push(s.wall.shift());
    for (let k = 0; k < 4; k++) { const seat = (s.dealer + k) % 4; let again = true; while (again) { again = false; for (const id of s.hands[seat].slice()) if (isBonus(kindOf(id))) { s.hands[seat] = s.hands[seat].filter(x => x !== id); s.flowers[seat].push(id); const r = s.wall.pop(); s.back++; s.hands[seat].push(r); again = true; } } }
    s.turn = s.dealer; draw(s, s.dealer, false);
  }
  function endHand(s, win, from, how, res) {
    const pay = [0, 0, 0, 0]; let base = 0;
    if (win >= 0) {
      base = HALF_SPICY[Math.min(13, res.faan)];
      if (how === 'self') { for (let k = 0; k < 4; k++) if (k !== win) { pay[k] -= base / 2; pay[win] += base / 2; } }
      else { pay[from] -= base; pay[win] += base; }
      for (let k = 0; k < 4; k++) s.score[k] += pay[k];
    }
    s.round_ = { win, from, how, faan: res ? res.faan : 0, items: res ? res.items : [], limit: res && res.limit, pay, base, hand: s.handNo, hands: s.hands.map(h => h.slice()), melds: GN.clone(s.melds), flowers: GN.clone(s.flowers), dealer: s.dealer, round: s.round };
    /* the dealer stays on after winning or a drawn hand; otherwise the deal passes on, and after four passes the round wind changes */
    if (!(win === s.dealer || win < 0)) { s.dealer = (s.dealer + 1) % 4; s.passes++; s.round = Math.floor(s.passes / 4) % 4; }
    s.phase = 'hand'; s.claim = null;
    const over = s.length === 'east' ? s.passes >= 4 : s.passes >= 16;
    if (over || s.handNo >= 40) { const top = Math.max(...s.score); s.res = { winners: [0, 1, 2, 3].filter(k => s.score[k] === top), score: s.score.slice() }; }
    s.turn = s.n > 0 ? (win >= 0 && win < s.n ? win : 0) : 0;
  }
  const nextSeat = seat => (seat + 1) % 4;
  /* after a discard: who may claim it, in the order they must be asked */
  function claimQueue(s, from, id) {
    const k = kindOf(id), cands = [];
    for (let d = 1; d < 4; d++) {
      const seat = (from + d) % 4, h = s.hands[seat], c = counts(h), opts = [];
      if (canWinOn(s, seat, id, { last: s.wall.length === 0, earth: s.first && from === s.dealer })) opts.push({ t: 'win' });
      if (c[k] >= 3 && s.wall.length) opts.push({ t: 'kong' });
      if (c[k] >= 2) opts.push({ t: 'pung' });
      if (d === 1 && k < 27) { const r = k % 9; for (const a of [-2, -1, 0]) { const lo = k + a; if (lo < k - r || lo + 2 > k - r + 8) continue; const need = [lo, lo + 1, lo + 2].filter(x => x !== k); if (need.every(x => c[x] > 0)) opts.push({ t: 'chow', lo }); } }
      if (opts.length) cands.push({ seat, opts, best: opts[0].t === 'win' ? 3 : opts.some(o => o.t === 'pung' || o.t === 'kong') ? 2 : 1, d });
    }
    return cands.sort((a, b) => b.best - a.best || a.d - b.d);
  }
  const prioOf = t => t === 'win' ? 3 : t === 'chow' ? 1 : 2;
  function startClaims(s, from, id, rob) {
    const q = claimQueue(s, from, id).filter(c => !rob || c.opts.some(o => o.t === 'win')).map(c => rob ? Object.assign(c, { opts: c.opts.filter(o => o.t === 'win') }) : c);
    s.claim = { id, from, q, i: 0, pend: null, rob: !!rob, earth: s.first && from === s.dealer && !rob };
    advanceClaims(s);
  }
  /* ask the next player who could still beat the best claim so far; when nobody can, carry it out */
  function advanceClaims(s) {
    const C = s.claim;
    while (C.i < C.q.length && (!C.pend || C.q[C.i].best > prioOf(C.pend.opt.t))) { s.phase = 'claim'; s.turn = C.q[C.i].seat; return; }
    s.claim = null; s.phase = 'play';
    const id = C.id, k = kindOf(id);
    if (C.pend) {
      const seat = C.pend.seat, o = C.pend.opt;
      if (o.t === 'win') {
        if (C.rob) { const m = s.melds[C.from].find(x => x.t === 'kong' && x.k === k && x.added); if (m) { m.t = 'pung'; m.tiles = m.tiles.filter(t => t !== id); delete m.added; } }
        else s.discards[C.from].pop();
        const r = canWinOn(s, seat, id, { rob: C.rob, last: s.wall.length === 0, earth: C.earth });
        s.hands[seat].push(id); s.events.push({ t: 'win', seat, from: C.from, id, rob: C.rob }); endHand(s, seat, C.from, C.rob ? 'rob' : 'discard', r); return;
      }
      s.discards[C.from].pop(); const h = s.hands[seat]; let tiles;
      if (o.t === 'chow') { tiles = [id]; for (const x of [o.lo, o.lo + 1, o.lo + 2]) if (x !== k) { const t = h.find(y => kindOf(y) === x); tiles.push(t); h.splice(h.indexOf(t), 1); } tiles.sort((a, b) => kindOf(a) - kindOf(b)); }
      else { const n = o.t === 'kong' ? 3 : 2; tiles = [id]; for (let j = 0; j < n; j++) { const t = h.find(y => kindOf(y) === k); tiles.push(t); h.splice(h.indexOf(t), 1); } }
      s.melds[seat].push({ t: o.t, k: o.t === 'chow' ? o.lo : k, tiles, open: true, from: C.from });
      s.events.push({ t: o.t, seat, from: C.from, id }); s.first = false; s.turn = seat; s.lastDiscard = null;
      if (o.t === 'kong') { s.afterKong = true; if (draw(s, seat, true) === null) { endHand(s, -1, -1, 'draw', null); return; } } else { s.afterKong = false; s.lastDraw = null; }
      s.need = 'discard'; return;
    }
    if (C.rob) { s.turn = C.from; s.afterKong = true; if (draw(s, C.from, true) === null) { endHand(s, -1, -1, 'draw', null); return; } s.need = 'discard'; return; } // nobody robbed the kong: its replacement
    /* nobody claimed: the next player draws */
    const seat = nextSeat(C.from); s.turn = seat; s.afterKong = false;
    if (draw(s, seat, false) === null) { endHand(s, -1, -1, 'draw', null); return; }
    s.need = 'discard';
  }
  function selfOptions(s, seat) {
    const out = [], h = s.hands[seat], c = counts(h);
    if (s.lastDraw != null && canSelfWin(s, seat)) out.push({ t: 'win' }); // only straight after drawing a tile
    if (s.wall.length) {
      for (let k = 0; k < 34; k++) if (c[k] === 4) out.push({ t: 'kong', k, how: 'hidden' });
      for (const m of s.melds[seat]) if (m.t === 'pung' && c[m.k] >= 1) out.push({ t: 'kong', k: m.k, how: 'add' });
    }
    return out;
  }
  function validMove(s, m, seat) {
    if (!m || s.res || seat !== s.turn) return false;
    if (s.phase === 'setup') return m.t === 'setup' && MIN_CHOICES.includes(m.min) && LENGTHS.includes(m.len);
    if (s.phase === 'hand') return m.t === 'next';
    if (s.phase === 'claim') { const c = s.claim.q[s.claim.i]; if (!c || c.seat !== seat) return false; return m.t === 'pass' || c.opts.some(o => o.t === m.t && (o.t !== 'chow' || o.lo === m.lo)); }
    if (s.phase !== 'play') return false;
    if (m.t === 'discard') return s.hands[seat].includes(m.id);
    if (m.t === 'win' || m.t === 'kong') return selfOptions(s, seat).some(o => o.t === m.t && (o.t !== 'kong' || (o.k === m.k && o.how === m.how)));
    return false;
  }
  function applyOne(s, m, seat) {
    s.mv++; s.events = []; const L = s.last = { t: m.t, seat };
    if (m.t === 'setup') { s.min = m.min; s.length = m.len; deal(s); L.min = m.min; L.len = m.len; return; }
    if (m.t === 'next') { s.handNo++; deal(s); return; }
    if (s.phase === 'claim') {
      const C = s.claim, c = C.q[C.i]; C.i++;
      if (m.t !== 'pass') { const opt = c.opts.find(o => o.t === m.t && (o.t !== 'chow' || o.lo === m.lo)); if (!C.pend || prioOf(opt.t) > prioOf(C.pend.opt.t)) C.pend = { seat, opt }; }
      L.claim = m.t; advanceClaims(s); return;
    }
    if (m.t === 'win') { const r = canSelfWin(s, seat); s.events.push({ t: 'win', seat, self: true, id: s.lastDraw }); endHand(s, seat, -1, 'self', r); return; }
    if (m.t === 'kong') {
      const h = s.hands[seat];
      if (m.how === 'hidden') { const tiles = h.filter(id => kindOf(id) === m.k); s.hands[seat] = h.filter(id => kindOf(id) !== m.k); s.melds[seat].push({ t: 'kong', k: m.k, tiles, open: false }); s.events.push({ t: 'kong', seat, hidden: true, k: m.k }); s.first = false; s.afterKong = true; if (draw(s, seat, true) === null) endHand(s, -1, -1, 'draw', null); return; }
      const id = h.find(x => kindOf(x) === m.k); s.hands[seat] = h.filter(x => x !== id); const meld = s.melds[seat].find(x => x.t === 'pung' && x.k === m.k); meld.t = 'kong'; meld.tiles.push(id); meld.added = true;
      s.events.push({ t: 'kong', seat, add: true, k: m.k, id }); s.first = false;
      startClaims(s, seat, id, true); return; // another player may rob it
    }
    if (m.t === 'discard') {
      s.hands[seat] = s.hands[seat].filter(x => x !== m.id); s.discards[seat].push(m.id); s.lastDiscard = { id: m.id, seat }; L.id = m.id; s.afterKong = false;
      startClaims(s, seat, m.id, false); s.first = false; // after the first discard there is no Heavenly or Earthly hand any more
      return;
    }
  }
  const botLevel = s => s.botLevel || 'normal';
  const rules = {
    init({ n = 4, first = 0, seed }) {
      return { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, phase: 'setup', turn: 0, first: true, dealer: first % 4, round: 0, passes: 0, handNo: 1, min: 3, length: 'east',
        score: [0, 0, 0, 0], wall: [], hands: [[], [], [], []], melds: [[], [], [], []], flowers: [[], [], [], []], discards: [[], [], [], []], claim: null, lastDiscard: null, lastDraw: null, afterKong: false, need: 'discard', res: null, round_: null, last: null, events: [], mv: 0, log: [] };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      const seat = s.turn;
      if (s.phase === 'setup') { const out = []; for (const min of MIN_CHOICES) for (const len of LENGTHS) out.push({ t: 'setup', min, len }); return out; }
      if (s.phase === 'hand') return [{ t: 'next' }];
      if (s.phase === 'claim') { const c = s.claim.q[s.claim.i]; return c.opts.map(o => Object.assign({}, o)).concat([{ t: 'pass' }]); }
      const out = selfOptions(s, seat); for (const id of s.hands[seat]) out.push({ t: 'discard', id }); return out;
    },
    apply(s, m, seat) {
      if (!validMove(s, m, seat)) return s;
      s = GN.clone(s); const evs = [];
      applyOne(s, m, seat); evs.push(Object.assign({ move: m, seat }, { ev: s.events.slice() }));
      /* computer seats that fill an online table (n < 4) play inside the rules, so every screen agrees */
      let guard = 0;
      while (!s.res && s.turn >= s.n && s.phase !== 'hand' && s.phase !== 'setup' && guard++ < 400) {
        const b = s.turn, mv = ai(s, b, botLevel(s), () => rnd(s)); if (!mv || !validMove(s, mv, b)) break;
        applyOne(s, mv, b); evs.push({ move: mv, seat: b, ev: s.events.slice() });
      }
      s.steps = evs; return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function ai(s, seat, level, rand = Math.random) {
    if (s.phase === 'setup') return { t: 'setup', min: 3, len: 'east' };
    if (s.phase === 'hand') return { t: 'next' };
    const h = s.hands[seat], done = s.melds[seat].length;
    if (s.phase === 'claim') {
      const c = s.claim.q[s.claim.i]; if (!c || c.seat !== seat) return { t: 'pass' };
      if (c.opts.some(o => o.t === 'win')) return { t: 'win' };
      if (level === 'easy' && rand() < .6) return { t: 'pass' };
      const k = kindOf(s.claim.id), cnt = counts(h), now = handValue(s, seat, cnt, done, level);
      let best = { t: 'pass' }, bv = now + (level === 'hard' ? .4 : .8); // only claim when it clearly helps (claiming also gives up the concealed-hand faan)
      for (const o of c.opts) {
        const c2 = cnt.slice(); let used = o.t === 'chow' ? [o.lo, o.lo + 1, o.lo + 2].filter(x => x !== k) : Array(o.t === 'kong' ? 3 : 2).fill(k);
        for (const x of used) c2[x]--;
        /* judge the hand as it would really be: with this set exposed (no concealed-hand faan, and only the plans it still allows) */
        const after = Object.assign({}, s, { melds: s.melds.map((ms, i) => i === seat ? ms.concat([{ t: o.t, k: o.t === 'chow' ? o.lo : k, open: true }]) : ms) });
        if (o.t === 'kong') { const v = handValue(after, seat, c2, done + 1, level) + 1; if (v > bv) { bv = v; best = o; } continue; }
        /* after a pung or chow you must discard: take the best discard */
        let top = -1e9; for (let x = 0; x < 34; x++) if (c2[x]) { c2[x]--; top = Math.max(top, handValue(after, seat, c2, done + 1, level)); c2[x]++; }
        const cost = o.t === 'chow' ? 2.2 : (isHonor(k) && (isDragon(k) || k === 27 + seatWind(s, seat) || k === 27 + s.round) ? -1 : .8); // a scoring pung is worth exposing
        if (top - cost > bv) { bv = top - cost; best = o; }
      }
      return best.t === 'pass' ? best : Object.assign({}, best);
    }
    const so = selfOptions(s, seat);
    if (so.some(o => o.t === 'win')) return { t: 'win' };
    const kg = so.find(o => o.t === 'kong'); if (kg && level !== 'easy') return kg;
    /* discard: keep the hand that is closest to a winning hand worth the minimum */
    const cnt = counts(h), seen = new Set(); let best = null, bv = -1e9;
    const out = new Set(s.discards.flat().map(kindOf)); // tiles already thrown are safer to throw again
    const danger = level === 'hard' ? [0, 1, 2, 3].some(o => o !== seat && s.melds[o].length >= 3) : false;
    for (const id of h) {
      const k = kindOf(id); if (seen.has(k)) continue; seen.add(k);
      cnt[k]--; let v = level === 'easy' ? -shanten(cnt.slice(), done) * 10 : handValue(s, seat, cnt, done, level); cnt[k]++;
      v -= tileUse(cnt, k) * .15; if (danger && out.has(k)) v += 2; v += rand() * (level === 'easy' ? 6 : level === 'normal' ? .6 : .1);
      if (v > bv) { bv = v; best = id; }
    }
    return { t: 'discard', id: best };
  }

  GN.MJ = { kindOf, counts, decompose, evalWin, canWinOn, canSelfWin, shanten, selfOptions, claimQueue, rules, ai, HALF_SPICY };
  /* ---------------- words ---------------- */
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { mahjong: 'Mahjong' }, tags: { mahjong: 'Hong Kong rules, 144 tiles' },
      rules: { mahjong: [
        '<b>Hong Kong Mahjong</b> for 4 (computers fill any empty seats). <b>144 tiles</b>: dots, bamboo and characters numbered 1–9, the four winds and three dragons (four of each), plus 4 flowers and 4 seasons.',
        'Everyone gets <b>13 tiles</b>; East (the dealer) starts. On your turn <b>draw a tile, then discard one</b>. Play goes counter-clockwise.',
        'You win with <b>four sets and a pair</b> (14 tiles). A set is a <b>chow</b> (three in a row of one suit, like 3-4-5 bamboo), a <b>pung</b> (three the same) or a <b>kong</b> (four the same).',
        'You may <b>claim another player\'s discard</b>: anyone may claim it for a pung, a kong or to win; only the next player may claim it for a chow. Claimed sets are laid face up. A win beats a pung or kong, which beats a chow.',
        'A <b>kong</b> earns a replacement tile. Four of a kind in your hand is a concealed kong; adding the fourth tile to your own pung is allowed, but another player who wins on that tile <b>robs the kong</b>.',
        '<b>Flowers and seasons</b> are set aside as soon as you get them, and you draw a replacement. They give bonus faan.',
        'A win must be worth the <b>table minimum in faan</b> (3 is the usual Hong Kong game; bonus tiles don\'t count towards it). Faan include: all chows 1, concealed hand 1, self-drawn 1, a dragon pung 1, your seat or the round\'s wind pung 1, all pungs 3, one suit with honours 3, one suit only 7, small three dragons 3 (plus the pungs), great three dragons 5, small four winds 6. <b>Limit hands</b> (13 faan) include Thirteen Orphans, all honours, all terminals, four concealed pungs, great four winds, Nine Gates and four kongs.',
        '<b>Paying</b>: a win on a discard is paid by the discarder; a self-drawn win is paid by all three others. More faan means many more points. If the wall runs out the hand is drawn. The dealer stays on after winning or a drawn hand; otherwise the deal passes on. The game ends after the East round (or after all four winds, for a full game).',
      ] },
      ctl: { mahjong: [
        '<b>Phone:</b> tap a tile in your hand to lift it, tap it again to discard. When you can claim a discard, buttons appear: Pung, Kong, Chow, Win, or Pass.',
        '<b>Computer:</b> click the same way, or use the arrow keys to choose a tile and Enter to discard it. Buttons work with Tab and Enter.',
        '<b>rabbit r1:</b> scroll to choose a tile, press the side button to discard. Claim choices come up as buttons.',
      ] },
      tut: { mahjong: [
        { t: 'Choose the minimum faan and the game length, then tap Start.', k: 'Choose the minimum faan and the game length, then click Start.', r: 'Scroll to a choice and press; then choose Start.' },
        { t: 'Your turn: tap a tile you don\'t need (lone winds or far-off numbers), then tap it again to discard.', k: 'Your turn: click a tile you don\'t need (lone winds or far-off numbers), then click it again to discard.', r: 'Scroll to a tile you don\'t need and press to discard it.' },
        { t: 'Collect sets: runs of one suit and threes of a kind. Aim for faan, like one suit or dragon pungs.', k: 'Collect sets: runs of one suit and threes of a kind. Aim for faan, like one suit or dragon pungs.', r: 'Collect runs and threes, and aim for one suit or dragon pungs.' },
      ] },
      mjSetupQ: 'Minimum faan to win', mjSetupSub: 'A winning hand must be worth at least this', mjMin3: '3 faan', mjMin3s: 'the usual Hong Kong game', mjMin1: '1 faan', mjMin1s: 'faster', mjMin0: 'No minimum', mjMin0s: 'for beginners',
      mjLenQ: 'How long?', mjEast: 'East round', mjEastS: 'at least 4 hands', mjFull: 'Full game', mjFullS: 'all four winds, 16+ hands', mjStart: 'Start', mjChoosing: n => `${n} is choosing the game…`,
      mjDiscardHint: 'Tap a tile, then tap it again to discard', mjDiscard: 'Discard', mjWin: 'Mahjong!', mjSelfWin: 'Win (self-drawn)!', mjKong: 'Kong', mjPung: 'Pung', mjChow: 'Chow', mjPass: 'Pass',
      mjClaimQ: n => `${n} discarded this tile. Claim it?`, mjRobQ: n => `${n} added a kong with this tile. Rob it to win?`,
      mjSays: { pung: n => `${n}: Pung!`, kong: n => `${n}: Kong!`, chow: n => `${n}: Chow!`, win: n => `${n}: Mahjong!`, flower: n => `${n}: bonus tile` },
      mjHandWon: (n, f) => n === 'You' ? `You win with ${f} faan!` : `${n} wins with ${f} faan`, mjDrawn: 'Drawn hand: the wall is empty', mjSelfDrawn: 'self-drawn', mjOnDiscard: n => `on ${n}'s discard`, mjRobbed: n => `robbing ${n}'s kong`,
      mjHandN: n => `Hand ${n}`, mjPts: 'Points', mjThis: 'This hand', mjTotal: 'Total', mjNext: 'Next hand', mjNextBy: n => `${n} starts the next hand…`, mjGameOver: 'Game over',
      mjRound: ['East round', 'South round', 'West round', 'North round'], mjDealer: 'dealer', mjWall: n => n === 1 ? '1 tile left in the wall' : `${n} tiles left in the wall`,
      mjItems: { common: 'All chows', triplets: 'All pungs', mixedSuit: 'One suit with honours', pureSuit: 'One suit only', mixedOrphans: 'Terminals and honours', greatDragons: 'Great three dragons', smallDragons: 'Small three dragons', smallWinds: 'Small four winds', dragon: 'Dragon pung', seatWind: 'Seat wind pung', roundWind: 'Round wind pung', selfDraw: 'Self-drawn', concealed: 'Concealed hand', robKong: 'Robbing a kong', lastTile: 'Last tile', kongWin: 'Win on a kong replacement', noFlowers: 'No bonus tiles', ownFlower: 'Own flower', ownSeason: 'Own season', allFlowers: 'All four flowers', allSeasons: 'All four seasons', allHonors: 'All honours (limit)', orphans: 'All terminals (limit)', selfTriplets: 'Four concealed pungs (limit)', greatWinds: 'Great four winds (limit)', allKongs: 'Four kongs (limit)', heavenly: 'Heavenly hand (limit)', earthly: 'Earthly hand (limit)', nineGates: 'Nine Gates (limit)', thirteen: 'Thirteen Orphans (limit)' },
      verNames: { mahjong: 'Hong Kong', mjsol: 'Solitaire', mjriichi: 'Japanese Riichi', mjmcr: 'Chinese Official', mjam: 'American' },
      mjPlayS: 'Draw and discard', mjClaimS: 'Claim the discard?', mjSetupS: 'Choose the game', mjNextS: 'Start the next hand', mjOverSub: (n, p) => `${n}: ${p} points`,
    });
    add('es', {
      names: { mahjong: 'Mahjong' }, tags: { mahjong: 'Reglas de Hong Kong, 144 fichas' },
      rules: { mahjong: [
        '<b>Mahjong de Hong Kong</b> para 4 (las computadoras llenan los asientos vacíos). <b>144 fichas</b>: círculos, bambúes y caracteres del 1 al 9, los cuatro vientos y tres dragones (cuatro de cada uno), más 4 flores y 4 estaciones.',
        'Cada uno recibe <b>13 fichas</b>; empieza el Este (la mano). En tu turno <b>roba una ficha y descarta una</b>. Se juega en sentido contrario a las agujas del reloj.',
        'Ganas con <b>cuatro juegos y una pareja</b> (14 fichas). Un juego es un <b>chow</b> (tres seguidas del mismo palo, como 3-4-5 de bambú), un <b>pung</b> (tres iguales) o un <b>kong</b> (cuatro iguales).',
        'Puedes <b>reclamar el descarte de otro</b>: cualquiera puede reclamarlo para pung, kong o para ganar; solo el siguiente jugador puede reclamarlo para chow. Los juegos reclamados se ponen boca arriba. Ganar tiene prioridad sobre pung o kong, y estos sobre chow.',
        'Un <b>kong</b> da una ficha de reposición. Cuatro iguales en tu mano son un kong oculto; puedes añadir la cuarta ficha a tu propio pung, pero otro jugador que gane con esa ficha <b>roba el kong</b>.',
        'Las <b>flores y estaciones</b> se apartan en cuanto las recibes y robas otra ficha. Dan faan de bonificación.',
        'Una mano ganadora debe valer el <b>mínimo de faan de la mesa</b> (3 es lo usual en Hong Kong; las bonificaciones no cuentan). Algunos faan: todo chows 1, mano oculta 1, robada por ti 1, pung de dragón 1, pung de tu viento o del viento de la ronda 1, todo pungs 3, un palo con honores 3, un solo palo 7, tres dragones pequeños 3 (más los pungs), tres dragones grandes 5, cuatro vientos pequeños 6. <b>Manos límite</b> (13 faan): los trece huérfanos, todo honores, todo terminales, cuatro pungs ocultos, cuatro vientos grandes, las nueve puertas y cuatro kongs.',
        '<b>Pagos</b>: si ganas con un descarte paga quien descartó; si la robas tú, pagan los otros tres. Más faan dan muchos más puntos. Si se acaba la muralla la mano queda en tablas. La mano sigue si gana o si hay tablas; si no, pasa al siguiente. La partida termina tras la ronda del Este (o tras los cuatro vientos en una partida completa).',
      ] },
      ctl: { mahjong: [
        '<b>Teléfono:</b> toca una ficha para levantarla y tócala otra vez para descartarla. Cuando puedas reclamar un descarte verás botones: Pung, Kong, Chow, Ganar o Pasar.',
        '<b>Computadora:</b> haz clic igual, o usa las flechas para elegir una ficha y Enter para descartarla. Los botones funcionan con Tab y Enter.',
        '<b>rabbit r1:</b> gira para elegir una ficha y pulsa el botón lateral para descartarla. Las opciones de reclamar aparecen como botones.',
      ] },
      tut: { mahjong: [
        { t: 'Elige el mínimo de faan y la duración, y toca Empezar.', k: 'Elige el mínimo de faan y la duración, y haz clic en Empezar.', r: 'Gira hasta una opción y pulsa; luego elige Empezar.' },
        { t: 'Tu turno: toca una ficha que no necesites (vientos sueltos o números lejanos) y tócala otra vez para descartarla.', k: 'Tu turno: haz clic en una ficha que no necesites y otra vez para descartarla.', r: 'Gira hasta una ficha que no necesites y pulsa para descartarla.' },
        { t: 'Junta juegos: escaleras de un palo y tríos iguales. Busca faan, como un solo palo o pungs de dragón.', k: 'Junta juegos: escaleras de un palo y tríos iguales. Busca faan, como un solo palo o pungs de dragón.', r: 'Junta escaleras y tríos, y busca un solo palo o pungs de dragón.' },
      ] },
      mjSetupQ: 'Mínimo de faan para ganar', mjSetupSub: 'Una mano ganadora debe valer al menos esto', mjMin3: '3 faan', mjMin3s: 'lo usual en Hong Kong', mjMin1: '1 faan', mjMin1s: 'más rápido', mjMin0: 'Sin mínimo', mjMin0s: 'para principiantes',
      mjLenQ: '¿Cuánto dura?', mjEast: 'Ronda del Este', mjEastS: 'al menos 4 manos', mjFull: 'Partida completa', mjFullS: 'los cuatro vientos, 16+ manos', mjStart: 'Empezar', mjChoosing: n => `${n} está eligiendo la partida…`,
      mjDiscardHint: 'Toca una ficha y tócala otra vez para descartarla', mjDiscard: 'Descartar', mjWin: '¡Mahjong!', mjSelfWin: '¡Ganar (robada)!', mjKong: 'Kong', mjPung: 'Pung', mjChow: 'Chow', mjPass: 'Pasar',
      mjClaimQ: n => `${n} descartó esta ficha. ¿La reclamas?`, mjRobQ: n => `${n} añadió un kong con esta ficha. ¿Lo robas para ganar?`,
      mjSays: { pung: n => `${n}: ¡Pung!`, kong: n => `${n}: ¡Kong!`, chow: n => `${n}: ¡Chow!`, win: n => `${n}: ¡Mahjong!`, flower: n => `${n}: ficha de bonificación` },
      mjHandWon: (n, f) => n === 'Tú' || n === 'You' ? `¡Ganas con ${f} faan!` : `${n} gana con ${f} faan`, mjDrawn: 'Mano en tablas: se acabó la muralla', mjSelfDrawn: 'robada', mjOnDiscard: n => `con el descarte de ${n}`, mjRobbed: n => `robando el kong de ${n}`,
      mjHandN: n => `Mano ${n}`, mjPts: 'Puntos', mjThis: 'Esta mano', mjTotal: 'Total', mjNext: 'Siguiente mano', mjNextBy: n => `${n} empieza la siguiente mano…`, mjGameOver: 'Fin de la partida',
      mjRound: ['Ronda del Este', 'Ronda del Sur', 'Ronda del Oeste', 'Ronda del Norte'], mjDealer: 'mano', mjWall: n => `quedan ${n} fichas en la muralla`,
      mjItems: { common: 'Todo chows', triplets: 'Todo pungs', mixedSuit: 'Un palo con honores', pureSuit: 'Un solo palo', mixedOrphans: 'Terminales y honores', greatDragons: 'Tres dragones grandes', smallDragons: 'Tres dragones pequeños', smallWinds: 'Cuatro vientos pequeños', dragon: 'Pung de dragón', seatWind: 'Pung de tu viento', roundWind: 'Pung del viento de la ronda', selfDraw: 'Robada', concealed: 'Mano oculta', robKong: 'Robar un kong', lastTile: 'Última ficha', kongWin: 'Ganar con reposición de kong', noFlowers: 'Sin bonificaciones', ownFlower: 'Tu flor', ownSeason: 'Tu estación', allFlowers: 'Las cuatro flores', allSeasons: 'Las cuatro estaciones', allHonors: 'Todo honores (límite)', orphans: 'Todo terminales (límite)', selfTriplets: 'Cuatro pungs ocultos (límite)', greatWinds: 'Cuatro vientos grandes (límite)', allKongs: 'Cuatro kongs (límite)', heavenly: 'Mano celestial (límite)', earthly: 'Mano terrenal (límite)', nineGates: 'Nueve puertas (límite)', thirteen: 'Trece huérfanos (límite)' },
      verNames: { mahjong: 'Hong Kong', mjsol: 'Solitario', mjriichi: 'Riichi japonés', mjmcr: 'Chino oficial', mjam: 'Americano' },
      mjPlayS: 'Roba y descarta', mjClaimS: '¿Reclamas el descarte?', mjSetupS: 'Elige la partida', mjNextS: 'Empieza la siguiente mano', mjOverSub: (n, p) => `${n}: ${p} puntos`,
    });
  })();

  /* ---------------- 3D tiles: one picture sheet holds every face, so each tile is a single cheap mesh ---------------- */
  const MW = .36, MHt = .48, MT = .27, TY = .3;
  const CW = 192, CH = 256, COLS = 10, AW = CW * COLS, AH = CH * 5; // 50 cells: 42 faces, side, back, blank
  const SIDE = 42, BACK = 43, BLANK = 44;
  const FONT = sz => `700 ${sz}px "GN Mahjong", "Noto Serif CJK TC", "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", serif`;
  const NUMS = '一二三四五六七八九', WINDS = '東南西北', FLOWERS = '梅蘭菊竹', SEASONS = '春夏秋冬';
  function drawFace(x, k) {
    const w = CW, h = CH;
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#efe6d2'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,100,70,.25)'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
    const cx = w / 2, cy = h / 2, ctr = (t, sz, col, dy = 0) => { x.fillStyle = col; x.font = FONT(sz); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy + dy); };
    if (k < 9) { // dots
      const n = k + 1, P = { 1: [[.5, .5]], 2: [[.5, .27], [.5, .73]], 3: [[.25, .22], [.5, .5], [.75, .78]], 4: [[.3, .28], [.7, .28], [.3, .72], [.7, .72]], 5: [[.28, .24], [.72, .24], [.5, .5], [.28, .76], [.72, .76]], 6: [[.3, .2], [.7, .2], [.3, .5], [.7, .5], [.3, .8], [.7, .8]], 7: [[.22, .16], [.5, .26], [.78, .36], [.3, .6], [.7, .6], [.3, .84], [.7, .84]], 8: [[.3, .14], [.7, .14], [.3, .38], [.7, .38], [.3, .62], [.7, .62], [.3, .86], [.7, .86]], 9: [[.22, .2], [.5, .2], [.78, .2], [.22, .5], [.5, .5], [.78, .5], [.22, .8], [.5, .8], [.78, .8]] }[n];
      const r = n === 1 ? 62 : n <= 4 ? 30 : n <= 6 ? 26 : 22;
      P.forEach(([px, py], i) => { const X = px * w, Y = py * h, col = n === 1 ? '#1f6fbf' : (n === 7 && i < 3) ? '#2e9a4b' : (n === 5 || n === 9) && i === (n === 5 ? 2 : 4) ? '#d23030' : i % 2 ? '#1f6fbf' : '#2e9a4b';
        x.fillStyle = col; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.fillStyle = '#fffdf4'; x.beginPath(); x.arc(X, Y, r * .62, 0, 7); x.fill(); x.fillStyle = n === 1 ? '#d23030' : col; x.beginPath(); x.arc(X, Y, r * .38, 0, 7); x.fill();
        if (n === 1) { x.strokeStyle = '#2e9a4b'; x.lineWidth = 6; for (let a = 0; a < 12; a++) { const an = a * Math.PI / 6; x.beginPath(); x.arc(X + Math.cos(an) * r * .8, Y + Math.sin(an) * r * .8, 6, 0, 7); x.stroke(); } } });
      return;
    }
    if (k < 18) { // bamboo
      const n = k - 8;
      if (n === 1) { // the bird
        x.fillStyle = '#2e9a4b'; x.beginPath(); x.ellipse(cx - 6, cy + 10, 46, 30, -.3, 0, 7); x.fill();
        x.fillStyle = '#d23030'; x.beginPath(); x.arc(cx + 36, cy - 30, 20, 0, 7); x.fill(); x.fillStyle = '#e8b93a'; x.beginPath(); x.moveTo(cx + 54, cy - 32); x.lineTo(cx + 74, cy - 26); x.lineTo(cx + 54, cy - 22); x.fill();
        x.fillStyle = '#1f6fbf'; for (let i = 0; i < 5; i++) { x.save(); x.translate(cx - 40, cy + 20); x.rotate(2.2 + i * .28); x.beginPath(); x.ellipse(0, 46, 10, 40, 0, 0, 7); x.fill(); x.restore(); }
        x.fillStyle = '#111'; x.beginPath(); x.arc(cx + 42, cy - 34, 4, 0, 7); x.fill(); return;
      }
      const stick = (X, Y, red) => { const col = red ? '#d23030' : '#2e9a4b', sw = 16, sh = 58; x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(X - sw / 2, Y - sh / 2, sw, sh, 7) : x.rect(X - sw / 2, Y - sh / 2, sw, sh); x.fill(); x.fillStyle = '#fffdf4'; x.fillRect(X - sw / 2, Y - 2, sw, 4); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(X - 3, Y - sh / 2 + 5, 3, sh - 10); };
      const L = { 2: [[.5, .3], [.5, .7]], 3: [[.5, .3], [.3, .7], [.7, .7]], 4: [[.32, .3], [.68, .3], [.32, .7], [.68, .7]], 5: [[.28, .28], [.72, .28], [.5, .5, 1], [.28, .72], [.72, .72]], 6: [[.25, .3], [.5, .3], [.75, .3], [.25, .7], [.5, .7], [.75, .7]], 7: [[.5, .17, 1], [.25, .5], [.5, .5], [.75, .5], [.25, .82], [.5, .82], [.75, .82]], 8: [[.2, .3], [.4, .3], [.6, .3], [.8, .3], [.2, .7], [.4, .7], [.6, .7], [.8, .7]], 9: [[.25, .2], [.5, .2, 1], [.75, .2], [.25, .5], [.5, .5, 1], [.75, .5], [.25, .8], [.5, .8, 1], [.75, .8]] }[n];
      L.forEach(([px, py, red]) => stick(px * w, py * h, red)); return;
    }
    if (k < 27) { ctr(NUMS[k - 18], 84, '#1d2a6b', -46); ctr('萬', 96, '#c62828', 50); return; }
    if (k < 31) { ctr(WINDS[k - 27], 150, '#1d2a6b', 6); return; }
    if (k === 31) { ctr('中', 150, '#c62828', 6); return; }
    if (k === 32) { ctr('發', 150, '#1f8a4c', 6); return; }
    if (k === 33) { x.strokeStyle = '#1f6fbf'; x.lineWidth = 12; x.strokeRect(36, 46, w - 72, h - 92); x.lineWidth = 4; x.strokeRect(52, 62, w - 104, h - 124); return; }
    const fl = k < 38, i = (k - 34) % 4;
    x.fillStyle = fl ? ['#e05a8a', '#9b59d0', '#e8b93a', '#2e9a4b'][i] : ['#2e9a4b', '#d23030', '#e08a2a', '#1f6fbf'][i];
    for (let p = 0; p < 5; p++) { const a = p * Math.PI * 2 / 5 - Math.PI / 2; x.beginPath(); x.arc(cx + Math.cos(a) * 24, cy - 40 + Math.sin(a) * 24, 18, 0, 7); x.fill(); }
    x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(cx, cy - 40, 12, 0, 7); x.fill();
    ctr((fl ? FLOWERS : SEASONS)[i], 78, fl ? '#8a1f4a' : '#1f5a2a', 56);
    x.fillStyle = '#c62828'; x.font = '700 34px Fredoka, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(String(i + 1), 16, 12);
  }
  let atlas = null, atlasFont = false;
  function atlasTex() {
    if (atlas) return atlas;
    const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const x = cv.getContext('2d');
    const paint = () => {
      for (let k = 0; k < 42; k++) { x.save(); x.translate((k % COLS) * CW, Math.floor(k / COLS) * CH); x.beginPath(); x.rect(0, 0, CW, CH); x.clip(); drawFace(x, k); x.restore(); }
      const cell = (c, f) => { x.save(); x.translate((c % COLS) * CW, Math.floor(c / COLS) * CH); f(); x.restore(); };
      cell(SIDE, () => { const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#fbf5e6'); g.addColorStop(.56, '#efe5cf'); g.addColorStop(.58, '#1f8a5a'); g.addColorStop(1, '#13603e'); x.fillStyle = g; x.fillRect(0, 0, CW, CH); }); // ivory above, green below, like a real tile
      cell(BACK, () => { const g = x.createLinearGradient(0, 0, CW, CH); g.addColorStop(0, '#26a06a'); g.addColorStop(1, '#156b45'); x.fillStyle = g; x.fillRect(0, 0, CW, CH); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 6; x.strokeRect(10, 10, CW - 20, CH - 20); });
      cell(BLANK, () => { const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#efe6d2'); x.fillStyle = g; x.fillRect(0, 0, CW, CH); });
      if (atlas) atlas.needsUpdate = true;
    };
    paint();
    atlas = new T.CanvasTexture(cv); atlas.encoding = T.sRGBEncoding; atlas.anisotropy = 8; atlas.userData = { repaint: paint };
    if (document.fonts && document.fonts.load) document.fonts.load(FONT(64), '萬東中發').then(() => { if (!atlasFont) { atlasFont = true; paint(); } }).catch(() => {});
    return atlas;
  }
  const geos = {};
  /* a tile shaped box whose faces point at cells of the picture sheet: face up (+y), back (-y), two-tone sides */
  function tileGeo(k) {
    const key = k == null ? 'x' : k; if (geos[key]) return geos[key];
    const g = new T.BoxGeometry(MW, MT, MHt), uv = g.attributes.uv;
    const cellUV = (c, u, v) => [((c % COLS) + u) * CW / AW, 1 - (Math.floor(c / COLS) + 1 - v) * CH / AH];
    const pad = .015;
    for (let f = 0; f < 6; f++) { // BoxGeometry faces: +x, -x, +y, -y, +z, -z; four vertices each
      const c = f === 2 ? (k == null ? BLANK : k) : f === 3 ? BACK : SIDE;
      for (let j = 0; j < 4; j++) { const i = f * 4 + j; let u = uv.getX(i), v = uv.getY(i); u = pad + u * (1 - 2 * pad); v = pad + v * (1 - 2 * pad);
        if (f === 0 || f === 1) { const t = u; u = v; v = t; } // side faces: the green band runs along the bottom
        const [U, V] = cellUV(c, u, v); uv.setXY(i, U, V); }
    }
    g.translate(0, MT / 2, 0); g.userData.shared = true; return (geos[key] = g);
  }
  let tileMat = null;
  const mat = () => tileMat || (tileMat = new T.MeshStandardMaterial({ map: atlasTex(), roughness: .38, metalness: 0, envMapIntensity: .5, emissive: 0x000000 }));
  let hiMat = null; const matHi = () => hiMat || (hiMat = new T.MeshStandardMaterial({ map: atlasTex(), roughness: .38, envMapIntensity: .5, emissive: new T.Color(0xffd34d), emissiveIntensity: .22 }));
  function tileMesh(id, faceVisible = true) { const m = new T.Mesh(tileGeo(faceVisible && id != null ? kindOf(id) : null), mat()); m.userData.id = id; m.castShadow = true; m.receiveShadow = true; return m; }
  const tileImg = (() => { const cache = {}; return k => { if (cache[k]) return cache[k]; const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; drawFace(cv.getContext('2d'), k); return (cache[k] = cv.toDataURL()); }; })();

  /* ---------------- the table view ---------------- */
  const D = { felt: 8.6, wallZ: 3.15, discZ: 2.45, handZ: 4.15, meHandZ: 5.15, meldZ: 3.65 };
  const SEATC = ['#ff5c6c', '#5aa0ff', '#3ddc97', '#ffc94a'];
  class View extends GN.BaseView {
    build() {
      atlasTex(); this.tiles = new Map(); this.sel = null; this.hi = -1;
      const st = this.stage = new E.Stage({ elev: 62, size: [10.6, 1.2, 11.6], target: [0, .3, .55], margin: .02, maxZoom: 3.6, shadowSize: 8, key: 2.2, keyPos: [-3, 10, 5] });
      const frame = new T.Mesh(E.roundedBox(D.felt + .9, .3, D.felt + .9, .45, .1, 4), E.mat.wood(E.tex.wood('mjwood', '#5a1a14', '#2a0a08', '#7a2a1c', 23), 0xffffff, { roughness: .3, clearcoat: 1 })); st.add(frame, { cast: false });
      const felt = new T.Mesh(new T.PlaneGeometry(D.felt, D.felt), new T.MeshStandardMaterial({ map: E.tex.speckle('mjfelt', '#1f6e4a', '#0d3d28', '#3a9a6c', 5), roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      felt.rotation.x = -Math.PI / 2; felt.position.y = TY + .012; felt.receiveShadow = true; st.root.add(felt);
      st.root.add(GN.softRect(D.felt + 5, D.felt + 5, .7));
      /* the wall: 4 x 18 stacks of 2, drawn as two instanced meshes (upper and lower layer) */
      this.wallIM = new T.InstancedMesh(tileGeo(null), new T.MeshStandardMaterial({ map: atlasTex(), roughness: .38, envMapIntensity: .5 }), 144); this.wallIM.castShadow = true; this.wallIM.receiveShadow = true; st.root.add(this.wallIM);
      /* the round wind in the middle */
      this.center = new T.Group(); this.center.position.set(0, TY + .05, 0); st.root.add(this.center);
      this.tileG = new T.Group(); st.root.add(this.tileG);
      this.cursor = GN.cursorRing(.3); this.cursor.visible = false; st.root.add(this.cursor);
      st.onUpdate(() => { this.cursor.userData.tick(); });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    rel(seat) { return (seat - this.me() + 4) % 4; } // 0 you, 1 your right (next), 2 across, 3 your left
    /* turn a point in a seat's own frame (x to their right, z towards their edge) into the table's frame */
    toWorld(seat, x, z) { const a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][this.rel(seat)], c = Math.cos(a), s = Math.sin(a); return { x: x * c + z * s, z: -x * s + z * c, ry: a }; }
    name(seat) { return this.ctx.name(seat) || this.ctx.t('cpuN', seat - (this.state ? this.state.n : 4) + 1); }
    wallLook(s) {
      const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(1, 1, 1); let n = 0;
      if (s.phase !== 'setup' && s.wall && s.wall.length) {
        const TOT = this.wallTotal || 144, PER = TOT / 4, start = s.front || 0, end = TOT - (s.back || 0); // Hong Kong 144 tiles; Riichi 136
        for (let i = start; i < end; i++) {
          if (this.skipWall && this.skipWall(s, i)) continue; // (Riichi: dora indicators lie face up instead)
          const side = Math.floor(i / PER), j = i % PER, stack = Math.floor(j / 2), layer = 1 - (j % 2); /* draw from the upper tile first */
          const seat = (s.dealer + side) % 4, w = this.toWorld(seat, (stack - (PER / 2 - 1) / 2) * (MW + .005), D.wallZ);
          p.set(w.x, TY + .012 + layer * MT, w.z); q.setFromEuler(new T.Euler(Math.PI, w.ry, 0)); m.compose(p.setY(p.y + MT), q, sc); this.wallIM.setMatrixAt(n++, m);
        }
      }
      this.wallIM.count = n; this.wallIM.instanceMatrix.needsUpdate = true;
    }
    centerLook(s) {
      this.center.clear(); if (s.phase === 'setup') return;
      const tex = E.tex.canvas('mjctr' + s.round + ':' + this.rel(s.dealer) + ':' + (s.wall ? Math.ceil(s.wall.length) : 0), 256, 256, (x, w, h) => {
        x.fillStyle = 'rgba(10,30,20,.55)'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); x.strokeStyle = '#e8b93a'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 8, 0, 7); x.stroke();
        x.fillStyle = '#ffe9a6'; x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(WINDS[s.round], w / 2, h / 2 - 14);
        x.font = '600 30px Fredoka, sans-serif'; x.fillStyle = '#fff'; x.fillText(String(s.wall ? s.wall.length : 0), w / 2, h / 2 + 76);
      }, true);
      const m = new T.Mesh(new T.CircleGeometry(.8, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = -[0, Math.PI / 2, Math.PI, -Math.PI / 2][0]; m.renderOrder = 3; this.center.add(m);
    }
    /* where every visible tile belongs right now */
    targets(s) {
      const out = new Map(), me = this.me(), meSc = this.meScale(s);
      for (let seat = 0; seat < 4; seat++) {
        const mine = seat === me && this.ctx.mySeat() != null, spec = this.ctx.mySeat() == null && seat === 0;
        const showFace = mine || spec || s.phase === 'hand' || !!s.res;
        /* hand */
        let h = s.hands[seat].slice(); const drawn = s.phase === 'play' && s.turn === seat && s.lastDraw != null && h.includes(s.lastDraw) ? s.lastDraw : null;
        if (drawn != null) h = h.filter(x => x !== drawn);
        h.sort((a, b) => kindOf(a) - kindOf(b) || a - b); if (drawn != null) h.push(drawn);
        const n = h.length, sc = mine || spec ? meSc : 1, gap = drawn != null ? .2 * sc : 0, step = (MW + .012) * sc, x0 = -((n - 1) * step + gap) / 2;
        h.forEach((id, i) => {
          const lx = x0 + i * step + (drawn != null && i === n - 1 ? gap : 0), mineHand = mine || spec;
          const lift = mineHand && this.sel === id ? .22 : 0;
          if (s.phase === 'hand' || s.res) { const w = this.toWorld(seat, lx, mineHand ? D.meHandZ - .45 : D.handZ - .2); out.set(id, { x: w.x, y: TY + .012, z: w.z, rx: 0, ry: w.ry, sc, face: true }); return; } // hands are laid open at the end
          /* tiles stand up facing their owner: you see your own faces, and only the backs of everyone else's */
          const w = this.toWorld(seat, lx, mineHand ? D.meHandZ - lift * .5 : D.handZ);
          out.set(id, { x: w.x, y: TY + .012 + (mineHand ? .42 + lift : 0), z: w.z, rx: mineHand ? 1.0 : Math.PI / 2, ry: w.ry, sc, face: showFace, hand: mineHand });
        });
        /* exposed sets, from the right-hand side towards the middle */
        let mx = (mine || spec ? 1 : 1) * 3.9 - MW / 2; const mz = mine || spec ? D.meldZ - .15 : D.meldZ - .2;
        for (const m of s.melds[seat]) { m.tiles.forEach((id, j) => { const hidden = (m.t === 'kong' || m.t === 'kan') && !m.open && (j === 0 || j === 3); const w = this.toWorld(seat, mx, mz); out.set(id, { x: w.x, y: TY + .012, z: w.z, rx: hidden ? Math.PI : 0, ry: w.ry, sc: .92, face: true, flip: hidden }); mx -= MW * .92 + .004; }); mx -= .1; }
        /* bonus tiles, at the left */
        s.flowers[seat].forEach((id, j) => { const w = this.toWorld(seat, -3.9 + MW / 2 + j * (MW * .8 + .01), mz); out.set(id, { x: w.x, y: TY + .012, z: w.z, rx: 0, ry: w.ry, sc: .8, face: true }); });
        /* discards: rows of 6 in front of the player, newest row nearest the middle */
        let rx0 = 0, row = -1;
        s.discards[seat].forEach((id, j) => { const r = Math.floor(j / 6); if (r !== row) { row = r; rx0 = -2.5 * (MW * .9 + .015) - MW * .45; }
          const side = this.sideways ? this.sideways(s, seat, j) : false, wd = (side ? MHt : MW) * .9; /* a riichi discard lies sideways */
          const w = this.toWorld(seat, rx0 + wd / 2, D.discZ - r * (MHt * .9 + .02) + (side ? (MHt - MW) * .45 : 0)); rx0 += wd + .015;
          out.set(id, { x: w.x, y: TY + .012, z: w.z, rx: 0, ry: w.ry + (side ? Math.PI / 2 : 0), sc: .9, face: true, last: s.lastDiscard && s.lastDiscard.id === id }); });
      }
      return out;
    }
    /* your hand, as big as the visible width at the front of the table allows (much bigger on a small rabbit r1 screen) */
    meScale(s) {
      const st = this.stage, v = st.view, g = st.goal || st.computeCam(), { W, H } = E.size(), availH = Math.max(40, H - E.inset.top - E.inset.bottom);
      const el = v.elev * Math.PI / 180, az = v.azim * Math.PI / 180, dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const cam = g.tgt.clone().sub(v.pan || new T.Vector3()).addScaledVector(dir, g.fitDist), p = new T.Vector3(0, TY + .5, D.meHandZ);
      const depth = p.sub(cam).dot(dir.clone().negate()), fov = (st.camera.userData.fov0 || st.camera.fov) * Math.PI / 360, vis = 2 * depth * Math.tan(fov) * (W / availH);
      const r1 = document.documentElement.classList.contains('r1') || document.body.classList.contains('r1');
      return Math.max(1.2, Math.min(r1 ? 3.4 : 1.9, vis * .92 / (14 * (MW + .012) + .25)));
    }
    hwTiles() { // your hand in the order it is shown: sorted, with a just-drawn tile at the end
      const s = this.state; if (!s || this.my == null || s.phase !== 'play') return [];
      const d = s.turn === this.my && s.lastDraw != null && s.hands[this.my].includes(s.lastDraw) ? s.lastDraw : null;
      const h = s.hands[this.my].filter(x => x !== d).sort((a, b) => kindOf(a) - kindOf(b) || a - b); if (d != null) h.push(d); return h;
    }
    layout(anim) {
      const s = this.state, tg = this.targets(s), seen = new Set();
      for (const [id, t] of tg) {
        seen.add(id); let m = this.tiles.get(id);
        const geoK = t.face ? kindOf(id) : null;
        if (!m) { m = tileMesh(id, t.face); this.tileG.add(m); this.tiles.set(id, m);
          /* a new tile comes off the wall */
          const w = this.toWorld(s.turn >= 0 ? s.turn : 0, 0, D.wallZ); m.position.set(anim ? w.x : t.x, anim ? TY + .6 : t.y, anim ? w.z : t.z); m.rotation.set(t.rx, t.ry, 0); m.scale.setScalar(t.sc); }
        if (m.userData.k !== geoK) { m.geometry = tileGeo(geoK); m.userData.k = geoK; }
        m.material = t.last ? matHi() : mat(); m.userData.hand = !!t.hand;
        const dur = anim ? 340 : 1;
        E.tween(m.position, { x: t.x, y: t.y, z: t.z }, { dur, ease: 'outCubic' }); E.tween(m.rotation, { x: t.rx, y: t.ry, z: 0 }, { dur, ease: 'outCubic' }); E.tween(m.scale, { x: t.sc, y: t.sc, z: t.sc }, { dur, ease: 'outCubic' });
      }
      for (const [id, m] of this.tiles) if (!seen.has(id)) { this.tileG.remove(m); this.tiles.delete(id); }
      this.wallLook(s); this.centerLook(s);
    }
    async sync(state, ev) {
      const prev = this.state, fresh = !prev || !ev; this.state = state; const t = this.ctx.t;
      if (fresh || state.handNo !== (prev && prev.handNo) || (prev && prev.phase === 'setup')) { for (const m of this.tiles.values()) this.tileG.remove(m); this.tiles.clear(); }
      this.sel = null; this.hi = -1;
      /* say what happened: claims, kongs, bonus tiles, wins */
      for (const st of state.steps || []) for (const e of st.ev || []) this.say(e, prev);
      const L = state.last; if (L && L.t === 'discard') this.ctx.sfx('clack');
      this.layout(!fresh); if (this.extraLook) this.extraLook(state);
      if (state.phase === 'setup') this.showSetup(state); else if (state.round_ && (state.phase === 'hand' || state.res)) this.showBoard(state); else this.hideBoard();
      this.syncHud();
    }
    say(e, prev) {
      const t = this.ctx.t, nm = this.name(e.seat);
      if (e.t === 'flower' && prev && prev.phase !== 'setup') { this.ctx.toast(t('mjSays').flower(nm), 900); }
      if (e.t === 'pung' || e.t === 'kong' || e.t === 'chow') { this.ctx.toast(t('mjSays')[e.t](nm), 1300); this.ctx.sfx('claim'); }
      if (e.t === 'win') { this.ctx.toast(t('mjSays').win(nm), 2000); this.ctx.sfx('win'); }
    }
    setTurn(seat) { this.my = seat; this.sel = null; this.hi = -1; this.cursorOn = false; if (this.state) { if (this.state.phase === 'setup') this.showSetup(this.state); else if (this.state.round_ && this.state.phase === 'hand') this.showBoard(this.state); this.layout(true); } this.syncHud(); }
    pick(x, y) { const ms = [...this.tiles.values()].filter(m => m.userData.hand); const h = E.pick(x, y, ms); return h ? h.object.userData.id : null; }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null) return; const s = this.state; if (s.phase !== 'play' || s.turn !== this.my) return;
      const id = this.pick(x, y); if (id == null) { if (this.sel != null) { this.sel = null; this.layout(true); this.syncHud(); } return; }
      if (this.sel === id) { this.discard(id); return; }
      this.sel = id; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick'); this.layout(true); this.syncHud();
    }
    discard(id) { this.sel = null; this.ctx.onMove({ t: 'discard', id }); this.ctx.event && this.ctx.event('discard'); }
    hwCycle(d) { const l = this.hwTiles(); if (!l.length) return; this.cursorOn = true; this.hi = ((this.hi < 0 ? l.length : this.hi) + d + l.length) % l.length; this.sel = l[this.hi]; this.ctx.sfx('tick'); this.layout(true); this.syncHud(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      const s = this.state; if (!s || this.my == null) return;
      if (s.phase === 'setup') return this.act('start');
      if (s.phase === 'hand') return this.ctx.onMove({ t: 'next' });
      if (s.phase === 'claim') return this.ctx.onMove({ t: 'pass' });
      if (this.sel != null) return this.discard(this.sel);
      this.hwCycle(-1);
    }
    /* the bar: winning, kongs and claims */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker mahjong'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || me == null || this.ctx.spectator() || this.my == null || s.phase === 'setup' || s.phase === 'hand') { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const img = k => `<img class="mj-ti" src="${tileImg(k)}" alt="">`; let h = '';
      if (s.phase === 'claim') {
        const C = s.claim, c = C.q[C.i], k = kindOf(C.id);
        const btn = o => o.t === 'win' ? `<button class="ta go" data-act="claim" data-v="win">${t('mjWin')}</button>` : o.t === 'chow' ? `<button class="ta" data-act="claim" data-v="chow:${o.lo}">${t('mjChow')} ${[o.lo, o.lo + 1, o.lo + 2].map(img).join('')}</button>` : `<button class="ta" data-act="claim" data-v="${o.t}">${t(o.t === 'pung' ? 'mjPung' : 'mjKong')}</button>`;
        h = `<p class="hud-note">${img(k)} ${t(C.rob ? 'mjRobQ' : 'mjClaimQ', this.name(C.from))}</p><div class="tray-act mj-claims">${c.opts.map(btn).join('')}<button class="ta" data-act="claim" data-v="pass">${t('mjPass')}</button></div>`;
      } else {
        const so = selfOptions(s, this.my), parts = [];
        for (const o of so) parts.push(o.t === 'win' ? `<button class="ta go" data-act="self" data-v="win">${t('mjSelfWin')}</button>` : `<button class="ta" data-act="self" data-v="kong:${o.k}:${o.how}">${t('mjKong')} ${img(o.k)}</button>`);
        if (this.sel != null) parts.push(`<button class="ta go" data-act="discard">${t('mjDiscard')} ${img(kindOf(this.sel))}</button>`);
        h = (parts.length ? `<div class="tray-act">${parts.join('')}</div>` : '') + (this.sel == null ? `<p class="hud-note">${t('mjDiscardHint')}</p>` : '');
      }
      this.hudEl.innerHTML = h; this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state; if (!s || this.my == null) return;
      if (a === 'claim') { if (v === 'pass') this.ctx.onMove({ t: 'pass' }); else if (v.startsWith('chow')) this.ctx.onMove({ t: 'chow', lo: +v.split(':')[1] }); else this.ctx.onMove({ t: v }); this.ctx.event && this.ctx.event('claim'); return; }
      if (a === 'self') { if (v === 'win') this.ctx.onMove({ t: 'win' }); else { const [, k, how] = v.split(':'); this.ctx.onMove({ t: 'kong', k: +k, how }); } return; }
      if (a === 'discard' && this.sel != null) return this.discard(this.sel);
      if (a === 'start') { this.ctx.onMove({ t: 'setup', min: this.setupSel.min, len: this.setupSel.len }); this.ctx.event && this.ctx.event('setup'); }
    }
    hwKey(k) { if (k === 'Escape' && this.sel != null) { this.sel = null; this.layout(true); this.syncHud(); return true; } return false; }
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board mj-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.my == null) return; this.ctx.sfx('tick'); const a = b.dataset.act;
          if (a === 'min') { this.setupSel.min = +b.dataset.v; this.showSetup(this.state); } if (a === 'len') { this.setupSel.len = b.dataset.v; this.showSetup(this.state); }
          if (a === 'start') this.act('start'); if (a === 'next') this.ctx.onMove({ t: 'next' }); }); }
      return this.boardEl;
    }
    showSetup(s) {
      this.setupSel = this.setupSel || { min: 3, len: 'east' };
      const t = this.ctx.t, el = this.boardBox(), sel = this.setupSel, mine = this.my != null && s.turn === this.ctx.mySeat();
      const mb = [[3, 'mjMin3', 'mjMin3s'], [1, 'mjMin1', 'mjMin1s'], [0, 'mjMin0', 'mjMin0s']].map(([v, a, b]) => `<button class="ta ${sel.min === v ? 'go' : ''}" data-act="min" data-v="${v}"><b>${t(a)}${v === 3 ? ' ★' : ''}</b><small>${t(b)}</small></button>`).join('');
      const lb = [['east', 'mjEast', 'mjEastS'], ['full', 'mjFull', 'mjFullS']].map(([v, a, b]) => `<button class="ta ${sel.len === v ? 'go' : ''}" data-act="len" data-v="${v}"><b>${t(a)}</b><small>${t(b)}</small></button>`).join('');
      el.innerHTML = `<div class="uno-b-in"><h3>${t('mjSetupQ')}</h3><p class="uno-b-sub">${t('mjSetupSub')}</p>${mine ? `<div class="uno-targets dm-modes">${mb}</div><h3 style="margin-top:14px">${t('mjLenQ')}</h3><div class="uno-targets dm-modes">${lb}</div><button class="ta go big" style="margin-top:14px" data-act="start">${t('mjStart')}</button>` : `<p class="uno-b-note">${t('mjChoosing', this.name(s.turn))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    showBoard(s) {
      const t = this.ctx.t, r = s.round_, el = this.boardBox(), me = this.ctx.mySeat(), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const img = k => `<img class="mj-ti" src="${tileImg(k)}" alt="">`;
      let head, body = '';
      if (r.win < 0) head = t('mjDrawn');
      else {
        head = t('mjHandWon', this.name(r.win), r.faan) + ' · ' + (r.how === 'self' ? t('mjSelfDrawn') : r.how === 'rob' ? t('mjRobbed', this.name(r.from)) : t('mjOnDiscard', this.name(r.from)));
        const tiles = r.melds[r.win].flatMap(m => m.tiles).concat(r.hands[r.win].slice().sort((a, b) => kindOf(a) - kindOf(b))).map(id => img(kindOf(id))).join('');
        body = `<div class="mj-hand">${tiles}</div><ul class="mj-items">${r.items.map(([k, f]) => `<li><span>${esc(t('mjItems')[k] || k)}</span><b>${f}</b></li>`).join('')}</ul>`;
      }
      const rows = [0, 1, 2, 3].sort((a, b) => s.score[b] - s.score[a]).map(i => `<tr class="${i === r.win ? 'won' : ''}"><td><i style="background:${SEATC[i]}"></i>${esc(this.name(i))} <small>${WINDS[(i - r.dealer + 4) % 4]}</small></td><td>${r.pay[i] > 0 ? '+' + r.pay[i] : r.pay[i] < 0 ? '<span>' + r.pay[i] + '</span>' : '0'}</td><td><b>${s.score[i]}</b></td></tr>`).join('');
      const over = !!s.res, mine = !over && this.my != null && s.turn === me;
      const foot = over ? `<p class="uno-b-note">${t('mjGameOver')}</p>` : mine ? `<button class="ta go big" data-act="next">${t('mjNext')}</button>` : `<p class="uno-b-note">${t('mjNextBy', esc(this.name(s.turn)))}</p>`;
      el.innerHTML = `<div class="uno-b-in"><h3>${t('mjHandN', r.hand)} · ${t('mjRound')[r.round]}</h3><p class="uno-b-sub">${esc(head)}</p>${body}<table><tr><th></th><th>${t('mjThis')}</th><th>${t('mjTotal')}</th></tr>${rows}</table>${foot}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideBoard() { if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    win() { let k = 0; for (const m of this.tiles.values()) if (k < 40) GN.hop(m, (k++) * 20, .2); }
    demo() {
      let s = rules.init({ n: 4, first: 0, seed: 11 }); s = rules.apply(s, { t: 'setup', min: 3, len: 'east' }, 0);
      for (let k = 0; k < 18; k++) { const seat = rules.turn(s); s = rules.apply(s, ai(s, seat, 'normal', () => .4), seat); if (s.phase === 'hand') break; }
      this.sync(s, null);
    }
  }
  /* shared with the other versions of Mahjong */
  Object.assign(GN.MJ, { tileGeo, mat, matHi, tileMesh, atlasTex, tileImg, drawFace, FONT, MW, MHt, MT, TY, WINDS, D, SEATC, TableView: View });
  GN.register({
    id: 'mahjong', family: 'mahjong', min: 2, max: 4, soloMax: 3, soloCounts: [4], theme: 'mahjong',
    seatColor: (s, seat) => SEATC[seat % 4],
    seatMark: (s, seat) => s && s.phase !== 'setup' ? WINDS[seatWind(s, seat)] : '',
    chip: (s, seat) => s && s.score ? '★ ' + s.score[seat] : '',
    myStatus: s => ({ setup: 'mjSetupS', hand: 'mjNextS', claim: 'mjClaimS' }[s.phase] || 'mjPlayS'),
    overSub: (res, t, nm) => res && res.score ? res.winners.map(i => t('mjOverSub', nm(i) || t('cpuN', i), res.score[i])).join(' · ') : '',
    aiPace: s => s.phase === 'hand' ? 6000 : s.phase === 'claim' ? 380 : 520, overDelay: () => 5000,
    hero: () => { const a = tileMesh(31 * 4), b = tileMesh(27 * 4), c = tileMesh(0); [a, b, c].forEach((m, i) => { m.rotation.set(-1.2, 0, (i - 1) * .2); m.position.set((i - 1) * .42, .3, 0); m.scale.setScalar(1.6); }); return [a, b, c]; },
    ...rules, ai, View,
  });
})();
