/* Ligretto (Schmidt Spiele): everyone plays at once. Each player has 40 cards of their own (1-10 in four colours):
   a Ligretto pile of 10 face up, a row of 3 face up (4 with three players, 5 with two), and the rest in hand.
   Centre piles start with a 1 and climb in one colour to 10. Play from your row (it refills from your Ligretto pile),
   the top of your Ligretto pile, or the top of the cards you turn over from your hand, three at a time.
   The round ends when someone empties their Ligretto pile ("Ligretto stop!"), or when nobody can play.
   Score: +1 for each of your cards in the middle, -2 for each card left in your Ligretto pile.
   The rules have you agree on a number of rounds; the most points after them wins. Online, the host's screen decides who was first. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { ligretto: 'Ligretto' }, tags: { ligretto: 'Everyone at once: race your cards to the middle' },
      rules: { ligretto: [
        'Each player has <b>40 cards of their own</b>: 1 to 10 in red, yellow, green and blue. <b>There are no turns</b>: everyone plays as fast as they can.',
        'You start with a <b>Ligretto pile</b> of 10 cards face up (only the top shows), a <b>row</b> of 3 cards face up (4 with three players, 5 with two), and the rest in your <b>hand</b>, face down.',
        'In the middle, any <b>1</b> starts a new pile. Then anyone may add the <b>next number in the same colour</b>: a red 2 on a red 1, a red 3 on that, up to 10. There can be several piles of each colour. A pile with a 10 is finished.',
        'You may play the <b>top card of your Ligretto pile</b>, any <b>card in your row</b> (the gap is filled from your Ligretto pile), or the <b>top card you turned over from your hand</b>.',
        'Turn over <b>3 cards</b> from your hand onto your own face-up pile; only its top card can be played. When your hand runs out, pick up that pile, shuffle it and carry on.',
        'The round ends as soon as someone plays the last card of their Ligretto pile: <b>Ligretto stop!</b> It also ends if nobody can play any more because the cards needed are stuck in Ligretto piles.',
        '<b>Scoring:</b> +1 point for each of your cards in the middle, <b>−2 points</b> for each card still in your Ligretto pile. Your row and hand don\'t count.',
        'Before you start, agree how many rounds to play. After the last round the most points wins. Online, the host\'s screen decides who played first.',
      ] },
      ctl: { ligretto: [
        '<b>Phone:</b> tap one of your cards (Ligretto pile, row, or your turned-over pile) and it goes onto a pile it fits. Tap your hand to turn over 3. Spotting which cards fit is up to you!',
        '<b>Computer:</b> click the same way, or use the arrow keys to choose a card and Enter to play it. Space turns over 3.',
        '<b>rabbit r1:</b> scroll through your face-up cards and "turn over 3", then press the side button.',
      ] },
      tut: { ligretto: [
        { t: 'Choose how many rounds, then Start.', k: 'Choose how many rounds, then Start.', r: 'Choose the rounds, then press.' },
        { t: 'Start a pile with any 1, or add the next number in the same colour. Find one and tap it!', k: 'Start a pile with any 1, or add the next number in the same colour. Find one and click it!', r: 'Scroll to a card that fits and press.' },
        { t: 'Nothing to play? Tap your hand to turn over 3 cards. Empty your Ligretto pile first to stop the round!', k: 'Nothing to play? Press Space to turn over 3 cards. Empty your Ligretto pile first to stop the round!', r: 'Turn over 3 when stuck; empty your Ligretto pile!' },
      ] },
      lgRoundsQ: 'How many rounds?', lgRoundsSub: 'The rules say to agree on a number of rounds; the most points after them wins.', lgRoundsB: n => n === 1 ? '1 round' : `${n} rounds`, lgStart: 'Start', lgChoosing: n => `${n} is choosing how many rounds…`,
      lgStop: n => Y(n) ? 'Ligretto stop! You emptied your pile' : `Ligretto stop! ${n} emptied their pile`, lgStuck: 'Nobody can play any more: the round is over',
      lgRound: (r, k) => `Round ${r} of ${k}`, lgThisRound: 'This round', lgTotal: 'Total', lgNext: 'Next round', lgNextBy: n => `Waiting for ${n} to deal the next round…`, lgCenter: k => `+${k} in the middle`, lgLeft: k => `−${2 * k} (${k} left)`,
      lgFlip: 'Turn over 3', lgNope: 'That card doesn\'t fit any pile', lgGo: 'Ligretto!', lgPileLeft: k => `Ligretto pile: ${k}`, lgPlayS: 'Play your cards fast!', lgSetupS: 'Choose the rounds', lgRoundS: 'Round over',
      lgWinner: n => Y(n) ? 'You win the game!' : `${n} wins the game!`,
    });
    add('es', {
      names: { ligretto: 'Ligretto' }, tags: { ligretto: 'Todos a la vez: corre a soltar tus cartas' },
      rules: { ligretto: [
        'Cada jugador tiene <b>40 cartas propias</b>: del 1 al 10 en rojo, amarillo, verde y azul. <b>No hay turnos</b>: todos juegan lo más rápido que pueden.',
        'Empiezas con un <b>montón Ligretto</b> de 10 cartas boca arriba (solo se ve la de arriba), una <b>fila</b> de 3 cartas boca arriba (4 con tres jugadores, 5 con dos) y el resto en tu <b>mano</b>, boca abajo.',
        'En el centro, cualquier <b>1</b> empieza un montón nuevo. Luego cualquiera puede poner el <b>número siguiente del mismo color</b>: un 2 rojo sobre un 1 rojo, un 3 rojo encima, hasta el 10. Puede haber varios montones de cada color. Un montón con el 10 está terminado.',
        'Puedes jugar la <b>carta de arriba de tu montón Ligretto</b>, cualquier <b>carta de tu fila</b> (el hueco se rellena con tu montón Ligretto) o la <b>carta de arriba de las que volteaste de tu mano</b>.',
        'Voltea <b>3 cartas</b> de tu mano sobre tu propio montón boca arriba; solo se puede jugar la de arriba. Cuando se acaba la mano, recoge ese montón, barájalo y sigue.',
        'La ronda termina en cuanto alguien juega la última carta de su montón Ligretto: <b>¡Ligretto stop!</b> También termina si nadie puede jugar porque las cartas necesarias están atrapadas en los montones Ligretto.',
        '<b>Puntos:</b> +1 por cada carta tuya en el centro, <b>−2</b> por cada carta que quede en tu montón Ligretto. La fila y la mano no cuentan.',
        'Antes de empezar, acordad cuántas rondas jugar. Tras la última, gana quien tenga más puntos. En línea, la pantalla del anfitrión decide quién jugó primero.',
      ] },
      ctl: { ligretto: [
        '<b>Teléfono:</b> toca una de tus cartas (montón Ligretto, fila o tu montón volteado) y va a un montón donde encaje. Toca tu mano para voltear 3. ¡Descubrir qué cartas encajan es cosa tuya!',
        '<b>Computadora:</b> haz clic igual, o usa las flechas para elegir carta y Enter para jugarla. Espacio voltea 3.',
        '<b>rabbit r1:</b> gira para recorrer tus cartas boca arriba y "voltear 3", y pulsa el botón lateral.',
      ] },
      tut: { ligretto: [
        { t: 'Elige cuántas rondas y toca Empezar.', k: 'Elige cuántas rondas y haz clic en Empezar.', r: 'Elige las rondas y pulsa.' },
        { t: 'Empieza un montón con cualquier 1 o pon el número siguiente del mismo color. ¡Encuentra una y tócala!', k: 'Empieza un montón con cualquier 1 o pon el número siguiente del mismo color. ¡Encuéntrala y haz clic!', r: 'Gira hasta una carta que encaje y pulsa.' },
        { t: '¿Nada que jugar? Toca tu mano para voltear 3. ¡Vacía tu montón Ligretto primero para parar la ronda!', k: '¿Nada que jugar? Pulsa Espacio para voltear 3. ¡Vacía tu montón Ligretto primero para parar la ronda!', r: 'Voltea 3 si no puedes; ¡vacía tu montón Ligretto!' },
      ] },
      lgRoundsQ: '¿Cuántas rondas?', lgRoundsSub: 'Las reglas piden acordar un número de rondas; gana quien tenga más puntos al final.', lgRoundsB: n => n === 1 ? '1 ronda' : `${n} rondas`, lgStart: 'Empezar', lgChoosing: n => `${n} está eligiendo cuántas rondas…`,
      lgStop: n => TU(n) ? '¡Ligretto stop! Vaciaste tu montón' : `¡Ligretto stop! ${n} vació su montón`, lgStuck: 'Nadie puede jugar más: la ronda termina',
      lgRound: (r, k) => `Ronda ${r} de ${k}`, lgThisRound: 'Esta ronda', lgTotal: 'Total', lgNext: 'Siguiente ronda', lgNextBy: n => `Esperando a que ${n} reparta la siguiente ronda…`, lgCenter: k => `+${k} en el centro`, lgLeft: k => `−${2 * k} (quedan ${k})`,
      lgFlip: 'Voltear 3', lgNope: 'Esa carta no encaja en ningún montón', lgGo: '¡Ligretto!', lgPileLeft: k => `Montón Ligretto: ${k}`, lgPlayS: '¡Juega tus cartas rápido!', lgSetupS: 'Elige las rondas', lgRoundS: 'Ronda terminada',
      lgWinner: n => TU(n) ? '¡Ganas la partida!' : `¡${n} gana la partida!`,
    });
  })();

  /* a card: owner * 40 + colour * 10 + (number - 1) */
  const cOf = id => Math.floor(id % 40 / 10), vOf = id => id % 10 + 1, own = id => Math.floor(id / 40);
  const ROUNDS = [3, 5, 1];
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const top = a => a[a.length - 1];
  const rowSize = n => n === 2 ? 5 : n === 3 ? 4 : 3;
  /* which centre pile a card goes on: the first pile it fits, or a new pile (-1) for a 1; null if none */
  function target(s, id) { const c = cOf(id), v = vOf(id); if (v === 1) return -1; const i = s.piles.findIndex(p => p.c === c && p.v === v - 1); return i >= 0 ? i : null; }
  /* the cards a player can play this instant */
  function sources(s, seat) {
    const P = s.pl[seat], out = [];
    if (P.lig.length) out.push(top(P.lig));
    for (const id of P.row) if (id != null) out.push(id);
    if (P.disc.length) out.push(top(P.disc));
    return out;
  }
  function deal(s) {
    s.piles = []; s.stop = null; s.phase = 'play';
    s.pl = Array.from({ length: s.n }, (_, p) => {
      const ids = shuffle(s, Array.from({ length: 40 }, (_, i) => p * 40 + i)), k = rowSize(s.n);
      return { lig: ids.splice(0, 10), row: ids.splice(0, k), hand: ids, disc: [] };
    });
  }
  /* nobody can play: no card anyone can reach (row, Ligretto top, hand or turned-over pile) fits a pile */
  function stuck(s) {
    for (const P of s.pl) { const reach = [...P.row.filter(x => x != null), ...P.hand, ...P.disc]; if (P.lig.length) reach.push(top(P.lig)); if (reach.some(id => target(s, id) != null)) return false; }
    return true;
  }
  function endRound(s, L) {
    const pts = s.pl.map((P, p) => s.piles.reduce((a, pile) => a + pile.ids.filter(id => own(id) === p).length, 0) - 2 * P.lig.length);
    s.pts = s.pts.map((v, i) => v + pts[i]);
    s.rounds.push({ center: s.pl.map((P, p) => s.piles.reduce((a, pile) => a + pile.ids.filter(id => own(id) === p).length, 0)), left: s.pl.map(P => P.lig.length), pts, stop: s.stop });
    if (s.rounds.length >= s.target) { const best = Math.max(...s.pts); s.res = { winners: [...Array(s.n).keys()].filter(i => s.pts[i] === best), pts: s.pts.slice() }; s.phase = 'over'; }
    else s.phase = 'round';
    L.end = true; return s;
  }

  const rules = {
    init({ n = 2, seed }) { return { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, phase: 'setup', target: 3, pts: Array(n).fill(0), rounds: [], piles: [], pl: Array.from({ length: n }, () => ({ lig: [], row: [], hand: [], disc: [] })), mv: 0, res: null, last: null, stop: null }; },
    turn: s => s.res ? -1 : s.phase === 'setup' || s.phase === 'round' ? 0 : -3, /* the host sets up and deals; then everyone plays at once */
    legal(s) { if (s.res) return []; if (s.phase === 'setup') return ROUNDS.map(v => ({ t: 'rounds', v })); if (s.phase === 'round') return [{ t: 'next' }]; return []; },
    can(s, seat, m) {
      if (s.phase !== 'play' || !s.pl[seat]) return false;
      const P = s.pl[seat];
      if (m.t === 'flip') return P.hand.length + P.disc.length > 0;
      if (m.t !== 'play') return false;
      if (!sources(s, seat).includes(m.c)) return false;
      const tg = target(s, m.c); return tg != null && (m.p == null || m.p === tg || (m.p >= 0 && s.piles[m.p] && s.piles[m.p].c === cOf(m.c) && s.piles[m.p].v === vOf(m.c) - 1));
    },
    apply(s, m, seat) {
      if (!m || s.res) return s;
      if (m.t === 'rounds') { if (s.phase !== 'setup' || seat !== 0 || !ROUNDS.includes(m.v)) return s; s = GN.clone(s); s.mv++; s.target = m.v; deal(s); s.last = { t: 'deal', round: 1 }; return s; }
      if (m.t === 'next') { if (s.phase !== 'round' || seat !== 0) return s; s = GN.clone(s); s.mv++; deal(s); s.last = { t: 'deal', round: s.rounds.length + 1 }; return s; }
      if (!rules.can(s, seat, m)) return s;
      s = GN.clone(s); s.mv++;
      const P = s.pl[seat], L = s.last = { t: m.t, seat };
      if (m.t === 'flip') { /* turn over 3 from the hand; an empty hand takes the turned-over pile back, shuffled */
        if (!P.hand.length) { P.hand = shuffle(s, P.disc.reverse()); P.disc = []; L.reload = true; }
        const k = Math.min(3, P.hand.length); for (let i = 0; i < k; i++) P.disc.push(P.hand.pop()); L.k = k;
        if (stuck(s)) { L.stuck = true; return endRound(s, L); }
        return s;
      }
      const id = m.c; let tg = m.p != null && m.p >= 0 && s.piles[m.p] && s.piles[m.p].c === cOf(id) && s.piles[m.p].v === vOf(id) - 1 ? m.p : target(s, id);
      /* take the card from wherever it is; a gap in the row is filled from the Ligretto pile */
      const ri = P.row.indexOf(id);
      if (P.lig.length && top(P.lig) === id) { P.lig.pop(); L.from = 'lig'; }
      else if (ri >= 0) { P.row[ri] = P.lig.length ? P.lig.pop() : null; L.from = 'row'; L.ri = ri; L.refill = P.row[ri] != null; }
      else { P.disc.pop(); L.from = 'disc'; }
      if (tg === -1) { s.piles.push({ c: cOf(id), v: 1, ids: [id] }); tg = s.piles.length - 1; } else { s.piles[tg].v++; s.piles[tg].ids.push(id); }
      Object.assign(L, { c: id, p: tg });
      if (!P.lig.length) { s.stop = seat; L.stop = true; return endRound(s, L); } /* Ligretto stop! */
      if (stuck(s)) { L.stuck = true; return endRound(s, L); }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: plays the best card it sees, after its reaction time ---------------- */
  const REACT = { easy: [1700, 3000], normal: [1000, 1800], hard: [550, 1100] };
  function ai(s, seat, level, rand = Math.random) {
    if (s.res) return null;
    if (s.phase === 'setup') return seat === 0 ? { t: 'rounds', v: 3 } : null;
    if (s.phase === 'round') return seat === 0 ? { t: 'next', wait: 5500 } : null;
    const P = s.pl[seat], [a, b] = REACT[level] || REACT.normal, wait = a + rand() * (b - a);
    const order = []; if (P.lig.length) order.push(top(P.lig)); for (const id of P.row) if (id != null) order.push(id); if (P.disc.length) order.push(top(P.disc));
    const ok = order.filter(id => target(s, id) != null);
    if (ok.length) { const id = level === 'easy' ? GN.pick(ok, rand) : ok[0]; return { t: 'play', c: id, wait }; } /* the Ligretto pile first: emptying it wins the round */
    if (P.hand.length + P.disc.length) return { t: 'flip', wait: wait * .55 };
    return null;
  }

  /* ---------------- the cards ---------------- */
  const CC = ['#e2262f', '#f5c400', '#16a34a', '#1d63d8'], SEAT = ['#ff5c6c', '#ffc94a', '#3ddc97', '#5aa0ff', '#c07bff', '#ff9a4d', '#4fe0e8', '#ff7ac8'];
  const BACKS = ['#c62828', '#1565c0', '#2e7d32', '#ef6c00', '#6a1b9a', '#00838f', '#ad1457', '#5d4037']; /* each player's cards have their own back */
  const CW = .62, CH = .92, CT = .012, TY = .3;
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  /* one shape per number, drawn several times in different sizes on that card */
  function shape(x, kind, r) {
    x.beginPath();
    const poly = (n, rot = -Math.PI / 2, r2 = null) => { for (let i = 0; i < (r2 ? n * 2 : n); i++) { const a = rot + i * Math.PI * 2 / (r2 ? n * 2 : n), rr2 = r2 && i % 2 ? r2 : r; i ? x.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : x.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } x.closePath(); };
    if (kind === 0) x.arc(0, 0, r, 0, Math.PI * 2);
    else if (kind === 1) poly(3);
    else if (kind === 2) x.rect(-r * .8, -r * .8, r * 1.6, r * 1.6);
    else if (kind === 3) poly(4, 0);
    else if (kind === 4) poly(5);
    else if (kind === 5) poly(6, 0);
    else if (kind === 6) poly(5, -Math.PI / 2, r * .45);
    else if (kind === 7) { x.moveTo(-r * .32, -r); x.lineTo(r * .32, -r); x.lineTo(r * .32, -r * .32); x.lineTo(r, -r * .32); x.lineTo(r, r * .32); x.lineTo(r * .32, r * .32); x.lineTo(r * .32, r); x.lineTo(-r * .32, r); x.lineTo(-r * .32, r * .32); x.lineTo(-r, r * .32); x.lineTo(-r, -r * .32); x.lineTo(-r * .32, -r * .32); x.closePath(); }
    else if (kind === 8) poly(8, Math.PI / 8);
    else { x.arc(0, 0, r, 0, Math.PI * 2); x.moveTo(r * .5, 0); x.arc(0, 0, r * .5, 0, Math.PI * 2, true); }
  }
  /* light and dark tints of a card's colour, so the shapes stay colourful without hiding which colour the card is */
  const TINTS = [['#ff8a8f', '#9e0f17', '#ffd1d3', '#ffb347'], ['#fff07a', '#b88a00', '#fff9c9', '#ff9f1c'], ['#7be3a0', '#0b6b30', '#d4f7e1', '#c6f24e'], ['#7fb0ff', '#0d3f99', '#d6e6ff', '#6fe7ff']];
  function bolt(x, w, y, h, fill) {
    /* a lightning bolt across the middle of the card, from edge to edge */
    x.beginPath(); const pts = [[0, -.15], [.3, -.35], [.42, .05], [.62, -.4], [.74, .02], [1, -.2], [1, .2], [.7, .42], [.6, .02], [.4, .45], [.28, .05], [0, .22]];
    pts.forEach(([px, py], i) => { const X = px * w, Y = y + py * h; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath();
    x.fillStyle = fill; x.fill(); x.lineWidth = 5; x.strokeStyle = '#1a1a1a'; x.lineJoin = 'round'; x.stroke();
  }
  function faceTex(c, v) {
    return E.tex.canvas('lgf3' + c + v, 512, 760, (x) => {
      x.scale(2, 2); const w = 256, h = 380, T2 = TINTS[c], NR = 52, tops = [[w / 2, h * .25], [w / 2, h * .75]];
      x.fillStyle = '#fbfaf6'; rr(x, 0, 0, w, h, 24); x.fill();
      x.save(); rr(x, 10, 10, w - 20, h - 20, 18); x.clip();
      x.fillStyle = CC[c]; x.fillRect(0, 0, w, h); /* one solid colour, so the numbers always sit on plain colour */
      /* the card's shape in different sizes, around the numbers but never behind them (or the bolt) */
      let seed = v * 97 + 13; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const placed = [];
      for (let tries = 0; placed.length < 14 && tries < 400; tries++) {
        const r = 7 + R() * 22, X = 14 + R() * (w - 28), Y = 14 + R() * (h - 28);
        if (Math.abs(Y - h / 2) < 30 + r) continue; /* keep clear of the bolt */
        if (tops.some(([tx, ty]) => Math.hypot(X - tx, Y - ty) < NR + r + 4)) continue; /* keep clear of the numbers */
        if (placed.some(q => Math.hypot(X - q[0], Y - q[1]) < r + q[2] + 3)) continue;
        placed.push([X, Y, r]);
        x.save(); x.translate(X, Y); x.rotate(R() * Math.PI); shape(x, (v - 1) % 10, r); x.fillStyle = T2[Math.floor(R() * 4)]; x.fill(); x.lineWidth = 1.6; x.strokeStyle = 'rgba(255,255,255,.75)'; x.stroke(); x.restore();
      }
      bolt(x, w, h / 2, 46, c === 1 ? '#ffffff' : '#ffe14d');
      x.restore();
      x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.25)'; rr(x, 10, 10, w - 20, h - 20, 18); x.stroke();
      /* the number twice: top the right way up, bottom upside down; clean and not too heavy */
      const num = (X, Y, rot) => { x.save(); x.translate(X, Y); x.rotate(rot); const sz = v === 10 ? 66 : 78; x.font = `700 ${sz}px Fredoka, "Arial Rounded MT Bold", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineJoin = 'round'; x.strokeText(String(v), 0, sz * .04); x.fillStyle = c === 1 ? '#3a2a00' : '#ffffff'; if (c === 1) { x.strokeStyle = 'rgba(255,255,255,.6)'; x.strokeText(String(v), 0, sz * .04); } x.fillText(String(v), 0, sz * .04);
        if (v === 6 || v === 9) { x.fillStyle = c === 1 ? '#3a2a00' : '#ffffff'; x.fillRect(-16, sz * .42, 32, 5); } x.restore(); };
      num(tops[0][0], tops[0][1], 0); num(tops[1][0], tops[1][1], Math.PI);
    }, true);
  }
  /* each player's back: their own style of lightning bolt inside a coloured square */
  const BOLTS = [
    [[.58, 0], [.22, .55], [.48, .55], [.38, 1], [.8, .4], [.52, .4], [.66, 0]],
    [[.5, 0], [.3, .45], [.5, .45], [.35, 1], [.75, .35], [.55, .35], [.7, 0]],
    [[.62, 0], [.3, .38], [.5, .42], [.25, .7], [.45, .72], [.3, 1], [.78, .55], [.56, .52], [.76, .28], [.58, .26], [.74, 0]],
    [[.45, 0], [.25, .6], [.45, .6], [.4, 1], [.75, .4], [.55, .4], [.72, 0]],
    [[.55, 0], [.2, .5], [.42, .5], [.2, 1], [.82, .42], [.58, .42], [.78, 0]],
    [[.52, 0], [.36, .3], [.52, .32], [.32, .62], [.5, .64], [.36, 1], [.74, .5], [.58, .48], [.72, .2], [.6, .18], [.68, 0]],
    [[.6, 0], [.28, .5], [.46, .5], [.3, 1], [.85, .36], [.6, .36], [.82, 0]],
    [[.5, 0], [.18, .62], [.46, .58], [.36, 1], [.82, .38], [.56, .42], [.72, 0]],
  ];
  /* the four back patterns of a Ligretto box: spheres, pyramids, cubes, crystals (one per deck), drawn with light and shade */
  function solid(x, kind, r) {
    const L = 'rgba(255,255,255,.62)', M = 'rgba(255,255,255,.32)', D = 'rgba(0,0,0,.22)', edge = 'rgba(0,0,0,.25)';
    const poly = (pts, f) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a * r, b * r) : x.moveTo(a * r, b * r)); x.closePath(); x.fillStyle = f; x.fill(); x.lineWidth = 1.5; x.strokeStyle = edge; x.stroke(); };
    if (kind === 0) { const g = x.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.55, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.lineWidth = 1.5; x.strokeStyle = edge; x.stroke(); }
    else if (kind === 1) { poly([[0, -1], [-1, .7], [.1, .95]], L); poly([[0, -1], [.1, .95], [1, .6]], D); }
    else if (kind === 2) { poly([[0, -1], [.87, -.5], [0, 0], [-.87, -.5]], L); poly([[-.87, -.5], [0, 0], [0, 1], [-.87, .5]], M); poly([[.87, -.5], [.87, .5], [0, 1], [0, 0]], D); }
    else { poly([[0, -1.25], [.5, -.55], [0, -.35]], L); poly([[0, -1.25], [0, -.35], [-.5, -.55]], M); poly([[-.5, -.55], [0, -.35], [0, .85], [-.5, .55]], M); poly([[.5, -.55], [.5, .55], [0, .85], [0, -.35]], D); poly([[-.5, .55], [0, .85], [0, 1.25]], D); poly([[.5, .55], [0, 1.25], [0, .85]], 'rgba(0,0,0,.32)'); }
  }
  function backTex(p) {
    return E.tex.canvas('lgb5' + p, 512, 760, (x, w, h) => {
      const col = BACKS[p % 8], kind = p % 4, dark = new T.Color(col).multiplyScalar(.62).getStyle();
      x.fillStyle = '#fbfaf6'; rr(x, 0, 0, w, h, 48); x.fill();
      /* this deck's own background colour, covered in its one shape in different sizes */
      x.save(); rr(x, 22, 22, w - 44, h - 44, 34); x.clip();
      const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, col); bg.addColorStop(1, dark); x.fillStyle = bg; x.fillRect(0, 0, w, h);
      let seed = 4242 + kind * 77; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      for (let i = 0; i < 40; i++) { x.save(); x.translate(R() * w, R() * h); x.rotate(kind === 0 ? 0 : (R() - .5) * .9); solid(x, kind, 12 + R() * 30); x.restore(); }
      x.restore();
      /* the coloured square, and the deck's bolt bursting out of it */
      const S = 250, sx = (w - S) / 2, sy = h * .42 - S / 2;
      x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 20; x.shadowOffsetY = 6; x.fillStyle = dark; rr(x, sx, sy, S, S, 26); x.fill(); x.restore();
      x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,.9)'; rr(x, sx + 12, sy + 12, S - 24, S - 24, 18); x.stroke();
      const bw = 300, bh = 440, bx = (w - bw) / 2, by = h * .42 - bh / 2;
      x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 5;
      x.beginPath(); BOLTS[p % 8].forEach(([px, py], i) => { const X = bx + px * bw, Y = by + py * bh; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath();
      const yg = x.createLinearGradient(0, by, 0, by + bh); yg.addColorStop(0, '#fff6a8'); yg.addColorStop(.5, '#ffd51e'); yg.addColorStop(1, '#ffa400'); x.fillStyle = yg; x.fill(); x.restore();
      x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#1a1a1a'; x.stroke();
      /* the name on the back stays as it was, set on a slant */
      x.save(); x.translate(w / 2, h * .85); x.rotate(-.3); x.font = '400 80px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 13; x.strokeStyle = '#111'; x.lineJoin = 'round'; x.strokeText('Ligretto', 0, 0); x.fillStyle = '#fff'; x.fillText('Ligretto', 0, 0); x.restore();
    }, true);
  }
  const mats = {};
  const faceM = id => mats['f' + id % 40] || (mats['f' + id % 40] = new T.MeshBasicMaterial({ map: faceTex(cOf(id), vOf(id)), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  const dimM = id => mats['d' + id % 40] || (mats['d' + id % 40] = new T.MeshBasicMaterial({ map: faceTex(cOf(id), vOf(id)), color: 0x8a8a8a, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  const backM = p => mats['b' + p] || (mats['b' + p] = new T.MeshBasicMaterial({ map: backTex(p), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  let geo = null, edgeM = null;
  function cardMesh() {
    geo = geo || { body: E.roundedBox(CW, CT, CH, .05, .004, 3), face: (() => { const g = new T.PlaneGeometry(CW * .995, CH * .995); g.rotateX(-Math.PI / 2); return g; })() };
    edgeM = edgeM || E.mat.plastic(0xf6f4ee, { roughness: .45 });
    const g = new T.Group(); g.add(new T.Mesh(geo.body, edgeM)); const f = new T.Mesh(geo.face, backM(0)); f.position.y = CT + .001; g.add(f); g.userData.face = f; return g;
  }
  /* a card showing its face (dim: can't be played now), or its back */
  function look(g, id, faceUp, dim) { g.userData.id = id; g.userData.face.material = faceUp ? (dim ? dimM(id) : faceM(id)) : backM(own(id)); }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  class View extends GN.BaseView {
    build() {
      const r1 = document.documentElement.classList.contains('r1');
      const st = this.stage = new E.Stage({ elev: r1 ? 70 : 62, size: r1 ? [5.6, 1.2, 6.4] : [8.2, 1.2, 8.0], target: r1 ? [0, .3, 1.1] : [0, .3, .3], margin: .02, maxZoom: 3, shadowSize: 8, key: 2.1, keyPos: [-3, 10, 5] });
      const felt = new T.Mesh(new T.CircleGeometry(5.0, 96), new T.MeshStandardMaterial({ map: E.tex.speckle('lgfelt', '#2a6a45', '#123321', '#46a06c', 5), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = TY - .01; felt.receiveShadow = true; st.root.add(felt);
      const wood = E.mat.wood(E.tex.wood('lgrim', '#6b3a1c', '#2e1508', '#94592f', 50), 0xffffff, { roughness: .3, clearcoat: 1 });
      const rim = new T.Mesh(E.ring(4.95, 5.3, .3, .1, 96), wood); rim.position.y = TY - .3; st.add(rim, { cast: false });
      const base = new T.Mesh(new T.CylinderGeometry(5.0, 5.0, .3, 96), wood); base.position.y = TY - .175; st.root.add(base);
      st.root.add(GN.softRect(14, 12, .5));
      this.pool = []; this.used = 0; this.cur = -1;
      st.onUpdate(() => { const { W, H } = E.size(), tall = !r1 && W / Math.max(1, H) < .8; if (tall !== this.tall) { this.tall = tall; st.frame({ size: tall ? [5.6, 1.2, 8.8] : [8.2, 1.2, 8.0], target: tall ? [0, .3, .55] : [0, .3, .3] }); if (this.state) this.layout(); } });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    /* each frame of the layout borrows card meshes from a pool, so a fast game never rebuilds the scene */
    card() { let g = this.pool[this.used]; if (!g) { g = cardMesh(); E.markShadows(g, {}); this.stage.root.add(g); this.pool.push(g); } this.used++; g.visible = true; g.scale.setScalar(1); g.rotation.set(0, 0, 0); return g; }
    place(g, x, y, z, s = 1, ry = 0) { g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.set(0, ry, 0); }
    layout() {
      const s = this.state, me = this.me(), mine = s.pl[me], can = new Set(this.ctx.mySeat() == null ? [] : sources(s, me).filter(id => target(s, id) != null));
      this.used = 0; this.hits = [];
      /* the middle: piles in a grid, top card showing, height for how many */
      const np = s.piles.length, cols = this.tall ? 5 : Math.min(8, Math.max(4, Math.ceil(Math.sqrt(np * 2)))), sp = .78;
      s.piles.forEach((p, i) => { const r = Math.floor(i / cols), c = i % cols, x = (c - (cols - 1) / 2) * sp, z = (this.tall ? -.95 : -1.1) + r * (this.tall ? .95 : 1.05);
        const g = this.card(); look(g, top(p.ids), true, p.v === 10); this.place(g, x, TY + p.ids.length * .006, z, .95, ((top(p.ids) * 37) % 9 - 4) * .03); });
      /* your area: Ligretto pile on the left, then your row, then hand and turned-over pile */
      /* wide screens: one line (Ligretto pile, row, hand, turned-over pile); tall screens: your row above your three piles, bigger */
      const k = mine.row.length, tall = this.tall, S = tall ? 1.32 : 1.15, gap = .82 * S;
      const line = tall ? { pile: -gap, row0: -((k - 1) * gap) / 2, hand: 0, disc: gap, zRow: 2.15, zPiles: 3.45 } : { pile: -((k + 3) * gap) / 2 + gap / 2, zRow: 2.85, zPiles: 2.85 };
      if (!tall) { line.row0 = line.pile + gap; line.hand = line.pile + (k + 1) * gap + .1; line.disc = line.hand + gap; }
      const bx = line.pile, zz = line.zPiles;
      const add = (id, x, faceUp, kind, extra = {}) => { const g = this.card(); look(g, id, faceUp); /* no hints: every card looks the same, spotting a play is the game */ this.place(g, x, TY + (extra.h || 0), extra.z ?? zz, S); if (faceUp && can.has(id)) g.position.y += .06; this.hits.push(Object.assign({ g, id, kind }, extra)); return g; };
      if (mine.lig.length) { for (let i = 0; i < Math.min(4, mine.lig.length - 1); i++) { const g = this.card(); look(g, mine.lig[i], false); this.place(g, bx, TY + i * .014, zz, S); } add(top(mine.lig), bx, true, 'lig', { h: Math.min(4, mine.lig.length - 1) * .014 + .014 }); }
      mine.row.forEach((id, i) => { if (id != null) add(id, line.row0 + i * gap, true, 'row', { z: line.zRow }); });
      const hx = line.hand;
      if (mine.hand.length) { const g = this.card(); look(g, mine.hand[0], false); this.place(g, hx, TY + Math.min(6, mine.hand.length) * .008, zz, S); this.hits.push({ g, kind: 'hand' }); }
      else if (mine.disc.length) { const g = this.card(); look(g, mine.disc[0], false); g.scale.setScalar(S); this.place(g, hx, TY, zz, S); g.userData.face.material.opacity = .4; this.hits.push({ g, kind: 'hand' }); }
      if (mine.disc.length) add(top(mine.disc), line.disc, true, 'disc', { h: Math.min(6, mine.disc.length) * .008 });
      /* other players: their Ligretto top and row, small, round the far side */
      const opp = [...Array(s.n).keys()].filter(i => i !== me);
      opp.forEach((p, j) => {
        const m = opp.length, a = m === 1 ? Math.PI / 2 : Math.PI * (.93 - .86 * j / (m - 1)), ox = this.tall ? (m === 1 ? 0 : (j / (m - 1) - .5) * 3.6) : Math.cos(a) * 3.3, oz = this.tall ? -2.55 - (m > 2 && j % 2 ? .75 : 0) : -Math.sin(a) * 2.4 - .55, P = s.pl[p], sc = .5;
        const items = []; if (P.lig.length) items.push(top(P.lig)); for (const id of P.row) if (id != null) items.push(id);
        items.forEach((id, i) => { const g = this.card(); look(g, id, true); this.place(g, ox + (i - (items.length - 1) / 2) * .36, TY, oz, sc); });
      });
      for (let i = this.used; i < this.pool.length; i++) this.pool[i].visible = false;
      this.labels(opp);
      this.cursorLook();
    }
    labels(opp) {
      const s = this.state; this.lab = this.lab || [];
      opp.forEach((p, j) => {
        const m = opp.length, a = m === 1 ? Math.PI / 2 : Math.PI * (.93 - .86 * j / (m - 1)), ox = this.tall ? (m === 1 ? 0 : (j / (m - 1) - .5) * 3.6) : Math.cos(a) * 3.3, oz = this.tall ? -2.55 - (m > 2 && j % 2 ? .75 : 0) : -Math.sin(a) * 2.4 - .55, key = p + ':' + s.pl[p].lig.length + this.ctx.name(p);
        let L = this.lab[j]; if (!L || L.userData.key !== key) { if (L) this.stage.root.remove(L); L = this.lab[j] = this.label(this.ctx.name(p), s.pl[p].lig.length, SEAT[p % 8]); L.userData.key = key; this.stage.root.add(L); }
        L.position.set(ox, TY + .3, oz - .55); L.visible = true;
      });
      for (let j = opp.length; j < this.lab.length; j++) if (this.lab[j]) this.lab[j].visible = false;
    }
    label(name, n, col) {
      const tex = E.tex.canvas('lglab' + name + n + col + Math.random(), 340, 96, (x, w, h) => {
        x.fillStyle = 'rgba(14,10,30,.8)'; rr(x, 4, 8, w - 8, h - 16, 36); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(42, h / 2, 16, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '600 30px Fredoka, sans-serif'; x.textBaseline = 'middle'; x.fillText(name.length > 11 ? name.slice(0, 10) + '…' : name, 68, h / 2 + 1);
        x.font = '400 34px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'right'; x.fillStyle = n <= 2 ? '#ffd45c' : '#fff'; x.fillText(String(n), w - 22, h / 2 + 2);
      }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(1.8, .5, 1); sp.renderOrder = 40; return sp;
    }
    /* keyboard / r1: your face-up cards, then "turn over 3" */
    options() { const o = this.hits.filter(h => h.kind !== 'hand'); /* every face-up card of yours, playable or not */ const hand = this.hits.find(h => h.kind === 'hand'); if (hand) o.push(hand); return o; }
    cursorLook() { if (!this.ring) { this.ring = new T.Mesh(new T.RingGeometry(.46, .54, 4, 1), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .95, toneMapped: false, depthWrite: false })); this.ring.rotation.set(-Math.PI / 2, 0, Math.PI / 4); this.ring.scale.set(1, 1.45, 1); this.stage.root.add(this.ring); }
      const op = this.options(), o = this.cur >= 0 ? op[this.cur % Math.max(1, op.length)] : null; this.ring.visible = !!o; if (o) this.ring.position.set(o.g.position.x, o.g.position.y + .04, o.g.position.z); }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, L = state.last, nm = i => this.ctx.name(i), me = this.ctx.mySeat();
      if (ev && L) {
        if (L.t === 'deal') { this.ctx.toast(t('lgRound', L.round, state.target) + ' · ' + t('lgGo'), 1600); this.ctx.sfx('slide'); }
        if (L.t === 'play') this.ctx.sfx(L.seat === me ? 'clack' : 'tick');
        if (L.t === 'flip' && L.seat === me) this.ctx.sfx('slide');
        if (L.stop) { this.ctx.toast(t('lgStop', nm(L.seat)), 2400); this.ctx.sfx(L.seat === me ? 'win' : 'claim'); }
        if (L.stuck) this.ctx.toast(t('lgStuck'), 2400);
      }
      this.layout();
      if (state.phase === 'setup') this.showSetup(state); else if (state.phase === 'round' || state.phase === 'over') this.showBoard(state); else this.hideBoard();
      this.syncHud();
    }
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r) { this.pickR = +b.dataset.r; this.ctx.sfx('tick'); this.showSetup(this.state); } if (b.dataset.act === 'start') { this.ctx.event && this.ctx.event('rounds'); this.ctx.onMove({ t: 'rounds', v: this.pickR || 3 }); } if (b.dataset.act === 'next') this.ctx.onMove({ t: 'next' }); }); }
      return this.boardEl;
    }
    showSetup(s) {
      const t = this.ctx.t, el = this.boardBox(), mine = this.ctx.mySeat() === 0 && !this.ctx.spectator(); this.pickR = this.pickR || 3;
      el.innerHTML = `<div class="uno-b-in"><h3>${t('lgRoundsQ')}</h3><p class="uno-b-sub">${t('lgRoundsSub')}</p>${mine ? `<div class="uno-targets">${ROUNDS.map((v, i) => `<button class="ta ${this.pickR === v ? 'go' : ''} ${this.cursorOn && this.cur === i ? 'on' : ''}" data-r="${v}">${t('lgRoundsB', v)}</button>`).join('')}</div><button class="ta go big" data-act="start">${t('lgStart')}</button>` : `<p class="uno-b-note">${t('lgChoosing', esc(this.ctx.name(0)))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    showBoard(s) {
      const t = this.ctx.t, el = this.boardBox(), r = s.rounds[s.rounds.length - 1], over = !!s.res, me = this.ctx.mySeat();
      const order = [...Array(s.n).keys()].sort((a, b) => s.pts[b] - s.pts[a]);
      const rows = order.map(i => `<tr class="${r.stop === i ? 'won' : ''}"><td><i style="background:${SEAT[i % 8]}"></i>${esc(this.ctx.name(i))}</td><td><span>${t('lgCenter', r.center[i])}${r.left[i] ? ' ' + t('lgLeft', r.left[i]) : ''}</span> <b>${r.pts[i] > 0 ? '+' : ''}${r.pts[i]}</b></td><td><b>${s.pts[i]}</b></td></tr>`).join('');
      const foot = over ? `<p class="uno-b-note">${t('lgWinner', esc(this.ctx.name(s.res.winners[0])))}</p>` : me === 0 && !this.ctx.spectator() ? `<button class="ta go big" data-act="next">${t('lgNext')}</button>` : `<p class="uno-b-note">${t('lgNextBy', esc(this.ctx.name(0)))}</p>`;
      el.innerHTML = `<div class="uno-b-in"><h3>${t('lgRound', s.rounds.length, s.target)}</h3><table><tr><th></th><th>${t('lgThisRound')}</th><th>${t('lgTotal')}</th></tr>${rows}</table>${foot}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideBoard() { if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker uno'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.act === 'flip') this.flip(); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || s.phase !== 'play' || me == null || this.ctx.spectator()) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const P = s.pl[me];
      this.hudEl.innerHTML = `<div class="tray-act"><span class="uno-now">${t('lgPileLeft', P.lig.length)}</span><button class="ta go" data-act="flip" ${P.hand.length + P.disc.length ? '' : 'disabled'}>${t('lgFlip')}</button></div>`; this.hudEl.hidden = false;
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    setTurn(seat) { this.my = seat; if (this.state && this.state.phase === 'setup') this.showSetup(this.state); }
    mine() { const me = this.ctx.mySeat(); return me != null && !this.ctx.spectator() && this.state && this.state.phase === 'play'; }
    flip() { if (!this.mine()) return; this.ctx.event && this.ctx.event('flip'); this.ctx.onMove({ t: 'flip' }); }
    play(id) {
      if (!this.mine()) return;
      if (target(this.state, id) == null) { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('lgNope'), 900); return; }
      this.ctx.event && this.ctx.event('play'); this.ctx.onMove({ t: 'play', c: id });
    }
    pointer(type, x, y) {
      if (type !== 'tap' || !this.mine()) return;
      const objs = this.hits.map(h => h.g), h = E.pick(x, y, objs); if (!h) return;
      let o = h.object; while (o.parent && !objs.includes(o)) o = o.parent; const hit = this.hits.find(q => q.g === o); if (!hit) return;
      if (hit.kind === 'hand') return this.flip();
      this.play(hit.id);
    }
    hwCycle(d) {
      const s = this.state; if (!s) return;
      if (s.phase === 'setup') { if (this.ctx.mySeat() !== 0) return; this.cursorOn = true; this.cur = ((this.cur < 0 ? -1 : this.cur) + d + ROUNDS.length) % ROUNDS.length; this.pickR = ROUNDS[this.cur]; this.ctx.sfx('tick'); this.showSetup(s); return; }
      const op = this.options(); if (!op.length) return; this.cur = ((this.cur < 0 ? -1 : this.cur) + d + op.length) % op.length; this.ctx.sfx('tick'); this.cursorLook();
      if (op[this.cur].kind === 'hand') this.ctx.hint && this.ctx.hint(this.ctx.t('lgFlip'));
    }
    hwOk() {
      const s = this.state; if (!s) return;
      if (s.phase === 'setup') { if (this.ctx.mySeat() === 0) this.ctx.onMove({ t: 'rounds', v: this.pickR || 3 }); return; }
      if (s.phase === 'round') { if (this.ctx.mySeat() === 0) this.ctx.onMove({ t: 'next' }); return; }
      const op = this.options(); if (this.cur < 0 || !op.length) return this.hwCycle(1);
      const o = op[this.cur % op.length]; this.cur = -1; if (o.kind === 'hand') return this.flip(); this.play(o.id);
    }
    hwKey(k) { if (k === ' ') { this.flip(); return true; } return false; }
    win(res) { if (res && res.winners) this.ctx.toast(this.ctx.t('lgWinner', this.ctx.name(res.winners[0])), 3000); }
    demo() { let s = rules.apply(rules.init({ n: 3, seed: 4 }), { t: 'rounds', v: 3 }, 0); for (let k = 0; k < 40; k++) { const seat = k % 3, m = ai(s, seat, 'hard'); if (m) s = rules.apply(s, m, seat); } this.sync(s, null); }
  }
  GN.register({
    id: 'ligretto', min: 2, max: 8, soloMax: 5, theme: 'ligretto',
    seatColor: (s, seat) => SEAT[seat % 8],
    chip: (s, seat) => s && s.phase !== 'setup' ? 'L ' + s.pl[seat].lig.length + ' · ★ ' + s.pts[seat] : '',
    myStatus: s => s.phase === 'setup' ? 'lgSetupS' : s.phase === 'round' ? 'lgRoundS' : 'lgPlayS',
    overDelay: () => 4500,
    hero: () => { const g = new T.Group(); [[0, 1], [1, 5], [2, 9], [3, 10]].forEach(([c, v], i) => { const m = cardMesh(); look(m, c * 10 + v - 1, true); m.rotation.set(-1.25, 0, (i - 1.5) * -.22); m.position.set((i - 1.5) * .34, Math.abs(i - 1.5) * -.05 + .5, i * .02); g.add(m); }); return [g]; },
    ...rules, ai, View, _test: { target, sources, cOf, vOf, own, faceTex, backTex },
  });
})();
