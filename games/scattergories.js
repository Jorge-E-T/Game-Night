/* Scattergories, the official rules.
   Roll the 20-sided letter die, turn the 3-minute timer, and everyone writes one answer for each of the 12 categories on
   the list, every answer starting with the letter (A, An and The don't count as the first word). When time is up, answers
   are read out: an answer nobody else gave scores 1 point (plus 1 for each extra word that starts with the letter: Ronald
   Reagan = 2); answers that match another player's score nothing. You may not give the same answer twice on one list.
   Any player may challenge an answer: everyone votes, majority rules, and in a tie the challenged player's vote is thrown
   out. A game is 3 rounds, each with a new letter and a new list; most points wins, and a tie plays one more round. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    add('en', {
      names: { scatter: 'Scattergories' }, tags: { scatter: 'One letter, 12 categories, 3 minutes' },
      rules: { scatter: [
        '<b>2 to 6 players.</b> Each round, roll the <b>20-sided letter die</b>, turn the <b>3-minute timer</b>, and everyone secretly writes one answer for each of the <b>12 categories</b> on the list. Every answer must <b>start with the letter</b>.',
        '"A", "An" and "The" don\'t count as the first word (The Beatles counts for B). For a name, the first name or the last name may count. You may not use the <b>same answer twice</b> on one list.',
        '<b>When time is up</b>, the answers are shown category by category. An answer <b>nobody else gave</b> scores <b>1 point</b>. Answers that <b>match</b> another player\'s score nothing.',
        '<b>Bonus:</b> each extra word that starts with the letter scores 1 more point (Ronald Reagan = 2, Hubert Horatio Humphrey = 3).',
        '<b>Challenges:</b> if you think an answer doesn\'t fit, challenge it. Everyone votes, the challenged player too. Majority rules; in a tie, the challenged player\'s vote is thrown out.',
        '<b>The game</b> is 3 rounds, each with a new letter and a new list. Most points wins; a tie plays one more round.',
        '<b>The judge:</b> the game checks every answer against its answer book and an English and Spanish dictionary. Answers in the book get 📖. The judge throws out answers that aren\'t real words, answers it knows belong to a different category, answers missing from a complete list (like US States or Presidents) and 4-letter words that aren\'t 4 letters. Names and titles it doesn\'t know are allowed.',
        '<b>Appeals:</b> if the judge threw out your answer and you think it fits, tap ⚖ to appeal. Everyone votes, just like a challenge; the computer players side with the judge unless the judge\'s only doubt was the category.',
      ] },
      ctl: { scatter: [
        '<b>Phone:</b> tap the letter die (or 🎲 Roll) to roll. Tap a category and type your answer; Next jumps to the next one. In the review, tap ⚑ beside an answer to challenge it, or ⚖ beside your own to appeal the judge.',
        '<b>Computer:</b> click the die or press Enter to roll. Type your answers and press Enter or Tab to go to the next category.',
        '<b>rabbit r1:</b> press the side button to roll. Tap a category to type its answer.',
      ] },
      tut: { scatter: [
        { t: 'Tap the letter die to roll it. The sand timer starts: you have 3 minutes!', k: 'Click the letter die (or press Enter) to roll it. You have 3 minutes!', r: 'Press the side button to roll the letter die. You have 3 minutes!' },
        { t: 'Write one answer for each category, starting with the letter. Answers nobody else gives score a point.', k: 'Type one answer for each category, starting with the letter. Answers nobody else gives score a point.', r: 'Tap a category and type an answer that starts with the letter.' },
        { t: 'Check the answers. Tap ⚑ to challenge one that doesn\'t fit, then tap Done.', k: 'Check the answers. Click ⚑ to challenge one that doesn\'t fit, then click Done.', r: 'Check the answers, then tap Done.' },
      ] },
      scRollS: 'Roll the letter die', scWriteS: 'Write your answers!', scReviewS: 'Check the answers', scWaitRoll: n => `${n} rolls the letter die`,
      scRoll: '🎲 Roll', scLetter: 'Letter', scDone: 'I\'m done', scNext: 'Next', scTimeUp: 'Time\'s up! Pencils down!', scWaiting: 'Waiting for the others…', scRound: (a, b) => `Round ${a} of ${b}`, scTie: 'A tie! One more round decides it',
      scReview: 'Answers', scDoneRev: 'Done', scWaitRev: 'Waiting for the others to finish checking…', scChal: (a, b, w, c) => `${a} challenges ${b}'s answer <b>“${w}”</b> for <b>${c}</b>. Does it count?`, scChalMe: (b, w, c) => `You challenge ${b}'s answer <b>“${w}”</b> for <b>${c}</b>. Does it count?`, scChalYou: (a, w, c) => `${a} challenges your answer <b>“${w}”</b> for <b>${c}</b>. Does it count?`,
      scYes: '👍 It counts', scNo: '👎 It doesn\'t', scVoted: 'You voted. Waiting for the others…', scAccepted: w => `“${w}” counts!`, scRejected: w => `“${w}” is thrown out`,
      scWhy: { empty: '—', letter: 'wrong letter', repeat: 'used twice', dup: 'same answer', rejected: 'thrown out' }, scPts: p => `+${p}`, scRoundPts: (n, p) => `${n}: +${p}`, scTotal: 'Total',
      scLetterIs: l => `The letter is ${l}!`,
      scJudge: { o: 'judge: other category', n: 'judge: not a word', l: 'judge: not on the list', r: 'judge: not 4 letters' }, scBook: 'In the answer book', scKept: 'kept on appeal',
      scAppealMe: (w, c) => `You appeal the judge's ruling on <b>“${w}”</b> for <b>${c}</b>. Does it count?`, scAppeal: (a, w, c) => `${a} appeals the judge's ruling on <b>“${w}”</b> for <b>${c}</b>. Does it count?`,
    });
    add('es', {
      names: { scatter: 'Scattergories' }, tags: { scatter: 'Una letra, 12 categorías, 3 minutos' },
      rules: { scatter: [
        '<b>De 2 a 6 jugadores.</b> En cada ronda se lanza el <b>dado de 20 letras</b>, se gira el <b>reloj de 3 minutos</b> y todos escriben en secreto una respuesta para cada una de las <b>12 categorías</b> de la lista. Todas deben <b>empezar por la letra</b>.',
        'Los artículos (el, la, los, las, un, una) no cuentan como primera palabra (Los Beatles vale para la B). En un nombre puede contar el nombre o el apellido. No puedes usar la <b>misma respuesta dos veces</b> en una lista.',
        '<b>Cuando se acaba el tiempo</b>, se muestran las respuestas categoría por categoría. Una respuesta que <b>nadie más dio</b> vale <b>1 punto</b>. Las que <b>coinciden</b> con las de otro jugador no valen nada.',
        '<b>Extra:</b> cada palabra adicional que empiece por la letra suma 1 punto más (Ronald Reagan = 2, Hubert Horatio Humphrey = 3).',
        '<b>Desafíos:</b> si crees que una respuesta no vale, desafíala. Todos votan, también el desafiado. Gana la mayoría; si hay empate, no cuenta el voto del jugador desafiado.',
        '<b>La partida</b> tiene 3 rondas, cada una con una letra y una lista nuevas. Gana quien más puntos tenga; si hay empate, se juega otra ronda.',
        '<b>El juez:</b> el juego revisa cada respuesta con su libro de respuestas y un diccionario de inglés y español. Las respuestas que están en el libro llevan 📖. El juez elimina las respuestas que no son palabras reales, las que sabe que son de otra categoría, las que faltan en una lista completa (como Estados de EE. UU. o Presidentes) y las palabras de 4 letras que no tienen 4 letras. Los nombres y títulos que no conoce se aceptan.',
        '<b>Apelaciones:</b> si el juez eliminó tu respuesta y crees que vale, toca ⚖ para apelar. Todos votan, como en un desafío; los jugadores de la computadora apoyan al juez salvo que su única duda fuera la categoría.',
      ] },
      ctl: { scatter: [
        '<b>Móvil:</b> toca el dado de letras (o 🎲 Lanzar) para lanzarlo. Toca una categoría y escribe tu respuesta; Siguiente salta a la próxima. En la revisión, toca ⚑ junto a una respuesta para desafiarla, o ⚖ junto a la tuya para apelar al juez.',
        '<b>Ordenador:</b> haz clic en el dado o pulsa Intro para lanzarlo. Escribe tus respuestas y pulsa Intro o Tab para pasar a la siguiente categoría.',
        '<b>rabbit r1:</b> pulsa el botón lateral para lanzar. Toca una categoría para escribir su respuesta.',
      ] },
      tut: { scatter: [
        { t: 'Toca el dado de letras para lanzarlo. Empieza el reloj de arena: ¡tienes 3 minutos!', k: 'Haz clic en el dado de letras (o pulsa Intro). ¡Tienes 3 minutos!', r: 'Pulsa el botón lateral para lanzar el dado. ¡Tienes 3 minutos!' },
        { t: 'Escribe una respuesta para cada categoría que empiece por la letra. Las que nadie más dé valen un punto.', k: 'Escribe una respuesta para cada categoría que empiece por la letra. Las que nadie más dé valen un punto.', r: 'Toca una categoría y escribe una respuesta que empiece por la letra.' },
        { t: 'Revisa las respuestas. Toca ⚑ para desafiar una que no valga y luego toca Listo.', k: 'Revisa las respuestas. Haz clic en ⚑ para desafiar una que no valga y luego en Listo.', r: 'Revisa las respuestas y toca Listo.' },
      ] },
      scRollS: 'Lanza el dado de letras', scWriteS: '¡Escribe tus respuestas!', scReviewS: 'Revisa las respuestas', scWaitRoll: n => `${n} lanza el dado de letras`,
      scRoll: '🎲 Lanzar', scLetter: 'Letra', scDone: 'He terminado', scNext: 'Siguiente', scTimeUp: '¡Se acabó el tiempo! ¡Lápices abajo!', scWaiting: 'Esperando a los demás…', scRound: (a, b) => `Ronda ${a} de ${b}`, scTie: '¡Empate! Una ronda más decide',
      scReview: 'Respuestas', scDoneRev: 'Listo', scWaitRev: 'Esperando a que los demás terminen de revisar…', scChal: (a, b, w, c) => `${a} desafía la respuesta de ${b} <b>«${w}»</b> para <b>${c}</b>. ¿Vale?`, scChalMe: (b, w, c) => `Desafías la respuesta de ${b} <b>«${w}»</b> para <b>${c}</b>. ¿Vale?`, scChalYou: (a, w, c) => `${a} desafía tu respuesta <b>«${w}»</b> para <b>${c}</b>. ¿Vale?`,
      scYes: '👍 Vale', scNo: '👎 No vale', scVoted: 'Has votado. Esperando a los demás…', scAccepted: w => `¡«${w}» vale!`, scRejected: w => `«${w}» queda eliminada`,
      scWhy: { empty: '—', letter: 'otra letra', repeat: 'repetida', dup: 'coincide', rejected: 'eliminada' }, scPts: p => `+${p}`, scRoundPts: (n, p) => `${n}: +${p}`, scTotal: 'Total',
      scLetterIs: l => `¡La letra es la ${l}!`,
      scJudge: { o: 'juez: otra categoría', n: 'juez: no es palabra', l: 'juez: no está en la lista', r: 'juez: no tiene 4 letras' }, scBook: 'Está en el libro de respuestas', scKept: 'aceptada en apelación',
      scAppealMe: (w, c) => `Apelas la decisión del juez sobre <b>«${w}»</b> para <b>${c}</b>. ¿Vale?`, scAppeal: (a, w, c) => `${a} apela la decisión del juez sobre <b>«${w}»</b> para <b>${c}</b>. ¿Vale?`,
    });
  })();

  /* ---------------- the categories and the answer book (games/scatwords*.js) ----------------
     key|English|Spanish[|=other]   a category ("=other" shares that category's answers and never comes up in the same game)
     +key                           add to a category that already exists
     type: closed | proper | rule4  how the judge treats answers that are not in the book
     en: a, b, c / es: a, b, c      answers; "@key" pulls in all of another category's answers */
  const CATS = [], BANK = {}, TYPE = {}, GROUP = {};
  (GN.SC_DATA || '').trim().split('\n').reduce((cur, line) => {
    line = line.trim(); if (!line || line.startsWith('//')) return cur;
    if (/^(en|es):/.test(line)) { const lang = line.slice(0, 2); BANK[cur][lang].push(...line.slice(3).split(',').map(x => x.trim()).filter(Boolean)); return cur; }
    if (/^type:/.test(line)) { TYPE[GROUP[cur] || cur] = line.slice(5).trim(); return cur; }
    if (line[0] === '+') { const k = line.slice(1).trim(); return BANK[k] ? k : (BANK[k] = { en: [], es: [] }, GROUP[k] = k, k); }
    const [k, en, es, al] = line.split('|').map(x => x.trim()); CATS.push({ k, en, es });
    if (al && al[0] === '=' && BANK[al.slice(1)]) { GROUP[k] = GROUP[al.slice(1)] || al.slice(1); BANK[k] = BANK[GROUP[k]]; }
    else { GROUP[k] = k; BANK[k] = { en: [], es: [] }; }
    return k;
  }, null);
  /* "@key" pulls in another category's answers; then drop repeats */
  for (const k in BANK) for (const lg of ['en', 'es']) { const out = []; for (const w of BANK[k][lg]) { if (w[0] === '@') { const o = BANK[w.slice(1)]; if (o) out.push(...o[lg].filter(x => x[0] !== '@')); } else out.push(w); } BANK[k][lg] = [...new Set(out)]; }
  const DIE = 'ABCDEFGHIJKLMNOPRSTW', LIST = 12, ROUNDS = 3, TIME = 180;
  const ART = /^(a|an|the|el|la|los|las|lo|un|una|unos|unas)\s+/;
  const norm = w => String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ñ/g, 'n').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(ART, '');
  const same = w => norm(w).replace(/\s/g, '').replace(/(es|s)$/, '');
  /* every word of the answer that starts with the letter scores (at least 1 if the answer counts) */
  const wordsPts = (w, L) => Math.max(1, norm(w).split(' ').filter(x => x.length > 1 && x[0] === L.toLowerCase()).length);
  const catName = (k, lang) => { const c = CATS.find(x => x.k === k); return c ? (lang === 'es' ? c.es : c.en) : k; };
  const lang = () => (document.documentElement.lang === 'es' ? 'es' : 'en');
  const typeOf = k => TYPE[GROUP[k] || k] || '';

  /* ---------------- the judge ----------------
     Every answer gets a verdict when it is handed in (so every screen agrees on it):
       b = in the answer book for this category      w = not in the book, but made of real words (or a name/title)
       o = in the book, but for a different category  n = not a real word
       l = not on a complete list (US States, Presidents…)   r = breaks the category's rule (4-letter words)
     o, n, l and r are thrown out by the judge; the player can appeal and everyone votes. */
  const BSET = {}, ALL = new Map(), TOK = new Set();
  for (const k in BANK) { const g = GROUP[k] || k; if (BSET[g]) continue; BSET[g] = new Set(); for (const w of BANK[k].en.concat(BANK[k].es)) { const sm = same(w); BSET[g].add(sm); if (!ALL.has(sm)) ALL.set(sm, new Set()); ALL.get(sm).add(g); norm(w).split(' ').forEach(t => TOK.add(t)); } }
  let DICT = null, dictLoading = null;
  function loadDict() {
    if (DICT || dictLoading) return dictLoading || Promise.resolve();
    dictLoading = fetch('games/scatdict.bin').then(r => { if (!r.ok) throw new Error('dict'); return r.arrayBuffer(); }).then(b => { const v = new DataView(b); DICT = { m: v.getUint32(0, true), k: v.getUint8(4), bits: new Uint8Array(b, 5) }; }).catch(() => { dictLoading = null; });
    return dictLoading;
  }
  const fnv = (w, h) => { for (let i = 0; i < w.length; i++) { h ^= w.charCodeAt(i) & 255; h = Math.imul(h, 16777619) >>> 0; } return h; };
  function isWord(t) {
    if (TOK.has(t) || /\d/.test(t)) return true; if (!DICT) return true;
    const h1 = fnv(t, 0x811c9dc5), h2 = (fnv(t, 0x9747b28c) | 1) >>> 0;
    for (let i = 0; i < DICT.k; i++) { const x = ((h1 + Math.imul(i, h2)) >>> 0) % DICT.m; if (!(DICT.bits[x >> 3] & (1 << (x & 7)))) return false; }
    return true;
  }
  const gibberish = n => !/[aeiouy]/.test(n.replace(/\s/g, '')) || /([a-z])\1\1/.test(n);
  function judge(k, w, L) {
    const n = norm(w); if (!n || n[0] !== L) return '-';
    const g = GROUP[k] || k, t = typeOf(k), sm = same(w);
    if (t === 'rule4') { const one = n.replace(/\s/g, ''); return n.includes(' ') || one.length !== 4 ? 'r' : isWord(one) ? 'b' : 'n'; }
    if (BSET[g] && BSET[g].has(sm)) return 'b';
    if (t === 'closed') return 'l';
    if (gibberish(n)) return 'n';
    if (t === 'proper') return 'w';
    if (ALL.has(sm)) return 'o';
    const toks = n.split(' ').filter(x => x.length > 2), bad = toks.filter(x => !isWord(x)).length;
    return toks.length && (toks.length === 1 ? bad : bad * 2 > toks.length) ? 'n' : 'w';
  }
  const judgeAll = (s, a) => s.cats.slice(s.round * LIST, s.round * LIST + LIST).map((k, i) => judge(k, a[i] || '', DIE[s.letter].toLowerCase())).join('');

  /* grade every answer of the round: g[seat][i] = { w, ok, why, pts } */
  function grade(s) {
    const L = (DIE[s.letter] || 'A').toLowerCase(), list = s.cats.slice(s.round * LIST, s.round * LIST + LIST), g = [];
    for (let p = 0; p < s.n; p++) { const a = s.ans[p] || [], seen = new Set(); g.push(list.map((k, i) => { const w = (a[i] || '').trim(), nw = norm(w);
      if (!nw) return { w, ok: false, why: 'empty', pts: 0 };
      if (nw[0] !== L) return { w, ok: false, why: 'letter', pts: 0 };
      const sm = same(w); if (seen.has(sm)) return { w, ok: false, why: 'repeat', pts: 0 }; seen.add(sm);
      const c = s.chal[p + '-' + i]; if (c && c.kind !== 'appeal' && c.res === false) return { w, ok: false, why: 'rejected', pts: 0 };
      const v = ((s.jud && s.jud[p]) || '')[i] || 'w', kept = c && c.kind === 'appeal' && c.res === true;
      if ('onlr'.includes(v) && !kept) return { w, ok: false, why: 'judge', jv: v, pts: 0 };
      return { w, ok: true, why: '', book: v === 'b', kept, pts: wordsPts(w, L) }; })); }
    for (let i = 0; i < LIST; i++) for (let p = 0; p < s.n; p++) { const x = g[p][i]; if (!x.ok) continue; const sm = same(x.w);
      if (g.some((o, q) => q !== p && o[i].ok !== false && o[i].why !== 'empty' && o[i].why !== 'letter' && o[i].why !== 'repeat' && o[i].why !== 'rejected' && same(o[i].w) === sm)) { x.dup = true; } }
    for (let p = 0; p < s.n; p++) g[p].forEach(x => { if (x.dup) { x.ok = false; x.why = 'dup'; x.pts = 0; } });
    return g;
  }
  const roundPts = s => grade(s).map(r => r.reduce((a, x) => a + x.pts, 0));
  function finishRound(s) {
    const pts = roundPts(s); s.rs.push(pts); pts.forEach((p, i) => s.score[i] += p);
    s.lastRound = { pts, letter: s.letter, round: s.round };
    s.prevLetter = s.letter; s.round++; s.ans = Array(s.n).fill(null); s.jud = Array(s.n).fill(''); s.sub = Array(s.n).fill(false); s.done = Array(s.n).fill(false); s.chal = {}; s.vote = null; s.letter = null;
    if (s.tb) { const best = Math.max(...s.tb.map(i => pts[i])); const w = s.tb.filter(i => pts[i] === best); if (w.length === 1 || s.round >= s.cats.length / LIST) { s.res = w.length === 1 ? { winners: w } : { draw: true, winners: w }; s.phase = 'done'; return; } s.tb = w; }
    else if (s.round >= ROUNDS) { const top = Math.max(...s.score), w = s.score.map((x, i) => i).filter(i => s.score[i] === top); if (w.length === 1) { s.res = { winners: w }; s.phase = 'done'; return; } s.tb = w; s.tieNow = true; }
    s.phase = 'roll'; s.roller = (s.roller + 1) % s.n;
  }
  function resolveVote(s) {
    const c = s.chal[s.vote], v = c.votes; let yes = 0, no = 0; for (const k in v) v[k] ? yes++ : no++;
    if (yes === no) { const own = v[c.p]; if (own != null) own ? yes-- : no--; }
    c.res = yes > no ? true : yes < no ? false : true; s.lastVote = { key: s.vote, res: c.res }; s.vote = null;
  }
  const rules = {
    init({ n = 2, first = 0, seed }) {
      const r = seed == null ? Math.random : (() => { let x = seed >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();
      const seen = new Set(), keys = GN.shuffle(CATS.map(c => c.k), r).filter(k => { const g = GROUP[k] || k; if (seen.has(g)) return false; seen.add(g); return true; }).slice(0, LIST * (ROUNDS + 2));
      return { n, cats: keys, round: 0, letter: null, prevLetter: null, roller: first % n, phase: 'roll', ans: Array(n).fill(null), jud: Array(n).fill(''), sub: Array(n).fill(false), done: Array(n).fill(false), chal: {}, vote: null, score: Array(n).fill(0), rs: [], tb: null, res: null, cnt: 0, last: null };
    },
    turn: s => s.res ? -1 : s.phase === 'roll' ? s.roller : -3,
    legal: s => s.phase === 'roll' ? DIE.split('').map((_, l) => ({ t: 'roll', l })).filter(m => m.l !== s.prevLetter) : [],
    apply(s0, m, seat) {
      if (!m || s0.res) return s0; const s = GN.clone(s0); s.last = { t: m.t, seat };
      if (m.t === 'roll') { if (s0.phase !== 'roll' || seat !== s0.roller || !(m.l >= 0 && m.l < 20) || m.l === s0.prevLetter) return s0; s.letter = m.l; s.phase = 'write'; s.tieNow = false; s.lastRound = null; s.cnt++; return s; }
      if (m.t === 'ans') { if (s0.phase !== 'write' || s0.sub[seat]) return s0; s.ans[seat] = Array.from({ length: LIST }, (_, i) => String((m.a || [])[i] || '').slice(0, 48)); s.sub[seat] = true; s.cnt++;
        if (!s.jud) s.jud = Array(s.n).fill(''); s.jud[seat] = String(m.j || '').replace(/[^bwonlr-]/g, '').slice(0, LIST);
        if (s.sub.every(Boolean)) { s.phase = 'review'; s.last.reveal = true; } return s; }
      if (s0.phase !== 'review') return s0;
      if (m.t === 'chal') { const key = m.p + '-' + m.i, g = grade(s0); if (s0.vote || m.p === seat || !(m.p >= 0 && m.p < s0.n) || !(m.i >= 0 && m.i < LIST) || s0.chal[key] || !g[m.p][m.i].ok) return s0;
        s.chal[key] = { kind: 'chal', p: m.p, i: m.i, by: seat, votes: {}, res: null }; s.vote = key; s.last.key = key; s.cnt++; return s; }
      if (m.t === 'appeal') { const key = m.p + '-' + m.i, g = grade(s0); if (s0.vote || m.p !== seat || !(m.i >= 0 && m.i < LIST) || s0.chal[key] || g[m.p][m.i].why !== 'judge') return s0;
        s.chal[key] = { kind: 'appeal', p: m.p, i: m.i, by: seat, votes: {}, res: null }; s.vote = key; s.last.key = key; s.cnt++; return s; }
      if (m.t === 'vote') { if (!s0.vote || s0.chal[s0.vote].votes[seat] != null) return s0; s.chal[s.vote].votes[seat] = !!m.y; s.cnt++;
        if (Object.keys(s.chal[s.vote].votes).length >= s.n) { s.last.key = s.vote; resolveVote(s); s.last.res = s.chal[s.last.key].res; } return s; }
      if (m.t === 'done') { if (s0.vote || s0.done[seat]) return s0; s.done[seat] = true; s.cnt++; if (s.done.every(Boolean)) { s.last.round = true; finishRound(s); } return s; }
      return s0;
    },
    result: s => s.res,
  };

  /* ---------------- computer players ---------------- */
  let writeStart = 0, rush = false;
  function ai(s, seat, level = 'normal', r = Math.random) {
    if (s.phase === 'roll') { const L = rules.legal(s); return Object.assign({}, L[Math.floor(r() * L.length)], { wait: 900 }); }
    if (s.phase === 'write') {
      if (s.sub[seat]) return null;
      const L = DIE[s.letter].toLowerCase(), lg = lang(), list = s.cats.slice(s.round * LIST, s.round * LIST + LIST), used = new Set();
      const p = { easy: .45, normal: .7, hard: .9 }[level] || .7;
      const a = list.map((k, i) => { if (r() > p) return ''; const c = BANK[k][lg].filter(x => norm(x)[0] === L && !used.has(same(x)) && judge(k, x, L) === 'b'); if (!c.length) return ''; const w = c[Math.floor(r() * c.length)]; used.add(same(w)); return w; });
      const target = ({ easy: 150, normal: 120, hard: 95 }[level] || 120) * 1000 * (.75 + (seat % 3) * .08);
      const wait = rush ? 900 + seat * 250 : Math.max(800, target - (Date.now() - (writeStart || Date.now())));
      return { t: 'ans', a, j: judgeAll(s, a), wait };
    }
    if (s.phase === 'review') {
      /* the computer sides with the judge: it keeps an appealed answer only when the judge's doubt was "wrong category" (a real thing that may fit) */
      if (s.vote) { const c = s.chal[s.vote]; if (c.votes[seat] != null) return null; const v = ((s.jud && s.jud[c.p]) || '')[c.i] || 'w';
        return { t: 'vote', y: c.p === seat || (c.kind === 'appeal' ? v === 'o' : 'bw'.includes(v)), wait: 900 + r() * 700 }; }
      if (s.done[seat]) return null;
      return { t: 'done', wait: 1600 + r() * 1200 };
    }
    return null;
  }

  /* ---------------- 3D: the letter die, the sand timer and the score pad on a wooden table ---------------- */
  function dieTex() {
    return E.tex.canvas('scdie', 1280, 1024, (x, w, h) => {
      const cw = w / 5, ch = h / 4; x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h);
      for (let f = 0; f < 20; f++) { const cx = (f % 5) * cw, cy = Math.floor(f / 5) * ch;
        const g = x.createLinearGradient(cx, cy, cx, cy + ch); g.addColorStop(0, '#ff5a4a'); g.addColorStop(1, '#c8202a'); x.fillStyle = g; x.fillRect(cx, cy, cw, ch);
        x.fillStyle = '#fff8e8'; x.font = `900 ${ch * .42}px Fredoka, Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(DIE[f], cx + cw / 2, cy + ch * .62);
        if (DIE[f] === 'M' || DIE[f] === 'W') { x.fillRect(cx + cw * .38, cy + ch * .86, cw * .24, ch * .035); } }
    }, true);
  }
  /* a 20-sided die: one triangle per letter, each mapped to its own square of the letter sheet (apex at the top of the letter) */
  function makeDie() {
    const geo = new T.IcosahedronGeometry(.62, 0).toNonIndexed(), pos = geo.attributes.position, uv = new Float32Array(pos.count * 2), faces = [];
    for (let f = 0; f < 20; f++) {
      const a = new T.Vector3().fromBufferAttribute(pos, f * 3), b = new T.Vector3().fromBufferAttribute(pos, f * 3 + 1), c = new T.Vector3().fromBufferAttribute(pos, f * 3 + 2);
      const n = new T.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(), ctr = a.clone().add(b).add(c).divideScalar(3);
      const u0 = (f % 5) / 5, v0 = 1 - (Math.floor(f / 5) + 1) / 4, cw = 1 / 5, ch = 1 / 4;
      uv.set([u0 + cw * .5, v0 + ch * .95, u0 + cw * .06, v0 + ch * .12, u0 + cw * .94, v0 + ch * .12], f * 6);
      faces.push({ n, apex: a.clone().sub(ctr).normalize() });
    }
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshPhysicalMaterial({ map: dieTex(), roughness: .25, clearcoat: 1, clearcoatRoughness: .1, flatShading: true })); m.castShadow = true; m.userData.faces = faces; return m;
  }
  /* the turn that puts letter face f on top, its letter upright for the player */
  function faceUp(die, f) {
    const F = die.userData.faces[f], q1 = new T.Quaternion().setFromUnitVectors(F.n, new T.Vector3(0, 1, 0)), ap = F.apex.clone().applyQuaternion(q1); ap.y = 0; ap.normalize();
    const ang = Math.atan2(ap.x, ap.z) - Math.atan2(0, -1), q2 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -ang);
    return q2.multiply(q1);
  }
  function makeTimer() {
    const g = new T.Group(), wood = E.mat.wood ? E.mat.wood(E.tex.wood('scwd', '#6a3a18', '#3a1c08', '#8a5228', 7), 0xffffff, { roughness: .4 }) : E.mat.plastic(0x6a3a18);
    [0, 1.3].forEach(y => { const d = new T.Mesh(new T.CylinderGeometry(.42, .42, .08, 32), wood); d.position.y = y; d.castShadow = true; g.add(d); });
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3, p = new T.Mesh(new T.CylinderGeometry(.03, .03, 1.3, 10), wood); p.position.set(Math.cos(a) * .36, .65, Math.sin(a) * .36); g.add(p); }
    const pr = []; for (let i = 0; i <= 24; i++) { const t = i / 24, y = t * 1.2, r = .05 + .27 * Math.pow(Math.abs(Math.sin(t * Math.PI)), .7); pr.push(new T.Vector2(r, y)); }
    const glass = new T.Mesh(new T.LatheGeometry(pr, 40), new T.MeshPhysicalMaterial({ color: 0xdff2ff, roughness: .04, clearcoat: 1, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide })); glass.position.y = .05; glass.renderOrder = 6; g.add(glass);
    const sandM = E.mat.plastic(0xe8c27a, { roughness: .8, clearcoat: 0 });
    const top = new T.Mesh(new T.ConeGeometry(.25, .42, 32), sandM); top.rotation.x = Math.PI; top.position.y = .86; g.add(top);
    const bot = new T.Mesh(new T.ConeGeometry(.27, .4, 32), sandM); bot.position.y = .25; g.add(bot);
    const stream = new T.Mesh(new T.CylinderGeometry(.012, .012, .5, 6), sandM); stream.position.y = .45; g.add(stream);
    g.userData = { top, bot, stream }; return g;
  }
  function setSand(tm, f) { /* f = share of the time used, 0..1 */ const { top, bot, stream } = tm.userData, a = Math.max(.001, 1 - f), b = Math.max(.001, f);
    top.scale.set(Math.sqrt(a), a, Math.sqrt(a)); top.position.y = .65 + .21 * a; bot.scale.set(Math.sqrt(b) * .95 + .05, b, Math.sqrt(b) * .95 + .05); bot.position.y = .07 + .2 * b; stream.visible = f > 0 && f < 1; }

  const SEAT = ['#e8323f', '#2f7cf6', '#21b874', '#f2a81a', '#a05cff', '#ff6ab0'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 50, size: [5.4, 1.4, 3.2], target: [0, 0, 0], margin: .05, maxZoom: 3, shadowSize: 5, key: 2, keyPos: [-3, 9, 5] });
      const table = new T.Mesh(E.roundedBox(9, .3, 6, .3, .08, 3), new T.MeshPhysicalMaterial({ map: E.tex.wood('sctab', '#5a3418', '#2e1808', '#7a4a24', 19), roughness: .5, clearcoat: .4 })); table.position.y = -.3; table.receiveShadow = true; st.root.add(table);
      /* a felt mat, a score pad and a pencil */
      const felt = new T.Mesh(new T.PlaneGeometry(6.2, 3.8), new T.MeshStandardMaterial({ map: E.tex.canvas('scfelt', 512, 320, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .7); g.addColorStop(0, '#2a3c8a'); g.addColorStop(1, '#141c48'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8be5a'; x.lineWidth = 6; x.strokeRect(12, 12, w - 24, h - 24); }, true), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = .002; felt.receiveShadow = true; st.root.add(felt);
      this.pad = new T.Mesh(new T.BoxGeometry(1.5, .06, 2), [E.mat.plastic(0xf4f0e4), E.mat.plastic(0xf4f0e4), new T.MeshStandardMaterial({ map: this.padTex('', []) , roughness: .9 }), E.mat.plastic(0xf4f0e4), E.mat.plastic(0xf4f0e4), E.mat.plastic(0xf4f0e4)]);
      this.pad.position.set(-1.65, .03, .05); this.pad.rotation.y = .12; this.pad.castShadow = true; this.pad.receiveShadow = true; st.root.add(this.pad);
      const pencil = new T.Group(), body = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.3, 6), E.mat.plastic(0xffc21a)); body.rotation.z = Math.PI / 2; pencil.add(body);
      const tip = new T.Mesh(new T.ConeGeometry(.04, .14, 6), E.mat.plastic(0xf2d2a2)); tip.rotation.z = Math.PI / 2; tip.position.x = .72; pencil.add(tip); const er = new T.Mesh(new T.CylinderGeometry(.042, .042, .1, 8), E.mat.plastic(0xff7aa0)); er.rotation.z = Math.PI / 2; er.position.x = -.7; pencil.add(er);
      pencil.position.set(-1.5, .1, 1.25); pencil.rotation.y = -.35; st.root.add(pencil);
      this.die = makeDie(); this.die.position.set(.55, .55, .25); st.add(this.die); this.dieHome = this.die.position.clone();
      this.timer = makeTimer(); this.timer.position.set(2.05, 0, -.35); st.add(this.timer); setSand(this.timer, 0);
      this.panel = document.createElement('div'); this.place();
      this.panel.addEventListener('click', e => this.click(e)); this.panel.addEventListener('input', e => this.typed(e)); this.panel.addEventListener('keydown', e => this.key(e));
      this.draft = Array(LIST).fill(''); this.tEnd = 0; loadDict();
      st.onUpdate(() => { if (this.isWide() !== this.wide) this.place(); this.tick(); });
      return st;
    }
    isWide() { return innerWidth > innerHeight * 1.2 && !document.body.classList.contains('r1') && !!this.ctx.hud; }
    /* wide screens: the answer sheet stands on the right and the table fills the left; phones: the sheet sits under the table */
    place() { this.wide = this.isWide(); const P = this.panel;
      P.className = 'sc-panel ' + (this.wide ? 'side' : 'picker');
      (this.wide ? document.body : (this.ctx.hud || document.body)).appendChild(P);
      if (this.ctx.hud) this.stage.frame(this.wide ? { size: [11.5, 1.4, 3.4], target: new T.Vector3(2.7, 0, 0) } : { size: [5.2, 1.4, 2.9], target: new T.Vector3(.1, 0, 0) }); }
    padTex(letter, rows) { return E.tex.canvas('scpad' + letter + rows.join('|'), 384, 512, (x, w, h) => { x.fillStyle = '#fbf7ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8202a'; x.fillRect(0, 0, w, 64); x.fillStyle = '#fff'; x.font = '800 34px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SCATTERGORIES', w / 2, 34);
      x.strokeStyle = '#9ac0e8'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = 92 + i * 34; x.beginPath(); x.moveTo(20, y + 14); x.lineTo(w - 20, y + 14); x.stroke(); x.fillStyle = '#556'; x.font = '600 18px Fredoka, sans-serif'; x.textAlign = 'left'; x.fillText((i + 1) + '.', 22, y); if (rows[i]) { x.fillStyle = '#1a3a8a'; x.font = 'italic 600 20px Georgia, serif'; x.fillText(rows[i].slice(0, 22), 56, y); } }
      if (letter) { x.fillStyle = 'rgba(200,32,42,.85)'; x.font = '900 80px Fredoka, sans-serif'; x.textAlign = 'right'; x.fillText(letter, w - 24, 140); } }, true); }
    me() { const m = this.ctx.mySeat(); return m == null ? -1 : m; }
    list(s = this.state) { return s.cats.slice(s.round * LIST, s.round * LIST + LIST); }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const t = this.ctx.t, L = state.last, me = this.me();
      if (!prev || !ev) { if (state.letter != null) this.die.quaternion.copy(faceUp(this.die, state.letter)); if (state.phase === 'write' && !this.tEnd) this.startTimer(); this.render(); return; }
      if (L && L.t === 'roll') { await this.roll(state.letter); this.ctx.toast('🔤 ' + t('scLetterIs', DIE[state.letter]), 1800); this.draft = Array(LIST).fill(''); rush = false; this.startTimer(); this.ctx.event && this.ctx.event('roll'); }
      if (L && L.reveal) { this.tEnd = 0; setSand(this.timer, 1); this.ctx.sfx('whistle'); this.ctx.event && this.ctx.event('write'); }
      if (L && L.t === 'chal') this.ctx.sfx('nope');
      if (L && L.t === 'vote' && L.res != null) { const c = state.chal[L.key]; const w = state.ans[c.p][c.i]; this.ctx.toast((L.res ? '👍 ' : '👎 ') + t(L.res ? 'scAccepted' : 'scRejected', esc(w)), 1800); this.ctx.sfx(L.res ? 'claim' : 'capture'); }
      if (L && L.round) { const R = state.lastRound; this.ctx.sfx('win'); R.pts.forEach((p, i) => this.ctx.toast(t('scRoundPts', this.ctx.name(i), p), 2200)); if (state.tieNow) this.ctx.toast('⚖️ ' + t('scTie'), 2400); this.ctx.event && this.ctx.event('review');
        if (state.phase === 'roll') { setSand(this.timer, 0); E.tween(this.die.position, { x: this.dieHome.x, y: this.dieHome.y, z: this.dieHome.z }, { dur: 500, ease: 'outCubic' }); } }
      this.render();
    }
    async roll(f) {
      this.ctx.sfx('wood'); const d = this.die, start = d.position.clone(), end = new T.Vector3(.4, .5, .35), o = { t: 0 }, q0 = d.quaternion.clone(), spin = new T.Quaternion().setFromEuler(new T.Euler(Math.random() * 9, Math.random() * 9, Math.random() * 9)), qf = faceUp(d, f);
      await E.tween(o, { t: 1 }, { dur: 1300, ease: 'outCubic', onUpdate: () => { const k = o.t; d.position.lerpVectors(start, end, k); d.position.y = end.y + Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 1.3; const qa = q0.clone().slerp(spin, Math.min(1, k * 1.6)); d.quaternion.copy(qa.slerp(qf, Math.max(0, (k - .45) / .55))); if (Math.abs(Math.sin(k * Math.PI * 3)) < .05 && k < .9) this.ctx.sfx('tock'); } });
      d.quaternion.copy(qf); this.ctx.sfx('clack');
    }
    startTimer() { this.upAt = 0; writeStart = Date.now(); this.tEnd = performance.now() + TIME * 1000; this.lastSec = -1; }
    tick() {
      const s = this.state; if (!s || s.phase !== 'write' || !this.tEnd) return;
      const left = Math.max(0, (this.tEnd - performance.now()) / 1000); setSand(this.timer, 1 - left / TIME);
      const sec = Math.ceil(left); if (sec !== this.lastSec) { this.lastSec = sec; const el = this.panel.querySelector('.sc-clock'); if (el) { el.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); el.classList.toggle('hurry', sec <= 15); } if (sec <= 10 && sec > 0) this.ctx.sfx('tick'); }
      if (left <= 0 && !s.sub[this.me()] && this.me() >= 0 && performance.now() - (this.upAt || 0) > 700) { if (!this.upAt) this.ctx.toast('⏰ ' + this.ctx.t('scTimeUp'), 1800); this.upAt = performance.now(); this.submit(); }
    }
    async submit() { const s = this.state, me = this.me(); if (!s || s.phase !== 'write' || me < 0 || s.sub[me] || this.judging) return; this.syncDraft(); rush = true;
      this.judging = true; await Promise.race([loadDict(), E.wait(4000)]); this.judging = false;
      const st = this.state; if (!st || st.phase !== 'write' || st.sub[me]) return; const a = this.draft.slice(); this.ctx.onMove({ t: 'ans', a, j: judgeAll(st, a) }); }
    syncDraft() { this.panel.querySelectorAll('input[data-i]').forEach(inp => { this.draft[+inp.dataset.i] = inp.value; }); }
    /* ---------------- the panel ---------------- */
    render() {
      const s = this.state, t = this.ctx.t, me = this.me(), lg = lang(), P = this.panel; if (!s) return;
      const head = `<div class="sc-head"><span class="sc-rnd">${t('scRound', Math.min(s.round + 1, ROUNDS + (s.tb ? 1 : 0)), ROUNDS)}</span>${s.letter != null ? `<span class="sc-let">${DIE[s.letter]}</span>` : ''}`;
      if (s.res || s.phase === 'done') { P.hidden = true; return; }
      P.hidden = false;
      if (s.phase === 'roll') {
        const mine = s.roller === me && !this.ctx.spectator();
        this.html(head + `</div><div class="sc-cats">${this.list().map((k, i) => `<div class="sc-row"><b>${i + 1}</b><span>${esc(catName(k, lg))}</span></div>`).join('')}</div>` + (mine ? `<button class="ta go sc-big" data-act="roll">${t('scRoll')}</button>` : `<p class="hud-note">${t('scWaitRoll', esc(this.ctx.name(s.roller)))}</p>`));
        this.pad.material[2].map = this.padTex('', []); this.pad.material[2].needsUpdate = true; return;
      }
      if (s.phase === 'write') {
        const done = me < 0 || s.sub[me];
        if (done) { this.html(head + `<span class="sc-clock">${this.clockTxt()}</span></div><p class="hud-note">${t('scWaiting')}</p><div class="sc-who">${s.sub.map((x, i) => `<span style="--c:${SEAT[i % 6]}">${x ? '✓' : '✎'} ${esc(this.ctx.name(i))}</span>`).join('')}</div>`); return; }
        if (!P.querySelector('input[data-i]') || P.dataset.r !== String(s.round)) {
          P.dataset.r = String(s.round);
          this.html(head + `<span class="sc-clock">${this.clockTxt()}</span></div><div class="sc-cats sc-write">${this.list().map((k, i) => `<label class="sc-row"><b>${i + 1}</b><span>${esc(catName(k, lg))}</span><input data-i="${i}" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(this.draft[i] || '')}" placeholder="${DIE[s.letter]}…"></label>`).join('')}</div><button class="ta go sc-big" data-act="done">${t('scDone')}</button>`);
        }
        return;
      }
      /* review */
      const g = grade(s), why = t('scWhy');
      const rows = this.list().map((k, i) => `<div class="sc-rv"><div class="sc-rvh"><b>${i + 1}</b> ${esc(catName(k, lg))}</div><div class="sc-rva">${g.map((r, p) => { const x = r[i], c = s.chal[p + '-' + i];
        const cls = x.ok ? 'ok' : x.why === 'empty' ? 'empty' : 'bad', free = me >= 0 && !c && !s.vote && !this.ctx.spectator(), can = free && p !== me && x.ok, app = free && p === me && x.why === 'judge';
        const note = x.ok ? (x.book ? `<b class="sc-book" title="${esc(t('scBook'))}">📖</b>` : '') + (x.kept ? `<b class="sc-kept" title="${esc(t('scKept'))}">⚖✓</b>` : '') : x.why === 'judge' ? `<s>${t('scJudge')[x.jv]}</s>` : x.why !== 'empty' ? `<s>${why[x.why]}</s>` : '';
        return `<span class="sc-ans ${cls}${c && c.res == null ? ' pend' : ''}" style="--c:${SEAT[p % 6]}"><i>${esc(this.ctx.name(p))}</i><em>${x.w ? esc(x.w) : '—'}</em>${x.ok ? `<u>${t('scPts', x.pts)}</u>` : ''}${note}${c && c.kind !== 'appeal' && c.res === true ? ' 👍' : ''}${can ? `<button class="sc-flag" data-p="${p}" data-i="${i}" title="⚑">⚑</button>` : ''}${app ? `<button class="sc-flag sc-appeal" data-a="1" data-p="${p}" data-i="${i}" title="⚖">⚖</button>` : ''}</span>`; }).join('')}</div></div>`).join('');
      const pts = g.map(r => r.reduce((a, x) => a + x.pts, 0));
      let foot = '';
      if (s.vote) { const c = s.chal[s.vote], voted = c.votes[me] != null, cn = catName(this.list()[c.i], lg);
        const w = esc(s.ans[c.p][c.i]), msg = c.kind === 'appeal' ? (c.p === me ? t('scAppealMe', w, esc(cn)) : t('scAppeal', esc(this.ctx.name(c.p)), w, esc(cn))) : c.by === me ? t('scChalMe', esc(this.ctx.name(c.p)), w, esc(cn)) : c.p === me ? t('scChalYou', esc(this.ctx.name(c.by)), w, esc(cn)) : t('scChal', esc(this.ctx.name(c.by)), esc(this.ctx.name(c.p)), w, esc(cn));
        foot = `<div class="sc-vote"><p>${msg}</p>${me >= 0 && !voted ? `<div class="tray-act"><button class="ta go" data-act="yes">${t('scYes')}</button><button class="ta" data-act="no">${t('scNo')}</button></div>` : `<p class="hud-note">${t('scVoted')}</p>`}</div>`; }
      else foot = me >= 0 && !s.done[me] ? `<button class="ta go sc-big" data-act="rev">${t('scDoneRev')}</button>` : `<p class="hud-note">${t('scWaitRev')}</p>`;
      this.html(head + `<span class="sc-tot">${pts.map((p, i) => `<span style="--c:${SEAT[i % 6]}">${esc(this.ctx.name(i))} +${p}</span>`).join('')}</span></div><div class="sc-cats sc-review">${rows}</div>` + foot);
      const mine = me >= 0 ? g[me].map(x => x.w) : []; this.pad.material[2].map = this.padTex(DIE[s.letter], mine); this.pad.material[2].needsUpdate = true;
    }
    html(h) { if (h !== this.lastHtml) { this.lastHtml = h; this.panel.innerHTML = h; } }
    clockTxt() { const left = this.tEnd ? Math.max(0, Math.ceil((this.tEnd - performance.now()) / 1000)) : TIME; return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); }
    click(e) {
      const b = e.target.closest('button'); if (!b) return; const s = this.state, act = b.dataset.act;
      if (act === 'roll') return this.doRoll();
      if (act === 'done') return this.submit();
      if (act === 'yes' || act === 'no') { this.ctx.onMove({ t: 'vote', y: act === 'yes' }); return; }
      if (act === 'rev') { this.ctx.onMove({ t: 'done' }); return; }
      if (b.classList.contains('sc-flag')) { this.ctx.onMove({ t: b.dataset.a ? 'appeal' : 'chal', p: +b.dataset.p, i: +b.dataset.i }); this.ctx.event && this.ctx.event('chal'); }
    }
    typed(e) { const i = e.target.dataset.i; if (i != null) this.draft[+i] = e.target.value; }
    key(e) { if (e.key === 'Enter' && e.target.dataset.i != null) { e.preventDefault(); const nx = this.panel.querySelector(`input[data-i="${+e.target.dataset.i + 1}"]`); if (nx) nx.focus(); else e.target.blur(); } }
    doRoll() { const s = this.state; if (!s || s.phase !== 'roll' || s.roller !== this.me() || this.ctx.spectator() || this.rolling) return; this.rolling = true; setTimeout(() => this.rolling = false, 1500); const L = rules.legal(s); this.ctx.onMove(L[Math.floor(Math.random() * L.length)]); }
    pointer(type, x, y) { if (type !== 'tap') return; const s = this.state; if (s && s.phase === 'roll' && E.pick(x, y, [this.die])) this.doRoll(); }
    hwOk() { const s = this.state; if (!s) return; if (s.phase === 'roll') return this.doRoll(); if (s.phase === 'review') { if (s.vote) return; if (!s.done[this.me()]) this.ctx.onMove({ t: 'done' }); } }
    hwKey(k) { if (k === 'Enter') { this.hwOk(); return true; } return false; }
    win() { GN.hop(this.die, 0, .6); }
    demo() { const s = rules.init({ n: 3, seed: 4 }); s.letter = 18; s.phase = 'roll'; this.sync(s, null); }
    dispose() { if (this.panel) this.panel.remove(); if (super.dispose) super.dispose(); }
  }
  GN.register({
    id: 'scatter', min: 2, max: 6, soloMax: 5, theme: 'scatter', aiPace: 900,
    seatColor: (s, seat) => SEAT[seat % 6],
    chip: (s, seat) => s ? '★' + s.score[seat] + (s.phase === 'write' && s.sub[seat] ? ' ✓' : s.phase === 'review' && s.done[seat] ? ' ✓' : '') : '',
    myStatus: s => s.phase === 'roll' ? 'scRollS' : s.phase === 'write' ? 'scWriteS' : 'scReviewS', overDelay: () => 2600,
    hero: () => { const d = makeDie(); d.quaternion.copy(faceUp(d, 18)); d.rotation.x += .3; return [d]; },
    ...rules, ai, View, _test: { grade, norm, same, judge, loadDict, isWord, typeOf, GROUP, CATS, BANK, DIE, roundPts },
  });
})();
