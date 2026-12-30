/* Japanese (Riichi) Mahjong, one of Game Night's Mahjong versions. Rules of the European Mahjong Association
   (EMA Riichi rulebook): 136 tiles (no flowers, no red fives), 30,000 points each, East and South rounds (or East only).
   A win needs at least one yaku. Riichi (a concealed ready hand, 1,000 stick) with ippatsu and ura dora; dora and a new
   kan dora for every quad; furiten (own discards, a missed win, and for the rest of the hand after riichi); chi (from the
   left), pon, kan, robbing a quad, winning on the replacement tile, last tile wins; several players may ron the same tile.
   Fu and han make the score; mangan at 5 han (or 4 han 30 fu, 3 han 60 fu), haneman 6-7, baiman 8-10, sanbaiman 11+,
   yakuman 13 (not cumulative). Counters add 300 a hand; exhaustive draw pays 3,000 from noten to tenpai players;
   East stays on after winning or being tenpai at a draw. */
(function () {
  'use strict';
  const T = THREE, MJ = GN.MJ, kindOf = MJ.kindOf, counts = MJ.counts, decompose = MJ.decompose, shantenStd = MJ.shanten;
  const isHonor = k => k >= 27, isTerm = k => k < 27 && (k % 9 === 0 || k % 9 === 8), isTH = k => isHonor(k) || isTerm(k);
  const suitOf = k => k < 27 ? Math.floor(k / 9) : -1, isDragon = k => k >= 31, isWind = k => k >= 27 && k <= 30;
  const ORPH = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33], GREEN = new Set([10, 11, 12, 14, 16, 32]);
  const doraOf = k => k < 27 ? Math.floor(k / 9) * 9 + (k % 9 + 1) % 9 : k <= 30 ? 27 + (k - 27 + 1) % 4 : { 33: 32, 32: 31, 31: 33 }[k]; // white, green, red, white
  const LENS = ['east', 'south'];
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const seatWind = (s, seat) => (seat - s.dealer + 4) % 4;
  const up100 = x => Math.ceil(x / 100) * 100;

  /* ---------------- hand shapes ---------------- */
  const isChiitoi = c => c.filter(v => v === 2).length === 7 && c.every(v => v === 0 || v === 2);
  const isKokushi = c => ORPH.every(k => c[k] >= 1) && ORPH.some(k => c[k] === 2) && c.reduce((a, v) => a + v, 0) === 14;
  const complete = (c, mc) => (mc === 0 && (isChiitoi(c) || isKokushi(c))) || decompose(c.slice()).some(d => d.sets.length + mc === 4);
  function waits(conc, mc) { const c = counts(conc), out = []; for (let k = 0; k < 34; k++) { if (c[k] >= 4) continue; c[k]++; if (complete(c, mc)) out.push(k); c[k]--; } return out; }
  function shanten(c, mc) {
    let v = shantenStd(c.slice(), mc);
    if (mc === 0) { const pairs = c.filter(x => x >= 2).length, kinds = c.filter(x => x > 0).length; v = Math.min(v, 6 - pairs + Math.max(0, 7 - kinds)); const o = ORPH.filter(k => c[k] > 0).length; v = Math.min(v, 13 - o - (ORPH.some(k => c[k] >= 2) ? 1 : 0)); }
    return v;
  }

  /* ---------------- scoring a winning hand ---------------- */
  function scoreOne(s, seat, h, ctx) {
    /* h: { type, sets: [{t:'chow'|'pung'|'kong', k, open, closedP}], pair, wait, kinds:[all kinds incl. kongs], menzen } */
    const Y = [], sw = 27 + seatWind(s, seat), rw = 27 + s.round, menzen = h.menzen, tsumo = !!ctx.tsumo;
    const kinds = h.kinds, sets = h.sets || [], pungs = sets.filter(x => x.t !== 'chow'), chows = sets.filter(x => x.t === 'chow');
    const all = (f) => kinds.every(f), suits = new Set(kinds.filter(k => k < 27).map(suitOf)), honors = kinds.some(isHonor);
    /* yakuman */
    const YM = [];
    if (h.type === 'kokushi') YM.push('kokushi');
    if (ctx.tenhou) YM.push('tenhou'); if (ctx.chiihou) YM.push('chiihou');
    if (h.type === 'std') {
      if (pungs.filter(p => p.closedP).length === 4) YM.push('suuankou');
      if (pungs.filter(p => p.t === 'kong').length === 4) YM.push('suukantsu');
      if (pungs.filter(p => isDragon(p.k)).length === 3) YM.push('daisangen');
      const wp = pungs.filter(p => isWind(p.k)).length; if (wp === 4) YM.push('daisuushii'); else if (wp === 3 && isWind(h.pair)) YM.push('shousuushii');
      if (all(isTerm)) YM.push('chinroutou');
      if (menzen && suits.size === 1 && !honors && !sets.some(x => x.fromMeld)) { const su = [...suits][0], cc = ctx.conc; const need = [3, 1, 1, 1, 1, 1, 1, 1, 3]; if (need.every((n, r) => cc[su * 9 + r] >= n)) YM.push('chuuren'); }
    }
    if (all(isHonor)) YM.push('tsuuiisou'); if (all(k => GREEN.has(k))) YM.push('ryuuiisou');
    if (YM.length) return { yakuman: true, yaku: [[YM[0], 13]], han: 13, fu: 0, base: 8000 };
    /* ordinary yaku */
    const add = (n, h1) => Y.push([n, h1]);
    if (s.riichi[seat] === 2) add('dbl_riichi', 2); else if (s.riichi[seat] === 1) add('riichi', 1);
    if (s.riichi[seat] && s.ippatsu[seat]) add('ippatsu', 1);
    if (menzen && tsumo) add('tsumo', 1);
    const yakuhaiPair = k => isDragon(k) || k === sw || k === rw;
    const pinfu = h.type === 'std' && menzen && chows.length === 4 && !yakuhaiPair(h.pair) && h.wait === 'ryanmen';
    if (pinfu) add('pinfu', 1);
    if (all(k => !isTH(k))) add('tanyao', 1);
    if (h.type === 'std') {
      const key = x => x.k, cs = chows.map(key).sort((a, b) => a - b); let dup = 0; const seen = {}; for (const k of cs) { seen[k] = (seen[k] || 0) + 1; } for (const k in seen) dup += Math.floor(seen[k] / 2);
      if (menzen && dup === 2) add('ryanpeikou', 3); else if (menzen && dup === 1) add('iipeikou', 1);
      for (const p of pungs) { if (isDragon(p.k)) add('yakuhai_dragon', 1); if (p.k === sw) add('yakuhai_seat', 1); if (p.k === rw) add('yakuhai_round', 1); }
      const starts = r => [0, 1, 2].every(su => chows.some(c => c.k === su * 9 + r)); for (let r = 0; r < 7; r++) if (starts(r)) { add('sanshoku', menzen ? 2 : 1); break; }
      for (let su = 0; su < 3; su++) if ([0, 3, 6].every(r => chows.some(c => c.k === su * 9 + r))) { add('ittsu', menzen ? 2 : 1); break; }
      const hasTH = x => x.t === 'chow' ? isTerm(x.k) || isTerm(x.k + 2) : isTH(x.k);
      if (chows.length && sets.every(hasTH) && isTH(h.pair)) { if (honors) add('chanta', menzen ? 2 : 1); else add('junchan', menzen ? 3 : 2); }
      for (let r = 0; r < 9; r++) if ([0, 1, 2].every(su => pungs.some(p => p.k === su * 9 + r))) { add('sanshoku_pon', 2); break; }
      if (pungs.filter(p => p.closedP).length === 3) add('sanankou', 2);
      if (pungs.filter(p => p.t === 'kong').length === 3) add('sankantsu', 2);
      if (pungs.length === 4) add('toitoi', 2);
      if (pungs.filter(p => isDragon(p.k)).length === 2 && isDragon(h.pair)) add('shousangen', 2);
    }
    if (h.type === 'chiitoi') add('chiitoitsu', 2);
    if (all(isTH) && (h.type === 'chiitoi' || !chows.length)) add('honroutou', 2);
    if (suits.size === 1 && honors) add('honitsu', menzen ? 3 : 2); else if (suits.size === 1 && !honors) add('chinitsu', menzen ? 6 : 5);
    if (ctx.rinshan) add('rinshan', 1); if (ctx.chankan) add('chankan', 1); if (ctx.haitei) add('haitei', 1); if (ctx.houtei) add('houtei', 1);
    let han = Y.reduce((a, y) => a + y[1], 0);
    if (!han && !ctx.renhou) return null; // no yaku, no win (dora don't count)
    /* dora */
    if (han) {
      const dk = s.doraInd.slice(0, s.doraN).map(kindOf).map(doraOf); let d = 0; for (const k of kinds) d += dk.filter(x => x === k).length; if (d) Y.push(['dora', d]); han += d;
      if (s.riichi[seat]) { const ura = s.uraInd.slice(0, s.doraN).map(kindOf).map(doraOf); let u = 0; for (const k of kinds) u += ura.filter(x => x === k).length; if (u) Y.push(['ura', u]); han += u; }
    }
    /* fu */
    let fu;
    if (h.type === 'chiitoi') fu = 25;
    else if (pinfu && tsumo) fu = 20;
    else {
      fu = 20; if (menzen && !tsumo) fu += 10; if (tsumo) fu += 2;
      for (const p of pungs) { let f = isTH(p.k) ? 4 : 2; if (p.closedP) f *= 2; if (p.t === 'kong') f *= 4; fu += f; }
      if (yakuhaiPair(h.pair)) fu += 2;
      if (h.wait === 'kanchan' || h.wait === 'penchan' || h.wait === 'tanki') fu += 2;
      fu = Math.ceil(fu / 10) * 10; if (!menzen && fu === 20) fu = 30;
    }
    let base = han >= 11 ? 6000 : han >= 8 ? 4000 : han >= 6 ? 3000 : han >= 5 ? 2000 : Math.min(2000, fu * Math.pow(2, han + 2));
    if ((han === 4 && fu >= 30) || (han === 3 && fu >= 60)) base = 2000;
    if (ctx.renhou && base < 2000) return { yakuman: false, yaku: [['renhou', 5]], han: 5, fu: 0, base: 2000 }; // renhou counts alone, as a mangan
    return { yakuman: false, yaku: Y, han, fu, base };
  }
  /* the best score for seat holding these concealed tiles (14 with the winning tile); null if not a win with a yaku */
  function evalWin(s, seat, conc, ctx) {
    const c = counts(conc), melds = s.melds[seat], mc = melds.length, menzen = melds.every(m => !m.open), wk = kindOf(ctx.win);
    const meldSets = melds.map(m => ({ t: m.t === 'chi' ? 'chow' : m.t === 'kan' ? 'kong' : 'pung', k: m.k, open: m.open, closedP: m.t !== 'chi' && !m.open, fromMeld: true }));
    const meldKinds = melds.flatMap(m => m.tiles.map(kindOf));
    const allKinds = conc.map(kindOf).concat(meldKinds);
    const cx = Object.assign({ conc: c }, ctx); let best = null;
    const take = r => { if (r && (!best || r.base > best.base || (r.base === best.base && r.han > best.han))) best = r; };
    if (mc === 0 && isKokushi(c)) take(scoreOne(s, seat, { type: 'kokushi', kinds: allKinds, menzen }, cx));
    if (mc === 0 && isChiitoi(c)) take(scoreOne(s, seat, { type: 'chiitoi', kinds: allKinds, menzen, wait: 'tanki' }, cx));
    for (const d of decompose(c.slice())) {
      if (d.sets.length + mc !== 4) continue;
      /* every way the winning tile could have finished the hand: it decides the wait and whether a triplet counts as concealed */
      const opts = [];
      d.sets.forEach((x, i) => { if (x.t === 'pung' && x.k === wk) opts.push({ i, wait: 'shanpon' }); if (x.t === 'chow' && wk >= x.k && wk <= x.k + 2) { const r = x.k % 9, pos = wk - x.k; opts.push({ i, wait: pos === 1 ? 'kanchan' : (pos === 2 && r === 0) || (pos === 0 && r === 6) ? 'penchan' : 'ryanmen' }); } });
      if (d.pair === wk) opts.push({ i: -1, wait: 'tanki' });
      for (const o of opts) {
        const sets = d.sets.map((x, i) => ({ t: x.t, k: x.k, open: false, closedP: x.t === 'pung' && !(i === o.i && !ctx.tsumo) })).concat(meldSets);
        take(scoreOne(s, seat, { type: 'std', sets, pair: d.pair, wait: o.wait, kinds: allKinds, menzen }, cx));
      }
    }
    return best;
  }
  const furiten = (s, seat) => s.furT[seat] || s.furR[seat] || waits(s.hands[seat], s.melds[seat].length).some(k => s.allDisc[seat].includes(k));

  /* ---------------- the table ---------------- */
  function draw(s, seat, rinshan) {
    let id;
    if (rinshan) { if (!s.rinshan.length) return null; id = s.rinshan.shift(); if (s.wall.length) { s.rinshan.push(s.wall.pop()); s.back++; } } /* the dead wall stays at 14: a live tile replaces the one taken */
    else { if (!s.wall.length) return null; id = s.wall.shift(); s.front++; }
    s.hands[seat].push(id); s.lastDraw = id; s.furT[seat] = false; s.drawn[seat]++; return id;
  }
  function deal(s) {
    const ids = Array.from({ length: 136 }, (_, i) => i); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    Object.assign(s, { rinshan: ids.slice(122, 126), doraInd: ids.slice(126, 131), uraInd: ids.slice(131, 136), wall: ids.slice(0, 122), hands: [[], [], [], []], melds: [[], [], [], []], flowers: [[], [], [], []], discards: [[], [], [], []], allDisc: [[], [], [], []],
      riichi: [0, 0, 0, 0], riichiAt: [-1, -1, -1, -1], ippatsu: [false, false, false, false], furT: [false, false, false, false], furR: [false, false, false, false], drawn: [0, 0, 0, 0], discN: [0, 0, 0, 0],
      calls: 0, kans: 0, doraN: 1, phase: 'play', claim: null, lastDiscard: null, afterKan: false, kuikae: null, round_: null, events: [], front: 52, back: 0 });
    for (let r = 0; r < 13; r++) for (let k = 0; k < 4; k++) s.hands[(s.dealer + k) % 4].push(s.wall.shift());
    s.turn = s.dealer; s.drawn = [0, 0, 0, 0]; draw(s, s.dealer, false);
  }
  function endHand(s, wins, from) {
    /* wins: [{seat, res, how}] or [] for a draw */
    const pay = [0, 0, 0, 0], start = s.score.slice(); let tenpai = null, dealerStays = false;
    if (wins.length) {
      wins.forEach((w, n) => {
        const b = w.res.base, dealerWin = w.seat === s.dealer, hon = n === 0 ? s.honba : 0;
        if (w.how === 'tsumo') { for (let k = 0; k < 4; k++) if (k !== w.seat) { const p = up100(b * (dealerWin || k === s.dealer ? 2 : 1)) + 100 * hon; pay[k] -= p; pay[w.seat] += p; } }
        else { const p = up100(b * (dealerWin ? 6 : 4)) + 300 * hon; pay[from] -= p; pay[w.seat] += p; }
        if (dealerWin) dealerStays = true;
      });
      pay[wins[0].seat] += s.sticks * 1000; s.sticks = 0; // the riichi sticks on the table go to the first winner
    } else {
      tenpai = [0, 1, 2, 3].map(k => waits(s.hands[k], s.melds[k].length).length > 0); const nt = tenpai.filter(Boolean).length;
      if (nt > 0 && nt < 4) for (let k = 0; k < 4; k++) pay[k] += tenpai[k] ? 3000 / nt : -3000 / (4 - nt);
      dealerStays = tenpai[s.dealer];
    }
    for (let k = 0; k < 4; k++) s.score[k] += pay[k];
    s.round_ = { wins: wins.map(w => ({ seat: w.seat, how: w.how, yaku: w.res.yaku, han: w.res.han, fu: w.res.fu, base: w.res.base, yakuman: w.res.yakuman })), from, pay, tenpai, hands: s.hands.map(h => h.slice()), melds: GN.clone(s.melds),
      dora: s.doraInd.slice(0, s.doraN), ura: s.uraInd.slice(0, s.doraN), dealer: s.dealer, round: s.round, kyoku: s.kyoku, honba: s.honba, hand: s.handNo, start };
    if (dealerStays) s.honba++; else { s.honba = wins.length ? 0 : s.honba + 1; s.dealer = (s.dealer + 1) % 4; s.kyoku++; s.round = Math.floor(s.kyoku / 4); }
    s.phase = 'hand'; s.claim = null;
    const last = s.len === 'east' ? 4 : 8;
    if (s.kyoku >= last || s.handNo >= 40) { const top = Math.max(...s.score); s.res = { winners: [0, 1, 2, 3].filter(k => s.score[k] === top), score: s.score.slice() }; }
    const w0 = wins.length ? wins[0].seat : 0; s.turn = w0 < s.n ? w0 : 0;
  }
  const noCallsYet = s => s.calls === 0;
  function claimQueue(s, from, id, chankan) {
    const k = kindOf(id), q = [];
    for (let d = 1; d < 4; d++) {
      const seat = (from + d) % 4, h = s.hands[seat], c = counts(h), opts = [];
      const r = !furiten(s, seat) && evalWin(s, seat, h.concat([id]), { win: id, chankan, houtei: !chankan && !s.wall.length, renhou: s.drawn[seat] === 0 && noCallsYet(s) && seat !== s.dealer });
      if (r) opts.push({ t: 'ron' });
      if (!chankan && s.wall.length && !s.riichi[seat]) {
        if (c[k] >= 3 && s.kans < 4) opts.push({ t: 'kan' });
        if (c[k] >= 2) opts.push({ t: 'pon' });
        if (d === 1 && k < 27) { const rr = k % 9; for (const a of [-2, -1, 0]) { const lo = k + a; if (lo < k - rr || lo + 2 > k - rr + 8) continue; const need = [lo, lo + 1, lo + 2].filter(x => x !== k); if (need.every(x => c[x] > 0)) opts.push({ t: 'chi', lo }); } }
      }
      if (opts.length) q.push({ seat, opts, best: opts[0].t === 'ron' ? 3 : opts.some(o => o.t !== 'chi') ? 2 : 1, d });
    }
    return q.sort((a, b) => b.best - a.best || a.d - b.d);
  }
  const prio = t => t === 'ron' ? 3 : t === 'chi' ? 1 : 2;
  function startClaims(s, from, id, chankan) {
    s.claim = { id, from, q: claimQueue(s, from, id, chankan), i: 0, pend: null, rons: [], chankan: !!chankan, riichiDecl: !chankan && s.riichiAt[from] === s.discards[from].length - 1 && s.ippatsu[from] && s.discN[from] > 0 && s.lastRiichi === from };
    advance(s);
  }
  function advance(s) {
    const C = s.claim;
    /* ask the next player who could still beat what has been claimed; every player who can ron is asked (several may win) */
    while (C.i < C.q.length) { const nx = C.q[C.i]; const need = C.rons.length ? nx.best === 3 : (!C.pend || nx.best > prio(C.pend.opt.t)); if (!need) break; s.phase = 'claim'; s.turn = nx.seat; return; }
    s.claim = null; s.phase = 'play';
    const id = C.id, k = kindOf(id);
    /* anyone whose hand this tile completes but who did not ron is now furiten until their next draw (for the rest of the hand after riichi) */
    for (let d = 1; d < 4; d++) { const seat = (C.from + d) % 4; if (C.rons.includes(seat)) continue; const c = counts(s.hands[seat]); c[k]++; if (complete(c, s.melds[seat].length)) { s.furT[seat] = true; if (s.riichi[seat]) s.furR[seat] = true; } }
    if (C.rons.length) {
      const wins = C.rons.map(seat => ({ seat, how: 'ron', res: evalWin(s, seat, s.hands[seat].concat([id]), { win: id, chankan: C.chankan, houtei: !C.chankan && !s.wall.length, renhou: s.drawn[seat] === 0 && noCallsYet(s) && seat !== s.dealer }) }));
      if (C.chankan) { const m = s.melds[C.from].find(x => x.t === 'kan' && x.added && x.tiles.includes(id)); if (m) { m.t = 'pon'; m.tiles = m.tiles.filter(t => t !== id); delete m.added; } } else s.discards[C.from].pop();
      s.hands[wins[0].seat].push(id); for (const w of wins) s.events.push({ t: 'ron', seat: w.seat, from: C.from });
      if (C.riichiDecl) { s.riichi[C.from] = 0; s.score[C.from] += 1000; s.sticks--; } /* a riichi declared on the winning tile never completed */
      endHand(s, wins, C.from); return;
    }
    if (C.pend) {
      const seat = C.pend.seat, o = C.pend.opt, h = s.hands[seat]; let tiles = [id];
      if (s.riichiAt[C.from] === s.discards[C.from].length - 1) s.riichiAt[C.from] = -2; // the sideways riichi tile was taken: the next discard lies sideways
      s.discards[C.from].pop();
      if (o.t === 'chi') { for (const x of [o.lo, o.lo + 1, o.lo + 2]) if (x !== k) { const t = h.find(y => kindOf(y) === x); tiles.push(t); h.splice(h.indexOf(t), 1); } tiles.sort((a, b) => kindOf(a) - kindOf(b)); }
      else { for (let j = 0; j < (o.t === 'kan' ? 3 : 2); j++) { const t = h.find(y => kindOf(y) === k); tiles.push(t); h.splice(h.indexOf(t), 1); } }
      s.melds[seat].push({ t: o.t, k: o.t === 'chi' ? o.lo : k, tiles, open: true, from: C.from });
      s.calls++; s.ippatsu = [false, false, false, false]; s.furT[seat] = false; s.events.push({ t: o.t, seat, from: C.from }); s.turn = seat; s.lastDiscard = null; s.lastDraw = null;
      /* swap-calling is not allowed: no discarding the same tile (or the other end of the run) straight back */
      s.kuikae = o.t === 'chi' ? [k].concat(o.lo === k ? [k + 3] : o.lo + 2 === k ? [k - 3] : []).filter(x => x >= 0 && Math.floor(x / 9) === Math.floor(k / 9)) : [k];
      if (o.t === 'kan') { s.kans++; s.doraN++; s.kuikae = null; s.afterKan = true; if (draw(s, seat, true) === null) endHand(s, [], -1); } else s.afterKan = false;
      return;
    }
    if (C.chankan) { s.turn = C.from; s.afterKan = true; if (draw(s, C.from, true) === null) endHand(s, [], -1); return; }
    const seat = (C.from + 1) % 4; s.turn = seat; s.afterKan = false; s.kuikae = null;
    if (draw(s, seat, false) === null) endHand(s, [], -1);
  }
  function tsumoRes(s, seat) {
    if (s.lastDraw == null) return null;
    const first = s.drawn[seat] === 1 && noCallsYet(s) && s.discN[seat] === 0;
    return evalWin(s, seat, s.hands[seat], { win: s.lastDraw, tsumo: true, rinshan: s.afterKan, haitei: !s.afterKan && !s.wall.length, tenhou: first && seat === s.dealer, chiihou: first && seat !== s.dealer });
  }
  function selfOptions(s, seat) {
    const out = [], h = s.hands[seat], c = counts(h), mc = s.melds[seat].length;
    if (tsumoRes(s, seat)) out.push({ t: 'tsumo' });
    if (s.kans < 4 && s.wall.length) {
      for (let k = 0; k < 34; k++) if (c[k] === 4) {
        if (s.riichi[seat]) { if (kindOf(s.lastDraw) !== k) continue; const before = waits(h.filter(x => x !== s.lastDraw), mc).join(), after = waits(h.filter(x => kindOf(x) !== k), mc + 1).join(); if (before !== after) continue; } // a quad after riichi may not change the waits
        out.push({ t: 'kan', k, how: 'closed' });
      }
      if (!s.riichi[seat]) for (const m of s.melds[seat]) if (m.t === 'pon' && c[m.k] >= 1 && s.lastDraw != null) out.push({ t: 'kan', k: m.k, how: 'added' });
    }
    return out;
  }
  /* tiles that may be discarded now, and which of them leave a ready hand for riichi */
  function discardable(s, seat) { const h = s.hands[seat]; if (s.riichi[seat]) return s.lastDraw != null && h.includes(s.lastDraw) ? [s.lastDraw] : h.slice(-1); const ban = s.kuikae || []; const ok = h.filter(id => !ban.includes(kindOf(id))); return ok.length ? ok : h.slice(); }
  function riichiTiles(s, seat) {
    if (s.riichi[seat] || s.melds[seat].some(m => m.open) || s.score[seat] < 1000 || s.wall.length < 1 || s.lastDraw == null) return [];
    const h = s.hands[seat], out = [], seen = {}; for (const id of h) { const k = kindOf(id); if (seen[k] != null) { if (seen[k]) out.push(id); continue; } const ok = waits(h.filter(x => x !== id), s.melds[seat].length).length > 0; seen[k] = ok; if (ok) out.push(id); } return out;
  }
  function validMove(s, m, seat) {
    if (!m || s.res || seat !== s.turn) return false;
    if (s.phase === 'setup') return m.t === 'setup' && LENS.includes(m.len);
    if (s.phase === 'hand') return m.t === 'next';
    if (s.phase === 'claim') { const c = s.claim.q[s.claim.i]; return !!c && c.seat === seat && (m.t === 'pass' || c.opts.some(o => o.t === m.t && (o.t !== 'chi' || o.lo === m.lo))); }
    if (s.phase !== 'play') return false;
    if (m.t === 'tsumo' || m.t === 'kan') return selfOptions(s, seat).some(o => o.t === m.t && (o.t !== 'kan' || (o.k === m.k && o.how === m.how)));
    if (m.t === 'discard') return m.riichi ? riichiTiles(s, seat).includes(m.id) : discardable(s, seat).includes(m.id);
    return false;
  }
  function applyOne(s, m, seat) {
    s.mv++; s.events = []; const L = s.last = { t: m.t, seat };
    if (m.t === 'setup') { s.len = m.len; deal(s); return; }
    if (m.t === 'next') { s.handNo++; deal(s); return; }
    if (s.phase === 'claim') { const C = s.claim, c = C.q[C.i]; C.i++;
      if (m.t === 'ron') C.rons.push(seat); else if (m.t !== 'pass') { const opt = c.opts.find(o => o.t === m.t && (o.t !== 'chi' || o.lo === m.lo)); if (!C.pend || prio(opt.t) > prio(C.pend.opt.t)) C.pend = { seat, opt }; }
      L.claim = m.t; advance(s); return; }
    if (m.t === 'tsumo') { const r = tsumoRes(s, seat); s.events.push({ t: 'tsumo', seat }); endHand(s, [{ seat, how: 'tsumo', res: r }], -1); return; }
    if (m.t === 'kan') {
      const h = s.hands[seat]; s.ippatsu = [false, false, false, false]; s.calls++; /* any quad ends ippatsu and first-turn wins */
      if (m.how === 'closed') { const tiles = h.filter(id => kindOf(id) === m.k); s.hands[seat] = h.filter(id => kindOf(id) !== m.k); s.melds[seat].push({ t: 'kan', k: m.k, tiles, open: false }); s.kans++; s.doraN++; s.events.push({ t: 'kan', seat, closed: true }); s.afterKan = true; s.kuikae = null; if (draw(s, seat, true) === null) endHand(s, [], -1); return; }
      const id = h.find(x => kindOf(x) === m.k); s.hands[seat] = h.filter(x => x !== id); const meld = s.melds[seat].find(x => x.t === 'pon' && x.k === m.k); meld.t = 'kan'; meld.tiles.push(id); meld.added = true; s.kans++; s.doraN++;
      s.events.push({ t: 'kan', seat, added: true }); startClaims(s, seat, id, true); return; // another player may rob the quad
    }
    if (m.t === 'discard') {
      s.hands[seat] = s.hands[seat].filter(x => x !== m.id); s.discards[seat].push(m.id); s.allDisc[seat].push(kindOf(m.id)); s.lastDiscard = { id: m.id, seat }; L.id = m.id;
      if (s.riichiAt[seat] === -2) s.riichiAt[seat] = s.discards[seat].length - 1;
      if (s.riichi[seat] && !m.riichi) s.ippatsu[seat] = false;
      s.lastRiichi = m.riichi ? seat : -1;
      if (m.riichi) { s.riichi[seat] = s.discN[seat] === 0 && noCallsYet(s) ? 2 : 1; s.ippatsu[seat] = true; s.riichiAt[seat] = s.discards[seat].length - 1; s.score[seat] -= 1000; s.sticks++; s.events.push({ t: 'riichi', seat }); L.riichi = true; }
      s.discN[seat]++; s.afterKan = false; s.kuikae = null; s.lastDraw = null;
      startClaims(s, seat, m.id, false); return;
    }
  }
  const rules = {
    init({ n = 4, first = 0, seed }) {
      return { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, phase: 'setup', turn: 0, len: 'south', round: 0, kyoku: 0, dealer: first % 4, honba: 0, sticks: 0, handNo: 1, score: [30000, 30000, 30000, 30000],
        wall: [], rinshan: [], doraInd: [], uraInd: [], doraN: 1, hands: [[], [], [], []], melds: [[], [], [], []], flowers: [[], [], [], []], discards: [[], [], [], []], allDisc: [[], [], [], []], riichi: [0, 0, 0, 0], riichiAt: [-1, -1, -1, -1], ippatsu: [false, false, false, false],
        furT: [false, false, false, false], furR: [false, false, false, false], drawn: [0, 0, 0, 0], discN: [0, 0, 0, 0], calls: 0, kans: 0, claim: null, lastDiscard: null, lastDraw: null, afterKan: false, kuikae: null, res: null, round_: null, last: null, events: [], steps: [], mv: 0, front: 0, back: 0 };
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) {
      if (s.res) return [];
      const seat = s.turn;
      if (s.phase === 'setup') return LENS.map(len => ({ t: 'setup', len }));
      if (s.phase === 'hand') return [{ t: 'next' }];
      if (s.phase === 'claim') return s.claim.q[s.claim.i].opts.map(o => Object.assign({}, o)).concat([{ t: 'pass' }]);
      return selfOptions(s, seat).concat(discardable(s, seat).map(id => ({ t: 'discard', id })), riichiTiles(s, seat).map(id => ({ t: 'discard', id, riichi: true })));
    },
    apply(s, m, seat) {
      if (!validMove(s, m, seat)) return s;
      s = GN.clone(s); const evs = [];
      applyOne(s, m, seat); evs.push({ move: m, seat, ev: s.events.slice() });
      let guard = 0; /* computers filling an online table (fewer than 4 people) play inside the rules, so every screen agrees */
      while (!s.res && s.turn >= s.n && s.phase !== 'hand' && s.phase !== 'setup' && guard++ < 400) { const b = s.turn, mv = ai(s, b, s.botLevel || 'normal', () => rnd(s)); if (!mv || !validMove(s, mv, b)) break; applyOne(s, mv, b); evs.push({ move: mv, seat: b, ev: s.events.slice() }); }
      s.steps = evs; return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function visibleCount(s, seat) { const v = Array(34).fill(0); for (const id of s.hands[seat]) v[kindOf(id)]++; for (let k = 0; k < 4; k++) { for (const id of s.discards[k]) v[kindOf(id)]++; for (const m of s.melds[k]) for (const id of m.tiles) v[kindOf(id)]++; } for (const id of s.doraInd.slice(0, s.doraN)) v[kindOf(id)]++; return v; }
  function safety(s, seat, k) { /* how safe a tile is against players in riichi: their own discards, tiles thrown since, then suji and honours */
    let worst = 100;
    for (let o = 0; o < 4; o++) { if (o === seat || !s.riichi[o]) continue; let v;
      const disc = s.discards[o].map(kindOf); if (disc.includes(k) || s.allDisc[o].includes(k)) v = 100;
      else if (isHonor(k)) { const seen = visibleCount(s, seat)[k]; v = seen >= 3 ? 95 : seen === 2 ? 70 : 45; }
      else { const r = k % 9, suji = [r - 3, r + 3].filter(x => x >= 0 && x <= 8).map(x => k - r + x); v = suji.length && suji.every(x => disc.includes(x)) ? 65 : suji.some(x => disc.includes(x)) ? 45 : isTerm(k) ? 30 : 10; }
      worst = Math.min(worst, v); }
    return worst;
  }
  function ai(s, seat, level, rand = Math.random) {
    if (s.phase === 'setup') return { t: 'setup', len: 'south' };
    if (s.phase === 'hand') return { t: 'next' };
    const h = s.hands[seat], mc = s.melds[seat].length, sw = 27 + seatWind(s, seat), rw = 27 + s.round, yakuhai = k => isDragon(k) || k === sw || k === rw;
    if (s.phase === 'claim') {
      const c = s.claim.q[s.claim.i]; if (!c || c.seat !== seat) return { t: 'pass' };
      if (c.opts.some(o => o.t === 'ron')) return { t: 'ron' };
      if (level === 'easy' && rand() < .5) return { t: 'pass' };
      const k = kindOf(s.claim.id), cnt = counts(h), before = shanten(cnt, mc), anyRiichi = [0, 1, 2, 3].some(o => o !== seat && s.riichi[o]);
      if (anyRiichi && before >= 2) return { t: 'pass' };
      const hasYakuhai = s.melds[seat].some(m => m.t !== 'chi' && yakuhai(m.k)) || [...Array(34).keys()].some(x => yakuhai(x) && cnt[x] >= 3);
      const thCount = h.filter(id => isTH(kindOf(id))).length + s.melds[seat].reduce((a, m) => a + m.tiles.filter(id => isTH(kindOf(id))).length, 0);
      for (const o of c.opts) {
        const c2 = cnt.slice(); const used = o.t === 'chi' ? [o.lo, o.lo + 1, o.lo + 2].filter(x => x !== k) : Array(o.t === 'kan' ? 3 : 2).fill(k); for (const x of used) c2[x]--;
        const after = shanten(c2, mc + 1) + (o.t === 'kan' ? 0 : 0);
        const setKinds = o.t === 'chi' ? [o.lo, o.lo + 1, o.lo + 2] : [k];
        const yakuOK = (o.t !== 'chi' && yakuhai(k)) || hasYakuhai || (thCount <= (level === 'hard' ? 1 : 2) && setKinds.every(x => !isTH(x)));
        if (!yakuOK) continue;
        if (o.t === 'pon' && yakuhai(k) && after <= before) return o;
        if (after < before) return o;
      }
      return { t: 'pass' };
    }
    const so = selfOptions(s, seat);
    if (so.some(o => o.t === 'tsumo')) return { t: 'tsumo' };
    const kn = so.find(o => o.t === 'kan'); if (kn && level !== 'easy' && ![0, 1, 2, 3].some(o => o !== seat && s.riichi[o])) { const c2 = counts(h); if (kn.how === 'closed') { const b4 = shanten(c2, mc); c2[kn.k] = 0; if (shanten(c2, mc + 1) <= b4) return kn; } }
    const ds = discardable(s, seat); if (s.riichi[seat]) return { t: 'discard', id: ds[0] };
    const vis = visibleCount(s, seat), cnt = counts(h), danger = [0, 1, 2, 3].some(o => o !== seat && s.riichi[o]);
    const dk = s.doraInd.slice(0, s.doraN).map(kindOf).map(doraOf);
    let best = null, bv = -1e9; const seen = new Set(); const base = shanten(cnt, mc);
    for (const id of ds) {
      const k = kindOf(id); if (seen.has(k)) continue; seen.add(k);
      cnt[k]--; const sh = shanten(cnt, mc); let uke = 0;
      if (level !== 'easy' && sh <= 3) for (let x = 0; x < 34; x++) { if (4 - vis[x] - (x === k ? 0 : 0) <= 0) continue; cnt[x]++; if (shanten(cnt, mc) < sh) uke += Math.max(0, 4 - vis[x]); cnt[x]--; }
      cnt[k]++;
      let v = -sh * 100 + uke * (level === 'hard' ? 1.2 : .8);
      if (yakuhai(k) && cnt[k] >= 2) v -= 18; if (dk.includes(k)) v -= 6; if (isHonor(k) && cnt[k] === 1 && !yakuhai(k)) v += 8; if (isTerm(k)) v += 3;
      if (danger && level !== 'easy') { const sf = safety(s, seat, k); const fold = level === 'hard' ? base >= 2 : base >= 3; v += fold ? sf * 3 : sf * .4; }
      v += rand() * (level === 'easy' ? 60 : level === 'normal' ? 4 : 1);
      if (v > bv) { bv = v; best = id; }
    }
    /* declare riichi with a ready concealed hand (an easy computer sometimes forgets) */
    const rt = riichiTiles(s, seat);
    if (rt.includes(best) && (level !== 'easy' || rand() < .6)) return { t: 'discard', id: best, riichi: true };
    if (rt.length && level !== 'easy' && !ds.includes(best)) return { t: 'discard', id: rt[0], riichi: true };
    return { t: 'discard', id: best };
  }

  GN.MJR = { rules, ai, evalWin, waits, shanten, selfOptions, riichiTiles, discardable, doraOf, furiten };

  /* ---------------- words ---------------- */
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { mjriichi: 'Riichi Mahjong' }, tags: { mjriichi: 'Japanese rules: riichi, yaku and dora' },
      rules: { mjriichi: [
        '<b>Japanese (Riichi) Mahjong</b> for 4 (computers fill any empty seats), played by the rules of the European Mahjong Association. <b>136 tiles</b>: dots, bamboo and characters 1–9, winds and dragons, four of each; no flowers. Everyone starts with <b>30,000 points</b>.',
        'Draw, then discard. You win with <b>four sets and a pair</b>, <b>seven pairs</b>, or <b>Thirteen Orphans</b>. Sets are runs (chi, only from the player on your left), triplets (pon) or quads (kan, which earn a replacement tile from the dead wall).',
        '<b>Every win needs at least one yaku</b> (a scoring pattern): riichi, self-drawn with a concealed hand, all simples (tanyao), a triplet of dragons or of your seat or round wind, no-points hand (pinfu), seven pairs, all triplets, one suit, and more. Dora tiles add han but are not a yaku.',
        '<b>Riichi</b>: with a concealed hand one tile from winning, discard sideways and pay a 1,000-point stick. Your hand is then locked. Riichi is worth 1 han; winning within one go-around (no calls in between) adds <b>ippatsu</b>, and <b>ura dora</b> under the indicators count too.',
        '<b>Dora</b>: the tile after each face-up indicator in the dead wall (9 → 1, East → South → West → North → East, white → green → red → white). Each quad reveals another indicator.',
        '<b>Furiten</b>: you cannot win on a discard if one of your own discards would complete your hand, or if you let a winning tile pass since your last draw (after riichi: for the rest of the hand). You can still win by drawing.',
        'A win on a discard (<b>ron</b>) is paid by the discarder; several players may ron the same tile. A self-drawn win (<b>tsumo</b>) is paid by everyone, the dealer paying double. Han and fu set the score: <b>mangan</b> at 5 han (or 4 han 30 fu, 3 han 60 fu), <b>haneman</b> 6–7, <b>baiman</b> 8–10, <b>sanbaiman</b> 11+, <b>yakuman</b> 13.',
        'If the wall runs out, ready (tenpai) players receive 3,000 points in all from those who are not. The dealer stays on after winning or being tenpai at a draw, and each extra hand adds a counter worth 300. The game is an East and a South round (or East only).',
      ] },
      ctl: { mjriichi: [
        '<b>Phone:</b> tap a tile to lift it, tap again to discard. Riichi: tap Riichi, then the tile to throw sideways. Ron, Tsumo, Pon, Chi and Kan appear as buttons when you can use them.',
        '<b>Computer:</b> click the same way, or the arrow keys and Enter. Buttons work with Tab and Enter.',
        '<b>rabbit r1:</b> scroll to choose a tile, press the side button to discard. Calls come up as buttons.',
      ] },
      tut: { mjriichi: [
        { t: 'Choose how long to play, then tap Start.', k: 'Choose how long to play, then click Start.', r: 'Choose the length and Start.' },
        { t: 'Your turn: tap a tile you don\'t need, then tap it again to discard. Lone honours and far-off numbers go first.', k: 'Your turn: click a tile you don\'t need, then click it again to discard.', r: 'Scroll to a tile you don\'t need and press to discard it.' },
        { t: 'Remember: a win needs a yaku. The easiest: stay concealed and call Riichi when one tile from winning.', k: 'Remember: a win needs a yaku. The easiest: stay concealed and call Riichi when one tile from winning.', r: 'A win needs a yaku: stay concealed and Riichi when ready.' },
      ] },
      rjLenQ: 'How long?', rjEast: 'East round', rjEastS: 'quick: 4+ hands', rjSouth: 'East and South', rjSouthS: 'the standard game: 8+ hands', rjStart: 'Start',
      rjRon: 'Ron!', rjTsumo: 'Tsumo!', rjRiichi: 'Riichi', rjRiichiPick: 'Riichi: tap the tile to discard sideways', rjCancel: 'Cancel', rjPon: 'Pon', rjChi: 'Chi', rjKan: 'Kan', rjPass: 'Pass', rjDiscard: 'Discard',
      rjClaimQ: n => `${n} discarded this tile`, rjRobQ: n => `${n} added a quad with this tile: rob it?`, rjLocked: 'Riichi: discard the tile you drew (or win)', rjNoSwap: 'You can\'t discard that tile straight after calling', rjHint: 'Tap a tile, then tap it again to discard',
      rjSays: { pon: n => `${n}: Pon!`, chi: n => `${n}: Chi!`, kan: n => `${n}: Kan!`, ron: n => `${n}: Ron!`, tsumo: n => `${n}: Tsumo!`, riichi: n => `${n}: Riichi!` },
      rjWinRon: (n, f) => n === 'You' ? `You win by ron from ${f}` : `${n} wins by ron from ${f === 'You' ? 'you' : f}`, rjWinTsumo: n => n === 'You' ? 'You win by tsumo' : `${n} wins by tsumo`, rjDraw: 'Exhaustive draw: the wall is empty', rjTenpai: 'Tenpai', rjNoten: 'Noten',
      rjHanFu: (h, f) => f ? `${h} han ${f} fu` : `${h} han`, rjLimits: { 2000: 'Mangan', 3000: 'Haneman', 4000: 'Baiman', 6000: 'Sanbaiman', 8000: 'Yakuman' }, rjDora: 'Dora indicators', rjUra: 'Ura dora',
      rjRound: (r, k) => `${['East', 'South', 'West', 'North'][r]} ${k}`, rjHonba: n => `${n} counter${n === 1 ? '' : 's'}`, rjNext: 'Next hand', rjNextBy: n => `${n} starts the next hand…`, rjGameOver: 'Game over',
      rjYaku: { riichi: 'Riichi', dbl_riichi: 'Double riichi', ippatsu: 'Ippatsu', tsumo: 'Menzen tsumo (self-drawn)', pinfu: 'Pinfu (no points)', tanyao: 'Tanyao (all simples)', iipeikou: 'Iipeikou (twin runs)', ryanpeikou: 'Ryanpeikou (two twin runs)', yakuhai_dragon: 'Dragon triplet', yakuhai_seat: 'Seat wind triplet', yakuhai_round: 'Round wind triplet', sanshoku: 'Sanshoku (same run, three suits)', ittsu: 'Ittsu (straight 1-9)', chanta: 'Chanta (terminals and honours in every set)', junchan: 'Junchan (terminals in every set)', sanshoku_pon: 'Sanshoku doukou (same triplet, three suits)', sanankou: 'San ankou (three concealed triplets)', sankantsu: 'San kantsu (three quads)', toitoi: 'Toitoi (all triplets)', shousangen: 'Shousangen (little three dragons)', honroutou: 'Honroutou (all terminals and honours)', chiitoitsu: 'Chiitoitsu (seven pairs)', honitsu: 'Honitsu (one suit with honours)', chinitsu: 'Chinitsu (one suit)', rinshan: 'Rinshan kaihou (win on a quad replacement)', chankan: 'Chankan (robbing a quad)', haitei: 'Haitei (last tile)', houtei: 'Houtei (last discard)', renhou: 'Renhou (win before your first draw)', dora: 'Dora', ura: 'Ura dora', kokushi: 'Kokushi musou (Thirteen Orphans)', tenhou: 'Tenhou (dealer\'s first draw)', chiihou: 'Chiihou (first draw)', suuankou: 'Suuankou (four concealed triplets)', suukantsu: 'Suukantsu (four quads)', daisangen: 'Daisangen (big three dragons)', shousuushii: 'Shousuushii (little four winds)', daisuushii: 'Daisuushii (big four winds)', chinroutou: 'Chinroutou (all terminals)', chuuren: 'Chuuren poutou (nine gates)', tsuuiisou: 'Tsuuiisou (all honours)', ryuuiisou: 'Ryuuiisou (all green)' },
      rjPlayS: 'Draw and discard', rjClaimS: 'Call the discard?', rjSetupS: 'Choose the game', rjNextS: 'Start the next hand', rjOverSub: (n, p) => `${n}: ${p.toLocaleString()} points`,
    });
    add('es', {
      names: { mjriichi: 'Mahjong Riichi' }, tags: { mjriichi: 'Reglas japonesas: riichi, yaku y dora' },
      rules: { mjriichi: [
        '<b>Mahjong japonés (Riichi)</b> para 4 (las computadoras llenan los asientos vacíos), con las reglas de la Asociación Europea de Mahjong. <b>136 fichas</b>: círculos, bambúes y caracteres del 1 al 9, vientos y dragones, cuatro de cada una; sin flores. Todos empiezan con <b>30.000 puntos</b>.',
        'Roba y descarta. Ganas con <b>cuatro juegos y una pareja</b>, <b>siete parejas</b> o los <b>Trece huérfanos</b>. Los juegos son escaleras (chi, solo del jugador a tu izquierda), tríos (pon) o cuartetos (kan, que dan una ficha de reposición de la muralla muerta).',
        '<b>Toda victoria necesita al menos un yaku</b> (una combinación que puntúa): riichi, robada con la mano oculta, todo simples (tanyao), un trío de dragones o de tu viento o el de la ronda, mano sin puntos (pinfu), siete parejas, todo tríos, un solo palo y más. Las dora suman han pero no son un yaku.',
        '<b>Riichi</b>: con la mano oculta a una ficha de ganar, descarta de lado y paga un palito de 1.000 puntos. Tu mano queda bloqueada. Riichi vale 1 han; ganar en la misma vuelta (sin llamadas entre medias) suma <b>ippatsu</b>, y cuentan también las <b>ura dora</b> bajo los indicadores.',
        '<b>Dora</b>: la ficha siguiente a cada indicador boca arriba en la muralla muerta (9 → 1, Este → Sur → Oeste → Norte → Este, blanco → verde → rojo → blanco). Cada cuarteto revela otro indicador.',
        '<b>Furiten</b>: no puedes ganar con un descarte si uno de tus propios descartes completaría tu mano, o si dejaste pasar una ficha ganadora desde tu último robo (tras riichi: hasta el final de la mano). Sí puedes ganar robando.',
        'Ganar con un descarte (<b>ron</b>) lo paga quien descartó; varios jugadores pueden hacer ron con la misma ficha. Ganar robando (<b>tsumo</b>) lo pagan todos, y la mano paga el doble. Han y fu dan la puntuación: <b>mangan</b> con 5 han (o 4 han 30 fu, 3 han 60 fu), <b>haneman</b> 6–7, <b>baiman</b> 8–10, <b>sanbaiman</b> 11+, <b>yakuman</b> 13.',
        'Si se acaba la muralla, los jugadores listos (tenpai) reciben 3.000 puntos en total de los que no lo están. La mano sigue si gana o si está tenpai en tablas, y cada mano extra suma un contador que vale 300. La partida es una ronda del Este y otra del Sur (o solo Este).',
      ] },
      ctl: { mjriichi: [
        '<b>Teléfono:</b> toca una ficha para levantarla y otra vez para descartarla. Riichi: toca Riichi y luego la ficha que tiras de lado. Ron, Tsumo, Pon, Chi y Kan aparecen como botones cuando puedes usarlos.',
        '<b>Computadora:</b> haz clic igual, o usa las flechas y Enter. Los botones funcionan con Tab y Enter.',
        '<b>rabbit r1:</b> gira para elegir una ficha y pulsa el botón lateral para descartarla. Las llamadas aparecen como botones.',
      ] },
      tut: { mjriichi: [
        { t: 'Elige cuánto jugar y toca Empezar.', k: 'Elige cuánto jugar y haz clic en Empezar.', r: 'Elige la duración y Empezar.' },
        { t: 'Tu turno: toca una ficha que no necesites y tócala otra vez para descartarla. Primero honores sueltos y números lejanos.', k: 'Tu turno: haz clic en una ficha que no necesites y otra vez para descartarla.', r: 'Gira hasta una ficha que no necesites y pulsa para descartarla.' },
        { t: 'Recuerda: para ganar hace falta un yaku. Lo más fácil: mano oculta y Riichi cuando te falte una ficha.', k: 'Recuerda: para ganar hace falta un yaku. Lo más fácil: mano oculta y Riichi cuando te falte una ficha.', r: 'Hace falta un yaku: mano oculta y Riichi cuando estés listo.' },
      ] },
      rjLenQ: '¿Cuánto dura?', rjEast: 'Ronda del Este', rjEastS: 'rápida: 4+ manos', rjSouth: 'Este y Sur', rjSouthS: 'la partida estándar: 8+ manos', rjStart: 'Empezar',
      rjRon: '¡Ron!', rjTsumo: '¡Tsumo!', rjRiichi: 'Riichi', rjRiichiPick: 'Riichi: toca la ficha que tiras de lado', rjCancel: 'Cancelar', rjPon: 'Pon', rjChi: 'Chi', rjKan: 'Kan', rjPass: 'Pasar', rjDiscard: 'Descartar',
      rjClaimQ: n => `${n} descartó esta ficha`, rjRobQ: n => `${n} añadió un cuarteto con esta ficha: ¿lo robas?`, rjLocked: 'Riichi: descarta la ficha que robaste (o gana)', rjNoSwap: 'No puedes descartar esa ficha justo después de llamar', rjHint: 'Toca una ficha y tócala otra vez para descartarla',
      rjSays: { pon: n => `${n}: ¡Pon!`, chi: n => `${n}: ¡Chi!`, kan: n => `${n}: ¡Kan!`, ron: n => `${n}: ¡Ron!`, tsumo: n => `${n}: ¡Tsumo!`, riichi: n => `${n}: ¡Riichi!` },
      rjWinRon: (n, f) => (n === 'Tú' || n === 'You') ? `Ganas con ron de ${f}` : `${n} gana con ron de ${f === 'Tú' ? 'ti' : f}`, rjWinTsumo: n => (n === 'Tú' || n === 'You') ? 'Ganas con tsumo' : `${n} gana con tsumo`, rjDraw: 'Tablas: se acabó la muralla', rjTenpai: 'Tenpai', rjNoten: 'Noten',
      rjHanFu: (h, f) => f ? `${h} han ${f} fu` : `${h} han`, rjLimits: { 2000: 'Mangan', 3000: 'Haneman', 4000: 'Baiman', 6000: 'Sanbaiman', 8000: 'Yakuman' }, rjDora: 'Indicadores de dora', rjUra: 'Ura dora',
      rjRound: (r, k) => `${['Este', 'Sur', 'Oeste', 'Norte'][r]} ${k}`, rjHonba: n => `${n} contador${n === 1 ? '' : 'es'}`, rjNext: 'Siguiente mano', rjNextBy: n => `${n} empieza la siguiente mano…`, rjGameOver: 'Fin de la partida',
      rjYaku: { riichi: 'Riichi', dbl_riichi: 'Doble riichi', ippatsu: 'Ippatsu', tsumo: 'Menzen tsumo (robada)', pinfu: 'Pinfu (sin puntos)', tanyao: 'Tanyao (todo simples)', iipeikou: 'Iipeikou (escaleras gemelas)', ryanpeikou: 'Ryanpeikou (dos pares de gemelas)', yakuhai_dragon: 'Trío de dragón', yakuhai_seat: 'Trío de tu viento', yakuhai_round: 'Trío del viento de la ronda', sanshoku: 'Sanshoku (misma escalera en tres palos)', ittsu: 'Ittsu (escalera 1-9)', chanta: 'Chanta (terminales y honores en cada juego)', junchan: 'Junchan (terminales en cada juego)', sanshoku_pon: 'Sanshoku doukou (mismo trío en tres palos)', sanankou: 'San ankou (tres tríos ocultos)', sankantsu: 'San kantsu (tres cuartetos)', toitoi: 'Toitoi (todo tríos)', shousangen: 'Shousangen (tres dragones pequeños)', honroutou: 'Honroutou (todo terminales y honores)', chiitoitsu: 'Chiitoitsu (siete parejas)', honitsu: 'Honitsu (un palo con honores)', chinitsu: 'Chinitsu (un solo palo)', rinshan: 'Rinshan kaihou (ganar con la reposición)', chankan: 'Chankan (robar un cuarteto)', haitei: 'Haitei (última ficha)', houtei: 'Houtei (último descarte)', renhou: 'Renhou (ganar antes de tu primer robo)', dora: 'Dora', ura: 'Ura dora', kokushi: 'Kokushi musou (trece huérfanos)', tenhou: 'Tenhou (primer robo de la mano)', chiihou: 'Chiihou (primer robo)', suuankou: 'Suuankou (cuatro tríos ocultos)', suukantsu: 'Suukantsu (cuatro cuartetos)', daisangen: 'Daisangen (tres dragones grandes)', shousuushii: 'Shousuushii (cuatro vientos pequeños)', daisuushii: 'Daisuushii (cuatro vientos grandes)', chinroutou: 'Chinroutou (todo terminales)', chuuren: 'Chuuren poutou (nueve puertas)', tsuuiisou: 'Tsuuiisou (todo honores)', ryuuiisou: 'Ryuuiisou (todo verde)' },
      rjPlayS: 'Roba y descarta', rjClaimS: '¿Llamas el descarte?', rjSetupS: 'Elige la partida', rjNextS: 'Empieza la siguiente mano', rjOverSub: (n, p) => `${n}: ${p.toLocaleString()} puntos`,
    });
  })();

  /* ---------------- the table: the Hong Kong table, plus the dead wall, dora, riichi sticks and the riichi calls ---------------- */
  const { MW, MHt, MT, TY, D, SEATC, WINDS, FONT } = MJ;
  class RiichiView extends MJ.TableView {
    build() { this.wallTotal = 136; const st = super.build(); this.doraG = new T.Group(); st.root.add(this.doraG); this.stickG = new T.Group(); st.root.add(this.stickG); this.riichiMode = false; return st; }
    deadStart(s) { return 136 - (s.back || 0) - 14; }
    indPos(s, q) { return this.deadStart(s) + 4 + 2 * q; }
    skipWall(s, i) { for (let q = 0; q < (s.doraN || 0); q++) if (this.indPos(s, q) === i) return true; return false; }
    wallSpot(s, i) { const PER = 34, side = Math.floor(i / PER), j = i % PER, stack = Math.floor(j / 2), layer = 1 - (j % 2), seat = (s.dealer + side) % 4, w = this.toWorld(seat, (stack - (PER / 2 - 1) / 2) * (MW + .005), D.wallZ); return { x: w.x, y: TY + .012 + layer * MT, z: w.z, ry: w.ry }; }
    extraLook(s) {
      this.doraG.clear(); this.stickG.clear(); if (s.phase === 'setup' || !s.doraInd || !s.doraInd.length) return;
      for (let q = 0; q < s.doraN; q++) { const p = this.wallSpot(s, this.indPos(s, q)), m = MJ.tileMesh(s.doraInd[q], true); m.position.set(p.x, p.y, p.z); m.rotation.set(0, p.ry, 0); m.material = MJ.matHi(); this.doraG.add(m); } // the dora indicators, face up
      for (let k = 0; k < 4; k++) if (s.riichi[k]) { const w = this.toWorld(k, 0, D.discZ + .42), g = new T.Group(); const stick = new T.Mesh(new T.BoxGeometry(1.1, .035, .09), new T.MeshStandardMaterial({ color: 0xfafafa, roughness: .4 })); const dot = new T.Mesh(new T.CylinderGeometry(.035, .035, .04, 16), new T.MeshStandardMaterial({ color: 0xd32f2f, roughness: .4 })); dot.position.y = .005; g.add(stick, dot); g.position.set(w.x, TY + .04, w.z); g.rotation.y = w.ry; this.stickG.add(g); }
    }
    sideways(s, seat, j) { return s.riichiAt && s.riichiAt[seat] === j; }
    centerLook(s) {
      this.center.clear(); if (s.phase === 'setup') return; const t = this.ctx.t;
      const tex = E.tex.canvas('rjctr' + [s.round, s.kyoku, s.honba, s.sticks, s.wall ? s.wall.length : 0, this.ctx.lang ? this.ctx.lang() : ''].join(':'), 320, 320, (x, w, h) => {
        x.fillStyle = 'rgba(10,30,20,.6)'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); x.strokeStyle = '#e8b93a'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 8, 0, 7); x.stroke();
        x.fillStyle = '#ffe9a6'; x.font = FONT(96); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(WINDS[s.round] + (s.kyoku % 4 + 1), w / 2, h / 2 - 34);
        x.font = '600 30px Fredoka, sans-serif'; x.fillStyle = '#fff'; x.fillText(`${s.wall ? s.wall.length : 0}`, w / 2, h / 2 + 40);
        x.font = '600 24px Fredoka, sans-serif'; x.fillStyle = '#ffd45c'; x.fillText(`▮×${s.honba}   ●×${s.sticks}`, w / 2, h / 2 + 84);
      }, true);
      const m = new T.Mesh(new T.CircleGeometry(.85, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; this.center.add(m);
    }
    say(e) {
      const t = this.ctx.t, nm = this.name(e.seat), say = t('rjSays')[e.t]; if (!say) return;
      this.ctx.toast(say(nm), e.t === 'ron' || e.t === 'tsumo' ? 2000 : 1300); this.ctx.sfx(e.t === 'ron' || e.t === 'tsumo' ? 'win' : 'claim');
    }
    setTurn(seat) { this.riichiMode = false; super.setTurn(seat); }
    discard(id) {
      const s = this.state, t = this.ctx.t; if (this.my == null) return;
      if (this.riichiMode) { if (!riichiTiles(s, this.my).includes(id)) { this.ctx.sfx('nope'); return; } this.riichiMode = false; this.sel = null; this.ctx.onMove({ t: 'discard', id, riichi: true }); this.ctx.event && this.ctx.event('discard'); return; }
      if (!discardable(s, this.my).includes(id)) { this.ctx.sfx('nope'); this.ctx.toast(t(s.riichi[this.my] ? 'rjLocked' : 'rjNoSwap'), 1600); this.sel = null; this.layout(true); this.syncHud(); return; }
      this.sel = null; this.ctx.onMove({ t: 'discard', id }); this.ctx.event && this.ctx.event('discard');
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker mahjong'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || me == null || this.ctx.spectator() || this.my == null || s.phase === 'setup' || s.phase === 'hand') { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const img = k => `<img class="mj-ti" src="${MJ.tileImg(k)}" alt="">`; let h = '';
      if (s.phase === 'claim') {
        const C = s.claim, c = C.q[C.i], k = kindOf(C.id);
        const btn = o => o.t === 'ron' ? `<button class="ta go" data-act="claim" data-v="ron">${t('rjRon')}</button>` : o.t === 'chi' ? `<button class="ta" data-act="claim" data-v="chi:${o.lo}">${t('rjChi')} ${[o.lo, o.lo + 1, o.lo + 2].map(img).join('')}</button>` : `<button class="ta" data-act="claim" data-v="${o.t}">${t(o.t === 'pon' ? 'rjPon' : 'rjKan')}</button>`;
        h = `<p class="hud-note">${img(k)} ${t(C.chankan ? 'rjRobQ' : 'rjClaimQ', this.name(C.from))}</p><div class="tray-act mj-claims">${c.opts.map(btn).join('')}<button class="ta" data-act="claim" data-v="pass">${t('rjPass')}</button></div>`;
      } else {
        const so = selfOptions(s, this.my), rt = riichiTiles(s, this.my), parts = [];
        for (const o of so) parts.push(o.t === 'tsumo' ? `<button class="ta go" data-act="tsumo">${t('rjTsumo')}</button>` : `<button class="ta" data-act="kan" data-v="${o.k}:${o.how}">${t('rjKan')} ${img(o.k)}</button>`);
        if (rt.length && !this.riichiMode) parts.push(`<button class="ta" data-act="riichi">${t('rjRiichi')}</button>`);
        if (this.riichiMode) parts.push(`<button class="ta" data-act="cancel">${t('rjCancel')}</button>`);
        if (this.sel != null && !this.riichiMode) parts.push(`<button class="ta go" data-act="discard">${t('rjDiscard')} ${img(kindOf(this.sel))}</button>`);
        const note = this.riichiMode ? t('rjRiichiPick') : s.riichi[this.my] ? t('rjLocked') : this.sel == null ? t('rjHint') : '';
        h = (parts.length ? `<div class="tray-act">${parts.join('')}</div>` : '') + (note ? `<p class="hud-note">${note}</p>` : '');
      }
      this.hudEl.innerHTML = h; this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state; if (!s || this.my == null) return;
      if (a === 'claim') { if (v === 'pass') this.ctx.onMove({ t: 'pass' }); else if (v.startsWith('chi')) this.ctx.onMove({ t: 'chi', lo: +v.split(':')[1] }); else this.ctx.onMove({ t: v }); return; }
      if (a === 'tsumo') return this.ctx.onMove({ t: 'tsumo' });
      if (a === 'kan') { const [k, how] = v.split(':'); return this.ctx.onMove({ t: 'kan', k: +k, how }); }
      if (a === 'riichi') { this.riichiMode = true; const rt = riichiTiles(s, this.my); if (rt.length === 1) return this.discard(rt[0]); this.ctx.sfx('tick'); this.syncHud(); return; }
      if (a === 'cancel') { this.riichiMode = false; this.syncHud(); return; }
      if (a === 'discard' && this.sel != null) return this.discard(this.sel);
      if (a === 'start') { this.ctx.onMove({ t: 'setup', len: (this.setupSel || {}).len || 'south' }); this.ctx.event && this.ctx.event('setup'); }
    }
    hwOk() { const s = this.state; if (s && s.phase === 'play' && this.my != null && s.riichi[this.my] && this.sel == null) return this.discard(discardable(s, this.my)[0]); return super.hwOk(); }
    showSetup(s) {
      this.setupSel = this.setupSel && this.setupSel.len ? this.setupSel : { len: 'south' };
      const t = this.ctx.t, el = this.boardBox(), sel = this.setupSel, mine = this.my != null && s.turn === this.ctx.mySeat();
      const lb = [['east', 'rjEast', 'rjEastS'], ['south', 'rjSouth', 'rjSouthS']].map(([v, a, b]) => `<button class="ta ${sel.len === v ? 'go' : ''}" data-act="len" data-v="${v}"><b>${t(a)}${v === 'south' ? ' ★' : ''}</b><small>${t(b)}</small></button>`).join('');
      el.innerHTML = `<div class="uno-b-in"><h3>${t('rjLenQ')}</h3>${mine ? `<div class="uno-targets dm-modes">${lb}</div><button class="ta go big" style="margin-top:14px" data-act="start">${t('rjStart')}</button>` : `<p class="uno-b-note">${t('mjChoosing', this.name(s.turn))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    showBoard(s) {
      const t = this.ctx.t, r = s.round_, el = this.boardBox(), me = this.ctx.mySeat(), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const img = k => `<img class="mj-ti" src="${MJ.tileImg(k)}" alt="">`;
      let body = '';
      if (!r.wins.length) body = `<p class="uno-b-sub">${t('rjDraw')}</p><p class="uno-b-note">${[0, 1, 2, 3].map(k => `${esc(this.name(k))}: ${t(r.tenpai[k] ? 'rjTenpai' : 'rjNoten')}`).join(' · ')}</p>`;
      else for (const w of r.wins) {
        const head = w.how === 'tsumo' ? t('rjWinTsumo', this.name(w.seat)) : t('rjWinRon', this.name(w.seat), this.name(r.from));
        const tiles = r.melds[w.seat].flatMap(m => m.tiles).concat(r.hands[w.seat].slice().sort((a, b) => kindOf(a) - kindOf(b))).map(id => img(kindOf(id))).join('');
        const lim = t('rjLimits')[w.base]; const val = w.yakuman ? lim : `${t('rjHanFu', w.han, w.fu)}${lim ? ' · ' + lim : ''}`;
        body += `<p class="uno-b-sub">${esc(head)} · <b>${esc(val)}</b></p>${w === r.wins[0] ? `<div class="mj-hand">${tiles}</div>` : ''}<ul class="mj-items">${w.yaku.map(([k, h]) => `<li><span>${esc(t('rjYaku')[k] || k)}</span><b>${k === 'dora' || k === 'ura' ? '+' + h : h}</b></li>`).join('')}</ul>`;
      }
      body += `<p class="uno-b-note">${t('rjDora')}: ${r.dora.map(id => img(kindOf(id))).join('')}${r.wins.some(w => w.yaku.some(y => y[0] === 'riichi' || y[0] === 'dbl_riichi')) ? ` · ${t('rjUra')}: ${r.ura.map(id => img(kindOf(id))).join('')}` : ''}</p>`;
      const rows = [0, 1, 2, 3].sort((a, b) => s.score[b] - s.score[a]).map(i => `<tr class="${r.wins.some(w => w.seat === i) ? 'won' : ''}"><td><i style="background:${SEATC[i]}"></i>${esc(this.name(i))} <small>${WINDS[(i - r.dealer + 4) % 4]}</small></td><td>${r.pay[i] > 0 ? '+' + r.pay[i].toLocaleString() : r.pay[i] < 0 ? '<span>' + r.pay[i].toLocaleString() + '</span>' : '0'}</td><td><b>${s.score[i].toLocaleString()}</b></td></tr>`).join('');
      const over = !!s.res, mine = !over && this.my != null && s.turn === me;
      const foot = over ? `<p class="uno-b-note">${t('rjGameOver')}</p>` : mine ? `<button class="ta go big" data-act="next">${t('rjNext')}</button>` : `<p class="uno-b-note">${t('rjNextBy', esc(this.name(s.turn)))}</p>`;
      el.innerHTML = `<div class="uno-b-in"><h3>${t('rjRound', r.round, r.kyoku % 4 + 1)}${r.honba ? ' · ' + t('rjHonba', r.honba) : ''}</h3>${body}<table><tr><th></th><th>${t('mjThis')}</th><th>${t('mjTotal')}</th></tr>${rows}</table>${foot}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    demo() { let s = rules.init({ n: 4, first: 0, seed: 11 }); s = rules.apply(s, { t: 'setup', len: 'south' }, 0); for (let k = 0; k < 16; k++) { const seat = rules.turn(s); s = rules.apply(s, ai(s, seat, 'normal', () => .4), seat); if (s.phase === 'hand') break; } this.sync(s, null); }
  }
  GN.register({
    id: 'mjriichi', family: 'mahjong', min: 2, max: 4, soloMax: 3, soloCounts: [4], theme: 'mahjong',
    seatColor: (s, seat) => SEATC[seat % 4], seatMark: (s, seat) => s && s.phase !== 'setup' ? WINDS[seatWind(s, seat)] : '',
    chip: (s, seat) => s && s.score ? (s.riichi && s.riichi[seat] ? '● ' : '') + s.score[seat].toLocaleString() : '',
    myStatus: s => ({ setup: 'rjSetupS', hand: 'rjNextS', claim: 'rjClaimS' }[s.phase] || 'rjPlayS'),
    overSub: (res, t, nm) => res && res.score ? res.winners.map(i => t('rjOverSub', nm(i) || t('cpuN', i), res.score[i])).join(' · ') : '',
    aiPace: s => s.phase === 'hand' ? 7000 : s.phase === 'claim' ? 380 : 520, overDelay: () => 5000,
    ...rules, ai, View: RiichiView,
  });
})();
