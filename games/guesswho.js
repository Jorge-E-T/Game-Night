/* Guess Who?: each player has a secret Mystery Person, drawn at random from the same 24 faces.
   Take turns asking one yes-or-no question about the other player's person, and flip down every face it rules out.
   On your turn you may guess instead of asking. Right: you win. Wrong: you lose.
   The answers come from the other player's own screen, so they are always honest. The characters are originals. */
(function () {
  'use strict';
  const T = THREE, N = 24, COLS = 6, ROWS = 4;
  const SEAT = ['#3f8cff', '#ff4f6a'];
  /* the 24 people: sex, hair colour (none = bald), long hair, hat, glasses, beard, moustache, earrings, eyes, big nose, rosy cheeks */
  const P = [
    ['Mila', 'f', 'brown', 1, 0, 0, 0, 0, 1, 'green', 0, 1, 1],
    ['Theo', 'm', 'black', 0, 0, 1, 0, 0, 0, 'brown', 0, 0, 3],
    ['Rosa', 'f', 'red', 1, 1, 0, 0, 0, 0, 'blue', 0, 0, 0],
    ['Omar', 'm', 'black', 0, 0, 0, 1, 1, 0, 'brown', 1, 0, 4],
    ['Ines', 'f', 'black', 0, 0, 1, 0, 0, 1, 'brown', 0, 0, 2],
    ['Kenji', 'm', 'black', 0, 1, 0, 0, 0, 0, 'brown', 0, 1, 1],
    ['Lola', 'f', 'blonde', 1, 0, 0, 0, 0, 0, 'blue', 0, 1, 0],
    ['Bruno', 'm', 'brown', 0, 0, 0, 0, 1, 0, 'blue', 1, 0, 0],
    ['Ada', 'f', 'white', 0, 0, 1, 0, 0, 1, 'blue', 0, 1, 1],
    ['Felix', 'm', 'red', 0, 0, 0, 1, 1, 0, 'green', 0, 1, 0],
    ['Nora', 'f', 'blonde', 0, 1, 0, 0, 0, 1, 'green', 0, 0, 2],
    ['Hugo', 'm', 'none', 0, 0, 1, 0, 1, 0, 'blue', 1, 0, 1],
    ['Ivy', 'f', 'red', 0, 0, 1, 0, 0, 0, 'green', 0, 1, 0],
    ['Leo', 'm', 'blonde', 0, 0, 0, 0, 0, 0, 'blue', 0, 1, 1],
    ['Zara', 'f', 'black', 1, 0, 0, 0, 0, 1, 'brown', 1, 0, 4],
    ['Otto', 'm', 'white', 0, 1, 0, 1, 1, 0, 'blue', 1, 0, 0],
    ['Pia', 'f', 'brown', 0, 1, 0, 0, 0, 0, 'brown', 0, 1, 3],
    ['Raul', 'm', 'brown', 0, 0, 1, 1, 1, 0, 'brown', 0, 0, 2],
    ['Suki', 'f', 'white', 1, 0, 0, 0, 0, 1, 'brown', 0, 0, 1],
    ['Tiago', 'm', 'none', 0, 0, 0, 1, 1, 0, 'brown', 0, 1, 3],
    ['Vera', 'f', 'brown', 1, 0, 1, 0, 0, 0, 'blue', 1, 0, 0],
    ['Wes', 'm', 'blonde', 0, 1, 1, 0, 0, 0, 'green', 0, 0, 2],
    ['Yara', 'f', 'blonde', 1, 1, 0, 0, 0, 0, 'brown', 0, 0, 4],
    ['Gus', 'm', 'red', 0, 1, 0, 0, 1, 0, 'brown', 1, 0, 1],
  ].map(([name, sex, hair, long, hat, glasses, beard, mus, ear, eyes, nose, cheeks, skin], i) => ({ i, name, sex, hair, long: !!long, hat: !!hat, glasses: !!glasses, beard: !!beard, mus: !!mus, ear: !!ear, eyes, nose: !!nose, cheeks: !!cheeks, skin }));
  /* every question can be answered yes or no from those facts */
  const Q = {
    woman: p => p.sex === 'f', man: p => p.sex === 'm',
    hBlack: p => p.hair === 'black', hBrown: p => p.hair === 'brown', hBlonde: p => p.hair === 'blonde', hRed: p => p.hair === 'red', hWhite: p => p.hair === 'white', bald: p => p.hair === 'none',
    long: p => p.long, hat: p => p.hat, glasses: p => p.glasses, beard: p => p.beard, mus: p => p.mus, ear: p => p.ear,
    eBlue: p => p.eyes === 'blue', eBrown: p => p.eyes === 'brown', eGreen: p => p.eyes === 'green', nose: p => p.nose, cheeks: p => p.cheeks,
  };
  const QIDS = Object.keys(Q);
  const answer = (q, who) => !!Q[q](P[who]);

  const rules = {
    private: true,
    init({ first = 0 }) { return { phase: 'pick', ready: [false, false], first, turn: first, down: [Array(N).fill(0), Array(N).fill(0)], asks: [], pending: null, last: null, res: null, n: 0, secret: [null, null] }; },
    initPrivate: (seat, rnd = Math.random) => ({ secret: Math.floor(rnd() * N), chosen: false }), // computers keep the random pick; people choose their own
    turn(s) { if (s.res) return -1; if (s.phase === 'pick') return -2; return s.pending ? 1 - s.pending.by : s.turn; },
    legal(s) {
      if (s.res || s.pending || s.phase === 'pick') return [];
      const seat = s.turn, asked = new Set(s.asks.filter(a => a.by === seat).map(a => a.q)), out = [];
      for (const q of QIDS) if (!asked.has(q)) out.push({ t: 'ask', q });
      for (let c = 0; c < N; c++) if (!s.down[seat][c]) out.push({ t: 'guess', c });
      return out;
    },
    apply(s, m, seat) {
      s = GN.clone(s); s.n++;
      if (m.t === 'ready') { s.ready[seat] = true; if (s.ready.every(Boolean)) s.phase = 'play'; return s; } // both have chosen a Mystery Person
      if (m.t === 'ask') { s.pending = { by: seat, q: m.q }; s.last = { t: 'ask', seat, q: m.q }; return s; }
      if (m.t === 'guess') { s.pending = { by: seat, c: m.c }; s.last = { t: 'guess', seat, c: m.c }; return s; }
      if (m.t === 'ans') {
        const p = s.pending; if (!p) return s; s.pending = null;
        if (p.q != null) { // flip down every face that doesn't fit the answer
          const yes = !!m.yes, flipped = [];
          for (let c = 0; c < N; c++) if (!s.down[p.by][c] && answer(p.q, c) !== yes) { s.down[p.by][c] = 1; flipped.push(c); }
          s.asks.push({ by: p.by, q: p.q, yes });
          s.last = { t: 'ans', by: p.by, q: p.q, yes, flipped }; s.turn = 1 - p.by;
        } else {
          const right = !!m.right; s.secret[1 - p.by] = m.secret;
          s.last = { t: 'verdict', by: p.by, c: p.c, right, secret: m.secret };
          s.res = { winners: [right ? p.by : 1 - p.by], right, guess: p.c, secret: m.secret, by: p.by };
        }
        return s;
      }
      return s;
    },
    /* the defender's own screen answers from its secret person */
    reply(s, priv) {
      const p = s.pending;
      return p.q != null ? { t: 'ans', yes: answer(p.q, priv.secret) } : { t: 'ans', right: p.c === priv.secret, secret: priv.secret };
    },
    result: s => s.res,
  };

  /* ---------------- computer: asks the question that best halves the faces still up ---------------- */
  function ai(s, seat, level, rnd = Math.random) {
    const cand = []; for (let c = 0; c < N; c++) if (!s.down[seat][c]) cand.push(c);
    if (cand.length === 1) return { t: 'guess', c: cand[0] };
    const theirs = s.down[1 - seat].filter(x => !x).length;
    if (cand.length === 2 && (level === 'hard' ? theirs <= 2 : level === 'easy' && rnd() < .5)) return { t: 'guess', c: GN.pick(cand, rnd) };
    if (level === 'easy' && cand.length <= 3 && rnd() < .3) return { t: 'guess', c: GN.pick(cand, rnd) };
    const asked = new Set(s.asks.filter(a => a.by === seat).map(a => a.q));
    const opts = QIDS.filter(q => !asked.has(q)).map(q => { const y = cand.filter(c => answer(q, c)).length; return { q, y, v: Math.abs(cand.length / 2 - y) }; }).filter(o => o.y > 0 && o.y < cand.length);
    if (!opts.length) return { t: 'guess', c: GN.pick(cand, rnd) };
    if (level === 'easy') return { t: 'ask', q: GN.pick(opts, rnd).q };
    opts.sort((a, b) => a.v - b.v + (rnd() - .5) * (level === 'hard' ? .01 : 1.2));
    return { t: 'ask', q: (level === 'hard' ? opts[0] : opts[Math.floor(rnd() * Math.min(3, opts.length))]).q };
  }

  /* ---------------- portraits: drawn on the fly, one canvas per person ---------------- */
  /* portraits: 24 original characters painted with soft light and shadow. Every trait the questions ask about is drawn
     big and bold so it reads on a small screen, and each person has their own hat, glasses, earrings and outfit. */
  const SKIN = [['#ffe6d6', '#f4c4a6', '#dc9c7c'], ['#f8cfb0', '#e3a982', '#c4835c'], ['#e0aa84', '#c4865e', '#a0623e'], ['#b07a50', '#8f5c36', '#6c4024'], ['#7e4e30', '#623a22', '#462612']];
  const HAIR = { black: ['#2e2a2a', '#151212', '#5a5454'], brown: ['#8c5530', '#5a3218', '#c08050'], blonde: ['#f8d36e', '#d0a040', '#fff2b8'], red: ['#e05a28', '#a83a14', '#ff9a62'], white: ['#f4f3ef', '#c8c4bc', '#ffffff'], none: ['#8a6a50', '#5e4430', '#a88a70'] };
  const EYE = { blue: ['#5ab4ff', '#1a5fd0'], brown: ['#a8642a', '#5a2e0e'], green: ['#4cd06a', '#178a34'] };
  /* each person: hairstyle, outfit, pattern, outfit colour, face shape, expression, hat, glasses, earrings, extra */
  const STYLE = {
    Mila: ['wavy', 'sweater', 'stripes', '#e8505b', 'heart', 'smile', '', '', 'hoop', 'freckles'],
    Theo: ['afro', 'hoodie', 'plain', '#14a3b8', 'round', 'grin', '', 'round', '', ''],
    Rosa: ['long', 'blouse', 'dots', '#2c9a6a', 'oval', 'smile', 'beret', '', '', 'freckles'],
    Omar: ['fade', 'denim', 'plain', '#3a6ab0', 'square', 'grin', '', '', '', ''],
    Ines: ['pixie', 'turtle', 'plain', '#8a5cf6', 'heart', 'smirk', '', 'cat', 'stud', ''],
    Kenji: ['short', 'tee', 'plain', '#2f7cf6', 'oval', 'grin', 'cap', '', '', ''],
    Lola: ['long', 'dress', 'flowers', '#ffb020', 'round', 'laugh', '', '', '', ''],
    Bruno: ['tousled', 'plaid', 'plaid', '#d8602a', 'square', 'smile', '', '', '', 'dimples'],
    Ada: ['bun', 'cardigan', 'plain', '#c8406a', 'oval', 'smile', '', 'half', 'pearl', 'lines'],
    Felix: ['spiky', 'hoodie', 'plain', '#2a9a7a', 'round', 'grin', '', '', '', 'freckles'],
    Nora: ['bob', 'blouse', 'plain', '#3aa0d8', 'heart', 'smile', 'sun', '', 'drop', ''],
    Hugo: ['bald', 'bowtie', 'plain', '#5a5a8a', 'round', 'smile', '', 'square', '', 'lines'],
    Ivy: ['bob', 'turtle', 'plain', '#ffd23f', 'round', 'laugh', '', 'roundRed', '', 'freckles'],
    Leo: ['swoop', 'polo', 'plain', '#ff7a4a', 'oval', 'laugh', '', '', '', 'dimples'],
    Zara: ['curls', 'dress', 'zigzag', '#d9468f', 'oval', 'smile', '', '', 'bigHoop', ''],
    Otto: ['short', 'vest', 'plain', '#6a4a2a', 'square', 'smile', 'fedora', '', '', 'lines'],
    Pia: ['bob', 'overalls', 'plain', '#4a7ad8', 'round', 'grin', 'bucket', '', '', ''],
    Raul: ['slick', 'jacket', 'plain', '#2a2a36', 'square', 'smirk', '', 'aviator', '', ''],
    Suki: ['long', 'kimono', 'waves', '#2a8a8a', 'oval', 'smile', '', '', 'jade', 'lines'],
    Tiago: ['bald', 'tee', 'stripes', '#ff9f3d', 'round', 'laugh', '', '', '', ''],
    Vera: ['pony', 'shirt', 'plain', '#7a4ac8', 'heart', 'smile', '', 'thin', '', ''],
    Wes: ['short', 'hoodie', 'plain', '#3ddc97', 'oval', 'smirk', 'beanie', 'bold', '', ''],
    Yara: ['long', 'denim', 'plain', '#5a8ad0', 'heart', 'laugh', 'cowboy', '', '', ''],
    Gus: ['short', 'sweater', 'dots', '#b8302f', 'round', 'grin', 'newsboy', '', '', ''],
  };
  /* faces: eye shape, eye size, tilt, lids, brows, nose, lips, make-up */
  const FACE = {
    Mila: ['almond', 1.05, .5, '', 'arch', 'button', 'full', 'lashes'], Theo: ['round', 1.0, 0, '', 'straight', 'wide', 'wide', 'none'], Rosa: ['up', 1.0, 1, '', 'thin', 'button', 'full', 'liner'], Omar: ['hooded', .95, -.3, 'heavy', 'bushy', 'wide', 'full', 'none'],
    Ines: ['up', .95, 1.4, '', 'angled', 'straight', 'small', 'liner'], Kenji: ['mono', 1.0, .6, '', 'straight', 'straight', 'thin', 'none'], Lola: ['round', 1.15, 0, '', 'arch', 'button', 'full', 'lashes'], Bruno: ['down', .9, -.6, 'heavy', 'bushy', 'long', 'thin', 'none'],
    Ada: ['down', .9, -.5, 'heavy', 'thin', 'long', 'thin', 'shadow'], Felix: ['almond', .95, .2, '', 'angled', 'button', 'wide', 'none'], Nora: ['almond', 1.0, .6, '', 'arch', 'straight', 'small', 'gold'], Hugo: ['round', .85, -.2, 'heavy', 'bushy', 'long', 'thin', 'none'],
    Ivy: ['round', 1.1, .2, '', 'thin', 'button', 'small', 'lashes'], Leo: ['almond', 1.05, .3, '', 'soft', 'button', 'wide', 'none'], Zara: ['almond', 1.1, .8, '', 'arch', 'wide', 'full', 'gold'], Otto: ['hooded', .85, -.5, 'heavy', 'bushy', 'long', 'thin', 'none'],
    Pia: ['round', 1.05, 0, '', 'soft', 'wide', 'wide', 'shadow'], Raul: ['hooded', .95, .1, 'heavy', 'angled', 'straight', 'thin', 'none'], Suki: ['mono', .95, .5, '', 'thin', 'straight', 'small', 'liner'], Tiago: ['round', 1.0, -.2, '', 'straight', 'wide', 'full', 'none'],
    Vera: ['almond', .95, .4, '', 'straight', 'long', 'thin', 'liner'], Wes: ['down', .95, -.4, '', 'soft', 'straight', 'small', 'none'], Yara: ['up', 1.05, 1.0, '', 'arch', 'button', 'full', 'lashes'], Gus: ['round', .9, -.3, 'heavy', 'bushy', 'wide', 'wide', 'none'],
  };
  function shadeC(hex, p) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + (p > 0 ? (255 - v) * p / 100 : v * p / 100)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); }
  /* portraits: bold cartoon people from games/gwfaces.js (Avataaars art kit by Pablo Stanley, with our own eyes,
     noses, cheeks, earrings and outlines added so every trait the questions ask about is easy to see) */
  const IMG = [], waiting = [];
  const img = i => {
    if (!IMG[i] && GN.GW_FACES) { const m = new Image(); m.onload = () => { m.ready = true; waiting.splice(0).forEach(f => f()); }; const src = GN.GW_FACES[i]; m.src = src.startsWith('data:') ? src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); IMG[i] = m; }
    return IMG[i];
  };
  for (let i = 0; i < N; i++) img(i); // start loading every face at once
  const whenFace = (i, f) => { const m = img(i); if (m && m.ready) return true; waiting.push(f); return false; };
  function portrait(x, w, h, p) {
    const S = w / 400, cx = w / 2;
    // a backdrop in this person's own colour, softly lit
    const hue = (p.i * 47) % 360, g = x.createRadialGradient(cx, h * .32, 10 * S, cx, h * .5, h * .78);
    g.addColorStop(0, `hsl(${hue},85%,90%)`); g.addColorStop(.5, `hsl(${hue},70%,72%)`); g.addColorStop(1, `hsl(${hue},60%,52%)`);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { x.fillStyle = `hsla(${(hue + 40) % 360},90%,96%,${.1 + (k % 3) * .05})`; x.beginPath(); x.arc((k * 113 + p.i * 37) % w, (k * 71 + p.i * 23) % (h * .7), (10 + (k * 7) % 26) * S, 0, 7); x.fill(); }
    const m = img(p.i);
    if (m && m.ready) { const sz = w * 1.0; x.drawImage(m, cx - sz / 2, h * .852 - sz + 4 * S, sz, sz); }
    // soft vignette and name plate
    const v = x.createRadialGradient(cx, h * .45, h * .38, cx, h * .5, h * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(24,18,44,.9)'; x.beginPath(); if (x.roundRect) x.roundRect(w * .1, h * .852, w * .8, h * .112, 18 * S); else x.rect(w * .1, h * .852, w * .8, h * .112); x.fill();
    x.fillStyle = '#fff'; x.font = `600 ${Math.round(h * .078)}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.name, cx, h * .91);
  }
  /* faces are pictures: show them at their true colours, unaffected by the scene's lights, and sharp at an angle */
  const faceMat = map => { if (map) map.anisotropy = 8; return new T.MeshBasicMaterial({ map, toneMapped: false }); };
  const setGlow = (m, k) => { if (m.color) m.color.setRGB(1, 1 - k * .35, 1 - k * 1.3); }; // a warm golden tint marks the face in question
  const faceTex = i => { const t = E.tex.canvas('gw10_' + i, 400, 500, (x, w, h) => portrait(x, w, h, P[i]), true); if (!t.faceOk) { t.faceOk = whenFace(i, () => { const c = t.image; portrait(c.getContext('2d'), c.width, c.height, P[i]); t.needsUpdate = true; t.faceOk = true; }); } return t; };
  const backTex = seat => E.tex.canvas('gwback2' + seat, 160, 200, (x, w, h) => { const c = SEAT[seat], g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, shadeC(c, 25)); g.addColorStop(1, shadeC(c, -25)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 6; for (let i = -h; i < w + h; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); } x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '400 110px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', w / 2, h / 2 + 6); }, true);

  /* ---------------- 3D: two trays of hinged frames, yours facing you ---------------- */
  const TW = .82, TH = 1.02, GX = .95, GZ = 1.32;
  const tilePos = (c, back) => { const col = c % COLS, row = Math.floor(c / COLS); return new T.Vector3((col - (COLS - 1) / 2) * GX, .3, back ? -3.1 - row * .5 : (row - (ROWS - 1) / 2) * GZ * .62 + .55); };
  const stepY = r => .22 + (ROWS - 1 - r) * .42;
  class View extends GN.BaseView {
    build() {
      const st = this.stage = new E.Stage({ elev: 50, size: [5.6, 1.2, 4.9], target: [0, .3, -.05], margin: .03, shadowSize: 6, key: 2.3, keyPos: [-3, 10, 7] });
      st.root.add(GN.softRect(9, 9, .7));
      this.tiles = []; this.oppTiles = [];
      const me = this.me();
      const trayM = E.mat.plastic(SEAT[me] === undefined ? 0x3f8cff : parseInt(SEAT[me].slice(1), 16), { roughness: .3 });
      // a stepped tray so every row of faces can be seen over the row in front
      for (let r = 0; r < ROWS; r++) { const hgt = stepY(r), z = tilePos(r * COLS).z; const step = new T.Mesh(E.roundedBox(COLS * GX + .4, hgt, GZ * .62 + .02, .12, .05, 3), trayM); step.position.set(0, 0, z - .05); st.add(step); }
      const oppM = E.mat.plastic(parseInt(SEAT[1 - me].slice(1), 16), { roughness: .3 });
      const otray = new T.Mesh(E.roundedBox(COLS * GX * .62 + .3, .16, ROWS * .5 + .3, .15, .06, 3), oppM); otray.position.set(0, 0, -3.85); st.add(otray);
      const frameG = E.roundedBox(TW, TH, .07, .06, .02, 2); // boxes from E.roundedBox start at y = 0
      const picG = new T.PlaneGeometry(TW * .86, TH * .86); picG.translate(0, TH / 2, .037); picG.userData.shared = true;
      const backG = new T.PlaneGeometry(TW * .86, TH * .86); backG.rotateY(Math.PI); backG.translate(0, TH / 2, -.037); backG.userData.shared = true;
      const frameM = E.mat.plastic(0xf4f1ea, { roughness: .35 });
      for (let c = 0; c < N; c++) {
        const g = new T.Group(), hinge = new T.Group(); g.add(hinge);
        hinge.add(new T.Mesh(frameG, frameM));
        const pic = new T.Mesh(picG, faceMat(faceTex(c))); hinge.add(pic);
        hinge.add(new T.Mesh(backG, new T.MeshStandardMaterial({ map: backTex(me), roughness: .5 })));
        g.position.copy(tilePos(c)); g.position.y = stepY(Math.floor(c / COLS)); hinge.rotation.x = -.18; g.userData = { hinge, pic, c };
        st.add(g); this.tiles.push(g);
      }
      // the other player's frames, seen from behind
      const smallF = E.roundedBox(TW * .55, TH * .55, .05, .04, .015, 2);
      for (let c = 0; c < N; c++) {
        const col = c % COLS, row = Math.floor(c / COLS), g = new T.Group(), hinge = new T.Group(); g.add(hinge);
        hinge.add(new T.Mesh(smallF, new T.MeshStandardMaterial({ map: backTex(1 - me), roughness: .5 })));
        g.position.set((col - (COLS - 1) / 2) * GX * .62, .16, -3.4 - (ROWS - 1 - row) * .48); hinge.rotation.x = .18;
        st.add(g); this.oppTiles.push({ g, hinge });
      }
      // your Mystery Person on a little stand
      this.mystery = new T.Group(); const stand = new T.Mesh(E.roundedBox(1.0, .12, .5, .08, .03, 2), trayM); this.mystery.add(stand);
      this.mysPic = new T.Mesh(new T.PlaneGeometry(.86, 1.07), faceMat(backTex(me))); const card = new T.Group(); card.position.set(0, .72, 0); card.rotation.x = -.22; this.mystery.add(card); card.add(this.mysPic);
      const mf = new T.Mesh(E.roundedBox(.98, 1.2, .05, .06, .02, 2), E.mat.plastic(0xffd45c, { roughness: .3 })); mf.position.set(0, -.6, -.035); card.add(mf);
      this.mystery.position.set(2.75, 0, -3.55); this.mystery.scale.setScalar(.9); st.add(this.mystery);
      this.guessMode = false; this.hk = -1; this.sel = -1; this.cursorOn = false;
      st.onUpdate(() => { const k = .25 + Math.sin(E.time * .008) * .12; this.tiles.forEach(g => { if (g.userData.glow) setGlow(g.userData.pic.material, k); }); });
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    setPrivate(priv) { this.priv = priv; this.showMystery(); }
    showMystery() { const st = this.state, picking = st && st.phase === 'pick' && !st.ready[this.me()]; this.mysPic.material.map = this.priv && (!picking || this.priv.chosen) ? faceTex(this.priv.secret) : backTex(this.me()); this.mysPic.material.needsUpdate = true; }
    /* a face folds back flat; once it's lying down its picture turns into the plain back, like the real frames */
    flip(g, down, anim, delay = 0) {
      const u = g.userData, h = u.hinge, to = down ? -Math.PI / 2 + .02 : -.18;
      if (!u.faceM) { u.faceM = u.pic.material; u.downM = new T.MeshStandardMaterial({ map: backTex(this.me()), roughness: .5, color: E.col(0xd0d0d8) }); }
      const show = () => { u.pic.material = down ? u.downM : u.faceM; u.down = down; };
      if (anim) { E.tween(h.rotation, { x: to }, { dur: 420, delay, ease: down ? 'outBounce' : 'outCubic' }); E.wait(delay + 170).then(show); } else { E.stopTweens(h.rotation); h.rotation.x = to; show(); }
    }
    async sync(state, ev) {
      const prev = this.state, fresh = !prev || !ev; this.state = state;
      const me = this.me(), them = 1 - me, t = this.ctx.t, L = state.last, nm = i => this.ctx.name(i);
      if (fresh) { this.tiles.forEach((g, c) => this.flip(g, state.down[me][c], false)); this.oppTiles.forEach((o, c) => { o.hinge.rotation.x = state.down[them][c] ? Math.PI / 2 - .02 : .18; }); }
      else if (L) {
        if (L.t === 'ask') { this.ctx.sfx('pop'); if (L.seat !== me) this.ctx.toast(t('gwAsks', nm(L.seat), t('gwQ')[L.q]), 1800); await E.wait(300); }
        if (L.t === 'guess') { this.ctx.sfx('pop'); this.ctx.toast(t('gwGuessing', nm(L.seat), P[L.c].name), 1800); if (L.seat === me) this.glowOnly(L.c); await E.wait(900); }
        if (L.t === 'ans') {
          this.ctx.toast(L.by === me ? `${t('gwQ')[L.q]} ${L.yes ? t('gwYes') : t('gwNo')}` : t('gwTheyAsked', nm(L.by), t('gwQ')[L.q], L.yes ? t('gwYes') : t('gwNo')), 2200); /* say whose question this answers */ this.ctx.sfx(L.yes ? 'claim' : 'tick');
          if (L.by === me) { L.flipped.forEach((c, k) => { this.flip(this.tiles[c], true, true, k * 55); }); if (L.flipped.length) E.wait(200).then(() => this.ctx.sfx('slide')); await E.wait(380 + L.flipped.length * 55); }
          else { L.flipped.forEach((c, k) => E.tween(this.oppTiles[c].hinge.rotation, { x: Math.PI / 2 - .02 }, { dur: 380, delay: k * 50, ease: 'outBounce' })); await E.wait(300 + L.flipped.length * 50); }
        }
        if (L.t === 'verdict') {
          this.ctx.toast(L.right ? t('gwRight', P[L.c].name) : t('gwWrong', P[L.secret].name, L.by === me ? nm(1 - me) : null), 3000); // say whose Mystery Person it was
          this.ctx.sfx(L.right ? 'win' : 'lose');
        }
      }
      if (!state.res) { this.tiles.forEach((g, c) => this.flip(g, state.down[me][c], false)); this.oppTiles.forEach((o, c) => { o.hinge.rotation.x = state.down[them][c] ? Math.PI / 2 - .02 : .18; }); } // settle every frame where it belongs
      this.showMystery();
      this.tiles.forEach((g, c) => { if (!(L && L.t === 'guess' && L.seat === me && c === L.c)) g.userData.glow = false; setGlow(g.userData.pic.material, g.userData.glow ? .3 : 0); });
      this.syncHud();
    }
    glowOnly(c) { this.tiles.forEach((g, k) => { g.userData.glow = k === c; if (k !== c) setGlow(g.userData.pic.material, 0); }); }
    setTurn(seat) { this.my = seat; this.hk = -1; this.cursorOn = false; this.sel = -1; if (seat == null) this.guessMode = false; this.glowOnly(-1); this.syncHud(); }
    up() { const s = this.state, me = this.me(), out = []; for (let c = 0; c < N; c++) if (!s.down[me][c]) out.push(c); return out; }
    asked() { const s = this.state, me = this.me(); return new Map(s.asks.filter(a => a.by === me).map(a => [a.q, a.yes])); }
    /* questions to ask, or (in guess mode) the person you think it is */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker gw'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled || this.my == null) return;
          if (b.dataset.act === 'rand') { this.choose(Math.floor(Math.random() * N)); return; }
          if (b.dataset.act === 'ready') { if (this.priv.chosen) { this.glowOnly(-1); this.ctx.onMove({ t: 'ready' }); } return; }
          if (b.dataset.q) { this.ctx.event && this.ctx.event('ask'); this.guessMode = false; this.ctx.onMove({ t: 'ask', q: b.dataset.q }); }
          else if (b.dataset.act === 'guess') { this.guessMode = !this.guessMode; this.sel = -1; this.glowOnly(-1); this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('guessmode'); this.syncHud(); }
          else if (b.dataset.act === 'yes' && this.sel >= 0) { const c = this.sel; this.sel = -1; this.guessMode = false; this.ctx.event && this.ctx.event('guess'); this.ctx.onMove({ t: 'guess', c }); }
          else if (b.dataset.act === 'no') { this.sel = -1; this.glowOnly(-1); this.syncHud(); }
        });
      }
      const s = this.state, t = this.ctx.t;
      if (s && s.phase === 'pick' && this.my != null && this.priv) { // choose your Mystery Person
        const ch = this.priv.chosen;
        this.hudEl.hidden = false;
        this.hudEl.innerHTML = `<p class="hud-note">${ch ? t('gwChosen', P[this.priv.secret].name) : t('gwChoose')}</p><div class="tray-act"><button class="ta" data-act="rand">${t('gwRandom')}</button><button class="ta go" data-act="ready" ${ch ? '' : 'disabled'}>${t('gwReady')}</button></div>`;
        this.ctx.refreshHud && this.ctx.refreshHud(); return;
      }
      if (this.my == null || !s || s.res || s.pending) { this.hudEl.hidden = true; this.ctx.refreshHud && this.ctx.refreshHud(); return; }
      this.hudEl.hidden = false;
      const asked = this.asked(), left = this.up().length;
      if (this.sel >= 0) this.hudEl.innerHTML = `<p class="hud-note">${t('gwSure', P[this.sel].name)}</p><div class="tray-act"><button class="ta" data-act="no">${t('cancel')}</button><button class="ta go" data-act="yes">${t('gwGuessIt', P[this.sel].name)}</button></div>`;
      else if (this.guessMode) this.hudEl.innerHTML = `<p class="hud-note">${t('gwTapFace')}</p><div class="tray-act"><button class="ta" data-act="guess">${t('gwBackToQ')}</button></div>`;
      else this.hudEl.innerHTML = `<p class="hud-note">${t('gwPickQ', left)}</p><p class="gw-cur">${this.cursorOn && this.hk >= 0 ? t('gwQ')[QIDS[this.hk]] : t('gwScroll')}</p><div class="gw-qs">${QIDS.map((q, k) => { const a = asked.get(q); return `<button class="gw-q ${a != null ? 'done' : ''} ${this.cursorOn && this.hk === k ? 'on' : ''}" data-q="${q}" ${a != null ? 'disabled' : ''}>${t('gwQ')[q]}${a != null ? ` <b>${a ? t('gwYes') : t('gwNo')}</b>` : ''}</button>`; }).join('')}</div><div class="tray-act"><button class="ta go" data-act="guess">${t('gwGuessBtn')}</button></div>`;
      this.ctx.refreshHud && this.ctx.refreshHud();
    }
    choose(c) {
      if (!this.priv) return; this.priv.secret = c; this.priv.chosen = true; this.glowOnly(c); this.showMystery(); this.ctx.sfx('pop'); this.ctx.event && this.ctx.event('choose');
      GN.hop(this.tiles[c], 0, .25); this.syncHud();
    }
    pickFace(c) {
      if (this.my == null || this.state.down[this.me()][c]) { this.ctx.sfx('nope'); return; }
      this.guessMode = true; this.sel = c; this.glowOnly(c); this.ctx.sfx('tick'); this.ctx.event && this.ctx.event('pick'); this.syncHud();
    }
    pointer(type, x, y) {
      if (type !== 'tap' || !this.state) return;
      if (E.pick(x, y, [this.mystery]) && this.priv && (this.priv.chosen || this.state.phase !== 'pick')) return this.zoom(this.priv.secret, 'mine');
      const h = E.pick(x, y, this.tiles); if (!h) return;
      let o = h.object; while (o.parent && !this.tiles.includes(o)) o = o.parent;
      const c = this.tiles.indexOf(o); if (c >= 0) this.zoom(c);
    }
    /* a big close-up of a face so every trait is easy to see; from here you can choose or guess */
    zoom(c, why) {
      const s = this.state, t = this.ctx.t, me = this.me(), down = s.down[me][c];
      if (!this.zoomEl) { this.zoomEl = document.createElement('div'); this.zoomEl.className = 'gw-zoom'; (this.ctx.hud && this.ctx.hud.parentElement || document.body).appendChild(this.zoomEl); this.zoomEl.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === this.zoomEl || (b && b.dataset.z === 'close')) return this.unzoom(); if (!b) return; const k = +this.zoomEl.dataset.c; this.unzoom(); if (b.dataset.z === 'choose') { this.choose(k); } else if (b.dataset.z === 'guess') { this.pickFace(k); } }); }
      let act = '';
      if (why !== 'mine' && this.my != null && s.phase === 'pick' && !s.ready[me]) act = `<button class="ta go" data-z="choose">${t('gwChooseIt', P[c].name)}</button>`;
      else if (why !== 'mine' && this.my != null && s.phase === 'play' && !s.pending && !down) act = `<button class="ta go" data-z="guess">${t('gwGuessIt', P[c].name)}</button>`;
      const pp = P[c], traits = [pp.sex === 'f' ? t('gwSexW') : t('gwSexM'), t('gwHair')[pp.hair], t('gwEyes')[pp.eyes]].concat(QIDS.filter(q => ['long', 'hat', 'glasses', 'beard', 'mus', 'ear', 'nose', 'cheeks'].includes(q) && answer(q, c)).map(q => t('gwTrait')[q]));
      this.zoomEl.dataset.c = c;
      this.zoomEl.innerHTML = `<div class="gw-zoom-in">${why === 'mine' ? `<p class="gw-zoom-tag">${t('gwYourPerson')}</p>` : ''}<canvas width="400" height="500"></canvas><div class="gw-traits">${traits.map(x => `<span>${esc(x)}</span>`).join('')}</div><div class="tray-act">${act}<button class="ta" data-z="close">${t('gwClose')}</button></div></div>`;
      portrait(this.zoomEl.querySelector('canvas').getContext('2d'), 400, 500, pp);
      this.zoomEl.hidden = false; requestAnimationFrame(() => this.zoomEl.classList.add('show')); this.ctx.sfx('pop'); this.ctx.event && this.ctx.event('zoom');
    }
    unzoom() { if (this.zoomEl) { this.zoomEl.classList.remove('show'); this.zoomEl.hidden = true; } }
    dispose() { if (this.zoomEl) this.zoomEl.remove(); super.dispose(); }
    /* r1 / keyboard: questions first, then every face still up as a guess */
    options() { if (this.state.phase === 'pick') return [...Array(N).keys()].map(c => ({ c })); const asked = this.asked(); return [...QIDS.map((q, k) => ({ q, k })).filter(o => !asked.has(o.q)), ...this.up().map(c => ({ c }))]; }
    hwCycle(d) {
      if (this.my == null || this.state.pending) return; const op = this.options(); if (!op.length) return;
      this.cursorOn = true; this.cur = ((this.cur == null || this.cur < 0 ? -1 : this.cur) + d + op.length) % op.length; const o = op[this.cur];
      this.ctx.sfx('tick');
      if (this.state.phase === 'pick') { this.choose(o.c); this.ctx.hint && this.ctx.hint(P[o.c].name); return; }
      if (o.q) { this.hk = o.k; this.guessMode = false; this.sel = -1; this.glowOnly(-1); this.syncHud(); this.ctx.hint && this.ctx.hint(this.ctx.t('gwQ')[o.q]); }
      else { this.hk = -1; this.guessMode = true; this.sel = -1; this.glowOnly(o.c); this.syncHud(); this.ctx.hint && this.ctx.hint(this.ctx.t('gwGuessIt', P[o.c].name)); }
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() {
      if (this.my == null || this.state.pending) return;
      if (this.state.phase === 'pick') { if (this.priv && this.priv.chosen) { this.glowOnly(-1); this.ctx.onMove({ t: 'ready' }); } else this.hwCycle(1); return; }
      if (this.sel >= 0) { const c = this.sel; this.sel = -1; this.guessMode = false; return this.ctx.onMove({ t: 'guess', c }); }
      const op = this.options(); if (!this.cursorOn || this.cur == null || this.cur < 0) return this.hwCycle(1);
      const o = op[this.cur % op.length]; this.cur = -1; this.cursorOn = false;
      if (o.q) { this.ctx.event && this.ctx.event('ask'); return this.ctx.onMove({ t: 'ask', q: o.q }); }
      this.pickFace(o.c); // a guess needs a second press to confirm
    }
    hwKey(k) { if (k === 'g' && this.my != null) { this.guessMode = !this.guessMode; this.sel = -1; this.syncHud(); return true; } return false; }
    win(res) {
      if (!res) return;
      const me = this.me();
      if (res.secret != null && res.by === me) { // you found out who they were
        this.tiles.forEach((g, c) => this.flip(g, c !== res.secret, true, 0));
        GN.hop(this.tiles[res.secret], 200, .4);
      }
    }
    demo() { const s = rules.init({ first: 0 }); s.phase = 'play'; s.ready = [true, true]; [1, 3, 5, 8, 12, 13, 17, 20, 22].forEach(c => { s.down[0][c] = 1; }); [0, 2, 4, 6, 9, 10, 11, 14, 15, 18, 19, 21, 23].forEach(c => { s.down[1][c] = 1; }); this.setPrivate({ secret: 10 }); this.sync(s, null); }
  }
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  GN.register({
    id: 'guesswho', setupWait: 'gwTheyPick', setupAll: 'gwAllPick', min: 2, max: 2, soloMax: 1, theme: 'guesswho',
    seatColor: (s, seat) => SEAT[seat],
    chip: (s, seat) => s ? '👤 ' + s.down[seat].filter(x => !x).length : '',
    myStatus: s => s.phase === 'pick' ? 'gwChooseS' : 'gwTurnS',
    hero: () => { const g = new T.Group(); [10, 3, 7].forEach((c, i) => { const f = new T.Mesh(E.roundedBox(TW, TH, .07, .06, .02, 2), E.mat.plastic(0xf4f1ea)); const p = new T.Mesh(new T.PlaneGeometry(TW * .86, TH * .86), faceMat(faceTex(c))); p.position.set(0, TH / 2, .037); const h = new T.Group(); h.add(f, p); h.position.set((i - 1) * .9, 0, i === 1 ? .2 : 0); h.rotation.y = (1 - i) * .25; g.add(h); }); return [g]; },
    ...rules, ai, View, PEOPLE: P, QIDS, answer, portrait,
  });
})();
