/* Diamant (Bruno Faidutti & Alan R. Moon, Iello): five caves, push your luck.
   35 expedition cards (Iello 2016 rulebook): 15 Treasures (1-17 rubies), 15 Traps (3 each of giant scorpions, snakes, lava pits, rolling boulders and spike traps), 5 Relics worth 5, 7, 8, 10 and 12 (one is added each round, lowest first).
   Each step a card is turned up; then everyone still in the cave secretly chooses Continue or Exit, revealed together.
   Treasure is split equally among the explorers in the cave, the remainder stays on the card. Leavers share the rubies
   left on the cards; a player who leaves alone also takes every Relic in the cave (each worth the points printed on it).
   The second trap of a kind ends the round: everyone still inside loses what they carry, and that trap leaves the game.
   Whoever has the most after five caves wins; ties share the win. Rubies are worth 1, diamonds 5. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { diamant: 'Diamant' }, tags: { diamant: 'Push your luck in five treasure caves' },
      rules: { diamant: [
        'You explore <b>five caves</b>, one per round. The expedition deck has <b>15 Treasure</b> cards (1 to 17 rubies), <b>15 Traps</b> (3 each of giant scorpions, snakes, lava pits, rolling boulders and spike traps) and <b>5 Relics</b> worth 5, 7, 8, 10 and 12 points: one Relic is added each round, the lowest first.',
        'Each step a card is turned up. <b>Treasure:</b> its rubies are shared equally by everyone still in the cave; what can\'t be shared stays on the card. <b>Trap:</b> the first of a kind does nothing, but <b>the second of the same kind ends the round</b>: everyone still inside drops what they carry and runs. That trap card then leaves the game.',
        'Then everyone still in the cave secretly chooses <b>Continue</b> or <b>Exit</b>, and all choices are shown at once.',
        'Leaving players share the rubies left on the cards on their way out (the remainder stays). If <b>only one player leaves</b>, they also take every Relic in the cave, worth the points printed on it (Relics give no rubies; their points count at the end). What you bring out goes in your chest: it is safe for the rest of the game.',
        'The round ends when everyone is out, or a second trap of a kind appears. Rubies left in the cave and Relics nobody took are lost; the cards are shuffled for the next cave.',
        'After the fifth cave, the most rubies wins (a diamond is worth 5 rubies). Ties share the win. Your chest is secret until the end.',
      ] },
      ctl: { diamant: [
        '<b>Phone:</b> tap <b>Continue</b> or <b>Exit</b> when you are in the cave. Pinch or use + and − to look along the path.',
        '<b>Computer:</b> click Continue or Exit, or press C or E.',
        '<b>rabbit r1:</b> scroll between Continue and Exit, press the side button to choose.',
      ] },
      tut: { diamant: [
        { t: 'Treasure is shared by everyone in the cave. Continue to find more, or Exit to make it safe!', k: 'Treasure is shared by everyone in the cave. Continue to find more, or Exit to make it safe!', r: 'Continue for more, or Exit to keep it safe.' },
        { t: 'A second trap of the same kind and everyone inside loses what they carry. Watch the traps!', k: 'A second trap of the same kind and everyone inside loses what they carry. Watch the traps!', r: 'Two of the same trap: you lose it all!' },
        { t: 'Leave alone to grab the leftovers and any Relics for yourself.', k: 'Leave alone to grab the leftovers and any Relics for yourself.', r: 'Leaving alone takes the Relics.' },
      ] },
      dmCave: n => `Cave ${n} of 5`, dmCont: 'Continue', dmExit: 'Exit', dmWaitDec: 'Waiting for the others to choose…', dmChose: 'You chose', dmDecQ: 'Continue into the cave, or exit with your rubies?',
      dmCarry: k => `Carrying ${k}`, dmChest: k => `Chest ${k}`, dmChestQ: 'Chest ?', dmInCamp: 'At camp', dmOut: n => Y(n) ? 'You leave the cave' : `${n} leaves the cave`, dmAllGo: 'Everyone continues!',
      dmLeavers: names => `Leaving: ${names}`, dmTreasure: (k, each) => each ? `${k} rubies: ${each} each` : `${k} rubies: too few to share`, dmTrap: k => `A ${k} trap`, dmTrap2: k => `A second ${k} trap! Everyone inside runs, empty-handed`, dmRelic: 'A Relic! Only a player who leaves alone can take it',
      dmTraps: ['scorpion', 'snake', 'lava pit', 'boulder', 'spike'], dmGot: (n, k) => Y(n) ? `You bring out ${k}` : `${n} brings out ${k}`, dmRelicGot: (n, v) => Y(n) ? `You take the Relics: +${v}` : `${n} takes the Relics: +${v}`,
      dmRoundOver: n => `Cave ${n} is closed`, dmNextCave: 'Next cave', dmFirstCave: 'First cave', dmFirstBy: n => `Waiting for ${n} to open the first cave…`, dmNextBy: n => `Waiting for ${n} to open the next cave…`, dmThisCave: 'This cave', dmTotal: 'Chest', dmPlayS: 'Continue or exit?', dmWaitS: 'Waiting…', dmCampS: 'You are safe at camp', dmRoundS: 'Cave closed',
    });
    add('es', {
      names: { diamant: 'Diamant' }, tags: { diamant: 'Arriésgate en cinco cuevas del tesoro' },
      rules: { diamant: [
        'Exploras <b>cinco cuevas</b>, una por ronda. El mazo tiene <b>15 cartas de Tesoro</b> (de 1 a 17 rubíes), <b>15 Trampas</b> (3 de cada: escorpiones gigantes, serpientes, pozos de lava, rocas rodantes y trampas de pinchos) y <b>5 Reliquias</b> que valen 5, 7, 8, 10 y 12 puntos: cada ronda se añade una Reliquia, empezando por la más baja.',
        'En cada paso se voltea una carta. <b>Tesoro:</b> sus rubíes se reparten por igual entre todos los que siguen en la cueva; lo que no se puede repartir se queda en la carta. <b>Trampa:</b> la primera de un tipo no hace nada, pero <b>la segunda del mismo tipo termina la ronda</b>: todos los que siguen dentro sueltan lo que llevan y huyen. Esa carta de trampa sale del juego.',
        'Luego todos los que siguen en la cueva eligen en secreto <b>Seguir</b> o <b>Salir</b>, y las elecciones se muestran a la vez.',
        'Los que salen se reparten los rubíes que quedan en las cartas al salir (el resto se queda). Si <b>solo sale un jugador</b>, además se lleva todas las Reliquias de la cueva, que valen los puntos impresos en ellas (no dan rubíes; sus puntos cuentan al final). Lo que sacas va a tu cofre: está a salvo el resto de la partida.',
        'La ronda termina cuando todos han salido o aparece una segunda trampa del mismo tipo. Los rubíes que quedan en la cueva y las Reliquias que nadie tomó se pierden; se barajan las cartas para la cueva siguiente.',
        'Tras la quinta cueva gana quien tenga más rubíes (un diamante vale 5 rubíes). Los empates comparten la victoria. Tu cofre es secreto hasta el final.',
      ] },
      ctl: { diamant: [
        '<b>Teléfono:</b> toca <b>Seguir</b> o <b>Salir</b> cuando estés en la cueva. Pellizca o usa + y − para ver el camino.',
        '<b>Computadora:</b> haz clic en Seguir o Salir, o pulsa C o E.',
        '<b>rabbit r1:</b> gira entre Seguir y Salir, y pulsa el botón lateral.',
      ] },
      tut: { diamant: [
        { t: 'El tesoro se reparte entre todos los que están en la cueva. ¡Sigue para encontrar más, o Sal para ponerlo a salvo!', k: 'El tesoro se reparte entre todos los que están en la cueva. ¡Sigue para encontrar más, o Sal para ponerlo a salvo!', r: 'Sigue por más, o Sal para guardarlo.' },
        { t: 'Una segunda trampa del mismo tipo y todos los que siguen dentro lo pierden todo. ¡Cuidado con las trampas!', k: 'Una segunda trampa del mismo tipo y todos los que siguen dentro lo pierden todo. ¡Cuidado con las trampas!', r: '¡Dos trampas iguales y lo pierdes todo!' },
        { t: 'Sal solo para llevarte lo que sobra y las Reliquias.', k: 'Sal solo para llevarte lo que sobra y las Reliquias.', r: 'Salir solo te da las Reliquias.' },
      ] },
      dmCave: n => `Cueva ${n} de 5`, dmCont: 'Seguir', dmExit: 'Salir', dmWaitDec: 'Esperando a que los demás elijan…', dmChose: 'Elegiste', dmDecQ: '¿Sigues en la cueva o sales con tus rubíes?',
      dmCarry: k => `Llevas ${k}`, dmChest: k => `Cofre ${k}`, dmChestQ: 'Cofre ?', dmInCamp: 'En el campamento', dmOut: n => TU(n) ? 'Sales de la cueva' : `${n} sale de la cueva`, dmAllGo: '¡Todos siguen!',
      dmLeavers: names => `Salen: ${names}`, dmTreasure: (k, each) => each ? `${k} rubíes: ${each} cada uno` : `${k} rubíes: muy pocos para repartir`, dmTrap: k => `Una trampa: ${k}`, dmTrap2: k => `¡Otra trampa de ${k}! Todos los de dentro huyen con las manos vacías`, dmRelic: '¡Una Reliquia! Solo quien salga solo puede llevársela',
      dmTraps: ['escorpión', 'serpiente', 'pozo de lava', 'roca rodante', 'pinchos'], dmGot: (n, k) => TU(n) ? `Sacas ${k}` : `${n} saca ${k}`, dmRelicGot: (n, v) => TU(n) ? `Te llevas las Reliquias: +${v}` : `${n} se lleva las Reliquias: +${v}`,
      dmRoundOver: n => `La cueva ${n} se cierra`, dmNextCave: 'Siguiente cueva', dmFirstCave: 'Primera cueva', dmFirstBy: n => `Esperando a que ${n} abra la primera cueva…`, dmNextBy: n => `Esperando a que ${n} abra la siguiente cueva…`, dmThisCave: 'Esta cueva', dmTotal: 'Cofre', dmPlayS: '¿Sigues o sales?', dmWaitS: 'Esperando…', dmCampS: 'Estás a salvo en el campamento', dmRoundS: 'Cueva cerrada',
    });
  })();

  /* the expedition cards: treasures 0-14, traps 15-29 (kind = (id - 15) / 3), relics 30-34 */
  const TREASURE = [1, 2, 3, 4, 5, 5, 7, 7, 9, 11, 11, 13, 14, 15, 17];
  const kind = id => id < 15 ? 't' : id < 30 ? 'h' : 'r', RELIC_V = [5, 7, 8, 10, 12], relicV = id => RELIC_V[id - 30], trapOf = id => Math.floor((id - 15) / 3);
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const inCave = s => [...Array(s.n).keys()].filter(i => s.inside[i]);

  function startRound(s) {
    s.round++; s.relics.push(29 + s.round); /* relic 30 (5 points) in round 1, up to relic 34 (12 points) in round 5 */ /* one more Relic joins the deck each round; Relics never turned up stay in */
    s.deck = shuffle(s, [...Array(30).keys()].filter(id => !s.removed.includes(id)).concat(s.relics));
    s.path = []; s.left = []; s.seen = [0, 0, 0, 0, 0]; s.inside = Array(s.n).fill(true); s.carry = Array(s.n).fill(0); s.dec = {}; s.phase = 'decide'; s.caveLog = Array(s.n).fill(0);
    reveal(s);
  }
  /* turn up the next card and do what it says; a second trap of a kind ends the round */
  function reveal(s) {
    const id = s.deck.pop(), L = s.last; s.path.push(id); s.left.push(0); L.card = id;
    if (kind(id) === 't') { const v = TREASURE[id], who = inCave(s), each = Math.floor(v / who.length); who.forEach(i => { s.carry[i] += each; }); s.left[s.left.length - 1] = v - each * who.length; L.each = each; }
    else if (kind(id) === 'h') { const k = trapOf(id); s.seen[k]++; if (s.seen[k] === 2) { L.trap2 = k; for (const i of inCave(s)) s.carry[i] = 0; s.removed.push(id); return endRound(s); } }
    if (!s.deck.length) return endRound(s);
    s.dec = {}; s.phase = 'decide';
    return s;
  }
  function endRound(s) {
    /* Relics nobody took leave the deck for good */
    s.relics = s.relics.filter(id => !s.path.includes(id)); /* a Relic that came up this round, taken or not, never comes back */
    for (const i of inCave(s)) s.inside[i] = false;
    s.history.push({ round: s.round, got: s.caveLog.slice(), trap: s.last.trap2 != null ? s.last.trap2 : null });
    if (s.round >= 5) { const best = Math.max(...s.chest); s.res = { winners: [...Array(s.n).keys()].filter(i => s.chest[i] === best), chest: s.chest.slice() }; s.phase = 'over'; }
    else s.phase = 'round';
    s.last.end = true; return s;
  }
  /* everyone has chosen: the leavers walk out with their share of the leftovers (and the Relics, if alone) */
  function resolve(s) {
    const L = s.last, out = inCave(s).filter(i => s.dec[i] === 'out');
    L.leavers = out; L.dec = Object.assign({}, s.dec);
    if (out.length) {
      let pool = 0; s.left = s.left.map(r => { const each = Math.floor(r / out.length); pool += each; return r - each * out.length; });
      const relics = out.length === 1 ? s.path.filter(id => kind(id) === 'r' && !s.taken.includes(id)) : [];
      let rv = 0; for (const id of relics) { rv += relicV(id); s.relicsOut++; s.taken.push(id); }
      if (relics.length) { L.relicV = rv; L.relicBy = out[0]; }
      for (const i of out) { const got = s.carry[i] + pool + (relics.length ? rv : 0); s.chest[i] += got; s.caveLog[i] += got; s.carry[i] = 0; s.inside[i] = false; }
      L.pool = pool;
    }
    s.dec = {};
    if (!inCave(s).length) return endRound(s);
    return reveal(s);
  }

  const rules = {
    init({ n = 3, seed }) { return { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, round: 0, relics: [], relicsOut: 0, removed: [], taken: [], chest: Array(n).fill(0), carry: Array(n).fill(0), inside: Array(n).fill(false), deck: [], path: [], left: [], seen: [0, 0, 0, 0, 0], dec: {}, phase: 'start', history: [], mv: 0, res: null, last: {}, caveLog: Array(n).fill(0) }; },
    turn: s => s.res ? -1 : s.phase === 'decide' ? -3 : 0, /* -3: everyone in the cave chooses at once */
    legal(s) { if (s.res) return []; if (s.phase === 'start' || s.phase === 'round') return [{ t: 'next' }]; return []; },
    apply(s, m, seat) {
      if (!m || s.res) return s;
      if (m.t === 'next') { if ((s.phase !== 'start' && s.phase !== 'round') || seat !== 0) return s; s = GN.clone(s); s.mv++; s.last = { t: 'cave' }; startRound(s); s.last.cave = s.round; return s; }
      if (m.t !== 'dec' || s.phase !== 'decide' || !s.inside[seat] || s.dec[seat] || (m.v !== 'go' && m.v !== 'out')) return s;
      s = GN.clone(s); s.mv++; s.dec[seat] = m.v; s.last = { t: 'chose', seat };
      if (inCave(s).every(i => s.dec[i])) { s.last = { t: 'step' }; resolve(s); }
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer: weighs what it carries against the chance of a second trap ---------------- */
  function ai(s, seat, level, rand = Math.random) {
    if (s.res) return null;
    if (s.phase === 'start' || s.phase === 'round') return seat === 0 ? { t: 'next', wait: 2500 } : null;
    if (s.phase !== 'decide' || !s.inside[seat] || s.dec[seat]) return null;
    const wait = 700 + rand() * 1400, who = inCave(s).length;
    const danger = s.seen.reduce((a, c, k) => a + (c === 1 ? (3 - 1 - s.removed.filter(id => trapOf(id) === k && id >= 15 && id < 30).length) : 0), 0) / Math.max(1, s.deck.length);
    const leftover = s.left.reduce((a, b) => a + b, 0), relics = s.path.filter(id => kind(id) === 'r').length, stake = s.carry[seat] + leftover / Math.max(1, who) + relics * 5 / Math.max(1, who);
    const gain = (1 - danger) * (TREASURE.reduce((a, b) => a + b, 0) / 15) / who * .5;
    let out;
    if (level === 'easy') out = rand() < .12 + danger * 1.2 + (s.carry[seat] > 12 ? .2 : 0);
    else out = danger * stake > gain * (level === 'hard' ? 1.05 : .8) + (rand() - .5) * (level === 'hard' ? .6 : 2);
    if (s.round === 5 && level === 'hard') { const lead = s.chest[seat] - Math.max(...s.chest.filter((_, i) => i !== seat)); if (lead > 0 && stake > 0) out = out || danger > .15; }
    return { t: 'dec', v: out ? 'out' : 'go', wait };
  }

  /* ---------------- 3D: a winding cave path of cards, gems and explorers ---------------- */
  const SEAT = ['#ff5c6c', '#ffc94a', '#3ddc97', '#5aa0ff', '#c07bff', '#ff9a4d', '#4fe0e8', '#ff7ac8'];
  const TRAPC = ['#6b4a1f', '#2c5a2e', '#7a2410', '#4f4639', '#33404f']; /* scorpion, snake, lava pit, boulder, spikes */
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const CW = 1.05, CH = 1.45, TY = .3;
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  /* a cut ruby: a gem outline with lit and shaded facets */
  function ruby(x, cx, cy, r, rot) {
    x.save(); x.translate(cx, cy); x.rotate(rot);
    const P = [[0, -r], [r * .8, -r * .35], [r * .62, r * .55], [0, r], [-r * .62, r * .55], [-r * .8, -r * .35]];
    const face = (pts, col) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = col; x.fill(); };
    const C = [0, -r * .1];
    for (let i = 0; i < 6; i++) face([P[i], P[(i + 1) % 6], C], ['#ff5a74', '#e01c3c', '#a80f28', '#c4142f', '#ff3d5c', '#ff8597'][i]);
    face([[-r * .3, -r * .5], [r * .3, -r * .5], [r * .15, -r * .1], [-r * .15, -r * .1]], 'rgba(255,220,228,.9)');
    x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.lineWidth = r * .08; x.strokeStyle = '#5a0614'; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(-r * .35, -r * .45, r * .1, 0, 7); x.fill();
    x.restore();
  }
  /* carved stone frame with a gold inlay, shared by every card */
  function frame(x, w, h, inner, trim) {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#5b4a38'); g.addColorStop(.5, '#3a2e22'); g.addColorStop(1, '#241b13');
    x.fillStyle = g; rr(x, 0, 0, w, h, 26); x.fill();
    for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 240 : 0},${i % 2 ? 210 : 0},${.04 + (i % 5) * .01})`; x.fillRect((i * 97) % w, (i * 53) % h, 3, 3); }
    x.save(); rr(x, 16, 16, w - 32, h - 32, 16); x.clip(); inner(); x.restore();
    x.lineWidth = 5; x.strokeStyle = trim; rr(x, 16, 16, w - 32, h - 32, 16); x.stroke();
    x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.25)'; rr(x, 8, 8, w - 16, h - 16, 21); x.stroke();
    /* little stepped temple marks in the corners */
    x.fillStyle = trim; for (const [cx, cy, sx, sy] of [[16, 16, 1, 1], [w - 16, 16, -1, 1], [16, h - 16, 1, -1], [w - 16, h - 16, -1, -1]]) for (let k = 0; k < 3; k++) { x.fillRect(cx + sx * k * 10 - (sx < 0 ? 10 : 0), cy - (sy < 0 ? 10 : 0), 10, 10); x.fillRect(cx - (sx < 0 ? 10 : 0), cy + sy * k * 10 - (sy < 0 ? 10 : 0), 10, 10); }
  }
  /* hand-drawn trap illustrations (vector, no emoji) */
  function drawTrap(x, t, cx, cy) {
    x.save(); x.translate(cx, cy); x.scale(...[[1.3, 1.3], [1.35, 1.25], [1.1, 1.1], [1.15, 1.15], [1.2, 1.2]][t]); x.lineJoin = x.lineCap = 'round';
    const shade = (r, c0, c1, ox = -.35, oy = -.4) => { const g = x.createRadialGradient(r * ox, r * oy, r * .1, 0, 0, r * 1.2); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
    if (t === 0) { /* giant scorpion seen from above, tail curled over its back */
      x.strokeStyle = '#1a0f08'; x.lineWidth = 6; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(sd * 20, -6 + k * 16); x.quadraticCurveTo(sd * 62, -22 + k * 18, sd * 74, 6 + k * 22); x.stroke(); }
      for (const sd of [-1, 1]) { x.lineWidth = 11; x.strokeStyle = '#3a2210'; x.beginPath(); x.moveTo(sd * 18, -30); x.quadraticCurveTo(sd * 56, -58, sd * 54, -96); x.stroke();
        x.fillStyle = shade(26, '#b57a3a', '#2a170a'); x.beginPath(); x.ellipse(sd * 54, -108, 18, 26, sd * .25, 0, 7); x.fill(); x.fillStyle = '#1a0f08'; x.beginPath(); x.moveTo(sd * 52, -132); x.lineTo(sd * 56, -104); x.lineTo(sd * 46, -128); x.fill(); }
      for (let k = 0; k < 4; k++) { x.fillStyle = shade(30 - k * 3, '#c08444', '#2a170a'); x.beginPath(); x.ellipse(0, -28 + k * 22, 30 - k * 3, 15, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; x.stroke(); }
      /* the tail: segments from the back of the body, curling up and over to the right */
      const tail = [[0, 62], [12, 84], [34, 96], [58, 88], [72, 64], [74, 36], [64, 10]];
      tail.forEach(([px, py], k) => { const r = 15 - k * 1.3; x.fillStyle = shade(r, '#c99050', '#2a170a'); x.beginPath(); x.ellipse(px, py, r, r * .85, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; x.stroke(); });
      x.fillStyle = shade(12, '#d29a58', '#2a170a'); x.beginPath(); x.ellipse(58, -6, 9, 13, -.5, 0, 7); x.fill();
      x.fillStyle = '#1a0f08'; x.beginPath(); x.moveTo(52, -14); x.quadraticCurveTo(40, -34, 26, -28); x.quadraticCurveTo(40, -26, 48, -6); x.closePath(); x.fill();
      x.fillStyle = '#ff4a2a'; for (const sd of [-1, 1]) { x.beginPath(); x.arc(sd * 8, -36, 3.2, 0, 7); x.fill(); }
    } else if (t === 1) { /* coiled snake rising to strike */
      x.lineWidth = 34; const g = x.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, '#1f5a22'); g.addColorStop(.5, '#6fbf3a'); g.addColorStop(1, '#1f5a22'); x.strokeStyle = g;
      x.beginPath(); x.moveTo(-70, 110); x.bezierCurveTo(-120, 40, 90, 70, 50, 10); x.bezierCurveTo(20, -30, -70, -10, -20, -70); x.stroke();
      x.lineWidth = 6; x.strokeStyle = 'rgba(20,50,10,.6)'; x.setLineDash([4, 12]); x.beginPath(); x.moveTo(-70, 110); x.bezierCurveTo(-120, 40, 90, 70, 50, 10); x.bezierCurveTo(20, -30, -70, -10, -20, -70); x.stroke(); x.setLineDash([]);
      x.fillStyle = shade(36, '#8ad44e', '#1f4a18'); x.beginPath(); x.ellipse(-10, -92, 34, 26, -.3, 0, 7); x.fill(); x.strokeStyle = '#123010'; x.lineWidth = 3; x.stroke();
      x.fillStyle = '#ffd23a'; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(-10 + sd * 15, -100, 7, 5, 0, 0, 7); x.fill(); } x.fillStyle = '#111'; for (const sd of [-1, 1]) x.fillRect(-11 + sd * 15, -105, 2.5, 10);
      x.strokeStyle = '#d4182c'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(12, -80); x.lineTo(34, -66); x.lineTo(44, -72); x.moveTo(34, -66); x.lineTo(40, -56); x.stroke();
    } else if (t === 2) { /* a lava pit glowing up through cracked crust */
      x.save(); x.shadowColor = '#ff6a1a'; x.shadowBlur = 50; x.fillStyle = '#2a1a12'; x.beginPath(); x.ellipse(0, 20, 120, 64, 0, 0, 7); x.fill(); x.restore();
      const lg = x.createRadialGradient(0, 18, 6, 0, 18, 110); lg.addColorStop(0, '#fff3a0'); lg.addColorStop(.3, '#ffb21e'); lg.addColorStop(.7, '#e2401a'); lg.addColorStop(1, '#6a120a'); x.fillStyle = lg; x.beginPath(); x.ellipse(0, 20, 104, 52, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(30,14,8,.85)'; for (const [a, b2, r] of [[-60, 10, 18], [30, 36, 22], [70, 4, 14], [-14, 46, 12], [-82, 36, 10]]) { x.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2 + a; x.lineTo(a + Math.cos(an) * r, b2 + Math.sin(an) * r * .55); } x.closePath(); x.fill(); }
      x.fillStyle = 'rgba(255,240,170,.9)'; for (const [a, b2, r] of [[-20, 6, 7], [48, 18, 5], [8, 28, 4]]) { x.beginPath(); x.arc(a, b2, r, 0, 7); x.fill(); }
      x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,150,60,.35)'; x.lineWidth = 8; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(k * 30, -30); x.bezierCurveTo(k * 30 + 16, -60, k * 30 - 16, -84, k * 30, -116); x.stroke(); }
    } else if (t === 3) { /* a great boulder rolling down at you */
      x.strokeStyle = 'rgba(220,200,170,.35)'; x.lineWidth = 6; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(30, 10, 118 + k * 16, Math.PI * .75, Math.PI * 1.15); x.stroke(); }
      x.fillStyle = 'rgba(170,150,120,.35)'; for (const [a, b2, r] of [[-70, 92, 22], [-30, 104, 16], [40, 100, 26], [80, 88, 16]]) { x.beginPath(); x.arc(a, b2, r, 0, 7); x.fill(); }
      x.fillStyle = shade(96, '#b9aea0', '#2e2924', -.35, -.45); x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 92 + Math.sin(i * 2.3) * 7; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
      x.strokeStyle = 'rgba(20,16,12,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-30, -60); x.lineTo(-8, -20); x.lineTo(-24, 14); x.lineTo(6, 52); x.moveTo(-8, -20); x.lineTo(30, -30); x.lineTo(52, 6); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(-36, -44, 26, 14, -.6, 0, 7); x.fill();
    } else { /* a pit of iron spikes */
      x.fillStyle = '#120d0a'; x.beginPath(); x.ellipse(0, 70, 128, 34, 0, 0, 7); x.fill();
      for (let k = -3; k <= 3; k++) { const bx = k * 32, hh = 120 + (k % 2 ? -18 : 6) - Math.abs(k) * 6, sg = x.createLinearGradient(bx - 12, 0, bx + 12, 0); sg.addColorStop(0, '#5d6873'); sg.addColorStop(.45, '#e4ebf2'); sg.addColorStop(1, '#3b444d');
        x.fillStyle = sg; x.beginPath(); x.moveTo(bx - 13, 76); x.lineTo(bx, 76 - hh); x.lineTo(bx + 13, 76); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1.5; x.stroke(); }
      x.fillStyle = '#5a4a3a'; for (const [a, b2, r] of [[-96, 84, 12], [-50, 92, 9], [12, 90, 13], [70, 88, 10], [104, 82, 8]]) { x.beginPath(); x.arc(a, b2, r, 0, 7); x.fill(); }
    }
    x.restore();
  }
  /* a golden idol mask for the relics */
  function drawIdol(x, cx, cy) {
    x.save(); x.translate(cx, cy);
    const gold = x.createLinearGradient(-70, -90, 70, 90); gold.addColorStop(0, '#fff3b0'); gold.addColorStop(.35, '#f0c040'); gold.addColorStop(.7, '#b07810'); gold.addColorStop(1, '#5a3a06');
    x.fillStyle = gold; for (let i = 0; i < 9; i++) { const a = -Math.PI * .9 + i * Math.PI * .8 / 8; x.save(); x.rotate(a + Math.PI / 2); x.beginPath(); x.moveTo(-10, -70); x.lineTo(0, -122); x.lineTo(10, -70); x.closePath(); x.fill(); x.restore(); }
    x.beginPath(); x.moveTo(-62, -66); x.lineTo(62, -66); x.lineTo(54, 46); x.quadraticCurveTo(0, 96, -54, 46); x.closePath(); x.fill(); x.lineWidth = 4; x.strokeStyle = '#5a3a06'; x.stroke();
    x.fillStyle = '#3a2404'; x.fillRect(-56, -46, 112, 8); for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * 12, -18); x.lineTo(sd * 46, -24); x.lineTo(sd * 40, -4); x.lineTo(sd * 14, -4); x.closePath(); x.fill(); }
    x.beginPath(); x.moveTo(-6, -6); x.lineTo(6, -6); x.lineTo(10, 22); x.lineTo(-10, 22); x.closePath(); x.fill(); x.fillRect(-26, 38, 52, 8); x.fillRect(-26, 30, 6, 16); x.fillRect(20, 30, 6, 16);
    x.save(); x.shadowColor = '#7fffe0'; x.shadowBlur = 18; x.fillStyle = '#2fd6b0'; x.beginPath(); x.moveTo(0, -64); x.lineTo(12, -54); x.lineTo(0, -44); x.lineTo(-12, -54); x.closePath(); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(-30, -54, 22, 6, -.2, 0, 7); x.fill();
    x.restore();
  }
  function cardTex(id) {
    return E.tex.canvas('dmc3' + id, 360, 500, (x, w, h) => {
      const k = kind(id); x.textAlign = 'center'; x.textBaseline = 'middle';
      if (k === 't') frame(x, w, h, () => {
        const g = x.createRadialGradient(w / 2, h * .38, 20, w / 2, h * .45, h * .7); g.addColorStop(0, '#ffd98a'); g.addColorStop(.45, '#b9772e'); g.addColorStop(1, '#3b220d'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        /* a heap of rubies: bigger treasures make bigger heaps */
        const v = TREASURE[id], n = Math.min(18, 2 + Math.round(v * 1)); let seed = id * 31 + 7; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        const pos = []; for (let i = 0; i < n; i++) { const row = Math.floor(Math.sqrt(i * 1.6)), y = h * .54 - row * 34, spread = 135 - row * 24; pos.push([w / 2 + (R() - .5) * spread * 2, y + R() * 18, 28 + R() * 14]); }
        pos.sort((a, b) => a[1] - b[1]).forEach(([px, py, r]) => ruby(x, px, py, r, (R() - .5) * .8));
        x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const sx = w * .2 + R() * w * .6, sy = h * .2 + R() * h * .3, r = 6 + R() * 8; x.strokeStyle = 'rgba(255,255,230,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(sx - r, sy); x.lineTo(sx + r, sy); x.moveTo(sx, sy - r); x.lineTo(sx, sy + r); x.stroke(); } x.restore();
        /* the number in a gold medallion */
        const my = h * .78; const mg = x.createLinearGradient(0, my - 60, 0, my + 60); mg.addColorStop(0, '#fff1a8'); mg.addColorStop(.5, '#e2a823'); mg.addColorStop(1, '#8a5a08');
        x.fillStyle = mg; x.beginPath(); x.arc(w / 2, my, 62, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#5a3a06'; x.stroke(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(w / 2, my, 52, 0, 7); x.stroke();
        x.font = `400 ${v >= 10 ? 70 : 84}px "Lilita One", Fredoka, sans-serif`; x.lineWidth = 10; x.strokeStyle = '#3b2300'; x.lineJoin = 'round'; x.strokeText(String(v), w / 2, my + 4); x.fillStyle = '#fff'; x.fillText(String(v), w / 2, my + 4);
      }, '#e2b54a');
      else if (k === 'h') frame(x, w, h, () => {
        const t = trapOf(id), g = x.createRadialGradient(w / 2, h * .45, 10, w / 2, h * .45, h * .62); g.addColorStop(0, TRAPC[t]); g.addColorStop(1, '#0a0605'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        let seed = id * 17 + 3; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2.5; for (let c = 0; c < 4; c++) { let px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); for (let i = 0; i < 6; i++) { px += (R() - .5) * 60; py += (R() - .5) * 60; x.lineTo(px, py); } x.stroke(); }
        drawTrap(x, t, w / 2, h * .5);
        /* a carved red zigzag above and below, like warnings cut into the rock */
        x.strokeStyle = '#c8321e'; x.lineWidth = 4; for (const y of [44, h - 44]) { x.beginPath(); for (let i = 0; i <= 12; i++) { const X = 30 + i * (w - 60) / 12, Y = y + (i % 2 ? -7 : 7); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
      }, '#c8321e');
      else frame(x, w, h, () => {
        const g = x.createRadialGradient(w / 2, h * .42, 10, w / 2, h * .42, h * .6); g.addColorStop(0, '#7fe6ff'); g.addColorStop(.35, '#2a4fb8'); g.addColorStop(1, '#0d0624'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.save(); x.translate(w / 2, h * .42); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.fillStyle = `rgba(190,240,255,${i % 2 ? .06 : .13})`; x.beginPath(); x.moveTo(0, 0); x.lineTo(-18, -h); x.lineTo(18, -h); x.closePath(); x.fill(); } x.restore();
        drawIdol(x, w / 2, h * .42);
        /* the relic's points in a gold medallion */
        const v = relicV(id), my = h * .8; const mg = x.createLinearGradient(0, my - 50, 0, my + 50); mg.addColorStop(0, '#fff1a8'); mg.addColorStop(.5, '#e2a823'); mg.addColorStop(1, '#8a5a08');
        x.fillStyle = mg; x.beginPath(); x.arc(w / 2, my, 50, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#5a3a06'; x.stroke();
        x.font = '400 62px "Lilita One", Fredoka, sans-serif'; x.lineWidth = 9; x.strokeStyle = '#3b2300'; x.lineJoin = 'round'; x.strokeText(String(v), w / 2, my + 3); x.fillStyle = '#fff'; x.fillText(String(v), w / 2, my + 3);
      }, '#7fe3ff');
    }, true);
  }
  let geo = null;
  function cardMesh(id) {
    geo = geo || { body: E.roundedBox(CW, .02, CH, .06, .005, 3), face: (() => { const g = new T.PlaneGeometry(CW * .99, CH * .99); g.rotateX(-Math.PI / 2); return g; })() };
    const g = new T.Group(); g.add(new T.Mesh(geo.body, E.mat.plastic(0x2a1e14, { roughness: .6 }))); const f = new T.Mesh(geo.face, new T.MeshBasicMaterial({ map: cardTex(id), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); f.position.y = .021; g.add(f); return g;
  }
  let gemG = null, gemM = null;
  function gem() { gemG = gemG || new T.OctahedronGeometry(.09, 0); gemM = gemM || new T.MeshPhysicalMaterial({ color: 0xff2440, roughness: .08, metalness: .1, clearcoat: 1, emissive: 0x5a000c, emissiveIntensity: 1, flatShading: true }); const m = new T.Mesh(gemG, gemM); m.castShadow = true; return m; }
  function explorer(col) {
    const g = new T.Group(), m = E.mat.plastic(new T.Color(col).getHex(), { roughness: .35, clearcoat: .6 });
    const body = new T.Mesh(new T.CylinderGeometry(.09, .15, .32, 20), m); body.position.y = .16; g.add(body);
    const head = new T.Mesh(new T.SphereGeometry(.1, 20, 14), m); head.position.y = .4; g.add(head);
    const hat = new T.Mesh(new T.CylinderGeometry(.16, .16, .02, 24), E.mat.plastic(0x6b4a2a)); hat.position.y = .47; g.add(hat); const crown = new T.Mesh(new T.CylinderGeometry(.08, .09, .08, 20), hat.material); crown.position.y = .52; g.add(crown);
    E.markShadows(g, {}); return g;
  }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* where the n-th card of the path lies: a gentle S across the cave floor */
  let COLS = 6;
  const pathPos = (i, n) => { const C = COLS, row = Math.floor(i / C), col = i % C, x = (row % 2 ? C - 1 - col : col) - (C - 1) / 2, rows = Math.ceil(Math.max(1, n) / C), gap = rows > 4 ? Math.min(1.6, 4.8 / (rows - 1)) : 1.6; return { x: x * 1.16, z: -2.6 + row * gap }; }; /* the whole path stays inside a 5-unit circle, clear of the cave walls */

  class View extends GN.BaseView {
    build() {
      const r1 = this.r1 = document.documentElement.classList.contains('r1');
      const st = this.stage = new E.Stage({ elev: r1 ? 66 : 60, size: r1 ? [7.4, 1.2, 6.6] : [7.6, 1.4, 8.4], target: [0, .3, r1 ? .2 : .6], margin: .02, maxZoom: 3, shadowSize: 8, key: .95, hemi: .18, keyColor: 0xffd9a8, keyPos: [-2, 9, 4] });
      this.decor(st);
      /* a cave is lit by its torches, not the sky: turn the ambient reflections down on the rock and floor */
      st.root.traverse(m => { if (m.isMesh && m.material && 'envMapIntensity' in m.material) { m.material = m.material.clone(); m.material.envMapIntensity = .35; } });
      const torch = new T.PointLight(0xffa040, 1.5, 14, 2); torch.position.set(0, 3.4, 1); st.root.add(torch); this.torch = torch;
      this.pathG = new T.Group(); st.root.add(this.pathG);
      this.campG = new T.Group(); this.campG.position.set(0, TY, 4.3); st.root.add(this.campG);
      { const fire = new T.Sprite(new T.SpriteMaterial({ map: this.flameTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); fire.position.set(0, .3, -.42); fire.scale.set(.5, .7, 1); this.campG.add(fire); this.fire = fire;
        const stoneM = E.mat.plastic(0x6b5e52, { roughness: .9 }); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, st2 = new T.Mesh(new T.DodecahedronGeometry(.07, 0), stoneM); st2.position.set(Math.cos(a) * .27, .04, -.42 + Math.sin(a) * .27); st2.rotation.set(k, k * 2, 0); st2.castShadow = true; this.campG.add(st2); } const logs = E.mat.plastic(0x5a3a1e); for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.CylinderGeometry(.04, .04, .42, 8), logs); l.rotation.set(Math.PI / 2, 0, k * 1.05); l.position.set(0, .04, -.42); this.campG.add(l); } const glow = new T.PointLight(0xff8a30, .7, 3, 2); glow.position.set(0, .5, -.42); this.campG.add(glow); }
      this.figs = []; this.cards = []; this.cur = -1;
      const fit = () => { const { W, H } = E.size(), tall = !r1 && W / Math.max(1, H) < .8; if (tall === this.tall && this.fitted) return; this.fitted = true; this.tall = tall; COLS = r1 ? 5 : tall ? 4 : 6; st.frame({ size: r1 ? [6.2, 1, 4.6] : tall ? [5.4, 1.2, 9.6] : [8.2, 1.4, 9.2], target: [0, .3, r1 ? -1.1 : tall ? .8 : .8] }); if (this.state) { this.cards.forEach(c => this.pathG.remove(c.g)); this.cards = []; this.layout(false); } };
      fit(); st.onUpdate(fit);
      st.onUpdate(() => { const tt = E.time; (this.flames || []).forEach((f, i) => { const k = 1 + Math.sin(tt * .017 + i * 2) * .12 + Math.sin(tt * .041 + i) * .06; f.sprite.scale.set(.55 * k, .8 * k, 1); f.light.intensity = 1.3 * k; }); (this.crystals || []).forEach((m, i) => { m.material.emissiveIntensity = .45 + Math.sin(tt * .002 + i) * .18; }); if (gemM) gemM.emissiveIntensity = .9 + Math.sin(tt * .006) * .35; });
      st.onUpdate(() => { if (this.fire) { const k = 1 + Math.sin(E.time * .02) * .1 + Math.sin(E.time * .047) * .05; this.fire.scale.set(.5 * k, .7 * k, 1); } this.torch.intensity = 1.4 + Math.sin(E.time * .011) * .08 + Math.sin(E.time * .023) * .05; });
      return st;
    }
    /* the cave: a continuous wall of layered rock, a packed-earth floor, wall torches, floating dust and a small camp */
    decor(st) {
      let seed = 11; const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      /* floor: packed earth with pebbles, darker toward the walls */
      const floorTex = E.tex.canvas('dmfloor3', 1024, 1024, (x, w, h) => {
        const g = x.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w / 2); g.addColorStop(0, '#6e5339'); g.addColorStop(.65, '#4e3b28'); g.addColorStop(1, '#241a10'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) { const r = 12 + R() * 70; x.fillStyle = R() < .5 ? `rgba(20,12,6,${.05 + R() * .09})` : `rgba(150,120,85,${.03 + R() * .07})`; x.beginPath(); x.ellipse(R() * w, R() * h, r, r * (.5 + R() * .5), R() * 3, 0, 7); x.fill(); }
        for (let i = 0; i < 1100; i++) { const px = R() * w, py = R() * h, r = 1.5 + R() * 5; x.fillStyle = `rgba(${40 + R() * 50},${30 + R() * 35},${20 + R() * 25},.85)`; x.beginPath(); x.ellipse(px, py, r, r * .7, R() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,235,200,.18)'; x.beginPath(); x.arc(px - r * .3, py - r * .3, r * .35, 0, 7); x.fill(); }
        for (let i = 0; i < 7000; i++) { x.fillStyle = R() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,230,190,.08)'; x.fillRect(R() * w, R() * h, 1 + R() * 1.5, 1 + R() * 1.5); }
        x.strokeStyle = 'rgba(15,8,4,.35)'; x.lineWidth = 1.6; for (let c = 0; c < 26; c++) { let px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); for (let i = 0; i < 7; i++) { px += (R() - .5) * 46; py += (R() - .5) * 46; x.lineTo(px, py); } x.stroke(); }
      }, true); floorTex.anisotropy = 8;
      const floor = new T.Mesh(new T.CircleGeometry(6.3, 128), new T.MeshStandardMaterial({ map: floorTex, roughness: .96 })); floor.rotation.x = -Math.PI / 2; floor.position.y = TY - .01; floor.receiveShadow = true; st.root.add(floor);
      /* rock colours: layered strata of warm browns and greys */
      const strata = (y, nn) => { const t = .5 + .5 * Math.sin(y * 5.5 + nn * 2.2), c = new T.Color('#2a1f16').lerp(new T.Color('#5c4a38'), t * .8 + R() * .12); return c.convertSRGBToLinear(); /* vertex colours are read as linear: convert so the rock stays dark */ };
      const noise = (a, y) => Math.sin(a * 7 + y * 2.1) * .5 + Math.sin(a * 13.3 - y * 3.7) * .3 + Math.sin(a * 29.1 + y * 5.3) * .16 + Math.sin(a * 3 + 1.7) * .4;
      const rockM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, flatShading: true });
      { /* the cave wall: one ring of rock, bulging and faceted */
        const geo = new T.CylinderGeometry(6.0, 6.5, 2.8, 200, 16, true), P = geo.attributes.position, cols = [];
        for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), nn = noise(a, y);
          const rr = r - .2 - nn * .3 - (y < -1 ? .08 : 0), yy = y + (y > 1.2 ? Math.sin(a * 37) * .18 + Math.sin(a * 11) * .12 : 0);
          P.setXYZ(i, Math.cos(a) * rr, yy, Math.sin(a) * rr); const c = strata(y, nn).multiplyScalar(1 - (y + 1.4) / 2.8 * .62); cols.push(c.r, c.g, c.b); }
        geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
        const wall = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, flatShading: true, side: T.DoubleSide })); wall.position.y = TY + 1.3; wall.receiveShadow = true; st.root.add(wall);
      }
      /* fallen rocks along the foot of the wall, never on the path */
      for (let i = 0; i < 18; i++) {
        const geo = new T.IcosahedronGeometry(1, 1), P = geo.attributes.position, cols = [];
        for (let k = 0; k < P.count; k++) { const v = new T.Vector3(P.getX(k), P.getY(k), P.getZ(k)), d = 1 + Math.sin(v.x * 3.1 + i) * .14 + Math.sin(v.y * 4.3 - i) * .12 + Math.sin(v.z * 5.7) * .08; v.multiplyScalar(d); P.setXYZ(k, v.x, v.y * .75, v.z); const c = strata(v.y + i, d); cols.push(c.r, c.g, c.b); }
        geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
        const a = (i + R() * .6) / 18 * Math.PI * 2, sc = .26 + R() * .32, r = 5.75 + R() * .3; const m = new T.Mesh(geo, rockM); m.scale.setScalar(sc); m.position.set(Math.cos(a) * r, TY + sc * .3, Math.sin(a) * r); m.rotation.set(R() * 3, R() * 3, R() * 3); m.castShadow = true; m.receiveShadow = true; st.root.add(m);
      }
      /* torches mounted on the wall */
      this.flameTex = E.tex.canvas('dmflame', 128, 192, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .62, 2, w / 2, h * .55, w / 2); g.addColorStop(0, 'rgba(255,250,215,1)'); g.addColorStop(.3, 'rgba(255,190,70,.95)'); g.addColorStop(.7, 'rgba(255,90,20,.45)'); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(w / 2, 0); x.quadraticCurveTo(w, h * .55, w / 2, h); x.quadraticCurveTo(0, h * .55, w / 2, 0); x.fill(); }, true);
      const wood = E.mat.plastic(0x3e2614, { roughness: .75 }), iron = E.mat.plastic(0x26262a, { roughness: .45, metalness: .7 });
      this.flames = [];
      for (const a of [-2.55, -.6, .95, 2.2]) {
        const c = Math.cos(a), sn = Math.sin(a), r0 = 5.5, base = new T.Vector3(c * r0, TY + 1.05, sn * r0), tip = new T.Vector3(c * (r0 - .32), TY + 1.6, sn * (r0 - .32));
        const stick = new T.Mesh(new T.CylinderGeometry(.035, .05, base.distanceTo(tip), 10), wood); stick.position.copy(base).lerp(tip, .5); stick.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tip.clone().sub(base).normalize()); stick.castShadow = true; st.root.add(stick);
        const bracket = new T.Mesh(new T.BoxGeometry(.16, .08, .16), iron); bracket.position.copy(base).lerp(tip, .25); st.root.add(bracket);
        const cup = new T.Mesh(new T.CylinderGeometry(.11, .05, .12, 12), iron); cup.position.copy(tip); st.root.add(cup);
        const sprite = new T.Sprite(new T.SpriteMaterial({ map: this.flameTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); sprite.position.copy(tip).add(new T.Vector3(0, .3, 0)); st.root.add(sprite);
        const light = new T.PointLight(0xff8a30, 1.3, 7, 2); light.position.copy(tip).add(new T.Vector3(-c * .3, .35, -sn * .3)); st.root.add(light);
        this.flames.push({ sprite, light });
      }
      /* dust drifting slowly through the torchlight */
      { const n = 170, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 4.8; pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = TY + .2 + R() * 2.6; pos[i * 3 + 2] = Math.sin(a) * r; }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
        const dot = E.tex.canvas('dmdust', 32, 32, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,230,190,1)'); g.addColorStop(1, 'rgba(255,230,190,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }, true);
        const pts = new T.Points(geo, new T.PointsMaterial({ map: dot, size: .06, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, color: 0xffd9a0 })); st.root.add(pts);
        let last = E.time; st.onUpdate(() => { const dt = Math.min(100, E.time - last); last = E.time; for (let i = 0; i < n; i++) { let y = pos[i * 3 + 1] + dt * .00006 * (1 + (i % 5) * .3); if (y > TY + 2.9) y = TY + .2; pos[i * 3 + 1] = y; pos[i * 3] += Math.sin(E.time * .0004 + i) * dt * .00002; } geo.attributes.position.needsUpdate = true; }); }
      /* darkness gathering toward the walls */
      const vig = new T.Mesh(new T.RingGeometry(4.0, 6.3, 96), new T.MeshBasicMaterial({ map: E.tex.canvas('dmvig2', 256, 4, (x, w) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, 0, w, 4); }), transparent: true, depthWrite: false }));
      { const uv = vig.geometry.attributes.uv, pos = vig.geometry.attributes.position; for (let i = 0; i < uv.count; i++) { const d = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (d - 4.0) / 2.3, .5); } }
      vig.rotation.x = -Math.PI / 2; vig.position.y = TY - .005; st.root.add(vig);
      /* the camp: supply crates and a bedroll beside the fire */
      const crateM = E.mat.wood(E.tex.wood('dmcrate', '#8a6a44', '#4a3018', '#a07a50', 7), 0xffffff, { roughness: .7 });
      for (const [x0, sc, ry] of [[-1.25, .34, .3], [-1.62, .24, -.4], [1.3, .3, -.2]]) { const c = new T.Mesh(E.roundedBox(sc, sc, sc, .02, .01, 2), crateM); c.position.set(x0, TY + sc / 2, 4.15); c.rotation.y = ry; c.castShadow = true; c.receiveShadow = true; st.root.add(c); }
      const roll = new T.Mesh(new T.CylinderGeometry(.09, .09, .5, 18), E.mat.plastic(0x8a2a22, { roughness: .8 })); roll.rotation.z = Math.PI / 2; roll.position.set(1.0, TY + .09, 4.55); roll.castShadow = true; st.root.add(roll);
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    layout(animLast) {
      const s = this.state;
      /* the path */
      while (this.cards.length > s.path.length) { const c = this.cards.pop(); this.pathG.remove(c.g); }
      s.path.forEach((id, i) => {
        let c = this.cards[i]; if (!c || c.id !== id) { if (c) this.pathG.remove(c.g); const g = cardMesh(id); E.markShadows(g, {}); this.pathG.add(g); c = this.cards[i] = { id, g, gems: [] }; const p = pathPos(i, s.path.length); g.position.set(p.x, TY, p.z); g.rotation.y = ((id * 13) % 7 - 3) * .03; if (animLast && i === s.path.length - 1) GN.dropIn(g, { height: 1.6, dur: 420 }); }
        { const p = pathPos(i, s.path.length); if (Math.abs(c.g.position.z - p.z) > .01 && !E.isTweening(c.g.position)) E.tween(c.g.position, { z: p.z }, { dur: 300 }); }
        const want = Math.min(12, s.left[i] || 0); while (c.gems.length > want) c.g.remove(c.gems.pop()); while (c.gems.length < want) { const m = gem(), k = c.gems.length; m.position.set(Math.cos(k * 2.3) * .22, .1 + Math.floor(k / 6) * .09, Math.sin(k * 2.3) * .3); m.rotation.set(k, k * 2, 0); c.g.add(m); c.gems.push(m); if (animLast && i === s.path.length - 1) { m.scale.setScalar(.01); E.tween(m.scale, { x: 1, y: 1, z: 1 }, { dur: 380, delay: 300 + k * 40, ease: 'outBack' }); } }
      });
      /* explorers: in the cave at the end of the path; out at camp */
      const end = s.path.length ? pathPos(s.path.length - 1, s.path.length) : { x: -(COLS - 1) * .58, z: -2.6 }, inside = [...Array(s.n).keys()].filter(i => s.inside[i]), out = [...Array(s.n).keys()].filter(i => !s.inside[i]);
      for (let i = 0; i < s.n; i++) {
        if (!this.figs[i]) { this.figs[i] = explorer(SEAT[i % 8]); this.figs[i].scale.setScalar(1.4); this.stage.root.add(this.figs[i]); }
        const f = this.figs[i], k = s.inside[i] ? inside.indexOf(i) : out.indexOf(i);
        const to = s.inside[i] ? { x: end.x + (k % 4 - 1.5) * .3, z: end.z + .95 + Math.floor(k / 4) * .3 } : { x: (k - (out.length - 1) / 2) * .7, z: 4.3 };
        E.tween(f.position, { x: to.x, y: TY + .02, z: to.z }, { dur: 420, ease: 'outCubic' });
        const decided = s.phase === 'decide' && s.dec[i]; f.scale.setScalar(decided ? 1.58 : 1.4);
      }
      /* a chosen explorer lifts a little; names and rubies are in the top chips */
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, L = state.last || {}, nm = i => this.ctx.name(i), me = this.ctx.mySeat();
      const newCard = prev && state.path.length && (state.path.length > prev.path.length || state.round !== prev.round);
      if (ev && (L.t === 'step' || L.t === 'cave')) {
        if (L.t === 'cave') { this.cards.forEach(c => this.pathG.remove(c.g)); this.cards = []; this.ctx.toast(t('dmCave', state.round), 1500); this.ctx.sfx('slide'); }
        if (L.leavers && L.leavers.length) { this.ctx.toast(t('dmLeavers', L.leavers.map(nm).join(', ')), 1800); if (L.relicV) this.ctx.toast(t('dmRelicGot', nm(L.relicBy), L.relicV), 2200); this.ctx.sfx('claim'); }
        else if (L.leavers) this.ctx.toast(t('dmAllGo'), 1000);
        const id = L.card;
        if (id != null) { const k = kind(id);
          if (k === 't') { this.ctx.toast(t('dmTreasure', TREASURE[id], L.each), 1500); this.ctx.sfx('coin'); }
          else if (k === 'h') { if (L.trap2 != null) { this.ctx.toast(t('dmTrap2', t('dmTraps')[L.trap2]), 1700); this.ctx.sfx('lose'); this.ctx.buzz && this.ctx.buzz([60, 40, 60]); } else { this.ctx.toast(t('dmTrap', t('dmTraps')[trapOf(id)]), 1400); this.ctx.sfx('nope'); } }
          else { this.ctx.toast(t('dmRelic'), 1800); this.ctx.sfx('claim'); } }
      } else if (ev && L.t === 'chose' && L.seat === me) this.ctx.sfx('tick');
      this.layout(!!newCard);
      clearTimeout(this.boardT);
      if (state.phase === 'round' || state.phase === 'over' || state.phase === 'start') { if (ev && L.end) this.boardT = setTimeout(() => this.state === state && this.showBoard(state), 2000); else this.showBoard(state); } else this.hideBoard();
      this.syncHud();
    }
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.act === 'next') this.ctx.onMove({ t: 'next' }); }); }
      return this.boardEl;
    }
    showBoard(s) {
      const t = this.ctx.t, el = this.boardBox(), me = this.ctx.mySeat(), host = me === 0 && !this.ctx.spectator();
      if (s.phase === 'start') { el.innerHTML = `<div class="uno-b-in"><h3>${t('dmCave', 1)}</h3><p class="uno-b-sub">${t('tags').diamant}</p>${host ? `<button class="ta go big" data-act="next">${t('dmFirstCave')}</button>` : `<p class="uno-b-note">${t('dmFirstBy', esc(this.ctx.name(0)))}</p>`}</div>`; }
      else {
        const h = s.history[s.history.length - 1], over = !!s.res;
        const rows = [...Array(s.n).keys()].map(i => `<tr><td><i style="background:${SEAT[i % 8]}"></i>${esc(this.ctx.name(i))}</td><td>${i === me || over ? '+' + h.got[i] : '?'}</td><td><b>${i === me || over ? s.chest[i] : '?'}</b></td></tr>`).join('');
        const foot = over ? '' : host ? `<button class="ta go big" data-act="next">${t('dmNextCave')}</button>` : `<p class="uno-b-note">${t('dmNextBy', esc(this.ctx.name(0)))}</p>`;
        el.innerHTML = `<div class="uno-b-in"><h3>${t('dmRoundOver', s.round)}</h3>${h.trap != null ? `<p class="uno-b-sub">${t('dmTrap2', t('dmTraps')[h.trap])}</p>` : ''}<table><tr><th></th><th>${t('dmThisCave')}</th><th>${t('dmTotal')}</th></tr>${rows}</table>${foot}</div>`;
      }
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideBoard() { if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { clearTimeout(this.boardT); if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker uno'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v) this.choose(b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || me == null || this.ctx.spectator() || s.phase !== 'decide') { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      let h;
      if (!s.inside[me]) h = `<p class="hud-note">${t('dmCampS')} · ${t('dmChest', s.chest[me])}</p>`;
      else if (s.dec[me]) h = `<p class="hud-note">${t('dmChose')}: <b>${t(s.dec[me] === 'go' ? 'dmCont' : 'dmExit')}</b>${this.r1 ? '' : ' · ' + t('dmWaitDec')}</p>`;
      else h = `<p class="hud-note">${this.r1 ? '' : t('dmDecQ') + ' · '}${t('dmCarry', s.carry[me])}</p><div class="tray-act"><button class="ta go ${this.cur === 0 ? 'on' : ''}" data-v="go">${t('dmCont')}</button><button class="ta ${this.cur === 1 ? 'on' : ''}" data-v="out">${t('dmExit')}</button></div>`;
      this.hudEl.innerHTML = h; this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    choose(v) { const s = this.state, me = this.ctx.mySeat(); if (!s || s.phase !== 'decide' || me == null || !s.inside[me] || s.dec[me]) return; this.cur = -1; this.ctx.event && this.ctx.event('dec'); this.ctx.onMove({ t: 'dec', v }); }
    setTurn(seat) { this.my = seat; if (this.state && this.state.phase !== 'decide') this.showBoard(this.state); }
    hwCycle(d) { this.cur = ((this.cur < 0 ? -1 : this.cur) + d + 2) % 2; this.ctx.sfx('tick'); this.syncHud(); }
    hwOk() { const s = this.state; if (!s) return; if (s.phase !== 'decide') { if (this.ctx.mySeat() === 0) this.ctx.onMove({ t: 'next' }); return; } if (this.cur < 0) return this.hwCycle(1); this.choose(this.cur === 0 ? 'go' : 'out'); }
    hwKey(k) { if (k === 'c') { this.choose('go'); return true; } if (k === 'e') { this.choose('out'); return true; } return false; }
    win() {}
    demo() { let s = rules.apply(rules.init({ n: 4, seed: 12 }), { t: 'next' }, 0); for (let k = 0; k < 12 && s.phase === 'decide'; k++) for (let i = 0; i < 4; i++) if (s.inside[i] && !s.dec[i]) s = rules.apply(s, { t: 'dec', v: k > 3 && i === 2 ? 'out' : 'go' }, i); this.sync(s, null); }
  }
  GN.register({
    id: 'diamant', min: 3, max: 8, soloMax: 7, theme: 'diamant',
    seatColor: (s, seat) => SEAT[seat % 8],
    chip: (s, seat) => s && s.round ? (s.inside[seat] ? '💎 ' + s.carry[seat] : '🧰') + (s.phase === 'decide' && s.inside[seat] && s.dec[seat] ? ' ✓' : '') : '',
    myStatus: s => s.phase === 'decide' ? 'dmPlayS' : 'dmRoundS',
    overDelay: () => 3500,
    overSub: (res, t) => res.chest.map(v => v).sort((a, b) => b - a).slice(0, 1).map(v => '💎 ' + v).join(''),
    hero: () => { const g = new T.Group(); [13, 16, 31].forEach((id, i) => { const c = cardMesh(id); c.rotation.set(-1.25, 0, (i - 1) * -.25); c.position.set((i - 1) * .7, .5 - Math.abs(i - 1) * .08, i * .03); g.add(c); }); g.scale.setScalar(.7); return [g]; },
    ...rules, ai, View, _test: { TREASURE, kind, trapOf, cardTex, relicV },
  });
})();
