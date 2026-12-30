/* Ticket to Ride (Alan R. Moon, Days of Wonder), the USA map, official rules for 2-5 players.
   110 train cards (12 of each of 8 colours + 14 locomotives), 30 destination tickets, 45 trains each.
   On a turn: draw 2 train cards (a face-up locomotive counts as both), claim one route by paying its length in one
   colour (locomotives are wild; grey routes take any one colour), or draw 3 tickets and keep at least 1.
   With 2-3 players only one track of a double route can be used. When anyone ends a turn with 2 trains or fewer,
   everyone gets one final turn. Score routes (1,2,4,7,10,15), add completed tickets and subtract unfinished ones;
   the longest continuous path earns 10 more. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { ttr: 'Ticket to Ride' }, tags: { ttr: 'Claim railway routes across North America' },
      rules: { ttr: [
        '<b>2 to 5 players.</b> Each has 45 trains. You start with 4 train cards and 3 destination tickets, of which you keep at least 2. Five train cards lie face up.',
        '<b>On your turn do one thing.</b> <b>Draw train cards:</b> take 2, from the face-up row or the deck. A face-up <b>locomotive</b> counts as both your draws (and you can\'t take one as your second card). <b>Claim a route:</b> play as many cards of the route\'s colour as it has spaces and put your trains on it. Locomotives are wild; a <b>grey</b> route takes any single colour. <b>Draw tickets:</b> take 3 destination tickets and keep at least 1.',
        '<b>Double routes:</b> one player can\'t claim both tracks between the same cities. In games of 2 or 3 players only one of the two tracks can be used at all.',
        '<b>Routes score</b> as soon as they are claimed: 1 space 1 point, 2 spaces 2, 3 spaces 4, 4 spaces 7, 5 spaces 10, 6 spaces 15. If three locomotives are ever face up at once, the five cards are replaced.',
        '<b>The end:</b> when a player finishes a turn with 2 trains or fewer, every player, including them, gets one final turn. Then each <b>completed ticket</b> (its two cities joined by a continuous line of your trains) adds its value, and each unfinished ticket subtracts it. The player with the <b>longest continuous path</b> scores 10 more. Most points wins; ties go to the most completed tickets.',
      ] },
      ctl: { ttr: [
        '<b>Phone:</b> tap a face-up card or the deck to draw. Tap a route on the map to choose it, then confirm (or use <b>Claim a route</b>). <b>Tickets</b> draws new tickets; <b>My tickets</b> shows yours on the map. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click the cards, and click a route on the map to claim it. Scroll to zoom.',
        '<b>rabbit r1:</b> scroll through the buttons (and the routes when claiming), press the side button to choose.',
      ] },
      tut: { ttr: [
        { t: 'Keep at least 2 of your destination tickets: they are the cities you want to join.', k: 'Keep at least 2 destination tickets.', r: 'Keep at least 2 tickets.' },
        { t: 'Draw train cards: tap face-up cards or the deck.', k: 'Click face-up cards or the deck to draw.', r: 'Scroll to a card and press.' },
        { t: 'With enough cards of a colour, tap Claim and pick a route of that colour.', k: 'Click Claim and pick a route.', r: 'Claim a route when you can.' },
      ] },
      trCol: { red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', blue: 'Blue', pink: 'Pink', white: 'White', black: 'Black', loco: 'Locomotive', gray: 'Grey' },
      trDeck: 'Deck', trClaim: 'Claim a route', trTickets: 'Draw tickets', trMine: 'My tickets', trClose: 'Close', trKeep: k => `Keep ${k}`, trKeepQ: k => `Choose the tickets to keep (at least ${k}).`, trPayQ: 'Pay with which colour?', trCancel: 'Cancel',
      trTurn: 'Draw cards, tap a route on the map to claim it, or draw tickets.', trSecond: 'Draw your second card (not a face-up locomotive).', trPick: 'Tap a route on the map you can pay for.', trWait: n => `${n}'s turn`, trLast: 'Final round: everyone gets one last turn!', trDone: 'done', trPts: k => `${k} pts`, trTrains: 'trains',
      trDrew: (n, c) => Y(n) ? `You take ${c}` : `${n} takes ${c}`, trDrewDeck: n => Y(n) ? 'You draw from the deck' : `${n} draws from the deck`, trClaimed: (n, a, b, k) => Y(n) ? `You claim ${a}–${b}: +${k}` : `${n} claims ${a}–${b}: +${k}`, trTook: (n, k) => Y(n) ? `You keep ${k} ticket${k > 1 ? 's' : ''}` : `${n} keeps ${k} ticket${k > 1 ? 's' : ''}`, trReshuffle: 'Three locomotives! The face-up cards are replaced', trLastTrig: n => `${n} has 2 trains or fewer: final round!`,
      trFinal: 'Final scoring', trLongest: n => `Longest path: ${n} +10`, trTicketOK: (n, a, b, k) => `${n}: ${a}–${b} +${k}`, trTicketNo: (n, a, b, k) => `${n}: ${a}–${b} −${k}`, trTurnS: 'Your turn', trTicketS: 'Choose tickets', trPickTap: 'Tap a route on the map to choose it, then tap it again or press Claim it.', trPickHold: 'Press and hold a glowing route until the ring fills to claim it.', trStyleTap: 'Tap + confirm', trStyleHold: 'Press and hold', trClaimIt: 'Claim it', trKeepTag: 'KEEP', trReturnTag: 'Return', trTaken: n => `${n} already has that route`, trClosed: 'That track is closed (only one of a double route can be used in this game)', trNoTrains: 'Not enough trains left for that route', trNeed: (k, c) => `You need ${k} ${c} cards (locomotives count) for that route`,
    });
    add('es', {
      names: { ttr: 'Aventureros al Tren' }, tags: { ttr: 'Conquista rutas de tren por Norteamérica' },
      rules: { ttr: [
        '<b>De 2 a 5 jugadores.</b> Cada uno tiene 45 trenes. Empiezas con 4 cartas de vagón y 3 billetes de destino, de los que te quedas al menos 2. Cinco cartas de vagón están boca arriba.',
        '<b>En tu turno haz una cosa.</b> <b>Robar cartas de vagón:</b> toma 2, de las boca arriba o del mazo. Una <b>locomotora</b> boca arriba cuenta como tus dos robos (y no puedes tomarla como segunda carta). <b>Conquistar una ruta:</b> juega tantas cartas del color de la ruta como espacios tenga y pon tus trenes. Las locomotoras son comodines; una ruta <b>gris</b> admite cualquier color único. <b>Robar billetes:</b> toma 3 billetes de destino y quédate al menos 1.',
        '<b>Rutas dobles:</b> un jugador no puede conquistar las dos vías entre las mismas ciudades. En partidas de 2 o 3 jugadores solo se puede usar una de las dos vías.',
        '<b>Las rutas puntúan</b> al conquistarlas: 1 espacio 1 punto, 2 espacios 2, 3 espacios 4, 4 espacios 7, 5 espacios 10, 6 espacios 15. Si alguna vez hay tres locomotoras boca arriba, se cambian las cinco cartas.',
        '<b>El final:</b> cuando un jugador termina su turno con 2 trenes o menos, todos, incluido él, juegan un último turno. Entonces cada <b>billete completado</b> (sus dos ciudades unidas por una línea continua de tus trenes) suma su valor y cada billete sin completar lo resta. Quien tenga el <b>camino continuo más largo</b> suma 10. Gana quien tenga más puntos; en caso de empate, quien completó más billetes.',
      ] },
      ctl: { ttr: [
        '<b>Teléfono:</b> toca una carta boca arriba o el mazo para robar. Toca una ruta del mapa para elegirla y confirma (o usa <b>Conquistar ruta</b>). <b>Billetes</b> roba billetes nuevos; <b>Mis billetes</b> muestra los tuyos en el mapa. Pellizca para acercar y arrastra para mirar.',
        '<b>Computadora:</b> haz clic en las cartas y las rutas. Usa la rueda para acercar.',
        '<b>rabbit r1:</b> gira para recorrer los botones (y las rutas al conquistar) y pulsa el botón lateral para elegir.',
      ] },
      tut: { ttr: [
        { t: 'Quédate al menos 2 billetes de destino: son las ciudades que quieres unir.', k: 'Quédate al menos 2 billetes de destino.', r: 'Quédate al menos 2 billetes.' },
        { t: 'Roba cartas de vagón: toca cartas boca arriba o el mazo.', k: 'Haz clic en cartas boca arriba o en el mazo para robar.', r: 'Gira hasta una carta y pulsa.' },
        { t: 'Con suficientes cartas de un color, toca Conquistar y elige una ruta de ese color.', k: 'Haz clic en Conquistar y elige una ruta.', r: 'Conquista una ruta cuando puedas.' },
      ] },
      trCol: { red: 'Rojo', orange: 'Naranja', yellow: 'Amarillo', green: 'Verde', blue: 'Azul', pink: 'Rosa', white: 'Blanco', black: 'Negro', loco: 'Locomotora', gray: 'Gris' },
      trDeck: 'Mazo', trClaim: 'Conquistar ruta', trTickets: 'Robar billetes', trMine: 'Mis billetes', trClose: 'Cerrar', trKeep: k => `Quedarme ${k}`, trKeepQ: k => `Elige los billetes que te quedas (al menos ${k}).`, trPayQ: '¿Con qué color pagas?', trCancel: 'Cancelar',
      trTurn: 'Roba cartas, toca una ruta del mapa para conquistarla o roba billetes.', trSecond: 'Roba tu segunda carta (no una locomotora boca arriba).', trPick: 'Toca una ruta del mapa que puedas pagar.', trWait: n => `Turno de ${n}`, trLast: '¡Última ronda: todos juegan un último turno!', trDone: 'hecho', trPts: k => `${k} ptos`, trTrains: 'trenes',
      trDrew: (n, c) => TU(n) ? `Tomas ${c}` : `${n} toma ${c}`, trDrewDeck: n => TU(n) ? 'Robas del mazo' : `${n} roba del mazo`, trClaimed: (n, a, b, k) => TU(n) ? `Conquistas ${a}–${b}: +${k}` : `${n} conquista ${a}–${b}: +${k}`, trTook: (n, k) => TU(n) ? `Te quedas ${k} billete${k > 1 ? 's' : ''}` : `${n} se queda ${k} billete${k > 1 ? 's' : ''}`, trReshuffle: '¡Tres locomotoras! Se cambian las cartas boca arriba', trLastTrig: n => `${n} tiene 2 trenes o menos: ¡última ronda!`,
      trFinal: 'Puntuación final', trLongest: n => `Camino más largo: ${n} +10`, trTicketOK: (n, a, b, k) => `${n}: ${a}–${b} +${k}`, trTicketNo: (n, a, b, k) => `${n}: ${a}–${b} −${k}`, trTurnS: 'Tu turno', trTicketS: 'Elige billetes', trPickTap: 'Toca una ruta iluminada para elegirla y vuelve a tocarla o pulsa Conquistar.', trPickHold: 'Mantén pulsada una ruta iluminada hasta que se llene el anillo para conquistarla.', trStyleTap: 'Tocar + confirmar', trStyleHold: 'Mantener pulsado', trClaimIt: 'Conquistar', trKeepTag: 'ME LO QUEDO', trReturnTag: 'Devolver', trTaken: n => `${n} ya tiene esa ruta`, trClosed: 'Esa vía está cerrada (en esta partida solo se usa una de las rutas dobles)', trNoTrains: 'No te quedan trenes suficientes para esa ruta', trNeed: (k, c) => `Necesitas ${k} cartas de color ${c} (las locomotoras cuentan) para esa ruta`,
    });
  })();

  /* ---------------- the USA map ---------------- */
  const CITY = { Vancouver: [-123.1, 49.3], Seattle: [-122.3, 47.6], Portland: [-122.7, 45.5], 'San Francisco': [-122.4, 37.8], 'Los Angeles': [-118.2, 34.05], Calgary: [-114.1, 51.05], Helena: [-112.0, 46.6], 'Salt Lake City': [-111.9, 40.76], 'Las Vegas': [-115.1, 36.2], Phoenix: [-112.1, 33.45], Winnipeg: [-97.1, 49.9], Duluth: [-92.1, 46.8], Omaha: [-95.9, 41.26], Denver: [-104.99, 39.74], 'Santa Fe': [-105.9, 35.7], 'El Paso': [-106.5, 31.8], 'Kansas City': [-94.6, 39.1], 'Oklahoma City': [-97.5, 35.5], Dallas: [-96.8, 32.8], Houston: [-95.4, 29.8], 'Sault St. Marie': [-84.3, 46.5], Chicago: [-87.6, 41.9], 'Saint Louis': [-90.2, 38.6], 'Little Rock': [-92.3, 34.7], 'New Orleans': [-90.1, 29.95], Toronto: [-79.4, 43.7], Pittsburgh: [-80.0, 40.44], Nashville: [-86.8, 36.2], Atlanta: [-84.4, 33.75], 'Montréal': [-73.6, 45.5], Boston: [-71.06, 42.36], 'New York': [-74.0, 40.7], Washington: [-77.0, 38.9], Raleigh: [-78.6, 35.8], Charleston: [-79.9, 32.8], Miami: [-80.2, 25.8] };
  /* lon/lat onto the board, with the crowded east spread out as on the printed map */
  const proj = (lon, lat) => ({ x: (lon < -95 ? (lon + 123.5) * .235 : (28.5 * .235) + (lon + 95) * .33) - 7.3, z: (50 - lat) * .36 - 4.4 });
  const CP = {}; for (const c in CITY) CP[c] = proj(...CITY[c]);
  const R = (a, b, len, col, dbl) => ({ a, b, len, col, dbl });
  const ROUTE_LIST = [
    ['Vancouver', 'Seattle', 1, 'gray', 'gray'], ['Seattle', 'Portland', 1, 'gray', 'gray'], ['Vancouver', 'Calgary', 3, 'gray'], ['Seattle', 'Calgary', 4, 'gray'], ['Seattle', 'Helena', 6, 'yellow'],
    ['Portland', 'San Francisco', 5, 'green', 'pink'], ['Portland', 'Salt Lake City', 6, 'blue'], ['Calgary', 'Helena', 4, 'gray'], ['Calgary', 'Winnipeg', 6, 'white'], ['Helena', 'Winnipeg', 4, 'blue'],
    ['Helena', 'Duluth', 6, 'orange'], ['Helena', 'Omaha', 5, 'red'], ['Helena', 'Denver', 4, 'green'], ['Helena', 'Salt Lake City', 3, 'pink'], ['San Francisco', 'Salt Lake City', 5, 'orange', 'white'],
    ['San Francisco', 'Los Angeles', 3, 'yellow', 'pink'], ['Los Angeles', 'Las Vegas', 2, 'gray'], ['Los Angeles', 'Phoenix', 3, 'gray'], ['Los Angeles', 'El Paso', 6, 'black'], ['Las Vegas', 'Salt Lake City', 3, 'orange'],
    ['Salt Lake City', 'Denver', 3, 'red', 'yellow'], ['Phoenix', 'Denver', 5, 'white'], ['Phoenix', 'Santa Fe', 3, 'gray'], ['Phoenix', 'El Paso', 3, 'gray'], ['Denver', 'Santa Fe', 2, 'gray'],
    ['Denver', 'Kansas City', 4, 'black', 'orange'], ['Denver', 'Omaha', 4, 'pink'], ['Denver', 'Oklahoma City', 4, 'red'], ['Santa Fe', 'El Paso', 2, 'gray'], ['Santa Fe', 'Oklahoma City', 3, 'blue'],
    ['El Paso', 'Oklahoma City', 5, 'yellow'], ['El Paso', 'Dallas', 4, 'red'], ['El Paso', 'Houston', 6, 'green'], ['Winnipeg', 'Duluth', 4, 'black'], ['Winnipeg', 'Sault St. Marie', 6, 'gray'],
    ['Duluth', 'Sault St. Marie', 3, 'gray'], ['Duluth', 'Toronto', 6, 'pink'], ['Duluth', 'Chicago', 3, 'red'], ['Duluth', 'Omaha', 2, 'gray', 'gray'], ['Omaha', 'Chicago', 4, 'blue'],
    ['Omaha', 'Kansas City', 1, 'gray', 'gray'], ['Kansas City', 'Saint Louis', 2, 'blue', 'pink'], ['Kansas City', 'Oklahoma City', 2, 'gray', 'gray'], ['Oklahoma City', 'Dallas', 2, 'gray', 'gray'], ['Oklahoma City', 'Little Rock', 2, 'gray'],
    ['Dallas', 'Little Rock', 2, 'gray'], ['Dallas', 'Houston', 1, 'gray', 'gray'], ['Houston', 'New Orleans', 2, 'gray'], ['Little Rock', 'Saint Louis', 2, 'gray'], ['Little Rock', 'Nashville', 3, 'white'],
    ['Little Rock', 'New Orleans', 3, 'green'], ['New Orleans', 'Atlanta', 4, 'yellow', 'orange'], ['New Orleans', 'Miami', 6, 'red'], ['Saint Louis', 'Chicago', 2, 'green', 'white'], ['Saint Louis', 'Pittsburgh', 5, 'green'],
    ['Saint Louis', 'Nashville', 2, 'gray'], ['Chicago', 'Pittsburgh', 3, 'orange', 'black'], ['Chicago', 'Toronto', 4, 'white'], ['Sault St. Marie', 'Toronto', 2, 'gray'], ['Sault St. Marie', 'Montréal', 5, 'black'],
    ['Toronto', 'Montréal', 3, 'gray'], ['Toronto', 'Pittsburgh', 2, 'gray'], ['Montréal', 'Boston', 2, 'gray', 'gray'], ['Montréal', 'New York', 3, 'blue'], ['Boston', 'New York', 2, 'yellow', 'red'],
    ['New York', 'Pittsburgh', 2, 'white', 'green'], ['New York', 'Washington', 2, 'orange', 'black'], ['Pittsburgh', 'Washington', 2, 'gray'], ['Pittsburgh', 'Nashville', 4, 'yellow'], ['Pittsburgh', 'Raleigh', 2, 'gray'],
    ['Washington', 'Raleigh', 2, 'gray', 'gray'], ['Nashville', 'Raleigh', 3, 'black'], ['Nashville', 'Atlanta', 1, 'gray'], ['Raleigh', 'Atlanta', 2, 'gray', 'gray'], ['Raleigh', 'Charleston', 2, 'gray'],
    ['Atlanta', 'Charleston', 2, 'gray'], ['Atlanta', 'Miami', 5, 'blue'], ['Charleston', 'Miami', 4, 'pink'],
  ];
  const ROUTES = []; ROUTE_LIST.forEach(([a, b, len, c1, c2]) => { if (c2) { const i = ROUTES.length; ROUTES.push({ a, b, len, col: c1, twin: i + 1, side: -1 }, { a, b, len, col: c2, twin: i, side: 1 }); } else ROUTES.push({ a, b, len, col: c1, twin: -1, side: 0 }); });
  const TICKETS = [['Denver', 'El Paso', 4], ['Kansas City', 'Houston', 5], ['New York', 'Atlanta', 6], ['Calgary', 'Salt Lake City', 7], ['Chicago', 'New Orleans', 7], ['Duluth', 'Houston', 8], ['Helena', 'Los Angeles', 8], ['Sault St. Marie', 'Nashville', 8], ['Montréal', 'Atlanta', 9], ['Chicago', 'Santa Fe', 9], ['Seattle', 'Los Angeles', 9], ['Sault St. Marie', 'Oklahoma City', 9], ['Duluth', 'El Paso', 10], ['Toronto', 'Miami', 10], ['Dallas', 'New York', 11], ['Denver', 'Pittsburgh', 11], ['Winnipeg', 'Little Rock', 11], ['Portland', 'Phoenix', 11], ['Boston', 'Miami', 12], ['Winnipeg', 'Houston', 12], ['Montréal', 'New Orleans', 13], ['Vancouver', 'Santa Fe', 13], ['Calgary', 'Phoenix', 13], ['Los Angeles', 'Chicago', 16], ['San Francisco', 'Atlanta', 17], ['Portland', 'Nashville', 17], ['Los Angeles', 'Miami', 20], ['Vancouver', 'Montréal', 20], ['Los Angeles', 'New York', 21], ['Seattle', 'New York', 22]];
  const COLS = ['red', 'orange', 'yellow', 'green', 'blue', 'pink', 'white', 'black'];
  const SCORE = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 10, 6: 15 };

  /* ---------------- rules ---------------- */
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const ev = (s, o) => s.last.ev.push(o);
  function drawCard(s) { if (!s.deck.length) { s.deck = shuffle(s, s.discard); s.discard = []; ev(s, { t: 'shuffle' }); } return s.deck.pop(); }
  function refillMarket(s) {
    for (let i = 0; i < 5; i++) if (s.market[i] == null && (s.deck.length || s.discard.length)) s.market[i] = drawCard(s) ?? null;
    let guard = 0; while (s.market.filter(c => c === 'loco').length >= 3 && guard++ < 5 && (s.deck.length + s.discard.length) >= 5) { s.discard.push(...s.market.filter(c => c != null)); s.market = [null, null, null, null, null]; ev(s, { t: 'reshuffle' }); for (let i = 0; i < 5; i++) s.market[i] = drawCard(s) ?? null; }
  }
  /* can this route be claimed by this player right now? */
  function routeOpen(s, ri, seat) {
    const r = ROUTES[ri]; if (s.owner[ri] != null) return false;
    if (r.twin >= 0) { const o = s.owner[r.twin]; if (o === seat) return false; if (o != null && s.n <= 3) return false; }
    return true;
  }
  /* the ways a player could pay for a route: [{col, n (coloured), loco}] */
  function payOptions(s, ri, seat) {
    const r = ROUTES[ri], h = s.hands[seat], out = [];
    if (s.trains[seat] < r.len) return out;
    const cols = r.col === 'gray' ? COLS : [r.col];
    for (const c of cols) { const have = h[c] || 0, loco = h.loco || 0; if (have + loco >= r.len) { const use = Math.min(have, r.len); out.push({ col: c, n: use, loco: r.len - use }); } }
    if (r.col === 'gray' && (h.loco || 0) >= r.len) out.push({ col: 'loco', n: 0, loco: r.len });
    return out;
  }
  function connected(s, seat, a, b) {
    const adj = {}; ROUTES.forEach((r, i) => { if (s.owner[i] === seat) { (adj[r.a] = adj[r.a] || []).push(r.b); (adj[r.b] = adj[r.b] || []).push(r.a); } });
    const seen = new Set([a]), q = [a]; while (q.length) { const c = q.shift(); if (c === b) return true; for (const n of adj[c] || []) if (!seen.has(n)) { seen.add(n); q.push(n); } } return false;
  }
  function longestPath(s, seat) {
    const mine = ROUTES.map((r, i) => i).filter(i => s.owner[i] === seat); let best = 0; const adj = {};
    mine.forEach(i => { const r = ROUTES[i]; (adj[r.a] = adj[r.a] || []).push(i); (adj[r.b] = adj[r.b] || []).push(i); });
    const dfs = (c, used, len) => { if (len > best) best = len; for (const i of adj[c] || []) if (!used.has(i)) { used.add(i); const r = ROUTES[i]; dfs(r.a === c ? r.b : r.a, used, len + r.len); used.delete(i); } };
    for (const c in adj) dfs(c, new Set(), 0); return best;
  }
  function finish(s) {
    const tk = s.tickets.map((ts, p) => ts.map(t => ({ t, ok: connected(s, p, TICKETS[t][0], TICKETS[t][1]) })));
    const lp = [...Array(s.n).keys()].map(p => longestPath(s, p)), best = Math.max(...lp);
    const final = s.score.slice(), done = Array(s.n).fill(0);
    tk.forEach((list, p) => list.forEach(({ t, ok }) => { final[p] += ok ? TICKETS[t][2] : -TICKETS[t][2]; if (ok) done[p]++; }));
    const lw = lp.map((l, p) => l === best && best > 0 ? p : -1).filter(p => p >= 0); lw.forEach(p => { final[p] += 10; });
    const top = Math.max(...final); let win = final.map((v, p) => v === top ? p : -1).filter(p => p >= 0);
    if (win.length > 1) { const md = Math.max(...win.map(p => done[p])); win = win.filter(p => done[p] === md); if (win.length > 1 && win.some(p => lw.includes(p))) win = win.filter(p => lw.includes(p)); }
    s.res = { winners: win, final, tickets: tk, longest: lw, lp, routePts: s.score.slice() }; s.phase = 'over'; ev(s, { t: 'final' });
  }
  function endTurn(s) {
    const p = s.turn; s.drawn = 0;
    if (s.lastTurns != null) { s.lastTurns--; if (s.lastTurns <= 0) { finish(s); return; } }
    else if (s.trains[p] <= 2) { s.lastTurns = s.n; ev(s, { t: 'lastround', seat: p }); }
    s.turn = (s.turn + 1) % s.n; s.phase = 'turn'; s.turns++;
  }
  const rules = {
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, deck: [], discard: [], market: [null, null, null, null, null], hands: [], tickets: [], offer: [], tdeck: [], owner: {}, score: Array(n).fill(0), trains: Array(n).fill(45), turn: first % n, phase: 'setup', setupLeft: [], drawn: 0, lastTurns: null, turns: 0, last: { ev: [] }, res: null, mv: 0 };
      for (const c of COLS) for (let i = 0; i < 12; i++) s.deck.push(c); for (let i = 0; i < 14; i++) s.deck.push('loco'); shuffle(s, s.deck);
      s.tdeck = shuffle(s, [...Array(TICKETS.length).keys()]);
      for (let p = 0; p < n; p++) { const h = {}; COLS.concat('loco').forEach(c => { h[c] = 0; }); for (let i = 0; i < 4; i++) h[s.deck.pop()]++; s.hands.push(h); s.tickets.push([]); s.offer.push([s.tdeck.pop(), s.tdeck.pop(), s.tdeck.pop()]); }
      refillMarket(s); s.setupLeft = [...Array(n).keys()];
      return s;
    },
    turn(s) { if (s.res) return -1; if (s.phase === 'setup') return -3; return s.turn; },
    legal(s) { const seat = rules.turn(s) === -3 ? s.setupLeft[0] : rules.turn(s); if (seat == null || seat < 0) return []; const m = ai(s, seat, 'normal', () => .5); if (!m) return []; delete m.wait; return [m]; },
    apply(s0, m, seat) {
      if (!m || s0.res) return s0; const s = GN.clone(s0); s.mv++; s.last = { t: m.t, seat, ev: [] };
      const mine = s.phase !== 'setup' && seat === s.turn;
      const ok = (() => {
        if (m.t === 'keep') {
          const offer = s.offer[seat], keep = (m.keep || []).filter(t => offer.includes(t)), min = s.phase === 'setup' ? 2 : 1;
          if (!offer.length || new Set(keep).size !== keep.length || keep.length < min) return false;
          if (s.phase !== 'setup' && (!mine || s.phase !== 'tickets')) return false;
          if (s.phase === 'setup' && !s.setupLeft.includes(seat)) return false;
          s.tickets[seat].push(...keep); s.tdeck.unshift(...offer.filter(t => !keep.includes(t))); s.offer[seat] = []; ev(s, { t: 'keep', seat, k: keep.length });
          if (s.phase === 'setup') { s.setupLeft = s.setupLeft.filter(p => p !== seat); if (!s.setupLeft.length) s.phase = 'turn'; } else endTurn(s);
          return true;
        }
        if (!mine) return false;
        if (m.t === 'draw') {
          if (s.phase !== 'turn') return false;
          if (m.i === -1) { if (!s.deck.length && !s.discard.length) return false; const c = drawCard(s); if (c == null) return false; s.hands[seat][c]++; ev(s, { t: 'drawDeck', seat, c }); s.drawn++; }
          else { const c = s.market[m.i]; if (c == null) return false; if (c === 'loco' && s.drawn === 1) return false; s.hands[seat][c]++; s.market[m.i] = null; ev(s, { t: 'draw', seat, c, i: m.i }); refillMarket(s); s.drawn += c === 'loco' ? 2 : 1; }
          const canMore = s.deck.length + s.discard.length > 0 || s.market.some(c => c != null && c !== 'loco');
          if (s.drawn >= 2 || !canMore) endTurn(s);
          return true;
        }
        if (m.t === 'claim') {
          if (s.phase !== 'turn' || s.drawn || !routeOpen(s, m.r, seat)) return false; const r = ROUTES[m.r], opt = payOptions(s, m.r, seat).find(o => o.col === m.col); if (!opt) return false;
          if (opt.col !== 'loco') s.hands[seat][opt.col] -= opt.n; s.hands[seat].loco -= opt.loco; for (let i = 0; i < opt.n; i++) s.discard.push(opt.col); for (let i = 0; i < opt.loco; i++) s.discard.push('loco');
          s.owner[m.r] = seat; s.trains[seat] -= r.len; s.score[seat] += SCORE[r.len]; ev(s, { t: 'claim', seat, r: m.r, pts: SCORE[r.len] });
          refillMarket(s); endTurn(s); return true;
        }
        if (m.t === 'pass') { /* only when nothing at all can be done: no cards to draw, no route to pay for, no tickets */ if (s.phase !== 'turn' || s.deck.length + s.discard.length > 0 || s.market.some(c => c != null && (c !== 'loco' || !s.drawn)) || ROUTES.some((r, i) => routeOpen(s, i, seat) && payOptions(s, i, seat).length && !s.drawn) || (s.tdeck.length && !s.drawn)) return false; ev(s, { t: 'pass', seat }); endTurn(s); return true; }
        if (m.t === 'tickets') { if (s.phase !== 'turn' || s.drawn || !s.tdeck.length) return false; s.offer[seat] = []; for (let i = 0; i < 3 && s.tdeck.length; i++) s.offer[seat].push(s.tdeck.pop()); s.phase = 'tickets'; ev(s, { t: 'drawTickets', seat }); return true; }
        return false;
      })();
      return ok ? s : s0;
    },
    result: s => s.res,
  };

  /* ---------------- computer: plan routes for its tickets, collect those colours ---------------- */
  function planPath(s, seat, a, b) {
    /* cheapest path by trains still needed, over routes that are mine (cost 0) or open */
    const dist = { [a]: 0 }, via = {}, done = new Set(), q = [a];
    while (q.length) { q.sort((x, y) => dist[x] - dist[y]); const c = q.shift(); if (done.has(c)) continue; done.add(c); if (c === b) break;
      ROUTES.forEach((r, i) => { if (r.a !== c && r.b !== c) return; const o = r.a === c ? r.b : r.a; const own = s.owner[i] === seat; if (!own && !routeOpen(s, i, seat)) return; const w = own ? 0 : r.len + .3; if (dist[o] == null || dist[c] + w < dist[o]) { dist[o] = dist[c] + w; via[o] = i; q.push(o); } }); }
    if (dist[b] == null) return null; const path = []; let c = b; while (c !== a) { const i = via[c]; path.push(i); const r = ROUTES[i]; c = r.a === c ? r.b : r.a; } return { cost: dist[b], routes: path.filter(i => s.owner[i] !== seat) };
  }
  function wanted(s, seat) { const want = new Map(); for (const t of s.tickets[seat]) { const [a, b] = TICKETS[t]; if (connected(s, seat, a, b)) continue; const p = planPath(s, seat, a, b); if (!p) continue; for (const i of p.routes) want.set(i, (want.get(i) || 0) + TICKETS[t][2]); } return want; }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res) return null; const wait = 500 + rand() * 450;
    if (s.phase === 'setup' || (s.phase === 'tickets' && s.turn === seat)) {
      if (!s.offer[seat] || !s.offer[seat].length) return null; const min = s.phase === 'setup' ? 2 : 1;
      const sc = s.offer[seat].map(t => { const p = planPath(s, seat, TICKETS[t][0], TICKETS[t][1]); return { t, v: p ? TICKETS[t][2] - p.cost * .55 + (rand() - .5) * (level === 'easy' ? 8 : 2) : -99 }; }).sort((a, b) => b.v - a.v);
      const keep = sc.filter((x, i) => i < min || (x.v > 5 && level === 'hard' && s.trains[seat] > 32) || (x.v > 7 && level === 'normal' && s.trains[seat] > 36)).map(x => x.t);
      return { t: 'keep', keep, wait: wait + 300 };
    }
    if (s.phase !== 'turn' || s.turn !== seat) return null;
    const want = wanted(s, seat), h = s.hands[seat];
    /* claim the most valuable wanted route we can pay for; near the end, any long route */
    if (!s.drawn) {
      let best = null, bv = 0;
      ROUTES.forEach((r, i) => { if (!routeOpen(s, i, seat)) return; const opts = payOptions(s, i, seat); if (!opts.length) return; let v = (want.get(i) || 0) * 2 + SCORE[r.len] * (want.size ? .4 : 1.2); if (!want.has(i) && want.size && s.trains[seat] > 12) v *= .3; if (level === 'easy') v += rand() * 6; if (v > bv) { bv = v; const opt = opts.sort((a, b) => a.loco - b.loco || (h[b.col] || 0) - (h[a.col] || 0))[0]; best = { t: 'claim', r: i, col: opt.col, wait }; } });
      if (best && (want.has(best.r) || !want.size || s.lastTurns != null || s.trains[seat] < 12 || (bv > 8 && level !== 'hard'))) return best;
      if (!want.size && s.tdeck.length && s.trains[seat] > (level === 'hard' ? 24 : 30) && level !== 'easy' && rand() < .6) return { t: 'tickets', wait };
    }
    /* draw the colours our wanted routes need */
    const needCol = new Map(); for (const [i, v] of want) { const r = ROUTES[i]; if (r.col !== 'gray') needCol.set(r.col, (needCol.get(r.col) || 0) + v); }
    let pick = -1, pv = 0; s.market.forEach((c, i) => { if (c == null) return; if (c === 'loco') { if (s.drawn === 0 && level === 'hard') { if (2.5 > pv) { pv = 2.5; pick = i; } } return; } const v = (needCol.get(c) || 0) / 10 + (want.size ? 0 : .1); if (v > pv) { pv = v; pick = i; } });
    if (pick >= 0 && pv > .3) return { t: 'draw', i: pick, wait: wait * .7 };
    if (s.deck.length + s.discard.length > 0) return { t: 'draw', i: -1, wait: wait * .7 };
    const any = s.market.findIndex(c => c != null && (c !== 'loco' || s.drawn === 0)); if (any >= 0) return { t: 'draw', i: any, wait };
    /* nothing to draw: claim anything at all */
    for (let i = 0; i < ROUTES.length; i++) if (routeOpen(s, i, seat)) { const o = payOptions(s, i, seat); if (o.length) return { t: 'claim', r: i, col: o[0].col, wait }; }
    if (s.tdeck.length && !s.drawn) return { t: 'tickets', wait };
    return { t: 'pass', wait };
  }
  /* ---------------- 3D: a parchment map of North America with tracks, cities and little trains ---------------- */
  const SEATC = ['#d9312b', '#2b6fd6', '#2fa84f', '#f2c21e', '#2a2a30'];
  const CARDC = { red: '#d9312b', orange: '#f08a1e', yellow: '#f4d02a', green: '#3aa84a', blue: '#2b6fd6', pink: '#e45aa8', white: '#f4f4ee', black: '#2a2a2e', loco: '#9b59b6', gray: '#a9a9a9' };
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MW = 16, MH = 10.4, MX = -.2, MZ = -.4; /* board size and centre in board units */
  const COAST = [[-124.7, 51.5], [-124.7, 49.5], [-124.5, 46], [-124.2, 43], [-124.3, 40.5], [-123, 38], [-121.9, 36.6], [-120.6, 34.6], [-117.1, 32.6], [-114.8, 32.5], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 25.9], [-97.3, 27.7], [-95, 29.2], [-93.8, 29.7], [-91, 29.2], [-89.5, 29.2], [-89.1, 30.3], [-87.5, 30.3], [-85.4, 29.7], [-84, 30], [-82.7, 28], [-82.2, 26.5], [-81.1, 25.1], [-80.4, 25.2], [-80.1, 26.8], [-80.6, 28.4], [-81.4, 30.7], [-80.9, 32.1], [-79.2, 33.2], [-77.9, 34], [-75.5, 35.2], [-76, 36.9], [-75.9, 38.3], [-74.9, 38.9], [-74, 40.4], [-72, 41], [-70.5, 41.6], [-70, 41.8], [-70.6, 42.6], [-70.7, 43.1], [-69, 44], [-67, 44.8], [-66.9, 45.3], [-64.5, 46.5], [-63, 47.5], [-63, 51.5]];
  const LAKES = [[[-92.1, 46.8], [-90, 47.6], [-87, 48.8], [-85, 47.8], [-84.5, 46.6], [-87, 46.5], [-90, 46.6]], [[-87.8, 42], [-87.6, 44], [-86.2, 46], [-85.2, 45.3], [-86.4, 43.5], [-86.6, 42]], [[-84.5, 45.8], [-81.5, 46], [-80, 45], [-81.6, 43.3], [-82.5, 43], [-83.5, 44]], [[-83.4, 41.7], [-81, 42.7], [-79, 42.9], [-79.6, 42.3], [-81.6, 41.5]], [[-79.8, 43.3], [-77, 44.1], [-76.2, 43.5], [-77.6, 43.25]]];
  const toTex = (x, z, W, H) => [(x - (MX - MW / 2)) / MW * W, (z - (MZ - MH / 2)) / MH * H];
  function mapTex() {
    return E.tex.canvas('trmap', 2048, 1332, (c, W, H) => {
      const sea = c.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#9cc4d4'); sea.addColorStop(1, '#84b2c6'); c.fillStyle = sea; c.fillRect(0, 0, W, H);
      const path = pts => { c.beginPath(); pts.forEach(([lon, lat], i) => { const p = proj(lon, lat), [x, y] = toTex(p.x, p.z, W, H); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); };
      /* land: parchment with a soft edge */
      c.save(); path(COAST); c.shadowColor = 'rgba(40,60,70,.5)'; c.shadowBlur = 30; const land = c.createRadialGradient(W * .5, H * .45, 100, W * .5, H * .5, W * .7); land.addColorStop(0, '#f3e6c4'); land.addColorStop(1, '#dcc89a'); c.fillStyle = land; c.fill(); c.restore();
      c.save(); path(COAST); c.clip(); let seed = 9; const Rn = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${Rn() < .5 ? '120,90,50' : '255,250,230'},${.04 + Rn() * .06})`; c.fillRect(Rn() * W, Rn() * H, 2 + Rn() * 3, 2 + Rn() * 3); }
      /* the Rockies and the Appalachians as soft hatched ridges */
      const ridge = (lon0, lat0, lon1, lat1, n) => { for (let k = 0; k < n; k++) { const t = k / n, p = proj(lon0 + (lon1 - lon0) * t + (Rn() - .5) * 2, lat0 + (lat1 - lat0) * t + (Rn() - .5) * 2), [x, y] = toTex(p.x, p.z, W, H); c.fillStyle = 'rgba(140,110,70,.35)'; c.beginPath(); c.moveTo(x - 14, y + 8); c.lineTo(x, y - 12); c.lineTo(x + 14, y + 8); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x - 4, y - 5); c.lineTo(x, y - 12); c.lineTo(x + 4, y - 5); c.closePath(); c.fill(); } };
      ridge(-117, 51, -107, 33, 70); ridge(-112, 49, -104, 36, 40); ridge(-84, 35, -77, 41, 30);
      c.restore();
      c.strokeStyle = '#5f7f8a'; c.lineWidth = 4; path(COAST); c.stroke();
      for (const L of LAKES) { path(L); c.fillStyle = '#93bccd'; c.fill(); c.strokeStyle = '#5f7f8a'; c.lineWidth = 2.5; c.stroke(); }
      /* a compass rose and a border */
      c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, H - 28); c.lineWidth = 2; c.strokeRect(32, 32, W - 64, H - 64);
      const [cx, cy] = [W * .9, H * .84]; c.save(); c.translate(cx, cy); c.fillStyle = 'rgba(90,60,30,.7)'; for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, -70); c.lineTo(14, 0); c.lineTo(-14, 0); c.closePath(); c.fill(); } c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.fillText('N', 0, -80); c.restore();
      /* city names */
      c.textAlign = 'center'; c.textBaseline = 'top';
      for (const n in CP) { const [x, y] = toTex(CP[n].x, CP[n].z, W, H); c.font = '700 26px Georgia, "Times New Roman", serif'; c.lineWidth = 7; c.strokeStyle = 'rgba(250,240,215,.95)'; c.lineJoin = 'round'; c.strokeText(n, x, y + 22); c.fillStyle = '#3a2412'; c.fillText(n, x, y + 22); }
    }, true);
  }
  /* each route: its car spaces laid along the track between the two cities (offset for double routes).
     The three Florida routes follow the land, as on the printed board, instead of cutting across the sea. */
  const VIA = { 'New Orleans|Miami': [[-88.6, 30.55], [-86.4, 30.55], [-84.6, 30.25], [-83.2, 29.4], [-82.4, 27.9], [-81.6, 26.4]],
    'Atlanta|Miami': [[-83.6, 31.6], [-82.6, 29.9], [-81.6, 28.1], [-80.85, 26.6]],
    'Charleston|Miami': [[-81.25, 31.4], [-81.45, 30.1], [-81.05, 28.6], [-80.35, 26.9]] };
  const SLOTS = ROUTES.map(r => {
    const pts = [CP[r.a], ...(VIA[r.a + '|' + r.b] || []).map(([lo, la]) => proj(lo, la)), CP[r.b]], seg = [];
    let L = 0; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z); seg.push(d); L += d; }
    const at = t => { let k = 0; while (k < seg.length - 1 && t > seg[k]) { t -= seg[k]; k++; } const A = pts[k], B = pts[k + 1], u = Math.min(1, t / seg[k]), dx = (B.x - A.x) / seg[k], dz = (B.z - A.z) / seg[k]; return { x: A.x + (B.x - A.x) * u, z: A.z + (B.z - A.z) * u, dx, dz }; };
    const pad = .28, step = (L - pad * 2) / r.len, off = r.side * .13, out = [];
    for (let k = 0; k < r.len; k++) { const a = at(pad + step * k + step * .07), b = at(pad + step * (k + 1) - step * .07), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), nx = -dz / d, nz = dx / d;
      out.push({ x: mx + nx * off, z: mz + nz * off, ang: Math.atan2(dz, dx), len: d }); }
    return out; });
  /* a train car like the game's plastic ones: boxcar body with ribbed sides, a curved roof, buffers and two wheel bogies. Built once, shared by every car */
  let CARG = null;
  function carGeos() {
    if (CARG) return CARG; const body = [], dark = [];
    const put = (list, geo, x, y, z, rx = 0) => { geo = geo.index ? geo.toNonIndexed() : geo; const m = new T.Matrix4().makeRotationX(rx).setPosition(x, y, z); geo.applyMatrix4(m); list.push(geo); };
    put(body, E.roundedBox(.92, .42, .5, .05, .02, 2), 0, .2, 0);
    const roof = new T.CylinderGeometry(.42, .42, .94, 24, 1, false, -Math.PI * .2, Math.PI * .4); roof.rotateZ(Math.PI / 2); roof.rotateX(-Math.PI / 2); put(body, roof, 0, .07, 0);
    for (let k = -3; k <= 3; k++) for (const z of [-.252, .252]) put(body, new T.BoxGeometry(.03, .34, .012), k * .12, .37, z);
    for (const z of [-.256, .256]) put(dark, new T.BoxGeometry(.2, .26, .008), 0, .38, z);
    put(dark, new T.BoxGeometry(.8, .06, .4), 0, .19, 0);
    for (const x of [-.32, .32]) { put(dark, new T.BoxGeometry(.2, .05, .44), x, .14, 0); for (const xx of [-.06, .06]) for (const z of [-.2, .2]) put(dark, new T.CylinderGeometry(.06, .06, .05, 14), x + xx, .07, z, Math.PI / 2); }
    for (const x of [-.49, .49]) for (const z of [-.14, .14]) put(dark, new T.CylinderGeometry(.03, .03, .06, 10).rotateZ(Math.PI / 2), x, .25, z);
    const merge = list => { let n = 0; list.forEach(g => { n += g.attributes.position.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let k = 0; list.forEach(g => { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; }); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); return geo; };
    return CARG = { body: merge(body), dark: merge(dark), darkM: E.mat.plastic(0x1e1e22, { roughness: .5, metalness: .3 }) };
  }
  const carMats = {};
  function trainCar(col) {
    const G = carGeos(), g = new T.Group(), m = carMats[col] || (carMats[col] = E.mat.plastic(new T.Color(col).getHex(), { roughness: .32, clearcoat: .7 }));
    g.add(new T.Mesh(G.body, m), new T.Mesh(G.dark, G.darkM)); E.markShadows(g, {}); return g;
  }
  const HOLD_MS = 650;
  /* train card faces, drawn like the real cards: the card's colour with a train car in profile; locomotives on a rainbow */
  function cardArt(c) {
    const boxcar = (fill, line) => `<g fill="${fill}" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"><rect x="9" y="30" width="42" height="22" rx="3"/><path d="M8 30 Q30 23 52 30 Z"/><rect x="24" y="34" width="12" height="16" rx="1.5" fill="none"/></g><g fill="${line}"><rect x="11" y="52" width="38" height="3"/><circle cx="17" cy="58" r="4"/><circle cx="26" cy="58" r="4"/><circle cx="34" cy="58" r="4"/><circle cx="43" cy="58" r="4"/></g>`;
    if (c === 'back') return `<svg viewBox="0 0 60 88" aria-hidden="true"><rect x="3" y="3" width="54" height="82" rx="6" fill="none" stroke="#e8c879" stroke-width="2"/><path d="M14 52 h32 l-3 -10 h-8 v-8 h-6 v8 h-12 z" fill="#e8c879"/><circle cx="20" cy="56" r="4" fill="#e8c879"/><circle cx="40" cy="56" r="4" fill="#e8c879"/></svg>`;
    if (c === 'loco') return `<svg viewBox="0 0 60 88" aria-hidden="true"><defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e84a4a"/><stop offset=".2" stop-color="#f3a43a"/><stop offset=".4" stop-color="#f3dc4a"/><stop offset=".6" stop-color="#4ab85a"/><stop offset=".8" stop-color="#3a7ae0"/><stop offset="1" stop-color="#a65ad0"/></linearGradient></defs><rect width="60" height="88" fill="url(#rb)"/><g fill="#1e1e24"><rect x="8" y="34" width="26" height="16" rx="3"/><rect x="30" y="26" width="16" height="24" rx="2"/><rect x="28" y="22" width="20" height="5" rx="1"/><rect x="12" y="24" width="6" height="11"/><path d="M4 50 h46 l4 6 h-50 z"/><circle cx="14" cy="58" r="5"/><circle cx="27" cy="58" r="5"/><circle cx="40" cy="58" r="6"/></g><rect x="33" y="30" width="9" height="7" rx="1" fill="#ffe9a0"/></svg>`;
    const dark = c === 'black', line = dark ? '#e6e6e6' : 'rgba(0,0,0,.55)', fill = dark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.35)';
    return `<svg viewBox="0 0 60 88" aria-hidden="true">${boxcar(fill, line)}</svg>`;
  }
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 64, size: [MW + .2, .6, MH + .2], target: [MX, 0, MZ], margin: .01, maxZoom: 4.5, shadowSize: 10, key: 2, keyPos: [-4, 14, 6], sway: 0 }); /* a still camera: the thin track edges shimmered while the view drifted */
      const wood = E.mat.wood(E.tex.wood('trw', '#5a3a22', '#2e1c10', '#7a5234', 19), 0xffffff, { roughness: .45, clearcoat: .4 });
      const tbl = new T.Mesh(E.roundedBox(MW + 2.4, .3, MH + 2.4, .3, .1, 2), wood); tbl.position.set(MX, -.31, MZ); tbl.receiveShadow = true; st.root.add(tbl);
      const board = new T.Mesh(new T.BoxGeometry(MW, .06, MH), [E.mat.plastic(0x3a2a1a), E.mat.plastic(0x3a2a1a), new T.MeshStandardMaterial({ map: (() => { const tx = mapTex(); tx.anisotropy = 8; return tx; })(), roughness: .85 }), E.mat.plastic(0x3a2a1a), E.mat.plastic(0x3a2a1a), E.mat.plastic(0x3a2a1a)]); board.position.set(MX, -.03, MZ); board.receiveShadow = true; st.root.add(board);
      /* track spaces */
      this.slotMs = []; const outM = new T.MeshBasicMaterial({ color: 0x6a5238, toneMapped: false });
      const strip = (i, w, h, y) => { const list = SLOTS[i].map(sl => { const g = new T.BoxGeometry(sl.len + (w > .2 ? .03 : 0), h, w).toNonIndexed(); g.applyMatrix4(new T.Matrix4().makeRotationY(-sl.ang).setPosition(sl.x, y, sl.z)); return g; }); let n = 0; list.forEach(g => { n += g.attributes.position.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let k = 0; list.forEach(g => { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; }); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); return geo; };
      ROUTES.forEach((r, i) => { const mat = new T.MeshStandardMaterial({ color: new T.Color(r.col === 'gray' ? '#8a8a8a' : r.col === 'white' ? '#e8e6dc' : CARDC[r.col]).multiplyScalar(r.col === 'white' ? .9 : .82), roughness: .5 });
        const lift = i * .00035; /* every route at its own height, so where two cross they never fight over the same pixels */ const o = new T.Mesh(strip(i, .23, .02, .01 + lift), outM), c = new T.Mesh(strip(i, .18, .02, .022 + lift), mat); o.receiveShadow = c.receiveShadow = false; o.castShadow = c.castShadow = false; st.root.add(o, c); this.slotMs.push({ mat, list: [o, c] }); });
      /* cities */
      const cm = E.mat.plastic(0xb8322a, { roughness: .35, clearcoat: .6 }), cr = E.mat.plastic(0xf3e6c4);
      for (const n in CP) { const d = new T.Mesh(new T.CylinderGeometry(.16, .17, .08, 24), cr); d.position.set(CP[n].x, .04, CP[n].z); st.root.add(d); const d2 = new T.Mesh(new T.CylinderGeometry(.1, .1, .1, 20), cm); d2.position.set(CP[n].x, .06, CP[n].z); d2.castShadow = true; st.root.add(d2); }
      this.hit = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ visible: false })); this.hit.rotation.x = -Math.PI / 2; this.hit.position.y = .03; st.root.add(this.hit);
      this.cars = new Map(); this.mode = null; this.cur = -1; this.hl = new T.Group(); st.root.add(this.hl);
      this.availM = new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .16, depthWrite: false, toneMapped: false }); this.hoverM = new T.MeshBasicMaterial({ color: 0xffe36a, transparent: true, opacity: .75, depthWrite: false, toneMapped: false }); this.selM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, toneMapped: false }); this.glowM = this.hoverM;
      st.onUpdate(() => { if (this.holdT0 != null) { const k = Math.min(1, (performance.now() - this.holdT0) / HOLD_MS); this.holdRing && this.holdRing.scale.setScalar(.4 + k * .9); if (this.holdRing) this.holdRing.material.opacity = .4 + k * .6; if (k >= 1) { const r = this.holdR; this.holdT0 = null; this.hoverR = -1; this.pickRoute(r, true); } } });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    drawCars(s, animRoute) {
      for (const i in s.owner) { if (this.cars.has(+i)) continue; const p = s.owner[i], list = SLOTS[i].map((sl, k) => { const g = trainCar(SEATC[p % 5]); g.scale.set(sl.len * 1.02, .36, .34); g.position.set(sl.x, .034 + +i * .00035, sl.z); g.rotation.y = -sl.ang; this.stage.root.add(g); if (+i === animRoute) { g.position.y = 1.4; g.visible = false; E.wait(k * 140).then(() => { g.visible = true; this.ctx.sfx('clack'); return E.tween(g.position, { y: .034 + +i * .00035 }, { dur: 420, ease: 'outBounce' }); }); } return g; }); this.cars.set(+i, list); this.slotMs[i].list.forEach(m => { m.visible = false; }); }
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i), me = this.me();
      if (prev && ev) for (const e of state.last.ev || []) {
        if (e.t === 'draw') this.ctx.toast(t('trDrew', nm(e.seat), t('trCol')[e.c]), 1100);
        else if (e.t === 'drawDeck') this.ctx.toast(t('trDrewDeck', nm(e.seat)) + (e.seat === me ? ': ' + t('trCol')[e.c] : ''), 1100);
        else if (e.t === 'claim') { const r = ROUTES[e.r]; this.drawCars(state, e.r); this.ctx.toast(t('trClaimed', nm(e.seat), r.a, r.b, e.pts), 2000); this.ctx.sfx('claim'); await E.wait(140 * r.len + 500); }
        else if (e.t === 'keep') this.ctx.toast(t('trTook', nm(e.seat), e.k), 1300);
        else if (e.t === 'reshuffle') this.ctx.toast(t('trReshuffle'), 1800);
        else if (e.t === 'lastround') { this.ctx.toast('🚨 ' + t('trLastTrig', nm(e.seat)), 2600); this.ctx.sfx('nope'); }
        else if (e.t === 'final') { await this.finalShow(state); }
      }
      this.drawCars(state, -1);
      if ((state.phase === 'setup' || state.phase === 'tickets') && state.offer[me] && state.offer[me].length && !this.ctx.spectator()) { if (!this.pan || this.pan.kind !== 'keep') { this.keep = new Set(state.offer[me]); this.openPan('keep'); } }
      else if (this.pan && this.pan.kind === 'keep') this.closePan();
      if (this.mode && !(state.phase === 'turn' && state.turn === me && !state.drawn)) this.mode = null;
      this.cur = -1; this.drawHL(); this.syncHud();
    }
    async finalShow(s) {
      const t = this.ctx.t, nm = i => this.ctx.name(i); this.ctx.toast('🏁 ' + t('trFinal'), 1800); await E.wait(1200);
      for (const p of [...Array(s.n).keys()]) for (const { t: tk, ok } of s.res.tickets[p]) { const [a, b, v] = TICKETS[tk]; this.ctx.toast((ok ? '✅ ' : '❌ ') + t(ok ? 'trTicketOK' : 'trTicketNo', nm(p), a, b, v), 900); await E.wait(450); }
      for (const p of s.res.longest) { this.ctx.toast('🛤️ ' + t('trLongest', nm(p)), 1800); await E.wait(900); }
    }
    claimable() { const s = this.state, me = this.me(); if (!s || s.phase !== 'turn' || s.turn !== me || s.drawn) return []; return ROUTES.map((r, i) => i).filter(i => routeOpen(s, i, me) && payOptions(s, i, me).length); }
    /* route picking. No flashing: claimable routes get a soft steady glow; hovering or scrolling to one lights it up; the chosen one turns bright white.
       Two styles (switch with the ⚙ button): "tap, then confirm" or "press and hold". */
    drawHL() {
      this.hl.clear(); const s = this.state; if (!s) return;
      const add = (i, mat, w) => SLOTS[i].forEach(sl => { const m = new T.Mesh(this.hlGeo || (this.hlGeo = new T.BoxGeometry(1, .006, 1)), mat); m.scale.set(sl.len * 1.08, 1, w); m.renderOrder = 5; m.position.set(sl.x, .075, sl.z); m.rotation.y = -sl.ang; this.hl.add(m); });
      if (this.mode === 'claim') { const list = this.claimable(); list.forEach(i => { const sel = i === this.selR, hov = i === this.hoverR; add(i, sel ? this.selM : hov ? this.hoverM : this.availM, sel ? .4 : hov ? .36 : .28); }); }
      if (this.holdT0 != null && this.holdR >= 0) { const sl = SLOTS[this.holdR][Math.floor(SLOTS[this.holdR].length / 2)]; this.holdRing = new T.Mesh(new T.RingGeometry(.3, .38, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false, toneMapped: false })); this.holdRing.rotation.x = -Math.PI / 2; this.holdRing.position.set(sl.x, .07, sl.z); this.holdRing.renderOrder = 6; this.hl.add(this.holdRing); }
      if (this.showTk != null) { const [a, b] = TICKETS[this.showTk]; for (const c of [a, b]) { const ring = new T.Mesh(new T.RingGeometry(.22, .34, 32), this.hoverM); ring.rotation.x = -Math.PI / 2; ring.position.set(CP[c].x, .1, CP[c].z); this.hl.add(ring); } }
    }
    routeAt(x, y) { const h = E.pick(x, y, [this.hit]); if (!h) return -1; let best = -1, bd = 1e9; for (const i of this.claimable()) for (const sl of SLOTS[i]) { const d = Math.hypot(sl.x - h.point.x, sl.z - h.point.z); if (d < bd) { bd = d; best = i; } } return bd < .45 ? best : -1; }
    /* the nearest route of any kind under a point, for tapping the map outside claim mode */
    anyRouteAt(x, y) { const h = E.pick(x, y, [this.hit]); if (!h) return -1; let best = -1, bd = 1e9; ROUTES.forEach((r, i) => SLOTS[i].forEach(sl => { const d = Math.hypot(sl.x - h.point.x, sl.z - h.point.z); if (d < bd) { bd = d; best = i; } })); return bd < .4 ? best : -1; }
    myTurnFree() { const s = this.state, me = this.me(); return s && s.phase === 'turn' && s.turn === me && !s.drawn && !this.ctx.spectator(); }
    pointer(type, x, y) {
      if (this.pan) return;
      /* routes can be picked straight from the map: tapping one on your turn opens claiming with it chosen */
      if (this.mode !== 'claim') {
        if (!this.myTurnFree()) return;
        if (type === 'move') { const r = this.routeAt(x, y); document.body.style.cursor = r >= 0 ? 'pointer' : ''; return; }
        if (type === 'tap' || (type === 'down' && this.pickStyle() === 'hold')) {
          const r = this.routeAt(x, y);
          if (r >= 0) { this.mode = 'claim'; this.selR = r; this.hoverR = r; this.ctx.sfx('tick'); if (type === 'down') { this.holdR = r; this.holdT0 = performance.now(); } this.drawHL(); this.syncHud(); return; }
          if (type === 'tap') { const a = this.anyRouteAt(x, y); if (a >= 0) this.ctx.toast(this.whyNot(a), 2200); }
        }
        return;
      }
      const hold = this.pickStyle() === 'hold';
      if (type === 'move') { const r = this.routeAt(x, y); if (r !== this.hoverR) { this.hoverR = r; document.body.style.cursor = r >= 0 ? 'pointer' : ''; this.drawHL(); } return; }
      if (type === 'down' && hold) { const r = this.routeAt(x, y); if (r >= 0) { this.holdR = r; this.holdT0 = performance.now(); this.hoverR = r; this.drawHL(); } return; }
      if ((type === 'up' || type === 'drag') && this.holdT0 != null) { this.holdT0 = null; this.drawHL(); return; }
      if (type === 'tap') { const r = this.routeAt(x, y); if (r < 0) { const a = this.anyRouteAt(x, y); if (a >= 0) this.ctx.toast(this.whyNot(a), 2200); if (this.selR != null) { this.selR = null; this.drawHL(); this.syncHud(); } return; }
        if (!hold && r === this.selR) return this.pickRoute(r, true); /* second tap on the chosen route claims it */
        this.selR = r; this.hoverR = r; this.ctx.sfx('tick'); this.drawHL(); this.syncHud(); }
    }
    whyNot(i) { const s = this.state, me = this.me(), r = ROUTES[i], t = this.ctx.t; if (s.owner[i] != null) return t('trTaken', this.ctx.name(s.owner[i])); if (!routeOpen(s, i, me)) return t('trClosed'); if (s.trains[me] < r.len) return t('trNoTrains'); return t('trNeed', r.len, t('trCol')[r.col]); }
    pickStyle() { try { return localStorage.getItem('gn-ttr-pick') || 'confirm'; } catch (e) { return 'confirm'; } }
    pickRoute(i, confirmed) {
      const s = this.state, me = this.me(), opts = payOptions(s, i, me); if (!opts.length) return;
      if (!confirmed) { this.selR = i; this.drawHL(); this.syncHud(); return; }
      if (opts.length === 1) { this.mode = null; this.selR = null; document.body.style.cursor = ''; this.ctx.event && this.ctx.event('claim'); return this.ctx.onMove({ t: 'claim', r: i, col: opts[0].col }); }
      this.payRoute = i; this.openPan('pay');
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker tr'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.me(), nm = i => esc(this.ctx.name(i));
      if (!s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const my = s.phase === 'turn' && s.turn === me && !this.ctx.spectator(), B = (act, label, on = true, go = false, v = '') => `<button class="ta ${go ? 'go' : ''} ${this.mode === 'claim' && act === 'claim' ? 'on' : ''}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'}>${label}</button>`;
      const card = (c, n, act, v, on) => `<button class="tr-card ${c}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'} style="--c:${CARDC[c]}" title="${t('trCol')[c]}">${cardArt(c)}${n != null ? `<b class="tr-n">${n}</b>` : ''}</button>`;
      const hand = me >= 0 ? `<div class="tr-hand">${COLS.concat('loco').filter(c => s.hands[me][c]).map(c => card(c, s.hands[me][c], 'x', c, true)).join('') || '<small>—</small>'}</div>` : '';
      const market = `<div class="tr-market">${s.market.map((c, i) => c == null ? '' : card(c, null, 'draw', i, my && !(c === 'loco' && s.drawn === 1))).join('')}${`<button class="tr-card deck" data-act="draw" data-v="-1" ${my && (s.deck.length + s.discard.length) ? '' : 'disabled'}>${cardArt('back')}<b class="tr-dk">${t('trDeck')}</b></button>`}</div>`;
      const hold = this.pickStyle() === 'hold';
      let note = my ? (this.mode === 'claim' ? (this.selR != null ? '' : t(hold ? 'trPickHold' : 'trPickTap')) : s.drawn ? t('trSecond') : t('trTurn')) : s.phase === 'setup' ? t('trKeepQ', 2) : t('trWait', nm(s.turn));
      if (s.lastTurns != null) note = '🚨 ' + t('trLast') + ' · ' + note;
      let row = my && !s.drawn ? B('claim', this.mode === 'claim' ? t('trCancel') : t('trClaim'), this.claimable().length > 0) + B('tickets', t('trTickets'), s.tdeck.length > 0) : '';
      if (my && this.mode === 'claim') { row = B('claim', t('trCancel')) + B('style', '⚙ ' + t(hold ? 'trStyleHold' : 'trStyleTap'));
        if (this.selR != null) { const r = ROUTES[this.selR], o = payOptions(s, this.selR, me)[0]; note = `<span class="tr-sel"><i style="background:${CARDC[r.col]}"></i><b>${esc(r.a)} – ${esc(r.b)}</b> · ${r.len} ${t('trCol')[r.col]} · +${SCORE[r.len]}</span>`; if (!hold) row = B('confirm', '✓ ' + t('trClaimIt'), true, true) + row; } }
      this.hudEl.innerHTML = `<p class="hud-note">${note}</p>${market}${hand}<div class="tray-act mn-row">${row}${me >= 0 ? B('mine', t('trMine') + ` (${s.tickets[me].filter(k => connected(s, me, TICKETS[k][0], TICKETS[k][1])).length}/${s.tickets[me].length})`) : ''}</div>`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    act(a, v) {
      const s = this.state, me = this.me(); if (!s || me < 0) return;
      if (a === 'draw') { this.ctx.event && this.ctx.event('draw'); return this.ctx.onMove({ t: 'draw', i: +v }); }
      if (a === 'claim') { this.mode = this.mode === 'claim' ? null : 'claim'; this.selR = null; this.hoverR = -1; this.cur = -1; document.body.style.cursor = ''; this.drawHL(); this.syncHud(); return; }
      if (a === 'confirm') { if (this.selR != null) this.pickRoute(this.selR, true); return; }
      if (a === 'style') { try { localStorage.setItem('gn-ttr-pick', this.pickStyle() === 'hold' ? 'confirm' : 'hold'); } catch (e) { /* private mode */ } this.selR = null; this.drawHL(); this.syncHud(); this.ctx.toast(this.ctx.t(this.pickStyle() === 'hold' ? 'trPickHold' : 'trPickTap'), 2200); return; }
      if (a === 'tickets') return this.ctx.onMove({ t: 'tickets' });
      if (a === 'mine') return this.openPan('mine');
      if (a === 'close') { this.showTk = null; this.drawHL(); return this.closePan(); }
      if (a === 'tk') { const k = +v; this.keep.has(k) ? this.keep.delete(k) : this.keep.add(k); this.showTk = k; this.drawHL(); return this.renderPan(); }
      if (a === 'show') { this.showTk = +v; this.drawHL(); return; }
      if (a === 'doKeep') { this.ctx.event && this.ctx.event('keep'); this.showTk = null; this.drawHL(); this.closePan(); return this.ctx.onMove({ t: 'keep', keep: [...this.keep] }); }
      if (a === 'pay') { this.closePan(); this.mode = null; this.selR = null; this.ctx.event && this.ctx.event('claim'); return this.ctx.onMove({ t: 'claim', r: this.payRoute, col: v }); }
    }
    openPan(kind) { this.pan = { kind }; this.renderPan(); }
    closePan() { this.pan = null; if (this.panEl) { this.panEl.classList.remove('show'); this.panEl.hidden = true; } }
    renderPan() {
      if (!this.pan) return; const s = this.state, t = this.ctx.t, me = this.me();
      if (!this.panEl) { this.panEl = document.createElement('div'); this.panEl.className = 'uno-board mn-pan tr-pan'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.panEl); this.panEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const ticket = (k, on, act, done, keepUI) => { const [a, b, v] = TICKETS[k]; return `<button class="tr-ticket ${on ? 'on' : ''} ${keepUI ? 'pick ' + (on ? 'keep' : 'ret') : ''} ${done === true ? 'ok' : ''}" data-act="${act}" data-v="${k}">${keepUI ? `<u>${on ? '✓ ' + t('trKeepTag') : '✕ ' + t('trReturnTag')}</u>` : ''}<span>${esc(a)}<i>→</i>${esc(b)}</span><b>${v}</b>${done === true ? '<em>✓</em>' : ''}</button>`; };
      let h = '';
      if (this.pan.kind === 'keep') { const min = s.phase === 'setup' ? 2 : 1; h = `<h3>🎫 ${t('trKeepQ', min)}</h3><div class="tr-tickets">${s.offer[me].map(k => ticket(k, this.keep.has(k), 'tk', null, true)).join('')}</div><div class="tray-act"><button class="ta go" data-act="doKeep" ${this.keep.size >= min ? '' : 'disabled'}>${t('trKeep', this.keep.size)}</button></div>`; }
      else if (this.pan.kind === 'mine') h = `<h3>🎫 ${t('trMine')}</h3><div class="tr-tickets">${s.tickets[me].map(k => ticket(k, this.showTk === k, 'show', connected(s, me, TICKETS[k][0], TICKETS[k][1]))).join('')}</div><div class="tray-act"><button class="ta" data-act="close">${t('trClose')}</button></div>`;
      else if (this.pan.kind === 'pay') { const opts = payOptions(s, this.payRoute, me); h = `<h3>${t('trPayQ')}</h3><div class="mn-to">${opts.map(o => `<button class="mn-chip" data-act="pay" data-v="${o.col}"><i style="background:${CARDC[o.col]}"></i>${o.n ? o.n + ' × ' + t('trCol')[o.col] : ''}${o.loco ? (o.n ? ' + ' : '') + o.loco + ' × 🚂' : ''}</button>`).join('')}</div><div class="tray-act"><button class="ta" data-act="close">${t('trCancel')}</button></div>`; }
      this.panEl.innerHTML = `<div class="uno-b-in mn-in">${h}</div>`; this.panEl.hidden = false; requestAnimationFrame(() => this.panEl && this.pan && this.panEl.classList.add('show'));
    }
    setTurn(seat) { this.my = seat; this.drawHL(); this.syncHud(); }
    buttons() { const root = this.pan && this.panEl && !this.panEl.hidden ? this.panEl : this.hudEl; return root ? [...root.querySelectorAll('button:not([disabled])')].filter(b => b.dataset.act !== 'x') : []; }
    hwCycle(d) { if (this.mode === 'claim' && !this.pan) { const l = this.claimable(); if (l.length) { this.cur = ((this.cur < 0 ? -1 : this.cur) + d + l.length) % l.length; this.selR = l[this.cur]; this.hoverR = this.selR; this.drawHL(); this.syncHud(); this.ctx.sfx('tick'); return; } } const b = this.buttons(); if (!b.length) return; b.forEach(x => x.classList.remove('mn-focus')); this.bf = (((this.bf ?? -1) + d) % b.length + b.length) % b.length; b[this.bf].classList.add('mn-focus'); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (this.mode === 'claim' && !this.pan && this.selR != null) return this.pickRoute(this.selR, true); const b = this.buttons(), f = b.find(x => x.classList.contains('mn-focus')) || b.find(x => x.classList.contains('go')) || b[0]; if (f) f.click(); }
    hwKey(k) { if (String(k).toLowerCase() === 'escape' && this.mode) { this.mode = null; this.drawHL(); this.syncHud(); return true; } return false; }
    win() {}
    dispose() { this.closePan(); if (this.panEl) { this.panEl.remove(); this.panEl = null; } if (super.dispose) super.dispose(); }
    demo() { const s = rules.init({ n: 4, seed: 4 }); [[0, 4], [1, 20], [2, 55], [3, 33], [0, 70]].forEach(([p, r]) => { s.owner[r] = p; }); this.sync(s, null); }
  }

  GN.register({
    id: 'ttr', min: 2, max: 5, soloMax: 4, theme: 'ttr', aiPace: 500,
    seatColor: (s, seat) => SEATC[seat % 5],
    chip: (s, seat) => s ? `⭐ ${s.score[seat]} · 🚂 ${s.trains[seat]}` : '',
    myStatus: s => s.phase === 'setup' || s.phase === 'tickets' ? 'trTicketS' : 'trTurnS',
    overDelay: () => 4500,
    hero: () => { const g = new T.Group(); [0, 1, 2].forEach(k => { const c = trainCar(SEATC[k]); c.position.set((k - 1) * 1.1, 0, k % 2 * .2); c.rotation.y = .3; g.add(c); }); g.scale.setScalar(.9); return [g]; },
    ...rules, ai, View, _test: { SLOTS, ROUTES, TICKETS, CP, CITY, routeOpen, payOptions, connected, longestPath, planPath, SCORE },
  });
})();
