/* Codenames (Vlaada Chvátil, Czech Games Edition), the official rules.
   25 code-name cards lie in a 5 x 5 grid. The key card, seen only by the two spymasters, shows which cards are the
   red team's agents, which are blue, which are innocent bystanders and which one is the assassin. The starting team
   has 9 agents, the other 8; there are 7 bystanders and 1 assassin. A spymaster gives a one-word clue and a number.
   Their operatives must make at least one guess and may make up to number + 1 guesses. A right guess lets them go on;
   a bystander or an enemy agent ends the turn; the assassin loses the game. Contact all your agents to win.
   Two versions in the app: play as an operative (you guess), or as the spymaster (you give the clues). */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const rulesEN = [
      '<b>4 to 8 players in two teams, red and blue.</b> Each team has one <b>spymaster</b>; everyone else is an <b>operative</b>. 25 code-name cards lie on the table.',
      'The spymasters share a secret <b>key card</b>. It shows which cards are red agents, which are blue agents, which are 7 <b>innocent bystanders</b> and which one is the <b>assassin</b>. The team that goes first has 9 agents to find, the other team 8.',
      '<b>Spymaster\'s turn:</b> give one clue: <b>one word and one number</b>. The number says how many cards the word is about. The word can\'t be one of the visible code names, or part of one. You may also give 0 or ∞ (unlimited).',
      '<b>Operatives:</b> tap a card to guess. If it is one of your agents, it is covered and you may guess again. You may make up to <b>the number + 1</b> guesses (with 0 or ∞, as many as you like), but you must make at least one. You can stop guessing whenever you like.',
      'Your turn ends if you touch an <b>innocent bystander</b> or an <b>enemy agent</b> (that card counts for them). If you touch the <b>assassin</b>, your team <b>loses at once</b>.',
      'The first team to contact <b>all its agents</b> wins, even if the last one was revealed by the other team.',
      '<b>Versions:</b> <i>Operative</i> (you guess from your spymaster\'s clues) or <i>Spymaster</i> (you see the key and give the clues), each with the <b>Classic</b> words (400) or <b>Duet</b> words (Classic plus 400 more, about 800). In an online game the host\'s choice decides the words and who has which role; the roles are shown on each player.',
    ];
    const rulesES = [
      '<b>De 4 a 8 jugadores en dos equipos, rojo y azul.</b> Cada equipo tiene un <b>jefe de espías</b>; los demás son <b>agentes de campo</b>. Sobre la mesa hay 25 cartas con nombres en clave.',
      'Los jefes de espías comparten una <b>tarjeta clave</b> secreta. Muestra qué cartas son agentes rojos, cuáles agentes azules, cuáles son los 7 <b>transeúntes inocentes</b> y cuál es el <b>asesino</b>. El equipo que empieza tiene 9 agentes que encontrar; el otro, 8.',
      '<b>Turno del jefe de espías:</b> da una pista: <b>una palabra y un número</b>. El número dice a cuántas cartas se refiere la palabra. La palabra no puede ser uno de los nombres visibles ni parte de uno. También puedes dar 0 o ∞ (ilimitado).',
      '<b>Agentes de campo:</b> toca una carta para adivinar. Si es uno de vuestros agentes, se cubre y podéis seguir. Podéis hacer hasta <b>el número + 1</b> intentos (con 0 o ∞, los que queráis), pero al menos uno. Podéis parar cuando queráis.',
      'El turno acaba si tocáis un <b>transeúnte inocente</b> o un <b>agente enemigo</b> (esa carta cuenta para ellos). Si tocáis al <b>asesino</b>, vuestro equipo <b>pierde al instante</b>.',
      'Gana el primer equipo que contacte con <b>todos sus agentes</b>, aunque el último lo descubra el otro equipo.',
      '<b>Versiones:</b> <i>Agente de campo</i> (adivinas con las pistas de tu jefe) o <i>Jefe de espías</i> (ves la clave y das las pistas), cada una con las palabras <b>Clásico</b> (400) o <b>Duet</b> (las clásicas y 400 más, unas 800). En partidas en línea, la versión del anfitrión decide las palabras y los papeles; se muestran junto a cada jugador.',
    ];
    const ctlEN = [
      '<b>Phone:</b> tap a card to pick it, then tap it again or press <b>✓ Guess</b>. <b>End guessing</b> stops your turn. As spymaster, press <b>Give a clue</b>, type a word (or tap an idea) and pick a number. Pinch to zoom, drag to look around.',
      '<b>Computer:</b> click a card, then click it again or press Enter. As spymaster, type your clue and press Enter.',
      '<b>rabbit r1:</b> scroll through the cards and press the side button twice to guess. As spymaster, scroll through the ideas and numbers.',
    ];
    const ctlES = [
      '<b>Móvil:</b> toca una carta para elegirla y vuelve a tocarla o pulsa <b>✓ Adivinar</b>. <b>Dejar de adivinar</b> termina tu turno. Como jefe de espías, pulsa <b>Dar pista</b>, escribe una palabra (o toca una idea) y elige un número. Pellizca para hacer zoom y arrastra para mirar.',
      '<b>Ordenador:</b> haz clic en una carta y otra vez para adivinar, o pulsa Intro. Como jefe de espías, escribe la pista y pulsa Intro.',
      '<b>rabbit r1:</b> desplázate por las cartas y pulsa dos veces el botón lateral para adivinar. Como jefe de espías, desplázate por las ideas y los números.',
    ];
    add('en', {
      names: { codenames: 'Codenames', cnspy: 'Codenames', cnduet: 'Codenames', cnduetspy: 'Codenames' }, verNames: { codenames: 'Classic · Operative', cnspy: 'Classic · Spymaster', cnduet: 'Duet · Operative', cnduetspy: 'Duet · Spymaster' },
      tags: { codenames: 'Find your agents from one-word clues', cnspy: 'Give one-word clues to your team', cnduet: 'Find your agents, with the Duet words too', cnduetspy: 'Give clues, with the Duet words too' },
      rules: { codenames: rulesEN, cnspy: rulesEN, cnduet: rulesEN, cnduetspy: rulesEN }, ctl: { codenames: ctlEN, cnspy: ctlEN, cnduet: ctlEN, cnduetspy: ctlEN },
      tut: {
        codenames: [{ t: 'Your spymaster gave a clue. Tap a card that fits it, then tap again to guess.', k: 'Click a card that fits the clue, then click again.', r: 'Scroll to a card that fits, press twice.' },
          { t: 'Right guess? Keep going, or press End guessing to stop safely.', k: 'Guess again, or End guessing.', r: 'Guess again or end guessing.' }],
        get cnduet() { return this.codenames; }, get cnduetspy() { return this.cnspy; },
        cnspy: [{ t: 'You see the key. Press Give a clue: one word that links some of your cards, and a number.', k: 'Give a clue: one word and a number.', r: 'Give a clue: pick an idea and a number.' },
          { t: 'Watch your team guess, then give your next clue. Stay away from the black assassin!', k: 'Give your next clue. Avoid the assassin!', r: 'Give the next clue.' }],
      },
      cnTeam: ['Red', 'Blue'], cnSpy: 'Spymaster', cnOp: 'Operative', cnLeft: n => `${n} left`, cnClue: 'Clue', cnGuess: w => `✓ Guess ${w}`, cnEnd: 'End guessing', cnGive: 'Give a clue', cnGiveGo: 'Give clue',
      cnTypeHere: 'One word', cnIdeas: 'Ideas from your cards', cnIdeasNote: 'Computer teammates understand these idea words best.', cnBad: 'Use one word, not a word on the table or part of one.', cnNum: 'How many cards?',
      cnWaitClue: (n, tm) => `${n} (${tm} spymaster) is thinking of a clue`, cnWaitGuess: (n, tm) => `${tm} team is guessing (${n})`, cnYourClue: 'Your clue', cnYourGuess: 'Guess!',
      cnPickCard: 'Tap a card to guess', cnGuessesLeft: n => n < 0 ? 'unlimited guesses' : n === 1 ? '1 guess left' : `${n} guesses left`, cnSays: (n, w, k) => `${n}: “${w}” ${k}`,
      cnAgent: tm => `${tm} agent!`, cnBystander: 'Innocent bystander', cnAssassin: 'The assassin!', cnEnemy: tm => `${tm} agent: turn over`, cnPasses: n => `${n} stops guessing`,
      cnWinAll: tm => `${tm} team contacted all its agents!`, cnWinAsn: (loser, tm) => `${loser} team found the assassin. ${tm} team wins!`, cnLog: 'Clues', cnLogNone: 'No clues yet.', cnClose: 'Close',
      cnYouSpy: tm => `You are the ${tm} spymaster`, cnYouOp: tm => `You are a ${tm} operative`, cnKey: 'Key card', cnUnknown: 'Your teammates may not know this word; they will do their best.', cnSpyS: 'Give a clue', cnOpS: 'Guess', cnMust: 'Make at least one guess first',
    });
    add('es', {
      names: { codenames: 'Codenames', cnspy: 'Codenames', cnduet: 'Codenames', cnduetspy: 'Codenames' }, verNames: { codenames: 'Clásico · Agente', cnspy: 'Clásico · Jefe de espías', cnduet: 'Duet · Agente', cnduetspy: 'Duet · Jefe de espías' },
      tags: { codenames: 'Encuentra a tus agentes con pistas de una palabra', cnspy: 'Da pistas de una palabra a tu equipo', cnduet: 'Encuentra a tus agentes, también con las palabras Duet', cnduetspy: 'Da pistas, también con las palabras Duet' },
      rules: { codenames: rulesES, cnspy: rulesES, cnduet: rulesES, cnduetspy: rulesES }, ctl: { codenames: ctlES, cnspy: ctlES, cnduet: ctlES, cnduetspy: ctlES },
      tut: {
        codenames: [{ t: 'Tu jefe dio una pista. Toca una carta que encaje y vuelve a tocarla para adivinar.', k: 'Haz clic en una carta que encaje y otra vez.', r: 'Elige una carta que encaje y pulsa dos veces.' },
          { t: '¿Acertaste? Sigue, o pulsa Dejar de adivinar para parar sin riesgo.', k: 'Adivina otra vez o deja de adivinar.', r: 'Adivina otra o para.' }],
        get cnduet() { return this.codenames; }, get cnduetspy() { return this.cnspy; },
        cnspy: [{ t: 'Ves la clave. Pulsa Dar pista: una palabra que una algunas de tus cartas, y un número.', k: 'Da una pista: una palabra y un número.', r: 'Da una pista: elige idea y número.' },
          { t: 'Mira cómo adivina tu equipo y da la siguiente pista. ¡Lejos del asesino negro!', k: 'Da la siguiente pista. ¡Evita al asesino!', r: 'Da la siguiente pista.' }],
      },
      cnTeam: ['Rojo', 'Azul'], cnSpy: 'Jefe de espías', cnOp: 'Agente de campo', cnLeft: n => `quedan ${n}`, cnClue: 'Pista', cnGuess: w => `✓ Adivinar ${w}`, cnEnd: 'Dejar de adivinar', cnGive: 'Dar pista', cnGiveGo: 'Dar pista',
      cnTypeHere: 'Una palabra', cnIdeas: 'Ideas con tus cartas', cnIdeasNote: 'Tus compañeros de la computadora entienden mejor estas ideas.', cnBad: 'Usa una palabra que no esté en la mesa ni sea parte de una.', cnNum: '¿Cuántas cartas?',
      cnWaitClue: (n, tm) => `${n} (jefe ${tm.toLowerCase()}) piensa una pista`, cnWaitGuess: (n, tm) => `Adivina el equipo ${tm.toLowerCase()} (${n})`, cnYourClue: 'Tu pista', cnYourGuess: '¡Adivina!',
      cnPickCard: 'Toca una carta para adivinar', cnGuessesLeft: n => n < 0 ? 'intentos ilimitados' : n === 1 ? 'queda 1 intento' : `quedan ${n} intentos`, cnSays: (n, w, k) => `${n}: «${w}» ${k}`,
      cnAgent: tm => `¡Agente ${tm.toLowerCase()}!`, cnBystander: 'Transeúnte inocente', cnAssassin: '¡El asesino!', cnEnemy: tm => `Agente ${tm.toLowerCase()}: fin del turno`, cnPasses: n => `${n} deja de adivinar`,
      cnWinAll: tm => `¡El equipo ${tm.toLowerCase()} contactó con todos sus agentes!`, cnWinAsn: (loser, tm) => `El equipo ${loser.toLowerCase()} encontró al asesino. ¡Gana el equipo ${tm.toLowerCase()}!`, cnLog: 'Pistas', cnLogNone: 'Aún no hay pistas.', cnClose: 'Cerrar',
      cnYouSpy: tm => `Eres el jefe de espías ${tm.toLowerCase()}`, cnYouOp: tm => `Eres agente de campo ${tm.toLowerCase()}`, cnKey: 'Tarjeta clave', cnUnknown: 'Puede que tus compañeros no conozcan esta palabra; harán lo que puedan.', cnSpyS: 'Da una pista', cnOpS: 'Adivina', cnMust: 'Primero haz al menos un intento',
    });
  })();

  /* ---------------- code names: from games/cnwords.js (CLASSIC = the GitHub list; DUET = CLASSIC + the Duet sheet) ---------------- */
  const TAGS = GN.CN_TAGS.split('\n').map(l => { const [k, en, es] = l.split('|'); return { k, n: [en, es] }; });
  const parseW = (txt, set) => txt.split('\n').filter(l => l.trim()).map(l => { const [en, es, hen, hes, tg] = l.split('|').map(x => (x || '').trim()); return { en, es, h: [hen, hes], t: (tg || '').split(',').map(x => x.trim()).filter(Boolean), set }; });
  const WORDS = parseW(GN.CN_CLASSIC, 'c').concat(parseW(GN.CN_DUET, 'd'));
  const DECK = { c: [...WORDS.keys()].filter(i => WORDS[i].set === 'c'), d: [...WORDS.keys()] };
  /* ideas that link several code names; the computer spymasters give these, and computer operatives understand them */
  const CONCEPTS = TAGS.map(T => ({ n: T.n, m: [...WORDS.keys()].filter(i => WORDS[i].t.includes(T.k)) }));

  /* ---------------- rules ---------------- */
  const RED = 0, BLUE = 1, BY = 2, ASN = 3;
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const ev = (s, o) => s.last.ev.push(o);
  const norm = w => String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const teamOf = (s, i) => i % 2;
  const lead = (s, tm) => { for (let i = 0; i < s.n; i++) if (teamOf(s, i) === tm && s.spy[tm] !== i) return i; return s.spy[tm]; };
  const isSpy = (s, i) => s.spy[0] === i || s.spy[1] === i;
  const leftOf = (s, tm) => s.key.filter((k, i) => k === tm && !s.up[i]).length;
  /* the clue's word as text in a language */
  const clueText = (c, lang) => c.c != null ? CONCEPTS[c.c].n[lang === 'es' ? 1 : 0] : c.h != null ? WORDS[c.h].h[lang === 'es' ? 1 : 0] : c.w;
  /* official clue rule: one word, not a code name on the table, nor part of one (a compound or another form) */
  function clueOk(s, w, lang) { /* lang: check against that language's names only; none = both (a typed clue) */
    const x = norm(w); if (!x || !/^[a-zñ'’-]+$/.test(x) || x.length > 24) return false;
    for (let i = 0; i < 25; i++) { if (s.up[i]) continue; const W = WORDS[s.words[i]]; for (const y0 of lang === 'en' ? [W.en] : lang === 'es' ? [W.es] : [W.en, W.es]) { const y = norm(y0); if (x === y) return false; if (Math.min(x.length, y.length) >= 4 && (x.startsWith(y) || y.startsWith(x) || x.endsWith(y) || y.endsWith(x))) return false; } }
    return true;
  }
  const pairOk = (s, p) => clueOk(s, p[0], 'en') && clueOk(s, p[1], 'es');
  function endTurn(s) { s.team = 1 - s.team; s.phase = 'clue'; s.clue = null; s.guesses = 0; s.left = 0; ev(s, { t: 'turn', team: s.team }); }
  function makeRules(ver) {
    const R = {
      init({ n = 4, seed }) {
        const s = { n, ver, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, mv: 0, phase: 'clue', clue: null, guesses: 0, left: 0, log: [], used: [[], []], last: { ev: [] } };
        s.words = shuffle(s, DECK[ver.startsWith('cnduet') ? 'd' : 'c'].slice()).slice(0, 25); s.first = rnd(s) < .5 ? RED : BLUE; s.team = s.first;
        s.key = shuffle(s, [...Array(9).fill(s.first), ...Array(8).fill(1 - s.first), ...Array(7).fill(BY), ASN]); s.up = Array(25).fill(false);
        s.spy = ver.endsWith('spy') ? [0, 1] : [n > 2 ? 2 : 0, 1];
        return s;
      },
      turn(s) { if (s.res) return -1; return s.phase === 'clue' ? s.spy[s.team] : lead(s, s.team); },
      legal(s) { const seat = R.turn(s); if (seat < 0) return []; const m = ai(s, seat, 'normal', () => .5); if (!m) return []; delete m.wait; return [m]; },
      apply(s0, m, seat) {
        if (!m || s0.res || seat !== R.turn(s0)) return s0; const s = GN.clone(s0); s.mv++; s.last = { t: m.t, seat, ev: [] };
        const ok = (() => {
          if (m.t === 'clue') {
            if (s.phase !== 'clue') return false; const k = m.k === -1 ? -1 : Math.floor(+m.k); if (!(k === -1 || (k >= 0 && k <= 9))) return false;
            let c; if (m.c != null) { if (!CONCEPTS[m.c]) return false; c = { c: m.c }; } else if (m.h != null) { if (!WORDS[m.h]) return false; c = { h: m.h }; } else c = { w: String(m.w || '').trim().slice(0, 24) };
            if (c.w != null ? !clueOk(s, c.w) : !pairOk(s, [clueText(c, 'en'), clueText(c, 'es')])) return false;
            c.k = k; c.team = s.team; c.seat = seat; s.clue = c; s.log.push(Object.assign({ got: [] }, c)); if (c.c != null) s.used[s.team].push(c.c);
            s.phase = 'guess'; s.guesses = 0; s.left = k <= 0 ? -1 : k + 1; ev(s, { t: 'clue', seat, team: s.team, clue: c }); return true;
          }
          if (m.t === 'guess') {
            if (s.phase !== 'guess') return false; const i = m.i | 0; if (i < 0 || i > 24 || s.up[i]) return false;
            s.up[i] = true; s.guesses++; if (s.left > 0) s.left--; const kind = s.key[i], tm = s.team; s.log[s.log.length - 1].got.push(i);
            ev(s, { t: 'reveal', seat, i, kind, team: tm });
            if (kind === ASN) { s.res = { winners: [...Array(s.n).keys()].filter(q => teamOf(s, q) !== tm), team: 1 - tm, why: 'asn' }; ev(s, { t: 'win', team: 1 - tm, why: 'asn' }); return true; }
            for (const x of [RED, BLUE]) if (leftOf(s, x) === 0) { s.res = { winners: [...Array(s.n).keys()].filter(q => teamOf(s, q) === x), team: x, why: 'all' }; ev(s, { t: 'win', team: x, why: 'all' }); return true; }
            if (kind !== tm || s.left === 0) endTurn(s);
            return true;
          }
          if (m.t === 'pass') { if (s.phase !== 'guess' || s.guesses < 1) return false; ev(s, { t: 'pass', seat }); endTurn(s); return true; }
          return false;
        })();
        return ok ? s : s0;
      },
      result: s => s.res,
    };
    return R;
  }

  /* ---------------- computer players ---------------- */
  /* spymaster: knows the key; looks for the idea that links the most of its own cards and none it must avoid */
  function ideas(s, tm, level = 'hard') {
    const out = [];
    CONCEPTS.forEach((C, ci) => {
      if (s.used[tm].includes(ci)) return;
      if (!pairOk(s, C.n)) return;
      let own = 0, opp = 0, by = 0, asn = 0; const mine = [];
      for (const w of C.m) { const i = s.words.indexOf(w); if (i < 0 || s.up[i]) continue; const k = s.key[i]; if (k === tm) { own++; mine.push(i); } else if (k === ASN) asn++; else if (k === BY) by++; else opp++; }
      if (!own || asn) return;
      const score = level === 'hard' ? own - opp * 3 - by * 1.2 : level === 'easy' ? own - opp * .8 - by * .4 : own - opp * 1.8 - by * .8;
      out.push({ c: ci, k: own, score, opp, by, mine });
    });
    return out.sort((a, b) => b.score - a.score || b.k - a.k);
  }
  /* operative: never looks at the key; works only from the clue it heard */
  function interpret(s, c) {
    if (!c) return [];
    const up = i => !s.up[i], onBoard = w => { const i = s.words.indexOf(w); return i >= 0 && up(i) ? i : -1; };
    if (c.c != null) return CONCEPTS[c.c].m.map(onBoard).filter(i => i >= 0);
    if (c.h != null) { const i = onBoard(c.h); return i >= 0 ? [i] : []; }
    const x = norm(c.w), stems = [x, x.replace(/es$/, ''), x.replace(/s$/, '')];
    const ci = CONCEPTS.findIndex(C => C.n.some(n => stems.includes(norm(n))));
    if (ci >= 0) return CONCEPTS[ci].m.map(onBoard).filter(i => i >= 0);
    const hi = WORDS.findIndex(W => W.h.some(h => stems.includes(norm(h)))); if (hi >= 0) { const i = onBoard(hi); return i >= 0 ? [i] : []; }
    /* a word we don't have as an idea: a card whose name shares the start of the clue is the best guess */
    const near = []; for (let i = 0; i < 25; i++) if (up(i)) { const W = WORDS[s.words[i]]; if ([W.en, W.es].some(y => { y = norm(y); return y.slice(0, 4) === x.slice(0, 4) && x.length >= 4; })) near.push(i); }
    return near;
  }
  function ai(s, seat, level = 'normal', rand = Math.random) {
    if (s.res) return null; const wait = 900 + rand() * 900, tm = s.team;
    if (s.phase === 'clue') {
      const L = ideas(s, tm, level); const best = L[0];
      const twoOk = best && best.k >= 2 && best.score >= (level === 'hard' ? 1.5 : level === 'easy' ? .4 : 1);
      if (twoOk) { let k = best.k; if (level === 'easy' && k > 2 && rand() < .4) k--; return { t: 'clue', c: best.c, k, wait }; }
      /* one card at a time: its own hint word */
      const mine = []; for (let i = 0; i < 25; i++) if (!s.up[i] && s.key[i] === tm) mine.push(i);
      for (const i of mine.sort(() => rand() - .5)) { const w = s.words[i]; if (pairOk(s, WORDS[w].h)) return { t: 'clue', h: w, k: 1, wait }; }
      if (best) return { t: 'clue', c: best.c, k: best.k, wait };
      return { t: 'clue', w: 'agent', k: 1, wait };
    }
    if (s.phase === 'guess') {
      let cand = interpret(s, s.clue);
      const k = s.clue.k, done = s.guesses;
      /* stop when the number is used up; a strong team may try one more from an earlier clue */
      if (k > 0 && done >= k) {
        if (level === 'hard') { const old = []; s.log.filter(L => L.team === tm && L !== s.log[s.log.length - 1]).forEach(L => { const left = interpret(s, L).filter(i => !L.got.includes(i)); if (left.length && left.length <= L.k - L.got.filter(g => s.key[g] === tm).length) old.push(...left); }); if (old.length) return { t: 'guess', i: old[Math.floor(rand() * old.length)], wait }; }
        return { t: 'pass', wait };
      }
      if (level === 'easy' && rand() < .18) { const all = []; for (let i = 0; i < 25; i++) if (!s.up[i]) all.push(i); return { t: 'guess', i: all[Math.floor(rand() * all.length)], wait }; }
      if (!cand.length) { if (done >= 1) return { t: 'pass', wait }; const all = []; for (let i = 0; i < 25; i++) if (!s.up[i]) all.push(i); return { t: 'guess', i: all[Math.floor(rand() * all.length)], wait }; }
      if (k <= 0 && done >= Math.max(1, Math.min(cand.length, 3))) return { t: 'pass', wait };
      return { t: 'guess', i: cand[Math.floor(rand() * cand.length)], wait };
    }
    return null;
  }

  /* ---------------- art: cards, agent tiles and the key card ---------------- */
  const TEAMC = ['#d0342c', '#2a62c8'];
  const lilita = () => !document.fonts || document.fonts.check('40px "Lilita One"');
  const fitText = (x, txt, maxW, size, font) => { let f = size; x.font = `${f}px ${font}`; while (x.measureText(txt).width > maxW && f > 12) { f -= 2; x.font = `${f}px ${font}`; } return f; };
  function wordTex(word) {
    const L = lilita();
    return E.tex.canvas('cnw' + (L ? 'L' : 'F') + word, 512, 340, (x, w, h) => {
      const F = L ? '"Lilita One", Fredoka, sans-serif' : '700 Fredoka, sans-serif';
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#efe3c6'); g.addColorStop(1, '#d9c79f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(90,60,20,${Math.random() * .05})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.strokeStyle = '#a88a58'; x.lineWidth = 5; x.strokeRect(14, 14, w - 28, h - 28); x.strokeStyle = '#c9b084'; x.lineWidth = 2; x.strokeRect(24, 24, w - 48, h - 48);
      /* top half: a dossier photo frame with the word upside down, for the players across the table */
      x.fillStyle = '#e6d6b2'; x.fillRect(40, 38, w - 80, 128); x.strokeStyle = '#b89a66'; x.lineWidth = 2; x.strokeRect(40, 38, w - 80, 128);
      x.save(); x.translate(w / 2, 104); x.rotate(Math.PI); x.fillStyle = '#7a6440'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, word, w - 150, 52, F); x.fillText(word, 0, 0); x.restore();
      /* a little silhouette stamp on the left of the photo frame */
      x.save(); x.globalAlpha = .28; x.fillStyle = '#5a4424'; x.beginPath(); x.arc(84, 92, 16, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(58, 150); x.quadraticCurveTo(84, 104, 110, 150); x.fill(); x.fillRect(64, 72, 40, 5); x.fillRect(72, 60, 24, 14); x.restore();
      /* bottom: the white name strip */
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.roundRect ? x.roundRect(40, 196, w - 80, 104, 10) : x.rect(40, 196, w - 80, 104); x.fill();
      x.fillStyle = '#fbf8f0'; x.beginPath(); x.roundRect ? x.roundRect(36, 190, w - 80, 104, 10) : x.rect(36, 190, w - 80, 104); x.fill(); x.strokeStyle = '#9a7e4e'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#1a1614'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, word, w - 120, 78, F); x.fillText(word, w / 2 - 4, 246);
    }, true);
  }
  /* agent tiles: illustrated figures in the classic spy style */
  function figure(x, cx, cy, s, body, light, kind) {
    x.save(); x.translate(cx, cy); x.scale(s, s);
    /* coat and shoulders */
    x.fillStyle = body; x.beginPath(); x.moveTo(-120, 170); x.bezierCurveTo(-112, 70, -70, 52, -34, 44); x.lineTo(34, 44); x.bezierCurveTo(70, 52, 112, 70, 120, 170); x.closePath(); x.fill();
    if (kind !== 'by') { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.moveTo(-34, 44); x.lineTo(0, 120); x.lineTo(34, 44); x.lineTo(16, 44); x.lineTo(0, 86); x.lineTo(-16, 44); x.fill(); /* collar turned up */ x.fillStyle = body; x.beginPath(); x.moveTo(-40, 46); x.lineTo(-58, -4); x.lineTo(-22, 30); x.closePath(); x.fill(); x.beginPath(); x.moveTo(40, 46); x.lineTo(58, -4); x.lineTo(22, 30); x.closePath(); x.fill(); }
    else { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(-20, 46); x.lineTo(0, 76); x.lineTo(20, 46); x.fill(); }
    /* head and neck */
    x.fillStyle = body; x.fillRect(-14, 10, 28, 40); x.beginPath(); x.ellipse(0, -10, 34, 40, 0, 0, Math.PI * 2); x.fill();
    /* hat */
    if (kind === 'agent' || kind === 'asn') { x.beginPath(); x.ellipse(0, -36, 62, 13, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(-36, -40); x.bezierCurveTo(-38, -86, -16, -92, 0, -80); x.bezierCurveTo(16, -92, 38, -86, 36, -40); x.closePath(); x.fill(); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(-36, -50, 72, 10); }
    else if (kind === 'agent2') { x.beginPath(); x.ellipse(6, -42, 44, 16, -.2, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(16, -58, 6, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(-34, -20); x.bezierCurveTo(-50, 30, -40, 50, -20, 56); x.lineTo(-14, 10); x.fill(); x.beginPath(); x.moveTo(34, -20); x.bezierCurveTo(50, 30, 40, 50, 20, 56); x.lineTo(14, 10); x.fill(); }
    /* rim light */
    x.strokeStyle = light; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.ellipse(0, -10, 34, 40, 0, -1.2, .35); x.stroke(); x.beginPath(); x.moveTo(70, 56); x.bezierCurveTo(100, 70, 114, 110, 118, 168); x.stroke();
    if (kind === 'asn') { x.fillStyle = '#ff2a2a'; x.shadowColor = '#ff2a2a'; x.shadowBlur = 16; x.beginPath(); x.ellipse(-12, -14, 6, 3, 0, 0, Math.PI * 2); x.ellipse(12, -14, 6, 3, 0, 0, Math.PI * 2); x.fill(); x.shadowBlur = 0; }
    if (kind === 'agent' || kind === 'agent2') { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(-26, -20, 52, 12); x.fillStyle = light; x.globalAlpha = .5; x.fillRect(-22, -18, 16, 4); x.fillRect(6, -18, 16, 4); x.globalAlpha = 1; }
    x.restore();
  }
  function coverTex(kind, v) {
    return E.tex.canvas('cnc' + kind + v, 512, 340, (x, w, h) => {
      const P = { 0: ['#e8483a', '#8a1410', '#4a0806', '#ffb0a0'], 1: ['#4a8aee', '#163e9a', '#081a4a', '#b0d0ff'], 2: ['#f0dcb0', '#c8a874', '#6a5030', '#fff4dc'], 3: ['#3a3a40', '#141418', '#000000', '#9a9aa8'] }[kind];
      const g = x.createRadialGradient(w * .5, h * .45, 20, w * .5, h * .5, w * .7); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
      /* fine halftone pattern */
      x.fillStyle = 'rgba(255,255,255,.06)'; for (let yy = 8; yy < h; yy += 14) for (let xx = (yy / 14 % 2) * 7; xx < w; xx += 14) { x.beginPath(); x.arc(xx, yy, 2.2, 0, Math.PI * 2); x.fill(); }
      /* searchlight beam behind the figure */
      const b = x.createRadialGradient(w / 2, h * .38, 10, w / 2, h * .38, 190); b.addColorStop(0, 'rgba(255,255,255,.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(0, 0, w, h);
      const kinds = kind === 3 ? 'asn' : kind === 2 ? 'by' : (v % 2 ? 'agent2' : 'agent');
      figure(x, w / 2, h * .5, 1.05, P[2], P[3], kinds);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5; x.strokeRect(12, 12, w - 24, h - 24); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.strokeRect(20, 20, w - 40, h - 40);
    }, true);
  }
  function keyTex(s) {
    return E.tex.canvas('cnkey' + s.key.join('') + s.first, 400, 400, (x, w, h) => {
      x.fillStyle = '#16161a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a30'; x.fillRect(16, 16, w - 32, h - 32);
      x.fillStyle = TEAMC[s.first]; [[0, 0], [w - 16, 0], [0, h - 16], [w - 16, h - 16]].forEach(([a, b]) => x.fillRect(a, b, 16, 16)); x.fillRect(0, 0, w, 10); x.fillRect(0, h - 10, w, 10); x.fillRect(0, 0, 10, h); x.fillRect(w - 10, 0, 10, h);
      const C = ['#d0342c', '#2a62c8', '#e8d4a8', '#0a0a0a'];
      for (let i = 0; i < 25; i++) { const c = i % 5, r = Math.floor(i / 5), X = 34 + c * 68, Y = 34 + r * 68; x.fillStyle = C[s.key[i]]; x.fillRect(X, Y, 60, 60); x.strokeStyle = s.key[i] === 3 ? '#8a8a90' : 'rgba(0,0,0,.4)'; x.lineWidth = 2; x.strokeRect(X, Y, 60, 60); if (s.key[i] === 3) { x.strokeStyle = '#e83a3a'; x.lineWidth = 5; x.beginPath(); x.moveTo(X + 16, Y + 16); x.lineTo(X + 44, Y + 44); x.moveTo(X + 44, Y + 16); x.lineTo(X + 16, Y + 44); x.stroke(); } }
    }, true);
  }
  function frameTex(kind) {
    return E.tex.canvas('cnfr' + kind, 256, 170, (x, w, h) => {
      const C = ['#e8402e', '#3a7aee', '#d8c090', '#101012'][kind]; x.clearRect(0, 0, w, h);
      x.fillStyle = C; x.globalAlpha = kind === 2 ? .12 : .22; x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.strokeStyle = C; x.lineWidth = kind === 2 ? 8 : 14; x.strokeRect(7, 7, w - 14, h - 14);
      if (kind === 3) { x.strokeStyle = '#ff3a3a'; x.lineWidth = 4; x.strokeRect(16, 16, w - 32, h - 32); }
    }, true);
  }

  /* ---------------- 3D table ---------------- */
  const CW = 1.04, CD = .69, GX = .13, GZ = .13;
  const cardPos = i => { const c = i % 5, r = Math.floor(i / 5); return new T.Vector3((c - 2) * (CW + GX), 0, (r - 2) * (CD + GZ) + .15); };
  class View extends GN.BaseView {
    build() {
      const tall = innerHeight > innerWidth * 1.15 && !document.body.classList.contains('r1'); this.tall = tall; /* phones held upright: piles above the cards, so the cards fill the screen */
      const st = this.stage = new E.Stage({ elev: tall ? 64 : 60, size: tall ? [5.9, .6, 5.9] : [6.4, .6, 5.1], target: [0, 0, tall ? .05 : .1], margin: .02, maxZoom: 3.5, shadowSize: 8, key: 2.0, keyPos: [-3, 11, 5] });
      const wood = E.mat.wood(E.tex.wood('cnw', '#3a2414', '#1e1008', '#5a3820', 23), 0xffffff, { roughness: .4, clearcoat: .6 });
      const desk = new T.Mesh(E.roundedBox(8.6, .3, 6.6, .3, .1, 3), wood); desk.position.y = -.3; desk.receiveShadow = true; st.root.add(desk);
      /* leather desk mat with tooled gold edge */
      const matTex = E.tex.canvas('cnmat', 1024, 760, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * .7); g.addColorStop(0, '#2e4a3a'); g.addColorStop(1, '#14241a'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .12})`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } x.strokeStyle = '#c9a24a'; x.lineWidth = 6; x.strokeRect(26, 26, w - 52, h - 52); x.lineWidth = 2; x.strokeRect(40, 40, w - 80, h - 80); }, true);
      const mat = new T.Mesh(E.roundedBox(6.5, .03, 4.9, .18, .02, 3), new T.MeshStandardMaterial({ color: 0x1a2e22, roughness: .9 })); mat.position.set(0, 0, .15); mat.receiveShadow = true; st.root.add(mat);
      const matTop = new T.Mesh(new T.PlaneGeometry(6.42, 4.82).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: matTex, roughness: .9 })); matTop.position.set(0, .0305, .15); matTop.receiveShadow = true; st.root.add(matTop);
      this.cardG = E.roundedBox(CW, .028, CD, .06, .012, 2); this.cardM = E.mat.plastic(0xe9dcbc, { roughness: .7 }); this.planeG = new T.PlaneGeometry(CW - .03, CD - .03).rotateX(-Math.PI / 2);
      this.coverG = E.roundedBox(CW - .04, .04, CD - .04, .05, .012, 2);
      this.cards = []; this.covers = []; this.frames = [];
      for (let i = 0; i < 25; i++) {
        const g = new T.Group(), p = cardPos(i); g.position.copy(p); g.position.y = .03;
        const body = new T.Mesh(this.cardG, this.cardM); body.castShadow = true; body.receiveShadow = true; g.add(body);
        const face = new T.Mesh(this.planeG, new T.MeshStandardMaterial({ roughness: .75 })); face.position.y = .03; g.add(face); g.userData = { i, face };
        const fr = new T.Mesh(this.planeG, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); fr.position.y = .034; fr.visible = false; fr.renderOrder = 3; g.add(fr); this.frames.push(fr);
        st.root.add(g); this.cards.push(g); this.covers.push(null);
      }
      /* agent piles at the sides */
      this.piles = [new T.Group(), new T.Group()]; if (tall) { this.piles[0].position.set(-1.9, 0, -2.45); this.piles[1].position.set(1.9, 0, -2.45); } else { this.piles[0].position.set(-3.75, 0, -.6); this.piles[1].position.set(3.75, 0, -.6); } this.piles.forEach(p => st.root.add(p));
      /* the key card in its stand (only spymasters see the colours) */
      this.keyM = new T.MeshStandardMaterial({ roughness: .5 }); const stand = new T.Group(); const base = new T.Mesh(E.roundedBox(1.1, .1, .5, .05, .02, 2), E.mat.plastic(0x1a1a1e, { roughness: .4 })); stand.add(base);
      const kc = new T.Mesh(new T.BoxGeometry(1, 1, .03), [0, 0, 0, 0, this.keyM, 0].map(v => v || E.mat.plastic(0x101012, {}))); kc.position.set(0, .55, 0); kc.rotation.x = -.35; stand.add(kc); this.keyCard = kc;
      if (tall) { stand.position.set(0, 0, -2.5); stand.scale.setScalar(.8); } else { stand.position.set(3.75, 0, 1.6); stand.rotation.y = -.5; } E.markShadows(stand, {}); st.root.add(stand); this.stand = stand;
      this.selRing = new T.Mesh(this.planeG, new T.MeshBasicMaterial({ map: E.tex.canvas('cnsel', 256, 170, (x, w, h) => { x.strokeStyle = '#ffd84a'; x.lineWidth = 16; x.shadowColor = '#ffd84a'; x.shadowBlur = 20; x.strokeRect(10, 10, w - 20, h - 20); }, true), transparent: true, depthWrite: false, toneMapped: false })); this.selRing.scale.set(1.12, 1, 1.16); this.selRing.visible = false; this.selRing.renderOrder = 5; st.root.add(this.selRing);
      this.sel = -1; this.hover = -1; this.notes = {};
      if (!lilita() && document.fonts) document.fonts.load('40px "Lilita One"').then(() => { if (this.stage && this.state) this.paintWords(true); });
      st.onUpdate(() => { if (this.selRing.visible) this.selRing.material.opacity = .75 + Math.sin(E.time * .008) * .25; });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    word(i) { const W = WORDS[this.state.words[i]]; return this.lang() === 'es' ? W.es : W.en; }
    lang() { return document.documentElement.lang === 'es' ? 'es' : 'en'; }
    paintWords(force) { for (let i = 0; i < 25; i++) { const f = this.cards[i].userData.face; const tx = wordTex(this.word(i)); if (force || f.material.map !== tx) { f.material.map = tx; f.material.needsUpdate = true; } } }
    iAmSpy() { const me = this.me(), s = this.state; return me >= 0 && s && isSpy(s, me) && !this.ctx.spectator(); }
    makeCover(i, v) { const k = this.state.key[i]; const m = new T.Mesh(this.coverG, [E.mat.plastic(k === 3 ? 0x141418 : k === 2 ? 0xd8c094 : k === 0 ? 0xb0281e : 0x1e4aa0, { roughness: .5 })]); const top = new T.Mesh(this.planeG, new T.MeshStandardMaterial({ map: coverTex(k, v), roughness: .55 })); top.position.y = .041; top.scale.set(.96, 1, .96); const g = new T.Group(); g.add(m, top); E.markShadows(g, {}); return g; }
    placeAll(s) {
      for (let i = 0; i < 25; i++) { if (s.up[i] && !this.covers[i]) { const c = this.makeCover(i, i); c.position.copy(cardPos(i)); c.position.y = .062; this.stage.root.add(c); this.covers[i] = c; } if (!s.up[i] && this.covers[i]) { this.stage.root.remove(this.covers[i]); this.covers[i] = null; } }
      this.syncPiles(s);
    }
    syncPiles(s) { [0, 1].forEach(tm => { const P = this.piles[tm]; const n = leftOf(s, tm); while (P.children.length > n) P.remove(P.children[P.children.length - 1]); while (P.children.length < n) { const k = P.children.length; const c = new T.Mesh(this.coverG, E.mat.plastic(tm ? 0x1e4aa0 : 0xb0281e, { roughness: .5 })); const top = new T.Mesh(this.planeG, new T.MeshStandardMaterial({ map: coverTex(tm, k), roughness: .55 })); top.position.y = .041; top.scale.set(.96, 1, .96); c.add(top); c.rotation.y = Math.PI / 2 + (k % 3 - 1) * .04; c.position.y = k * .045; c.castShadow = true; P.add(c); } }); }
    showKey() {
      const s = this.state, spy = this.iAmSpy() || (s && s.res);
      this.keyM.map = spy ? keyTex(s) : null; this.keyM.color.set(spy ? 0xffffff : 0x202024); this.keyM.needsUpdate = true;
      for (let i = 0; i < 25; i++) { const fr = this.frames[i]; fr.visible = !!spy && !s.up[i]; if (fr.visible) { fr.material.map = frameTex(s.key[i]); fr.material.needsUpdate = true; } }
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, nm = i => this.ctx.name(i), TM = t('cnTeam');
      if (!prev || prev.words.join() !== state.words.join()) { this.covers.forEach(c => c && this.stage.root.remove(c)); this.covers = Array(25).fill(null); this.paintWords(); this.placeAll(state); }
      else this.paintWords();
      this.showKey();
      if (prev && ev) for (const e of state.last.ev || []) {
        if (e.t === 'clue') { this.ctx.sfx('claim'); this.ctx.toast('🕵️ ' + t('cnSays', nm(e.seat), clueText(e.clue, this.lang()).toUpperCase(), e.clue.k === -1 ? '∞' : e.clue.k), 2600); this.flashClue(); await E.wait(700); }
        else if (e.t === 'reveal') {
          this.sel = -1; this.selRing.visible = false;
          const c = this.makeCover(e.i, e.i), p = cardPos(e.i); c.position.set(p.x, 1.4, p.z); c.rotation.set(0, 0, Math.PI); this.stage.root.add(c); this.covers[e.i] = c;
          const card = this.cards[e.i]; E.tween(card.position, { y: .09 }, { dur: 160 }).then(() => E.tween(card.position, { y: .03 }, { dur: 200 }));
          E.tween(c.rotation, { z: 0 }, { dur: 520, ease: 'outCubic' }); await E.tween(c.position, { y: .062 }, { dur: 560, ease: 'outBounce' }); this.ctx.sfx('clack');
          const k = e.kind; this.frames[e.i].visible = false;
          this.ctx.toast(k === 3 ? '💀 ' + t('cnAssassin') : k === 2 ? '🙂 ' + t('cnBystander') : k === e.team ? '✅ ' + t('cnAgent', TM[k]) : '❌ ' + t('cnEnemy', TM[k]), 1600);
          this.ctx.sfx(k === e.team ? 'coin' : k === 3 ? 'nope' : 'nope');
          if (k === 3) { const r = this.stage.root.position; for (let q = 0; q < 6; q++) { r.x = (q % 2 ? 1 : -1) * .05; await E.wait(50); } r.x = 0; }
          this.syncPiles(state); await E.wait(500);
        }
        else if (e.t === 'pass') { this.ctx.toast('✋ ' + t('cnPasses', nm(e.seat)), 1300); await E.wait(400); }
        else if (e.t === 'turn') { await E.wait(200); }
        else if (e.t === 'win') { this.showKey(); this.ctx.toast(e.why === 'asn' ? '💀 ' + t('cnWinAsn', TM[1 - e.team], TM[e.team]) : '🏆 ' + t('cnWinAll', TM[e.team]), 3600); this.ctx.sfx('win'); }
      }
      if (!prev || !ev) this.placeAll(state); else this.syncPiles(state);
      if (state.res) { this.showKey(); this.revealAll(); }
      if (state.phase !== 'guess') { this.sel = -1; this.selRing.visible = false; }
      this.syncHud(); this.syncPanels();
    }
    revealAll() { const s = this.state; for (let i = 0; i < 25; i++) if (!s.up[i]) { this.frames[i].visible = true; this.frames[i].material.map = frameTex(s.key[i]); this.frames[i].material.needsUpdate = true; } }
    flashClue() { if (this.hudEl) { const b = this.hudEl.querySelector('.cn-clue'); if (b) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); } } }
    canGuess() { const s = this.state, me = this.me(); return s && !s.res && s.phase === 'guess' && rules(s).turn(s) === me && !this.ctx.spectator(); }
    canClue() { const s = this.state, me = this.me(); return s && !s.res && s.phase === 'clue' && s.spy[s.team] === me && !this.ctx.spectator(); }
    choose(i) { const s = this.state; if (!this.canGuess() || i < 0 || s.up[i]) return; if (this.sel === i) return this.guess(); this.sel = i; const p = cardPos(i); this.selRing.position.set(p.x, .1, p.z); this.selRing.visible = true; this.ctx.sfx('tick'); this.syncHud(); }
    guess() { if (this.sel < 0 || !this.canGuess()) return; const i = this.sel; this.sel = -1; this.selRing.visible = false; this.ctx.event && this.ctx.event('guess'); this.ctx.onMove({ t: 'guess', i }); }
    cardAt(x, y) { const h = E.pick(x, y, this.cards); if (!h) return -1; let o = h.object; while (o && o.userData.i == null) o = o.parent; return o ? o.userData.i : -1; }
    pointer(type, x, y) {
      if (!this.canGuess()) { if (this.hover >= 0) { this.lift(this.hover, false); this.hover = -1; document.body.style.cursor = ''; } return; }
      const i = this.cardAt(x, y), ok = i >= 0 && !this.state.up[i];
      if (type === 'move') { document.body.style.cursor = ok ? 'pointer' : ''; if ((ok ? i : -1) !== this.hover) { if (this.hover >= 0) this.lift(this.hover, false); this.hover = ok ? i : -1; if (ok) this.lift(i, true); } return; }
      if (type === 'tap' && ok) this.choose(i);
    }
    lift(i, on) { const c = this.cards[i]; if (!c || this.state.up[i]) return; E.tween(c.position, { y: on ? .08 : .03 }, { dur: 140 }); }
    /* ---------------- tray ---------------- */
    syncHud() {
      const s = this.state; if (!s || !this.ctx.hud) return; const t = this.ctx.t, me = this.me(), nm = i => this.ctx.name(i), TM = t('cnTeam'), R = rules(s);
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker cn'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); }
      const B = (act, label, go = false, v = '') => `<button class="ta ${go ? 'go' : ''}" data-act="${act}" data-v="${v}">${label}</button>`;
      const score = `<div class="cn-score">${[0, 1].map(tm => `<span class="cn-team t${tm} ${s.team === tm && !s.res ? 'on' : ''}"><i></i>${TM[tm]} <b>${leftOf(s, tm)}</b></span>`).join('')}</div>`;
      const c = s.clue, clue = c ? `<div class="cn-clue t${c.team}"><span>${t('cnClue')}</span><b>${esc(clueText(c, this.lang()).toUpperCase())}</b><em>${c.k === -1 ? '∞' : c.k}</em><small>${t('cnGuessesLeft', s.left)}</small></div>` : '';
      let note = '', row = '';
      const who = R.turn(s);
      if (s.res) note = s.res.why === 'asn' ? t('cnWinAsn', TM[1 - s.res.team], TM[s.res.team]) : t('cnWinAll', TM[s.res.team]);
      else if (this.canClue()) { note = t('cnYouSpy', TM[s.team]); row = B('give', '🕵️ ' + t('cnGive'), true); }
      else if (this.canGuess()) { /* the tray keeps the same size while you pick, so the table doesn't move under your finger */ note = t('cnPickCard'); row = (this.sel >= 0 ? B('guess', t('cnGuess', esc(this.word(this.sel))), true) : `<button class="ta go" disabled>${t('cnGuess', '…')}</button>`) + `<button class="ta" data-act="pass" ${s.guesses >= 1 ? '' : 'disabled'}>✋ ${t('cnEnd')}</button>`; }
      else note = s.phase === 'clue' ? t('cnWaitClue', nm(who), TM[s.team]) : t('cnWaitGuess', nm(who), TM[s.team]);
      const role = me >= 0 && !this.ctx.spectator() ? `<span class="cn-role t${teamOf(s, me)}">${isSpy(s, me) ? '🕵️ ' + t('cnSpy') : '🔎 ' + t('cnOp')}</span>` : '';
      this.hudEl.innerHTML = `${score}${clue}<p class="hud-note">${role}${esc(note)}</p><div class="tray-act mn-row">${row}${B('log', '📜 ' + t('cnLog'))}</div>`;
      this.hudEl.hidden = false; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    syncPanels() { if (this.pan && this.pan.kind === 'give' && !this.canClue()) this.closePan(); }
    act(a, v) {
      const s = this.state; if (!s) return;
      if (a === 'guess') return this.guess();
      if (a === 'pass') { if (s.guesses < 1) return this.ctx.toast(this.ctx.t('cnMust'), 1200); this.ctx.event && this.ctx.event('pass'); this.sel = -1; this.selRing.visible = false; return this.ctx.onMove({ t: 'pass' }); }
      if (a === 'give') { this.draft = this.draft || { w: '', k: 1 }; return this.openPan('give'); }
      if (a === 'log') return this.openPan('log');
      if (a === 'close') return this.closePan();
      if (a === 'idea') { const I = this.ideaList[+v]; if (I) { this.draft = { w: CONCEPTS[I.c].n[this.lang() === 'es' ? 1 : 0], k: I.k, c: I.c }; this.renderPan(); } return; }
      if (a === 'num') { this.draft.k = +v; return this.renderPan(); }
      if (a === 'send') return this.sendClue();
    }
    sendClue() {
      const s = this.state, d = this.draft; if (!d || !this.canClue()) return; const inp = this.panEl && this.panEl.querySelector('input'); if (inp) d.w = inp.value;
      const w = String(d.w || '').trim(); if (!clueOk(s, w)) { this.ctx.toast('⚠️ ' + this.ctx.t('cnBad'), 2200); this.ctx.sfx('nope'); return; }
      const C = CONCEPTS.findIndex(C => C.n.some(n => norm(n) === norm(w)));
      const m = C >= 0 ? { t: 'clue', c: C, k: d.k } : { t: 'clue', w, k: d.k };
      if (C < 0 && !interpret(s, { w }).length && s.n > 2) this.ctx.toast('ℹ️ ' + this.ctx.t('cnUnknown'), 2600);
      this.draft = null; this.closePan(); this.ctx.event && this.ctx.event('clue'); this.ctx.onMove(m);
    }
    openPan(kind) { this.pan = { kind }; this.renderPan(); }
    closePan() { this.pan = null; if (this.panEl) { this.panEl.classList.remove('show'); this.panEl.hidden = true; } }
    renderPan() {
      const s = this.state, t = this.ctx.t, nm = i => this.ctx.name(i), TM = t('cnTeam'); if (!this.pan) return;
      if (!this.panEl) { this.panEl = document.createElement('div'); this.panEl.className = 'uno-board mn-pan cn-pan'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.panEl); this.panEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this.act(b.dataset.act, b.dataset.v); }); this.panEl.addEventListener('keydown', e => { if (e.key === 'Enter' && this.pan && this.pan.kind === 'give') { e.preventDefault(); this.sendClue(); } e.stopPropagation(); }); this.panEl.addEventListener('input', e => { if (this.draft && e.target.tagName === 'INPUT') this.draft.w = e.target.value; }); }
      let h = '';
      if (this.pan.kind === 'give') {
        const d = this.draft; this.ideaList = ideas(s, s.team, 'normal').slice(0, 6);
        h = `<h3>🕵️ ${t('cnGive')}</h3><input class="cn-in" type="text" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(t('cnTypeHere'))}" value="${esc(d.w)}">
          <p class="cl-lab">${t('cnNum')}</p><div class="cn-nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, -1].map(k => `<button class="cn-n ${d.k === k ? 'on' : ''}" data-act="num" data-v="${k}">${k === -1 ? '∞' : k}</button>`).join('')}</div>
          ${this.ideaList.length ? `<p class="cl-lab">💡 ${t('cnIdeas')}</p><div class="cn-ideas">${this.ideaList.map((I, j) => `<button class="cn-idea" data-act="idea" data-v="${j}">${esc(CONCEPTS[I.c].n[this.lang() === 'es' ? 1 : 0])} <b>${I.k}</b></button>`).join('')}</div><p class="cl-help">${t('cnIdeasNote')}</p>` : ''}
          <div class="tray-act"><button class="ta go" data-act="send">✓ ${t('cnGiveGo')}</button><button class="ta" data-act="close">${t('cnClose')}</button></div>`;
      } else if (this.pan.kind === 'log') {
        const L = s.log.map(c => `<li class="t${c.team}"><b>${esc(nm(c.seat))}</b>: “${esc(clueText(c, this.lang()).toUpperCase())}” ${c.k === -1 ? '∞' : c.k}${c.got.length ? ` → ${c.got.map(i => `<span class="cn-got k${s.key[i]}">${esc(this.word(i))}</span>`).join(' ')}` : ''}</li>`);
        h = `<h3>📜 ${t('cnLog')}</h3>${L.length ? `<ol class="cn-log">${L.reverse().join('')}</ol>` : `<p class="cl-help">${t('cnLogNone')}</p>`}<div class="tray-act"><button class="ta" data-act="close">${t('cnClose')}</button></div>`;
      }
      this.panEl.innerHTML = `<div class="uno-b-in mn-in">${h}</div>`; this.panEl.hidden = false; requestAnimationFrame(() => this.panEl && this.pan && this.panEl.classList.add('show'));
      const inp = this.panEl.querySelector('input'); if (inp && !GN.R1 && !document.body.classList.contains('r1')) setTimeout(() => { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }, 60);
    }
    buttons() { const root = this.pan && this.panEl && !this.panEl.hidden ? this.panEl : this.hudEl; return root ? [...root.querySelectorAll('button:not([disabled])')] : []; }
    hwCycle(d) {
      if (this.canGuess() && !this.pan) { const open = []; for (let i = 0; i < 25; i++) if (!this.state.up[i]) open.push(i); if (!open.length) return; let j = open.indexOf(this.sel); j = j < 0 ? (d > 0 ? 0 : open.length - 1) : (j + d + open.length) % open.length; this.sel = open[j]; const p = cardPos(this.sel); this.selRing.position.set(p.x, .1, p.z); this.selRing.visible = true; this.ctx.sfx('tick'); this.syncHud(); return; }
      const b = this.buttons(); if (!b.length) return; b.forEach(x => x.classList.remove('mn-focus')); this.bf = (((this.bf ?? -1) + d) % b.length + b.length) % b.length; b[this.bf].classList.add('mn-focus'); b[this.bf].scrollIntoView({ block: 'nearest' });
    }
    hwOk() { if (this.canGuess() && !this.pan && this.sel >= 0) return this.guess(); const b = this.buttons(), f = b.find(x => x.classList.contains('mn-focus')) || b.find(x => x.classList.contains('go')) || b[0]; if (f) f.click(); }
    hwKey(k) { if (this.pan && this.pan.kind === 'give') return true; k = String(k).toLowerCase(); if (k === 'enter' && this.sel >= 0) { this.guess(); return true; } if (k === 'escape' && this.pan) { this.closePan(); return true; } return false; }
    demo() { const s = rules0.init({ n: 4, seed: 11 }); [3, 7, 12, 18, 21].forEach(i => { s.up[i] = true; }); s.clue = { c: 0, k: 2, team: s.team, seat: 1 }; s.phase = 'guess'; this.sync(s, null); }
    dispose() { this.closePan(); if (this.panEl) { this.panEl.remove(); this.panEl = null; } document.body.style.cursor = ''; if (super.dispose) super.dispose(); }
  }
  const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const VERS = ['codenames', 'cnspy', 'cnduet', 'cnduetspy'], RULES = {}; VERS.forEach(v => { RULES[v] = makeRules(v); });
  const rules0 = RULES.codenames, rules = s => (s && RULES[s.ver]) || rules0;
  const common = {
    min: 4, max: 8, soloMax: 7, theme: 'codenames', aiPace: 600, family: 'codenames',
    seatColor: (s, seat) => TEAMC[seat % 2],
    chip: (s, seat) => s ? (isSpy(s, seat) ? '🕵️' : '🔎') : (seat % 2 ? '🟦' : '🟥'),
    myStatus: s => s.phase === 'clue' ? 'cnSpyS' : 'cnOpS',
    overDelay: () => 4200,
    hero: () => { const g = new T.Group(); [[-.36, 0, 'SPY'], [.36, 1, 'MOON']].forEach(([x, k, w]) => { const m = new T.Mesh(E.roundedBox(.62, .02, .42, .04, .01, 2), E.mat.plastic(0xe9dcbc, {})); const f = new T.Mesh(new T.PlaneGeometry(.6, .4).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: k ? coverTex(1, 1) : wordTex(w) })); f.position.y = .021; m.add(f); m.position.set(x, 0, 0); m.rotation.y = x * .3; g.add(m); }); return [g]; },
    ai, View, _test: { WORDS, CONCEPTS, clueOk, ideas, interpret, norm },
  };
  VERS.forEach(v => GN.register(Object.assign({ id: v }, common, RULES[v])));
})();
