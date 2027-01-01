/* Carcassonne (Klaus-Jürgen Wrede), the base game rules.
   72 land tiles (24 kinds, official counts). On your turn draw a tile and place it so every edge matches its neighbours
   (city to city, road to road, field to field). Then you may put one of your 7 meeples on a feature of that tile — a road
   (thief), a city (knight), a monastery (monk) or a field (farmer) — if nobody already has a meeple anywhere on that feature.
   A finished road scores 1 per tile, a finished city 2 per tile and 2 per pennant, a finished monastery 9; meeples come back.
   At the end unfinished roads score 1 per tile, cities 1 per tile and pennant, monasteries 1 + 1 per neighbour, and each field
   scores 3 for every finished city it touches. The player with the most meeples on a feature scores it (ties all score). */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { carc: 'Carcassonne' }, tags: { carc: 'Build a medieval land, tile by tile' },
      rules: { carc: [
        '<b>2 to 5 players.</b> The game starts with one tile on the table. On your turn you <b>draw a tile</b> and add it to the land so that <b>every edge matches</b> its neighbours: city to city, road to road, field to field. A tile that fits nowhere is put away and you draw another.',
        '<b>Meeples:</b> after placing the tile you may put one of your <b>7 meeples</b> on one of its features: a <b>road</b> (thief), a <b>city</b> (knight), a <b>monastery</b> (monk) or a <b>field</b> (farmer, lying down). You can\'t claim a feature that already has a meeple on it, even far away, but two features with meeples can later be joined.',
        '<b>Finished features score at once</b> and their meeples come back: a <b>road</b> scores 1 point per tile; a <b>city</b> (closed by walls) 2 per tile and 2 per <b>pennant</b>; a <b>monastery</b> surrounded by 8 tiles scores 9.',
        '<b>Majority:</b> if a feature has meeples of several players, whoever has the most scores it all; on a tie, each tied player scores it. Farmers stay in their fields until the end.',
        '<b>The end:</b> when the last tile is placed. Unfinished roads score 1 per tile, unfinished cities 1 per tile and 1 per pennant, monasteries 1 + 1 per tile around them. Each <b>field</b> scores <b>3 points for every finished city</b> it touches, for the player with the most farmers in it. Most points wins.',
      ] },
      ctl: { carc: [
        '<b>Phone:</b> tap a glowing square to put the tile there; tap it again (or ⟳) to turn it. Then tap a spot to put a meeple, or none, and press ✓ Place. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click a glowing square; click again or press R to turn the tile. Click a meeple spot, then Enter or ✓ Place. Esc picks another square.',
        '<b>rabbit r1:</b> scroll to choose a square and press the side button; scroll to turn the tile and press; scroll to choose a meeple spot (or none) and press to place.',
      ] },
      tut: { carc: [
        { t: 'Your tile is shown below. Tap one of the glowing squares: those are the places where it can fit.', k: 'Your tile is shown below. Click a glowing square where it can fit.', r: 'Scroll to a glowing square and press the side button.' },
        { t: 'Tap the tile again or ⟳ to turn it. Tap a meeple spot to claim a road, city, monastery or field, then press ✓ Place.', k: 'Click again or press R to turn it. Click a meeple spot to claim a feature, then press Enter.', r: 'Scroll to turn the tile, press; then choose a meeple spot and press again.' },
      ] },
      ccPickS: 'Place your tile', ccLeft: n => `${n} tiles left`, ccRotate: '⟳ Turn', ccPlace: '✓ Place', ccBack: '✕', ccNoMeeple: 'No meeple', ccMeeples: n => `${n} meeples`,
      ccSpot: 'Tap a glowing square for your tile', ccTurnHint: 'Turn the tile, then choose a meeple spot (or none)', ccScored: (n, p, w) => `${n} +${p} (${w})`, ccDiscard: 'That tile fits nowhere: it is put away',
      ccFinal: 'Last tile placed: final scoring', ccFeat: { road: 'road', city: 'city', cloister: 'monastery', field: 'field' }, ccYourTile: 'Your tile', ccTheirTile: n => `${n}'s tile`,
    });
    add('es', {
      names: { carc: 'Carcassonne' }, tags: { carc: 'Construye una tierra medieval, loseta a loseta' },
      rules: { carc: [
        '<b>De 2 a 5 jugadores.</b> La partida empieza con una loseta en la mesa. En tu turno <b>robas una loseta</b> y la añades al paisaje de forma que <b>todos sus bordes coincidan</b> con los vecinos: ciudad con ciudad, camino con camino, campo con campo. Si no encaja en ningún sitio, se aparta y robas otra.',
        '<b>Seguidores:</b> después de colocar la loseta puedes poner uno de tus <b>7 seguidores</b> en una de sus partes: un <b>camino</b> (ladrón), una <b>ciudad</b> (caballero), un <b>monasterio</b> (monje) o un <b>campo</b> (granjero, tumbado). No puedes ocupar una parte que ya tenga un seguidor, aunque esté lejos, pero dos partes con seguidores pueden unirse después.',
        '<b>Las partes terminadas puntúan al momento</b> y sus seguidores vuelven: un <b>camino</b> da 1 punto por loseta; una <b>ciudad</b> (cerrada por murallas) 2 por loseta y 2 por <b>escudo</b>; un <b>monasterio</b> rodeado por 8 losetas da 9.',
        '<b>Mayoría:</b> si una parte tiene seguidores de varios jugadores, quien tenga más se lleva todos los puntos; si hay empate, cada jugador empatado los recibe. Los granjeros se quedan en sus campos hasta el final.',
        '<b>El final:</b> cuando se coloca la última loseta. Los caminos sin terminar dan 1 por loseta, las ciudades sin terminar 1 por loseta y 1 por escudo, los monasterios 1 + 1 por cada loseta alrededor. Cada <b>campo</b> da <b>3 puntos por cada ciudad terminada</b> que toque, para quien tenga más granjeros en él. Gana quien tenga más puntos.',
      ] },
      ctl: { carc: [
        '<b>Móvil:</b> toca un cuadro brillante para poner la loseta; tócalo otra vez (o ⟳) para girarla. Luego toca un sitio para poner un seguidor, o ninguno, y pulsa ✓ Colocar. Pellizca para hacer zoom y arrastra para mirar.',
        '<b>Ordenador:</b> haz clic en un cuadro brillante; otro clic o la tecla R la gira. Haz clic en un sitio para el seguidor y pulsa Intro o ✓ Colocar. Esc elige otro cuadro.',
        '<b>rabbit r1:</b> desplázate para elegir un cuadro y pulsa el botón lateral; desplázate para girar la loseta y pulsa; elige un sitio para el seguidor (o ninguno) y pulsa para colocar.',
      ] },
      tut: { carc: [
        { t: 'Tu loseta aparece abajo. Toca uno de los cuadros brillantes: son los sitios donde encaja.', k: 'Tu loseta aparece abajo. Haz clic en un cuadro brillante donde encaje.', r: 'Elige un cuadro brillante y pulsa el botón lateral.' },
        { t: 'Toca la loseta otra vez o ⟳ para girarla. Toca un sitio para poner un seguidor en un camino, ciudad, monasterio o campo, y pulsa ✓ Colocar.', k: 'Otro clic o la tecla R la gira. Haz clic en un sitio para el seguidor y pulsa Intro.', r: 'Desplázate para girar la loseta y pulsa; luego elige el sitio del seguidor y pulsa otra vez.' },
      ] },
      ccPickS: 'Coloca tu loseta', ccLeft: n => `Quedan ${n} losetas`, ccRotate: '⟳ Girar', ccPlace: '✓ Colocar', ccBack: '✕', ccNoMeeple: 'Sin seguidor', ccMeeples: n => `${n} seguidores`,
      ccSpot: 'Toca un cuadro brillante para tu loseta', ccTurnHint: 'Gira la loseta y elige un sitio para el seguidor (o ninguno)', ccScored: (n, p, w) => `${n} +${p} (${w})`, ccDiscard: 'Esa loseta no encaja en ningún sitio: se aparta',
      ccFinal: 'Última loseta colocada: puntuación final', ccFeat: { road: 'camino', city: 'ciudad', cloister: 'monasterio', field: 'campo' }, ccYourTile: 'Tu loseta', ccTheirTile: n => `Loseta de ${n}`,
    });
  })();

  /* ---------------- the tiles ----------------
     Edges: 0 N, 1 E, 2 S, 3 W. Field halves (clockwise): 0 N-west, 1 N-east, 2 E-north, 3 E-south, 4 S-east, 5 S-west, 6 W-south, 7 W-north.
     Each tile is a list of features: city (edges, pennant), road (edges), field (halves, cities it touches), cloister. */
  const C = (e, pen) => ({ t: 'city', e, pen: !!pen }), R = (...e) => ({ t: 'road', e }), F = (h, c = []) => ({ t: 'field', h, c }), M = { t: 'cloister' };
  const TILES = [
    { id: 'A', n: 2, s: [M, R(2), F([0, 1, 2, 3, 4, 5, 6, 7])] },
    { id: 'B', n: 4, s: [M, F([0, 1, 2, 3, 4, 5, 6, 7])] },
    { id: 'C', n: 1, s: [C([0, 1, 2, 3], 1)] },
    { id: 'D', n: 4, s: [C([0]), R(1, 3), F([2, 7], [0]), F([3, 4, 5, 6])] },
    { id: 'E', n: 5, s: [C([0]), F([2, 3, 4, 5, 6, 7], [0])] },
    { id: 'F', n: 2, s: [C([1, 3], 1), F([0, 1], [0]), F([4, 5], [0])] },
    { id: 'G', n: 1, s: [C([1, 3]), F([0, 1], [0]), F([4, 5], [0])] },
    { id: 'H', n: 3, s: [C([0]), C([2]), F([2, 3, 6, 7], [0, 1])] },
    { id: 'I', n: 2, s: [C([0]), C([1]), F([4, 5, 6, 7], [0, 1])] },
    { id: 'J', n: 3, s: [C([0]), R(1, 2), F([3, 4]), F([2, 5, 6, 7], [0])] },
    { id: 'K', n: 3, s: [C([0]), R(2, 3), F([5, 6]), F([2, 3, 4, 7], [0])] },
    { id: 'L', n: 3, s: [C([0]), R(1), R(2), R(3), F([2, 7], [0]), F([3, 4]), F([5, 6])] },
    { id: 'M', n: 2, s: [C([0, 3], 1), F([2, 3, 4, 5], [0])] },
    { id: 'N', n: 3, s: [C([0, 3]), F([2, 3, 4, 5], [0])] },
    { id: 'O', n: 2, s: [C([0, 3], 1), R(1, 2), F([3, 4]), F([2, 5], [0])] },
    { id: 'P', n: 3, s: [C([0, 3]), R(1, 2), F([3, 4]), F([2, 5], [0])] },
    { id: 'Q', n: 1, s: [C([0, 1, 3], 1), F([4, 5], [0])] },
    { id: 'R', n: 3, s: [C([0, 1, 3]), F([4, 5], [0])] },
    { id: 'S', n: 2, s: [C([0, 1, 3], 1), R(2), F([4], [0]), F([5], [0])] },
    { id: 'T', n: 1, s: [C([0, 1, 3]), R(2), F([4], [0]), F([5], [0])] },
    { id: 'U', n: 8, s: [R(0, 2), F([1, 2, 3, 4]), F([5, 6, 7, 0])] },
    { id: 'V', n: 9, s: [R(2, 3), F([5, 6]), F([0, 1, 2, 3, 4, 7])] },
    { id: 'W', n: 4, s: [R(1), R(2), R(3), F([7, 0, 1, 2]), F([3, 4]), F([5, 6])] },
    { id: 'X', n: 1, s: [R(0), R(1), R(2), R(3), F([1, 2]), F([3, 4]), F([5, 6]), F([7, 0])] },
  ];
  const START = 3, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], HALF = [5, 4, 7, 6, 1, 0, 3, 2], MEEPLES = 7;
  const rotCache = {};
  /* the features of tile t turned r quarter turns clockwise */
  function segsOf(t, r) {
    const k = t * 4 + r; if (rotCache[k]) return rotCache[k];
    return (rotCache[k] = TILES[t].s.map(g => ({ t: g.t, pen: g.pen, c: g.c, e: g.e && g.e.map(e => (e + r) % 4), h: g.h && g.h.map(h => (h + 2 * r) % 8) })));
  }
  function edgesOf(t, r) { const out = ['F', 'F', 'F', 'F']; for (const g of segsOf(t, r)) if (g.e) for (const e of g.e) out[e] = g.t === 'city' ? 'C' : 'R'; return out; }
  const cityIdx = t => TILES[t].s.map((g, i) => g.t === 'city' ? i : -1).filter(i => i >= 0);
  const key = (x, y) => x + ',' + y, unkey = k => k.split(',').map(Number);

  /* ---------------- the land: placing and features ---------------- */
  function fits(board, t, x, y, r) {
    if (board[key(x, y)]) return false; const ed = edgesOf(t, r); let touch = false;
    for (let d = 0; d < 4; d++) { const nb = board[key(x + DX[d], y + DY[d])]; if (!nb) continue; touch = true; if (edgesOf(nb.t, nb.r)[(d + 2) % 4] !== ed[d]) return false; }
    return touch;
  }
  function spots(board) { const out = new Set(); for (const k in board) { const [x, y] = unkey(k); for (let d = 0; d < 4; d++) { const kk = key(x + DX[d], y + DY[d]); if (!board[kk]) out.add(kk); } } return [...out]; }
  function placements(board, t) { const out = []; for (const k of spots(board)) { const [x, y] = unkey(k); for (let r = 0; r < 4; r++) if (fits(board, t, x, y, r)) out.push({ x, y, r }); } return out; }
  /* walk a whole road, city or field starting from feature si of the tile at k */
  function feature(board, k, si) {
    const tile = board[k], type = segsOf(tile.t, tile.r)[si].t, seen = new Set(), stack = [[k, si]], nodes = [], tiles = new Set();
    let open = 0, pen = 0, cities = [];
    while (stack.length) {
      const [kk, s] = stack.pop(), id = kk + '|' + s; if (seen.has(id)) continue; seen.add(id);
      const tl = board[kk], g = segsOf(tl.t, tl.r)[s], [x, y] = unkey(kk); nodes.push([kk, s]); tiles.add(kk); if (g.pen) pen++;
      if (type === 'field') {
        for (const c of g.c) cities.push([kk, c]);
        for (const h of g.h) { const d = h >> 1, nk = key(x + DX[d], y + DY[d]), nb = board[nk]; if (!nb) { open++; continue; } const hh = HALF[h], ns = segsOf(nb.t, nb.r).findIndex(q => q.t === 'field' && q.h.includes(hh)); if (ns >= 0) stack.push([nk, ns]); }
      } else for (const e of g.e) { const nk = key(x + DX[e], y + DY[e]), nb = board[nk]; if (!nb) { open++; continue; } const ee = (e + 2) % 4, ns = segsOf(nb.t, nb.r).findIndex(q => q.t === type && q.e && q.e.includes(ee)); if (ns >= 0) stack.push([nk, ns]); }
    }
    const meeples = []; for (const [kk, s] of nodes) { const m = board[kk].m; if (m && m.s === s) meeples.push({ k: kk, p: m.p }); }
    return { type, nodes, tiles: [...tiles], open, pen, cities, meeples, done: type !== 'field' && open === 0, id: [...seen].sort()[0] };
  }
  const around = (board, k) => { const [x, y] = unkey(k); let n = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && board[key(x + dx, y + dy)]) n++; return n; };
  const owners = ms => { if (!ms.length) return []; const c = {}; ms.forEach(m => c[m.p] = (c[m.p] || 0) + 1); const top = Math.max(...Object.values(c)); return Object.keys(c).filter(p => c[p] === top).map(Number); };
  function featPts(board, f, final) {
    if (f.type === 'road') return f.tiles.length;
    if (f.type === 'city') return (f.tiles.length + f.pen) * (f.done ? 2 : 1);
    if (f.type === 'cloister') return 1 + around(board, f.nodes[0][0]);
    /* a field: 3 per finished city it touches */
    const ids = new Set(); for (const [kk, c] of f.cities) { const cf = feature(board, kk, cityIdx(board[kk].t)[c]); if (cf.done) ids.add(cf.id); }
    return ids.size * 3;
  }
  const cloisterFeat = (board, k, si) => ({ type: 'cloister', nodes: [[k, si]], tiles: [k], meeples: board[k].m && board[k].m.s === si ? [{ k, p: board[k].m.p }] : [], done: around(board, k) === 8, open: 8 - around(board, k), pen: 0, id: k + '|' + si });
  const featAt = (board, k, si) => segsOf(board[k].t, board[k].r)[si].t === 'cloister' ? cloisterFeat(board, k, si) : feature(board, k, si);
  /* the features finished by the tile just placed at k */
  function finished(board, k) {
    const out = [], seen = new Set(), tl = board[k], [x, y] = unkey(k);
    segsOf(tl.t, tl.r).forEach((g, si) => { if (g.t !== 'road' && g.t !== 'city') return; const f = feature(board, k, si); if (seen.has(f.id)) return; seen.add(f.id); if (f.done) out.push(f); });
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const kk = key(x + dx, y + dy), t2 = board[kk]; if (!t2) continue; segsOf(t2.t, t2.r).forEach((g, si) => { if (g.t === 'cloister') { const f = cloisterFeat(board, kk, si); if (f.done) out.push(f); } }); }
    return out;
  }
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function drawNext(s) {
    s.cur = null;
    while (s.deck.length) { const t = s.deck.pop(); if (placements(s.board, t).length) { s.cur = t; return; } s.disc.push(t); s.last.disc = (s.last.disc || 0) + 1; }
  }
  function finalScore(s) {
    const seen = new Set(), list = [];
    for (const k of Object.keys(s.board)) { const m = s.board[k].m; if (!m) continue; const f = featAt(s.board, k, m.s); if (seen.has(f.id)) continue; seen.add(f.id);
      const pts = featPts(s.board, f, true), own = owners(f.meeples); if (pts) own.forEach(p => s.score[p] += pts); list.push({ type: f.type, pts, own, tiles: f.tiles, meeples: f.meeples }); }
    for (const k in s.board) { const m = s.board[k].m; if (m) { s.left[m.p]++; s.board[k].m = null; } }
    s.last.final = list;
    const top = Math.max(...s.score); s.res = { winners: s.score.map((x, i) => i).filter(i => s.score[i] === top) }; s.phase = 'done';
  }
  const rules = {
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, deck: [], disc: [], board: {}, turn: first % n, score: Array(n).fill(0), left: Array(n).fill(MEEPLES), cur: null, res: null, last: {}, cnt: 0, phase: 'place' };
      TILES.forEach((tl, i) => { for (let k = 0; k < tl.n - (i === START ? 1 : 0); k++) s.deck.push(i); });
      for (let i = s.deck.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [s.deck[i], s.deck[j]] = [s.deck[j], s.deck[i]]; }
      s.board[key(0, 0)] = { t: START, r: 0, m: null }; drawNext(s); s.last = {}; return s;
    },
    turn: s => s.res ? -1 : s.turn,
    legal(s) { if (s.res || s.cur == null) return []; const out = []; for (const p of placements(s.board, s.cur)) { out.push({ t: 'place', x: p.x, y: p.y, r: p.r, m: -1 }); } return out; },
    apply(s0, m, seat) {
      if (!m || m.t !== 'place' || s0.res || seat !== s0.turn || s0.cur == null || !fits(s0.board, s0.cur, m.x, m.y, m.r)) return s0;
      const s = GN.clone(s0), k = key(m.x, m.y); s.cnt++; s.last = { t: 'place', seat, k, tile: s.cur, r: m.r, m: -1, scored: [] };
      s.board[k] = { t: s.cur, r: m.r, m: null };
      if (m.m >= 0) { const g = segsOf(s.cur, m.r)[m.m]; if (!g || s.left[seat] <= 0 || featAt(s.board, k, m.m).meeples.length) return s0; s.board[k].m = { p: seat, s: m.m }; s.left[seat]--; s.last.m = m.m; }
      for (const f of finished(s.board, k)) { if (!f.meeples.length) { s.last.scored.push({ type: f.type, pts: 0, own: [], tiles: f.tiles, meeples: [] }); continue; }
        const pts = featPts(s.board, f, false), own = owners(f.meeples); own.forEach(p => s.score[p] += pts);
        for (const mm of f.meeples) { s.board[mm.k].m = null; s.left[mm.p]++; }
        s.last.scored.push({ type: f.type, pts, own, tiles: f.tiles, meeples: f.meeples }); }
      s.turn = (seat + 1) % s.n; drawNext(s);
      if (s.cur == null) finalScore(s);
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: weigh every placement and meeple ---------------- */
  function evaluate(s, seat, t, x, y, r, mi, level) {
    const B = s.board, k = key(x, y); B[k] = { t, r, m: mi >= 0 ? { p: seat, s: mi } : null };
    const segs = segsOf(t, r), opp = p => p !== seat; let v = 0;
    try {
      const seen = new Set();
      for (const f of finished(B, k)) { seen.add(f.id); const pts = featPts(B, f, false), own = owners(f.meeples); if (own.includes(seat)) v += pts + (mi >= 0 && f.nodes.some(([kk]) => kk === k) ? 1.6 : 0); if (own.some(opp)) v -= pts * .8; }
      const late = s.deck.length < 22;
      segs.forEach((g, si) => {
        if (g.t === 'field' && !(mi === si)) return;
        const f = featAt(B, k, si); if (seen.has(f.id)) return; seen.add(f.id);
        const own = owners(f.meeples); if (!own.length) return;
        let pot = 0;
        if (f.type === 'road') pot = f.tiles.length * (late ? .7 : 1) - f.open * .25;
        else if (f.type === 'city') pot = (f.tiles.length + f.pen) * (late ? 1.1 : 1.7) - f.open * (late ? 1.2 : .7);
        else if (f.type === 'cloister') pot = 1 + around(B, f.nodes[0][0]) * (late ? .9 : 1.1);
        else if (f.type === 'field') pot = featPts(B, f, true) * (late ? .9 : .55) + (late ? 0 : 1);
        if (own.includes(seat)) v += pot * .8; else v -= pot * .45;
      });
      if (mi >= 0) { const g = segs[mi]; v -= 1.4 + (s.left[seat] <= 2 ? 2.5 : 0) + (g.t === 'field' ? (level === 'easy' ? 99 : s.deck.length > 40 ? 4 : 1.2) : 0); }
    } finally { delete B[k]; }
    return v;
  }
  function ai(s, seat, level = 'normal', rr = Math.random) {
    if (s.res || s.cur == null) return null; const wait = 900 + rr() * 600, P = placements(s.board, s.cur); if (!P.length) return null;
    let best = null, bv = -1e9; const noise = level === 'easy' ? 3 : level === 'hard' ? .15 : .9;
    for (const p of P) {
      const opts = [-1]; if (s.left[seat] > 0) { s.board[key(p.x, p.y)] = { t: s.cur, r: p.r, m: null }; segsOf(s.cur, p.r).forEach((g, si) => { if (!featAt(s.board, key(p.x, p.y), si).meeples.length) opts.push(si); }); delete s.board[key(p.x, p.y)]; }
      for (const mi of opts) { const v = evaluate(s, seat, s.cur, p.x, p.y, p.r, mi, level) + rr() * noise; if (v > bv) { bv = v; best = { t: 'place', x: p.x, y: p.y, r: p.r, m: mi }; } }
    }
    return Object.assign(best, { wait });
  }

  /* ---------------- art: every tile is painted, with 3D houses, trees and chapels ---------------- */
  const PX = 384, MID = [[.5, 0], [1, .5], [.5, 1], [0, .5]], HM = [[.25, .03], [.75, .03], [.97, .25], [.97, .75], [.75, .97], [.25, .97], [.03, .75], [.03, .25]];
  function srand(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  /* a city's outline in tile units (0..1): area to fill and the wall to draw, from its edges */
  /* a city's outline (tile units 0..1, before turning by rot): the paved area, its walls as curves, and a polygon */
  const SHAPES = {
    cap: [['M', 0, 0], ['L', 1, 0], ['Q', .5, .62, 0, 0]],
    band: [['M', 0, 0], ['L', 1, 0], ['Q', .6, .5, 1, 1], ['L', 0, 1], ['Q', .4, .5, 0, 0]],
    wedge: [['M', 0, 0], ['L', 1, 0], ['L', 1, 1], ['Q', .4, .6, 0, 0]],
    three: [['M', 0, 0], ['L', 1, 0], ['L', 1, 1], ['Q', .5, .38, 0, 1], ['L', 0, 0]],
    full: [['M', 0, 0], ['L', 1, 0], ['L', 1, 1], ['L', 0, 1], ['L', 0, 0]],
  };
  function cityShape(e) {
    const n = e.length; let rot = 0, kind;
    if (n === 4) kind = 'full';
    else if (n === 1) { rot = e[0]; kind = 'cap'; }
    else if (n === 2 && (e[0] + 2) % 4 === e[1]) { rot = Math.min(...e) % 2 ? 1 : 0; kind = 'band'; }
    else if (n === 2) { rot = e.includes(0) && e.includes(3) ? 3 : Math.min(...e); kind = 'wedge'; }
    else { rot = ([0, 1, 2, 3].find(d => !e.includes(d)) + 2) % 4; kind = 'three'; }
    const area = new Path2D(), wall = new Path2D(), walls = [], poly = []; let cur = [0, 0];
    for (const op of SHAPES[kind]) {
      if (op[0] === 'M') { area.moveTo(op[1], op[2]); cur = [op[1], op[2]]; poly.push(cur); }
      else if (op[0] === 'L') { area.lineTo(op[1], op[2]); cur = [op[1], op[2]]; poly.push(cur); }
      else { const c = [op[1], op[2]], to = [op[3], op[4]]; area.quadraticCurveTo(c[0], c[1], to[0], to[1]); wall.moveTo(cur[0], cur[1]); wall.quadraticCurveTo(c[0], c[1], to[0], to[1]);
        const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([(1 - t) * (1 - t) * cur[0] + 2 * t * (1 - t) * c[0] + t * t * to[0], (1 - t) * (1 - t) * cur[1] + 2 * t * (1 - t) * c[1] + t * t * to[1]]); }
        walls.push(pts); poly.push(...pts.slice(1)); cur = to; }
    }
    area.closePath();
    return { area, wall, rot, kind, walls, poly };
  }
  const PEN = { cap: [.62, .12], band: [.5, .62], wedge: [.84, .16], three: [.66, .32], full: [.62, .62] };
  const rotPt = ([u, v], r) => { for (let i = 0; i < r; i++) [u, v] = [1 - v, u]; return [u, v]; };
  /* the road's centre line, as points in tile units */
  function roadLine(def, g) {
    const pts = [], hasMon = def.s.some(q => q.t === 'cloister'), city = def.s.find(q => q.t === 'city');
    if (g.e.length === 2) { const [a, b] = g.e.map(e => MID[e]); const opp = (g.e[0] + 2) % 4 === g.e[1];
      for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(opp ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * .5 + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * .5 + t * t * b[1]]); } }
    else { const a = MID[g.e[0]], end = city && city.e.length === 3 ? .3 : hasMon ? .2 : .07; const b = [.5 + (a[0] - .5) * end * 2, .5 + (a[1] - .5) * end * 2]; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
    return pts;
  }
  let grassCv = null;
  function grass() {
    if (grassCv) return grassCv; const c = document.createElement('canvas'); c.width = c.height = PX; const x = c.getContext('2d'), r = srand(7);
    const g = x.createLinearGradient(0, 0, PX, PX); g.addColorStop(0, '#6fa83e'); g.addColorStop(1, '#5c9634'); x.fillStyle = g; x.fillRect(0, 0, PX, PX);
    for (let i = 0; i < 2600; i++) { const px = r() * PX, py = r() * PX, l = 3 + r() * 6; x.strokeStyle = `hsla(${88 + r() * 30},${45 + r() * 25}%,${26 + r() * 22}%,.55)`; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 3, py - l); x.stroke(); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `hsla(${85 + r() * 20},40%,${32 + r() * 10}%,.25)`; x.beginPath(); x.ellipse(r() * PX, r() * PX, 20 + r() * 40, 12 + r() * 25, r() * 3, 0, 7); x.fill(); }
    return (grassCv = c);
  }
  const art = {};
  /* paint tile type t (unrotated) and work out where its houses, trees, chapel and meeple spots go */
  function tileArt(t) {
    if (art[t]) return art[t];
    let res = null;
    const tex = E.tex.canvas('cctile' + t, PX, PX, (x) => { res = paint(t, x); }, true); tex.anisotropy = 4;
    return (art[t] = Object.assign(res, { cv: tex.image, tex }));
  }
  function paint(t, x) {
    const def = TILES[t], r = srand(t * 977 + 13), S = PX;
    x.drawImage(grass(), 0, 0);
    const cities = def.s.map((g, i) => g.t === 'city' ? Object.assign(cityShape(g.e), { i, pen: g.pen }) : null);
    const roads = def.s.map(g => g.t === 'road' ? roadLine(def, g) : null), mon = def.s.findIndex(g => g.t === 'cloister');
    const inCity = (u, v) => cities.some(c => { if (!c) return false; const [a, b] = rotPt([u, v], (4 - c.rot) % 4); return x.isPointInPath(c.area, a, b); });
    const nearRoad = (u, v, d) => roads.some(p => p && p.some(q => Math.hypot(q[0] - u, q[1] - v) < d));
    const withRot = (rot, fn) => { x.save(); x.translate(S / 2, S / 2); x.rotate(rot * Math.PI / 2); x.translate(-S / 2, -S / 2); x.scale(S, S); fn(); x.restore(); };
    /* farmland: ploughed strips and ripe wheat in some fields, and now and then a pond */
    const patches = Math.floor(r() * 2.4);
    for (let k = 0; k < patches; k++) { const u = .2 + r() * .6, v = .2 + r() * .6; if (inCity(u, v)) continue; x.save(); x.translate(u * S, v * S); x.rotate(r() * Math.PI); const w = S * (.22 + r() * .2), h = S * (.14 + r() * .12), wheat = r() < .5;
      x.fillStyle = wheat ? '#c9b04a' : '#7a5a34'; x.globalAlpha = .85; x.beginPath(); x.roundRect ? x.roundRect(-w / 2, -h / 2, w, h, 10) : x.rect(-w / 2, -h / 2, w, h); x.fill();
      x.strokeStyle = wheat ? 'rgba(240,215,110,.9)' : 'rgba(60,40,20,.6)'; x.lineWidth = 2.5; for (let yy = -h / 2 + 5; yy < h / 2; yy += 7) { x.beginPath(); x.moveTo(-w / 2 + 4, yy); x.lineTo(w / 2 - 4, yy); x.stroke(); } x.globalAlpha = 1; x.restore(); }
    if (!def.s.some(g => g.t === 'city') && r() < .3) { const u = .25 + r() * .5, v = .25 + r() * .5; if (!nearRoad(u, v, .2) && !(mon >= 0)) {
      x.fillStyle = 'rgba(40,70,20,.45)'; x.beginPath(); x.ellipse(u * S, v * S + 3, S * .11, S * .075, .3, 0, 7); x.fill();
      const pg = x.createRadialGradient(u * S - 6, v * S - 4, 3, u * S, v * S, S * .1); pg.addColorStop(0, '#9fdcff'); pg.addColorStop(1, '#2f7fb8'); x.fillStyle = pg; x.beginPath(); x.ellipse(u * S, v * S, S * .1, S * .065, .3, 0, 7); x.fill();
      x.strokeStyle = '#3f6a22'; x.lineWidth = 2; for (let k = 0; k < 9; k++) { const a = r() * 7, px = u * S + Math.cos(a) * S * .1, py = v * S + Math.sin(a) * S * .065; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 4, py - 8); x.stroke(); } } }
    /* flowers and meadow detail */
    for (let i = 0; i < 70; i++) { const u = r(), v = r(); if (inCity(u, v) || nearRoad(u, v, .09)) continue; x.fillStyle = ['#f6f1d8', '#f2d34a', '#e98fb5', '#ffffff', '#c9a6f0'][Math.floor(r() * 5)]; x.globalAlpha = .75; x.beginPath(); x.arc(u * S, v * S, 1.6 + r() * 1.6, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    /* roads: a dirt track with darker verges, ruts and pebbles */
    const stroke = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([u, v], i) => i ? x.lineTo(u * S, v * S) : x.moveTo(u * S, v * S)); x.stroke(); };
    roads.forEach(p => { if (!p) return; stroke(p, S * .17, 'rgba(40,60,20,.35)'); stroke(p, S * .14, '#8d6b3e'); stroke(p, S * .115, '#d8bf86'); stroke(p, S * .03, 'rgba(150,115,65,.35)');
      for (let i = 0; i < 26; i++) { const q = p[Math.floor(r() * p.length)]; x.fillStyle = r() < .5 ? 'rgba(120,95,60,.6)' : 'rgba(250,240,210,.7)'; x.beginPath(); x.arc((q[0] + (r() - .5) * .09) * S, (q[1] + (r() - .5) * .09) * S, 1 + r() * 1.5, 0, 7); x.fill(); } });
    const ends = def.s.filter(g => g.t === 'road' && g.e.length === 1).length;
    if (ends >= 3) { x.fillStyle = '#d8bf86'; x.beginPath(); x.arc(S / 2, S / 2, S * .1, 0, 7); x.fill(); x.strokeStyle = '#8d6b3e'; x.lineWidth = 3; x.stroke(); }
    /* cities: paved with stones, edged by a crenellated wall */
    cities.forEach(c => { if (!c) return;
      withRot(c.rot, () => {
        x.save(); x.clip(c.area);
        const g = x.createRadialGradient(.5, .3, .05, .5, .5, .9); g.addColorStop(0, '#d9c49a'); g.addColorStop(1, '#a88c5f'); x.fillStyle = g; x.fillRect(0, 0, 1, 1);
        for (let i = 0; i < 140; i++) { x.fillStyle = `hsla(${32 + r() * 12},${25 + r() * 20}%,${48 + r() * 25}%,.55)`; const u = r(), v = r(), w = .025 + r() * .03; x.fillRect(u, v, w, w * .7); }
        x.restore();
        x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = .07; x.stroke(c.wall);
        x.strokeStyle = '#7d6a55'; x.lineWidth = .055; x.stroke(c.wall); x.strokeStyle = '#b4a184'; x.lineWidth = .028; x.stroke(c.wall);
        x.setLineDash([.022, .022]); x.strokeStyle = '#5c4c3c'; x.lineWidth = .03; x.stroke(c.wall); x.setLineDash([]);
        if (c.pen) { const [u, v] = PEN[c.kind]; x.save(); x.translate(u, v); x.scale(.11, .11);
          x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.moveTo(-.9, -1 + .15); x.lineTo(.9 + .1, -1 + .15); x.lineTo(1, .1 + .15); x.quadraticCurveTo(.1, 1.2, 0, 1.25); x.quadraticCurveTo(-.9, 1.1, -.9, .1); x.fill();
          x.fillStyle = '#1f4fb0'; x.beginPath(); x.moveTo(-1, -1); x.lineTo(1, -1); x.lineTo(1, .1); x.quadraticCurveTo(1, .9, 0, 1.2); x.quadraticCurveTo(-1, .9, -1, .1); x.closePath(); x.fill(); x.strokeStyle = '#f2e6c2'; x.lineWidth = .16; x.stroke();
          x.fillStyle = '#f2e6c2'; x.fillRect(-.14, -.8, .28, 1.7); x.fillRect(-.75, -.28, 1.5, .28); x.restore(); }
      }); });
    /* gates where a road meets a wall */
    def.s.forEach((g, i) => { if (g.t !== 'road' || g.e.length !== 1) return; const c = def.s.find(q => q.t === 'city'); if (!c || c.e.length !== 3) return; const p = roads[i], q = p[p.length - 1]; x.fillStyle = '#4a3a2a'; x.beginPath(); x.arc(q[0] * S, q[1] * S, S * .05, Math.PI, 0); x.fill(); });
    /* monastery: a walled garden */
    if (mon >= 0) { x.fillStyle = 'rgba(30,60,15,.3)'; x.beginPath(); x.arc(S / 2, S / 2 + 4, S * .3, 0, 7); x.fill(); x.fillStyle = '#86bb57'; x.beginPath(); x.arc(S / 2, S / 2, S * .28, 0, 7); x.fill();
      x.strokeStyle = '#c9b48a'; x.lineWidth = 5; x.setLineDash([10, 6]); x.beginPath(); x.arc(S / 2, S / 2, S * .28, 0, 7); x.stroke(); x.setLineDash([]);
      x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(S * .34, S * .38, S * .34, S * .28); x.fillStyle = '#d9cdb0'; x.fillRect(S * .33, S * .36, S * .34, S * .28); }
    /* a soft frame so tiles read as tiles */
    const vg = x.createRadialGradient(S / 2, S / 2, S * .45, S / 2, S / 2, S * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,20,5,.28)'); x.fillStyle = vg; x.fillRect(0, 0, S, S);
    x.strokeStyle = 'rgba(40,30,10,.45)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, S - 3, S - 3);
    /* houses inside the cities (positions in tile units, unrotated) */
    const houses = [];
    cities.forEach(c => { if (!c) return; const want = { cap: 5, band: 9, wedge: 8, three: 12, full: 16 }[c.kind]; let tries = 0;
      const pen = c.pen ? rotPt(PEN[c.kind], c.rot) : null;
      while (houses.filter(h => h.c === c.i).length < want && tries++ < 900) { const u = .08 + r() * .84, v = .08 + r() * .84, [a, b] = rotPt([u, v], (4 - c.rot) % 4);
        const inside = x.isPointInPath(c.area, a, b);
        if (!inside || nearRoad(u, v, .1) || (pen && Math.hypot(pen[0] - u, pen[1] - v) < .14) || houses.some(h => Math.hypot(h.u - u, h.v - v) < .105)) continue;
        /* keep clear of the wall */ const edgeOK = [[.055, 0], [-.055, 0], [0, .055], [0, -.055]].every(([du, dv]) => { const [a2, b2] = rotPt([u + du, v + dv], (4 - c.rot) % 4); return x.isPointInPath(c.area, a2, b2); });
        if (!edgeOK) continue; houses.push({ u, v, c: c.i, a: Math.round(r() * 4) * Math.PI / 2 + (r() - .5) * .5, s: 1 + r() * .45, col: r(), k: r() < .45 ? 1 : 0, ch: r() < .5 }); }
      /* bigger cities get a watchtower, and the biggest a keep */
      const mine = houses.filter(h => h.c === c.i); if (c.kind !== 'cap' && mine.length) mine[0].tower = 1; if ((c.kind === 'three' || c.kind === 'full') && mine.length > 2) mine[1].keep = 1; });
    if (ends >= 3) houses.push({ u: .5, v: .5, c: -1, a: r() * 3, s: 1, col: r() });
    /* trees in the fields */
    const trees = []; let tries = 0; const wantT = 2 + Math.floor(r() * 4);
    while (trees.length < wantT && tries++ < 200) { const u = .1 + r() * .8, v = .1 + r() * .8; if (inCity(u, v) || nearRoad(u, v, .13) || (mon >= 0 && Math.hypot(u - .5, v - .5) < .33) || houses.some(h => Math.hypot(h.u - u, h.v - v) < .14) || trees.some(q => Math.hypot(q.u - u, q.v - v) < .15)) continue; trees.push({ u, v, s: .7 + r() * .6, k: Math.floor(r() * 3) }); }
    /* meeple spots for every feature */
    const spotsU = def.s.map((g, i) => {
      if (g.t === 'cloister') return [.5, .69];
      if (g.t === 'road') { const p = roads[i]; return g.e.length === 2 ? p[Math.floor(p.length / 2)] : p[Math.floor(p.length * .45)]; }
      if (g.t === 'city') { const c = cities[i]; return rotPt({ cap: [.36, .1], band: [.5, .3], wedge: [.62, .22], three: [.36, .3], full: [.36, .36] }[c.kind], c.rot); }
      const avg = g.h.reduce((a, h) => [a[0] + HM[h][0] / g.h.length, a[1] + HM[h][1] / g.h.length], [0, 0]); let p = [avg[0] * .7 + .15, avg[1] * .7 + .15];
      const crowded = q => [[0, 0], [.1, 0], [-.1, 0], [0, .13], [0, -.13], [.08, .1], [-.08, -.1], [.08, -.1], [-.08, .1]].some(([du, dv]) => inCity(q[0] + du, q[1] + dv)) || nearRoad(q[0], q[1], .11) || (mon >= 0 && Math.hypot(q[0] - .5, q[1] - .5) < .33) || houses.some(h => Math.hypot(h.u - q[0], h.v - q[1]) < .12);
      for (let k = 0; k < 14 && crowded(p); k++) { const far = g.h.map(h => HM[h]).sort((A, B) => Math.hypot(B[0] - p[0], B[1] - p[1]) - Math.hypot(A[0] - p[0], A[1] - p[1]))[g.h.length - 1]; p = [p[0] + (far[0] - p[0]) * .25, p[1] + (far[1] - p[1]) * .25]; }
      return p;
    });
    /* keep every meeple spot clear: no tree on it, and no house on a knight */
    for (let i = trees.length - 1; i >= 0; i--) if (spotsU.some(q => Math.hypot(q[0] - trees[i].u, q[1] - trees[i].v) < .14)) trees.splice(i, 1);
    def.s.forEach((g, i) => { if (g.t !== 'city') return; const q = spotsU[i]; for (let j = houses.length - 1; j >= 0; j--) if (houses[j].c === i && !houses[j].keep && Math.hypot(q[0] - houses[j].u, q[1] - houses[j].v) < .09) houses.splice(j, 1); });
    return { houses, trees, mon, spots: spotsU, ends, cities: cities.filter(Boolean).map(c => ({ rot: c.rot, kind: c.kind, walls: c.walls, poly: c.poly, pen: c.pen })) };
  }
  const tileUrl = {}; const tileImg = t => tileUrl[t] || (tileUrl[t] = tileArt(t).cv.toDataURL('image/jpeg', .85));
  /* the classic meeple: a flat outline, extruded and bevelled */
  let meepleGeo = null;
  function meepleGeom() {
    if (meepleGeo) return meepleGeo; const s = new T.Shape();
    s.moveTo(-.46, 0); s.lineTo(-.16, 0); s.quadraticCurveTo(0, .3, .16, 0); s.lineTo(.46, 0); s.quadraticCurveTo(.4, .2, .27, .44); s.quadraticCurveTo(.48, .5, .54, .58); s.quadraticCurveTo(.56, .7, .44, .7); s.lineTo(.2, .72);
    s.absarc(0, .86, .19, -.25, Math.PI + .25, false); s.lineTo(-.44, .7); s.quadraticCurveTo(-.56, .7, -.54, .58); s.quadraticCurveTo(-.48, .5, -.27, .44); s.quadraticCurveTo(-.4, .2, -.46, 0);
    const g = new T.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 3, curveSegments: 12 }); g.translate(0, 0, -.13); g.scale(.175, .175, .175);
    return (meepleGeo = g);
  }
  const SEATC = ['#e0353b', '#2f6fe0', '#25b35a', '#f2c21a', '#4a4a58'];
  const TH = .06, ROT = r => -r * Math.PI / 2;
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [4, 1, 4], target: [0, 0, 0], margin: .03, maxZoom: 5, shadowSize: 14, key: 2.1, keyPos: [-5, 12, 7] });
      const table = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ map: (() => { const t = E.tex.wood('ccwood', '#5a3a20', '#3a2410', '#7a5232', 41); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); return t; })(), roughness: .75 })); table.rotation.x = -Math.PI / 2; table.position.y = -.01; table.receiveShadow = true; st.root.add(table);
      this.tilesG = new T.Group(); st.root.add(this.tilesG); this.marks = new T.Group(); st.root.add(this.marks); this.meeplesG = new T.Group(); st.root.add(this.meeplesG); this.fx = new T.Group(); st.root.add(this.fx);
      this.sideM = E.mat.plastic(0xcbb991, { roughness: .7 }); this.bodyG = E.roundedBox(.985, TH, .985, .025, .01, 2);
      /* houses and trees: one coloured mesh per tile, built from these parts */
      const wallG = new T.BoxGeometry(.1, .075, .08); wallG.translate(0, .0375, 0);
      const roofG = new T.CylinderGeometry(.062, .062, .11, 3, 1); roofG.rotateZ(Math.PI / 2); roofG.scale(1, .75, .9); roofG.translate(0, .1, 0);
      const trunkG = new T.CylinderGeometry(.012, .016, .06, 6); trunkG.translate(0, .03, 0); const crownG = new T.IcosahedronGeometry(.07, 0); crownG.translate(0, .11, 0);
      this.parts = { wallG, roofG, trunkG, crownG }; this.decoM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, flatShading: true }); this.paveSide = E.mat.plastic(0x9c8b6e, { roughness: .8, clearcoat: 0 });
      this.tileMeshes = {}; this.hk = -1; this.sel = null; this.stageUI = 0;
      st.onUpdate(() => { const tt = E.time * .005; this.marks.children.forEach(m => { if (m.userData.pulse) m.material.opacity = .35 + Math.sin(tt + m.userData.pulse) * .18; }); if (this.ghostM) this.ghostM.position.y = TH + .03 + Math.sin(tt * 1.4) * .012; });
      return st;
    }
    /* ---------------- the land ---------------- */
    tileMesh(t, r) {
      const a = tileArt(t), g = new T.Group(), body = new T.Mesh(this.bodyG, this.sideM); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const top = new T.Mesh(new T.PlaneGeometry(.985, .985), this.topM(t)); top.rotation.x = -Math.PI / 2; top.position.y = TH + .001; top.receiveShadow = true; g.add(top);
      if (a.mon >= 0) g.add(this.chapel());
      this.decoCache = this.decoCache || {}; if (!(t in this.decoCache)) this.decoCache[t] = this.deco(t); g.add(this.decoCache[t].clone());
      g.rotation.y = ROT(r); return g;
    }
    topM(t) { this.tops = this.tops || {}; return this.tops[t] || (this.tops[t] = new T.MeshStandardMaterial({ map: tileArt(t).tex, roughness: .85, bumpMap: tileArt(t).tex, bumpScale: .006 })); }
    chapel() {
      const g = new T.Group(), stone = E.mat.plastic(0xe8dcc0, { roughness: .8, clearcoat: 0 }), roof = E.mat.plastic(0xb5452f, { roughness: .55 }); g.scale.setScalar(1.25); g.position.y = -TH * .25;
      const body = new T.Mesh(new T.BoxGeometry(.3, .14, .2), stone); body.position.y = TH + .07; body.castShadow = true; g.add(body);
      const rf = new T.Mesh(new T.CylinderGeometry(.13, .13, .32, 3), roof); rf.rotation.z = Math.PI / 2; rf.scale.set(1, 1, .82); rf.position.y = TH + .19; rf.castShadow = true; g.add(rf);
      const tw = new T.Mesh(new T.BoxGeometry(.09, .3, .09), stone); tw.position.set(-.12, TH + .15, 0); tw.castShadow = true; g.add(tw);
      const sp = new T.Mesh(new T.ConeGeometry(.075, .14, 4), roof); sp.rotation.y = Math.PI / 4; sp.position.set(-.12, TH + .37, 0); sp.castShadow = true; g.add(sp);
      const cr = new T.Mesh(new T.BoxGeometry(.012, .06, .012), E.mat.metal(0xd8b04a)); cr.position.set(-.12, TH + .47, 0); g.add(cr); const cr2 = new T.Mesh(new T.BoxGeometry(.035, .012, .012), cr.material); cr2.position.set(-.12, TH + .46, 0); g.add(cr2);
      return g;
    }
    worldOf(k, u, v, r) { const [x, y] = unkey(k), [a, b] = rotPt([u, v], r); return new T.Vector3(x + a - .5, TH, y + b - .5); }
    /* everything that stands on a tile, merged into one coloured mesh (tile-local, unrotated): walls, towers, houses, trees, banners */
    deco(t) {
      const a = tileArt(t), pos = [], nor = [], col = [], m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), up = new T.Vector3(0, 1, 0), PL = .018;
      const put = (geo, mtx, color) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mtx); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position.array, n = g.attributes.normal.array, lc = new T.Color(color); if (lc.convertSRGBToLinear) lc.convertSRGBToLinear(); for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(lc.r, lc.g, lc.b); } };
      const at = (x, y, z, rotY = 0, sx = 1, sy = 1, sz = 1) => m4.compose(new T.Vector3(x - .5, y, z - .5), q.setFromAxisAngle(up, rotY), new T.Vector3(sx, sy, sz));
      const G = this.G || (this.G = {
        box: new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), cyl: new T.CylinderGeometry(.5, .5, 1, 12).translate(0, .5, 0), cone: new T.ConeGeometry(.5, 1, 12).translate(0, .5, 0), cone4: new T.ConeGeometry(.5, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0),
        prism: new T.CylinderGeometry(.5, .5, 1, 3, 1).rotateZ(Math.PI / 2).scale(1, .75, 1).translate(0, .38, 0), ball: new T.IcosahedronGeometry(.5, 1), ball0: new T.IcosahedronGeometry(.5, 0),
      });
      const STONE = ['#b9a98d', '#a8977b', '#c4b598'], ROOF = ['#b5452f', '#c2582f', '#9a3a2a', '#a8562e', '#8a3226', '#5a5f6e'];
      /* city walls with crenellations, and round towers along them */
      for (const ci of a.cities) for (const wl of ci.walls) {
        const pts = wl.map(p => rotPt(p, ci.rot));
        for (let i = 0; i < pts.length - 1; i++) { const [u0, v0] = pts[i], [u1, v1] = pts[i + 1], len = Math.hypot(u1 - u0, v1 - v0), ang = Math.atan2(u1 - u0, v1 - v0) + Math.PI / 2, mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
          put(G.box, at(mu, TH, mv, ang, len + .004, .062, .034), STONE[i % 3]);
          put(G.box, at(mu, TH + .062, mv, ang, len + .004, .008, .04), '#8e7d62');
          if (i % 2 === 0) put(G.box, at(mu, TH + .07, mv, ang, len * .5, .016, .036), STONE[(i + 1) % 3]); }
        const tw = [pts[Math.floor(pts.length / 2)]]; if (pts.length > 12 && ci.kind !== 'cap') tw.push(pts[4], pts[pts.length - 5]);
        for (const [u, v] of tw) { put(G.cyl, at(u, TH, v, 0, .068, .12, .068), '#b3a285'); put(G.cyl, at(u, TH + .12, v, 0, .078, .012, .078), '#8e7d62'); put(G.cone, at(u, TH + .132, v, 0, .086, .07, .086), '#9a3a2a'); }
      }
      /* buildings: half-timbered and stone houses, chimneys, a watchtower and a keep with its church */
      for (const h of a.houses) {
        const y = TH + (h.c >= 0 ? PL : 0), s2 = h.s, rc = ROOF[Math.floor(h.col * ROOF.length)];
        if (h.keep) { put(G.box, at(h.u, y, h.v, h.a, .15, .16, .15), '#cbbd9f'); put(G.box, at(h.u, y + .16, h.v, h.a, .165, .012, .165), '#9c8b6e'); for (const [dx, dz] of [[-.06, -.06], [.06, -.06], [-.06, .06], [.06, .06]]) put(G.box, at(h.u + dx * Math.cos(h.a) + dz * Math.sin(h.a), y + .172, h.v + dz * Math.cos(h.a) - dx * Math.sin(h.a), h.a, .03, .025, .03), '#b9a98d'); put(G.cone4, at(h.u, y + .172, h.v, h.a, .1, .09, .1), '#5a5f6e'); continue; }
        if (h.tower) { put(G.cyl, at(h.u, y, h.v, 0, .07, .2, .07), '#c4b598'); put(G.cone, at(h.u, y + .2, h.v, 0, .09, .11, .09), '#2f4f8a'); put(G.cyl, at(h.u, y + .31, h.v, 0, .005, .05, .005), '#5a4a3a'); continue; }
        const w = .1 * s2, hh = .07 * s2 * (.9 + h.col * .5), d = .08 * s2;
        if (h.k) { put(G.box, at(h.u, y, h.v, h.a, w, hh, d), '#f4ead2'); put(G.box, at(h.u, y + hh * .5, h.v, h.a, w * 1.01, hh * .1, d * 1.01), '#5a3a22'); put(G.box, at(h.u, y, h.v, h.a, w * 1.01, hh * .12, d * 1.01), '#5a3a22'); }
        else put(G.box, at(h.u, y, h.v, h.a, w, hh, d), STONE[Math.floor(h.col * 3)]);
        put(G.prism, at(h.u, y + hh, h.v, h.a, w * 1.12, d * 1.25 * .62 * 1.4, d * 1.2), rc);
        if (h.ch) put(G.box, at(h.u + Math.cos(h.a) * w * .3, y + hh, h.v - Math.sin(h.a) * w * .3, h.a, .014, .06 * s2, .014), '#7a6a58');
      }
      /* trees: firs, round oaks and bushes */
      for (const tr of a.trees) { const k = tr.s, g = new T.Color().setHSL(.26 + k * .04, .5, .2 + k * .05).getStyle();
        if (tr.k === 0) { put(G.cyl, at(tr.u, TH, tr.v, 0, .012, .04, .012), '#5a3a22'); put(G.cone, at(tr.u, TH + .03 * k, tr.v, 0, .1 * k, .11 * k, .1 * k), g); put(G.cone, at(tr.u, TH + .09 * k, tr.v, 0, .075 * k, .09 * k, .075 * k), g); put(G.cone, at(tr.u, TH + .14 * k, tr.v, 0, .05 * k, .07 * k, .05 * k), g); }
        else if (tr.k === 1) { put(G.cyl, at(tr.u, TH, tr.v, 0, .016, .06 * k, .016), '#6a4a2a'); put(G.ball, at(tr.u, TH + .1 * k, tr.v, 0, .1 * k, .09 * k, .1 * k), g); put(G.ball0, at(tr.u + .03 * k, TH + .13 * k, tr.v - .02 * k, 0, .07 * k, .06 * k, .07 * k), g); put(G.ball0, at(tr.u - .03 * k, TH + .12 * k, tr.v + .02 * k, 0, .06 * k, .055 * k, .06 * k), g); }
        else { put(G.ball0, at(tr.u, TH + .015, tr.v, 0, .07 * k, .045 * k, .07 * k), g); put(G.ball0, at(tr.u + .03, TH + .012, tr.v + .02, 0, .05 * k, .035 * k, .05 * k), g); }
      }
      /* banners over cities with a pennant */
      a.cities.forEach(ci => { if (!ci.pen) return; const [u, v] = rotPt(PEN[ci.kind], ci.rot); put(G.cyl, at(u, TH + PL, v, 0, .008, .2, .008), '#6a5a48'); put(G.box, at(u + .035, TH + PL + .13, v, 0, .07, .055, .004), '#1f4fb0'); put(G.box, at(u + .035, TH + PL + .15, v, 0, .072, .01, .006), '#f2e6c2'); put(G.ball0, at(u, TH + PL + .205, v, 0, .016, .016, .016), '#d8b04a'); });
      /* the monastery: a low garden wall and cypress trees */
      if (a.mon >= 0) { for (let i = 0; i < 28; i++) { const t0 = i / 28 * Math.PI * 2; if (Math.abs(t0 - Math.PI / 2) < .25) continue; put(G.box, at(.5 + Math.cos(t0) * .28, TH, .5 + Math.sin(t0) * .28, -t0, .016, .025, .065), '#c9b48a'); }
        for (const [u, v] of [[.28, .3], [.72, .3], [.3, .72], [.7, .7]]) { put(G.cyl, at(u, TH, v, 0, .01, .02, .01), '#5a3a22'); put(G.ball0, at(u, TH + .075, v, 0, .045, .14, .045), '#2f5a26'); } }
      /* a well where roads meet */
      if (a.ends >= 3) { put(G.cyl, at(.5, TH, .5, 0, .07, .04, .07), '#a8977b'); put(G.cyl, at(.5, TH + .04, .5, 0, .05, .002, .05), '#2f6fa0'); put(G.box, at(.47, TH, .5, 0, .008, .09, .008), '#5a3a22'); put(G.box, at(.53, TH, .5, 0, .008, .09, .008), '#5a3a22'); put(G.prism, at(.5, TH + .09, .5, 0, .09, .05, .08), '#9a3a2a'); }
      const grp = new T.Group();
      if (pos.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = new T.Mesh(g, this.decoM); m.castShadow = true; m.receiveShadow = true; grp.add(m); }
      /* raised stone paving inside the walls, painted with the tile's own picture */
      for (const ci of a.cities) { const shp = new T.Shape(ci.poly.map(p => { const [u, v] = rotPt(p, ci.rot); return new T.Vector2(u, -v); }));
        const g = new T.ExtrudeGeometry(shp, { depth: PL, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(-.5, TH, -.5);
        const P2 = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P2.count; i++) uv.setXY(i, P2.getX(i) + .5, 1 - (P2.getZ(i) + .5));
        const m = new T.Mesh(g, [this.paveM(t), this.paveSide]); m.receiveShadow = true; m.castShadow = true; grp.add(m); }
      return grp;
    }
    paveM(t) { this.paves = this.paves || {}; return this.paves[t] || (this.paves[t] = new T.MeshStandardMaterial({ map: tileArt(t).tex, roughness: .8, bumpMap: tileArt(t).tex, bumpScale: .004 })); }
    rebuildDeco() {}
    addTile(k) { const tl = this.state.board[k]; if (this.tileMeshes[k]) return this.tileMeshes[k]; const g = this.tileMesh(tl.t, tl.r), [x, y] = unkey(k); g.position.set(x, 0, y); this.tilesG.add(g); this.tileMeshes[k] = g; return g; }
    meeple(p, lying) { const g = new T.Group(), m = new T.Mesh(meepleGeom(), E.mat.plastic(new T.Color(SEATC[p % 5]).getHex(), { roughness: .35, clearcoat: .8 })); m.castShadow = true; if (lying) { m.rotation.x = -Math.PI / 2; m.position.y = .032; m.position.z = .092; /* centred on its spot */ } g.add(m); return g; }
    placeMeeples() {
      this.meeplesG.clear(); const s = this.state;
      for (const k in s.board) { const tl = s.board[k]; if (!tl.m) continue; const a = tileArt(tl.t), g = segsOf(tl.t, tl.r)[tl.m.s], sp = a.spots[tl.m.s], mm = this.meeple(tl.m.p, g.t === 'field'); mm.position.copy(this.worldOf(k, sp[0], sp[1], tl.r)); mm.userData.k = k; this.meeplesG.add(mm); }
    }
    frameLand(soft) {
      const s = this.state; let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const k in s.board) { const [x, y] = unkey(k); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1.8, d = y1 - y0 + 1.8, key2 = [x0, x1, y0, y1].join(); if (key2 === this.lastFrame) return; this.lastFrame = key2;
      this.stage.frame({ size: [Math.max(3.5, w), 1, Math.max(3.5, d)], target: new T.Vector3((x0 + x1) / 2, 0, (y0 + y1) / 2 + .3) }, !soft);
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, L = state.last || {};
      if (!prev || !ev || L.t !== 'place') { this.tilesG.clear(); this.tileMeshes = {}; for (const k in state.board) this.addTile(k); this.rebuildDeco(); this.placeMeeples(); this.frameLand(); this.clearSel(); this.syncHud(); return; }
      this.clearSel(); this.ghost(null);
      /* the tile drops into place */
      const g = this.addTile(L.k); const y0 = g.position.y; g.position.y = 1.4; g.rotation.y = ROT(L.r) + .6;
      await E.tween(g.position, { y: y0 }, { dur: 420, ease: 'outBounce' }); E.tween(g.rotation, { y: ROT(L.r) }, { dur: 300, ease: 'outCubic' }); this.ctx.sfx('wood'); this.rebuildDeco();
      if (L.m >= 0) { this.placeMeeplesFrom(prev, L); this.ctx.sfx('clack'); await E.wait(300); }
      this.frameLand(true);
      for (const sc of L.scored || []) await this.showScore(sc, prev);
      if (L.disc) this.ctx.toast('🗑 ' + t('ccDiscard'), 1800);
      if (L.final) { this.ctx.toast('🏁 ' + t('ccFinal'), 2200); await E.wait(600); for (const sc of L.final) await this.showScore(sc, prev, true); }
      this.placeMeeples(); this.syncHud();
    }
    placeMeeplesFrom(prev, L) { const tl = this.state.board[L.k] || {}; const k = L.k, seat = L.seat, a = tileArt(L.tile), g = segsOf(L.tile, L.r)[L.m], sp = a.spots[L.m], mm = this.meeple(seat, g.t === 'field'); mm.position.copy(this.worldOf(k, sp[0], sp[1], L.r)); mm.userData.k = k; const y = mm.position.y; mm.position.y += .8; this.meeplesG.add(mm); E.tween(mm.position, { y }, { dur: 380, ease: 'outBounce' }); }
    async showScore(sc, prev, final) {
      if (!sc.pts && !sc.own.length) { this.ctx.sfx('tock'); return; }
      const t = this.ctx.t, glow = new T.MeshBasicMaterial({ color: new T.Color(sc.own.length ? SEATC[sc.own[0] % 5] : '#ffffff'), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const hl = sc.tiles.map(k => { const [x, y] = unkey(k), m = new T.Mesh(new T.PlaneGeometry(.96, .96), glow); m.rotation.x = -Math.PI / 2; m.position.set(x, TH + .02, y); this.fx.add(m); return m; });
      await E.tween(glow, { opacity: .38 }, { dur: 260 });
      let cx = 0, cz = 0; sc.tiles.forEach(k => { const [x, y] = unkey(k); cx += x / sc.tiles.length; cz += y / sc.tiles.length; });
      this.float(new T.Vector3(cx, .5, cz), '+' + sc.pts, sc.own.length ? SEATC[sc.own[0] % 5] : '#fff'); this.ctx.sfx('claim');
      sc.own.forEach(p => this.ctx.toast(t('ccScored', this.ctx.name(p), sc.pts, t('ccFeat')[sc.type]), 1600));
      for (const mm of this.meeplesG.children) if (sc.meeples.some(q => q.k === mm.userData.k)) { E.tween(mm.position, { y: mm.position.y + .6 }, { dur: 300, ease: 'outCubic' }); E.tween(mm.scale, { x: .01, y: .01, z: .01 }, { dur: 300, delay: 250 }); }
      await E.wait(final ? 650 : 750); await E.tween(glow, { opacity: 0 }, { dur: 260 }); hl.forEach(m => this.fx.remove(m));
    }
    float(pos, text, col) {
      const tex = E.tex.canvas('ccf' + text + col + Math.random(), 192, 96, (x, w, h) => { x.font = '800 64px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(text, w / 2, h / 2); x.fillStyle = col; x.fillText(text, w / 2, h / 2); }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.renderOrder = 50; sp.scale.set(1.3, .65, 1); sp.position.copy(pos); this.fx.add(sp); E.tween(sp.position, { y: pos.y + 1.1 }, { dur: 1300, ease: 'outCubic' }).then(() => this.fx.remove(sp));
    }
    /* ---------------- my turn ---------------- */
    myTurn() { const s = this.state; return s && !s.res && this.my != null && s.turn === this.my && s.cur != null && !this.ctx.spectator(); }
    setTurn(seat) { super.setTurn(seat); this.clearSel(); this.syncHud(); }
    legalBy() { const s = this.state, by = {}; for (const p of placements(s.board, s.cur)) (by[key(p.x, p.y)] = by[key(p.x, p.y)] || []).push(p.r); return by; }
    clearSel() { this.sel = null; this.stageUI = 0; this.hk = -1; this.ghost(null); this.showMarks(); }
    showMarks() {
      this.marks.clear(); if (!this.myTurn()) return; const by = this.legalBy();
      Object.keys(by).sort().forEach((k, i) => { const [x, y] = unkey(k), on = this.sel && this.sel.k === k, hk = this.stageUI === 0 && this.hk >= 0 && this.keys()[this.hk] === k;
        const m = new T.Mesh(new T.PlaneGeometry(.92, .92), new T.MeshBasicMaterial({ color: hk ? 0xffd34d : 0x3dff7a, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, y); m.userData = { k, pulse: i * .7 }; if (!on) this.marks.add(m);
        const ring = new T.Mesh(new T.RingGeometry(.4, .46, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: hk ? 0xffd34d : 0x9dffc0, transparent: true, opacity: .95, depthWrite: false, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .014, y); ring.scale.setScalar(1.45); ring.userData = { k }; if (!on) this.marks.add(ring); });
      this.spotMarks();
    }
    keys() { return Object.keys(this.legalBy()).sort(); }
    /* a floating copy of my tile where I am trying it */
    ghost(sel) {
      if (this.ghostM) { this.stage.root.remove(this.ghostM); this.ghostM = null; }
      if (!sel) return; const s = this.state, g = this.tileMesh(s.cur, sel.r), [x, y] = unkey(sel.k); g.position.set(x, TH + .03, y); this.stage.root.add(g); this.ghostM = g;
    }
    meepleOpts() { const s = this.state, sel = this.sel; if (!sel || s.left[this.my] <= 0) return []; const B = s.board; B[sel.k] = { t: s.cur, r: sel.r, m: null }; const out = []; segsOf(s.cur, sel.r).forEach((g, si) => { if (!featAt(B, sel.k, si).meeples.length) out.push(si); }); delete B[sel.k]; return out; }
    spotMarks() {
      if (this.spotsG) { this.stage.root.remove(this.spotsG); this.spotsG = null; }
      if (!this.sel || !this.myTurn()) return; const s = this.state, a = tileArt(s.cur), G = new T.Group(); this.spotsG = G;
      for (const si of this.meepleOpts()) { const g = segsOf(s.cur, this.sel.r)[si], on = this.sel.m === si, mm = this.meeple(this.my, g.t === 'field');
        mm.children[0].material = mm.children[0].material.clone(); mm.children[0].material.transparent = true; mm.children[0].material.opacity = on ? 1 : .45; mm.scale.setScalar(on ? 1.15 : .85);
        mm.position.copy(this.worldOf(this.sel.k, a.spots[si][0], a.spots[si][1], this.sel.r)); mm.position.y += .03; mm.userData.si = si;
        const hit = new T.Mesh(new T.CylinderGeometry(.13, .13, .4, 10), new T.MeshBasicMaterial({ visible: false })); hit.position.y = .1; hit.userData.si = si; mm.add(hit); G.add(mm); }
      this.stage.root.add(G);
    }
    pick(k) { const by = this.legalBy(); if (!by[k]) return; if (this.sel && this.sel.k === k) return this.turnTile(); this.sel = { k, r: by[k][0], m: -1 }; this.stageUI = 1; this.hk = -1; this.ghost(this.sel); this.showMarks(); this.ctx.sfx('lift'); this.ctx.event && this.ctx.event('spot'); this.syncHud(); }
    turnTile() { if (!this.sel) return; const rs = this.legalBy()[this.sel.k], i = rs.indexOf(this.sel.r); this.sel.r = rs[(i + 1) % rs.length]; this.sel.m = -1; this.ghost(this.sel); this.spotMarks(); this.ctx.sfx('tick'); this.syncHud(); }
    toggleMeeple(si) { if (!this.sel) return; this.sel.m = this.sel.m === si ? -1 : si; this.spotMarks(); this.ctx.sfx('tick'); this.syncHud(); }
    confirm() { if (!this.sel || !this.myTurn()) return; const m = { t: 'place', x: unkey(this.sel.k)[0], y: unkey(this.sel.k)[1], r: this.sel.r, m: this.sel.m }; this.ctx.event && this.ctx.event('place'); this.marks.clear(); if (this.spotsG) { this.stage.root.remove(this.spotsG); this.spotsG = null; } this.ctx.onMove(m); }
    cellAt(x, y) { const p = E.rayPlane(x, y, TH); if (!p) return null; return key(Math.round(p.x), Math.round(p.z)); }
    pointer(type, x, y) {
      if (!this.myTurn()) return;
      if (type === 'move') { const k = this.cellAt(x, y), on = k && this.legalBy()[k]; document.body.style.cursor = on ? 'pointer' : ''; return; }
      if (type !== 'tap') return;
      if (this.spotsG) { const h = E.pick(x, y, this.spotsG.children.flatMap(m => m.children)); if (h) { let o = h.object; while (o && o.userData.si == null) o = o.parent; if (o) return this.toggleMeeple(o.userData.si); } }
      const k = this.cellAt(x, y); if (k && this.legalBy()[k]) this.pick(k);
    }
    /* ---------------- the bar under the land ---------------- */
    syncHud() {
      if (!this.ctx.hud) return; const s = this.state, t = this.ctx.t;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker cc-bar'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const a = b.dataset.act; if (a === 'rot') this.turnTile(); else if (a === 'ok') this.confirm(); else if (a === 'back') { this.clearSel(); this.syncHud(); } else if (a === 'none') this.toggleMeeple(this.sel ? this.sel.m : -1); else if (a === 'tile' && this.sel) this.turnTile(); }); }
      if (!s || s.res) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false; const mine = this.myTurn(), who = s.turn, r = this.sel ? this.sel.r : 0;
      const tileHtml = s.cur != null ? `<button class="cc-tile" data-act="tile" style="--rot:${r * 90}deg"><img src="${tileImg(s.cur)}" alt=""></button>` : '';
      const info = `<div class="cc-info"><b>${mine ? t('ccYourTile') : t('ccTheirTile', this.ctx.name(who))}</b><span>${t('ccLeft', s.deck.length + (s.cur != null ? 1 : 0))}</span>${this.my != null ? `<span class="cc-mp" style="--c:${SEATC[this.my % 5]}">${'●'.repeat(s.left[this.my])}<i>${'●'.repeat(MEEPLES - s.left[this.my])}</i></span>` : ''}</div>`;
      const acts = mine ? (this.sel ? `<div class="tray-act"><button class="ta" data-act="back">${t('ccBack')}</button><button class="ta" data-act="rot">${t('ccRotate')}</button><button class="ta go" data-act="ok">${t('ccPlace')}</button></div><p class="hud-note">${this.sel.m >= 0 ? '🧍 ' + t('ccFeat')[segsOf(s.cur, this.sel.r)[this.sel.m].t] : t('ccTurnHint')}</p>` : `<p class="hud-note">${t('ccSpot')}</p>`) : '';
      this.hudEl.innerHTML = `<div class="cc-row">${tileHtml}${info}</div>${acts}`;
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    hwCycle(d) {
      if (!this.myTurn()) return;
      if (this.stageUI === 0) { const ks = this.keys(); this.hk = ((this.hk < 0 ? (d > 0 ? -1 : 0) : this.hk) + d + ks.length) % ks.length; this.showMarks(); this.ctx.sfx('tick'); return; }
      if (this.stageUI === 1) return this.turnTile();
      const opts = [-1, ...this.meepleOpts()], i = opts.indexOf(this.sel.m); this.sel.m = opts[(i + d + opts.length) % opts.length]; this.spotMarks(); this.ctx.sfx('tick'); this.syncHud();
    }
    hwArrow(dx, dy) { this.hwCycle(dx || dy || 1); }
    hwOk() { if (!this.myTurn()) return; if (this.stageUI === 0) { const ks = this.keys(); if (this.hk < 0) return this.hwCycle(1); return this.pick(ks[this.hk]); } if (this.stageUI === 1) { this.stageUI = 2; this.ctx.sfx('tick'); return; } this.confirm(); }
    hwKey(k) { if (!this.myTurn()) return false; if (k === 'r' || k === 'R') { this.turnTile(); return true; } if (k === 'Enter' && this.sel) { this.confirm(); return true; } if (k === 'Escape' && this.sel) { this.clearSel(); this.syncHud(); return true; } return false; }
    win(res) { (res.winners || []).forEach(w => this.meeplesG.children.forEach((m, j) => GN.hop(m, j * 40, .4))); }
    demo() { const s = rules.init({ n: 2, seed: 9 }); for (let i = 0; i < 9; i++) { const m = ai(s, s.turn, 'normal', srand(i + 3)); if (!m) break; Object.assign(s, rules.apply(s, m, s.turn)); } s.last = {}; this.sync(s, null); }
  }
  GN.register({
    id: 'carc', min: 2, max: 5, soloMax: 4, theme: 'carc', aiPace: 900,
    seatColor: (s, seat) => SEATC[seat % 5],
    chip: (s, seat) => s ? '★' + s.score[seat] + ' 🧍' + s.left[seat] : '',
    myStatus: () => 'ccPickS', overDelay: () => 3000,
    overSub: (res, t, name, me, s) => '',
    hero: () => { const g = new T.Group(); const m = new T.Mesh(meepleGeom(), E.mat.plastic(0xe0353b, { roughness: .35 })); m.scale.setScalar(3); m.position.y = -.35; g.add(m); return [g]; },
    ...rules, ai, View, _test: { TILES, segsOf, edgesOf, feature, featPts, finished, placements, fits, owners, finalScore, key },
  });
})();
