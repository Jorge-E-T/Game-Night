/* Azul (Michael Kiesling, Plan B Games), the official rules.
   100 tiles, 20 in each of 5 colours, are drawn from a bag onto Factory displays (5, 7 or 9 for 2, 3 or 4 players),
   4 tiles each. On your turn take ALL tiles of one colour from one Factory (the rest go to the centre) or ALL tiles
   of one colour from the centre (the first to do so also takes the first-player marker, which costs 1 point).
   Put them on one of your five pattern lines (1 to 5 spaces; one colour per line; not a colour already on that
   row of your wall); extra tiles fall to the floor line. When every tile is taken, each full pattern line moves one
   tile to the wall and scores: 1 point alone, or the length of the joined row plus the joined column.
   Floor tiles cost 1, 1, 2, 2, 2, 3, 3. The game ends after the round in which someone completes a row of the wall:
   +2 per complete row, +7 per complete column, +10 per colour placed 5 times. Most points wins
   (a tie goes to the player with more complete rows). */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { azul: 'Azul' }, tags: { azul: 'Draft tiles, decorate the palace wall' },
      rules: { azul: [
        '<b>2 to 4 players.</b> 100 tiles, 20 in each of 5 colours, go in a bag. Each round <b>4 tiles</b> are drawn onto each <b>Factory</b> (5 Factories for 2 players, 7 for 3, 9 for 4). The first-player marker goes in the centre.',
        '<b>On your turn</b> take <b>all the tiles of one colour</b> from one Factory, and push the rest of that Factory into the centre. Or take all the tiles of one colour from the <b>centre</b>; the first player to take from the centre also takes the <b>first-player marker</b> to their floor line.',
        '<b>Place</b> all the tiles you took on <b>one pattern line</b> (they hold 1 to 5 tiles). A line holds only one colour, and you can\'t use a colour that is already on that row of your wall. Tiles that don\'t fit fall to your <b>floor line</b>. You may also put them all straight on the floor line.',
        '<b>When every tile is taken</b>, each full pattern line moves its rightmost tile to the matching space on your wall; the other tiles of that line are discarded. A tile with no neighbours scores <b>1</b>; otherwise it scores the number of tiles in its joined row plus its joined column (count both only if both are longer than 1).',
        '<b>Floor line:</b> lose 1, 1, 2, 2, 2, 3, 3 points for its tiles (and the marker). Your score never goes below 0. Whoever holds the first-player marker starts the next round.',
        '<b>The end:</b> the game ends after the round in which a player completes a <b>horizontal row</b> of the wall. Bonuses: <b>+2</b> per complete row, <b>+7</b> per complete column, <b>+10</b> for each colour you placed all 5 of. Most points wins; a tie goes to the player with more complete rows.',
      ] },
      ctl: { azul: [
        '<b>Phone:</b> tap a tile on a Factory or in the centre: every tile of that colour there is picked up. Then tap a glowing pattern line on your board, or the floor line. Pinch to zoom, drag to look around.',
        '<b>Computer:</b> click a tile, then click a glowing line on your board. Press Esc to change your mind.',
        '<b>rabbit r1:</b> scroll to choose the tiles, press the side button, then scroll to choose the line and press again.',
      ] },
      tut: { azul: [
        { t: 'Tap a tile on a Factory or in the centre: you take every tile of that colour there.', k: 'Click a tile on a Factory or in the centre.', r: 'Scroll to choose the tiles and press the side button.' },
        { t: 'Now tap a glowing pattern line on your board. Full lines move to your wall at the end of the round.', k: 'Click a glowing line on your board.', r: 'Scroll to choose the line and press the side button.' },
      ] },
      azCol: ['Blue', 'Yellow', 'Red', 'Black', 'White'], azRow: n => `Line ${n}`, azFloor: 'Floor', azCancel: 'Change', azPickS: 'Take tiles', azPlaceS: 'Place tiles',
      azTook: (n, k, c, src) => `${n} took ${k} ${c} from ${src}`, azCentre: 'the centre', azFactory: n => `Factory ${n}`, azFirst: n => `${n} takes the first-player marker`, azTiling: 'Wall tiling', azRound: n => `Round ${n}`,
      azPickHint: 'Pick tiles from a Factory or the centre', azPlaceHint: (k, c) => `Place ${k} ${c}: tap a glowing line`, azScores: (n, p) => `${n}: +${p}`, azEnd: 'A row is complete: final scoring', azBonus: (n, p) => `${n} bonus +${p}`,
    });
    add('es', {
      names: { azul: 'Azul' }, tags: { azul: 'Elige azulejos y decora el muro del palacio' },
      rules: { azul: [
        '<b>De 2 a 4 jugadores.</b> 100 azulejos, 20 de cada uno de 5 colores, van en una bolsa. Cada ronda se ponen <b>4 azulejos</b> en cada <b>Expositor</b> (5 Expositores con 2 jugadores, 7 con 3, 9 con 4). La ficha de jugador inicial va al centro.',
        '<b>En tu turno</b> toma <b>todos los azulejos de un color</b> de un Expositor y empuja el resto al centro. O toma todos los de un color del <b>centro</b>; quien toma primero del centro se lleva también la <b>ficha de jugador inicial</b> a su línea de suelo.',
        '<b>Coloca</b> todos los azulejos tomados en <b>una línea de patrón</b> (caben de 1 a 5). Una línea solo admite un color, y no puedes usar un color que ya esté en esa fila de tu muro. Los que no caben caen a tu <b>línea de suelo</b>. También puedes ponerlos todos directamente en el suelo.',
        '<b>Cuando se han tomado todos</b>, cada línea de patrón completa mueve su azulejo de la derecha a su hueco en el muro; los demás de esa línea se descartan. Un azulejo sin vecinos puntúa <b>1</b>; si no, puntúa los azulejos de su fila unida más los de su columna unida (las dos solo si ambas tienen más de 1).',
        '<b>Línea de suelo:</b> pierdes 1, 1, 2, 2, 2, 3, 3 puntos por sus azulejos (y la ficha). Tu puntuación nunca baja de 0. Quien tiene la ficha de jugador inicial empieza la ronda siguiente.',
        '<b>El final:</b> la partida acaba tras la ronda en la que alguien completa una <b>fila horizontal</b> del muro. Bonificaciones: <b>+2</b> por fila completa, <b>+7</b> por columna completa, <b>+10</b> por cada color colocado 5 veces. Gana quien más puntos tenga; en empate, quien tenga más filas completas.',
      ] },
      ctl: { azul: [
        '<b>Móvil:</b> toca un azulejo de un Expositor o del centro: se recogen todos los de ese color. Luego toca una línea brillante de tu tablero o la línea de suelo. Pellizca para hacer zoom y arrastra para mirar.',
        '<b>Ordenador:</b> haz clic en un azulejo y luego en una línea brillante de tu tablero. Pulsa Esc para cambiar de idea.',
        '<b>rabbit r1:</b> desplázate para elegir los azulejos, pulsa el botón lateral, elige la línea y pulsa otra vez.',
      ] },
      tut: { azul: [
        { t: 'Toca un azulejo de un Expositor o del centro: te llevas todos los de ese color.', k: 'Haz clic en un azulejo de un Expositor o del centro.', r: 'Elige los azulejos y pulsa el botón lateral.' },
        { t: 'Ahora toca una línea brillante de tu tablero. Las líneas completas pasan al muro al final de la ronda.', k: 'Haz clic en una línea brillante de tu tablero.', r: 'Elige la línea y pulsa el botón lateral.' },
      ] },
      azCol: ['Azul', 'Amarillo', 'Rojo', 'Negro', 'Blanco'], azRow: n => `Línea ${n}`, azFloor: 'Suelo', azCancel: 'Cambiar', azPickS: 'Toma azulejos', azPlaceS: 'Coloca azulejos',
      azTook: (n, k, c, src) => `${n} tomó ${k} ${c.toLowerCase()} de ${src}`, azCentre: 'el centro', azFactory: n => `el Expositor ${n}`, azFirst: n => `${n} se lleva la ficha inicial`, azTiling: 'Alicatado del muro', azRound: n => `Ronda ${n}`,
      azPickHint: 'Toma azulejos de un Expositor o del centro', azPlaceHint: (k, c) => `Coloca ${k} ${c.toLowerCase()}: toca una línea brillante`, azScores: (n, p) => `${n}: +${p}`, azEnd: 'Hay una fila completa: puntuación final', azBonus: (n, p) => `${n}, bonificación +${p}`,
    });
  })();

  /* ---------------- rules ---------------- */
  const FIRST = 5, FLOORPEN = [1, 1, 2, 2, 2, 3, 3];
  const wallCol = (r, c) => (c - r + 5) % 5, wallColOf = (r, color) => (color + r) % 5;
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function draw(s) { if (!s.bag.length) { s.bag = s.lid; s.lid = []; } if (!s.bag.length) return -1; const i = Math.floor(rnd(s) * s.bag.length); return s.bag.splice(i, 1)[0]; }
  function fillFactories(s) { s.fac = Array.from({ length: [0, 0, 5, 7, 9][s.n] }, () => { const f = []; for (let k = 0; k < 4; k++) { const c = draw(s); if (c >= 0) f.push(c); } return f; }); s.center = []; s.firstIn = true; }
  const lineOk = (b, r, c) => !b.wall[r][wallColOf(r, c)] && (b.lines[r].n === 0 || (b.lines[r].c === c && b.lines[r].n < r + 1));
  function placeScore(wall, r, c) {
    let h = 1, v = 1; for (let x = c - 1; x >= 0 && wall[r][x]; x--) h++; for (let x = c + 1; x < 5 && wall[r][x]; x++) h++;
    for (let y = r - 1; y >= 0 && wall[y][c]; y--) v++; for (let y = r + 1; y < 5 && wall[y][c]; y++) v++;
    return h > 1 && v > 1 ? h + v : h > 1 ? h : v > 1 ? v : 1;
  }
  const floorPen = f => f.slice(0, 7).reduce((a, _, i) => a + FLOORPEN[i], 0);
  function legalFor(s, seat) {
    if (s.res || seat !== s.turn) return []; const b = s.boards[seat], out = [];
    const srcs = s.fac.map((f, i) => [i, f]).concat([[-1, s.center]]);
    for (const [src, tiles] of srcs) for (const c of new Set(tiles)) { for (let r = 0; r < 5; r++) if (lineOk(b, r, c)) out.push({ t: 'take', src, c, row: r }); out.push({ t: 'take', src, c, row: 5 }); }
    return out;
  }
  function tileWall(s) {
    const L = s.last; L.tiling = [];
    s.boards.forEach((b, seat) => {
      const placed = [];
      for (let r = 0; r < 5; r++) { const ln = b.lines[r]; if (ln.n === r + 1) { const col = wallColOf(r, ln.c); b.wall[r][col] = true; const pts = placeScore(b.wall, r, col); b.score += pts; placed.push({ r, col, c: ln.c, pts }); for (let k = 0; k < r; k++) s.lid.push(ln.c); b.lines[r] = { c: -1, n: 0 }; } }
      const pen = floorPen(b.floor); b.score = Math.max(0, b.score - pen); b.floor.forEach(x => { if (x !== FIRST) s.lid.push(x); }); L.tiling.push({ seat, placed, pen, floor: b.floor.slice() }); b.floor = [];
    });
    const over = s.boards.some(b => b.wall.some(row => row.every(Boolean)));
    if (over) {
      L.bonus = s.boards.map(b => { let p = 0; const rows = b.wall.filter(row => row.every(Boolean)).length; p += rows * 2; for (let c = 0; c < 5; c++) if (b.wall.every(row => row[c])) p += 7; for (let col = 0; col < 5; col++) if ([0, 1, 2, 3, 4].every(r => b.wall[r][wallColOf(r, col)])) p += 10; b.score += p; b.rows = rows; return p; });
      const top = Math.max(...s.boards.map(b => b.score)), best = s.boards.map((b, i) => i).filter(i => s.boards[i].score === top);
      const mr = Math.max(...best.map(i => s.boards[i].rows)); s.res = { winners: best.filter(i => s.boards[i].rows === mr) }; s.phase = 'done'; return;
    }
    s.round++; s.turn = s.nextFirst; fillFactories(s); L.newRound = s.round;
  }
  const rules = {
    init({ n = 2, first = 0, seed }) {
      const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, bag: [], lid: [], fac: [], center: [], firstIn: true, boards: [], turn: first % n, nextFirst: first % n, round: 1, phase: 'pick', res: null, cnt: 0, last: null };
      for (let c = 0; c < 5; c++) for (let k = 0; k < 20; k++) s.bag.push(c);
      s.boards = Array.from({ length: n }, () => ({ lines: Array.from({ length: 5 }, () => ({ c: -1, n: 0 })), wall: Array.from({ length: 5 }, () => Array(5).fill(false)), floor: [], score: 0 }));
      fillFactories(s); return s;
    },
    turn: s => s.res ? -1 : s.turn,
    legal: s => legalFor(s, s.turn),
    apply(s0, m, seat) {
      if (!m || m.t !== 'take' || s0.res || seat !== s0.turn) return s0;
      if (!legalFor(s0, seat).some(x => x.src === m.src && x.c === m.c && x.row === m.row)) return s0;
      const s = GN.clone(s0); s.cnt++; const b = s.boards[seat];
      let took = 0, rest = [], first = false;
      if (m.src >= 0) { const f = s.fac[m.src]; took = f.filter(x => x === m.c).length; rest = f.filter(x => x !== m.c); s.fac[m.src] = []; s.center.push(...rest); }
      else { took = s.center.filter(x => x === m.c).length; s.center = s.center.filter(x => x !== m.c); if (s.firstIn) { s.firstIn = false; first = true; s.nextFirst = seat; b.floor.unshift(FIRST); } }
      let toLine = 0;
      if (m.row < 5) { const ln = b.lines[m.row]; toLine = Math.min(took, m.row + 1 - ln.n); ln.c = m.c; ln.n += toLine; }
      const toFloor = took - toLine; for (let k = 0; k < toFloor; k++) { if (b.floor.length < 7) b.floor.push(m.c); else s.lid.push(m.c); }
      s.last = { t: 'take', seat, src: m.src, c: m.c, row: m.row, took, toLine, toFloor, rest, first };
      if (s.fac.every(f => !f.length) && !s.center.length) tileWall(s);
      else s.turn = (seat + 1) % s.n;
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer ---------------- */
  function ai(s, seat, level = 'normal', r = Math.random) {
    const L = legalFor(s, seat); if (!L.length) return null; const wait = 700 + r() * 600, b = s.boards[seat];
    if (level === 'easy' && r() < .35) return Object.assign({}, L[Math.floor(r() * L.length)], { wait });
    let best = L[0], bv = -1e9;
    for (const m of L) {
      const tiles = m.src >= 0 ? s.fac[m.src] : s.center, took = tiles.filter(x => x === m.c).length; let v = 0, over = took;
      if (m.row < 5) { const ln = b.lines[m.row], need = m.row + 1 - ln.n, put = Math.min(took, need); over = took - put;
        if (put === need) { const w = b.wall.map(x => x.slice()); const col = wallColOf(m.row, m.c); w[m.row][col] = true; v += placeScore(w, m.row, col) * 1.4 + 2; if (level === 'hard') { if (w[m.row].every(Boolean)) v += 3; } }
        else v += put * .8 - (need - put) * .25 + (ln.n ? 1 : 0);
        v += (4 - m.row) * .12;
      } else v -= 1.5;
      const fl = b.floor.length; for (let k = 0; k < over; k++) v -= FLOORPEN[Math.min(6, fl + k)] * 1.3;
      if (m.src < 0 && s.firstIn) v -= level === 'hard' ? .6 : 1.2;
      v += r() * (level === 'hard' ? .3 : 1.2);
      if (v > bv) { bv = v; best = m; }
    }
    return Object.assign({}, best, { wait });
  }

  /* ---------------- art: painted tiles, factory discs, player boards ---------------- */
  const TC = [0x1f5fbf, 0xf2b43a, 0xc8323a, 0x1e1e24, 0xe8eef2], TS = .27;
  function tileTex(c) {
    return E.tex.canvas('aztile' + c, 128, 128, (x, w, h) => {
      const bg = ['#1f5fbf', '#f2b43a', '#c8323a', '#1e1e24', '#eef3f6'][c], fg = ['#d8ecff', '#fff4c8', '#2a0a10', '#3fd0c8', '#2f78c8'][c];
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(1, '#' + new T.Color(bg).multiplyScalar(.78).getHexString()); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = fg; x.fillStyle = fg; x.lineWidth = 5;
      if (c === 0) { /* blue: a white snowflake star */ for (let i = 0; i < 8; i++) { x.save(); x.translate(64, 64); x.rotate(i * Math.PI / 4); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -44); x.moveTo(0, -28); x.lineTo(-10, -38); x.moveTo(0, -28); x.lineTo(10, -38); x.stroke(); x.restore(); } x.beginPath(); x.arc(64, 64, 9, 0, 7); x.fill(); }
      else if (c === 1) { /* yellow: an orange sun of petals */ x.fillStyle = '#e8761e'; for (let i = 0; i < 8; i++) { x.save(); x.translate(64, 64); x.rotate(i * Math.PI / 4); x.beginPath(); x.ellipse(0, -30, 10, 20, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#fff4c8'; x.beginPath(); x.arc(64, 64, 14, 0, 7); x.fill(); }
      else if (c === 2) { /* red: a dark lattice */ for (let i = 16; i < 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); } x.fillStyle = '#f4d24a'; for (let i = 16; i < 128; i += 32) for (let j = 16; j < 128; j += 32) { x.beginPath(); x.arc(i, j, 5, 0, 7); x.fill(); } }
      else if (c === 3) { /* black: a teal eight-point star */ x.beginPath(); for (let i = 0; i < 16; i++) { const rr = i % 2 ? 20 : 46, a = i * Math.PI / 8; x.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } x.closePath(); x.stroke(); x.beginPath(); x.arc(64, 64, 10, 0, 7); x.fill(); }
      else { /* white: blue diamonds */ x.beginPath(); x.moveTo(64, 12); x.lineTo(116, 64); x.lineTo(64, 116); x.lineTo(12, 64); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(64, 36); x.lineTo(92, 64); x.lineTo(64, 92); x.lineTo(36, 64); x.closePath(); x.fill(); }
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
    }, true);
  }
  let tileGeo = null; const tileMats = [];
  function tileMesh(c) {
    if (!tileGeo) tileGeo = E.roundedBox(TS, .11, TS, .035, .02, 2);
    if (!tileMats[c]) tileMats[c] = [E.mat.plastic(TC[c], { roughness: .18, clearcoat: 1 }), new T.MeshPhysicalMaterial({ map: tileTex(c), roughness: .15, clearcoat: 1, clearcoatRoughness: .05 })];
    const g = new T.Group(), body = new T.Mesh(tileGeo, tileMats[c][0]); body.castShadow = true; g.add(body);
    const top = new T.Mesh(new T.PlaneGeometry(TS * .9, TS * .9), tileMats[c][1]); top.rotation.x = -Math.PI / 2; top.position.y = .111; g.add(top); g.userData.c = c; return g;
  }
  function firstMesh() { const g = new T.Group(); const m = new T.Mesh(E.roundedBox(TS, .11, TS, .035, .02, 2), E.mat.plastic(0xf6efe0, { roughness: .3 })); m.castShadow = true; g.add(m);
    const t = new T.Mesh(new T.PlaneGeometry(TS * .9, TS * .9), new T.MeshStandardMaterial({ map: E.tex.canvas('azfirst', 128, 128, (x, w, h) => { x.fillStyle = '#f6efe0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5fbf'; x.font = '900 92px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1', 64, 70); }, true) })); t.rotation.x = -Math.PI / 2; t.position.y = .111; g.add(t); return g; }
  /* player board layout (board-local x, z) */
  const BW = 3.5, BD = 2.6, CELL = .31;
  const lineCell = (r, i) => new T.Vector3(-.18 - (i + .5) * CELL, 0, -.86 + r * CELL);    /* i counts from the right */
  const wallCell = (r, c) => new T.Vector3(.12 + (c + .5) * CELL, 0, -.86 + r * CELL);
  const floorCell = i => new T.Vector3(-1.46 + i * .36, 0, .92);
  function boardTex() {
    return E.tex.canvas('azboard2', 1024, 760, (x, w, h) => {
      const sx = w / BW, sz = h / BD, X = v => (v + BW / 2) * sx, Z = v => (v + BD / 2) * sz;
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e9dcc0'); g.addColorStop(1, '#d6c49c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#8a6a3a'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.strokeStyle = '#b89a62'; x.lineWidth = 3; x.strokeRect(26, 26, w - 52, h - 52);
      const cell = (p, fill, stroke) => { const s2 = CELL * sx * .88; x.fillStyle = fill; x.fillRect(X(p.x) - s2 / 2, Z(p.z) - s2 / 2, s2, s2); x.strokeStyle = stroke; x.lineWidth = 3; x.strokeRect(X(p.x) - s2 / 2, Z(p.z) - s2 / 2, s2, s2); };
      for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) cell(lineCell(r, i), 'rgba(120,90,50,.18)', '#9a7a48');
      const pale = ['#9ab8e6', '#f4d99a', '#e8a0a4', '#8a8a92', '#f6fafc'];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const p = wallCell(r, c); cell(p, pale[wallCol(r, c)], '#7a6038'); x.globalAlpha = .28; const s2 = CELL * sx * .7; x.drawImage(tileTex(wallCol(r, c)).image, X(p.x) - s2 / 2, Z(p.z) - s2 / 2, s2, s2); x.globalAlpha = 1; }
      x.fillStyle = '#7a1e12'; x.font = '700 24px Georgia, serif'; x.textAlign = 'center';
      for (let i = 0; i < 7; i++) { const p = floorCell(i); cell(p, 'rgba(120,40,30,.12)', '#8a4a3a'); x.fillText('−' + FLOORPEN[i], X(p.x), Z(p.z) - CELL * sz * .55); }
      /* arrows from the lines to the wall */
      x.fillStyle = '#8a6a3a'; for (let r = 0; r < 5; r++) { const p = lineCell(r, 0); x.beginPath(); x.moveTo(X(p.x) + 30, Z(p.z) - 8); x.lineTo(X(p.x) + 44, Z(p.z)); x.lineTo(X(p.x) + 30, Z(p.z) + 8); x.fill(); }
    }, true);
  }

  const SEATC = ['#e8323f', '#2f7cf6', '#21b874', '#f2c21a'];
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 64, size: [7.7, .8, 12], target: [0, 0, .45], margin: .02, maxZoom: 3.4, shadowSize: 8, key: 2.1, keyPos: [-3, 12, 6] });
      const table = new T.Mesh(E.roundedBox(10.6, .3, 13.2, .4, .1, 3), E.mat.wood(E.tex.wood('azw', '#4a2e18', '#2a180a', '#6a4426', 31), 0xffffff, { roughness: .45, clearcoat: .5 })); table.position.set(0, -.3, .6); table.receiveShadow = true; st.root.add(table);
      const cloth = new T.Mesh(new T.CircleGeometry(2.55, 64), new T.MeshStandardMaterial({ map: E.tex.canvas('azcloth', 512, 512, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); g.addColorStop(0, '#1e5a6a'); g.addColorStop(1, '#0e2e38'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(240,200,110,.5)'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 12, 0, 7); x.stroke(); }, true), roughness: .9 })); cloth.rotation.x = -Math.PI / 2; cloth.position.y = .002; cloth.receiveShadow = true; st.root.add(cloth);
      this.tiles = new T.Group(); st.root.add(this.tiles); this.marks = new T.Group(); st.root.add(this.marks); this.boardsG = new T.Group(); st.root.add(this.boardsG);
      this.sel = null; this.hk = -1; this.stage2 = false;
      st.onUpdate(() => { for (const m of this.marks.children) if (m.material && m.material.transparent) m.material.opacity = .4 + Math.sin(E.time * .008) * .22; });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    /* where each player's board sits: me in front, then round the table */
    boardSpot(seat) { const s = this.state, me = Math.max(0, this.me()), rel = (seat - me + s.n) % s.n;
      const spots = s.n === 2 ? [[0, 4.4, 0, 1.5], [0, -3.75, Math.PI, 1.05]] : s.n === 3 ? [[0, 4.4, 0, 1.5], [-1.58, -3.55, Math.PI, .85], [1.58, -3.55, Math.PI, .85]] : [[0, 4.4, 0, 1.5], [-2.58, -3.4, Math.PI, .7], [0, -3.4, Math.PI, .7], [2.58, -3.4, Math.PI, .7]];
      const [x, z, ry, sc] = spots[rel]; return { x, z, ry, sc };
    }
    toWorldOnBoard(seat, p) { const b = this.boardSpot(seat), v = p.clone().multiplyScalar(b.sc); v.applyAxisAngle(new T.Vector3(0, 1, 0), b.ry); return v.add(new T.Vector3(b.x, .13, b.z)); }
    facPos(i) { const n = this.state.fac.length, a = -Math.PI / 2 + i / n * Math.PI * 2 + Math.PI, r = n > 7 ? 2.05 : n > 5 ? 1.85 : 1.6; return new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r * .92 - .1); }
    facTile(i, k) { const c = this.facPos(i), o = [[-1, -1], [1, -1], [-1, 1], [1, 1]][k]; return c.clone().add(new T.Vector3(o[0] * .15, .13, o[1] * .15)); }
    centerTile(k, total) { const cols = Math.max(4, Math.ceil(Math.sqrt(total + 1))); const x = (k % cols - (cols - 1) / 2) * .3, z = (Math.floor(k / cols) - 1) * .3; return new T.Vector3(x, .06, z - .1); }
    buildBoards() {
      this.boardsG.clear(); const s = this.state, tex = boardTex(); this.rowHits = [];
      for (let seat = 0; seat < s.n; seat++) {
        const b = this.boardSpot(seat), g = new T.Group(); g.position.set(b.x, 0, b.z); g.rotation.y = b.ry; g.scale.setScalar(b.sc);
        const base = new T.Mesh(E.roundedBox(BW, .1, BD, .08, .02, 2), E.mat.plastic(0xb89a62, { roughness: .6 })); base.receiveShadow = true; base.castShadow = true; g.add(base);
        const top = new T.Mesh(new T.PlaneGeometry(BW * .98, BD * .98), new T.MeshStandardMaterial({ map: tex, roughness: .7 })); top.rotation.x = -Math.PI / 2; top.position.y = .101; top.receiveShadow = true; g.add(top);
        /* name and score plate */
        if (seat !== this.me()) { const plate = new T.Sprite(new T.SpriteMaterial({ map: this.plateTex(seat), depthTest: false, transparent: true })); plate.scale.set(1.5, .36, 1); plate.position.set(0, .5, -BD / 2 - .2); plate.renderOrder = 30; g.add(plate); g.userData.plate = plate; }
        if (seat === this.me()) for (let r = 0; r <= 5; r++) { const hit = new T.Mesh(new T.PlaneGeometry(r < 5 ? (r + 1) * CELL + .1 : 7 * .36 + .1, CELL * .95), new T.MeshBasicMaterial({ visible: false })); hit.rotation.x = -Math.PI / 2; const p = r < 5 ? lineCell(r, 0).clone().add(new T.Vector3(-(r) * CELL / 2, .12, 0)) : new T.Vector3(-1.46 + 3 * .36, .12, .92); hit.position.copy(p); hit.userData.row = r; g.add(hit); this.rowHits.push(hit); }
        this.boardsG.add(g);
      }
    }
    plateTex(seat) { const s = this.state, nm = this.ctx.name(seat), sc = s.boards[seat].score, turn = s.turn === seat && !s.res;
      return E.tex.canvas('azplate' + seat + nm + sc + turn + Math.random(), 384, 92, (x, w, h) => { x.fillStyle = turn ? 'rgba(255,214,90,.95)' : 'rgba(20,16,12,.82)'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, w - 8, h - 8, 40) : x.rect(4, 4, w - 8, h - 8); x.fill(); x.fillStyle = SEATC[seat % 4]; x.beginPath(); x.arc(46, h / 2, 22, 0, 7); x.fill(); x.fillStyle = turn ? '#1a1208' : '#fff'; x.font = '700 38px Fredoka, sans-serif'; x.textBaseline = 'middle'; x.fillText(nm.slice(0, 12), 82, h / 2 + 2); x.textAlign = 'right'; x.font = '800 44px Fredoka, sans-serif'; x.fillText(String(sc), w - 26, h / 2 + 2); }, true); }
    /* put every tile where the state says */
    layout(s) {
      this.tiles.clear(); this.srcTiles = [];
      s.fac.forEach((f, i) => { if (!this.facDiscs || this.facDiscs.length !== s.fac.length) this.makeFacs(s); f.forEach((c, k) => { const m = tileMesh(c); m.position.copy(this.facTile(i, k)); m.rotation.y = (k * 1.3 + i) % .5 - .25; m.userData.src = i; this.tiles.add(m); this.srcTiles.push(m); }); });
      if (!this.facDiscs || this.facDiscs.length !== s.fac.length) this.makeFacs(s);
      const ctr = s.center.slice().sort((a, b) => a - b); ctr.forEach((c, k) => { const m = tileMesh(c); m.position.copy(this.centerTile(k + (s.firstIn ? 1 : 0), ctr.length)); m.userData.src = -1; this.tiles.add(m); this.srcTiles.push(m); });
      if (s.firstIn) { const f = firstMesh(); f.position.copy(this.centerTile(0, ctr.length)); this.tiles.add(f); }
      s.boards.forEach((b, seat) => {
        b.lines.forEach((ln, r) => { for (let i = 0; i < ln.n; i++) { const m = tileMesh(ln.c); m.position.copy(this.toWorldOnBoard(seat, lineCell(r, i))); m.scale.setScalar(this.boardSpot(seat).sc); m.rotation.y = this.boardSpot(seat).ry; this.tiles.add(m); } });
        b.wall.forEach((row, r) => row.forEach((on, c) => { if (!on) return; const m = tileMesh(wallCol(r, c)); m.position.copy(this.toWorldOnBoard(seat, wallCell(r, c))); m.scale.setScalar(this.boardSpot(seat).sc); m.rotation.y = this.boardSpot(seat).ry; this.tiles.add(m); }));
        b.floor.forEach((c, i) => { const m = c === FIRST ? firstMesh() : tileMesh(c); m.position.copy(this.toWorldOnBoard(seat, floorCell(i))); m.scale.setScalar(this.boardSpot(seat).sc); m.rotation.y = this.boardSpot(seat).ry; this.tiles.add(m); });
      });
      this.boardsG.children.forEach((g, seat) => { const p = g.userData.plate; if (p) { p.material.map = this.plateTex(seat); p.material.needsUpdate = true; } });
    }
    makeFacs(s) { if (this.facG) this.stage.root.remove(this.facG); this.facG = new T.Group(); this.facDiscs = s.fac.map((_, i) => { const d = new T.Mesh(new T.CylinderGeometry(.42, .44, .1, 40), new T.MeshStandardMaterial({ map: E.tex.canvas('azfac', 256, 256, (x, w, h) => { x.fillStyle = '#f2e6cc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1f5fbf'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke(); x.strokeStyle = '#c8323a'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.stroke(); for (let k = 0; k < 12; k++) { x.save(); x.translate(128, 128); x.rotate(k * Math.PI / 6); x.fillStyle = k % 2 ? '#f2b43a' : '#1f5fbf'; x.beginPath(); x.arc(0, -104, 6, 0, 7); x.fill(); x.restore(); } }, true), roughness: .7 })); d.position.copy(this.facPos(i)).setY(.05); d.receiveShadow = true; d.castShadow = true; this.facG.add(d); return d; }); this.stage.root.add(this.facG); }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i);
      if (!prev || !ev || prev.n !== state.n || !this.boardsG.children.length) { this.buildBoards(); this.makeFacs(state); this.layout(state); this.clearSel(); this.syncHud(); return; }
      const L = state.last;
      if (L && L.t === 'take') {
        /* the picked tiles fly to the board, the rest of the Factory slides to the centre */
        const flights = []; const seat = L.seat, picked = this.srcTiles.filter(m => m.userData.src === L.src && m.userData.c === L.c);
        let li = 0, fi = prev.boards[seat].floor.length; const startN = prev.boards[seat].lines[L.row] ? prev.boards[seat].lines[L.row].n : 0;
        picked.forEach((m, k) => { const to = (L.row < 5 && li < L.toLine) ? this.toWorldOnBoard(seat, lineCell(L.row, startN + li++)) : this.toWorldOnBoard(seat, floorCell(Math.min(6, (L.first ? 1 : 0) + fi++))); flights.push(this.fly(m, to, k * 70, this.boardSpot(seat).sc, this.boardSpot(seat).ry)); });
        if (L.src >= 0) this.srcTiles.filter(m => m.userData.src === L.src && m.userData.c !== L.c).forEach((m, k) => flights.push(this.fly(m, this.centerTile(prev.center.length + k + (prev.firstIn ? 1 : 0), prev.center.length + L.rest.length), 120 + k * 60, 1, 0)));
        this.ctx.sfx('slide'); await Promise.all(flights); if (this.gone) return; this.ctx.sfx('clack');
        this.ctx.toast(t('azTook', nm(seat), L.took, t('azCol')[L.c], L.src < 0 ? t('azCentre') : t('azFactory', L.src + 1)), 1400);
        if (L.first) this.ctx.toast(t('azFirst', nm(seat)), 1400);
        if (L.tiling) {
          /* end of the round: the full lines move to the wall, one by one */
          await E.wait(500); if (this.gone) return; this.ctx.toast('🧱 ' + t('azTiling'), 1400);
          for (const T2 of L.tiling) for (const p of T2.placed) {
            const m = tileMesh(p.c), sc = this.boardSpot(T2.seat).sc; m.scale.setScalar(sc); m.rotation.y = this.boardSpot(T2.seat).ry; m.position.copy(this.toWorldOnBoard(T2.seat, lineCell(p.r, p.r))); this.tiles.add(m);
            await this.fly(m, this.toWorldOnBoard(T2.seat, wallCell(p.r, p.col)), 0, sc, this.boardSpot(T2.seat).ry, 380); this.ctx.sfx('claim'); this.floatPts(this.toWorldOnBoard(T2.seat, wallCell(p.r, p.col)), '+' + p.pts, '#3ddc97');
          }
          for (const T2 of L.tiling) if (T2.pen) this.floatPts(this.toWorldOnBoard(T2.seat, floorCell(2)), '−' + T2.pen, '#ff6a5a');
          await E.wait(700); if (this.gone) return;
          if (L.bonus) { this.ctx.toast('🏆 ' + t('azEnd'), 2000); L.bonus.forEach((p, i) => { if (p) this.ctx.toast(t('azBonus', nm(i), p), 1800); }); }
          else if (L.newRound) this.ctx.toast(t('azRound', L.newRound), 1400);
        }
      }
      this.layout(state); this.clearSel(); this.syncHud();
    }
    async fly(m, to, delay, sc, ry, dur = 520) { await E.wait(delay); const from = m.position.clone(), o = { t: 0 }, s0 = m.scale.x, r0 = m.rotation.y; await E.tween(o, { t: 1 }, { dur, ease: 'inOutCubic', onUpdate: () => { m.position.lerpVectors(from, to, o.t); m.position.y += Math.sin(o.t * Math.PI) * 1.1; const k = s0 + (sc - s0) * o.t; m.scale.setScalar(k); m.rotation.y = r0 + (ry - r0) * o.t; } }); }
    floatPts(pos, text, col) { const tex = E.tex.canvas('azpts' + text + col + Math.random(), 192, 96, (x, w, h) => { x.font = '800 64px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.7)'; x.strokeText(text, w / 2, h / 2); x.fillStyle = col; x.fillText(text, w / 2, h / 2); }, true);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.renderOrder = 40; sp.scale.set(1, .5, 1); sp.position.copy(pos).setY(.6); this.stage.root.add(sp); E.tween(sp.position, { y: 1.5 }, { dur: 1300, ease: 'outCubic' }).then(() => this.stage.root.remove(sp)); }
    /* ---------------- choosing ---------------- */
    myTurn() { const s = this.state, me = this.me(); return s && !s.res && me >= 0 && s.turn === me && !this.ctx.spectator(); }
    choices() { /* tiles you could take: one entry per (source, colour) */ const s = this.state, out = []; s.fac.forEach((f, i) => new Set(f).forEach(c => out.push({ src: i, c }))); new Set(s.center).forEach(c => out.push({ src: -1, c })); return out; }
    rowsFor(sel) { const s = this.state, me = this.me(); return legalFor(s, me).filter(m => m.src === sel.src && m.c === sel.c).map(m => m.row); }
    clearSel() { this.sel = null; this.stage2 = false; this.hk = -1; this.showMarks(); }
    select(sel) { if (!this.myTurn()) return; this.sel = sel; this.stage2 = true; this.hk = -1; this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('take'); this.showMarks(); this.syncHud(); }
    place(row) { if (!this.sel || !this.myTurn()) return; if (!this.rowsFor(this.sel).includes(row)) { this.ctx.sfx('nope'); return; } const m = { t: 'take', src: this.sel.src, c: this.sel.c, row }; this.ctx.event && this.ctx.event('place'); this.sel = null; this.stage2 = false; this.showMarks(); this.ctx.onMove(m); }
    showMarks() {
      this.marks.clear(); if (!this.state || !this.srcTiles) return; const me = this.me();
      this.srcTiles.forEach(m => GN.setTint(m, 0xffd34d, 0));
      if (!this.myTurn()) return;
      const lift = (m, on) => { m.position.y = (m.userData.src >= 0 ? .13 : .06) + (on ? .08 : 0); };
      this.srcTiles.forEach(m => lift(m, false));
      let cur = this.sel; if (!this.stage2 && this.hk >= 0) cur = this.choices()[this.hk];
      if (cur) this.srcTiles.filter(m => m.userData.src === cur.src && m.userData.c === cur.c).forEach(m => { GN.setTint(m, 0xffd34d, .45); lift(m, true); });
      if (this.stage2 && this.sel) {
        const rows = this.rowsFor(this.sel), hi = this.hk >= 0 ? rows[this.hk % rows.length] : null;
        rows.forEach(r => { const w = r < 5 ? (r + 1) * CELL + .06 : 7 * .36 + .06, p = r < 5 ? lineCell(r, 0).clone().add(new T.Vector3(-r * CELL / 2, 0, 0)) : new T.Vector3(-1.46 + 3 * .36, 0, .92);
          const g = new T.Mesh(new T.PlaneGeometry(w, CELL * .95), new T.MeshBasicMaterial({ color: r === hi ? 0xffd34d : r < 5 ? 0x34d27a : 0xff7a5c, transparent: true, opacity: .5, depthWrite: false, toneMapped: false }));
          const sc = this.boardSpot(me).sc; g.scale.setScalar(sc); g.rotation.set(-Math.PI / 2, 0, this.boardSpot(me).ry); g.position.copy(this.toWorldOnBoard(me, p)).setY(.25); g.renderOrder = 20; this.marks.add(g); });
      }
    }
    pointer(type, x, y) {
      if (type !== 'tap' || !this.myTurn()) return;
      if (this.stage2 && this.rowHits) { const h = E.pick(x, y, this.rowHits); if (h) return this.place(h.object.userData.row); }
      const h = E.pick(x, y, this.srcTiles || []); if (h) { let o = h.object; while (o.parent && o.userData.src == null) o = o.parent; if (o.userData.src != null) return this.select({ src: o.userData.src, c: o.userData.c }); }
      if (this.stage2) { this.clearSel(); this.syncHud(); }
    }
    syncHud() {
      if (!this.ctx.hud) return; const s = this.state, t = this.ctx.t;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.act === 'cancel') { this.clearSel(); this.syncHud(); } else if (b.dataset.row != null) this.place(+b.dataset.row); }); }
      if (!s || s.res || !this.myTurn()) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      if (!this.stage2) this.hudEl.innerHTML = `<p class="hud-note">${t('azPickHint')}</p>`;
      else { const tiles = this.sel.src >= 0 ? s.fac[this.sel.src] : s.center, k = tiles.filter(x => x === this.sel.c).length, rows = this.rowsFor(this.sel);
        this.hudEl.innerHTML = `<p class="hud-note">${t('azPlaceHint', k, t('azCol')[this.sel.c])}</p><div class="tray-act az-rows">${[0, 1, 2, 3, 4, 5].map(r => `<button class="ta ${r === 5 ? '' : 'go'}" data-row="${r}" ${rows.includes(r) ? '' : 'disabled'}>${r < 5 ? t('azRow', r + 1) : t('azFloor')}</button>`).join('')}<button class="ta" data-act="cancel">${t('azCancel')}</button></div>`; }
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    hwCycle(d) { if (!this.myTurn()) return; const L = this.stage2 ? this.rowsFor(this.sel) : this.choices(); if (!L.length) return; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + L.length) % L.length; this.ctx.sfx('tick'); this.showMarks(); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { if (!this.myTurn()) return; if (!this.stage2) { const L = this.choices(); if (this.hk < 0) return this.hwCycle(1); return this.select(L[this.hk % L.length]); } const rows = this.rowsFor(this.sel); if (this.hk < 0) return this.hwCycle(1); this.place(rows[this.hk % rows.length]); }
    hwKey(k) { if (k === 'Escape' && this.stage2) { this.clearSel(); this.syncHud(); return true; } if (this.stage2 && /^[1-5]$/.test(k)) { this.place(+k - 1); return true; } return false; }
    demo() { const s = rules.init({ n: 3, first: 0, seed: 5 }); s.boards[0].lines[2] = { c: 1, n: 2 }; s.boards[0].wall[0][0] = s.boards[0].wall[0][1] = s.boards[0].wall[1][1] = true; s.boards[0].score = 7; this.sync(s, null); }
    dispose() { this.gone = true; if (super.dispose) super.dispose(); }
  }
  GN.register({
    id: 'azul', min: 2, max: 4, soloMax: 3, theme: 'azul', aiPace: 700,
    seatColor: (s, seat) => SEATC[seat % 4],
    chip: (s, seat) => s ? '★' + s.boards[seat].score : '',
    myStatus: () => 'azPickS', overDelay: () => 4200,
    hero: () => { const g = new T.Group(); [0, 1, 2, 3].forEach((c, i) => { const m = tileMesh(c); m.position.set((i % 2 - .5) * .32, 0, (Math.floor(i / 2) - .5) * .32); m.rotation.y = .2; g.add(m); }); g.rotation.x = .5; return [g]; },
    ...rules, ai, View, _test: { legalFor, placeScore, wallCol, wallColOf, floorPen },
  });
})();
