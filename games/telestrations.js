/* Telestrations (USAopoly / The Op): the drawing game of telephone. Online only, 4 to 8 players (as in the box).
   Each round everyone gets a secret word and a sketchbook. With an even number of players you sketch your own word;
   with an odd number you first pass your book on. Books then go round: sketch (60 seconds), guess, sketch, guess...
   until every book comes home ending on a guess. The Big Reveal shows each book page by page.
   Friendly scoring (official): while showing your own book you give 1 point to your favourite sketch, 1 to your
   favourite guess, and 1 to yourself if the last guess matches your word. Three rounds; most points wins. */
(function () {
  'use strict';
  const T = THREE;
  /* the words, English | Spanish */
  const WORDS = ('apple|manzana,banana|plátano,pizza|pizza,ice cream|helado,birthday cake|pastel de cumpleaños,hot dog|perrito caliente,popcorn|palomitas,sandwich|sándwich,spaghetti|espaguetis,cupcake|magdalena,watermelon|sandía,pineapple|piña,carrot|zanahoria,cheese|queso,fried egg|huevo frito,taco|taco,donut|dona,cookie|galleta,cup of coffee|taza de café,lemonade|limonada,'
    + 'dog|perro,cat|gato,elephant|elefante,giraffe|jirafa,penguin|pingüino,octopus|pulpo,snail|caracol,spider|araña,butterfly|mariposa,shark|tiburón,kangaroo|canguro,snake|serpiente,turtle|tortuga,owl|búho,bee|abeja,crab|cangrejo,dinosaur|dinosaurio,unicorn|unicornio,dragon|dragón,monkey|mono,lion|león,frog|rana,horse|caballo,chicken|gallina,cow|vaca,pig|cerdo,bat|murciélago,whale|ballena,ladybug|mariquita,jellyfish|medusa,'
    + 'house|casa,castle|castillo,lighthouse|faro,bridge|puente,pyramid|pirámide,igloo|iglú,tent|tienda de campaña,volcano|volcán,desert island|isla desierta,waterfall|cascada,rainbow|arcoíris,snowman|muñeco de nieve,sun|sol,moon|luna,cloud|nube,lightning|rayo,tornado|tornado,beach|playa,mountain|montaña,cactus|cactus,'
    + 'car|coche,bicycle|bicicleta,airplane|avión,rocket|cohete,train|tren,sailboat|velero,submarine|submarino,helicopter|helicóptero,skateboard|monopatín,tractor|tractor,hot air balloon|globo aerostático,school bus|autobús escolar,fire truck|camión de bomberos,roller coaster|montaña rusa,parachute|paracaídas,'
    + 'guitar|guitarra,piano|piano,drum|tambor,trumpet|trompeta,microphone|micrófono,headphones|auriculares,camera|cámara,telephone|teléfono,television|televisión,robot|robot,computer|computadora,alarm clock|despertador,light bulb|bombilla,umbrella|paraguas,glasses|gafas,crown|corona,top hat|sombrero de copa,sock|calcetín,boot|bota,backpack|mochila,key|llave,scissors|tijeras,toothbrush|cepillo de dientes,ladder|escalera,hammer|martillo,candle|vela,balloon|globo,kite|cometa,gift|regalo,trophy|trofeo,treasure chest|cofre del tesoro,magnet|imán,anchor|ancla,sword|espada,shield|escudo,magic wand|varita mágica,broom|escoba,'
    + 'astronaut|astronauta,pirate|pirata,wizard|mago,ghost|fantasma,vampire|vampiro,mermaid|sirena,superhero|superhéroe,ninja|ninja,cowboy|vaquero,chef|chef,king|rey,queen|reina,knight|caballero,clown|payaso,alien|extraterrestre,zombie|zombi,scarecrow|espantapájaros,firefighter|bombero,doctor|médico,painter|pintor,'
    + 'sleeping|dormir,dancing|bailar,swimming|nadar,fishing|pescar,juggling|hacer malabares,skiing|esquiar,surfing|surfear,sneezing|estornudar,yawning|bostezar,singing|cantar,crying|llorar,laughing|reír,reading|leer,cooking|cocinar,camping|acampar,bowling|jugar a los bolos,walking the dog|pasear al perro,brushing teeth|cepillarse los dientes,blowing bubbles|hacer burbujas,building a sandcastle|hacer un castillo de arena,taking a selfie|hacerse un selfi,riding a horse|montar a caballo,climbing a tree|trepar a un árbol,flying a kite|volar una cometa,'
    + 'traffic jam|atasco,haunted house|casa embrujada,birthday party|fiesta de cumpleaños,snowball fight|pelea de bolas de nieve,pillow fight|pelea de almohadas,love letter|carta de amor,bad hair day|día de pelo rebelde,piggy bank|alcancía,flat tire|rueda pinchada,broken heart|corazón roto,sunburn|quemadura de sol,ice skating|patinar sobre hielo,magic trick|truco de magia,time machine|máquina del tiempo,treasure map|mapa del tesoro,shooting star|estrella fugaz,spider web|telaraña,bird nest|nido de pájaro,campfire|fogata,fireworks|fuegos artificiales').split(',').map(p => p.split('|'));

  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const TU = n => n === 'Tú' || n === 'You', Y = n => n === 'You';
    add('en', {
      onlineOnly: 'Online only: play with friends, each on their own screen.',
      names: { telestrations: 'Telestrations' }, tags: { telestrations: 'Sketch, guess, and laugh at what comes back' },
      rules: { telestrations: [
        '<b>Online only, 4 to 8 players</b>, as in the box. Everyone needs their own screen. The game lasts <b>3 rounds</b>.',
        '<b>Getting a word:</b> each round everyone gets a card of six secret words and a sketchbook. The host rolls the die; the number picks the word on your card.',
        '<b>Even number of players:</b> you sketch your own word first. <b>Odd number:</b> your book first goes to the next player, who sketches your word. This way every book ends on a guess.',
        '<b>Sketch it:</b> you have <b>60 seconds</b> to draw what is on the previous page. No letters or numbers! When time runs out, the book moves on.',
        '<b>Guess it:</b> look at the sketch you were passed and write what you think it is. Then the book moves on again. Books go round, sketch, guess, sketch, guess, until everyone has their own book back.',
        '<b>The Big Reveal:</b> one at a time, each owner shows their book page by page, from the secret word to the last guess.',
        '<b>Scoring (friendly):</b> while showing your book you give <b>1 point</b> to the player who drew your favourite sketch and <b>1 point</b> to the player who wrote your favourite guess, and <b>1 point to yourself</b> if the last guess in your book matches your secret word. After 3 rounds the most points wins; ties share the win.',
      ] },
      ctl: { telestrations: [
        '<b>Phone:</b> draw on the sketch page with your finger. Use Thin, Thick, Undo and Clear, then tap Done. To guess, type in the box and tap Done.',
        '<b>Computer:</b> draw with the mouse. Ctrl+Z undoes a line. Type your guess and press Enter.',
        '<b>rabbit r1:</b> draw with your finger on the screen and tap Done. Tap the guess box to type.',
      ] },
      tut: { telestrations: [
        { t: 'Sketch the word in 60 seconds. No letters or numbers!', k: 'Sketch the word with the mouse in 60 seconds. No letters or numbers!', r: 'Sketch the word with your finger.' },
        { t: 'Guess what the sketch shows, then tap Done.', k: 'Type what the sketch shows and press Enter.', r: 'Write your guess and tap Done.' },
        { t: 'In the Big Reveal, award your favourite sketch and guess.', k: 'In the Big Reveal, award your favourite sketch and guess.', r: 'Pick your favourites.' },
      ] },
      tlRound: (k, n) => `Round ${k} of ${n}`, tlCard: 'Your card', tlRoll: 'Roll the die', tlWaitRoll: n => `Waiting for ${n} to roll the die…`, tlRolled: k => `The die shows ${k}`, tlYourWord: 'Your secret word',
      tlSketch: 'Sketch it!', tlGuess: 'Guess it!', tlDrawThis: 'Draw this:', tlWhatIs: 'What is this?', tlGuessPh: 'Your guess…', tlDone: 'Done', tlThin: 'Thin', tlThick: 'Thick', tlUndo: 'Undo', tlClear: 'Clear',
      tlBookOf: n => TU(n) ? 'Your book' : `${n}'s book`, tlPage: (k, n) => `Page ${k} of ${n}`, tlWaiting: (k, n) => `Waiting for the others… ${k} of ${n} done`, tlSkip: 'Continue without them', tlTimeUp: 'Time\'s up!', tlNoLetters: 'No letters or numbers',
      tlReveal: 'The Big Reveal', tlWord: 'Secret word', tlSketchBy: n => `Sketch by ${n}`, tlGuessBy: n => `Guess by ${n}`, tlEmpty: '(nothing)', tlPrev: 'Back', tlNext: 'Next', tlFavSketch: 'Your favourite sketch', tlFavGuess: 'Your favourite guess', tlMatch: 'Does the last guess in your book match your secret word?', tlYes: 'Yes', tlNo: 'No', tlAward: 'Give the points', tlConfirm: 'Confirm', tlNobody: 'Nobody', tlPointsTo: 'Points:', tlNoPoints: 'no points this book', tlNoneOther: 'Nobody else', tlShowing: n => `${n} is showing their book`,
      tlPoints: (n, k) => Y(n) ? `You get ${k} point${k === 1 ? '' : 's'}` : `${n} gets ${k} point${k === 1 ? '' : 's'}`, tlRoundEnd: k => `Round ${k} is over`, tlNextRound: 'Next round', tlWaitNext: n => `Waiting for ${n} to start the next round…`, tlScore: 'Points',
      tlDrawS: 'Sketch it!', tlGuessS: 'Guess it!', tlWaitS: 'Waiting…', tlRollS: 'Roll the die', tlShowS: 'Show your book',
    });
    add('es', {
      onlineOnly: 'Solo en línea: juega con amigos, cada uno en su pantalla.',
      names: { telestrations: 'Telestrations' }, tags: { telestrations: 'Dibuja, adivina y ríete de lo que vuelve' },
      rules: { telestrations: [
        '<b>Solo en línea, de 4 a 8 jugadores</b>, como en la caja. Cada uno necesita su propia pantalla. La partida dura <b>3 rondas</b>.',
        '<b>La palabra:</b> en cada ronda todos reciben una tarjeta con seis palabras secretas y un cuaderno. El anfitrión tira el dado; el número elige la palabra de tu tarjeta.',
        '<b>Número par de jugadores:</b> primero dibujas tu propia palabra. <b>Número impar:</b> tu cuaderno pasa primero al siguiente jugador, que dibuja tu palabra. Así cada cuaderno termina con una respuesta.',
        '<b>¡A dibujar!</b> Tienes <b>60 segundos</b> para dibujar lo que dice la página anterior. ¡Sin letras ni números! Cuando se acaba el tiempo, el cuaderno sigue su camino.',
        '<b>¡A adivinar!</b> Mira el dibujo que te pasaron y escribe lo que crees que es. Luego el cuaderno sigue. Los cuadernos dan la vuelta, dibujo, respuesta, dibujo, respuesta, hasta que cada uno recupera el suyo.',
        '<b>La gran revelación:</b> uno por uno, cada dueño muestra su cuaderno página por página, desde la palabra secreta hasta la última respuesta.',
        '<b>Puntos (modo amistoso):</b> al mostrar tu cuaderno das <b>1 punto</b> a quien hizo tu dibujo favorito y <b>1 punto</b> a quien escribió tu respuesta favorita, y <b>1 punto a ti</b> si la última respuesta de tu cuaderno coincide con tu palabra secreta. Tras 3 rondas gana quien tenga más puntos; los empates comparten la victoria.',
      ] },
      ctl: { telestrations: [
        '<b>Teléfono:</b> dibuja en la página con el dedo. Usa Fino, Grueso, Deshacer y Borrar, y toca Listo. Para adivinar, escribe en el recuadro y toca Listo.',
        '<b>Computadora:</b> dibuja con el ratón. Ctrl+Z deshace un trazo. Escribe tu respuesta y pulsa Intro.',
        '<b>rabbit r1:</b> dibuja con el dedo en la pantalla y toca Listo. Toca el recuadro para escribir tu respuesta.',
      ] },
      tut: { telestrations: [
        { t: 'Dibuja la palabra en 60 segundos. ¡Sin letras ni números!', k: 'Dibuja la palabra con el ratón en 60 segundos. ¡Sin letras ni números!', r: 'Dibuja la palabra con el dedo.' },
        { t: 'Adivina qué muestra el dibujo y toca Listo.', k: 'Escribe qué muestra el dibujo y pulsa Intro.', r: 'Escribe tu respuesta y toca Listo.' },
        { t: 'En la gran revelación, premia tu dibujo y tu respuesta favoritos.', k: 'En la gran revelación, premia tu dibujo y tu respuesta favoritos.', r: 'Elige tus favoritos.' },
      ] },
      tlRound: (k, n) => `Ronda ${k} de ${n}`, tlCard: 'Tu tarjeta', tlRoll: 'Tirar el dado', tlWaitRoll: n => `Esperando a que ${n} tire el dado…`, tlRolled: k => `El dado marca ${k}`, tlYourWord: 'Tu palabra secreta',
      tlSketch: '¡A dibujar!', tlGuess: '¡A adivinar!', tlDrawThis: 'Dibuja esto:', tlWhatIs: '¿Qué es esto?', tlGuessPh: 'Tu respuesta…', tlDone: 'Listo', tlThin: 'Fino', tlThick: 'Grueso', tlUndo: 'Deshacer', tlClear: 'Borrar',
      tlBookOf: n => TU(n) ? 'Tu cuaderno' : `Cuaderno de ${n}`, tlPage: (k, n) => `Página ${k} de ${n}`, tlWaiting: (k, n) => `Esperando a los demás… ${k} de ${n} listos`, tlSkip: 'Seguir sin ellos', tlTimeUp: '¡Se acabó el tiempo!', tlNoLetters: 'Sin letras ni números',
      tlReveal: 'La gran revelación', tlWord: 'Palabra secreta', tlSketchBy: n => `Dibujo de ${n}`, tlGuessBy: n => `Respuesta de ${n}`, tlEmpty: '(nada)', tlPrev: 'Atrás', tlNext: 'Siguiente', tlFavSketch: 'Tu dibujo favorito', tlFavGuess: 'Tu respuesta favorita', tlMatch: '¿La última respuesta de tu cuaderno coincide con tu palabra secreta?', tlYes: 'Sí', tlNo: 'No', tlAward: 'Dar los puntos', tlConfirm: 'Confirmar', tlNobody: 'Nadie', tlPointsTo: 'Puntos:', tlNoPoints: 'sin puntos en este cuaderno', tlNoneOther: 'Nadie más', tlShowing: n => `${n} muestra su cuaderno`,
      tlPoints: (n, k) => TU(n) ? `Ganas ${k} punto${k === 1 ? '' : 's'}` : `${n} gana ${k} punto${k === 1 ? '' : 's'}`, tlRoundEnd: k => `Termina la ronda ${k}`, tlNextRound: 'Siguiente ronda', tlWaitNext: n => `Esperando a que ${n} empiece la siguiente ronda…`, tlScore: 'Puntos',
      tlDrawS: '¡A dibujar!', tlGuessS: '¡A adivinar!', tlWaitS: 'Esperando…', tlRollS: 'Tira el dado', tlShowS: 'Muestra tu cuaderno',
    });
  })();

  const ROUNDS = 3, DRAW_MS = 60000;
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  /* how a book travels: with an even count its owner sketches first; with an odd count it is passed first */
  const steps = n => n % 2 ? n - 1 : n;
  const holder = (s, b, k) => (b + k - (s.n % 2 ? 0 : 1)) % s.n;
  const bookOf = (s, seat, k) => [...Array(s.n).keys()].find(b => holder(s, b, k) === seat);
  const kindOf = k => k % 2 ? 'draw' : 'guess';
  function deal(s) {
    const pool = [...Array(WORDS.length).keys()].filter(i => !s.used.includes(i));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    s.cards = [...Array(s.n).keys()].map(k => pool.slice(k * 6, k * 6 + 6)); s.cards.flat().forEach(i => s.used.push(i));
  }
  const rules = {
    init({ n = 4, seed }) { const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, round: 1, phase: 'roll', die: 0, used: [], cards: [], books: [], step: 0, sub: {}, rev: 0, page: 0, score: Array(n).fill(0), log: [], last: null, res: null, mv: 0 }; deal(s); return s; },
    turn(s) { if (s.res) return -1; if (s.phase === 'step') return -3; if (s.phase === 'reveal') return s.rev; return 0; },
    legal(s) { if (s.res) return []; if (s.phase === 'roll') return [{ t: 'roll' }]; if (s.phase === 'round') return [{ t: 'next' }]; if (s.phase === 'reveal') return s.page < s.books[s.rev].pages.length - 1 ? [{ t: 'flip', p: s.page + 1 }] : [{ t: 'award', sketch: -1, guess: -1, match: false }]; return []; },
    apply(s0, m, seat) {
      if (!m || s0.res) return s0; const s = GN.clone(s0); s.mv++; s.last = { t: m.t, seat };
      if (m.t === 'roll') { if (s.phase !== 'roll' || seat !== 0) return s0; s.die = 1 + Math.floor(rnd(s) * 6); s.books = [...Array(s.n).keys()].map(b => ({ owner: b, word: s.cards[b][s.die - 1], pages: [] })); s.phase = 'step'; s.step = 1; s.sub = {}; s.last.die = s.die; return s; }
      if (m.t === 'page') {
        if (s.phase !== 'step' || s.sub[seat]) return s0; const b = bookOf(s, seat, s.step); if (b == null) return s0;
        let v = typeof m.v === 'string' ? m.v : ''; v = kindOf(s.step) === 'guess' ? v.trim().slice(0, 60) : v.slice(0, 60000);
        s.books[b].pages[s.step - 1] = { by: seat, k: kindOf(s.step), v }; s.sub[seat] = 1;
        if (Object.keys(s.sub).length >= s.n) advance(s); return s;
      }
      if (m.t === 'skip') { if (s.phase !== 'step' || seat !== 0 || !s.sub[0]) return s0; for (let k = 0; k < s.n; k++) if (!s.sub[k]) { const b = bookOf(s, k, s.step); s.books[b].pages[s.step - 1] = { by: k, k: kindOf(s.step), v: '' }; } advance(s); s.last.skipped = 1; return s; }
      if (m.t === 'flip') { if (s.phase !== 'reveal' || seat !== s.rev) return s0; const p = m.p | 0; if (p < 0 || p > s.books[s.rev].pages.length) return s0; s.page = p; return s; }
      if (m.t === 'award') {
        if (s.phase !== 'reveal' || seat !== s.rev) return s0; const B = s.books[s.rev], by = k => B.pages.filter(p => p.k === k && p.by !== seat).map(p => p.by);
        const sk = by('draw').includes(m.sketch) ? m.sketch : -1, gu = by('guess').includes(m.guess) ? m.guess : -1;
        const pts = Array(s.n).fill(0); if (sk >= 0) pts[sk]++; if (gu >= 0) pts[gu]++; if (m.match) pts[seat]++;
        pts.forEach((v, k) => { s.score[k] += v; }); s.last.pts = pts; s.log.push({ round: s.round, book: s.rev, sketch: sk, guess: gu, match: !!m.match });
        if (s.rev + 1 < s.n) { s.rev++; s.page = 0; return s; }
        if (s.round >= ROUNDS) { const best = Math.max(...s.score); s.res = { winners: s.score.map((v, k) => v === best ? k : -1).filter(k => k >= 0), score: s.score.slice() }; s.phase = 'over'; return s; }
        s.phase = 'round'; return s;
      }
      if (m.t === 'next') { if (s.phase !== 'round' || seat !== 0) return s0; s.round++; s.phase = 'roll'; s.die = 0; s.books = []; s.step = 0; s.rev = 0; s.page = 0; deal(s); return s; }
      return s0;
    },
    result: s => s.res,
  };
  function advance(s) { s.sub = {}; if (s.step >= steps(s.n)) { s.phase = 'reveal'; s.rev = 0; s.page = 0; } else s.step++; }

  /* drawings travel as text: each stroke is "w:" then x,y pairs in base 36 (0-999 across the page) */
  const enc = strokes => strokes.map(st => st.w + ':' + st.p.map(n => n.toString(36).padStart(2, '0')).join('')).join(';');
  const dec = str => !str ? [] : str.split(';').map(x => { const [w, p] = x.split(':'), pts = []; for (let i = 0; i + 1 < (p || '').length; i += 2) pts.push(parseInt(p.slice(i, i + 2), 36)); return { w: +w || 1, p: pts }; });
  function paint(ctx, strokes, size) {
    ctx.fillStyle = '#fffef8'; ctx.fillRect(0, 0, size, size); ctx.strokeStyle = '#1b1b2a'; ctx.lineCap = ctx.lineJoin = 'round';
    for (const st of strokes) { const k = size / 1000; ctx.lineWidth = (st.w === 2 ? 12 : 4.5) * k * 1.6; ctx.beginPath(); for (let i = 0; i + 1 < st.p.length; i += 2) { const x = st.p[i] * k, y = st.p[i + 1] * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } if (st.p.length === 2) ctx.lineTo(st.p[0] * k + .1, st.p[1] * k); ctx.stroke(); }
  }
  /* test helper: a quick random doodle (never used against people: Telestrations has no computer players) */
  function doodle(rand) { const out = []; for (let k = 0; k < 3; k++) { const p = []; let x = 200 + rand() * 600, y = 200 + rand() * 600; for (let i = 0; i < 12; i++) { x = Math.max(20, Math.min(980, x + (rand() - .5) * 160)); y = Math.max(20, Math.min(980, y + (rand() - .5) * 160)); p.push(Math.round(x), Math.round(y)); } out.push({ w: 1, p }); } return enc(out); }
  function ai(s, seat, level, rand = Math.random) {
    if (s.res) return null;
    if (s.phase === 'step' && !s.sub[seat]) return kindOf(s.step) === 'draw' ? { t: 'page', v: doodle(rand), wait: 900 } : { t: 'page', v: WORDS[Math.floor(rand() * WORDS.length)][0], wait: 700 };
    if (s.phase === 'reveal' && s.rev === seat) { const B = s.books[seat]; if (s.page < B.pages.length) return { t: 'flip', p: s.page + 1, wait: 500 }; const o = B.pages.filter(p => p.by !== seat); return { t: 'award', sketch: (o.find(p => p.k === 'draw') || {}).by ?? -1, guess: (o.find(p => p.k === 'guess') || {}).by ?? -1, match: rand() < .4, wait: 600 }; }
    if ((s.phase === 'roll' || s.phase === 'round') && seat === 0) return { t: s.phase === 'roll' ? 'roll' : 'next', wait: 900 };
    return null;
  }

  /* ---------------- 3D: sketchbooks passing round a table, and a sand timer ---------------- */
  const SEAT = ['#ff5c6c', '#3f8cff', '#3ddc97', '#ffc94a', '#c07bff', '#ff9a4d', '#4fe0e8', '#ff7ac8'];
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function bookMesh(col) {
    const g = new T.Group(), cover = new T.Mesh(E.roundedBox(1.1, .09, .8, .04, .015, 2), E.mat.plastic(0xfbf7ec, { roughness: .55 })); g.add(cover);
    const band = new T.Mesh(new T.BoxGeometry(1.1, .092, .12), E.mat.plastic(new T.Color(col).getHex(), { roughness: .4 })); band.position.set(0, .001, -.34); g.add(band);
    const ring = new T.TorusGeometry(.045, .012, 8, 16), rm = E.mat.plastic(new T.Color(col).getHex(), { roughness: .25, clearcoat: .8 });
    for (let k = 0; k < 9; k++) { const r = new T.Mesh(ring, rm); r.rotation.y = Math.PI / 2; r.position.set(-.48 + k * .12, .04, -.4); g.add(r); }
    const pen = new T.Mesh(new T.CylinderGeometry(.025, .025, .55, 12), E.mat.plastic(0x1b1b2a, { roughness: .3 })); pen.rotation.set(0, .5, Math.PI / 2); pen.position.set(.15, .07, .12); g.add(pen);
    E.markShadows(g, {}); return g;
  }
  function timerMesh() {
    const g = new T.Group(), wood = E.mat.plastic(0x8a5a30, { roughness: .5 }), glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transmission: .85, roughness: .05, thickness: .2, transparent: true, opacity: .45 });
    for (const y of [0, .7]) { const c = new T.Mesh(new T.CylinderGeometry(.24, .24, .06, 24), wood); c.position.y = y; g.add(c); }
    for (let k = 0; k < 3; k++) { const p = new T.Mesh(new T.CylinderGeometry(.018, .018, .7, 8), wood); const a = k * Math.PI * 2 / 3; p.position.set(Math.cos(a) * .2, .35, Math.sin(a) * .2); g.add(p); }
    const top = new T.Mesh(new T.CylinderGeometry(.15, .02, .31, 20), glass); top.position.y = .505; g.add(top); const bot = new T.Mesh(new T.CylinderGeometry(.02, .15, .31, 20), glass); bot.position.y = .195; g.add(bot);
    const sand = new T.Mesh(new T.ConeGeometry(.12, .14, 20), E.mat.plastic(0xf2c66b, { roughness: .8 })); sand.position.y = .1; g.add(sand); g.userData.sand = sand;
    E.markShadows(g, {}); return g;
  }
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 58, size: [7.2, .8, 7.2], target: [0, 0, .2], margin: .04, maxZoom: 2.6, shadowSize: 6, key: 2, keyPos: [-3, 10, 5] });
      const top = new T.Mesh(new T.CylinderGeometry(3.6, 3.6, .16, 96), E.mat.wood(E.tex.wood('tlw', '#b47a48', '#6a3e1e', '#d49a62', 31), 0xffffff, { roughness: .4, clearcoat: .5 })); top.position.y = -.08; st.add(top);
      const felt = new T.Mesh(new T.CircleGeometry(3.25, 96), new T.MeshStandardMaterial({ map: E.tex.speckle('tlf', '#2f6b5a', '#24564a', '#3c8270', 4), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = .002; felt.receiveShadow = true; st.root.add(felt);
      this.timer = timerMesh(); this.timer.position.set(0, 0, 0); st.add(this.timer); this.books = []; this.ov = null; this.strokes = []; this.cur = null; this.w = 1; this.tEnd = 0;
      st.onUpdate(() => { if (this.tEnd && this.timer) { const k = Math.max(0, Math.min(1, (this.tEnd - Date.now()) / DRAW_MS)); this.timer.userData.sand.scale.setScalar(.25 + (1 - k) * .75); const el = this.ov && this.ov.querySelector('.tl-bar i'); if (el) el.style.width = (k * 100) + '%'; if (k <= 0 && this.drawing) this.timeUp(); } });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    seatPos(k, n, r = 2.55) { const me = Math.max(0, this.me()), a = Math.PI / 2 + (k - me) / n * Math.PI * 2; return { x: Math.cos(a) * r, z: Math.sin(a) * r, a }; }
    layout(animate) {
      const s = this.state; while (this.books.length < s.n) { const g = bookMesh(SEAT[this.books.length % 8]); this.stage.root.add(g); this.books.push(g); }
      for (let b = 0; b < s.n; b++) {
        const g = this.books[b]; let at = b, y = .05, open = false;
        if (s.phase === 'step') at = holder(s, b, s.step); else if (s.phase === 'reveal' && s.rev === b) { at = -1; open = true; }
        const p = at < 0 ? { x: 0, z: 1.15, a: Math.PI / 2 } : this.seatPos(at, s.n);
        const to = { x: p.x, y: open ? .3 : y, z: p.z }; g.rotation.y = -p.a - Math.PI / 2;
        if (animate) E.tween(g.position, to, { dur: 700, ease: 'inOutCubic' }); else g.position.set(to.x, to.y, to.z);
      }
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = k => this.ctx.name(k), L = state.last || {};
      const moved = prev && ev && (prev.step !== state.step || prev.phase !== state.phase || prev.rev !== state.rev);
      this.layout(moved);
      if (ev && L.t === 'roll') { this.ctx.toast(t('tlRolled', L.die), 1600); this.ctx.sfx('clack'); }
      if (ev && L.t === 'award' && L.pts) L.pts.forEach((v, k) => { if (v) this.ctx.toast(t('tlPoints', nm(k), v), 1600); });
      if (moved) this.ctx.sfx('slide');
      /* the timer flips at the start of every sketching step */
      const key = state.phase + state.round + ':' + state.step;
      if (key !== this.stepKey) { this.stepKey = key; this.drawing = false; this.tEnd = 0;
        if (state.phase === 'step' && kindOf(state.step) === 'draw') { this.tEnd = Date.now() + DRAW_MS; E.tween(this.timer.rotation, { z: this.timer.rotation.z + Math.PI }, { dur: 600, ease: 'inOutCubic' }); }
        this.strokes = []; this.guess = ''; this.pick = { sketch: -1, guess: -1, match: null }; }
      this.render(); this.syncHud();
    }
    /* ---------------- the sketchbook panel ---------------- */
    host() { return this.ctx.hud && this.ctx.hud.parentElement || document.body; }
    open(html, cls) {
      if (!this.ov) { this.ov = document.createElement('div'); this.ov.className = 'tl-ov'; this.host().appendChild(this.ov); this.ov.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      this.ov.className = 'tl-ov ' + (cls || ''); this.ov.innerHTML = html; this.ov.hidden = false;
    }
    close() { if (this.ov) this.ov.hidden = true; this.drawing = false; }
    render() {
      const s = this.state, t = this.ctx.t, me = this.me(), nm = k => esc(this.ctx.name(k)), lang = /^es/.test(document.documentElement.lang) ? 1 : 0, W = i => esc(WORDS[i][lang]);
      if (!s || s.res || me < 0 || this.ctx.spectator()) return this.close();
      const head = `<div class="tl-head"><b>${t('tlRound', s.round, ROUNDS)}</b></div>`;
      if (s.phase === 'roll') {
        const card = s.cards[me].map((w, k) => `<li class="${s.die === k + 1 ? 'on' : ''}"><i>${k + 1}</i>${W(w)}</li>`).join('');
        const foot = me === 0 ? `<div class="tl-tools"><button class="ta go" data-act="roll">🎲 ${t('tlRoll')}</button></div>` : `<p class="tl-wait">${t('tlWaitRoll', nm(0))}</p>`;
        return this.open(`<div class="tl-page">${head}<h3>${t('tlCard')}</h3><ol class="tl-card">${card}</ol>${foot}</div>`);
      }
      if (s.phase === 'step') {
        const b = bookOf(s, me, s.step), B = s.books[b], k = s.step, kind = kindOf(k), prevPage = k >= 2 ? B.pages[k - 2] : null;
        const pageInfo = `<div class="tl-head"><span class="tl-coil" style="background:${SEAT[B.owner % 8]}"></span><b>${t('tlBookOf', this.ctx.name(B.owner))}</b><small>${t('tlPage', k, steps(s.n))}</small></div>`;
        if (s.sub[me]) { this.drawing = false; const done = Object.keys(s.sub).length; return this.open(`<div class="tl-page">${pageInfo}<p class="tl-wait">${t('tlWaiting', done, s.n)}</p></div>`); }
        if (kind === 'draw') {
          const prompt = prevPage ? (prevPage.v || t('tlEmpty')) : WORDS[B.word][lang];
          if (this.drawing && this.ov && this.ov.querySelector('canvas.tl-draw')) return;
          this.open(`<div class="tl-page">${pageInfo}<p class="tl-prompt"><small>${t('tlDrawThis')}</small> <b>${esc(prompt)}</b></p><div class="tl-bar"><i></i></div><canvas class="tl-draw" width="900" height="900"></canvas><div class="tl-tools"><button class="ta ${this.w === 1 ? 'on' : ''}" data-act="w" data-v="1">${t('tlThin')}</button><button class="ta ${this.w === 2 ? 'on' : ''}" data-act="w" data-v="2">${t('tlThick')}</button><button class="ta" data-act="undo">${t('tlUndo')}</button><button class="ta" data-act="clear">${t('tlClear')}</button><button class="ta go" data-act="done">${t('tlDone')}</button></div><small class="tl-note">${t('tlNoLetters')}</small></div>`, 'draw');
          this.drawing = true; this.hookCanvas(); return;
        }
        if (this.ov && this.ov.querySelector('input.tl-in') && this.guessKey === b + ':' + k) return;
        this.guessKey = b + ':' + k;
        this.open(`<div class="tl-page">${pageInfo}<p class="tl-prompt"><b>${t('tlWhatIs')}</b></p><canvas class="tl-view" width="700" height="700"></canvas><div class="tl-tools"><input class="tl-in" maxlength="60" placeholder="${t('tlGuessPh')}" autocomplete="off"><button class="ta go" data-act="done">${t('tlDone')}</button></div></div>`, 'guess');
        paint(this.ov.querySelector('canvas.tl-view').getContext('2d'), dec(prevPage && prevPage.v), 700);
        const inp = this.ov.querySelector('input.tl-in'); inp.value = this.guess || ''; inp.addEventListener('input', () => { this.guess = inp.value; }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.act('done'); } });
        if (!/r1/.test(document.documentElement.className)) setTimeout(() => inp.focus(), 50); return;
      }
      if (s.phase === 'reveal') {
        const B = s.books[s.rev], owner = s.rev === me, total = B.pages.length + 1, p = s.page;
        const head2 = `<div class="tl-head"><span class="tl-coil" style="background:${SEAT[B.owner % 8]}"></span><b>${t('tlReveal')} · ${t('tlBookOf', this.ctx.name(B.owner))}</b><small>${t('tlPage', Math.min(p + 1, total), total)}</small></div>`;
        let body;
        if (p === 0) body = `<p class="tl-cap">${t('tlWord')}</p><p class="tl-word">${W(B.word)}</p>`;
        else if (p <= B.pages.length) { const pg = B.pages[p - 1]; body = pg.k === 'draw' ? `<p class="tl-cap">${t('tlSketchBy', nm(pg.by))}</p><canvas class="tl-view" width="700" height="700"></canvas>` : `<p class="tl-cap">${t('tlGuessBy', nm(pg.by))}</p><p class="tl-word">${esc(pg.v || t('tlEmpty'))}</p>`; }
        let foot = '';
        if (owner) {
          if (p < B.pages.length) foot = `<div class="tl-tools">${p ? `<button class="ta" data-act="flip" data-v="${p - 1}">${t('tlPrev')}</button>` : ''}<button class="ta go" data-act="flip" data-v="${p + 1}">${t('tlNext')}</button></div>`;
          else {
            const others = k => B.pages.filter(q => q.k === k && q.by !== me), P = this.pick;
            const pickRow = (k, field) => { const o = others(k); return o.length ? o.map(q => `<button class="mn-chip ${P[field] === q.by ? 'on' : ''}" data-act="pick" data-v="${field}:${q.by}"><i style="background:${SEAT[q.by % 8]}"></i>${nm(q.by)}</button>`).join('')  : `<small>${t('tlNoneOther')}</small>`; };
            /* who gets what, shown before the owner confirms; giving nobody a point is allowed */
            const pts = {}; if (P.sketch >= 0) pts[P.sketch] = (pts[P.sketch] || 0) + 1; if (P.guess >= 0) pts[P.guess] = (pts[P.guess] || 0) + 1; if (P.match === true) pts[me] = (pts[me] || 0) + 1;
            const sum = Object.keys(pts).length ? Object.entries(pts).map(([k, v]) => `${nm(+k)} +${v}`).join(' · ') : t('tlNoPoints');
            foot = `<div class="tl-award"><p>${t('tlFavSketch')}</p><div>${pickRow('draw', 'sketch')}</div><p>${t('tlFavGuess')}</p><div>${pickRow('guess', 'guess')}</div><p>${t('tlMatch')}</p><div><button class="mn-chip ${P.match === true ? 'on' : ''}" data-act="pick" data-v="match:1">${t('tlYes')}</button><button class="mn-chip ${P.match === false ? 'on' : ''}" data-act="pick" data-v="match:0">${t('tlNo')}</button></div></div><p class="tl-sum">${t('tlPointsTo')} <b>${sum}</b></p><div class="tl-tools"><button class="ta" data-act="flip" data-v="${p - 1}">${t('tlPrev')}</button><button class="ta go" data-act="award" ${P.match == null || (others('draw').length && P.sketch < 0) || (others('guess').length && P.guess < 0) ? 'disabled' : ''}>${t('tlConfirm')}</button></div>`;
          }
        } else foot = `<p class="tl-wait">${t('tlShowing', nm(B.owner))}</p>`;
        this.open(`<div class="tl-page">${head2}${body || ''}${foot}</div>`, 'reveal');
        const cv = this.ov.querySelector('canvas.tl-view'); if (cv) paint(cv.getContext('2d'), dec(B.pages[p - 1].v), 700);
        return;
      }
      if (s.phase === 'round') {
        const rows = [...Array(s.n).keys()].sort((a, b) => s.score[b] - s.score[a]).map(k => `<tr><td><i style="background:${SEAT[k % 8]}"></i>${nm(k)}</td><td><b>${s.score[k]}</b></td></tr>`).join('');
        const foot = me === 0 ? `<div class="tl-tools"><button class="ta go" data-act="next">${t('tlNextRound')}</button></div>` : `<p class="tl-wait">${t('tlWaitNext', nm(0))}</p>`;
        return this.open(`<div class="tl-page"><h3>${t('tlRoundEnd', s.round)}</h3><table class="tl-score"><tr><th></th><th>${t('tlScore')}</th></tr>${rows}</table>${foot}</div>`);
      }
      this.close();
    }
    hookCanvas() {
      const cv = this.ov.querySelector('canvas.tl-draw'), ctx = cv.getContext('2d'); this.redraw = () => paint(ctx, this.strokes, 900); this.redraw();
      const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(999, (e.clientX - r.left) / r.width * 1000))), Math.round(Math.max(0, Math.min(999, (e.clientY - r.top) / r.height * 1000)))]; };
      let cur = null;
      cv.addEventListener('pointerdown', e => { if (!this.drawing) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { w: this.w, p: pt(e) }; this.strokes.push(cur); this.redraw(); });
      cv.addEventListener('pointermove', e => { if (!cur) return; e.preventDefault(); const [x, y] = pt(e), n = cur.p.length; if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) >= 5) { cur.p.push(x, y); this.redraw(); } });
      const end = () => { if (cur) { this.ctx.sfx && Math.random() < .3 && this.ctx.sfx('tick'); } cur = null; };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    }
    timeUp() { if (!this.drawing) return; this.ctx.toast(this.ctx.t('tlTimeUp'), 1400); this.ctx.sfx('nope'); this.act('done'); }
    act(a, v) {
      const s = this.state, me = this.me(); if (!s || me < 0) return;
      if (a === 'w') { this.w = +v; this.ov.querySelectorAll('[data-act="w"]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); return; }
      if (a === 'undo') { this.strokes.pop(); this.redraw && this.redraw(); return; }
      if (a === 'clear') { this.strokes = []; this.redraw && this.redraw(); return; }
      if (a === 'done') {
        if (s.phase !== 'step' || s.sub[me]) return;
        if (kindOf(s.step) === 'draw') { this.drawing = false; this.ctx.event && this.ctx.event('sketch'); this.ctx.onMove({ t: 'page', v: enc(this.strokes) }); }
        else { const inp = this.ov && this.ov.querySelector('input.tl-in'), g = (inp ? inp.value : this.guess || '').trim(); if (!g && !this.tEnd) { inp && inp.focus(); return; } this.ctx.event && this.ctx.event('guess'); this.ctx.onMove({ t: 'page', v: g }); }
        return;
      }
      if (a === 'roll' || a === 'next' || a === 'skip') return this.ctx.onMove({ t: a });
      if (a === 'flip') return this.ctx.onMove({ t: 'flip', p: +v });
      if (a === 'pick') { const [f, x] = v.split(':'); if (f === 'match') this.pick.match = x === '1'; else this.pick[f] = +x; this.render(); return; }
      if (a === 'award') { if (this.pick.match == null) return; { const B = s.books[s.rev], o = k => B.pages.some(q => q.k === k && q.by !== me); if ((o('draw') && this.pick.sketch < 0) || (o('guess') && this.pick.guess < 0)) return; } this.ctx.event && this.ctx.event('award'); this.ctx.onMove({ t: 'award', sketch: this.pick.sketch, guess: this.pick.guess, match: this.pick.match }); }
    }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker tl'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const s = this.state, t = this.ctx.t, me = this.me(), nm = k => esc(this.ctx.name(k)); if (!s || s.res) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      let h = '';
      if (s.phase === 'step' && me === 0 && s.sub[0] && Object.keys(s.sub).length < s.n) h = `<div class="tray-act"><button class="ta" data-act="skip">${t('tlSkip')}</button></div>`;
      this.hudEl.innerHTML = h; this.hudEl.hidden = !h; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    setTurn(seat) { this.my = seat; this.syncHud(); }
    hwCycle(d) { const root = this.ov && !this.ov.hidden ? this.ov : this.hudEl, b = root ? [...root.querySelectorAll('button:not([disabled])')] : []; if (!b.length) return; b.forEach(x => x.classList.remove('mn-focus')); this.focus = (((this.focus ?? -1) + d) % b.length + b.length) % b.length; b[this.focus].classList.add('mn-focus'); }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const root = this.ov && !this.ov.hidden ? this.ov : this.hudEl, b = root ? [...root.querySelectorAll('button:not([disabled])')] : []; const f = b.find(x => x.classList.contains('mn-focus')) || b.find(x => x.classList.contains('go')) || this.hudEl.querySelector('button'); if (f) f.click(); }
    hwKey(k) { if ((k === 'z' || k === 'Z') && this.drawing) { this.act('undo'); return true; } return false; }
    win(res) { if (res) this.ctx.toast(res.score.map((v, k) => `${this.ctx.name(k)}: ${v}`).join(' · '), 4000); }
    dispose() { if (this.ov) { this.ov.remove(); this.ov = null; } if (super.dispose) super.dispose(); }
    demo() { const s = rules.init({ n: 4, seed: 9 }); this.sync(s, null); this.close(); this.books.forEach((g, k) => { g.position.y = .05; }); }
  }
  GN.register({
    id: 'telestrations', min: 4, max: 8, soloMax: 0, onlineOnly: true, noAI: true, theme: 'telestrations',
    seatColor: (s, seat) => SEAT[seat % 8],
    chip: (s, seat) => s ? String(s.score[seat]) + (s.phase === 'step' && s.sub[seat] ? ' ✓' : '') : '',
    myStatus: s => s.phase === 'step' ? (kindOf(s.step) === 'draw' ? 'tlDrawS' : 'tlGuessS') : s.phase === 'reveal' ? 'tlShowS' : 'tlRollS',
    overDelay: () => 2500,
    hero: () => { const g = new T.Group(); const a = bookMesh(SEAT[0]), b = bookMesh(SEAT[1]); a.rotation.set(-.9, 0, .15); b.position.set(.5, -.15, .3); b.rotation.set(-1.1, 0, -.2); const tm = timerMesh(); tm.position.set(-.75, -.35, .2); tm.scale.setScalar(.9); g.add(b, a, tm); g.scale.setScalar(1.3); return [g]; },
    ...rules, ai, View, _test: { WORDS, holder, steps, bookOf, enc, dec },
  });
})();
