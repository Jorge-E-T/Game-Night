/* Qwirkle (Susan McKinley Ross, MindWare / Schmidt): 108 wooden tiles, 6 colours x 6 shapes, 3 of each.
   Each player holds 6. The player whose largest group sharing one attribute is biggest starts and plays it.
   On a turn you either add tiles to the grid or trade tiles with the bag. Tiles played in a turn go in one line;
   every line on the table shares one colour or one shape and never holds the same tile twice, so no line is longer than 6.
   Score one point per tile in every line you make or extend; finishing a line of 6 is a Qwirkle, worth 6 more.
   Once the bag is empty, the first player to use all their tiles scores 6 more and ends the game. Most points wins. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { qwirkle: 'Qwirkle' }, tags: { qwirkle: 'Match colours and shapes, score a Qwirkle' },
      rules: { qwirkle: [
        '<b>108 tiles:</b> 6 colours × 6 shapes, three of each tile. Everyone draws <b>6 tiles</b> and keeps them hidden.',
        '<b>Who starts:</b> each player finds the biggest group in their hand that shares one colour or one shape (no tile twice). The player with the biggest group starts and plays that whole group in a line, scoring one point per tile.',
        '<b>On your turn</b> do one of two things. <b>Play</b> one or more tiles that all share a colour or a shape, all in <b>one line</b> (a row or a column), touching tiles already on the table. Or <b>trade</b> some or all of your tiles with the bag (you score nothing that turn). Then draw back up to 6.',
        '<b>Every line</b> on the table must be all one colour with different shapes, or all one shape with different colours. The same tile can never appear twice in a line, so <b>a line holds at most 6 tiles</b>. Tiles you play can also connect lines that already exist, if every line stays legal.',
        '<b>Scoring:</b> each line you create or add to scores 1 point per tile in it, counting tiles already there. A tile that sits in two lines scores for both. Completing a line of 6 is a <b>Qwirkle</b>: 6 points more, 12 in all.',
        '<b>The end:</b> when the bag is empty nobody draws any more. The first player to play their last tile scores <b>6 bonus points</b> and the game ends. The highest score wins. (If nobody can play at all, the game ends without the bonus.)',
      ] },
      ctl: { qwirkle: [
        '<b>Phone:</b> tap a tile in your hand, then tap a glowing spot on the table. Tap a tile you placed to take it back. Tap <b>Play</b> to score it, or <b>Trade</b> to swap tiles. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click a tile in your hand, then a glowing spot. Press Enter to play. Scroll the mouse to zoom.',
        '<b>rabbit r1:</b> scroll through the best plays (and a full trade at the end), press the side button to make it.',
      ] },
      tut: { qwirkle: [
        { t: 'Pick a tile from your hand.', k: 'Click a tile in your hand.', r: 'Scroll to see the plays you can make.' },
        { t: 'Put it on a glowing spot. Lines share one colour or one shape, never the same tile twice.', k: 'Click a glowing spot. Lines share one colour or one shape, never the same tile twice.', r: 'Each play shows its score.' },
        { t: 'Add more tiles to the same line if you can, then tap Play. Six in a line is a Qwirkle!', k: 'Add more tiles to the same line, then press Play. Six in a line is a Qwirkle!', r: 'Press the side button to play it.' },
      ] },
      qwPlay: 'Play', qwTrade: 'Trade', qwRecall: 'Take back', qwPass: 'Pass', qwTradeN: k => `Trade ${k}`, qwCancel: 'Cancel', qwBag: k => `Bag: ${k}`,
      qwHow: 'Pick a tile, then a glowing spot on the table.', qwFirst: k => `You start: play your group of ${k} in one line.`, qwFirstOther: (n, k) => `${n} starts with a group of ${k}.`,
      qwWorth: (k, q) => q ? `Worth ${k} points, with a Qwirkle!` : `Worth ${k} points`, qwTradeQ: 'Choose the tiles to trade, then tap Trade.', qwNoTrade: 'The bag is empty: no more trades.',
      qwErr: { line: 'Tiles played in one turn must be in one row or one column', gap: 'Your tiles must make one unbroken line', touch: 'Connect to the tiles on the table', match: 'A line must share one colour or one shape', dup: 'A line can\'t have the same tile twice', long: 'A line holds at most 6 tiles', first: k => `Your first play must be your whole group of ${k}`, taken: 'That spot is taken' },
      qwScored: (n, k) => Y(n) ? `You score ${k}` : `${n} scores ${k}`, qwQwirkle: n => Y(n) ? 'QWIRKLE! You complete a line of 6' : `QWIRKLE! ${n} completes a line of 6`, qwTraded: (n, k) => Y(n) ? `You trade ${k} tiles` : `${n} trades ${k} tile${k === 1 ? '' : 's'}`, qwPassed: n => Y(n) ? 'You pass' : `${n} can't play and passes`,
      qwOut: n => Y(n) ? 'You play your last tile: +6!' : `${n} plays the last tile: +6!`, qwSugg: (k, n) => `Play ${n} tile${n === 1 ? '' : 's'} for ${k}`, qwSuggTrade: 'Trade all your tiles', qwSuggPass: 'Pass', qwTurnS: 'Your turn', qwStuck: 'Nobody can play: the game ends',
    });
    add('es', {
      names: { qwirkle: 'Qwirkle' }, tags: { qwirkle: 'Combina colores y formas, logra un Qwirkle' },
      rules: { qwirkle: [
        '<b>108 fichas:</b> 6 colores × 6 formas, tres de cada ficha. Cada jugador toma <b>6 fichas</b> y las mantiene ocultas.',
        '<b>Quién empieza:</b> cada jugador busca el grupo más grande de su mano que comparta un color o una forma (sin repetir ficha). Empieza quien tenga el grupo más grande y lo juega entero en una línea, con un punto por ficha.',
        '<b>En tu turno</b> haces una de dos cosas. <b>Jugar</b> una o más fichas que compartan color o forma, todas en <b>una sola línea</b> (fila o columna), tocando fichas de la mesa. O <b>cambiar</b> algunas o todas tus fichas con la bolsa (ese turno no puntúas). Luego robas hasta tener 6.',
        '<b>Cada línea</b> de la mesa debe ser de un solo color con formas distintas, o de una sola forma con colores distintos. La misma ficha nunca puede repetirse en una línea, así que <b>una línea tiene como máximo 6 fichas</b>. Tus fichas también pueden unir líneas que ya existen, si todas siguen siendo válidas.',
        '<b>Puntuación:</b> cada línea que creas o amplías vale 1 punto por ficha, contando las que ya estaban. Una ficha en dos líneas puntúa en las dos. Completar una línea de 6 es un <b>Qwirkle</b>: 6 puntos más, 12 en total.',
        '<b>El final:</b> cuando la bolsa se vacía ya nadie roba. El primero en jugar su última ficha gana <b>6 puntos extra</b> y la partida termina. Gana la puntuación más alta. (Si nadie puede jugar, la partida termina sin el extra.)',
      ] },
      ctl: { qwirkle: [
        '<b>Teléfono:</b> toca una ficha de tu mano y luego un lugar brillante de la mesa. Toca una ficha que pusiste para recuperarla. Toca <b>Jugar</b> para puntuar o <b>Cambiar</b> para cambiar fichas. Pellizca para acercar y arrastra para mirar.',
        '<b>Computadora:</b> haz clic en una ficha de tu mano y luego en un lugar brillante. Pulsa Intro para jugar. Usa la rueda para acercar.',
        '<b>rabbit r1:</b> gira para ver las mejores jugadas (y un cambio completo al final) y pulsa el botón lateral para hacerla.',
      ] },
      tut: { qwirkle: [
        { t: 'Elige una ficha de tu mano.', k: 'Haz clic en una ficha de tu mano.', r: 'Gira para ver las jugadas posibles.' },
        { t: 'Ponla en un lugar brillante. Las líneas comparten un color o una forma, nunca la misma ficha dos veces.', k: 'Haz clic en un lugar brillante. Las líneas comparten un color o una forma, nunca la misma ficha dos veces.', r: 'Cada jugada muestra sus puntos.' },
        { t: 'Añade más fichas a la misma línea si puedes y toca Jugar. ¡Seis en línea es un Qwirkle!', k: 'Añade más fichas a la misma línea y pulsa Jugar. ¡Seis en línea es un Qwirkle!', r: 'Pulsa el botón lateral para jugarla.' },
      ] },
      qwPlay: 'Jugar', qwTrade: 'Cambiar', qwRecall: 'Recuperar', qwPass: 'Pasar', qwTradeN: k => `Cambiar ${k}`, qwCancel: 'Cancelar', qwBag: k => `Bolsa: ${k}`,
      qwHow: 'Elige una ficha y luego un lugar brillante de la mesa.', qwFirst: k => `Empiezas tú: juega tu grupo de ${k} en una línea.`, qwFirstOther: (n, k) => `${n} empieza con un grupo de ${k}.`,
      qwWorth: (k, q) => q ? `Vale ${k} puntos, ¡con un Qwirkle!` : `Vale ${k} puntos`, qwTradeQ: 'Elige las fichas que quieres cambiar y toca Cambiar.', qwNoTrade: 'La bolsa está vacía: no hay más cambios.',
      qwErr: { line: 'Las fichas de un turno van en una sola fila o columna', gap: 'Tus fichas deben formar una línea sin huecos', touch: 'Conecta con las fichas de la mesa', match: 'Una línea debe compartir un color o una forma', dup: 'Una línea no puede tener la misma ficha dos veces', long: 'Una línea tiene como máximo 6 fichas', first: k => `Tu primera jugada debe ser todo tu grupo de ${k}`, taken: 'Ese lugar está ocupado' },
      qwScored: (n, k) => TU(n) ? `Ganas ${k}` : `${n} gana ${k}`, qwQwirkle: n => TU(n) ? '¡QWIRKLE! Completas una línea de 6' : `¡QWIRKLE! ${n} completa una línea de 6`, qwTraded: (n, k) => TU(n) ? `Cambias ${k} fichas` : `${n} cambia ${k} ficha${k === 1 ? '' : 's'}`, qwPassed: n => TU(n) ? 'Pasas' : `${n} no puede jugar y pasa`,
      qwOut: n => TU(n) ? 'Juegas tu última ficha: ¡+6!' : `${n} juega su última ficha: ¡+6!`, qwSugg: (k, n) => `Jugar ${n} ficha${n === 1 ? '' : 's'} por ${k}`, qwSuggTrade: 'Cambiar todas tus fichas', qwSuggPass: 'Pasar', qwTurnS: 'Tu turno', qwStuck: 'Nadie puede jugar: la partida termina',
    });
  })();

  /* tile id 0-107: colour = id % 6, shape = floor(id / 6) % 6 */
  const col = id => id % 6, shp = id => Math.floor(id / 6) % 6, typ = id => id % 36;
  const key = (x, y) => x + ',' + y;
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function draw(s, seat) { const h = s.hands[seat]; while (h.length < 6 && s.bag.length) h.push(s.bag.pop()); }
  /* the biggest group in a hand that shares one colour or one shape, with no tile twice */
  function bestGroup(hand) {
    let best = [];
    for (let a = 0; a < 6; a++) for (const by of [col, shp]) { const g = [], seen = new Set(); for (const id of hand) if (by(id) === a && !seen.has(typ(id))) { seen.add(typ(id)); g.push(id); } if (g.length > best.length) best = g; }
    return best;
  }
  function lineOK(ids) {
    if (ids.length < 2) return null; if (ids.length > 6) return 'long';
    const sameC = ids.every(id => col(id) === col(ids[0])), sameS = ids.every(id => shp(id) === shp(ids[0]));
    const distinct = new Set(ids.map(typ)).size === ids.length;
    if ((sameC || sameS) && !distinct) return 'dup';
    if (sameC && sameS) return 'dup'; /* two identical tiles */
    return sameC || sameS ? null : 'match';
  }
  /* check a placement [{x, y, id}] against the board; returns { score, qw, lines } or { err } */
  function check(board, placed, need) {
    if (!placed.length) return { err: 'none' };
    const P = new Map(); for (const p of placed) { const k = key(p.x, p.y); if (board[k] != null || P.has(k)) return { err: 'taken' }; P.set(k, p.id); }
    const at = (x, y) => { const k = key(x, y); return P.has(k) ? P.get(k) : board[k]; };
    const row = placed.every(p => p.y === placed[0].y), colm = placed.every(p => p.x === placed[0].x);
    if (!row && !colm) return { err: 'line' };
    const empty = !Object.keys(board).length;
    if (placed.length > 1) {
      if (row) { const xs = placed.map(p => p.x), y = placed[0].y; for (let x = Math.min(...xs); x <= Math.max(...xs); x++) if (at(x, y) == null) return { err: 'gap' }; }
      else { const ys = placed.map(p => p.y), x = placed[0].x; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) if (at(x, y) == null) return { err: 'gap' }; }
    }
    if (empty) { if (need && placed.length !== need) return { err: 'first' }; }
    else if (!placed.some(p => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => board[key(p.x + dx, p.y + dy)] != null))) return { err: 'touch' };
    const lineAt = (x, y, dx, dy) => { while (at(x - dx, y - dy) != null) { x -= dx; y -= dy; } const out = []; while (at(x, y) != null) { out.push(at(x, y)); x += dx; y += dy; } return out; };
    const lines = [];
    const dirs = placed.length > 1 ? [row ? [1, 0] : [0, 1]] : [[1, 0], [0, 1]];
    for (const [dx, dy] of dirs) lines.push(lineAt(placed[0].x, placed[0].y, dx, dy));
    if (placed.length > 1) { const [dx, dy] = row ? [0, 1] : [1, 0]; for (const p of placed) lines.push(lineAt(p.x, p.y, dx, dy)); }
    let score = 0, qw = 0, n = 0;
    for (const L of lines) { if (L.length < 2) continue; const e = lineOK(L); if (e) return { err: e }; score += L.length; n++; if (L.length === 6) { score += 6; qw++; } }
    if (!n) score = 1; /* a single tile alone on an empty table */
    return { score, qw };
  }
  /* every legal play from a hand: grow lines one tile at a time from each open spot next to the table */
  function gen(board, hand, need, cap = 30000) {
    const out = new Map(); let calls = 0;
    const occ = Object.keys(board);
    const rec = (tent, r) => { const k = tent.map(p => key(p.x, p.y) + ':' + typ(p.id)).sort().join('|'); if (!out.has(k)) out.set(k, { tiles: tent.map(p => ({ ...p })), score: r.score, qw: r.qw }); };
    if (!occ.length) {
      const types = []; const seen = new Set(); hand.forEach(id => { if (!seen.has(typ(id))) { seen.add(typ(id)); types.push(id); } });
      for (let m = 1; m < 1 << types.length; m++) { const ids = types.filter((_, i) => m >> i & 1); if (need && ids.length !== need) continue; const tent = ids.map((id, i) => ({ x: i, y: 0, id })); const r = check(board, tent, need); if (!r.err) rec(tent, r); }
      return [...out.values()].sort((a, b) => b.score - a.score);
    }
    const anchors = new Set(); for (const k of occ) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = key(x + dx, y + dy); if (board[kk] == null) anchors.add(kk); } }
    const tried = new Set();
    function ends(tent, dx, dy) { const P = new Set(tent.map(p => key(p.x, p.y))), at = (x, y) => P.has(key(x, y)) || board[key(x, y)] != null; let { x, y } = tent[0]; const res = []; let a = x, b = y; while (at(a - dx, b - dy)) { a -= dx; b -= dy; } res.push([a - dx, b - dy]); a = x; b = y; while (at(a + dx, b + dy)) { a += dx; b += dy; } res.push([a + dx, b + dy]); return res; }
    function dfs(tent, used, dir) {
      if (calls > cap || tent.length >= 6) return;
      const cells = !tent.length ? [...anchors].map(k => k.split(',').map(Number)) : dir ? ends(tent, ...dir).map(c => [c[0], c[1], dir]) : [...ends(tent, 1, 0).map(c => [c[0], c[1], [1, 0]]), ...ends(tent, 0, 1).map(c => [c[0], c[1], [0, 1]])];
      for (const [x, y, d] of cells) {
        const seen = new Set();
        for (let i = 0; i < hand.length; i++) {
          if (used & (1 << i) || seen.has(typ(hand[i]))) continue; seen.add(typ(hand[i]));
          const nt = tent.concat([{ x, y, id: hand[i] }]), sig = nt.map(p => key(p.x, p.y) + ':' + typ(p.id)).sort().join('|');
          if (tried.has(sig)) continue; tried.add(sig); calls++;
          const r = check(board, nt, need); if (r.err) continue;
          rec(nt, r); dfs(nt, used | (1 << i), d || dir);
        }
      }
    }
    dfs([], 0, null);
    return [...out.values()].sort((a, b) => b.score - a.score);
  }

  const rules = {
    init({ n = 2, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, board: {}, hands: Array.from({ length: n }, () => []), scores: Array(n).fill(0), bag: [], turn: 0, need: 0, passes: 0, last: null, res: null, mv: 0 };
      s.bag = shuffle(s, [...Array(108).keys()]); for (let k = 0; k < n; k++) draw(s, k);
      /* the biggest group starts; ties go to the earlier seat */
      let best = -1; for (let k = 0; k < n; k++) { const g = bestGroup(s.hands[k]).length; if (g > best) { best = g; s.turn = k; } } s.need = best;
      return s;
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) { /* one move that is always allowed: the opening group, else a full trade, else a pass */
      if (s.res) return []; const hand = s.hands[s.turn];
      if (!Object.keys(s.board).length) { const g = bestGroup(hand); return [{ t: 'play', tiles: g.map((id, i) => ({ x: i, y: 0, id })) }]; }
      return s.bag.length ? [{ t: 'trade', ids: hand.slice(0, s.bag.length) }] : [{ t: 'pass' }];
    },
    apply(s, m, seat) {
      if (!m || s.res || seat !== s.turn) return s;
      const hand = s.hands[seat], end = (outBy) => { const best = Math.max(...s.scores); s.res = { winners: s.scores.map((v, k) => v === best ? k : -1).filter(k => k >= 0), scores: s.scores.slice(), outBy }; };
      if (m.t === 'play') {
        if (!Array.isArray(m.tiles) || !m.tiles.length) return s;
        const ids = m.tiles.map(p => p.id); if (new Set(ids).size !== ids.length || !ids.every(id => hand.includes(id))) return s;
        const empty = !Object.keys(s.board).length, r = check(s.board, m.tiles.map(p => ({ x: p.x | 0, y: p.y | 0, id: p.id })), empty ? s.need : 0); if (r.err) return s;
        s = GN.clone(s); s.mv++; const h = s.hands[seat];
        for (const p of m.tiles) { s.board[key(p.x | 0, p.y | 0)] = p.id; h.splice(h.indexOf(p.id), 1); }
        s.scores[seat] += r.score; s.passes = 0; s.need = 0;
        s.last = { t: 'play', seat, score: r.score, qw: r.qw, cells: m.tiles.map(p => key(p.x | 0, p.y | 0)) };
        draw(s, seat);
        if (!h.length) { s.scores[seat] += 6; s.last.out = true; end(seat); return s; }
        s.turn = (seat + 1) % s.n; return s;
      }
      if (m.t === 'trade') {
        if (Object.keys(s.board).length === 0 || !Array.isArray(m.ids) || !m.ids.length || m.ids.length > s.bag.length) return s;
        if (new Set(m.ids).size !== m.ids.length || !m.ids.every(id => hand.includes(id))) return s;
        s = GN.clone(s); s.mv++; const h = s.hands[seat];
        for (const id of m.ids) h.splice(h.indexOf(id), 1);
        draw(s, seat); s.bag.push(...m.ids); shuffle(s, s.bag); /* set aside, draw, then mix the old tiles back in */
        s.passes = 0; s.last = { t: 'trade', seat, n: m.ids.length }; s.turn = (seat + 1) % s.n; return s;
      }
      if (m.t === 'pass') {
        if (s.bag.length || Object.keys(s.board).length === 0) return s; /* with tiles in the bag you can always trade instead */
        s = GN.clone(s); s.mv++; s.passes++; s.last = { t: 'pass', seat };
        if (s.passes >= s.n) { s.last.stuck = true; end(-1); return s; }
        s.turn = (seat + 1) % s.n; return s;
      }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function tradePick(hand) { const keep = bestGroup(hand); const out = []; const k = new Set(keep); for (const id of hand) if (!k.has(id)) out.push(id); return out.length ? out : hand.slice(); }
  /* a line of 5 that leaves the sixth tile open hands someone else a Qwirkle, unless all three copies are already out of reach */
  function openFives(board, play, hand) {
    const B = Object.assign({}, board); for (const p of play.tiles) B[key(p.x, p.y)] = p.id;
    const seen = {}; for (const k in B) seen[typ(B[k])] = (seen[typ(B[k])] || 0) + 1; for (const id of hand) seen[typ(id)] = (seen[typ(id)] || 0) + 1;
    let pen = 0; const done = new Set();
    for (const p of play.tiles) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      let x = p.x, y = p.y; while (B[key(x - dx, y - dy)] != null) { x -= dx; y -= dy; } const L = []; const sx = x, sy = y; while (B[key(x, y)] != null) { L.push(B[key(x, y)]); x += dx; y += dy; }
      const sig = sx + ',' + sy + ',' + dx; if (L.length !== 5 || done.has(sig)) continue; done.add(sig);
      const sameC = L.every(id => col(id) === col(L[0])); let miss; for (let a = 0; a < 6; a++) { const t = sameC ? col(L[0]) + a * 6 : a + shp(L[0]) * 6; if (!L.some(id => typ(id) === t)) miss = t; }
      if ((seen[miss] || 0) < 3) pen += 6;
    }
    return pen;
  }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res || s.turn !== seat) return null;
    const hand = s.hands[seat], empty = !Object.keys(s.board).length;
    const plays = gen(s.board, hand, empty ? s.need : 0, level === 'easy' ? 6000 : 30000);
    if (!plays.length) { if (s.bag.length && !empty) return { t: 'trade', ids: tradePick(hand).slice(0, s.bag.length) }; return { t: 'pass' }; }
    let pick;
    if (level === 'easy') { const lo = plays.slice(Math.floor(plays.length * .35)); pick = (lo.length ? lo : plays)[Math.floor(rand() * (lo.length || plays.length))]; }
    else if (level === 'normal') { const top = plays.slice(0, 3); pick = top[Math.floor(rand() * top.length)]; }
    else {
      let best = -1e9; for (const p of plays.slice(0, 60)) { const v = p.score - openFives(s.board, p, hand) * (s.n > 2 ? .8 : 1) + (s.bag.length ? 0 : p.tiles.length * .5); if (v > best) { best = v; pick = p; } }
      if (pick.score <= 2 && s.bag.length > 12 && bestGroup(hand).length <= 2 && !empty) return { t: 'trade', ids: tradePick(hand) };
    }
    return { t: 'play', tiles: pick.tiles.map(p => ({ x: p.x, y: p.y, id: p.id })) };
  }

  /* ---------------- 3D: black wooden blocks on a long wooden table ---------------- */
  const SEAT = ['#ff5c6c', '#3f8cff', '#3ddc97', '#ffc94a'];
  const COLS = ['#ef2b2d', '#ff8a1a', '#ffd417', '#2fc54b', '#2c86ee', '#9b4fe0'];
  const TS = .62, TH = .2;
  function shapePath(x, sh, cx, cy, r) {
    x.beginPath();
    if (sh === 0) x.arc(cx, cy, r * .8, 0, 7);
    else if (sh === 2) { x.moveTo(cx, cy - r); x.lineTo(cx + r * .8, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r * .8, cy); x.closePath(); }
    else if (sh === 3) x.rect(cx - r * .72, cy - r * .72, r * 1.44, r * 1.44);
    else if (sh === 4) { for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 8, rr = k % 2 ? r * .52 : r; k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); }
    else { const q = r * .42; for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { x.moveTo(cx + dx * q + q, cy + dy * q); x.arc(cx + dx * q, cy + dy * q, q, 0, 7); } x.moveTo(cx + q, cy); x.arc(cx, cy, q, 0, 7); }
  }
  function paintTile(x, w, h, id, bg) {
    const c = COLS[col(id)], sh = shp(id), cx = w / 2, cy = h / 2, r = w * .36;
    if (bg) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a2a2e'); g.addColorStop(1, '#0c0c0e'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(2, 2, w - 4, h - 4, w * .14) : x.rect(2, 2, w - 4, h - 4); x.fill(); }
    x.save(); x.shadowColor = c; x.shadowBlur = w * .05; x.fillStyle = c; x.strokeStyle = c;
    if (sh === 1) { x.lineCap = 'round'; x.lineWidth = r * .46; x.beginPath(); x.moveTo(cx - r * .62, cy - r * .62); x.lineTo(cx + r * .62, cy + r * .62); x.moveTo(cx + r * .62, cy - r * .62); x.lineTo(cx - r * .62, cy + r * .62); x.stroke(); }
    else { shapePath(x, sh, cx, cy, r); x.fill(); }
    x.restore();
    /* a soft highlight like the printed paint on the real tiles */
    x.save(); x.globalCompositeOperation = 'source-atop'; const g2 = x.createLinearGradient(0, cy - r, 0, cy + r); g2.addColorStop(0, 'rgba(255,255,255,.28)'); g2.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); x.restore();
  }
  const faceTex = id => E.tex.canvas('qw' + typ(id), 256, 256, (x, w, h) => paintTile(x, w, h, id, false), true);
  const imgCache = {};
  function tileImg(id) { const t = typ(id); if (!imgCache[t]) { const c = document.createElement('canvas'); c.width = c.height = 120; paintTile(c.getContext('2d'), 120, 120, id, true); imgCache[t] = c.toDataURL(); } return imgCache[t]; }
  let geo = null, blockM = null;
  function tileMesh(id) {
    geo = geo || { body: E.roundedBox(TS * .94, TH, TS * .94, .06, .025, 3), face: (() => { const g = new T.PlaneGeometry(TS * .86, TS * .86); g.rotateX(-Math.PI / 2); return g; })() };
    blockM = blockM || E.mat.plastic(0x141416, { roughness: .42, clearcoat: .7 });
    const g = new T.Group(); g.add(new T.Mesh(geo.body, blockM)); /* the rounded box already sits on y = 0 */
    const f = new T.Mesh(geo.face, new T.MeshBasicMaterial({ map: faceTex(id), transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); f.position.y = TH + .002; g.add(f);
    E.markShadows(g, {}); return g;
  }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 62, size: [7 * TS, .4, 7 * TS], target: [0, 0, 0], margin: .04, maxZoom: 3.2, shadowSize: 12, key: 2, keyPos: [-4, 12, 6] });
      const wood = E.mat.wood(E.tex.wood('qwt', '#a06a3c', '#5a3416', '#c08850', 22), 0xffffff, { roughness: .45, clearcoat: .4 });
      const top = new T.Mesh(new T.PlaneGeometry(60, 60), wood); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; st.root.add(top);
      this.hit = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = TH; st.root.add(this.hit);
      this.tiles = new Map(); this.tent = []; this.sel = null; this.mode = 'play'; this.trade = new Set(); this.sugg = null; this.cur = -1; this.ghosts = []; this.marks = [];
      this.ghostM = new T.MeshBasicMaterial({ color: 0x8dffc0, transparent: true, opacity: .4, depthWrite: false, toneMapped: false });
      this.lastM = new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .45, depthWrite: false, toneMapped: false });
      this.tentM = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .85, depthWrite: false, toneMapped: false });
      this.plate = new T.PlaneGeometry(TS * 1.04, TS * 1.04); this.plate.rotateX(-Math.PI / 2);
      st.onUpdate(() => { const k = .32 + Math.sin(E.time * .006) * .12; this.ghostM.opacity = k; });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    pos(x, y) { return new T.Vector3(x * TS, 0, y * TS); }
    drawBoard() {
      const s = this.state;
      for (const [k, g] of this.tiles) if (s.board[k] == null) { this.stage.root.remove(g); this.tiles.delete(k); }
      for (const k in s.board) { if (this.tiles.has(k)) continue; const [x, y] = k.split(',').map(Number), g = tileMesh(s.board[k]); g.position.copy(this.pos(x, y)); this.stage.root.add(g); this.tiles.set(k, g); }
      /* the last play glows softly */
      this.marks.forEach(m => this.stage.root.remove(m)); this.marks = [];
      const L = s.last; if (L && L.t === 'play') for (const k of L.cells) { const [x, y] = k.split(',').map(Number), m = new T.Mesh(this.plate, this.lastM); m.position.copy(this.pos(x, y)).setY(.004); m.scale.setScalar(1.08); this.stage.root.add(m); this.marks.push(m); }
    }
    reframe() {
      const s = this.state; const pts = Object.keys(s.board).map(k => k.split(',').map(Number)).concat(this.tent.map(p => [p.x, p.y]));
      if (!pts.length) pts.push([0, 0], [s.need ? s.need - 1 : 0, 0]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - 1.6, x1 = Math.max(...xs) + 1.6, y0 = Math.min(...ys) - 1.6, y1 = Math.max(...ys) + 1.6;
      const w = Math.max(7, x1 - x0), h = Math.max(7, y1 - y0);
      this.stage.frame({ size: [w * TS, .4, h * TS], target: [(x0 + x1) / 2 * TS, 0, (y0 + y1) / 2 * TS] });
    }
    drawTent() {
      this.tent.forEach(p => { if (!p.g) { p.g = tileMesh(p.id); const pl = new T.Mesh(this.plate, this.tentM); pl.position.y = -.02; p.g.add(pl); this.stage.root.add(p.g); GN.dropIn && GN.dropIn(p.g, { height: .5, dur: 200 }); } p.g.position.copy(this.pos(p.x, p.y)).setY(.03); });
    }
    clearTent() { this.tent.forEach(p => p.g && this.stage.root.remove(p.g)); this.tent = []; }
    /* glowing spots where the chosen tile could go with what is already placed this turn */
    drawGhosts() {
      this.ghosts.forEach(g => this.stage.root.remove(g)); this.ghosts = [];
      const s = this.state; if (this.sel == null || this.my == null || !s) return;
      const spots = this.spotsFor(this.sel);
      for (const [x, y] of spots) { const m = new T.Mesh(this.plate, this.ghostM); m.position.copy(this.pos(x, y)).setY(.006); m.scale.setScalar(.92); this.stage.root.add(m); this.ghosts.push(m); }
    }
    spotsFor(id) {
      const s = this.state, empty = !Object.keys(s.board).length, need = empty ? s.need : 0, cand = new Set(), occ = Object.keys(s.board).concat(this.tent.map(p => key(p.x, p.y)));
      if (!occ.length) return [[0, 0]];
      for (const k of occ) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = key(x + dx, y + dy); if (s.board[kk] == null && !this.tent.some(p => key(p.x, p.y) === kk)) cand.add(kk); } }
      const out = [];
      for (const kk of cand) { const [x, y] = kk.split(',').map(Number), r = check(s.board, this.tent.concat([{ x, y, id }]), 0); if (!r.err || (empty && r.err === 'first')) out.push([x, y]); }
      return out;
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      if (prev && ev && L && L.seat === this.me()) this.clearTent();
      this.drawBoard();
      if (!prev || !ev) this.reframe();
      if (prev && ev && L) {
        if (L.t === 'play') {
          L.cells.forEach((k, i) => { const g = this.tiles.get(k); if (g && L.seat !== this.ctx.mySeat()) { g.position.y = 1.2; E.tween(g.position, { y: 0 }, { dur: 340, delay: i * 80, ease: 'outBounce' }); } });
          this.ctx.sfx('clack'); this.reframe();
          if (L.qw) { this.ctx.toast(t('qwQwirkle', nm(L.seat)), 2200); this.ctx.sfx('win'); const g = this.tiles.get(L.cells[0]); if (g && this.stage.confetti) this.stage.confetti.burst(g.position.clone().setY(.6), COLS, 2.5); }
          this.ctx.toast(t('qwScored', nm(L.seat), L.score), 1600);
          if (L.out) this.ctx.toast(t('qwOut', nm(L.seat)), 2200);
          await E.wait(380 + L.cells.length * 80);
        }
        if (L.t === 'trade') { this.ctx.toast(t('qwTraded', nm(L.seat), L.n), 1500); this.ctx.sfx('slide'); }
        if (L.t === 'pass') { this.ctx.toast(t(L.stuck ? 'qwStuck' : 'qwPassed', nm(L.seat)), 1600); }
      }
      this.sugg = null; this.cur = -1; this.drawTent(); this.drawGhosts(); this.syncHud();
    }
    setTurn(seat) { this.my = seat; this.sel = null; this.cur = -1; this.mode = 'play'; this.trade.clear(); this.sugg = null; if (seat == null) this.clearTent(); this.drawGhosts(); this.syncHud(); }
    preview() {
      if (!this.tent.length) return null; const s = this.state, empty = !Object.keys(s.board).length;
      return check(s.board, this.tent.map(p => ({ x: p.x, y: p.y, id: p.id })), empty ? s.need : 0);
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker qw'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || me == null || this.ctx.spectator()) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const hand = s.hands[me] || [], mine = this.my != null, empty = !Object.keys(s.board).length;
      const handH = `<div class="qw-hand">${hand.map(id => { const used = this.tent.some(p => p.id === id), on = this.mode === 'trade' ? this.trade.has(id) : this.sel === id; return `<button data-act="sel" data-v="${id}" class="${on ? 'on' : ''} ${used ? 'used' : ''}" ${used || !mine ? 'disabled' : ''}><img alt="" src="${tileImg(id)}"></button>`; }).join('')}</div>`;
      let note = '', acts = '';
      if (!mine) note = empty && s.need ? t('qwFirstOther', esc(this.ctx.name(s.turn)), s.need) : '';
      else if (this.mode === 'trade') { note = t('qwTradeQ'); acts = `<button class="ta" data-act="cancel">${t('qwCancel')}</button><button class="ta go" data-act="doTrade" ${this.trade.size && this.trade.size <= s.bag.length ? '' : 'disabled'}>${t('qwTradeN', this.trade.size)}</button>`; }
      else {
        const sug = this.sugg && this.cur >= 0 ? this.sugg[this.cur] : null, p = this.preview();
        note = sug && sug.trade ? t('qwSuggTrade') : sug && sug.pass ? t('qwSuggPass') : p ? (p.err ? (typeof t('qwErr')[p.err] === 'function' ? t('qwErr')[p.err](s.need) : t('qwErr')[p.err] || '') : t('qwWorth', p.score, p.qw)) : empty ? t('qwFirst', s.need) : t('qwHow');
        acts = this.tent.length ? `<button class="ta" data-act="recall">${t('qwRecall')}</button>` : empty ? '' : s.bag.length ? `<button class="ta" data-act="trade">${t('qwTrade')}</button>` : `<button class="ta" data-act="pass">${t('qwPass')}</button>`;
        acts += `<button class="ta go" data-act="play" ${(p && !p.err) || (sug && (sug.trade || sug.pass)) ? '' : 'disabled'}>${sug && sug.trade ? t('qwTrade') : sug && sug.pass ? t('qwPass') : t('qwPlay')}</button>`;
      }
      this.hudEl.innerHTML = `${note ? `<p class="hud-note">${note}</p>` : ''}${handH}<div class="tray-act">${acts}<span class="qw-bag">${t('qwBag', s.bag.length)}</span></div>`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state; if (this.my == null || !s) return;
      if (a === 'sel') { const id = +v; if (this.mode === 'trade') { this.trade.has(id) ? this.trade.delete(id) : this.trade.add(id); this.ctx.sfx('tick'); this.syncHud(); return; } this.sel = this.sel === id ? null : id; this.sugg = null; this.cur = -1; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('select'); this.drawGhosts(); this.syncHud(); return; }
      if (a === 'recall') { this.clearTent(); this.sel = null; this.drawGhosts(); this.syncHud(); return; }
      if (a === 'trade') { this.clearTent(); this.sel = null; this.mode = 'trade'; this.trade.clear(); this.drawGhosts(); this.syncHud(); return; }
      if (a === 'cancel') { this.mode = 'play'; this.trade.clear(); this.syncHud(); return; }
      if (a === 'doTrade') { const ids = [...this.trade]; this.mode = 'play'; this.trade.clear(); this.ctx.onMove({ t: 'trade', ids }); return; }
      if (a === 'pass') { this.ctx.onMove({ t: 'pass' }); return; }
      if (a === 'play') {
        const sug = this.sugg && this.cur >= 0 ? this.sugg[this.cur] : null;
        if (sug && sug.trade) return this.ctx.onMove({ t: 'trade', ids: s.hands[this.my].slice(0, s.bag.length) });
        if (sug && sug.pass) return this.ctx.onMove({ t: 'pass' });
        const p = this.preview(); if (!p || p.err) return; this.ctx.event && this.ctx.event('play');
        this.sel = null; this.drawGhosts(); this.ctx.onMove({ t: 'play', tiles: this.tent.map(q => ({ x: q.x, y: q.y, id: q.id })) });
      }
    }
    pointer(type, x, y) {
      if (type !== 'tap' || this.my == null || this.mode === 'trade') return;
      const h = E.pick(x, y, [this.hit]); if (!h) return;
      const cx = Math.round(h.point.x / TS), cy = Math.round(h.point.z / TS), k = key(cx, cy), s = this.state;
      const tp = this.tent.find(p => p.x === cx && p.y === cy);
      if (tp) { this.stage.root.remove(tp.g); this.tent = this.tent.filter(p => p !== tp); this.ctx.sfx('tick'); this.drawGhosts(); this.syncHud(); return; }
      if (this.sel == null || s.board[k] != null) return;
      if (!this.spotsFor(this.sel).some(([a, b]) => a === cx && b === cy)) { this.ctx.sfx('nope'); return; }
      this.sugg = null; this.cur = -1;
      this.tent.push({ x: cx, y: cy, id: this.sel }); this.ctx.sfx('clack'); this.ctx.event && this.ctx.event('place');
      /* keep the next tile of a run ready: pick another tile in the hand that could still go somewhere */
      const left = s.hands[this.my].filter(id => !this.tent.some(p => p.id === id));
      this.sel = left.find(id => this.spotsFor(id).length) ?? null;
      this.drawTent(); this.drawGhosts(); this.syncHud();
    }
    /* r1 / keyboard: scroll through the best plays (then a full trade, or a pass), press to make it */
    hwCycle(d) {
      const s = this.state; if (this.my == null || !s) return;
      if (!this.sugg) { const empty = !Object.keys(s.board).length; this.sugg = gen(s.board, s.hands[this.my], empty ? s.need : 0, 20000).slice(0, 20); if (!empty) this.sugg.push(s.bag.length ? { trade: true } : { pass: true }); }
      this.cur = ((this.cur < 0 ? -1 : this.cur) + d + this.sugg.length) % this.sugg.length;
      this.clearTent(); this.sel = null; const sg = this.sugg[this.cur]; if (sg.tiles) this.tent = sg.tiles.map(q => ({ ...q }));
      this.drawTent(); this.drawGhosts(); this.reframe(); this.syncHud(); this.ctx.sfx('tick');
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.my == null) return; if (this.tent.length || (this.sugg && this.cur >= 0)) return this.act('play'); this.hwCycle(1); }
    hwKey(k) { if (k === 'Enter' && this.my != null) { this.act('play'); return true; } return false; }
    win(res) { if (res) this.ctx.toast(res.scores.map((v, i) => `${this.ctx.name(i)}: ${v}`).join(' · '), 4000); }
    demo() {
      const s = rules.init({ n: 2, seed: 5 }); s.need = 0;
      const put = (x, y, c, sh) => { s.board[key(x, y)] = c + sh * 6; };
      [0, 1, 2, 3, 4, 5].forEach(i => put(i - 2, 0, i, 3)); [1, 2, 4].forEach((sh, i) => put(-2, i + 1, 0, sh)); [0, 5].forEach((sh, i) => put(1, -1 - i, 3, sh)); put(2, 1, 4, 4); put(3, 1, 5, 4);
      s.last = { t: 'play', cells: [key(-2, 1), key(-2, 2), key(-2, 3)] }; this.sync(s, null);
    }
  }
  GN.register({
    id: 'qwirkle', min: 2, max: 4, soloMax: 3, theme: 'qwirkle', aiPace: 600,
    seatColor: (s, seat) => SEAT[seat],
    chip: (s, seat) => s ? String(s.scores[seat]) : '',
    myStatus: () => 'qwTurnS',
    hero: () => { const g = new T.Group(); [0 + 4 * 6, 2 + 5 * 6, 4 + 1 * 6].forEach((id, i) => { const m = tileMesh(id); m.rotation.x = .9; m.position.set((i - 1) * TS * 1.15, (i === 1 ? .1 : 0), 0); m.rotation.z = (i - 1) * -.12; g.add(m); }); g.scale.setScalar(1.6); return [g]; },
    ...rules, ai, View, _test: { check, gen, bestGroup, col, shp, typ, key },
  });
})();
