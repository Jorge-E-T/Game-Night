/* Spot it! (Dobble): 55 round cards, 8 symbols on each, and any two cards share exactly one symbol.
   Everyone plays at once: be the first to spot the match. Three of the official mini-games:
     The Towering Inferno: match your top card with the draw pile's top card to win that card. Most cards wins.
     The Well: all cards are dealt; match your top card with the middle card to throw yours on it. First out wins, last out loses.
     The Poisoned Gift: match another player's top card with the draw pile's card to give it to them. Fewest cards wins.
   Ties are settled by a duel, as the rules say. Online, the host's screen decides who was first. */
(function () {
  'use strict';
  const T = THREE;
  (function () {
    const add = (lang, o) => { const L = I18N[lang]; for (const k in o) { if (L[k] && typeof L[k] === 'object' && !Array.isArray(L[k])) Object.assign(L[k], o[k]); else L[k] = o[k]; } };
    const Y = n => n === 'You', TU = n => n === 'Tú' || n === 'You';
    add('en', {
      names: { spotit: 'Spot it!' }, tags: { spotit: 'One match between any two cards: find it first' },
      rules: { spotit: [
        '<b>55 round cards, 8 symbols on each.</b> Any two cards always share <b>exactly one</b> symbol (same picture, maybe a different size). Everyone plays at the same time: no turns!',
        '<b>The Towering Inferno:</b> everyone starts with one card; the rest are a face-up draw pile in the middle. Spot the symbol your top card shares with the middle card, and you win that card: it goes on top of your pile, so you now look for a new match. When the draw pile is gone, <b>the most cards wins</b>.',
        '<b>The Well:</b> all the cards are dealt out, and one goes face up in the middle. Spot the symbol your top card shares with the middle card to throw your card on top of it. The middle card keeps changing. <b>The first player with no cards wins</b>; the last one left loses.',
        '<b>The Poisoned Gift:</b> set up like the Towering Inferno. Spot the symbol another player\'s top card shares with the middle card, and the middle card goes on top of <b>their</b> pile. When the draw pile is gone, <b>the fewest cards wins</b>.',
        '<b>Ties:</b> the tied players duel: each gets a new card, and the first to spot the match wins.',
        'A wrong guess freezes you for a moment. Online, the host\'s screen decides who spotted it first.',
      ] },
      ctl: { spotit: [
        '<b>Phone:</b> tap the matching symbol, on either card. In The Poisoned Gift, tap it on the other player\'s card.',
        '<b>Computer:</b> click the matching symbol, or use the arrow keys to move round your card and Enter to call it.',
        '<b>rabbit r1:</b> scroll round the symbols on your card and press the side button to call the one you see in the middle.',
      ] },
      tut: { spotit: [
        { t: 'Choose a mini-game, then Start.', k: 'Choose a mini-game, then Start.', r: 'Choose a mini-game, then press.' },
        { t: 'Find the one symbol your card shares with the middle card, and tap it!', k: 'Find the one symbol your card shares with the middle card, and click it!', r: 'Scroll to the symbol you also see in the middle, then press.' },
        { t: 'Keep going: the cards change after every match. Be quick!', k: 'Keep going: the cards change after every match. Be quick!', r: 'Keep going: be quick!' },
      ] },
      siModes: { tower: 'The Towering Inferno', well: 'The Well', gift: 'The Poisoned Gift' },
      siModeSub: { tower: 'Win cards: most cards wins', well: 'Get rid of your cards first', gift: 'Give cards away: fewest wins' },
      siPickQ: 'Which mini-game?', siStart: 'Start', siChoosing: n => `${n} is choosing the mini-game…`,
      siGo: 'Spot it!', siWon: n => Y(n) ? 'You got it!' : `${n} got it!`, siGave: (a, b) => Y(a) ? `You give a card to ${b}` : Y(b) ? `${a} gives you a card!` : `${a} gives a card to ${b}`,
      siNope: 'Not that one!', siLeft: k => `${k} left`, siOut: n => Y(n) ? 'You are out of cards!' : `${n} is out of cards!`,
      siDuel: names => `Tie! Duel: ${names}`, siDuelWon: n => Y(n) ? 'You win the duel!' : `${n} wins the duel!`,
      siPlayS: 'Spot the match!', siDuelS: 'Duel: spot the match!', siSetupS: 'Choose the mini-game', siWaitS: 'Get ready…',
      siWinWell: n => Y(n) ? 'You emptied your pile first!' : `${n} emptied their pile first!`,
    });
    add('es', {
      names: { spotit: 'Spot it!' }, tags: { spotit: 'Una coincidencia entre dos cartas: encuéntrala primero' },
      rules: { spotit: [
        '<b>55 cartas redondas, 8 símbolos en cada una.</b> Dos cartas cualesquiera siempre comparten <b>exactamente un</b> símbolo (el mismo dibujo, quizá de otro tamaño). Todos juegan a la vez: ¡no hay turnos!',
        '<b>La Torre Infernal:</b> cada uno empieza con una carta; el resto forma un mazo boca arriba en el centro. Encuentra el símbolo que tu carta de arriba comparte con la del centro y ganas esa carta: va encima de tu pila, así que buscas una coincidencia nueva. Cuando se acaba el mazo, <b>gana quien tenga más cartas</b>.',
        '<b>El Pozo:</b> se reparten todas las cartas y una va boca arriba en el centro. Encuentra el símbolo que tu carta comparte con la del centro para echar tu carta encima. La carta del centro va cambiando. <b>Gana el primero que se quede sin cartas</b>; el último pierde.',
        '<b>El Regalo Envenenado:</b> igual que la Torre Infernal. Encuentra el símbolo que la carta de otro jugador comparte con la del centro, y la carta del centro va encima de la pila de <b>ese jugador</b>. Cuando se acaba el mazo, <b>gana quien tenga menos cartas</b>.',
        '<b>Empates:</b> los empatados hacen un duelo: cada uno recibe una carta nueva y gana el primero que encuentre la coincidencia.',
        'Si te equivocas, te quedas congelado un momento. En línea, la pantalla del anfitrión decide quién lo vio primero.',
      ] },
      ctl: { spotit: [
        '<b>Teléfono:</b> toca el símbolo que coincide, en cualquiera de las dos cartas. En El Regalo Envenenado, tócalo en la carta del otro jugador.',
        '<b>Computadora:</b> haz clic en el símbolo que coincide, o usa las flechas para recorrer tu carta y Enter para decirlo.',
        '<b>rabbit r1:</b> gira para recorrer los símbolos de tu carta y pulsa el botón lateral en el que también ves en el centro.',
      ] },
      tut: { spotit: [
        { t: 'Elige un minijuego y toca Empezar.', k: 'Elige un minijuego y haz clic en Empezar.', r: 'Elige un minijuego y pulsa.' },
        { t: 'Encuentra el único símbolo que tu carta comparte con la del centro, ¡y tócalo!', k: 'Encuentra el único símbolo que tu carta comparte con la del centro, ¡y haz clic!', r: 'Gira hasta el símbolo que también ves en el centro y pulsa.' },
        { t: 'Sigue: las cartas cambian tras cada acierto. ¡Rápido!', k: 'Sigue: las cartas cambian tras cada acierto. ¡Rápido!', r: 'Sigue, ¡rápido!' },
      ] },
      siModes: { tower: 'La Torre Infernal', well: 'El Pozo', gift: 'El Regalo Envenenado' },
      siModeSub: { tower: 'Gana cartas: más cartas gana', well: 'Quédate sin cartas primero', gift: 'Regala cartas: menos cartas gana' },
      siPickQ: '¿Qué minijuego?', siStart: 'Empezar', siChoosing: n => `${n} está eligiendo el minijuego…`,
      siGo: '¡Spot it!', siWon: n => TU(n) ? '¡Lo viste!' : `¡${n} lo vio!`, siGave: (a, b) => TU(a) ? `Le das una carta a ${b}` : TU(b) ? `¡${a} te da una carta!` : `${a} le da una carta a ${b}`,
      siNope: '¡Ese no!', siLeft: k => `quedan ${k}`, siOut: n => TU(n) ? '¡Te quedaste sin cartas!' : `¡${n} se quedó sin cartas!`,
      siDuel: names => `¡Empate! Duelo: ${names}`, siDuelWon: n => TU(n) ? '¡Ganas el duelo!' : `¡${n} gana el duelo!`,
      siPlayS: '¡Encuentra la coincidencia!', siDuelS: 'Duelo: ¡encuentra la coincidencia!', siSetupS: 'Elige el minijuego', siWaitS: 'Prepárate…',
      siWinWell: n => TU(n) ? '¡Vaciaste tu pila primero!' : `¡${n} vació su pila primero!`,
    });
  })();

  /* ---------------- the deck: a finite projective plane of order 7 gives 57 cards of 8 symbols where any two share exactly one; the game uses 55 ---------------- */
  const SYM = ['⚓', '🍎', '🍼', '💣', '🌵', '🕯️', '🥕', '🧀', '🐔', '🍀', '🕐', '🐬', '🐉', '💧', '👁️', '🔥', '🌸', '👻', '🔨', '❤️', '🧊', '🔑', '🐞', '💡', '⚡', '🔒', '🍁', '🌙', '⛔', '⛄', '🎵', '✏️', '🐦', '🐱', '🐶', '❓', '💋', '✂️', '💀', '❄️', '🕷️', '🕸️', '☀️', '🕶️', '🎯', '🐢', '🎈', '🦄', '🌳', '🍉', '🏆', '⭐', '🚗', '🎁', '🐟', '🍄', '🍌'];
  const CARDS = (() => {
    const q = 7, out = [];
    for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { const c = [q * q + i]; for (let k = 0; k < q; k++) c.push(k * q + ((i * k + j) % q)); out.push(c); }
    for (let i = 0; i < q; i++) { const c = [q * q + q]; for (let j = 0; j < q; j++) c.push(i * q + j); out.push(c); } /* the upright lines x = i */
    const last = []; for (let i = 0; i <= q; i++) last.push(q * q + i); out.push(last);
    return out.slice(0, 55);
  })();
  const shared = (a, b) => CARDS[a].find(x => CARDS[b].includes(x));
  /* where each symbol sits on a card: one in the middle, seven round it, each card turned and sized its own way */
  const LAYOUT = CARDS.map((c, id) => {
    let r = (id * 2654435761) >>> 0; const rnd = () => { r = (r + 0x6D2B79F5) >>> 0; let t = r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const turn = rnd() * Math.PI * 2, order = c.slice().sort(() => rnd() - .5);
    return order.map((sym, i) => {
      const sz = .2 + rnd() * .13;
      if (i === 0) return { sym, x: (rnd() - .5) * .05, y: (rnd() - .5) * .05, s: .26 + rnd() * .06, a: rnd() * 6.28 };
      const ang = turn + (i - 1) / 7 * Math.PI * 2, d = .64 + rnd() * .06;
      return { sym, x: Math.cos(ang) * d, y: Math.sin(ang) * d, s: sz * .95, a: rnd() * 6.28 };
    });
  });
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const top = a => a[a.length - 1];
  const MODES = ['tower', 'well', 'gift'];

  const rules = {
    init({ n = 2, seed }) { return { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, phase: 'setup', mode: 'tower', piles: Array.from({ length: n }, () => []), center: [], mv: 0, res: null, last: null, out: [], duel: null }; },
    turn: s => s.res ? -1 : s.phase === 'setup' ? 0 : -3, /* -3: everyone plays at once */
    legal(s) { if (s.res) return []; if (s.phase === 'setup') return MODES.map(mode => ({ t: 'mode', mode })); return []; },
    /* who can claim what right now */
    claim(s, seat, sym, to) {
      if (s.phase === 'duel') { const d = s.duel; if (!d.who.includes(seat)) return false; return CARDS[d.cards[seat]].includes(sym) && CARDS[top(s.center)].includes(sym); }
      if (s.phase !== 'play' || !s.center.length) return false;
      if (s.mode === 'gift') { if (to == null || to === seat || !s.piles[to] || !s.piles[to].length) return false; return CARDS[top(s.piles[to])].includes(sym) && CARDS[top(s.center)].includes(sym); }
      const mine = s.piles[seat]; if (!mine || !mine.length) return false;
      return CARDS[top(mine)].includes(sym) && CARDS[top(s.center)].includes(sym);
    },
    apply(s, m, seat) {
      if (!m || s.res) return s;
      if (m.t === 'mode') {
        if (s.phase !== 'setup' || seat !== 0 || !MODES.includes(m.mode)) return s;
        s = GN.clone(s); s.mv++; s.mode = m.mode; s.phase = 'play';
        const deck = shuffle(s, CARDS.map((_, i) => i));
        if (m.mode === 'well') { s.center = [deck.pop()]; deck.forEach((id, i) => s.piles[i % s.n].push(id)); } /* deal everything; the last card goes in the middle */
        else { for (let i = 0; i < s.n; i++) s.piles[i].push(deck.pop()); s.center = deck; }
        s.last = { t: 'mode', mode: m.mode }; return s;
      }
      if (m.t !== 'spot' || !rules.claim(s, seat, m.sym, m.to)) return s;
      s = GN.clone(s); s.mv++;
      const L = s.last = { t: 'spot', seat, sym: m.sym, to: m.to };
      if (s.phase === 'duel') { L.duelWon = true; return end(s, [seat]); }
      if (s.mode === 'tower') { s.piles[seat].push(s.center.pop()); if (!s.center.length) return finish(s); }
      else if (s.mode === 'gift') { s.piles[m.to].push(s.center.pop()); if (!s.center.length) return finish(s); }
      else { /* the well: your card goes on the middle */
        s.center.push(s.piles[seat].pop());
        if (!s.piles[seat].length) { s.out.push(seat); L.out = true; const left = [...Array(s.n).keys()].filter(i => s.piles[i].length); if (left.length <= 1) { if (left.length) s.out.push(left[0]); return end(s, [s.out[0]]); } }
      }
      return s;
    },
    result: s => s.res,
  };
  /* the draw pile is empty: most cards (tower) or fewest (gift) wins; ties duel */
  function finish(s) {
    const cnt = s.piles.map(p => p.length), best = s.mode === 'tower' ? Math.max(...cnt) : Math.min(...cnt), win = [...Array(s.n).keys()].filter(i => cnt[i] === best);
    if (win.length === 1) return end(s, win);
    /* a duel: each tied player gets a fresh card from the pile, and one goes in the middle */
    const fresh = shuffle(s, CARDS.map((_, i) => i)); /* any two cards share exactly one symbol, so any fresh cards will do */
    const cards = {}; win.forEach(i => { cards[i] = fresh.pop(); }); s.center = [fresh.pop()];
    s.phase = 'duel'; s.duel = { who: win, cards }; s.last = Object.assign(s.last || {}, { duel: win.slice() });
    return s;
  }
  function end(s, winners) { s.phase = 'over'; s.res = { winners, cards: s.piles.map(p => p.length), mode: s.mode }; return s; }

  /* ---------------- computer: it always finds the match, after its reaction time ---------------- */
  const REACT = { easy: [3600, 6400], normal: [2300, 4200], hard: [1300, 2700] };
  function ai(s, seat, level, rand = Math.random) {
    if (s.res) return null;
    if (s.phase === 'setup') return seat === 0 ? { t: 'mode', mode: 'tower' } : null;
    const [a, b] = REACT[level] || REACT.normal, wait = a + rand() * (b - a);
    if (s.phase === 'duel') { if (!s.duel.who.includes(seat)) return null; return { t: 'spot', sym: shared(s.duel.cards[seat], top(s.center)), wait }; }
    if (s.mode === 'gift') { const opp = [...Array(s.n).keys()].filter(i => i !== seat && s.piles[i].length); if (!opp.length) return null; const to = level === 'easy' ? GN.pick(opp, rand) : opp.sort((x, y) => s.piles[x].length - s.piles[y].length)[0]; return { t: 'spot', sym: shared(top(s.piles[to]), top(s.center)), to, wait }; }
    if (!s.piles[seat].length || !s.center.length) return null;
    return { t: 'spot', sym: shared(top(s.piles[seat]), top(s.center)), wait };
  }

  /* ---------------- the round cards ---------------- */
  const CR = 1.18, CT = .05;
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
  function cardTex(id) {
    return E.tex.canvas('spot' + id, 768, 768, (x, w) => {
      const c = w / 2;
      x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(c, c, c - 4, 0, 7); x.fill();
      x.lineWidth = 10; x.strokeStyle = '#f1e6c8'; x.beginPath(); x.arc(c, c, c - 14, 0, 7); x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle';
      for (const L of LAYOUT[id]) { const px = c + L.x * c * .98, py = c + L.y * c * .98, sz = L.s * w * .62; x.save(); x.translate(px, py); x.rotate(L.a); x.font = `${Math.round(sz)}px ${EMOJI}`; x.fillText(SYM[L.sym], 0, sz * .06); x.restore(); }
    });
  }
  let geo = null, edgeM = null, backM = null;
  function cardMesh(id) {
    geo = geo || { body: new T.CylinderGeometry(CR, CR, CT, 64), top: (() => { const g = new T.CircleGeometry(CR * .995, 64); g.rotateX(-Math.PI / 2); return g; })() };
    edgeM = edgeM || E.mat.plastic(0xf4efe2, { roughness: .45, clearcoat: .3 });
    backM = backM || new T.MeshBasicMaterial({ map: E.tex.canvas('spotback', 512, 512, (x, w) => { const c = w / 2; const g = x.createRadialGradient(c, c, 10, c, c, c); g.addColorStop(0, '#ff7a3c'); g.addColorStop(1, '#c2185b'); x.fillStyle = g; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '400 150px "Lilita One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', c, c + 6); }), toneMapped: false });
    const g = new T.Group(), b = new T.Mesh(geo.body, edgeM); b.position.y = CT / 2; g.add(b);
    const f = new T.Mesh(geo.top, id == null ? backM : new T.MeshBasicMaterial({ map: cardTex(id), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); f.position.y = CT + .002; g.add(f);
    g.userData = { face: f, id };
    return g;
  }
  function setCard(g, id) { if (g.userData.id === id) return; g.userData.id = id; g.userData.face.material = id == null ? backM : new T.MeshBasicMaterial({ map: cardTex(id), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); }
  const SEAT = ['#ff5c6c', '#ffc94a', '#3ddc97', '#5aa0ff', '#c07bff', '#ff9a4d', '#4fe0e8', '#ff7ac8'];
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TY = .3;

  class View extends GN.BaseView {
    build() {
      const r1 = document.documentElement.classList.contains('r1'); /* the r1's small screen shows just the middle card and yours, big */
      const st = this.stage = new E.Stage({ elev: r1 ? 72 : 64, size: r1 ? [2.7, 1.2, 5.4] : [7.4, 1.2, 7.6], target: r1 ? [0, .3, 1.55] : [0, .3, .2], margin: .02, maxZoom: 3, shadowSize: 7, key: 2.1, keyPos: [-3, 10, 5] });
      const felt = new T.Mesh(new T.CircleGeometry(4.6, 96), new T.MeshStandardMaterial({ map: E.tex.speckle('spotfelt', '#21407a', '#0f1f45', '#3a64b0', 5), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.position.y = TY - .01; felt.receiveShadow = true; st.root.add(felt);
      const rim = new T.Mesh(E.ring(4.55, 4.85, .3, .1, 96), E.mat.wood(E.tex.wood('spotrim', '#7a3c1c', '#3a1608', '#a05a30', 50), 0xffffff, { roughness: .3, clearcoat: 1 })); rim.position.y = TY - .3; const base = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, .3, 96), E.mat.wood(E.tex.wood('spotrim', '#7a3c1c', '#3a1608', '#a05a30', 50))); base.position.y = TY - .175; st.root.add(base); st.add(rim, { cast: false });
      st.root.add(GN.softRect(12, 12, .6));
      this.centerG = new T.Group(); this.centerG.position.set(0, TY, .1); st.root.add(this.centerG);
      this.mineG = new T.Group(); this.mineG.position.set(0, TY, 2.95); st.root.add(this.mineG);
      this.oppG = new T.Group(); st.root.add(this.oppG);
      this.cur = -1; this.frozen = 0; this.opps = [];
      this.ring = new T.Mesh(new T.RingGeometry(.2, .26, 40), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .95, toneMapped: false, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.visible = false; st.root.add(this.ring);
      st.onUpdate(() => { if (this.ring.visible) this.ring.material.opacity = .65 + Math.sin(E.time * .012) * .3; });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    oppSeats() { const s = this.state, me = this.me(); return [...Array(s.n).keys()].filter(i => i !== me); }
    /* other players sit round the far edge, their top cards facing up (big enough to tap in The Poisoned Gift) */
    oppPos(k, m) { const a = m === 1 ? Math.PI / 2 : Math.PI * (.95 - .9 * k / (m - 1)); return { x: Math.cos(a) * 3.25, z: -Math.sin(a) * 2.95 + .35 }; }
    pileOf(seat) { const s = this.state; if (s.phase === 'duel') return s.duel.cards[seat] != null ? [s.duel.cards[seat]] : []; return s.piles[seat] || []; }
    /* a stack of cards: its height shows how many there are */
    stack(g, ids, scale) {
      const n = Math.min(14, ids.length), want = Math.max(1, n);
      while (g.children.length > want) g.remove(g.children[g.children.length - 1]);
      while (g.children.length < want) { const c = cardMesh(null); E.markShadows(c, {}); g.add(c); }
      g.children.forEach((c, i) => { c.position.set(Math.sin(i * 2.1) * .03, i * (CT + .006), Math.cos(i * 1.7) * .03); c.scale.setScalar(scale); c.rotation.y = i * .21; setCard(c, i === want - 1 ? (ids.length ? ids[ids.length - 1] : null) : null); c.visible = ids.length > 0 || i === 0; });
      g.visible = ids.length > 0;
    }
    layout() {
      const s = this.state, me = this.me(), opp = this.oppSeats(), big = s.mode === 'gift' ? .78 : .55;
      this.stack(this.centerG, s.center, 1.02);
      this.stack(this.mineG, this.pileOf(me), 1.08);
      while (this.opps.length < opp.length) { const g = new T.Group(); this.oppG.add(g); this.opps.push({ g, label: null }); }
      opp.forEach((seat, k) => {
        const o = this.opps[k], p = this.oppPos(k, opp.length), sc = opp.length > 4 ? big * .78 : big;
        o.g.position.set(p.x, TY, p.z); this.stack(o.g, this.pileOf(seat), sc); o.seat = seat;
        const cnt = this.pileOf(seat).length, key = seat + ':' + cnt + this.ctx.name(seat);
        if (o.key !== key) { if (o.label) this.oppG.remove(o.label); o.label = this.label(this.ctx.name(seat), cnt, SEAT[seat % SEAT.length]); o.label.position.set(p.x, TY + .25, p.z - CR * sc - .32); /* behind the card, never over it */ this.oppG.add(o.label); o.key = key; }
      });
      for (let k = opp.length; k < this.opps.length; k++) { this.opps[k].g.visible = false; if (this.opps[k].label) this.opps[k].label.visible = false; }
      this.hiLook();
    }
    label(name, n, col) {
      const tex = E.tex.canvas('silab' + name + n + col + Math.random(), 340, 96, (x, w, h) => {
        x.fillStyle = 'rgba(14,10,30,.78)'; x.beginPath(); x.roundRect ? x.roundRect(4, 8, w - 8, h - 16, 36) : x.rect(4, 8, w - 8, h - 16); x.fill();
        x.fillStyle = col; x.beginPath(); x.arc(42, h / 2, 16, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '600 30px Fredoka, sans-serif'; x.textBaseline = 'middle'; x.fillText(name.length > 11 ? name.slice(0, 10) + '…' : name, 68, h / 2 + 1);
        x.font = '400 34px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'right'; x.fillText(String(n), w - 22, h / 2 + 2);
      });
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(1.9, .54, 1); sp.renderOrder = 40; return sp;
    }
    /* keyboard / r1: a ring round the chosen symbol on your card */
    hiLook() {
      const s = this.state, mine = this.pileOf(this.me()), id = mine.length ? mine[mine.length - 1] : null;
      if (this.cur < 0 || id == null || s.mode === 'gift' && s.phase === 'play') { this.ring.visible = false; return; }
      const L = LAYOUT[id][this.cur % 8], g = this.mineG, sc = 1.08, topY = g.children.length * (CT + .006);
      this.ring.position.set(g.position.x + L.x * CR * sc, TY + topY + .02, g.position.z + L.y * CR * sc); this.ring.scale.setScalar(L.s * 3.6); this.ring.visible = true;
    }
    ringSym() { const mine = this.pileOf(this.me()); return this.cur < 0 || !mine.length ? null : LAYOUT[top(mine)][this.cur % 8].sym; }
    /* which symbol is under the pointer, on which card */
    hitSym(x, y) {
      const groups = [{ g: this.mineG, seat: 'me' }, { g: this.centerG, seat: 'center' }, ...this.opps.filter(o => o.g.visible).map(o => ({ g: o.g, seat: o.seat }))];
      for (const G of groups) {
        const topCard = G.g.children[G.g.children.length - 1]; if (!topCard || !topCard.userData.face || topCard.userData.id == null) continue;
        const h = E.pick(x, y, [topCard.userData.face], false); if (!h || !h.uv) continue;
        const u = (h.uv.x - .5) * 2, v = -(h.uv.y - .5) * 2; let best = null, bd = 1e9;
        for (const L of LAYOUT[topCard.userData.id]) { const d = Math.hypot(L.x - u, L.y - v); if (d < bd) { bd = d; best = L; } }
        if (best && bd < best.s * 1.6) return { sym: best.sym, where: G.seat };
      }
      return null;
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state;
      const t = this.ctx.t, L = state.last, nm = i => this.ctx.name(i);
      const quiet = document.documentElement.classList.contains('r1'); /* on the r1 a message would hide the middle card: sounds only */
      if (ev && L && L.t === 'spot') {
        const who = L.seat;
        if (state.phase === 'over' && L.duelWon) this.ctx.toast(t('siDuelWon', nm(who)), 2200);
        else if (quiet) {}
        else if (prev.mode === 'gift') this.ctx.toast(t('siGave', nm(who), nm(L.to)), 1000);
        else this.ctx.toast(t('siWon', nm(who)), 900);
        this.ctx.sfx(who === this.ctx.mySeat() ? 'claim' : 'clack');
        if (L.out) this.ctx.toast(t('siOut', nm(who)), 1600);
        this.flyCard(prev, state, L);
      }
      if (L && L.duel) this.ctx.toast(t('siDuel', L.duel.map(nm).join(' · ')), 2600);
      if (ev && L && L.t === 'mode') { this.ctx.toast(t('siModes')[state.mode] + ' · ' + t('siGo'), 1800); this.ctx.sfx('turn'); }
      this.layout();
      if (state.phase === 'setup') this.showSetup(state); else this.hideSetup();
      this.syncHud();
    }
    /* the won (or given, or thrown) card flies across quickly: nothing here holds the game up */
    flyCard(prev, s, L) {
      const me = this.me(), posOf = seat => seat === me ? this.mineG.position : (this.opps.find(o => o.seat === seat) || { g: this.centerG }).g.position;
      let id, from, to;
      if (prev.mode === 'well') { id = top(s.center); from = posOf(L.seat); to = this.centerG.position; }
      else { id = top(prev.center); from = this.centerG.position; to = posOf(prev.mode === 'gift' ? L.to : L.seat); }
      if (id == null) return;
      const c = cardMesh(id); c.position.copy(from).setY(TY + .4); this.stage.root.add(c);
      const a = c.position.clone(), b = to.clone().setY(TY + .4), o = { t: 0 };
      E.tween(o, { t: 1 }, { dur: 300, ease: 'outCubic', onUpdate: () => { c.position.lerpVectors(a, b, o.t); c.position.y += Math.sin(o.t * Math.PI) * .6; } }).then(() => this.stage.root.remove(c));
    }
    boardBox() {
      if (!this.boardEl) { const host = this.ctx.hud && this.ctx.hud.parentElement || document.body; this.boardEl = document.createElement('div'); this.boardEl.className = 'uno-board'; host.appendChild(this.boardEl);
        this.boardEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mode) { this.pick = b.dataset.mode; this.ctx.sfx('tick'); this.showSetup(this.state); } if (b.dataset.act === 'start' && this.my != null) { this.ctx.event && this.ctx.event('mode'); this.ctx.onMove({ t: 'mode', mode: this.pick || 'tower' }); } }); }
      return this.boardEl;
    }
    showSetup(s) {
      const t = this.ctx.t, el = this.boardBox(), mine = this.ctx.mySeat() === 0 && !this.ctx.spectator(); this.pick = this.pick || 'tower';
      el.innerHTML = `<div class="uno-b-in"><h3>${t('siPickQ')}</h3>${mine ? `<div class="dm-modes">${MODES.map((m, i) => `<button class="ta ${this.pick === m ? 'go' : ''} ${this.cursorOn && this.cur === i ? 'on' : ''}" data-mode="${m}"><b>${t('siModes')[m]}</b><small>${t('siModeSub')[m]}</small></button>`).join('')}</div><button class="ta go big" data-act="start">${t('siStart')}</button>` : `<p class="uno-b-note">${t('siChoosing', esc(this.ctx.name(0)))}</p>`}</div>`;
      el.hidden = false; requestAnimationFrame(() => this.boardEl && this.boardEl.classList.add('show'));
    }
    hideSetup() { if (this.boardEl) { this.boardEl.classList.remove('show'); this.boardEl.hidden = true; } }
    dispose() { if (this.boardEl) { this.boardEl.remove(); this.boardEl = null; } if (super.dispose) super.dispose(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker uno'; this.ctx.hud.appendChild(this.hudEl); }
      const s = this.state, t = this.ctx.t, me = this.ctx.mySeat();
      if (!s || s.res || s.phase === 'setup' || me == null) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      const left = s.mode === 'well' ? this.pileOf(me).length : s.center.length;
      this.hudEl.innerHTML = `<div class="tray-act"><span class="uno-now">${t('siModes')[s.mode]} · ${t('siLeft', left)}</span></div>`; this.hudEl.hidden = false;
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    setTurn(seat) { this.my = seat; if (this.state && this.state.phase === 'setup') this.showSetup(this.state); }
    call(sym, to) {
      const s = this.state, me = this.ctx.mySeat(); if (me == null || this.ctx.spectator() || s.res || s.phase === 'setup') return;
      if (performance.now() < this.frozen) return;
      if (!rules.claim(s, me, sym, to)) { this.frozen = performance.now() + 1200; this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('siNope'), 900); this.ctx.buzz && this.ctx.buzz(40); return; } /* a wrong guess freezes you for a moment */
      this.ctx.event && this.ctx.event('spot'); this.ctx.onMove({ t: 'spot', sym, to });
    }
    pointer(type, x, y) {
      if (type !== 'tap' || !this.state || this.state.phase === 'setup') return;
      const h = this.hitSym(x, y); if (!h) return;
      const s = this.state;
      if (s.mode === 'gift' && s.phase === 'play') { if (typeof h.where === 'number') return this.call(h.sym, h.where); /* the other player's card: is it the one that matches the middle? */
        const opp = this.oppSeats().find(o => s.piles[o].length && CARDS[top(s.piles[o])].includes(h.sym)); return this.call(h.sym, opp); }
      this.call(h.sym);
    }
    hwCycle(d) {
      const s = this.state; if (!s) return;
      if (s.phase === 'setup') { if (this.ctx.mySeat() !== 0) return; this.cursorOn = true; this.cur = ((this.cur < 0 ? -1 : this.cur) + d + MODES.length) % MODES.length; this.pick = MODES[this.cur]; this.ctx.sfx('tick'); this.showSetup(s); return; }
      if (s.mode === 'gift' && s.phase === 'play') { const opp = this.oppSeats().filter(o => s.piles[o].length); if (!opp.length) return; this.giftK = ((this.giftK == null ? -1 : this.giftK) + d + opp.length * 8) % (opp.length * 8); this.ctx.sfx('tick'); const o = opp[Math.floor(this.giftK / 8)], id = top(s.piles[o]); this.ctx.hint && this.ctx.hint(this.ctx.name(o) + ' · ' + SYM[LAYOUT[id][this.giftK % 8].sym]); return; }
      this.cur = ((this.cur < 0 ? -1 : this.cur) + d + 8) % 8; this.ctx.sfx('tick'); this.hiLook();
    }
    hwOk() {
      const s = this.state; if (!s) return;
      if (s.phase === 'setup') { if (this.ctx.mySeat() === 0) { this.ctx.event && this.ctx.event('mode'); this.ctx.onMove({ t: 'mode', mode: this.pick || 'tower' }); } return; }
      if (s.mode === 'gift' && s.phase === 'play') { if (this.giftK == null) return this.hwCycle(1); const opp = this.oppSeats().filter(o => s.piles[o].length), o = opp[Math.floor(this.giftK / 8) % opp.length]; if (o == null) return; return this.call(LAYOUT[top(s.piles[o])][this.giftK % 8].sym, o); }
      const mine = this.pileOf(this.ctx.mySeat()); if (!mine.length) return; if (this.cur < 0) return this.hwCycle(1);
      this.call(LAYOUT[top(mine)][this.cur % 8].sym);
    }
    win(res) {
      if (!res) return; const t = this.ctx.t, w = res.winners[0];
      if (res.mode === 'well') this.ctx.toast(t('siWinWell', this.ctx.name(w)), 2600);
      if (w === this.me()) GN.hop(this.mineG, 0, .5);
    }
    demo() { const s = rules.apply(rules.init({ n: 4, seed: 9 }), { t: 'mode', mode: 'tower' }, 0); this.sync(s, null); }
  }
  GN.register({
    id: 'spotit', min: 2, max: 8, soloMax: 5, theme: 'spotit',
    seatColor: (s, seat) => SEAT[seat % SEAT.length],
    chip: (s, seat) => s && s.phase !== 'setup' ? '🂠 ' + (s.phase === 'duel' ? (s.duel.who.includes(seat) ? '⚔' : '–') : s.piles[seat].length) : '',
    myStatus: s => s.phase === 'setup' ? 'siSetupS' : s.phase === 'duel' ? 'siDuelS' : 'siPlayS',
    overSub: (res, t, seatName) => t('siModes')[res.mode],
    hero: () => { const g = new T.Group(); [0, 17, 33].forEach((id, i) => { const c = cardMesh(id); c.rotation.set(-1.2, 0, (i - 1) * .3); c.position.set((i - 1) * .9, .4 - Math.abs(i - 1) * .1, i * .05); g.add(c); }); g.scale.setScalar(.6); return [g]; },
    ...rules, ai, View, _test: { CARDS, shared, SYM },
  });
})();
