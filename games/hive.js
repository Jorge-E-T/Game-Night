/* Hive (John Yianni, Gen42 Games): the bug game with no board.
   Each player has 11 pieces: 1 Queen Bee, 2 Spiders, 2 Beetles, 3 Grasshoppers, 3 Soldier Ants.
   On a turn you place a new piece or move one already in play. After the first two pieces, a new piece may touch only
   your own colour. Your Queen must be placed by your fourth turn, and you may not move anything until she is in play.
   The hive must always stay in one piece, and a piece must be able to slide out of its spot (freedom to move).
   Surround the opposing Queen on all six sides to win; if both Queens are surrounded at once, it is a draw. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { hive: 'Hive' }, tags: { hive: 'Surround the Queen Bee: a board game with no board' },
      rules: { hive: [
        'Two players, white and black. Each has <b>11 pieces</b>: 1 <b>Queen Bee</b>, 2 <b>Spiders</b>, 2 <b>Beetles</b>, 3 <b>Grasshoppers</b> and 3 <b>Soldier Ants</b>. There is no board: the pieces themselves make the playing area, called the hive.',
        '<b>On your turn</b> either place a new piece or move one of yours already in play. White starts. The first piece goes anywhere; the second (black\'s first) must touch it. After that, <b>a new piece may only touch pieces of your own colour</b>, never the opponent\'s.',
        '<b>The Queen</b> must be placed by your fourth turn. Until your Queen is in play you may not move any piece.',
        '<b>One Hive:</b> the pieces must always form one connected group, even while a piece is moving. A piece whose removal would split the hive cannot move. <b>Freedom to move:</b> a sliding piece must be able to slide out physically; it cannot squeeze through a gap between two pieces.',
        '<b>Queen Bee:</b> moves one space. <b>Beetle:</b> moves one space, and may climb on top of the hive; a piece under a Beetle cannot move, and the stack counts as the Beetle\'s colour. <b>Grasshopper:</b> jumps in a straight line over one or more pieces to the first empty space. <b>Spider:</b> moves exactly three spaces around the hive, without going back. <b>Soldier Ant:</b> moves any number of spaces around the hive.',
        '<b>To win</b>, surround your opponent\'s Queen on all six sides with any pieces, of either colour. If both Queens are surrounded by the same move, the game is a draw. If you cannot place or move, you pass.',
      ] },
      ctl: { hive: [
        '<b>Phone:</b> tap a piece in your reserve or one of yours on the table; glowing spaces show where it can go. Tap one to play. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click a piece, then a glowing space. Scroll to zoom.',
        '<b>rabbit r1:</b> scroll through every legal move (shown on the table), press the side button to play it.',
      ] },
      tut: { hive: [
        { t: 'Pick a piece from your reserve, then a glowing space.', k: 'Click a piece in your reserve, then a glowing space.', r: 'Scroll through the moves, press to play one.' },
        { t: 'Place your Queen Bee by your fourth turn: until then nothing can move.', k: 'Place your Queen Bee by your fourth turn: until then nothing can move.', r: 'Place your Queen by your fourth turn.' },
        { t: 'Move a piece already in play to start surrounding the other Queen.', k: 'Move a piece already in play to start surrounding the other Queen.', r: 'Move a piece toward the other Queen.' },
      ] },
      hvBugs: { Q: 'Queen Bee', S: 'Spider', B: 'Beetle', G: 'Grasshopper', A: 'Soldier Ant' },
      hvPick: 'Pick a piece from your reserve or one of yours on the table.', hvWhere: b => `Where should the ${b} go?`, hvQueenNow: 'This is your fourth turn: you must place your Queen Bee now.', hvNoMoveYet: 'Place your Queen Bee before moving pieces.', hvPass: 'Pass', hvNoMoves: 'You have no legal move: you must pass.',
      hvPlaced: (n, b) => Y(n) ? `You place a ${b}` : `${n} places a ${b}`, hvMoved: (n, b) => Y(n) ? `You move your ${b}` : `${n} moves a ${b}`, hvPassed: n => Y(n) ? 'You pass' : `${n} passes`, hvSurrounded: n => TU(n) ? 'Your Queen is surrounded!' : `${n}'s Queen is surrounded!`, hvDraw: 'Both Queens are surrounded: a draw', hvTurnS: 'Your turn', hvSugg: (b, kind) => `${kind === 'place' ? 'Place' : 'Move'}: ${b}`,
    });
    add('es', {
      names: { hive: 'Hive' }, tags: { hive: 'Rodea a la Abeja Reina: un juego sin tablero' },
      rules: { hive: [
        'Dos jugadores, blancas y negras. Cada uno tiene <b>11 fichas</b>: 1 <b>Abeja Reina</b>, 2 <b>Arañas</b>, 2 <b>Escarabajos</b>, 3 <b>Saltamontes</b> y 3 <b>Hormigas soldado</b>. No hay tablero: las propias fichas forman la zona de juego, llamada la colmena.',
        '<b>En tu turno</b> coloca una ficha nueva o mueve una tuya que ya esté en juego. Empiezan las blancas. La primera ficha va en cualquier sitio; la segunda (la primera de las negras) debe tocarla. Después, <b>una ficha nueva solo puede tocar fichas de tu color</b>, nunca las del rival.',
        '<b>La Reina</b> debe colocarse como muy tarde en tu cuarto turno. Hasta que tu Reina esté en juego no puedes mover ninguna ficha.',
        '<b>Una sola colmena:</b> las fichas siempre deben formar un único grupo, incluso mientras una ficha se mueve. Una ficha cuya salida dividiría la colmena no puede moverse. <b>Libertad de movimiento:</b> una ficha que se desliza debe poder salir físicamente; no puede pasar por un hueco entre dos fichas.',
        '<b>Abeja Reina:</b> se mueve un espacio. <b>Escarabajo:</b> se mueve un espacio y puede subirse encima de la colmena; la ficha que queda debajo no puede moverse y la pila cuenta como del color del Escarabajo. <b>Saltamontes:</b> salta en línea recta sobre una o más fichas hasta el primer espacio libre. <b>Araña:</b> se mueve exactamente tres espacios alrededor de la colmena, sin volver atrás. <b>Hormiga soldado:</b> se mueve cualquier número de espacios alrededor de la colmena.',
        '<b>Para ganar</b>, rodea la Reina rival por sus seis lados con fichas de cualquier color. Si las dos Reinas quedan rodeadas con el mismo movimiento, es empate. Si no puedes colocar ni mover, pasas.',
      ] },
      ctl: { hive: [
        '<b>Teléfono:</b> toca una ficha de tu reserva o una tuya en la mesa; los espacios brillantes muestran adónde puede ir. Toca uno para jugar. Pellizca para acercar y arrastra para mirar.',
        '<b>Computadora:</b> haz clic en una ficha y luego en un espacio brillante. Usa la rueda para acercar.',
        '<b>rabbit r1:</b> gira para recorrer cada jugada posible (se ve en la mesa) y pulsa el botón lateral para hacerla.',
      ] },
      tut: { hive: [
        { t: 'Elige una ficha de tu reserva y luego un espacio brillante.', k: 'Haz clic en una ficha de tu reserva y luego en un espacio brillante.', r: 'Gira por las jugadas y pulsa para hacer una.' },
        { t: 'Coloca tu Abeja Reina antes de tu cuarto turno: hasta entonces nada se mueve.', k: 'Coloca tu Abeja Reina antes de tu cuarto turno: hasta entonces nada se mueve.', r: 'Coloca tu Reina antes del cuarto turno.' },
        { t: 'Mueve una ficha que ya esté en juego para empezar a rodear a la otra Reina.', k: 'Mueve una ficha que ya esté en juego para empezar a rodear a la otra Reina.', r: 'Mueve una ficha hacia la otra Reina.' },
      ] },
      hvBugs: { Q: 'Abeja Reina', S: 'Araña', B: 'Escarabajo', G: 'Saltamontes', A: 'Hormiga soldado' },
      hvPick: 'Elige una ficha de tu reserva o una tuya en la mesa.', hvWhere: b => `¿Adónde va ${b}?`, hvQueenNow: 'Es tu cuarto turno: debes colocar tu Abeja Reina ahora.', hvNoMoveYet: 'Coloca tu Abeja Reina antes de mover fichas.', hvPass: 'Pasar', hvNoMoves: 'No tienes jugadas posibles: debes pasar.',
      hvPlaced: (n, b) => TU(n) ? `Colocas: ${b}` : `${n} coloca: ${b}`, hvMoved: (n, b) => TU(n) ? `Mueves: ${b}` : `${n} mueve: ${b}`, hvPassed: n => TU(n) ? 'Pasas' : `${n} pasa`, hvSurrounded: n => TU(n) ? '¡Tu Reina está rodeada!' : `¡La Reina de ${n} está rodeada!`, hvDraw: 'Las dos Reinas están rodeadas: empate', hvTurnS: 'Tu turno', hvSugg: (b, kind) => `${kind === 'place' ? 'Colocar' : 'Mover'}: ${b}`,
    });
  })();

  /* ---------------- rules ---------------- */
  const BUGS = ['Q', 'S', 'B', 'G', 'A'], COUNT = { Q: 1, S: 2, B: 2, G: 3, A: 3 };
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const K = (q, r) => q + ',' + r, UNK = k => k.split(',').map(Number);
  const nbrs = (q, r) => DIRS.map(([a, b]) => [q + a, r + b]);
  const top = (s, k) => { const st = s.board[k]; return st && st.length ? st[st.length - 1] : null; };
  const height = (s, k) => (s.board[k] || []).length;
  const occupied = s => Object.keys(s.board).filter(k => s.board[k].length);
  function queenAt(s, seat) { for (const k of occupied(s)) if (s.board[k].some(p => p.p === seat && p.b === 'Q')) return k; return null; }
  function surroundCount(s, k) { if (!k) return 0; const [q, r] = UNK(k); return nbrs(q, r).filter(([a, b]) => height(s, K(a, b)) > 0).length; }
  /* is the hive still one piece without the piece at `skip` (only when it is alone on its cell)? */
  function connectedWithout(s, skip) {
    const cells = occupied(s).filter(k => !(k === skip && height(s, k) === 1)); if (cells.length <= 1) return true;
    const set = new Set(cells), seen = new Set([cells[0]]), stack = [cells[0]];
    while (stack.length) { const [q, r] = UNK(stack.pop()); for (const [a, b] of nbrs(q, r)) { const kk = K(a, b); if (set.has(kk) && !seen.has(kk)) { seen.add(kk); stack.push(kk); } } }
    return seen.size === set.size;
  }
  /* the two cells shared by two neighbours a and b */
  function shared(a, b) { const [q1, r1] = UNK(a), [q2, r2] = UNK(b), n1 = nbrs(q1, r1).map(([x, y]) => K(x, y)), n2 = new Set(nbrs(q2, r2).map(([x, y]) => K(x, y))); return n1.filter(k => n2.has(k)); }
  /* a ground-level slide from a to b, with the moving piece lifted off `skip` */
  function canSlide(s, a, b, skip) {
    if (height(s, b) - (b === skip ? 1 : 0) > 0) return false;
    const h = k => height(s, k) - (k === skip ? 1 : 0), [c1, c2] = shared(a, b);
    const o1 = h(c1) > 0, o2 = h(c2) > 0;
    return o1 !== o2; /* both full: the gate is too narrow; both empty: it would lose touch with the hive */
  }
  function slideTargets(s, from) {
    const [q, r] = UNK(from); return nbrs(q, r).map(([a, b]) => K(a, b)).filter(k => canSlide(s, from, k, from));
  }
  function moveTargets(s, from) {
    const p = top(s, from), out = new Set();
    if (p.b === 'Q') slideTargets(s, from).forEach(k => out.add(k));
    else if (p.b === 'B') {
      const hf = height(s, from) - 1, [q, r] = UNK(from);
      for (const [a, b] of nbrs(q, r)) {
        const k = K(a, b), ht = height(s, k), [c1, c2] = shared(from, k), h1 = height(s, c1), h2 = height(s, c2);
        if (Math.min(h1, h2) > Math.max(hf, ht)) continue; /* squeezing between two higher stacks */
        if (hf === 0 && ht === 0) { if (!canSlide(s, from, k, from)) continue; }
        else if (ht === 0 && hf > 0) { /* climbing down: fine */ }
        out.add(k);
      }
    }
    else if (p.b === 'G') { const [q, r] = UNK(from); for (const [a, b] of DIRS) { let x = q + a, y = r + b, n = 0; while (height(s, K(x, y)) > 0) { x += a; y += b; n++; } if (n > 0) out.add(K(x, y)); } }
    else if (p.b === 'S') {
      const walk = (k, depth, path) => { if (depth === 3) { out.add(k); return; } for (const nk of slideTargetsVia(s, k, from)) if (!path.includes(nk)) walk(nk, depth + 1, path.concat(nk)); };
      walk(from, 0, [from]);
    }
    else if (p.b === 'A') { const seen = new Set([from]), q2 = [from]; while (q2.length) { const k = q2.shift(); for (const nk of slideTargetsVia(s, k, from)) if (!seen.has(nk)) { seen.add(nk); out.add(nk); q2.push(nk); } } }
    out.delete(from); return [...out];
  }
  function slideTargetsVia(s, at, skip) { const [q, r] = UNK(at); return nbrs(q, r).map(([a, b]) => K(a, b)).filter(k => k !== skip && canSlide(s, at, k, skip)); }
  function placeTargets(s, seat) {
    const occ = occupied(s);
    if (!occ.length) return [K(0, 0)];
    if (occ.length === 1) { const [q, r] = UNK(occ[0]); return nbrs(q, r).map(([a, b]) => K(a, b)); }
    const cand = new Set();
    for (const k of occ) if (top(s, k).p === seat) { const [q, r] = UNK(k); for (const [a, b] of nbrs(q, r)) { const kk = K(a, b); if (!height(s, kk)) cand.add(kk); } }
    return [...cand].filter(kk => { const [q, r] = UNK(kk); return nbrs(q, r).every(([a, b]) => { const t2 = top(s, K(a, b)); return !t2 || t2.p === seat; }); });
  }
  function legalMoves(s) {
    if (s.res) return []; const seat = s.turn, out = [], hand = s.hands[seat], placedQ = !!queenAt(s, seat), mustQ = !placedQ && s.turns[seat] === 3;
    const spots = placeTargets(s, seat);
    for (const b of BUGS) if (hand[b] > 0 && (!mustQ || b === 'Q')) for (const k of spots) out.push({ t: 'place', b, to: k });
    if (placedQ && !mustQ) for (const k of occupied(s)) { if (top(s, k).p !== seat) continue; if (!connectedWithout(s, k)) continue; for (const to of moveTargets(s, k)) out.push({ t: 'move', from: k, to }); }
    if (!out.length) out.push({ t: 'pass' });
    return out;
  }
  const rules = {
    init({ n = 2, first = 0 }) { const s = { n: 2, board: {}, hands: [0, 1].map(() => Object.assign({}, COUNT)), turn: first % 2, turns: [0, 0], plies: 0, last: null, res: null, mv: 0 }; return s; },
    turn: s => s.res ? -1 : s.turn,
    legal: s => legalMoves(s),
    apply(s0, m, seat) {
      if (!m || s0.res || seat !== s0.turn) return s0;
      const key = x => x.t + (x.b || '') + (x.from || '') + '>' + (x.to || '');
      if (!legalMoves(s0).some(x => key(x) === key(m))) return s0;
      const s = GN.clone(s0); s.mv++; s.plies++;
      if (m.t === 'place') { (s.board[m.to] = s.board[m.to] || []).push({ p: seat, b: m.b }); s.hands[seat][m.b]--; s.last = { t: 'place', seat, b: m.b, to: m.to }; }
      else if (m.t === 'move') { const p = s.board[m.from].pop(); if (!s.board[m.from].length) delete s.board[m.from]; (s.board[m.to] = s.board[m.to] || []).push(p); s.last = { t: 'move', seat, b: p.b, from: m.from, to: m.to }; }
      else s.last = { t: 'pass', seat };
      s.turns[seat]++;
      const sw = surroundCount(s, queenAt(s, 0)) === 6, sb = surroundCount(s, queenAt(s, 1)) === 6;
      if (sw || sb) s.res = sw && sb ? { winners: [0, 1], draw: true } : { winners: [sw ? 1 : 0] };
      else if (s.plies >= 400) s.res = { winners: [0, 1], draw: true }; /* a safety limit for endless games between computers */
      s.turn = 1 - seat; return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: surround their Queen, keep yours free ---------------- */
  function evalFor(s, me) {
    if (s.res) return s.res.draw ? 0 : s.res.winners.includes(me) ? 1e5 : -1e5;
    const myQ = queenAt(s, me), opQ = queenAt(s, 1 - me);
    let v = surroundCount(s, opQ) * 40 - surroundCount(s, myQ) * 46;
    /* pieces pinned next to the enemy queen are good; my own queen being free to move is good */
    if (myQ) v += slideTargets(s, myQ).length * 3;
    for (const k of occupied(s)) { const p = top(s, k); if (p.p === me) { if (p.b === 'B' && height(s, k) > 1) v += 10; if (p.b === 'A') v += 4; } else if (p.b === 'B' && height(s, k) > 1) v -= 10; }
    if (!myQ) v -= 15;
    return v;
  }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res || s.turn !== seat) return null;
    const moves = legalMoves(s); if (moves.length === 1) return Object.assign({ wait: 500 }, moves[0]);
    const wait = 550 + rand() * 500;
    const scored = moves.map(m => { const t = rules.apply(s, m, seat); let v = evalFor(t, seat);
      if (level === 'hard' && !t.res) { const rep = legalMoves(t); let worst = 1e9; const sample = rep.length > 60 ? rep.filter((_, i) => i % Math.ceil(rep.length / 60) === 0) : rep; for (const r of sample) { const u = rules.apply(t, r, 1 - seat); worst = Math.min(worst, evalFor(u, seat)); } v = worst === 1e9 ? v : worst; }
      return { m, v: v + rand() * (level === 'easy' ? 40 : level === 'normal' ? 8 : 2) }; });
    scored.sort((a, b) => b.v - a.v);
    const pick = level === 'easy' ? scored[Math.floor(rand() * Math.min(5, scored.length))] : scored[0];
    return Object.assign({ wait }, pick.m);
  }

  /* ---------------- 3D: chunky bakelite hexagons with bugs inlaid ---------------- */
  const R = .64, TH = .26, SQ3 = Math.sqrt(3);
  const hexPos = k => { const [q, r] = UNK(k); return { x: R * SQ3 * (q + r / 2) * 1.04, z: R * 1.5 * r * 1.04 }; };
  const BUGC = { Q: '#ffb300', S: '#d2691e', B: '#a335d6', G: '#1fbf4a', A: '#1e7bff' };
  function drawBug(x, b, cx, cy, s, col) {
    x.save(); x.translate(cx, cy); x.fillStyle = col; x.strokeStyle = col; x.lineCap = x.lineJoin = 'round';
    const leg = (x1, y1, x2, y2, x3, y3) => { x.beginPath(); x.moveTo(x1 * s, y1 * s); x.lineTo(x2 * s, y2 * s); x.lineTo(x3 * s, y3 * s); x.stroke(); };
    x.lineWidth = s * .06;
    if (b === 'Q') { /* bee: striped body, wings, crown */
      /* translucent wings with a dark outline and veins, so they show on the white tiles as well as the black */
      for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * s * .32, -s * .18, s * .3, s * .18, sd * .5, 0, 7); x.fillStyle = 'rgba(200,225,240,.6)'; x.fill(); x.lineWidth = s * .035; x.strokeStyle = '#1a1a1a'; x.stroke();
        x.lineWidth = s * .015; x.strokeStyle = 'rgba(26,26,26,.6)'; x.beginPath(); x.moveTo(sd * s * .06, -s * .12); x.lineTo(sd * s * .55, -s * .32); x.moveTo(sd * s * .2, -s * .17); x.lineTo(sd * s * .42, -s * .06); x.stroke(); }
      x.lineWidth = s * .06; x.strokeStyle = col;
      x.fillStyle = col; x.beginPath(); x.ellipse(0, s * .12, s * .26, s * .4, 0, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; for (const y of [.02, .2, .38]) { x.fillRect(-s * .25, s * y, s * .5, s * .07); } x.fillStyle = col; x.beginPath(); x.arc(0, -s * .36, s * .16, 0, 7); x.fill();
      x.fillStyle = '#ffd64a'; x.beginPath(); x.moveTo(-s * .16, -s * .5); x.lineTo(-s * .16, -s * .62); x.lineTo(-s * .08, -s * .55); x.lineTo(0, -s * .66); x.lineTo(s * .08, -s * .55); x.lineTo(s * .16, -s * .62); x.lineTo(s * .16, -s * .5); x.closePath(); x.fill();
    } else if (b === 'S') { for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) leg(sd * .1, -.1 + k * .08, sd * .45, -.4 + k * .22, sd * .62, -.15 + k * .25); x.beginPath(); x.ellipse(0, s * .18, s * .22, s * .28, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, -s * .18, s * .15, 0, 7); x.fill(); }
    else if (b === 'B') { for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) leg(sd * .15, -.05 + k * .15, sd * .45, -.15 + k * .22, sd * .55, .05 + k * .22); x.beginPath(); x.ellipse(0, s * .1, s * .3, s * .38, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = s * .03; x.beginPath(); x.moveTo(0, -s * .26); x.lineTo(0, s * .48); x.stroke(); x.fillStyle = col; x.beginPath(); x.arc(0, -s * .34, s * .14, 0, 7); x.fill(); x.strokeStyle = col; x.lineWidth = s * .05; leg(-.05, -.44, -.15, -.58, -.25, -.6); leg(.05, -.44, .15, -.58, .25, -.6); }
    else if (b === 'G') { x.beginPath(); x.ellipse(0, s * .05, s * .14, s * .5, 0, 0, 7); x.fill(); for (const sd of [-1, 1]) { x.lineWidth = s * .08; leg(sd * .1, .15, sd * .42, -.15, sd * .32, .55); x.lineWidth = s * .05; leg(sd * .08, -.15, sd * .3, -.3, sd * .35, -.05); leg(sd * .05, -.4, sd * .2, -.65, sd * .28, -.7); } x.beginPath(); x.arc(0, -s * .44, s * .12, 0, 7); x.fill(); }
    else { for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) leg(sd * .06, -.05 + k * .12, sd * .38, -.25 + k * .25, sd * .5, -.05 + k * .3); x.beginPath(); x.arc(0, s * .32, s * .18, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, s * .02, s * .1, s * .15, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, -s * .28, s * .14, 0, 7); x.fill(); leg(-.05, -.38, -.15, -.6, -.28, -.66); leg(.05, -.38, .15, -.6, .28, -.66); }
    x.restore();
  }
  const faceTex = (p, b) => E.tex.canvas('hv2' + p + b, 256, 256, (x, w) => {
    const g = x.createRadialGradient(w * .42, w * .38, 10, w / 2, w / 2, w * .62); if (p === 0) { g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#e6dcc4'); } else { g.addColorStop(0, '#3a3a40'); g.addColorStop(1, '#111114'); }
    x.fillStyle = g; x.fillRect(0, 0, w, w); x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 6; x.shadowOffsetY = 2; drawBug(x, b, w / 2, w / 2 + 8, w * .44, BUGC[b]); x.restore();
  }, true);
  let hexGeo = null; const bodyM = [null, null];
  function piece(p, b) {
    if (!hexGeo) { const sh = new T.Shape(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, X = Math.cos(a) * R * .9, Y = Math.sin(a) * R * .9; i ? sh.lineTo(X, Y) : sh.moveTo(X, Y); } sh.closePath(); hexGeo = new T.ExtrudeGeometry(sh, { depth: TH - .06, bevelEnabled: true, bevelSize: .05, bevelThickness: .03, bevelSegments: 3, curveSegments: 1 }); hexGeo.rotateX(-Math.PI / 2); hexGeo.translate(0, .03, 0); }
    bodyM[p] = bodyM[p] || new T.MeshPhysicalMaterial({ color: p === 0 ? 0xf1e8d2 : 0x1b1b1f, roughness: .32, clearcoat: .8, clearcoatRoughness: .25 });
    const g = new T.Group(); g.add(new T.Mesh(hexGeo, bodyM[p]));
    const fg = new T.CircleGeometry(R * .8, 6); fg.rotateX(-Math.PI / 2); fg.rotateY(Math.PI / 6);
    const f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: faceTex(p, b), roughness: .45, polygonOffset: true, polygonOffsetFactor: -2 })); f.position.y = TH + .002; g.add(f);
    g.userData = { p, b }; E.markShadows(g, {}); return g;
  }

  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [8, .6, 8], target: [0, 0, 0], margin: .04, maxZoom: 3.2, shadowSize: 9, key: 2, keyPos: [-4, 12, 6] });
      const wood = E.mat.wood(E.tex.wood('hvw', '#5a3a22', '#2e1c10', '#7a5234', 23), 0xffffff, { roughness: .4, clearcoat: .5 });
      const tbl = new T.Mesh(new T.CylinderGeometry(9, 9, .3, 96), wood); tbl.position.y = -.15; tbl.receiveShadow = true; st.root.add(tbl);
      const felt = new T.Mesh(new T.CircleGeometry(8.3, 96), new T.MeshStandardMaterial({ map: E.tex.speckle('hvf', '#2d5a4a', '#244a3d', '#386a58', 4), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = .002; felt.receiveShadow = true; st.root.add(felt);
      this.hit = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = TH; st.root.add(this.hit);
      this.pieces = new Map(); this.reserve = []; this.ghosts = []; this.sel = null; this.cur = -1; this.sugg = null;
      this.ghostM = new T.MeshBasicMaterial({ color: 0x8dffc0, transparent: true, opacity: .45, depthWrite: false, toneMapped: false });
      this.selM = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .8, depthWrite: false, toneMapped: false });
      this.ghostGeo = new T.CircleGeometry(R * .86, 6); this.ghostGeo.rotateX(-Math.PI / 2); this.ghostGeo.rotateY(Math.PI / 6);
      st.onUpdate(() => { this.ghostM.opacity = .3 + Math.sin(E.time * .006) * .15; });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    /* the reserve: each player's unplayed pieces in neat rows on their side of the table */
    resPos(seat, b, i) { const me = this.me(), side = seat === me ? 1 : -1, bi = BUGS.indexOf(b), bounds = this.bounds || { z0: -2, z1: 2 }, z = side > 0 ? Math.max(3.4, bounds.z1 + 1.9) : Math.min(-3.4, bounds.z0 - 1.9); return { x: (bi - 2) * 1.45 + i * .12, y: i * TH * .55, z: z + i * -.07 * side }; }
    computeBounds() { const ks = Object.keys(this.state.board); if (!ks.length) { this.bounds = { x0: -1, x1: 1, z0: -1, z1: 1 }; return; } const ps = ks.map(hexPos); this.bounds = { x0: Math.min(...ps.map(p => p.x)), x1: Math.max(...ps.map(p => p.x)), z0: Math.min(...ps.map(p => p.z)), z1: Math.max(...ps.map(p => p.z)) }; }
    reframe() { const b = this.bounds, w = Math.max(7.6, b.x1 - b.x0 + 3.5), z0 = Math.min(b.z0 - 2.4, -4.1), z1 = Math.max(b.z1 + 2.4, 4.1); this.stage.frame({ size: [w, .6, z1 - z0 + .4], target: [(b.x0 + b.x1) / 2, 0, (z0 + z1) / 2] }); }
    layout(anim) {
      const s = this.state;
      /* table pieces: one mesh per piece, stacked */
      const want = new Map(); for (const k in s.board) s.board[k].forEach((p, h) => want.set(k + '#' + h, { p, k, h }));
      for (const [id, g] of this.pieces) if (!want.has(id) || want.get(id).p.p !== g.userData.p || want.get(id).p.b !== g.userData.b) { this.stage.root.remove(g); this.pieces.delete(id); }
      for (const [id, w] of want) { let g = this.pieces.get(id); const pos = hexPos(w.k); if (!g) { g = piece(w.p.p, w.p.b); this.stage.root.add(g); this.pieces.set(id, g); g.position.set(pos.x, w.h * TH, pos.z); } else if (!anim) g.position.set(pos.x, w.h * TH, pos.z); g.userData.k = w.k; g.userData.h = w.h; }
      /* reserves */
      this.reserve.forEach(g => this.stage.root.remove(g)); this.reserve = [];
      for (const seat of [0, 1]) for (const b of BUGS) for (let i = 0; i < s.hands[seat][b]; i++) { const g = piece(seat, b), p = this.resPos(seat, b, i); g.position.set(p.x, p.y, p.z); g.userData.res = { seat, b }; this.stage.root.add(g); this.reserve.push(g); }
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      this.computeBounds();
      if (prev && ev && L && L.t !== 'pass') {
        /* fly the piece: from the reserve for a placement, along an arc for a move (higher for a jump or a climb) */
        const before = L.t === 'place' ? this.reserve.find(g => g.userData.res && g.userData.res.seat === L.seat && g.userData.res.b === L.b) : this.pieces.get(L.from + '#' + (height(prev, L.from) - 1));
        const from = before ? before.position.clone() : null;
        this.layout(true);
        const h = height(state, L.to) - 1, g = this.pieces.get(L.to + '#' + h), to = hexPos(L.to);
        if (g && from) { g.position.copy(from); const lift = L.b === 'G' ? 1.6 : L.b === 'B' ? 1.0 : .7, o = { t: 0 }; await E.tween(o, { t: 1 }, { dur: L.b === 'A' || L.b === 'S' ? 900 : 700, ease: 'inOutCubic', onUpdate: () => { g.position.x = from.x + (to.x - from.x) * o.t; g.position.z = from.z + (to.z - from.z) * o.t; g.position.y = from.y + (h * TH - from.y) * o.t + Math.sin(o.t * Math.PI) * lift; } }); g.position.set(to.x, h * TH, to.z); this.ctx.sfx('clack'); }
        this.ctx.toast(t(L.t === 'place' ? 'hvPlaced' : 'hvMoved', nm(L.seat), t('hvBugs')[L.b]), 1300);
      } else { this.layout(false); if (prev && ev && L && L.t === 'pass') this.ctx.toast(t('hvPassed', nm(L.seat)), 1300); }
      this.reframe(); this.sel = null; this.sugg = null; this.cur = -1; this.drawGhosts();
      if (state.res && ev) { if (state.res.draw) this.ctx.toast(t('hvDraw'), 2600); else { const loser = 1 - state.res.winners[0]; this.ctx.toast(t('hvSurrounded', nm(loser)), 2600); const qk = queenAt(state, loser); if (qk && this.stage.confetti) { const p = hexPos(qk); this.stage.confetti.burst(new T.Vector3(p.x, .5, p.z), ['#f2b81e', '#ffffff', '#2e9e4a', '#2f7fe6'], 3); } } }
      this.syncHud();
    }
    movesFor(sel) { if (!sel || !this.state) return []; return legalMoves(this.state).filter(m => sel.res ? m.t === 'place' && m.b === sel.res : m.t === 'move' && m.from === sel.k); }
    drawGhosts() {
      this.ghosts.forEach(g => this.stage.root.remove(g)); this.ghosts = [];
      const show = (k, mat, y) => { const p = hexPos(k), m = new T.Mesh(this.ghostGeo, mat); m.position.set(p.x, y + .01, p.z); this.stage.root.add(m); this.ghosts.push(m); };
      if (this.sugg && this.cur >= 0) { const m = this.sugg[this.cur]; if (m.from) show(m.from, this.selM, height(this.state, m.from) * TH + .002); if (m.to) show(m.to, this.ghostM, height(this.state, m.to) * TH); return; }
      if (!this.sel) return; if (this.sel.k) show(this.sel.k, this.selM, height(this.state, this.sel.k) * TH + .002);
      for (const m of this.movesFor(this.sel)) show(m.to, this.ghostM, height(this.state, m.to) * TH);
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker hv'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && b.dataset.act === 'pass') this.ctx.onMove({ t: 'pass' }); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || me == null || this.ctx.spectator() || s.turn !== me) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const moves = legalMoves(s), pass = moves.length === 1 && moves[0].t === 'pass', placedQ = !!queenAt(s, me);
      let note = pass ? t('hvNoMoves') : this.sugg && this.cur >= 0 ? t('hvSugg', t('hvBugs')[this.sugg[this.cur].b || top(s, this.sugg[this.cur].from).b], this.sugg[this.cur].t) : this.sel ? t('hvWhere', t('hvBugs')[this.sel.res || top(s, this.sel.k).b]) : !placedQ && s.turns[me] === 3 ? t('hvQueenNow') : t('hvPick');
      if (!this.sel && !pass && !placedQ && s.turns[me] < 3 && s.turns[me] > 0) note += ' · ' + t('hvNoMoveYet');
      this.hudEl.innerHTML = `<p class="hud-note">${note}</p>${pass ? `<div class="tray-act"><button class="ta go" data-act="pass">${t('hvPass')}</button></div>` : ''}`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    setTurn(seat) { this.my = seat; this.sel = null; this.sugg = null; this.cur = -1; this.drawGhosts(); this.syncHud(); }
    pointer(type, x, y) {
      if (type !== 'tap' || !this.state || this.state.turn !== this.ctx.mySeat() || this.ctx.spectator()) return;
      const s = this.state, me = this.ctx.mySeat();
      /* a reserve piece of mine? */
      const rh = E.pick(x, y, this.reserve); if (rh) { let o = rh.object; while (o.parent && !o.userData.res) o = o.parent; if (o.userData.res && o.userData.res.seat === me) { this.sel = { res: o.userData.res.b }; this.sugg = null; this.cur = -1; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('select'); this.drawGhosts(); this.syncHud(); } return; }
      /* a glowing destination? */
      const h = E.pick(x, y, [this.hit]); if (!h) return;
      let best = null, bd = 1e9; const cells = new Set(Object.keys(s.board)); this.movesFor(this.sel).forEach(m => cells.add(m.to));
      for (const k of cells) { const p = hexPos(k), d = Math.hypot(p.x - h.point.x, p.z - h.point.z); if (d < bd) { bd = d; best = k; } }
      if (!best || bd > R * .95) { this.sel = null; this.drawGhosts(); this.syncHud(); return; }
      const mv = this.movesFor(this.sel).find(m => m.to === best);
      if (mv) { this.ctx.event && this.ctx.event(mv.t === 'place' ? (mv.b === 'Q' ? 'queen' : 'place') : 'move'); this.ctx.onMove(mv); return; }
      const tp = top(s, best); if (tp && tp.p === me) { this.sel = { k: best }; this.ctx.sfx('tick'); this.drawGhosts(); this.syncHud(); }
    }
    hwCycle(d) {
      const s = this.state; if (!s || s.turn !== this.ctx.mySeat()) return;
      if (!this.sugg) { this.sugg = legalMoves(s); }
      this.cur = ((this.cur < 0 ? -1 : this.cur) + d + this.sugg.length) % this.sugg.length; this.sel = null; this.ctx.sfx('tick'); this.drawGhosts(); this.syncHud();
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.sugg && this.cur >= 0) { const m = this.sugg[this.cur]; this.sugg = null; this.ctx.onMove(m); return; } const ls = this.state && legalMoves(this.state); if (ls && ls.length === 1 && ls[0].t === 'pass') { this.ctx.onMove({ t: 'pass' }); return; } this.hwCycle(1); }
    hwKey() { return false; }
    win() {}
    demo() { let s = rules.init({}); const seq = [['place', 'Q', '0,0'], ['place', 'Q', '1,0'], ['place', 'A', '-1,0'], ['place', 'B', '2,0'], ['place', 'G', '-1,1'], ['place', 'S', '2,-1'], ['place', 'S', '0,-1'], ['place', 'A', '1,1']]; for (const [t, b, to] of seq) { const m = legalMoves(s).find(x => x.t === t && x.b === b && x.to === to) || legalMoves(s).find(x => x.t === t && x.b === b); if (m) s = rules.apply(s, m, s.turn); } this.sync(s, null); }
  }
  GN.register({
    id: 'hive', min: 2, max: 2, soloMax: 1, theme: 'hive', aiPace: 450,
    seatColor: (s, seat) => seat === 0 ? '#f1e8d2' : '#2a2a30',
    chip: (s, seat) => s ? '🐝' + (queenAt(s, seat) ? ' ' + surroundCount(s, queenAt(s, seat)) + '/6' : '') : '',
    myStatus: () => 'hvTurnS',
    hero: () => { const g = new T.Group(); [[0, 'Q', 0, 0], [1, 'B', .9, .2], [0, 'G', -.85, .25]].forEach(([p, b, x, z], i) => { const m = piece(p, b); m.position.set(x, i === 1 ? .1 : 0, z); m.rotation.x = .5; g.add(m); }); g.scale.setScalar(1.5); return [g]; },
    ...rules, ai, View, _test: { faceTex, legalMoves, moveTargets, connectedWithout, canSlide, queenAt, surroundCount, placeTargets, K },
  });
})();
