/* Sugar Trail: an original candy race played by the classic colour-card rules. Draw a card: one colour block moves you
   to the next space of that colour, two blocks to the second one; a treat card sends you straight to that treat
   (forward or back). Land on the start of a shortcut and take it. Land on sticky toffee and lose your next turn.
   Any card that would carry you past the last space reaches the Sugar Palace and wins. */
(function () {
  'use strict';
  const T = THREE;
  const COLORS = ['#ff2e44', '#9a3dff', '#ffd000', '#1f7dff', '#ff8400', '#18c25a'], CHEX = COLORS.map(c => parseInt(c.slice(1), 16));
  const TREATS = ['cupcake', 'lolly', 'donut', 'icecream', 'cookie', 'cocoa'];
  const SEAT = ['#ff6b9a', '#4fb6ff', '#ffd23f', '#7ee06a'];
  /* the trail: colours repeat in order; six treat spaces, three sticky toffee spaces, two shortcuts */
  const LEN = 120, TREAT_AT = { 9: 0, 24: 1, 43: 2, 62: 3, 83: 4, 101: 5 }, STICKY = [31, 70, 92], SHORT = { 5: 21, 49: 66 };
  const SP = [];
  { let c = 0; for (let i = 0; i < LEN; i++) { if (TREAT_AT[i] != null) SP.push({ k: 'treat', tr: TREAT_AT[i] }); else { SP.push({ k: 'col', c: c % 6, sticky: STICKY.includes(i) }); c++; } } }
  /* the deck: for each colour 7 singles and 3 doubles, plus one card for each treat */
  const CARDS = []; for (let c = 0; c < 6; c++) { for (let i = 0; i < 7; i++) CARDS.push({ c, n: 1 }); for (let i = 0; i < 3; i++) CARDS.push({ c, n: 2 }); } for (let i = 0; i < 6; i++) CARDS.push({ tr: i });
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const nextCol = (from, c, n) => { let p = from; for (let k = 0; k < n; k++) { p++; while (p < LEN && !(SP[p].k === 'col' && SP[p].c === c)) p++; if (p >= LEN) return LEN; } return p; };
  const rules = {
    init({ n = 2, first = 0, seed }) { const s = { n, rng: (seed == null ? Math.floor(Math.random() * 2e9) : seed) >>> 0, pos: Array(n).fill(-1), skip: Array(n).fill(0), turn: first, first, deck: [], last: null, res: null, mv: 0 }; s.deck = shuffle(s, CARDS.map((_, i) => i)); return s; },
    turn: s => s.res ? -1 : s.turn,
    legal: s => s.res ? [] : [{ t: 'draw' }],
    apply(s, m, seat) {
      s = GN.clone(s); s.mv++;
      if (!s.deck.length) { s.deck = shuffle(s, CARDS.map((_, i) => i)); s.reshuf = (s.reshuf || 0) + 1; }
      const id = s.deck.pop(), c = CARDS[id], from = s.pos[seat];
      let to = c.tr != null ? SP.findIndex(x => x.k === 'treat' && x.tr === c.tr) : nextCol(from, c.c, c.n);
      const L = s.last = { t: 'draw', seat, card: id, from, to };
      if (to >= LEN) { s.pos[seat] = LEN; s.res = { winners: [seat] }; return s; }
      if (SHORT[to] != null) { L.short = to; to = SHORT[to]; }
      s.pos[seat] = to; L.to = to;
      if (SP[to].sticky) { s.skip[seat] = 1; L.sticky = true; }
      let nx = (seat + 1) % s.n, guard = 0; L.skipped = [];
      while (s.skip[nx] && guard++ < s.n) { s.skip[nx] = 0; L.skipped.push(nx); nx = (nx + 1) % s.n; }
      s.turn = nx; return s;
    },
    result: s => s.res,
  };
  const ai = () => ({ t: 'draw' });

  /* ---------------- 3D: a winding candy trail across a pastel meadow ---------------- */
  function trailPoints() { // a smooth winding trail: a candy ribbon that snakes from the bottom left up to the palace
    const ctrl = [], rows = 6, X = 4.5;
    for (let r = 0; r < rows; r++) { const z = 4.3 - r * (8.4 / (rows - 1)), dir = r % 2 ? -1 : 1; for (let k = 0; k <= 4; k++) { const u = k / 4; ctrl.push(new T.Vector3((dir > 0 ? -X + u * 2 * X : X - u * 2 * X), .3, z + Math.sin(u * Math.PI * 2 + r) * .32)); } }
    const curve = new T.CatmullRomCurve3(ctrl, false, 'centripetal', .5);
    const pts = curve.getSpacedPoints(LEN - 1); pts.curve = curve; return pts;
  }
  const PTS = trailPoints();
  const nearTrail = (x, z, d) => PTS.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < d * d);
  function cardTex(id) {
    const c = CARDS[id];
    return E.tex.canvas('stcard' + id, 192, 256, (x, w, h) => {
      x.fillStyle = '#fff8f0'; x.beginPath(); x.roundRect(0, 0, w, h, 22); x.fill(); x.strokeStyle = '#ffb3cf'; x.lineWidth = 8; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 16); x.stroke();
      if (c.tr != null) { treatIcon(x, w / 2, h / 2, 62, c.tr); }
      else for (let k = 0; k < c.n; k++) { const cy = c.n === 1 ? h / 2 : h / 2 + (k ? 46 : -46); x.fillStyle = COLORS[c.c]; x.beginPath(); x.roundRect(w / 2 - 52, cy - 34, 104, 68, 16); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.roundRect(w / 2 - 44, cy - 28, 60, 16, 8); x.fill(); }
    }, true);
  }
  function treatIcon(x, cx, cy, r, tr) {
    x.save(); x.translate(cx, cy);
    if (tr === 0) { x.fillStyle = '#c9864a'; x.beginPath(); x.moveTo(-r * .7, 0); x.lineTo(r * .7, 0); x.lineTo(r * .5, r * .8); x.lineTo(-r * .5, r * .8); x.fill(); x.fillStyle = '#ff9ac8'; x.beginPath(); x.arc(0, 0, r * .75, Math.PI, 0); x.fill(); x.fillStyle = '#e8323f'; x.beginPath(); x.arc(0, -r * .8, r * .17, 0, 7); x.fill(); }
    if (tr === 1) { x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.beginPath(); x.moveTo(0, r * .2); x.lineTo(0, r); x.stroke(); for (let k = 0; k < 5; k++) { x.fillStyle = COLORS[k]; x.beginPath(); x.arc(0, -r * .25, r * (.7 - k * .13), 0, 7); x.fill(); } }
    if (tr === 2) { x.fillStyle = '#d9a066'; x.beginPath(); x.arc(0, 0, r * .8, 0, 7); x.fill(); x.fillStyle = '#ff7ab0'; x.beginPath(); x.arc(0, -r * .05, r * .72, 0, 7); x.fill(); x.fillStyle = '#fff8f0'; x.beginPath(); x.arc(0, 0, r * .28, 0, 7); x.fill(); for (let k = 0; k < 9; k++) { x.fillStyle = COLORS[k % 6]; const a = k * .7; x.fillRect(Math.cos(a) * r * .5, Math.sin(a) * r * .5, 8, 4); } }
    if (tr === 3) { x.fillStyle = '#e0a25c'; x.beginPath(); x.moveTo(-r * .45, 0); x.lineTo(r * .45, 0); x.lineTo(0, r); x.fill(); x.fillStyle = '#8ad6ff'; x.beginPath(); x.arc(0, -r * .15, r * .5, 0, 7); x.fill(); x.fillStyle = '#ffd1e8'; x.beginPath(); x.arc(0, -r * .6, r * .38, 0, 7); x.fill(); }
    if (tr === 4) { x.fillStyle = '#d99a52'; x.beginPath(); x.arc(0, 0, r * .8, 0, 7); x.fill(); x.fillStyle = '#5a3418'; for (const [a, b] of [[-.3, -.3], [.35, -.1], [-.1, .35], [.3, .4], [-.45, .15]]) { x.beginPath(); x.arc(a * r, b * r, r * .1, 0, 7); x.fill(); } }
    if (tr === 5) { x.fillStyle = '#ff6b9a'; x.beginPath(); x.roundRect(-r * .5, -r * .4, r, r * 1.1, 12); x.fill(); x.strokeStyle = '#ff6b9a'; x.lineWidth = r * .14; x.beginPath(); x.arc(r * .55, r * .15, r * .25, -1.4, 1.4); x.stroke(); x.fillStyle = '#7a4a2a'; x.fillRect(-r * .42, -r * .36, r * .84, r * .2); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-r * .1, -r * .55); x.quadraticCurveTo(0, -r * .8, -r * .1, -r); x.stroke(); }
    x.restore();
  }
  function treatModel(tr) { // a small 3D landmark beside each treat space
    const g = new T.Group(), P = (c, o) => E.mat.plastic(c, Object.assign({ roughness: .35 }, o));
    if (tr === 0) { const b = new T.Mesh(new T.CylinderGeometry(.34, .26, .34, 24), P(0xc9864a)); b.position.y = .17; const f = new T.Mesh(new T.SphereGeometry(.36, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), P(0xff9ac8)); f.position.y = .34; const ch = new T.Mesh(new T.SphereGeometry(.09, 16, 12), P(0xe8323f)); ch.position.y = .74; g.add(b, f, ch); }
    if (tr === 1) { const st = new T.Mesh(new T.CylinderGeometry(.03, .03, .9, 8), P(0xffffff)); st.position.y = .45; const c = new T.Mesh(new T.CylinderGeometry(.34, .34, .08, 32), new T.MeshStandardMaterial({ map: E.tex.canvas('stlolly', 128, 128, (x) => { for (let k = 0; k < 6; k++) { x.fillStyle = COLORS[k]; x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 64, k, k + 1.05); x.fill(); } }, true), roughness: .3 })); c.rotation.x = Math.PI / 2; c.position.y = 1.0; g.add(st, c); }
    if (tr === 2) { const d = new T.Mesh(new T.TorusGeometry(.26, .13, 16, 32), P(0xd9a066)); d.rotation.x = Math.PI / 2; d.position.y = .14; const ic = new T.Mesh(new T.TorusGeometry(.26, .115, 12, 32, Math.PI * 2), P(0xff7ab0)); ic.rotation.x = Math.PI / 2; ic.position.y = .2; ic.scale.z = .6; g.add(d, ic); }
    if (tr === 3) { const cone = new T.Mesh(new T.ConeGeometry(.22, .6, 24), P(0xe0a25c)); cone.rotation.x = Math.PI; cone.position.y = .3; const s1 = new T.Mesh(new T.SphereGeometry(.25, 20, 14), P(0x8ad6ff)); s1.position.y = .68; const s2 = new T.Mesh(new T.SphereGeometry(.2, 20, 14), P(0xffd1e8)); s2.position.y = .95; g.add(cone, s1, s2); }
    if (tr === 4) { const c = new T.Mesh(new T.CylinderGeometry(.36, .36, .1, 28), P(0xd99a52)); c.position.y = .3; c.rotation.x = .9; g.add(c); for (let k = 0; k < 5; k++) { const ch = new T.Mesh(new T.SphereGeometry(.05, 8, 6), P(0x5a3418)); ch.position.set(Math.cos(k * 1.3) * .2, .3 + Math.sin(k * 1.3) * .12, .06 + Math.sin(k * 1.3) * .12); g.add(ch); } }
    if (tr === 5) { const m = new T.Mesh(new T.CylinderGeometry(.24, .2, .45, 24), P(0xff6b9a)); m.position.y = .22; const h = new T.Mesh(new T.TorusGeometry(.12, .035, 8, 20), P(0xff6b9a)); h.position.set(.25, .25, 0); const co = new T.Mesh(new T.CylinderGeometry(.21, .21, .02, 24), P(0x7a4a2a)); co.position.y = .44; g.add(m, h, co); }
    return g;
  }
  function pawn(seat) { // a glossy jelly-bean racer with a friendly face
    const g = new T.Group(), col = parseInt(SEAT[seat].slice(1), 16);
    const m = new T.MeshPhysicalMaterial({ color: E.col(col), roughness: .15, clearcoat: 1, clearcoatRoughness: .1 });
    const body = new T.Mesh(new T.SphereGeometry(.2, 28, 20), m); body.scale.set(1, 1.45, .95); body.position.y = .3; g.add(body);
    const shine = new T.Mesh(new T.SphereGeometry(.06, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); shine.scale.set(1, 1.6, .5); shine.position.set(-.08, .42, .14); g.add(shine);
    const white = new T.MeshBasicMaterial({ color: 0xffffff }), black = new T.MeshBasicMaterial({ color: 0x1a1a1a });
    for (const sx of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.045, 12, 10), white); e.position.set(sx * .07, .38, .17); g.add(e); const pu = new T.Mesh(new T.SphereGeometry(.024, 10, 8), black); pu.position.set(sx * .07, .38, .205); g.add(pu); }
    const smile = new T.Mesh(new T.TorusGeometry(.045, .01, 6, 16, Math.PI), black); smile.rotation.z = Math.PI; smile.position.set(0, .32, .19); g.add(smile);
    const base = new T.Mesh(new T.CylinderGeometry(.16, .18, .05, 24), E.mat.plastic(0xffffff, { roughness: .3 })); base.position.y = .025; g.add(base);
    g.scale.setScalar(1.35); E.markShadows(g, {}); return g;
  }
  const P = (c, o) => E.mat.plastic(c, Object.assign({ roughness: .3, clearcoat: .8 }, o));
  /* strawberry-frosting ground: soft swirls of icing and a scatter of rainbow sprinkles */
  function frostTex() {
    const t = E.tex.canvas('stfrost3', 1024, 1024, (x, w) => {
      const g = x.createRadialGradient(w / 2, w / 2, 40, w / 2, w / 2, w * .75); g.addColorStop(0, '#ffb3d6'); g.addColorStop(1, '#ff7fb8'); x.fillStyle = g; x.fillRect(0, 0, w, w);
      for (let i = 0; i < 60; i++) { const cx = Math.random() * w, cy = Math.random() * w, r = 30 + Math.random() * 60; x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 6; x.beginPath(); for (let a = 0; a < 12; a += .2) x.lineTo(cx + Math.cos(a) * r * a / 12, cy + Math.sin(a) * r * a / 12); x.stroke(); }
      const SC = ['#ff3b4f', '#ffd21f', '#2f8cff', '#22c55e', '#9a4dff', '#ffffff', '#ff8a1f'];
      for (let i = 0; i < 2600; i++) { x.save(); x.translate(Math.random() * w, Math.random() * w); x.rotate(Math.random() * 7); x.fillStyle = SC[i % SC.length]; x.beginPath(); x.roundRect ? x.roundRect(-7, -2.2, 14, 4.4, 2.2) : x.rect(-7, -2.2, 14, 4.4); x.fill(); x.restore(); }
    }, true);
    t.repeat.set(1 / 12, 1 / 12); t.offset.set(.5, .5); t.anisotropy = 8; // the cake top's texture coordinates are in board units: fit the picture to the 12-unit cake
    return t;
  }
  const gumCache = {}; // glossy jelly sweets in full colour, never greyed by the scene's lighting
  const gumMat = c => gumCache[c] || (gumCache[c] = new T.MeshPhysicalMaterial({ color: E.col(c), roughness: .12, clearcoat: 1, clearcoatRoughness: .05, sheen: new T.Color(0xffffff), toneMapped: false }));
  function lollipopTree(c1, c2, h) {
    const g = new T.Group(), st = new T.Mesh(new T.CylinderGeometry(.04, .04, h, 8), P(0xfff8f0)); st.position.y = h / 2; g.add(st);
    const tex = E.tex.canvas('stswirl' + c1 + c2, 256, 256, (x) => { x.fillStyle = c1; x.fillRect(0, 0, 256, 256); x.strokeStyle = c2; x.lineWidth = 22; x.beginPath(); for (let a = 0; a < 30; a += .1) { const r = a * 4.1; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.stroke(); }, true);
    const disc = new T.Mesh(new T.CylinderGeometry(.42, .42, .12, 40), [P(parseInt(c1.slice(1), 16)), new T.MeshPhysicalMaterial({ map: tex, roughness: .15, clearcoat: 1 }), new T.MeshPhysicalMaterial({ map: tex, roughness: .15, clearcoat: 1 })]);
    disc.rotation.x = Math.PI / 2; disc.position.y = h + .35; g.add(disc); return g;
  }
  function gumdrop(c) { const g = new T.Mesh(new T.SphereGeometry(.28, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: E.col(c), roughness: .55, clearcoat: .3 })); g.scale.y = 1.25; return g; }
  function candyCane(h) {
    const pts = []; for (let i = 0; i <= 20; i++) pts.push(new T.Vector3(0, i / 20 * h, 0)); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI; pts.push(new T.Vector3(.22 - Math.cos(a) * .22, h + Math.sin(a) * .22, 0)); }
    const tex = E.tex.canvas('stcane', 64, 512, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 512); x.fillStyle = '#e8323f'; for (let k = -2; k < 20; k++) { x.beginPath(); x.moveTo(0, k * 32); x.lineTo(64, k * 32 + 20); x.lineTo(64, k * 32 + 36); x.lineTo(0, k * 32 + 16); x.fill(); } }, true);
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 3);
    return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .06, 10), new T.MeshPhysicalMaterial({ map: tex, roughness: .2, clearcoat: 1 }));
  }
  class View extends GN.BaseView {
    decorate(st) {
      const A = this.anim, P2 = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: E.col(c), roughness: .25, clearcoat: 1 }, o || {}));
      // a little candy train running round the edge of the cake
      const loop = new T.CatmullRomCurve3([[-5.75, -5.75], [0, -5.85], [5.75, -5.75], [5.85, 0], [5.75, 5.75], [0, 5.85], [-5.75, 5.75], [-5.85, 0]].map(([x, z]) => new T.Vector3(x, .52, z)), true, 'centripetal');
      const track = new T.Mesh(new T.TubeGeometry(loop, 160, .025, 6, true), P2(0xffffff)); st.root.add(track);
      A.train = []; const TC = [0xff2e44, 0xffd000, 0x1f7dff, 0x18c25a];
      for (let i = 0; i < 4; i++) { const car = new T.Group(), body = new T.Mesh(E.roundedBox(.34, .2, .22, .06, .02, 2), P2(TC[i])); body.position.y = .06; car.add(body);
        if (i === 0) { const ch = new T.Mesh(new T.CylinderGeometry(.05, .06, .16, 12), P2(0xff9ac8)); ch.position.set(.1, .32, 0); car.add(ch); const cab = new T.Mesh(E.roundedBox(.14, .16, .2, .04, .02, 2), P2(0xffffff)); cab.position.set(-.09, .24, 0); car.add(cab); }
        else { const load = new T.Mesh(new T.SphereGeometry(.09, 14, 10), P2([0xff9ac8, 0xa0e6ff, 0xffe08a][i % 3])); load.position.y = .3; car.add(load); }
        for (const [wx, wz] of [[-.1, -.12], [.1, -.12], [-.1, .12], [.1, .12]]) { const w = new T.Mesh(new T.CylinderGeometry(.05, .05, .03, 14), P2(0x2a2a3a)); w.rotation.x = Math.PI / 2; w.position.set(wx, .05, wz); car.add(w); }
        E.markShadows(car, {}); st.root.add(car); A.train.push(car); }
      A.loop = loop;
      // candy hearts and soap-bubble sweets that float up and fade
      A.floaters = []; const HC = [0xff2e44, 0xff8ac0, 0xffd000, 0x9a3dff, 0x1f7dff];
      const heart = new T.Shape(); heart.moveTo(0, .05); heart.bezierCurveTo(0, .09, -.07, .09, -.07, .04); heart.bezierCurveTo(-.07, 0, 0, -.03, 0, -.07); heart.bezierCurveTo(0, -.03, .07, 0, .07, .04); heart.bezierCurveTo(.07, .09, 0, .09, 0, .05);
      const hG = new T.ExtrudeGeometry(heart, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); hG.center();
      for (let i = 0; i < 14; i++) { const m = new T.Mesh(hG, new T.MeshPhysicalMaterial({ color: E.col(HC[i % HC.length]), roughness: .2, clearcoat: 1, transparent: true, opacity: 1, toneMapped: false })); m.userData = { x: (Math.random() - .5) * 10.5, z: (Math.random() - .5) * 10.5, ph: Math.random(), sp: .6 + Math.random() * .5 }; st.root.add(m); A.floaters.push(m); }
      st.onUpdate(dt => { const t = E.time * .001;
        A.lolli.forEach((o, i) => { o.rotation.y += dt * .0006 * (i % 2 ? 1 : -1); });
        A.gum.forEach(o => { const b = Math.max(0, Math.sin(t * 2.2 + o.userData.k)); o.scale.set(o.userData.s * (1 + b * .06), o.userData.s * (1 - b * .1 + Math.max(0, Math.sin(t * 2.2 + o.userData.k + 1.2)) * .12), o.userData.s * (1 + b * .06)); });
        if (A.swirls && this.riverCurve) A.swirls.forEach(sw => { sw.userData.u = (sw.userData.u + dt * .00003) % 1; const p = this.riverCurve.getPointAt(sw.userData.u); sw.position.set(p.x, .553, p.z); sw.visible = !nearTrail(p.x, p.z, .4); sw.rotation.z += dt * .002; });
        A.train.forEach((c, i) => { const u = ((t * .018) - i * .012 + 1) % 1, p = A.loop.getPointAt(u), tg = A.loop.getTangentAt(u); c.position.set(p.x, .52, p.z); c.rotation.y = Math.atan2(-tg.z, tg.x); });
        A.floaters.forEach(m => { const d = m.userData, k = ((t * .08 * d.sp) + d.ph) % 1; m.position.set(d.x + Math.sin(t + d.ph * 9) * .2, .7 + k * 3.2, d.z); m.rotation.y = t * 1.5 + d.ph * 6; m.material.opacity = k < .1 ? k * 10 : k > .75 ? (1 - k) * 4 : 1; m.scale.setScalar(.9 + Math.sin(t * 3 + d.ph * 7) * .1); });
      });
    }
    build() {
      const st = this.stage = new E.Stage({ elev: 56, size: [11.6, 1.6, 11.6], target: [0, .2, 0], margin: .02, shadowSize: 8, key: 2.4, keyPos: [-4, 12, 6] });
      st.root.add(GN.softRect(16, 16, .7));
      // the cake: sponge sides, a cream stripe, mint frosting on top
      const sponge = new T.MeshStandardMaterial({ map: E.tex.speckle('stsponge', '#ffcf9e', '#f0b07a', '#fff0d8', 4), roughness: .9 });
      st.add(new T.Mesh(E.roundedBox(12.2, .5, 12.2, .7, .12, 4), sponge));
      const cream = new T.Mesh(E.roundedBox(12.28, .08, 12.28, .72, .04, 3), P(0xfffaf2, { roughness: .5 })); cream.position.y = .2; st.add(cream);
      const top = new T.Mesh(E.roundedBox(12.0, .08, 12.0, .65, .04, 3), new T.MeshStandardMaterial({ map: frostTex(), roughness: .7, envMapIntensity: .4 })); /* strawberry frosting with sprinkles and swirls */ top.position.y = .46; st.add(top);
      // frosting drips round the edge
      for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = 6.1, x = Math.max(-6.05, Math.min(6.05, Math.cos(a) * r * 1.3)), z = Math.max(-6.05, Math.min(6.05, Math.sin(a) * r * 1.3)); const d = new T.Mesh(new T.SphereGeometry(.09, 10, 8), P(0xfffaf2, { roughness: .4 })); d.scale.y = 1.6 + (i % 3) * .5; d.position.set(x, .42 - (i % 3) * .06, z); st.root.add(d); }
      // sprinkles everywhere off the trail
      const spG = new T.CylinderGeometry(.018, .018, .12, 6); spG.rotateZ(Math.PI / 2);
      COLORS.forEach((c, ci) => { const im = new T.InstancedMesh(spG, P(CHEX[ci], { roughness: .4 }), 60); const m4 = new T.Matrix4(), q = new T.Quaternion(); let n = 0; for (let k = 0; k < 400 && n < 60; k++) { const x = (Math.random() - .5) * 11.4, z = (Math.random() - .5) * 11.4; if (nearTrail(x, z, .5)) continue; q.setFromEuler(new T.Euler(0, Math.random() * 6.3, 0)); m4.compose(new T.Vector3(x, .52, z), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(n++, m4); } im.count = n; st.root.add(im); });
      // the trail: glossy gummy squares sitting on white frosting
      const gum = E.roundedBox(.5, .14, .5, .13, .05, 3), frost = E.roundedBox(.62, .05, .62, .16, .02, 2);
      const frostM = P(0xffffff, { roughness: .5, clearcoat: .2 }), tileAt = { frost: [] };
      PTS.forEach((p, i) => {
        const sp = SP[i], tg = PTS.curve.getTangentAt(Math.min(1, i / (LEN - 1))), ang = Math.atan2(tg.x, tg.z);
        const col = sp.k === 'treat' ? 0xff9ac8 : sp.sticky ? 0x8a4a1c : CHEX[sp.c], d = new T.Object3D(); d.rotation.y = ang;
        d.position.set(p.x, .5, p.z); d.updateMatrix(); tileAt.frost.push(d.matrix.clone());
        d.position.y = .54; d.updateMatrix(); (tileAt[col] = tileAt[col] || []).push(d.matrix.clone());
        if (sp.sticky) { const drip = new T.Mesh(new T.SphereGeometry(.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: E.col(0xc07a2a), roughness: .05, clearcoat: 1 })); drip.scale.y = .35; drip.position.set(p.x, .68, p.z); st.root.add(drip); }
        if (sp.k === 'treat') { const star = new T.Mesh(new T.CircleGeometry(.14, 5), new T.MeshBasicMaterial({ color: 0xffffff })); star.rotation.x = -Math.PI / 2; star.position.set(p.x, .685, p.z); st.root.add(star); const m = treatModel(sp.tr); const side = PTS.curve.getTangentAt(Math.min(1, i / (LEN - 1))); m.position.set(p.x - side.z * .62, .5, p.z + side.x * .62); m.scale.setScalar(1.05); E.markShadows(m, {}); st.root.add(m); }
      });
      /* the trail's spaces as one instanced mesh per colour: same look, far fewer draw calls on phones */
      for (const k in tileAt) { const fr = k === 'frost', list = tileAt[k], im = new T.InstancedMesh(fr ? frost : gum, fr ? frostM : gumMat(+k), list.length); list.forEach((mx, i) => im.setMatrixAt(i, mx)); if (fr) im.receiveShadow = true; else im.castShadow = true; st.root.add(im); }
      // shortcuts: arched candy-cane bridges
      for (const a in SHORT) { const A = PTS[a], B = PTS[SHORT[a]], mid = A.clone().lerp(B, .5); mid.y = 1.6; const c = new T.QuadraticBezierCurve3(new T.Vector3(A.x, .62, A.z), mid, new T.Vector3(B.x, .62, B.z)); const tex = E.tex.canvas('stbridge', 64, 256, (x) => { for (let k = 0; k < 16; k++) { x.fillStyle = k % 2 ? '#fff' : '#ff4d5e'; x.fillRect(0, k * 16, 64, 16); } }, true); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 4); const br = new T.Mesh(new T.TubeGeometry(c, 40, .09, 12), new T.MeshPhysicalMaterial({ map: tex, roughness: .2, clearcoat: 1 })); E.markShadows(br, {}); st.root.add(br); }
      this.anim = { lolli: [], gum: [] };
      // scenery in the open spaces: lollipop trees, gumdrops, candy canes
      const spots = []; for (let x = -5.4; x <= 5.4; x += .55) for (let z = -5.4; z <= 5.4; z += .55) { const jx = x + (Math.sin(x * 13 + z * 7) * .18), jz = z + Math.cos(x * 5 + z * 11) * .18; if (!nearTrail(jx, jz, .78)) spots.push([jx, jz]); }
      const LP = [['#ff6b9a', '#fff'], ['#7ad7ff', '#fff'], ['#ffd23f', '#ff6b9a'], ['#a066ff', '#ffe6f2'], ['#33c27a', '#fff']], GD = [0xff4d5e, 0xa066ff, 0xffd23f, 0x3f8cff, 0xff9a3c, 0x33c27a];
      spots.forEach(([x, z], k) => {
        const r = (Math.sin(k * 91.7) + 1) / 2; let o = null;
        if (r < .16) { const c = LP[k % LP.length]; o = lollipopTree(c[0], c[1], .7 + (k % 3) * .2); o.rotation.y = r * 20; this.anim.lolli.push(o); }
        else if (r < .38) { o = gumdrop(GD[k % GD.length]); o.scale.setScalar(.7 + (k % 4) * .12); o.userData.s = o.scale.x; o.userData.k = k; this.anim.gum.push(o); }
        else if (r < .44) { o = candyCane(.7); o.rotation.y = r * 30; }
        if (o) { o.position.set(x, .5, z); E.markShadows(o, {}); st.root.add(o); }
      });
      // start gate and the Sugar Palace
      const s0 = PTS[0], gate = new T.Group(); for (const sx of [-1, 1]) { const c = candyCane(.75); c.position.set(sx * .42, 0, 0); c.rotation.y = sx > 0 ? Math.PI : 0; gate.add(c); }
      const banner = new T.Mesh(new T.PlaneGeometry(.9, .22), new T.MeshBasicMaterial({ map: E.tex.canvas('ststart', 256, 64, (x) => { x.fillStyle = '#ff6b9a'; x.beginPath(); x.roundRect(0, 0, 256, 64, 16); x.fill(); x.fillStyle = '#fff'; x.font = '400 44px "Lilita One", Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('START', 128, 34); }, true), side: T.DoubleSide, transparent: true })); banner.position.set(0, .82, 0); gate.add(banner);
      gate.position.set(s0.x - .75, .5, s0.z); gate.rotation.y = Math.PI / 2; E.markShadows(gate, {}); st.root.add(gate); this.startPos = new T.Vector3(s0.x - .75, .5, s0.z);
      const pal = new T.Group(), roofTex = E.tex.canvas('stroof', 128, 128, (x) => { for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#fff' : '#ff6b9a'; x.fillRect(k * 16, 0, 16, 128); } }, true);
      const tower = (x, z, h, r, c) => { const b = new T.Mesh(new T.CylinderGeometry(r, r * 1.08, h, 24), P(c)); b.position.set(x, h / 2, z); const rf = new T.Mesh(new T.ConeGeometry(r * 1.35, r * 2.6, 24), new T.MeshPhysicalMaterial({ map: roofTex, roughness: .2, clearcoat: 1 })); rf.position.set(x, h + r * 1.3, z); const ball = new T.Mesh(new T.SphereGeometry(r * .3, 12, 8), P(0xffd45c, { metalness: .4 })); ball.position.set(x, h + r * 2.7, z); pal.add(b, rf, ball); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, w = new T.Mesh(new T.BoxGeometry(r * .3, r * .45, .02), P(0x7ad7ff, { roughness: .1 })); w.position.set(x + Math.cos(a) * r * 1.01, h * .7, z + Math.sin(a) * r * 1.01); w.rotation.y = -a + Math.PI / 2; pal.add(w); } };
      const wall = new T.Mesh(E.roundedBox(1.6, .5, .9, .1, .04, 2), P(0xfff0f6)); pal.add(wall);
      tower(0, -.1, 1.5, .26, 0xfff0f6); tower(-.72, .2, 1.0, .2, 0xffe08a); tower(.72, .2, 1.0, .2, 0xbfe6ff); tower(-.4, -.35, 1.2, .16, 0xd4c2ff); tower(.4, -.35, 1.2, .16, 0xffc2dc);
      const door = new T.Mesh(new T.CircleGeometry(.18, 20, 0, Math.PI), P(0x8a4a1c)); door.position.set(0, .02, .46); pal.add(door);
      const end = PTS[LEN - 1]; pal.position.set(end.x - 1.1, .5, end.z - .2); E.markShadows(pal, {}); st.root.add(pal); this.endPos = new T.Vector3(end.x - .7, .5, end.z + .45);
      // a chocolate river winding under the shortcut bridges
      { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new T.Vector3(-5.9 + u * 11.8, .5, -1.0 + Math.sin(u * Math.PI * 2.2) * .6)); }
        const rc = new T.CatmullRomCurve3(pts), n = 200, pos = [], idx = [];
        for (let i = 0; i <= n; i++) { const u = i / n, p = rc.getPointAt(u), t = rc.getTangentAt(u), hw = .32 + Math.sin(u * 17) * .04; pos.push(p.x - t.z * hw, .548, p.z + t.x * hw, p.x + t.z * hw, .548, p.z - t.x * hw); if (i) { const k = (i - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        this.river = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: E.col(0x6a3a1c), roughness: .08, clearcoat: 1, side: T.DoubleSide })); st.root.add(this.river);
        // chocolate swirls that flow along the river
        this.riverCurve = rc; this.anim.swirls = []; const swM = new T.MeshBasicMaterial({ color: 0xb06a34 }), swG = new T.TorusGeometry(.08, .015, 6, 16);
        for (let i = 0; i < 22; i++) { const sw = new T.Mesh(swG, swM); sw.rotation.x = -Math.PI / 2; sw.userData.u = i / 22; st.root.add(sw); this.anim.swirls.push(sw); } }
      // ice-cream mountains in the far corners
      const scoop = (c, r) => new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshPhysicalMaterial({ color: E.col(c), roughness: .55, clearcoat: .2 }));
      for (const [x, z, k] of [[-5.3, -5.3, 0], [5.3, -5.25, 1], [-5.4, 5.2, 2]]) { if (nearTrail(x, z, 1.0)) continue; const m = new T.Group(), cone = new T.Mesh(new T.ConeGeometry(.5, 1.1, 24), new T.MeshStandardMaterial({ map: E.tex.canvas('stwaffle', 128, 128, (q) => { q.fillStyle = '#e0a25c'; q.fillRect(0, 0, 128, 128); q.strokeStyle = '#b97a38'; q.lineWidth = 6; for (let i = -128; i < 256; i += 24) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i + 128, 128); q.stroke(); q.beginPath(); q.moveTo(i + 128, 0); q.lineTo(i, 128); q.stroke(); } }, true), roughness: .8 })); cone.rotation.x = Math.PI; cone.position.y = .55; m.add(cone); const cs = [[0xffd1e8, 0x8ad6ff, 0xfff0a8], [0xb8f2c8, 0xffd1e8, 0xd4c2ff], [0x8ad6ff, 0xfff0a8, 0xffb3cf]][k]; const s1 = scoop(cs[0], .5); s1.position.y = 1.2; const s2 = scoop(cs[1], .42); s2.position.y = 1.62; const s3 = scoop(cs[2], .32); s3.position.y = 1.95; const ch = scoop(0xe8323f, .1); ch.position.y = 2.3; m.add(s1, s2, s3, ch); m.position.set(x, .5, z); m.scale.setScalar(.8); E.markShadows(m, {}); st.root.add(m); }
      // cotton-candy clouds drifting above, a rainbow over the palace, and twinkling sparkles
      this.clouds = []; for (let i = 0; i < 4; i++) { const c = new T.Group(), col = [0xffc2e2, 0xc2e6ff, 0xffe6f5, 0xe2d4ff][i]; for (let k = 0; k < 5; k++) { const b = new T.Mesh(new T.SphereGeometry(.28 + (k % 3) * .08, 16, 12), new T.MeshStandardMaterial({ color: E.col(col), roughness: 1, transparent: true, opacity: .92 })); b.position.set((k - 2) * .26, Math.sin(k * 2) * .06, (k % 2) * .12); c.add(b); } c.position.set(-5 + i * 3.3, 2.6 + (i % 2) * .4, -4 + (i % 3) * 3); c.userData.v = .002 + i * .0006; st.root.add(c); this.clouds.push(c); }
      { const end = PTS[LEN - 1], rb = new T.Group(); ['#ff4d5e', '#ff9a3c', '#ffd23f', '#33c27a', '#3f8cff', '#a066ff'].forEach((c, k) => { const arc = new T.Mesh(new T.TorusGeometry(1.5 - k * .08, .045, 8, 48, Math.PI), new T.MeshBasicMaterial({ color: E.col(parseInt(c.slice(1), 16)), transparent: true, opacity: .75 })); rb.add(arc); }); rb.position.set(end.x - 1.1, .5, end.z - .6); st.root.add(rb); }
      { const n = 70, geo = new T.BufferGeometry(), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 11; pos[i * 3 + 1] = .8 + Math.random() * 2.2; pos[i * 3 + 2] = (Math.random() - .5) * 11; } geo.setAttribute('position', new T.BufferAttribute(pos, 3));
        const tex = E.tex.canvas('stspark', 64, 64, (q) => { const g = q.createRadialGradient(32, 32, 1, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,240,250,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); q.fillStyle = '#fff'; q.fillRect(30, 4, 4, 56); q.fillRect(4, 30, 56, 4); }, true);
        this.sparks = new T.Points(geo, new T.PointsMaterial({ map: tex, size: .22, transparent: true, depthWrite: false, opacity: .8, toneMapped: false })); st.root.add(this.sparks); }
      st.onUpdate(() => { const t = E.time * .001; this.clouds.forEach(c => { c.position.x += c.userData.v; if (c.position.x > 6.5) c.position.x = -6.5; c.position.y += Math.sin(t + c.position.z) * .0008; }); if (this.sparks) this.sparks.material.opacity = .55 + Math.sin(t * 3) * .3; });
      this.pawns = [];
      this.card = new T.Mesh(new T.PlaneGeometry(1.5, 2.0), new T.MeshBasicMaterial({ map: cardTex(0), transparent: true, toneMapped: false })); this.card.rotation.x = -Math.PI / 2.6; this.card.position.set(0, 2.2, 1.2); this.card.visible = false; st.root.add(this.card);
      st.onUpdate(() => { const t = E.time * .004; this.pawns.forEach((p, i) => { if (!p.userData.busy) p.children[0].scale.y = 1.45 + Math.sin(t + i) * .04; }); });
      this.decorate(st);
      return st;
    }
    me() { const m = this.ctx.mySeat(); return m == null ? 0 : m; }
    spot(seat, p) { const off = [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]][seat]; const base = p < 0 ? this.startPos : p >= LEN ? this.endPos : PTS[p]; return new T.Vector3(base.x + off[0], p < 0 || p >= LEN ? .5 : .68, base.z + off[1]); }
    place(anim) {
      const s = this.state;
      while (this.pawns.length < s.n) { const p = pawn(this.pawns.length); this.stage.add(p); this.pawns.push(p); }
      s.pos.forEach((p, seat) => { if (!anim || !this.pawns[seat].userData.placed) { this.pawns[seat].position.copy(this.spot(seat, p)); this.pawns[seat].userData.placed = true; } });
    }
    async hopTo(seat, from, to) { // hop space by space (straight jumps for treat cards and shortcuts)
      const g = this.pawns[seat], path = [];
      if (to > from && to - from <= 30) for (let i = from + 1; i <= Math.min(to, LEN); i++) path.push(i); else path.push(to);
      for (const i of path) { const p = this.spot(seat, i), a = g.position.clone(), o = { t: 0 }; this.ctx.sfx('tick'); await E.tween(o, { t: 1 }, { dur: path.length > 1 ? 120 : 520, ease: 'inOutSine', onUpdate: () => { g.position.lerpVectors(a, p, o.t); g.position.y += Math.sin(o.t * Math.PI) * (path.length > 1 ? .25 : 1.2); } }); }
    }
    async sync(state, ev) {
      const prev = this.state; this.state = state; const L = state.last, t = this.ctx.t, nm = i => this.ctx.name(i);
      this.place(true); // only makes sure every racer exists; it doesn't move anyone
      if (!prev || !ev || !L) { this.place(false); this.syncHud(); return; }
      // show the card
      this.card.material.map = cardTex(L.card); this.card.material.needsUpdate = true; this.card.visible = true; this.card.scale.setScalar(.2); this.ctx.sfx('slide');
      await E.tween(this.card.scale, { x: 1, y: 1, z: 1 }, { dur: 260, ease: 'outBack' }); await E.wait(380);
      const c = CARDS[L.card], landed = L.short != null ? L.short : L.to;
      if (c.tr != null) this.ctx.toast(t('stTreatCard', t('stTreats')[c.tr]), 1500);
      await this.hopTo(L.seat, L.from, landed >= LEN ? LEN : landed);
      if (L.short != null) { this.ctx.toast(t('stShortcut'), 1300); this.ctx.sfx('claim'); await this.hopTo(L.seat, -99, L.to); }
      if (L.sticky) { this.ctx.toast(t('stSticky', nm(L.seat)), 1800); this.ctx.sfx('nope'); }
      if (L.skipped && L.skipped.length) this.ctx.toast(t('stSkipped', L.skipped.map(nm).join(', ')), 1600);
      this.card.visible = false; this.place(false); this.syncHud();
    }
    setTurn(seat) { this.my = seat; this.syncHud(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) { this.hudEl = document.createElement('div'); this.hudEl.className = 'picker st'; this.ctx.hud.appendChild(this.hudEl); this.hudEl.addEventListener('click', e => { if (e.target.closest('button')) this.draw(); }); }
      const s = this.state; this.hudEl.hidden = this.my == null || !s || !!s.res;
      this.hudEl.innerHTML = `<div class="tray-act"><button class="ta go big" data-act="draw">${this.ctx.t('stDraw')}</button></div>`; this.ctx.refreshHud && this.ctx.refreshHud();
    }
    draw() { if (this.my == null) return; this.ctx.event && this.ctx.event('draw'); this.ctx.onMove({ t: 'draw' }); }
    pointer(type) { if (type === 'tap') this.draw(); }
    hwCycle() {} hwArrow() {} hwOk() { this.draw(); }
    win(res) { if (res && res.winners) GN.hop(this.pawns[res.winners[0]], 0, .6); }
    demo() { const s = rules.init({ n: 3, first: 0, seed: 3 }); s.pos = [14, 30, 52]; this.sync(s, null); }
  }
  GN.register({
    id: 'sweet', min: 2, max: 4, soloMax: 3, theme: 'sweet',
    seatColor: (s, seat) => SEAT[seat],
    chip: (s, seat) => s ? (s.pos[seat] < 0 ? '0' : Math.min(LEN, s.pos[seat] + 1)) + '/' + LEN : '',
    myStatus: () => 'stDrawS',
    hero: () => { const g = new T.Group(); const a = treatModel(0); a.position.x = -.4; const b = treatModel(1); b.position.x = .35; const p = pawn(0); p.position.set(0, 0, .5); g.add(a, b, p); return [g]; },
    ...rules, ai, View, SP, CARDS, LEN,
  });
})();
