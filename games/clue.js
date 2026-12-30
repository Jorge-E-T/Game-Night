/* Clue (Hasbro / Parker Brothers), the classic rules.
   The case file holds one suspect, one weapon and one room. The other 18 cards are dealt out. Miss Scarlet moves first.
   On your turn roll the die and move through the corridors (not diagonally, not through other pieces) and into a room
   by a door; or take a secret passage from a corner room. In a room you may make a suggestion: the named suspect and
   weapon are brought into that room, and the players to your left in turn must show you one of the three cards if they
   have one. On your turn you may make one accusation; if it is right you win, if it is wrong you are out of the game
   but still show cards to disprove others' suggestions. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { clue: 'Clue' }, tags: { clue: 'Who did it, where, and with what?' },
      rules: { clue: [
        '<b>3 to 6 players.</b> The <b>case file</b> holds one suspect, one weapon and one room, chosen secretly. The other 18 cards are dealt out (some players may get one more). Your cards are not in the case file, so tick them off in your notebook.',
        '<b>All six suspects are on the board</b> even with fewer players. The pieces of the players stand on a ring in their colour; the others never take a turn, but a suggestion can still bring them into a room.',
        '<b>Miss Scarlet moves first</b>, then play goes to the left. On your turn <b>roll the die</b> and move that many squares along the corridors, up, down or sideways, never diagonally, never onto a square twice and never through another piece. You enter a room through its doorway; entering ends your move, even if you rolled more. You can\'t enter the room you left this turn.',
        '<b>Secret passages</b> join the corner rooms: Kitchen and Study, Lounge and Conservatory. If you start your turn in one of them you may take the passage instead of rolling.',
        '<b>Suggestion:</b> when you enter a room you may suggest a suspect and a weapon <i>in that room</i>. Both are brought into the room. The player to your left must show you, secretly, one of the three cards if they have any; if not, the next player tries, and so on. Only you see the card.',
        'If your piece is moved into a room by someone else\'s suggestion, on your next turn you may make a suggestion there without moving. You can\'t make two suggestions in a row in the same room without leaving it.',
        '<b>Accusation:</b> once per game, on your turn, you may name any suspect, weapon and room. You secretly check the case file. If all three are right you <b>win</b>. If not, you are out: you take no more turns but still show cards to disprove suggestions. If everyone else has been eliminated, the last detective standing wins.',
      ] },
      ctl: { clue: [
        '<b>Phone:</b> tap <b>Roll</b>, then a glowing square or room to move there. Use the buttons for suggestions, the secret passage and accusations. <b>Notes</b> opens your detective notebook (tap a box to mark it). Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click the glowing squares and rooms; R rolls, N opens your notes.',
        '<b>rabbit r1:</b> scroll through the places you can reach and the buttons; press the side button to choose.',
      ] },
      tut: { clue: [
        { t: 'Tap Roll, then tap a glowing square or room to move there.', k: 'Click Roll, then a glowing square or room.', r: 'Roll, then scroll to a place and press.' },
        { t: 'In a room, suggest a suspect and a weapon to see who can disprove it.', k: 'In a room, make a suggestion.', r: 'Make a suggestion in a room.' },
        { t: 'Tick off what you learn in your Notes. When you are sure, Accuse!', k: 'Use your Notes, then Accuse when sure.', r: 'Accuse when you are sure.' },
      ] },
      clSus: ['Miss Scarlet', 'Colonel Mustard', 'Mrs. White', 'Mr. Green', 'Mrs. Peacock', 'Professor Plum'],
      clWea: ['Candlestick', 'Knife', 'Lead Pipe', 'Revolver', 'Rope', 'Wrench'],
      clRoom: ['Kitchen', 'Ballroom', 'Conservatory', 'Dining Room', 'Billiard Room', 'Library', 'Lounge', 'Hall', 'Study'],
      clWho: 'Who?', clWhat: 'With what?', clWhere: 'Where?', clRoll: 'Roll', clPassage: r => `Secret passage to the ${r}`, clStay: 'Suggest here', clSuggest: 'Make a suggestion', clNoSuggest: 'Don\'t suggest', clAccuse: 'Accuse', clEnd: 'End turn', clNotes: 'Notes', clClose: 'Close', clCancel: 'Cancel', clConfirm: 'Accuse!', clShowQ: (n, a, b, c) => `${n} suggests ${a} with the ${b} in the ${c}. Choose a card to show:`,
      clPick: 'Tap a glowing square or room', clWait: n => `${n}'s turn`, clWaitShow: n => `${n} is choosing a card to show`, clStart: 'Roll the die, or use a button', clAfter: 'Accuse, or end your turn', clSugHere: r => `Suggest in the ${r}:`, clAccQ: 'Accuse: if you are wrong you are out of the game.', clStuck: 'No squares to move to', clYourCards: 'Your cards', clOut: 'out',
      clRolled: (n, k) => Y(n) ? `You roll ${k}` : `${n} rolls ${k}`, clSuggests: (n, a, b, c) => Y(n) ? `You suggest ${a} with the ${b} in the ${c}` : `${n} suggests ${a} with the ${b} in the ${c}`, clCant: n => Y(n) ? 'You can\'t disprove it' : `${n} can\'t disprove it`, clShows: (n, m) => `${n} shows a card to ${m}`, clShowsYou: (n, c) => `${n} shows you: ${c}`, clNobody: 'Nobody could disprove it!', clYouShow: (c, m) => `You show ${c} to ${m}`,
      clAccuses: (n, a, b, c) => Y(n) ? `You accuse ${a} with the ${b} in the ${c}` : `${n} accuses ${a} with the ${b} in the ${c}`, clRight: n => Y(n) ? 'Correct! You solved the case!' : `${n} is right and solves the case!`, clWrong: n => Y(n) ? 'Wrong: you are out, but still show cards' : `${n} is wrong and is out`, clLast: n => `${n} is the last detective standing`, clSolution: (a, b, c) => `It was ${a}, with the ${b}, in the ${c}.`, clPassageUsed: (n, r) => Y(n) ? `You take the secret passage to the ${r}` : `${n} takes the secret passage to the ${r}`,
      clNoteHelp: 'Your cards and the cards shown to you are filled in. Tap any box to mark it ✗ (not it) or ? (maybe).', clEnv: 'Case file', clKinds: ['Suspect', 'Weapon', 'Room'], clShowPick: 'You have more than one: choose which card to show.', clShowOne: 'You have one of these, so you must show it.', clShownTo: n => `Already shown to ${n}`, clNotShown: 'Not shown to anyone yet', clAnnSug: n => Y(n) ? 'Your suggestion' : `${n} suggests`, clAnnAcc: n => Y(n) ? 'Your accusation' : `${n} accuses`, clOK: 'Got it', clLog: 'Case log', clLogNone: 'No suggestions yet.', clLogSug: (n, a, b, c) => `${n}: ${a}, ${b}, ${c}`, clLogPass: 'could not disprove', clLogShow: n => `${n} showed a card`, clLogNobody: 'nobody could disprove', clTapCard: 'Tap a card to see it up close', clTurnS: 'Your turn', clShowS: 'Show a card',
    });
    add('es', {
      names: { clue: 'Clue' }, tags: { clue: '¿Quién fue, dónde y con qué?' },
      rules: { clue: [
        '<b>De 3 a 6 jugadores.</b> El <b>sobre del caso</b> guarda en secreto un sospechoso, un arma y una habitación. Las otras 18 cartas se reparten (algunos pueden recibir una más). Tus cartas no están en el sobre, así que táchalas en tu libreta.',
        '<b>Los seis sospechosos están en el tablero</b> aunque haya menos jugadores. Las fichas de los jugadores tienen un aro de su color; las demás nunca juegan turno, pero una sospecha puede llevarlas a una habitación.',
        '<b>La señorita Escarlata empieza</b> y el juego sigue hacia la izquierda. En tu turno <b>tira el dado</b> y avanza esas casillas por los pasillos, arriba, abajo o a los lados, nunca en diagonal, sin pisar dos veces una casilla ni atravesar otra ficha. Entras en una habitación por su puerta; entrar termina tu movimiento aunque te sobren puntos. No puedes volver a entrar en la habitación de la que saliste este turno.',
        'Los <b>pasadizos secretos</b> unen las habitaciones de las esquinas: Cocina y Estudio, Salón y Invernadero. Si empiezas tu turno en una de ellas, puedes usar el pasadizo en lugar de tirar.',
        '<b>Sospecha:</b> al entrar en una habitación puedes sospechar de un sospechoso y un arma <i>en esa habitación</i>. Ambos se llevan a la habitación. El jugador de tu izquierda debe enseñarte en secreto una de las tres cartas si tiene alguna; si no, lo intenta el siguiente, y así. Solo tú ves la carta.',
        'Si otro jugador lleva tu ficha a una habitación con su sospecha, en tu siguiente turno puedes sospechar allí sin moverte. No puedes hacer dos sospechas seguidas en la misma habitación sin salir de ella.',
        '<b>Acusación:</b> una vez por partida, en tu turno, puedes nombrar cualquier sospechoso, arma y habitación. Miras el sobre en secreto. Si las tres aciertan, <b>ganas</b>. Si no, quedas fuera: no juegas más turnos pero sigues enseñando cartas. Si todos los demás quedan eliminados, gana el último detective.',
      ] },
      ctl: { clue: [
        '<b>Teléfono:</b> toca <b>Tirar</b> y luego una casilla o habitación iluminada para ir allí. Usa los botones para sospechar, usar el pasadizo y acusar. <b>Notas</b> abre tu libreta de detective (toca una casilla para marcarla). Pellizca para acercar y arrastra para mirar.',
        '<b>Computadora:</b> haz clic en las casillas y habitaciones iluminadas; R tira, N abre tus notas.',
        '<b>rabbit r1:</b> gira para recorrer los lugares a los que puedes llegar y los botones; pulsa el botón lateral para elegir.',
      ] },
      tut: { clue: [
        { t: 'Toca Tirar y luego una casilla o habitación iluminada para ir allí.', k: 'Haz clic en Tirar y luego en una casilla o habitación iluminada.', r: 'Tira, gira hasta un lugar y pulsa.' },
        { t: 'En una habitación, sospecha de un sospechoso y un arma para ver quién puede desmentirlo.', k: 'En una habitación, haz una sospecha.', r: 'Haz una sospecha en una habitación.' },
        { t: 'Apunta en tus Notas lo que descubras. Cuando estés seguro, ¡acusa!', k: 'Usa tus Notas y acusa cuando estés seguro.', r: 'Acusa cuando estés seguro.' },
      ] },
      clSus: ['Señorita Escarlata', 'Coronel Mostaza', 'Señora Blanco', 'Señor Verde', 'Señora Celeste', 'Profesor Mora'],
      clWea: ['Candelabro', 'Cuchillo', 'Tubería de plomo', 'Revólver', 'Cuerda', 'Llave inglesa'],
      clRoom: ['Cocina', 'Salón de baile', 'Invernadero', 'Comedor', 'Sala de billar', 'Biblioteca', 'Salón', 'Vestíbulo', 'Estudio'],
      clWho: '¿Quién?', clWhat: '¿Con qué?', clWhere: '¿Dónde?', clRoll: 'Tirar', clPassage: r => `Pasadizo a ${r}`, clStay: 'Sospechar aquí', clSuggest: 'Hacer una sospecha', clNoSuggest: 'No sospechar', clAccuse: 'Acusar', clEnd: 'Terminar turno', clNotes: 'Notas', clClose: 'Cerrar', clCancel: 'Cancelar', clConfirm: '¡Acusar!', clShowQ: (n, a, b, c) => `${n} sospecha de ${a} con ${b} en ${c}. Elige una carta para enseñar:`,
      clPick: 'Toca una casilla o habitación iluminada', clWait: n => `Turno de ${n}`, clWaitShow: n => `${n} está eligiendo una carta`, clStart: 'Tira el dado o usa un botón', clAfter: 'Acusa o termina tu turno', clSugHere: r => `Sospecha en ${r}:`, clAccQ: 'Acusar: si te equivocas quedas fuera de la partida.', clStuck: 'No hay casillas a las que ir', clYourCards: 'Tus cartas', clOut: 'fuera',
      clRolled: (n, k) => TU(n) ? `Sacas un ${k}` : `${n} saca un ${k}`, clSuggests: (n, a, b, c) => TU(n) ? `Sospechas de ${a} con ${b} en ${c}` : `${n} sospecha de ${a} con ${b} en ${c}`, clCant: n => TU(n) ? 'No puedes desmentirlo' : `${n} no puede desmentirlo`, clShows: (n, m) => `${n} enseña una carta a ${m}`, clShowsYou: (n, c) => `${n} te enseña: ${c}`, clNobody: '¡Nadie pudo desmentirlo!', clYouShow: (c, m) => `Enseñas ${c} a ${m}`,
      clAccuses: (n, a, b, c) => TU(n) ? `Acusas a ${a} con ${b} en ${c}` : `${n} acusa a ${a} con ${b} en ${c}`, clRight: n => TU(n) ? '¡Correcto! ¡Resolviste el caso!' : `¡${n} acierta y resuelve el caso!`, clWrong: n => TU(n) ? 'Te equivocaste: quedas fuera, pero sigues enseñando cartas' : `${n} se equivoca y queda fuera`, clLast: n => `${n} es el último detective`, clSolution: (a, b, c) => `Fue ${a}, con ${b}, en ${c}.`, clPassageUsed: (n, r) => TU(n) ? `Usas el pasadizo a ${r}` : `${n} usa el pasadizo a ${r}`,
      clNoteHelp: 'Tus cartas y las que te enseñan ya están marcadas. Toca una casilla para marcarla ✗ (no es) o ? (quizá).', clEnv: 'Sobre del caso', clKinds: ['Sospechoso', 'Arma', 'Habitación'], clShowPick: 'Tienes más de una: elige qué carta enseñar.', clShowOne: 'Tienes una de ellas, así que debes enseñarla.', clShownTo: n => `Ya enseñada a ${n}`, clNotShown: 'Aún no se la has enseñado a nadie', clAnnSug: n => TU(n) ? 'Tu sospecha' : `${n} sospecha`, clAnnAcc: n => TU(n) ? 'Tu acusación' : `${n} acusa`, clOK: 'Entendido', clLog: 'Registro del caso', clLogNone: 'Aún no hay sospechas.', clLogSug: (n, a, b, c) => `${n}: ${a}, ${b}, ${c}`, clLogPass: 'no pudo desmentirlo', clLogShow: n => `${n} enseñó una carta`, clLogNobody: 'nadie pudo desmentirlo', clTapCard: 'Toca una carta para verla de cerca', clTurnS: 'Tu turno', clShowS: 'Enseña una carta',
    });
  })();

  /* ---------------- the mansion: 24 x 25 squares ---------------- */
  const MAP = [
    '#########.####.#########', 'KKKKKK#...BBBB...#CCCCCC', 'KKKKKK..BBBBBBBB..CCCCCC', 'KKKKKK..BBBBBBBB..CCCCCC', 'KKKKKK..BBBBBBBB..CCCCCC',
    'KKKKKK..BBBBBBBB...CCCC#', '#KKKKK..BBBBBBBB........', '#.......BBBBBBBB.......#', '#.................RRRRRR', 'DDDDDDD...........RRRRRR',
    'DDDDDDDD..XXXXX...RRRRRR', 'DDDDDDDD..XXXXX...RRRRRR', 'DDDDDDDD..XXXXX...RRRRRR', 'DDDDDDDD..XXXXX........#', 'DDDDDDDD..XXXXX..LLLLLLL',
    '#DDDDDD...XXXXX..LLLLLLL', '#.........XXXXX..LLLLLLL', '.................LLLLLL#', '#........HHHHHH........#', 'OOOOOOO..HHHHHH.........',
    'OOOOOOO..HHHHHH........#', 'OOOOOOO..HHHHHH..YYYYYYY', 'OOOOOOO..HHHHHH..YYYYYYY', 'OOOOOOO..HHHHHH..YYYYYYY', 'OOOOOOO.#HHHHHH##YYYYYYY'];
  const W = 24, H = 25, RL = 'KBCDRLOHY';
  const at = (c, r) => (r >= 0 && r < H && c >= 0 && c < W) ? MAP[r][c] : '#';
  const isCorr = (c, r) => at(c, r) === '.';
  /* doors: [room, room cell, corridor cell outside] */
  const DOORS = [[0, [4, 6], [4, 7]], [1, [8, 5], [7, 5]], [1, [15, 5], [16, 5]], [1, [9, 7], [9, 8]], [1, [14, 7], [14, 8]], [2, [18, 4], [18, 5]], [3, [6, 9], [6, 8]], [3, [7, 12], [8, 12]],
    [4, [18, 9], [17, 9]], [4, [22, 12], [22, 13]], [5, [20, 14], [20, 13]], [5, [17, 16], [16, 16]], [6, [6, 19], [6, 18]], [7, [11, 18], [11, 17]], [7, [12, 18], [12, 17]], [7, [14, 20], [15, 20]], [8, [17, 21], [17, 20]]];
  const PASSAGE = { 0: 8, 8: 0, 2: 6, 6: 2 };
  const STARTS = [[7, 24], [0, 17], [9, 0], [14, 0], [23, 6], [23, 19]]; /* Scarlet, Mustard, White, Green, Peacock, Plum */
  const ROOMCELLS = [...Array(9)].map(() => []); for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const k = RL.indexOf(MAP[r][c]); if (k >= 0) ROOMCELLS[k].push([c, r]); }
  const key = (c, r) => c + ',' + r;
  /* cards: 0-5 suspects, 6-11 weapons, 12-20 rooms */
  const SUS = [0, 1, 2, 3, 4, 5], WEA = [6, 7, 8, 9, 10, 11], ROOMS = [12, 13, 14, 15, 16, 17, 18, 19, 20];

  /* ---------------- rules ---------------- */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const ev = (s, o) => s.last.ev.push(o);
  /* where can a piece go with this roll? corridor squares and rooms, each with the path that gets there */
  function reach(s, who, roll) {
    const p = s.pos[who], occ = new Set(); s.pos.forEach((q, i) => { if (i !== who && q.cell) occ.add(key(...q.cell)); });
    const dist = new Map(), prev = new Map(), q = [];
    const startCells = p.cell ? [[p.cell, 0, null]] : DOORS.filter(d => d[0] === p.room).map(d => [d[2], 1, 'room']);
    for (const [c, d0] of startCells) { const k = key(...c); if (occ.has(k) && p.room != null) continue; if (!dist.has(k) || dist.get(k) > d0) { dist.set(k, d0); prev.set(k, null); q.push(c); } }
    while (q.length) { const c = q.shift(), d = dist.get(key(...c)); if (d >= roll) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + dx, c[1] + dy], k = key(...n); if (!isCorr(...n) || occ.has(k) || dist.has(k)) continue; dist.set(k, d + 1); prev.set(k, key(...c)); q.push(n); } }
    const cells = [], rooms = [];
    for (const [k, d] of dist) { if (d <= roll && (roll - d) % 2 === 0 && !(p.cell && k === key(...p.cell))) { const [c, r] = k.split(',').map(Number); if (d > 0 || p.room != null) cells.push({ cell: [c, r], d }); } }
    const leftRoom = p.room != null ? p.room : s.leftRoom;
    for (const [ri, , out] of DOORS) { if (ri === leftRoom) continue; const k = key(...out); if (dist.has(k) && dist.get(k) + 1 <= roll && !rooms.some(x => x.room === ri)) rooms.push({ room: ri, d: dist.get(k) + 1, via: out }); }
    const path = k => { const out = []; while (k) { out.unshift(k.split(',').map(Number)); k = prev.get(k); } return out; };
    return { cells, rooms, path };
  }
  function moveToken(s, who, room) { s.pos[who] = { room }; }
  function nextSeat(s, p) { for (let k = 1; k <= s.n; k++) { const q = (p + k) % s.n; if (!s.out[q]) return q; } return p; }
  function endTurn(s) { const p = s.turn; s.mayStay[p] = false; s.leftRoom = null; s.entered = null; s.roll = 0; s.phase = 'start'; s.turn = nextSeat(s, p); s.turns++; }
  function finishSuggest(s) { s.phase = 'after'; s.sug = null; }
  function disprove(s) {
    const g = s.sug; while (g.idx < g.order.length) { const q = g.order[g.idx], has = s.hands[q].filter(c => g.cards.includes(c));
      if (!has.length) { g.passes.push(q); ev(s, { t: 'cant', seat: q }); g.idx++; continue; }
      g.shower = q; s.phase = 'show'; return; } /* the player chooses (and confirms) the card to show */
    s.hist.push({ by: g.by, cards: g.cards, passes: g.passes, shower: null }); ev(s, { t: 'nobody', seat: g.by }); finishSuggest(s);
  }
  function showCard(s, q, card) { const g = s.sug; s.seen[g.by].push({ card, from: q }); s.hist.push({ by: g.by, cards: g.cards, passes: g.passes, shower: q }); ev(s, { t: 'shown', seat: q, to: g.by, card }); finishSuggest(s); }
  function aiShow(s, q, to, has) { /* show a card this player has already shown to that detective, if possible, to give away as little as possible */ const before = s.hist.filter(h => h.by === to && h.shower === q).length; const prior = has.find(c => s.seen[to].some(x => x.card === c && x.from === q)); return prior != null ? prior : has[(before + s.turns) % has.length]; }
  const rules = {
    init({ n = 3, seed, aiSeats }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, out: Array(n).fill(false), mayStay: Array(n).fill(false), seen: [...Array(n)].map(() => []), hist: [], ai: Array(n).fill(false), turn: 0, phase: 'start', roll: 0, leftRoom: null, entered: null, sug: null, turns: 0, last: { ev: [] }, res: null, mv: 0 };
      s.sol = { s: SUS[Math.floor(rnd(s) * 6)], w: WEA[Math.floor(rnd(s) * 6)], r: ROOMS[Math.floor(rnd(s) * 9)] };
      const deck = shuffle(s, [...Array(21).keys()].filter(c => c !== s.sol.s && c !== s.sol.w && c !== s.sol.r)); s.hands = [...Array(n)].map(() => []); deck.forEach((c, i) => s.hands[i % n].push(c)); s.hands.forEach(h => h.sort((a, b) => a - b));
      s.pos = STARTS.map(c => ({ cell: c.slice() })); const wr = shuffle(s, [0, 1, 2, 3, 4, 5, 6, 7, 8]); s.wroom = wr.slice(0, 6);
      if (aiSeats) aiSeats.forEach(p => { s.ai[p] = true; });
      return s;
    },
    turn(s) { if (s.res) return -1; if (s.phase === 'show' && s.sug) return s.sug.shower; return s.turn; },
    legal(s) { const seat = rules.turn(s); if (seat < 0) return []; const m = ai(s, seat, 'normal', () => .5); if (!m) return []; delete m.wait; return [m]; },
    apply(s0, m, seat) {
      if (!m || s0.res || seat !== rules.turn(s0)) return s0; const s = GN.clone(s0); s.mv++; s.last = { t: m.t, seat, ev: [] };
      const p = seat, pos = s.pos[p];
      const ok = (() => {
        switch (m.t) {
          case 'roll': { if (s.phase !== 'start') return false; s.roll = 1 + Math.floor(rnd(s) * 6); ev(s, { t: 'roll', seat: p, k: s.roll }); s.phase = 'dest'; if (pos.room != null) s.leftRoom = pos.room; return true; }
          case 'passage': { if (s.phase !== 'start' || pos.room == null || PASSAGE[pos.room] == null) return false; const to = PASSAGE[pos.room]; moveToken(s, p, to); s.entered = to; ev(s, { t: 'passage', seat: p, room: to }); s.phase = 'suggest'; return true; }
          case 'stay': { if (s.phase !== 'start' || !s.mayStay[p] || pos.room == null) return false; s.entered = pos.room; s.phase = 'suggest'; return true; }
          case 'move': {
            if (s.phase !== 'dest') return false; const R = reach(s, p, s.roll);
            if (m.room != null) { const d = R.rooms.find(x => x.room === m.room); if (!d) return false; const path = R.path(key(...d.via)); moveToken(s, p, m.room); s.entered = m.room; ev(s, { t: 'move', seat: p, path, room: m.room }); s.phase = 'suggest'; return true; }
            if (m.stuck) { if (R.cells.length || R.rooms.length) return false; s.phase = 'after'; return true; }
            const d = R.cells.find(x => x.cell[0] === m.cell[0] && x.cell[1] === m.cell[1]); if (!d) return false; const path = R.path(key(...d.cell)); s.pos[p] = { cell: d.cell.slice() }; ev(s, { t: 'move', seat: p, path }); s.phase = 'after'; return true; }
          case 'suggest': {
            if (s.phase !== 'suggest' || pos.room == null || !SUS.includes(m.s) || !WEA.includes(m.w)) return false;
            const room = pos.room; { const moved = s.pos[m.s].room !== room; moveToken(s, m.s, room); if (m.s < s.n && m.s !== p && moved) s.mayStay[m.s] = true; }
            s.wroom[m.w - 6] = room; s.mayStay[p] = false;
            const order = []; for (let k = 1; k < s.n; k++) order.push((p + k) % s.n);
            s.sug = { by: p, cards: [m.s, m.w, 12 + room], order, idx: 0, passes: [], shower: null };
            ev(s, { t: 'suggest', seat: p, s: m.s, w: m.w, room }); disprove(s); return true; }
          case 'show': { if (s.phase !== 'show' || !s.sug || s.sug.shower !== p || !s.hands[p].includes(m.card) || !s.sug.cards.includes(m.card)) return false; showCard(s, p, m.card); return true; }
          case 'nosuggest': { if (s.phase !== 'suggest') return false; s.phase = 'after'; return true; }
          case 'accuse': {
            if (!['start', 'after', 'suggest'].includes(s.phase) || !SUS.includes(m.s) || !WEA.includes(m.w) || !ROOMS.includes(m.r)) return false;
            const right = m.s === s.sol.s && m.w === s.sol.w && m.r === s.sol.r; ev(s, { t: 'accuse', seat: p, s: m.s, w: m.w, r: m.r, right });
            if (right) { s.res = { winners: [p], sol: s.sol }; return true; }
            s.out[p] = true; const left = [...Array(s.n).keys()].filter(q => !s.out[q]);
            if (left.length === 1) { ev(s, { t: 'last', seat: left[0] }); s.res = { winners: left, sol: s.sol }; return true; }
            endTurn(s); return true; }
          case 'end': { if (s.phase !== 'after') return false; endTurn(s); return true; }
        }
        return false;
      })();
      return ok ? s : s0;
    },
    result: s => s.res,
  };

  /* ---------------- computer detectives: they reason only from what a player at the table would know ---------------- */
  function knowledge(s, p) {
    const n = s.n, has = [...Array(n)].map(() => Array(21).fill(null)), size = s.hands.map(h => h.length);
    const set = (q, c, v) => { if (has[q][c] === v) return false; has[q][c] = v; if (v) for (let o = 0; o < n; o++) if (o !== q) has[o][c] = false; return true; };
    for (let c = 0; c < 21; c++) set(p, c, s.hands[p].includes(c));
    for (const x of s.seen[p]) set(x.from, x.card, true);
    const cons = [];
    for (const h of s.hist) { for (const q of h.passes) for (const c of h.cards) if (q !== p) set(q, c, false); if (h.shower != null && h.by !== p && h.shower !== p) cons.push([h.shower, h.cards]); }
    for (let loop = 0; loop < 6; loop++) { let ch = false;
      for (const [q, cards] of cons) { if (cards.some(c => has[q][c] === true)) continue; const maybe = cards.filter(c => has[q][c] !== false); if (maybe.length === 1) ch = set(q, maybe[0], true) || ch; }
      for (let q = 0; q < n; q++) { const known = has[q].filter(v => v === true).length; if (known === size[q]) for (let c = 0; c < 21; c++) if (has[q][c] == null) { has[q][c] = false; ch = true; } }
      if (!ch) break; }
    const owned = c => has.some(r => r[c] === true), inEnv = c => has.every(r => r[c] === false);
    const solve = grp => { const e = grp.find(inEnv); if (e != null) return e; const free = grp.filter(c => !owned(c)); return free.length === 1 ? free[0] : null; };
    return { has, owned, inEnv, sol: { s: solve(SUS), w: solve(WEA), r: solve(ROOMS) }, unknown: grp => grp.filter(c => !owned(c)) };
  }
  function roomDist(s, p) { /* squares from the piece to each room's nearest door */
    const R = reach(s, p, 99), d = Array(9).fill(99); R.rooms.forEach(x => { d[x.room] = x.d; }); if (s.pos[p].room != null) d[s.pos[p].room] = 0; return { d, R };
  }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res) return null; const wait = 600 + rand() * 500, K = knowledge(s, seat), pos = s.pos[seat];
    if (s.phase === 'show') { const has = s.hands[seat].filter(c => s.sug.cards.includes(c)); return { t: 'show', card: aiShow(s, seat, s.sug.by, has), wait }; }
    if (s.turn !== seat) return null;
    const sure = K.sol.s != null && K.sol.w != null && K.sol.r != null;
    if (sure && ['start', 'after', 'suggest'].includes(s.phase) && (level !== 'easy' || rand() < .6)) return { t: 'accuse', s: K.sol.s, w: K.sol.w, r: K.sol.r, wait: wait + 500 };
    const wantRoom = ri => !K.owned(12 + ri) || (K.sol.r != null && 12 + ri === K.sol.r) || level === 'easy';
    if (s.phase === 'start') {
      if (s.mayStay[seat] && pos.room != null && wantRoom(pos.room)) return { t: 'stay', wait };
      if (pos.room != null && PASSAGE[pos.room] != null && wantRoom(PASSAGE[pos.room]) && !wantRoom(pos.room)) return { t: 'passage', wait };
      return { t: 'roll', wait };
    }
    if (s.phase === 'dest') {
      const R = reach(s, seat, s.roll);
      const goodRooms = R.rooms.filter(x => wantRoom(x.room)); if (goodRooms.length) return { t: 'move', room: goodRooms[Math.floor(rand() * goodRooms.length)].room, wait };
      if (!R.cells.length && !R.rooms.length) return { t: 'move', stuck: true, wait };
      /* head for the nearest room worth visiting */
      const targets = [...Array(9).keys()].filter(wantRoom); const T2 = targets.length ? targets : [...Array(9).keys()];
      const doorOuts = DOORS.filter(d => T2.includes(d[0])).map(d => d[2]);
      const far = (c) => Math.min(...doorOuts.map(o => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1])));
      if (!R.cells.length) return { t: 'move', room: R.rooms[0].room, wait };
      const best = R.cells.slice().sort((a, b) => far(a.cell) - far(b.cell))[0]; return { t: 'move', cell: best.cell, wait };
    }
    if (s.phase === 'suggest') {
      const pick = grp => { const u = K.unknown(grp); if (level === 'hard' && u.length > 1 && rand() < .25) { const mine = grp.filter(c => s.hands[seat].includes(c)); if (mine.length) return mine[Math.floor(rand() * mine.length)]; } const pool = u.length ? u : grp; return pool[Math.floor(rand() * pool.length)]; };
      return { t: 'suggest', s: K.sol.s != null && rand() < .6 ? K.sol.s : pick(SUS), w: K.sol.w != null && rand() < .6 ? K.sol.w : pick(WEA), wait: wait + 300 };
    }
    if (s.phase === 'after') return { t: 'end', wait };
    return null;
  }

  /* ---------------- 3D: the mansion board ---------------- */
  const SEATC = ['#d42a2a', '#e8b820', '#f2f2ee', '#2a9a4a', '#2a63d6', '#7a3ab0'];
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CS = .5, X0 = -(W - 1) / 2 * CS, Z0 = -(H - 1) / 2 * CS, TOP = .1;
  const cx = c => X0 + c * CS, cz = r => Z0 + r * CS;
  const ROOMSTYLE = [ /* floor look per room */
    { a: '#e9e4d8', b: '#c9c2b0', kind: 'check' }, { a: '#b07a46', b: '#8a5a30', kind: 'parquet' }, { a: '#d8e6d0', b: '#b0c8a8', kind: 'tile' }, { a: '#8a3a2a', b: '#6a2a1e', kind: 'carpet' },
    { a: '#2f6a46', b: '#24543a', kind: 'carpet' }, { a: '#7a5032', b: '#5a3a22', kind: 'parquet' }, { a: '#5a3a6a', b: '#46304f', kind: 'carpet' }, { a: '#eae6dc', b: '#3a3a3a', kind: 'marble' }, { a: '#6a4a2a', b: '#4f3620', kind: 'parquet' }];
  function floorTex(i) {
    const st = ROOMSTYLE[i];
    return E.tex.canvas('clfl' + i, 256, 256, (x, w) => {
      x.fillStyle = st.a; x.fillRect(0, 0, w, w);
      if (st.kind === 'check' || st.kind === 'marble') { const n = st.kind === 'check' ? 8 : 4; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if ((r + c) % 2) { x.fillStyle = st.b; x.fillRect(c * w / n, r * w / n, w / n, w / n); } if (st.kind === 'marble') for (let k = 0; k < 40; k++) { x.strokeStyle = 'rgba(120,120,120,.15)'; x.lineWidth = 1; x.beginPath(); x.moveTo(Math.random() * w, Math.random() * w); x.bezierCurveTo(Math.random() * w, Math.random() * w, Math.random() * w, Math.random() * w, Math.random() * w, Math.random() * w); x.stroke(); } }
      else if (st.kind === 'parquet') { for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r + c) % 2 ? st.a : st.b; x.fillRect(c * 64 + (r % 2) * 32, r * 32, 64, 32); x.strokeStyle = 'rgba(0,0,0,.25)'; x.strokeRect(c * 64 + (r % 2) * 32, r * 32, 64, 32); } x.fillStyle = st.a; }
      else if (st.kind === 'tile') { for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { x.fillStyle = (r + c) % 2 ? st.a : st.b; x.fillRect(c * 43, r * 43, 41, 41); } }
      else { for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .07})`; x.fillRect(Math.random() * w, Math.random() * w, 2, 2); } x.strokeStyle = 'rgba(255,220,150,.35)'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, w - 28); }
    }, true);
  }
  function mergeBoxes(list, mat) { /* list of [w,h,d,x,y,z,ry] boxes into one mesh */
    const geos = list.map(([w, h, d, x, y, z, ry = 0]) => { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z)); return g; });
    let n = 0; geos.forEach(g => { n += g.attributes.position.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let k = 0;
    geos.forEach(g => { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); uv.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  function pawn(col) {
    const m = E.mat.plastic(new T.Color(col).getHex(), { roughness: .25, clearcoat: .8 }), g = new T.Group();
    const pr = [[0, 0], [.16, 0], [.17, .03], [.12, .07], [.08, .2], [.06, .34], [.09, .37], [.06, .4], [0, .4]].map(([x, y]) => new T.Vector2(x, y));
    g.add(new T.Mesh(new T.LatheGeometry(pr, 32), m)); const h = new T.Mesh(new T.SphereGeometry(.085, 20, 14), m); h.position.y = .47; g.add(h); E.markShadows(g, {}); return g;
  }
  function weaponMesh(w) {
    const g = new T.Group(), metal = E.mat.plastic(0xc9cdd4, { metalness: .9, roughness: .28 }), brass = E.mat.plastic(0xd8a84a, { metalness: .85, roughness: .3 }), dark = E.mat.plastic(0x2a2a2e, { metalness: .6, roughness: .4 }), wood = E.mat.plastic(0x6a3a1e, { roughness: .5 });
    const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
    if (w === 0) { add(new T.LatheGeometry([[0, 0], [.09, 0], [.09, .02], [.03, .05], [.025, .2], [.05, .22], [.02, .24], [0, .24]].map(([a, b]) => new T.Vector2(a, b)), 24), brass); add(new T.CylinderGeometry(.018, .018, .08, 12), E.mat.plastic(0xfff6dc), 0, .28, 0); }
    else if (w === 1) { const bl = new T.Shape(); bl.moveTo(0, -.025); bl.lineTo(.22, -.01); bl.lineTo(.26, .01); bl.lineTo(0, .025); bl.closePath(); add(new T.ExtrudeGeometry(bl, { depth: .008, bevelEnabled: false }), metal, 0, .02, 0, Math.PI / 2, 0, 0); add(new T.BoxGeometry(.012, .02, .09), brass, 0, .02, 0); add(new T.CylinderGeometry(.016, .016, .11, 10), wood, -.06, .02, 0, 0, 0, Math.PI / 2); }
    else if (w === 2) { add(new T.CylinderGeometry(.022, .022, .34, 14), dark, 0, .022, 0, 0, 0, Math.PI / 2); add(new T.CylinderGeometry(.028, .028, .03, 14), dark, .17, .022, 0, 0, 0, Math.PI / 2); }
    else if (w === 3) { add(new T.BoxGeometry(.16, .035, .03), dark, .02, .05, 0); add(new T.CylinderGeometry(.03, .03, .04, 14), dark, -.03, .05, 0, Math.PI / 2); add(new T.BoxGeometry(.04, .09, .03), wood, -.08, .015, 0, 0, 0, -.35); add(new T.TorusGeometry(.02, .005, 6, 12), dark, -.04, .02, 0); }
    else if (w === 4) { add(new T.TorusKnotGeometry(.06, .016, 64, 8, 2, 3), E.mat.plastic(0xc8a46a, { roughness: .9 }), 0, .07, 0, Math.PI / 2); }
    else { add(new T.BoxGeometry(.24, .022, .035), metal, 0, .018, 0); const head = add(new T.TorusGeometry(.04, .016, 8, 16, Math.PI * 1.5), metal, .14, .018, 0, Math.PI / 2, 0, Math.PI * .25); head.scale.set(1, 1, .8); }
    E.markShadows(g, {}); return g;
  }
  function labelTex(txt) { /* a brass name plaque on a dark ground, readable on any floor */ return E.tex.canvas('cllab2' + txt, 512, 112, (x, w, h) => { x.fillStyle = 'rgba(28,16,8,.88)'; x.beginPath(); x.roundRect ? x.roundRect(6, 10, w - 12, h - 20, 18) : x.rect(6, 10, w - 12, h - 20); x.fill(); x.strokeStyle = '#d8b25a'; x.lineWidth = 5; x.stroke(); x.font = '700 50px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4d98a'; const L = txt.toUpperCase(); let f = 50; while (x.measureText(L).width > w - 50 && f > 24) { f -= 2; x.font = `700 ${f}px Georgia, serif`; } x.fillText(L, w / 2, h / 2 + 2); }, true); }

  /* little weapon drawings for the cards and buttons */
  const WICON = [
    '<path d="M10 21h4v-2h-1v-9h1V8h-4v2h1v9h-1z" fill="#d8a84a"/><path d="M12 2c1.6 2 1.6 3.6 0 5c-1.6-1.4-1.6-3 0-5z" fill="#ff9a2a"/>',
    '<path d="M4 20l9-9 1.5 1.5L5.5 21.5z" fill="#6a3a1e"/><path d="M12.5 10.5L20 3l1 1-7.5 7.5z" fill="#c9cdd4" stroke="#7a7e86" stroke-width=".6"/>',
    '<rect x="2" y="10.5" width="20" height="3" rx="1.2" fill="#5a5e66"/><rect x="19" y="9.5" width="3" height="5" rx=".8" fill="#3a3e46"/>',
    '<path d="M3 9h14v3H9l-1 2H6l1-2H3z" fill="#3a3a40"/><path d="M6 12l-2 8h3l2-6z" fill="#6a3a1e"/><rect x="15" y="8" width="5" height="2" fill="#3a3a40"/>',
    '<path d="M12 4c4 0 6 2 6 4s-2 4-6 4-6 2-6 4 2 4 6 4" fill="none" stroke="#c8a46a" stroke-width="2.6" stroke-linecap="round"/>',
    '<path d="M4 18l9-9" stroke="#9aa0a8" stroke-width="3" stroke-linecap="round"/><path d="M13 9a4 4 0 1 1 3 3l-1.5-1.5 2-2-1.5-1.5-2 2z" fill="#9aa0a8"/>'];
  class View extends GN.BaseView {
    build() { this.accLog = [];
      const st = this.stage = new E.Stage({ elev: 66, size: [W * CS + .4, .6, H * CS + .4], target: [0, 0, 0], margin: .01, maxZoom: 4, shadowSize: 9, key: 2.1, keyPos: [-4, 13, 6] });
      const t = this.ctx.t;
      const wood = E.mat.wood(E.tex.wood('clw', '#4a2a16', '#24120a', '#6a3a1e', 41), 0xffffff, { roughness: .35, clearcoat: .7 });
      const base = new T.Mesh(E.roundedBox(W * CS + .8, .2, H * CS + .8, .25, .08, 3), wood); base.position.y = -.2; base.receiveShadow = true; st.root.add(base);
      /* corridors: cream squares with fine gaps; start squares in each suspect's colour */
      const corrM = E.mat.plastic(0xe8d79a, { roughness: .7 }), corr = [];
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (MAP[r][c] === '.') corr.push([CS * .94, .04, CS * .94, cx(c), TOP - .02, cz(r)]);
      st.root.add(mergeBoxes(corr, corrM));
      const voidM = E.mat.plastic(0x2a1a10, { roughness: .9 }), vo = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (MAP[r][c] === '#') vo.push([CS, .03, CS, cx(c), TOP - .03, cz(r)]); if (vo.length) st.root.add(mergeBoxes(vo, voidM));
      STARTS.forEach(([c, r], i) => { const m = new T.Mesh(new T.CylinderGeometry(CS * .4, CS * .4, .02, 28), E.mat.plastic(new T.Color(SEATC[i]).getHex(), { roughness: .4 })); m.position.set(cx(c), TOP + .01, cz(r)); m.receiveShadow = true; st.root.add(m); });
      /* rooms: patterned floors, walls with door gaps, a painted name and some furniture */
      const wallM = E.mat.plastic(0xefe3c6, { roughness: .6 }), capM = E.mat.plastic(0x6a3a1e, { roughness: .4 }), walls = [], caps = [];
      const doorEdge = new Set(DOORS.map(([, a, b]) => key(...a) + '|' + key(...b)));
      this.roomCenters = [];
      ROOMCELLS.forEach((cells, ri) => {
        const L = RL[ri], tx = floorTex(ri), m = new T.MeshStandardMaterial({ map: tx, roughness: .7 }); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1, 1);
        const fl = []; cells.forEach(([c, r]) => fl.push([CS, .05, CS, cx(c), TOP - .015, cz(r)])); const flm = mergeBoxes(fl, m);
        /* stretch the texture over the whole room */
        const minC = Math.min(...cells.map(q => q[0])), maxC = Math.max(...cells.map(q => q[0])), minR = Math.min(...cells.map(q => q[1])), maxR = Math.max(...cells.map(q => q[1]));
        const uvA = flm.geometry.attributes.uv, pA = flm.geometry.attributes.position; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, (pA.getX(i) - cx(minC) + CS / 2) / (CS * 2), (pA.getZ(i) - cz(minR) + CS / 2) / (CS * 2)); st.root.add(flm);
        this.roomCenters[ri] = new T.Vector3((cx(minC) + cx(maxC)) / 2, TOP, (cz(minR) + cz(maxR)) / 2);
        cells.forEach(([c, r]) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c + dx, r + dy]; if (at(...n) === L) continue; if (doorEdge.has(key(c, r) + '|' + key(...n))) continue;
          const wx = cx(c) + dx * CS / 2, wz = cz(r) + dy * CS / 2, hor = dy !== 0; walls.push([hor ? CS + .04 : .06, .34, hor ? .06 : CS + .04, wx, TOP + .15, wz]); caps.push([hor ? CS + .06 : .08, .03, hor ? .08 : CS + .06, wx, TOP + .33, wz]); } });
        const lab = new T.Mesh(new T.PlaneGeometry(Math.min(2.4, (maxC - minC + 1) * CS * .85), Math.min(2.4, (maxC - minC + 1) * CS * .85) * 112 / 512), new T.MeshBasicMaterial({ map: labelTex(t('clRoom')[ri]), transparent: true, depthWrite: false })); lab.rotation.x = -Math.PI / 2; lab.position.set(this.roomCenters[ri].x, TOP + .045, cz(minR) + CS * 1.0); lab.renderOrder = 2; st.root.add(lab);
      });
      st.root.add(mergeBoxes(walls, wallM)); st.root.add(mergeBoxes(caps, capM));
      this.furnish();
      /* the centre: the staircase block with the case file on it */
      const xc = ROOMCELLS.length; const cell0 = [10, 10], cell1 = [14, 16]; const stair = new T.Mesh(E.roundedBox((cell1[0] - cell0[0] + 1) * CS, .3, (cell1[1] - cell0[1] + 1) * CS, .08, .03, 2), E.mat.plastic(0x3a2216, { roughness: .6 })); stair.position.set((cx(cell0[0]) + cx(cell1[0])) / 2, TOP - .05, (cz(cell0[1]) + cz(cell1[1])) / 2); st.root.add(stair);
      for (let k = 0; k < 6; k++) { const step = new T.Mesh(new T.BoxGeometry(1.8, .04, .22), E.mat.plastic(0x7a4a2a, { roughness: .5 })); step.position.set(stair.position.x, TOP + .27 + k * .0, stair.position.z + .9 - k * .25); step.scale.y = 1 + k * .0; step.position.y = TOP + .12 + k * .04; E.markShadows(step, {}); st.root.add(step); }
      const env = new T.Group(); const envM = E.mat.plastic(0xe8d2a0, { roughness: .8 }); const eb = new T.Mesh(E.roundedBox(.9, .04, .6, .03, .01, 2), envM); env.add(eb); const flap = new T.Mesh(new T.ConeGeometry(.52, .3, 3), E.mat.plastic(0xd9c088, { roughness: .8 })); flap.rotation.set(-Math.PI / 2, 0, Math.PI); flap.scale.set(1, .02, 1); flap.position.set(0, .05, -.1); env.add(flap); const seal = new T.Mesh(new T.CylinderGeometry(.07, .07, .02, 20), E.mat.plastic(0xa01e1e, { roughness: .4 })); seal.position.set(0, .06, .02); env.add(seal);
      env.position.set(stair.position.x, TOP + .38, stair.position.z - .5); env.rotation.y = .15; E.markShadows(env, {}); st.root.add(env); this.env = env;
      /* secret passage plates in the four corner rooms */
      for (const [ri, c, r] of [[0, 0, 1], [8, 23, 24], [2, 23, 1], [6, 0, 24]]) { const pm = new T.Mesh(new T.CylinderGeometry(CS * .42, CS * .42, .03, 6), E.mat.plastic(0x1a1a1a, { roughness: .5 })); pm.position.set(cx(c), TOP + .02, cz(r)); st.root.add(pm); const ar = new T.Mesh(new T.PlaneGeometry(CS * .6, CS * .6), new T.MeshBasicMaterial({ map: E.tex.canvas('clpass', 64, 64, (x, w) => { x.fillStyle = '#ffd23f'; x.font = '700 44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('↗', w / 2, w / 2 + 2); }, true), transparent: true, depthWrite: false })); ar.rotation.x = -Math.PI / 2; ar.rotation.z = Math.atan2(cz(r) - cz(12), cx(c) - cx(11.5)) * -1 + Math.PI / 4; ar.position.set(cx(c), TOP + .04, cz(r)); st.root.add(ar); }
      /* pieces */
      this.pawns = SEATC.map(c => { const p = pawn(c); p.scale.setScalar(1.3); st.root.add(p); return p; });
      this.weps = [0, 1, 2, 3, 4, 5].map(w => { const m = weaponMesh(w); m.scale.setScalar(1.5); st.root.add(m); return m; });
      this.die = GN.dieMesh(); this.die.position.set(W * CS / 2 + .1, TOP + .21, H * CS / 2 - .4); this.die.scale.setScalar(.9); st.root.add(this.die);
      this.hl = new T.Group(); st.root.add(this.hl);
      /* bright green with a dark green frame, so it shows on cream squares and on every room floor */ this.hlM = new T.MeshBasicMaterial({ color: 0x2ee86e, transparent: true, opacity: .9, depthWrite: false, toneMapped: false }); this.hlEdge = new T.MeshBasicMaterial({ color: 0x0b5a28, transparent: true, opacity: .95, depthWrite: false, toneMapped: false }); this.hlSel = new T.MeshBasicMaterial({ color: 0xffc21a, transparent: true, opacity: .95, depthWrite: false, toneMapped: false }); this.roomHlM = new T.MeshBasicMaterial({ color: 0x2ee86e, transparent: true, opacity: .4, depthWrite: false, toneMapped: false });
      this.hit = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = TOP; st.root.add(this.hit);
      st.onUpdate(() => { const k = Math.sin(E.time * .006); this.hlM.opacity = .78 + k * .17; this.roomHlM.opacity = .36 + k * .12; });
      this.notes = {}; this.cur = -1;
      return st;
    }
    furnish() { /* a few pieces of furniture in each room, kept to the edges so pieces stand clear in the middle */
      const st = this.stage, F = [], mats = {}; const M = c => mats[c] || (mats[c] = E.mat.plastic(c, { roughness: .55 }));
      const box = (col, w, h, d, c, r, y = 0, ry = 0) => F.push([col, [w, h, d, cx(c), TOP + y + h / 2, cz(r), ry]]);
      box(0x8a5a32, 1.1, .18, .5, 3.2, 4.4); box(0x4a4a50, .5, .3, .5, .5, 3.6); box(0x4a4a50, .5, .3, .5, .5, 4.6);                 /* kitchen: table, stoves */
      box(0x1a1a1a, .9, .22, .6, 9.2, 3.0); box(0x1a1a1a, .5, .05, .4, 9.2, 3.0, .26); box(0xd8b24a, .25, .3, .25, 14.5, 2.5);         /* ballroom: grand piano, harp */
      for (const [c, r] of [[18.5, 4.2], [22.4, 4.2], [22.4, 3.2]]) { box(0x8a4a2a, .26, .2, .26, c, r); box(0x2a7a3a, .38, .32, .38, c, r, .2); } /* conservatory: potted plants */
      box(0x6a3a1e, .7, .16, 1.9, 3, 12); for (let k = 0; k < 4; k++) { box(0x4a2414, .18, .26, .18, 2.2, 10.9 + k * .7); box(0x4a2414, .18, .26, .18, 3.8, 10.9 + k * .7); } /* dining: long table and chairs */
      box(0x5a3418, 1.4, .18, .8, 20.5, 10.4); box(0x1f6a3a, 1.26, .03, .66, 20.5, 10.4, .18);                                                  /* billiard table */
      for (let k = 0; k < 4; k++) box(0x5a3a22, .2, .5, .5, 22.8, 14.6 + k * .9); box(0x7a2a1e, .5, .22, .4, 18.5, 17.1);                           /* library: shelves, armchair */
      box(0x6a2a4a, 1.3, .22, .4, 2.5, 23.6); box(0x6a3a1e, .6, .1, .35, 2.5, 22.6);                                                             /* lounge: sofa and coffee table */
      box(0xc9a44a, 1.5, .012, 1.7, 11.5, 21.5, .014); box(0x7a1a1a, 1.4, .012, 1.6, 11.5, 21.5, .02); /* rug sits clearly above the floor so the two never fight */ box(0x4a2a14, .3, .7, .2, 13.9, 23.6);                                                             /* hall: rug and grandfather clock */
      box(0x5a3418, .9, .2, .5, 21, 23.4); box(0x2a2a2a, .3, .24, .3, 21, 22.6); box(0x2a6aa0, .24, .24, .24, 22.9, 21.6, .18);                    /* study: desk, chair, globe */
      const by = {}; F.forEach(([col, b]) => { (by[col] = by[col] || []).push(b); }); for (const col in by) st.root.add(mergeBoxes(by[col], M(+col)));
    }
    /* where pieces stand: corridor squares are exact; in a room the pawns and weapons line up around the middle */
    roomSpot(ri, k, weapon) { const cells = ROOMCELLS[ri], c0 = this.roomCenters[ri]; const ring = weapon ? [[-1, .9], [-.4, .9], [.2, .9], [.8, .9], [-1, 1.4], [.8, 1.4]] : [[-.9, -.1], [-.3, -.1], [.3, -.1], [.9, -.1], [-.6, .4], [.6, .4]]; const [ox, oz] = ring[k % 6]; return new T.Vector3(c0.x + ox * .55, TOP + .02, c0.z + oz * .55 - .2); }
    tokenSpot(s, i) { const p = s.pos[i]; if (p.cell) return new T.Vector3(cx(p.cell[0]), TOP + .02, cz(p.cell[1])); const inRoom = s.pos.map((q, j) => q.room === p.room ? j : -1).filter(j => j >= 0); return this.roomSpot(p.room, inRoom.indexOf(i)); }
    weaponSpot(s, w) { const r = s.wroom[w], same = s.wroom.map((q, j) => q === r ? j : -1).filter(j => j >= 0); return this.roomSpot(r, same.indexOf(w), true); }
    placeAll(s) { s.pos.forEach((q, i) => { this.pawns[i].position.copy(this.tokenSpot(s, i)); this.pawns[i].visible = true; }); s.wroom.forEach((r, w) => { this.weps[w].position.copy(this.weaponSpot(s, w)); }); }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    async walk(i, path, endRoom, s) {
      const g = this.pawns[i];
      for (const [c, r] of path) { await E.tween(g.position, { x: cx(c), z: cz(r) }, { dur: 150, ease: 'inOutCubic' }); this.ctx.sfx('tick'); }
      if (endRoom != null) { const to = this.tokenSpot(s, i); await E.tween(g.position, { x: to.x, z: to.z }, { dur: 260, ease: 'outCubic' }); }
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i), me = this.me(), C = c => this.cardName(c);
      if (this.ringed !== state.n) { this.ringed = state.n; this.pawns.forEach((p, i) => { const old = p.getObjectByName('seatRing'); if (old) p.remove(old); if (i >= state.n) return; const r = new T.Mesh(new T.RingGeometry(.085, .125, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: SEATC[i], transparent: true, opacity: .95, toneMapped: false, depthWrite: false })); r.name = 'seatRing'; r.position.y = .006; r.renderOrder = 3; p.add(r); }); } /* players' pieces stand on a ring in their colour; the suspects nobody plays have none */
      if (prev && ev) for (const e of state.last.ev || []) {
        if (e.t === 'roll') { const [rx, rz] = GN.FACE_UP[e.k]; const r = this.die.userData.inner.rotation; r.set(Math.random() * 6, 0, Math.random() * 6); this.ctx.sfx('slide'); this.die.position.y = TOP + 1.2; E.tween(r, { x: rx + Math.PI * 4, z: rz + Math.PI * 2 }, { dur: 600, ease: 'outCubic' }); await E.tween(this.die.position, { y: TOP + .19 }, { dur: 600, ease: 'outBounce' }); this.ctx.sfx('clack'); this.ctx.toast('🎲 ' + t('clRolled', nm(e.seat), e.k), 1100); }
        else if (e.t === 'move') { await this.walk(e.seat, e.path, e.room, state); }
        else if (e.t === 'passage') { const g = this.pawns[e.seat]; await E.tween(g.position, { y: TOP - .5 }, { dur: 300, ease: 'inCubic' }); const to = this.tokenSpot(state, e.seat); g.position.set(to.x, TOP - .5, to.z); await E.tween(g.position, { y: TOP + .02 }, { dur: 360, ease: 'outBack' }); this.ctx.toast('🚪 ' + t('clPassageUsed', nm(e.seat), t('clRoom')[e.room]), 1600); }
        else if (e.t === 'suggest') { this.annOpen('🔎 ' + t('clAnnSug', nm(e.seat)), [e.s, e.w, e.room + 12]); this.ctx.sfx('claim');
          const to = this.tokenSpot(state, e.s), g = this.pawns[e.s]; E.tween(g.position, { y: TOP + .9 }, { dur: 250 }).then(() => E.tween(g.position, { x: to.x, z: to.z }, { dur: 420 })).then(() => E.tween(g.position, { y: TOP + .02 }, { dur: 300, ease: 'outBounce' }));
          const wt = this.weaponSpot(state, e.w - 6), wg = this.weps[e.w - 6]; await E.tween(wg.position, { y: TOP + 1 }, { dur: 250 }); await E.tween(wg.position, { x: wt.x, z: wt.z }, { dur: 420 }); await E.tween(wg.position, { y: TOP + .02 }, { dur: 300, ease: 'outBounce' }); await E.wait(500); }
        else if (e.t === 'cant') { this.annLine('🙅 ' + esc(t('clCant', nm(e.seat)))); await E.wait(450); }
        else if (e.t === 'nobody') { this.annLine('❗ <b>' + esc(t('clNobody')) + '</b>'); await this.annWait(); }
        else if (e.t === 'shown') { if (e.to === me) { this.annLine('🃏 <b>' + esc(t('clShowsYou', nm(e.seat), C(e.card))) + '</b>', e.card); this.ctx.sfx('coin'); } else if (e.seat === me) this.annLine('🃏 ' + esc(t('clYouShow', C(e.card), nm(e.to)))); else this.annLine('🃏 <b>' + esc(t('clShows', nm(e.seat), nm(e.to))) + '</b>'); await this.annWait(); }
        else if (e.t === 'accuse') { this.annOpen('⚖️ ' + t('clAnnAcc', nm(e.seat)), [e.s, e.w, e.r]); this.accLog.push(e); await E.wait(1400); this.annLine((e.right ? '🏆 ' : '❌ ') + '<b>' + esc(e.right ? t('clRight', nm(e.seat)) : t('clWrong', nm(e.seat))) + '</b>'); this.ctx.sfx(e.right ? 'win' : 'nope'); if (e.right || state.res) this.openEnvelope(state); await this.annWait(); }
        else if (e.t === 'last') this.ctx.toast('🏆 ' + t('clLast', nm(e.seat)), 2400);
      }
      if (!prev || !ev) this.placeAll(state); else { state.pos.forEach((q, i) => { const to = this.tokenSpot(state, i); if (this.pawns[i].position.distanceTo(to) > .05 && !E.isTweening?.(this.pawns[i].position)) E.tween(this.pawns[i].position, { x: to.x, y: to.y, z: to.z }, { dur: 300 }); }); state.wroom.forEach((r, w) => { const to = this.weaponSpot(state, w); if (this.weps[w].position.distanceTo(to) > .05) E.tween(this.weps[w].position, { x: to.x, y: to.y, z: to.z }, { dur: 300 }); }); }
      if (state.res && !this.opened) this.openEnvelope(state);
      this.cur = -1; this.dests = null; this.drawHL(); this.syncPanels(); this.syncHud();
    }
    logHtml() { const s = this.state, t = this.ctx.t, nm = i => this.ctx.name(i), C = c => this.cardName(c);
      const L = s.hist.map(h => `<li><b>${esc(t('clLogSug', nm(h.by), C(h.cards[0]), C(h.cards[1]), C(h.cards[2])))}</b>${h.passes.length ? `<br>🙅 ${esc(h.passes.map(nm).join(', '))} ${esc(t('clLogPass'))}` : ''}<br>${h.shower != null ? '🃏 ' + esc(t('clLogShow', nm(h.shower))) : '❗ ' + esc(t('clLogNobody'))}</li>`);
      (this.accLog || []).forEach(e => L.push(`<li>⚖️ <b>${esc(t('clAccuses', nm(e.seat), C(e.s), C(e.w), C(e.r)))}</b> ${e.right ? '🏆' : '❌'}</li>`));
      return `<p class="cl-lab">📜 ${t('clLog')}</p>${L.length ? `<ol class="cl-log">${L.reverse().join('')}</ol>` : `<p class="cl-help">${t('clLogNone')}</p>`}`; }
    cardName(c) { const t = this.ctx.t; return c < 6 ? t('clSus')[c] : c < 12 ? t('clWea')[c - 6] : t('clRoom')[c - 12]; }
    cardIcon(c) { return `<img class="cl-ti" alt="" src="${GN.CL_ART.thumb(c)}" style="border-color:${GN.CL_ART.band(c)}">`; }
    cardImg(c, cls = 'cl-mini') { return `<img class="${cls}" alt="${esc(this.cardName(c))}" src="${GN.CL_ART.card(c, this.cardName(c), this.ctx.t('clKinds')[c < 6 ? 0 : c < 12 ? 1 : 2])}">`; }
    /* announcements: stay on screen until closed, so everyone can write them in their notes */
    annOpen(title, cards) { if (!this.annEl) { this.annEl = document.createElement('div'); this.annEl.className = 'cl-ann'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.annEl); this.annEl.addEventListener('click', e => { const b = e.target.closest('[data-ann]'); if (!b) return; if (b.dataset.ann === 'notes') { this.annDone(); this.openPan('notes'); } else this.annDone(); }); }
      this.annResolve && this.annDone(); const t = this.ctx.t;
      this.annEl.innerHTML = `<div class="cl-ann-in"><h3>${esc(title)}</h3><div class="cl-ann-cards">${cards.map(c => this.cardImg(c, 'cl-acard')).join('')}</div><div class="cl-ann-lines"></div><div class="tray-act cl-ann-btn" hidden><button class="ta" data-ann="notes">📓 ${t('clNotes')}</button><button class="ta go" data-ann="ok">✓ ${t('clOK')}</button></div></div>`;
      this.annEl.hidden = false; this.annEl.classList.toggle('away', !!this.pan); requestAnimationFrame(() => this.annEl && this.annEl.classList.add('show')); }
    annLine(html, card) { if (!this.annEl || this.annEl.hidden) return; const d = document.createElement('p'); d.innerHTML = html + (card != null ? `<span class="cl-ann-shown">${this.cardImg(card, 'cl-acard')}</span>` : ''); this.annEl.querySelector('.cl-ann-lines').appendChild(d); }
    annWait() { if (!this.annEl || this.annEl.hidden) return Promise.resolve(); this.annEl.classList.remove('away'); this.annEl.querySelector('.cl-ann-btn').hidden = false; return new Promise(r => { this.annResolve = r; }); }
    annDone() { if (this.annEl) { this.annEl.classList.remove('show'); this.annEl.hidden = true; } const r = this.annResolve; this.annResolve = null; r && r(); }
    reveal(from, card) { const t = this.ctx.t; if (!this.revEl) { this.revEl = document.createElement('div'); this.revEl.className = 'cl-reveal'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.revEl); }
      this.revEl.innerHTML = `${this.cardImg(card, 'cl-big')}${from != null ? `<p>${esc(t('clShowsYou', this.ctx.name(from), this.cardName(card)))}</p>` : ''}`; this.revEl.onclick = () => this.revEl.classList.remove('show'); this.revEl.classList.add('show'); }
    openEnvelope(s) { this.opened = true; const t = this.ctx.t; E.tween(this.env.position, { y: TOP + 1.2 }, { dur: 500, ease: 'outBack' }); E.tween(this.env.rotation, { x: -.9 }, { dur: 600 }); this.ctx.toast('📂 ' + t('clSolution', t('clSus')[s.sol.s], t('clWea')[s.sol.w - 6], t('clRoom')[s.sol.r - 12]), 4200); }
    /* ---------------- moving: highlighted squares and rooms ---------------- */
    destList() { const s = this.state, me = this.me(); if (!s || s.res || s.phase !== 'dest' || s.turn !== me || this.ctx.spectator()) return []; if (this.dests) return this.dests; const R = reach(s, me, s.roll); this.dests = R.rooms.map(x => ({ room: x.room })).concat(R.cells.map(x => ({ cell: x.cell }))); return this.dests; }
    drawHL() {
      this.hl.clear(); const L = this.destList(), sel = this.cur >= 0 ? L[this.cur] : null;
      for (const d of L) { const on = sel === d;
        if (d.cell) { const x = cx(d.cell[0]), z = cz(d.cell[1]);
          const e = new T.Mesh(this.hlEdgeG || (this.hlEdgeG = new T.BoxGeometry(CS * .96, .012, CS * .96)), on ? this.hlSel : this.hlEdge); e.position.set(x, TOP + .03, z); e.renderOrder = 4; this.hl.add(e);
          const m = new T.Mesh(this.hlFillG || (this.hlFillG = new T.BoxGeometry(CS * .74, .012, CS * .74)), on ? this.hlSel : this.hlM); m.position.set(x, TOP + .045, z); m.renderOrder = 5; this.hl.add(m); }
        else { ROOMCELLS[d.room].forEach(([c, r]) => { const m = new T.Mesh(this.hlRoomG || (this.hlRoomG = new T.BoxGeometry(CS, .01, CS)), on ? this.hlSel : this.roomHlM); m.position.set(cx(c), TOP + .035, cz(r)); m.renderOrder = 4; this.hl.add(m); }); }
      }
    }
    pointer(type, x, y) {
      const L = this.destList(); if (!L.length) return; const h = E.pick(x, y, [this.hit]); if (!h) return; const c = Math.round((h.point.x - X0) / CS), r = Math.round((h.point.z - Z0) / CS);
      let idx = L.findIndex(d => d.cell && d.cell[0] === c && d.cell[1] === r); if (idx < 0) { const ri = RL.indexOf(at(c, r)); if (ri >= 0) idx = L.findIndex(d => d.room === ri); }
      if (type === 'move') { document.body.style.cursor = idx >= 0 ? 'pointer' : ''; if (idx !== this.cur) { this.cur = idx; this.drawHL(); } return; }
      if (type === 'tap' && idx >= 0) this.go(L[idx]);
    }
    go(d) { document.body.style.cursor = ''; this.ctx.event && this.ctx.event('move'); this.ctx.onMove(d.room != null ? { t: 'move', room: d.room } : { t: 'move', cell: d.cell }); }
    /* ---------------- tray, panels and notebook ---------------- */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker cl'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.me(), nm = i => esc(this.ctx.name(i));
      if (!s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const who = rules.turn(s), mine = who === me && !this.ctx.spectator(), B = (act, label, go = false, v = '') => `<button class="ta ${go ? 'go' : ''}" data-act="${act}" data-v="${v}">${label}</button>`;
      let note = '', row = '';
      if (!mine) note = s.phase === 'show' ? t('clWaitShow', nm(who)) : t('clWait', nm(who));
      else if (s.phase === 'start') { note = t('clStart'); const pos = s.pos[me]; row = B('roll', '🎲 ' + t('clRoll'), true) + (pos.room != null && PASSAGE[pos.room] != null ? B('passage', '🚪 ' + t('clPassage', t('clRoom')[PASSAGE[pos.room]])) : '') + (s.mayStay[me] && pos.room != null ? B('stay', '🔎 ' + t('clStay')) : '') + B('accuse', '⚖️ ' + t('clAccuse')); }
      else if (s.phase === 'dest') { const L = this.destList(); note = L.length ? t('clPick') : t('clStuck'); if (!L.length) row = B('stuck', t('clEnd'), true); }
      else if (s.phase === 'suggest') { note = t('clSugHere', t('clRoom')[s.pos[me].room]); row = B('suggestOpen', '🔎 ' + t('clSuggest'), true) + B('nosuggest', t('clNoSuggest')) + B('accuse', '⚖️ ' + t('clAccuse')); }
      else if (s.phase === 'after') { note = t('clAfter'); row = B('end', t('clEnd'), true) + B('accuse', '⚖️ ' + t('clAccuse')); }
      else if (s.phase === 'show') note = t('clShowS');
      const hand = me >= 0 ? `<div class="cl-hand">${s.hands[me].map(c => `<button class="cl-hc" data-act="zoom" data-v="${c}" title="${esc(t('clTapCard'))}">${this.cardImg(c)}</button>`).join('')}</div>` : '';
      this.hudEl.innerHTML = `<p class="hud-note">${s.out[me] ? '❌ ' + t('clOut') + ' · ' : ''}${note}</p>${hand}<div class="tray-act mn-row">${row}${me >= 0 ? B('notes', '📓 ' + t('clNotes')) : ''}</div>`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    syncPanels() { const s = this.state, me = this.me();
      if (s && !s.res && s.phase === 'show' && s.sug && s.sug.shower === me && !this.ctx.spectator() && !(this.pan && (this.pan.kind === 'show' || this.pan.kind === 'notes'))) return this.openPan('show');
      if (s && !s.res && s.phase === 'suggest' && s.turn === me && !this.ctx.spectator() && !this.pan) { this.pick = { s: null, w: null }; return this.openPan('suggest'); }
      if (this.pan && (this.pan.kind === 'show' || this.pan.kind === 'suggest') && !(s && (s.phase === 'show' || s.phase === 'suggest'))) this.closePan();
      if (this.pan && this.pan.kind === 'show' && !(s.sug && s.sug.shower === me)) this.closePan(); }
    act(a, v) {
      const s = this.state, me = this.me(); if (!s) return;
      if (a === 'notes') { this.backTo = null; return this.openPan('notes'); }
      if (a === 'notesFrom') { this.backTo = this.pan && this.pan.kind; return this.openPan('notes'); }
      if (a === 'zoom') return this.reveal(null, +v);
      if (a === 'close') { if (this.pan && this.pan.kind === 'notes' && this.backTo) { const k = this.backTo; this.backTo = null; if ((k === 'show' && s.phase === 'show') || (k === 'suggest' && s.phase === 'suggest') || k === 'accuse') return this.openPan(k); } return this.closePan(); }
      if (a === 'note') { const c = +v; this.notes[c] = this.notes[c] === 'x' ? '?' : this.notes[c] === '?' ? '' : 'x'; return this.renderPan(); }
      if (a === 'pickS') { this.pick.s = +v; return this.renderPan(); }
      if (a === 'pickW') { this.pick.w = +v; return this.renderPan(); }
      if (a === 'pickR') { this.pick.r = +v; return this.renderPan(); }
      if (me < 0) return;
      if (a === 'roll') { this.ctx.event && this.ctx.event('roll'); return this.ctx.onMove({ t: 'roll' }); }
      if (a === 'passage') return this.ctx.onMove({ t: 'passage' });
      if (a === 'stay') return this.ctx.onMove({ t: 'stay' });
      if (a === 'stuck') return this.ctx.onMove({ t: 'move', stuck: true });
      if (a === 'suggestOpen') { this.pick = { s: null, w: null }; return this.openPan('suggest'); }
      if (a === 'nosuggest') { this.closePan(); return this.ctx.onMove({ t: 'nosuggest' }); }
      if (a === 'doSuggest') { if (this.pick.s == null || this.pick.w == null) return; this.closePan(); this.ctx.event && this.ctx.event('suggest'); return this.ctx.onMove({ t: 'suggest', s: this.pick.s, w: this.pick.w }); }
      if (a === 'accuse') { this.pick = { s: null, w: null, r: null }; return this.openPan('accuse'); }
      if (a === 'doAccuse') { if (this.pick.s == null || this.pick.w == null || this.pick.r == null) return; this.closePan(); this.ctx.event && this.ctx.event('accuse'); return this.ctx.onMove({ t: 'accuse', s: this.pick.s, w: this.pick.w, r: this.pick.r }); }
      if (a === 'show') { this.closePan(); return this.ctx.onMove({ t: 'show', card: +v }); }
      if (a === 'end') return this.ctx.onMove({ t: 'end' });
    }
    openPan(kind) { this.pan = { kind }; this.renderPan(); if (this.annEl && !this.annResolve) this.annEl.classList.add('away'); }
    closePan() { this.pan = null; if (this.panEl) { this.panEl.classList.remove('show'); this.panEl.hidden = true; } if (this.annEl) this.annEl.classList.remove('away'); }
    renderPan() {
      if (!this.pan) return; const s = this.state, t = this.ctx.t, me = this.me(), nm = i => esc(this.ctx.name(i));
      if (!this.panEl) { this.panEl = document.createElement('div'); this.panEl.className = 'uno-board mn-pan cl-pan'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.panEl); this.panEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const chip = (act, c, on) => `<button class="cl-chip ${on ? 'on' : ''}" data-act="${act}" data-v="${c}">${this.cardIcon(c)}<span>${esc(this.cardName(c))}</span></button>`;
      let h = '';
      if (this.pan.kind === 'suggest') { const room = s.pos[me].room; h = `<h3>🔎 ${t('clSugHere', t('clRoom')[room])}</h3><p class="cl-lab">${t('clWho')}</p><div class="cl-chips">${SUS.map(c => chip('pickS', c, this.pick.s === c)).join('')}</div><p class="cl-lab">${t('clWhat')}</p><div class="cl-chips">${WEA.map(c => chip('pickW', c, this.pick.w === c)).join('')}</div><div class="tray-act"><button class="ta go" data-act="doSuggest" ${this.pick.s != null && this.pick.w != null ? '' : 'disabled'}>${t('clSuggest')}</button><button class="ta" data-act="notesFrom">📓 ${t('clNotes')}</button><button class="ta" data-act="nosuggest">${t('clNoSuggest')}</button></div>`; }
      else if (this.pan.kind === 'accuse') h = `<h3>⚖️ ${t('clAccQ')}</h3><p class="cl-lab">${t('clWho')}</p><div class="cl-chips">${SUS.map(c => chip('pickS', c, this.pick.s === c)).join('')}</div><p class="cl-lab">${t('clWhat')}</p><div class="cl-chips">${WEA.map(c => chip('pickW', c, this.pick.w === c)).join('')}</div><p class="cl-lab">${t('clWhere')}</p><div class="cl-chips">${ROOMS.map(c => chip('pickR', c, this.pick.r === c)).join('')}</div><div class="tray-act"><button class="ta go" data-act="doAccuse" ${this.pick.s != null && this.pick.w != null && this.pick.r != null ? '' : 'disabled'}>${t('clConfirm')}</button><button class="ta" data-act="notesFrom">📓 ${t('clNotes')}</button><button class="ta" data-act="close">${t('clCancel')}</button></div>`;
      else if (this.pan.kind === 'show') { const g = s.sug, has = s.hands[me].filter(c => g.cards.includes(c));
        /* which of these cards you have already shown, and to whom (the game keeps the record for you) */
        const shownTo = c => [...Array(s.n).keys()].filter(q => q !== me && s.seen[q].some(x => x.card === c && x.from === me));
        h = `<h3>🃏 ${t('clShowQ', nm(g.by), t('clSus')[g.cards[0]], t('clWea')[g.cards[1] - 6], t('clRoom')[g.cards[2] - 12])}</h3><p class="cl-help">${has.length > 1 ? t('clShowPick') : t('clShowOne')}</p>
          <div class="cl-showrow">${has.map(c => { const to = shownTo(c); return `<button class="cl-showc ${to.includes(g.by) ? 'again' : ''}" data-act="show" data-v="${c}">${this.cardImg(c, 'cl-acard')}<span>${to.length ? '👁 ' + esc(t('clShownTo', to.map(nm).join(', '))) : esc(t('clNotShown'))}</span></button>`; }).join('')}</div>
          <div class="tray-act"><button class="ta" data-act="notesFrom">📓 ${t('clNotes')}</button></div>`; }
      else if (this.pan.kind === 'notes') {
        const mineC = new Set(s.hands[me]), shown = new Map(s.seen[me].map(x => [x.card, x.from]));
        const row = c => { const own = mineC.has(c), from = shown.get(c), mark = own ? '✓' : from != null ? '✓' : this.notes[c] === 'x' ? '✗' : this.notes[c] === '?' ? '?' : ''; const showed = own ? [...Array(s.n).keys()].filter(q => q !== me && s.seen[q].some(x => x.card === c && x.from === me)).map(q => this.ctx.name(q)) : []; const who = own ? [t('clYourCards')].concat(showed.length ? ['👁 ' + showed.join(', ')] : []) : from != null ? ['🃏 ' + this.ctx.name(from)] : [];
          return `<button class="cl-nrow ${own || from != null ? 'known' : this.notes[c] === 'x' ? 'no' : this.notes[c] === '?' ? 'maybe' : ''}" data-act="${own || from != null ? 'x' : 'note'}" data-v="${c}">${this.cardIcon(c)}<span class="cl-nt"><span class="cl-nm">${esc(this.cardName(c))}</span>${who.map(w => `<em>${esc(w)}</em>`).join('')}</span><b>${mark}</b></button>`; };
        h = `<h3>📓 ${t('clNotes')}</h3><p class="cl-help">${t('clNoteHelp')}</p><div class="cl-notes"><div><p class="cl-lab">${t('clWho')}</p>${SUS.map(row).join('')}</div><div><p class="cl-lab">${t('clWhat')}</p>${WEA.map(row).join('')}</div><div><p class="cl-lab">${t('clWhere')}</p>${ROOMS.map(row).join('')}</div></div>${this.logHtml()}<div class="tray-act"><button class="ta" data-act="close">${t('clClose')}</button></div>`; }
      this.panEl.innerHTML = `<div class="uno-b-in mn-in">${h}</div>`; this.panEl.hidden = false; requestAnimationFrame(() => this.panEl && this.pan && this.panEl.classList.add('show'));
    }
    setTurn() { this.drawHL(); this.syncHud(); }
    buttons() { const root = this.pan && this.panEl && !this.panEl.hidden ? this.panEl : this.hudEl; return root ? [...root.querySelectorAll('button:not([disabled])')].filter(b => b.dataset.act !== 'x') : []; }
    hwCycle(d) { const L = this.destList(); if (L.length && !this.pan) { this.cur = ((this.cur < 0 ? -1 : this.cur) + d + L.length) % L.length; this.drawHL(); this.ctx.sfx('tick'); return; } const b = this.buttons(); if (!b.length) return; b.forEach(x => x.classList.remove('mn-focus')); this.bf = (((this.bf ?? -1) + d) % b.length + b.length) % b.length; b[this.bf].classList.add('mn-focus'); b[this.bf].scrollIntoView({ block: 'nearest' }); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.annResolve) return this.annDone(); if (this.revEl && this.revEl.classList.contains('show')) return this.revEl.classList.remove('show'); const L = this.destList(); if (L.length && !this.pan && this.cur >= 0) return this.go(L[this.cur]); const b = this.buttons(), f = b.find(x => x.classList.contains('mn-focus')) || b.find(x => x.classList.contains('go')) || b[0]; if (f) f.click(); }
    hwKey(k) { k = String(k).toLowerCase(); if (k === 'r') { const s = this.state; if (s && s.phase === 'start' && s.turn === this.me()) { this.act('roll'); return true; } } if (k === 'n') { this.act('notes'); return true; } if (k === 'escape' && this.pan) { this.closePan(); return true; } return false; }
    win() {}
    dispose() { this.annDone(); if (this.annEl) { this.annEl.remove(); this.annEl = null; } this.closePan(); if (this.panEl) { this.panEl.remove(); this.panEl = null; } if (this.revEl) { this.revEl.remove(); this.revEl = null; } document.body.style.cursor = ''; if (super.dispose) super.dispose(); }
    demo() { const s = rules.init({ n: 4, seed: 5 }); s.pos[0] = { room: 7 }; s.pos[2] = { room: 5 }; s.pos[3] = { cell: [16, 8] }; this.sync(s, null); }
  }

  GN.register({
    id: 'clue', min: 3, max: 6, soloMax: 5, theme: 'clue', aiPace: 500,
    seatColor: (s, seat) => SEATC[seat % 6],
    chip: (s, seat) => s ? (s.out[seat] ? '❌' : '🕵️') + ' 🃏 ' + s.hands[seat].length : '',
    myStatus: s => s.phase === 'show' ? 'clShowS' : 'clTurnS',
    overDelay: () => 5200,
    hero: () => { const g = new T.Group(); [0, 4, 5].forEach((k, i) => { const p = pawn(SEATC[k]); p.position.set((i - 1) * .4, 0, i === 1 ? .2 : 0); g.add(p); }); const w = weaponMesh(0); w.position.set(.55, 0, .25); w.scale.setScalar(1.5); g.add(w); return [g]; },
    ...rules, ai, View, _test: { MAP, DOORS, STARTS, ROOMCELLS, reach, knowledge, PASSAGE },
  });
})();
