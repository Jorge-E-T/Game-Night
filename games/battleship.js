/* Battleship: two 10x10 grids on a living ocean. Fleets stay secret: each player's own screen
   answers the shots fired at it. One shot per turn, turns alternate. Sink all five ships to win. */
(function () {
  'use strict';
  const T = THREE, N = 10;
  const FLEET = [['carrier', 5], ['battleship', 4], ['cruiser', 3], ['submarine', 3], ['destroyer', 2]];
  const CSS = ['#ff8a3d', '#3ec6ff'];

  /* ---------- rules ---------- */
  function randomFleet(rnd = Math.random) {
    for (let tries = 0; tries < 500; tries++) {
      const used = new Set(), fleet = [];
      let ok = true;
      for (const [name, len] of FLEET) {
        let placed = false;
        for (let k = 0; k < 200 && !placed; k++) {
          const hz = rnd() < .5, c = Math.floor(rnd() * (hz ? N - len + 1 : N)), r = Math.floor(rnd() * (hz ? N : N - len + 1));
          const cells = []; for (let i = 0; i < len; i++) cells.push((r + (hz ? 0 : i)) * N + c + (hz ? i : 0));
          if (cells.some(x => used.has(x))) continue;
          cells.forEach(x => used.add(x)); fleet.push({ name, len, cells, hz }); placed = true;
        }
        if (!placed) { ok = false; break; }
      }
      if (ok) return fleet;
    }
  }
  const fleetCells = (name, len, c, r, hz) => { const out = []; for (let i = 0; i < len; i++) { const cc = c + (hz ? i : 0), rr = r + (hz ? 0 : i); if (cc >= N || rr >= N) return null; out.push(rr * N + cc); } return out; };
  const rules = {
    private: true,
    init({ first = 0 }) { return { phase: 'setup', ready: [false, false], turn: first, first, shots: [{}, {}], sunk: [[], []], pending: null, res: null, n: 0 }; },
    /* -2 = both players set up their fleets at the same time */
    turn: s => s.res ? -1 : s.phase === 'setup' ? -2 : s.pending ? 1 - s.pending.by : s.turn,
    initPrivate: (seat, rnd) => ({ fleet: randomFleet(rnd) }),
    legal(s) { if (s.phase !== 'play' || s.pending || s.res) return []; const sh = s.shots[s.turn], out = []; for (let i = 0; i < N * N; i++) if (!sh[i]) out.push({ t: 'shot', i }); return out; },
    apply(s, m, seat) {
      s = GN.clone(s);
      if (m.t === 'ready') { s.ready[seat] = true; if (s.ready.every(Boolean)) s.phase = 'play'; return s; }
      if (m.t === 'shot') { s.pending = { by: seat, i: m.i }; s.last = { t: 'shot', by: seat, i: m.i }; return s; }
      if (m.t === 'res') {
        const by = s.pending.by; s.pending = null; s.n++;
        s.shots[by][m.i] = m.hit ? 'h' : 'm';
        if (m.sunk) s.sunk[by].push(m.sunk);
        s.last = { t: 'res', by, i: m.i, hit: m.hit, sunk: m.sunk || null };
        if (m.hit && s.sunk[by].length === FLEET.length) s.res = { winners: [by] };
        else s.turn = 1 - by;
        return s;
      }
      return s;
    },
    /* the defender's screen works out the answer to a shot from its secret fleet */
    reply(s, priv, seat) {
      const i = s.pending.i, ship = priv.fleet.find(f => f.cells.includes(i));
      if (!ship) return { t: 'res', i, hit: false };
      const already = s.shots[1 - seat];
      const sunkNow = ship.cells.every(c => c === i || already[c] === 'h');
      return { t: 'res', i, hit: true, sunk: sunkNow ? { name: ship.name, cells: ship.cells, hz: ship.hz } : null };
    },
    result: s => s.res,
  };

  /* ---------- computer player ---------- */
  function ai(s, seat, level, rnd = Math.random) {
    const sh = s.shots[seat], sunkCells = new Set(s.sunk[seat].flatMap(x => x.cells));
    const open = []; for (let i = 0; i < N * N; i++) if (!sh[i]) open.push(i);
    const liveHits = Object.keys(sh).map(Number).filter(i => sh[i] === 'h' && !sunkCells.has(i));
    const nb = i => { const c = i % N, r = (i / N) | 0, o = []; if (c > 0) o.push(i - 1); if (c < N - 1) o.push(i + 1); if (r > 0) o.push(i - N); if (r < N - 1) o.push(i + N); return o; };
    const pickShot = i => ({ t: 'shot', i });
    if (level === 'easy') {
      if (liveHits.length && rnd() < .6) { const cand = liveHits.flatMap(nb).filter(i => !sh[i]); if (cand.length) return pickShot(GN.pick(cand, rnd)); }
      return pickShot(GN.pick(open, rnd));
    }
    const left = FLEET.filter(([name]) => !s.sunk[seat].some(x => x.name === name)).map(f => f[1]);
    if (level === 'normal') {
      if (liveHits.length) {
        // follow a line of hits first, otherwise try around any hit
        for (const h of liveHits) for (const d of [1, N]) {
          if (liveHits.includes(h + d) && (d === 1 ? (h % N) < N - 1 : true)) {
            let a = h; while (liveHits.includes(a - d) && (d === 1 ? a % N > 0 : a >= N)) a -= d;
            let b = h; while (liveHits.includes(b + d)) b += d;
            const ends = [a - d, b + d].filter(i => i >= 0 && i < N * N && !sh[i] && (d !== 1 || Math.floor(i / N) === Math.floor(h / N)));
            if (ends.length) return pickShot(GN.pick(ends, rnd));
          }
        }
        const cand = liveHits.flatMap(nb).filter(i => !sh[i]); if (cand.length) return pickShot(GN.pick(cand, rnd));
      }
      const minLen = Math.min(...left), par = open.filter(i => ((i % N) + ((i / N) | 0)) % minLen === 0);
      return pickShot(GN.pick(par.length ? par : open, rnd));
    }
    // hard: probability density of every way the remaining ships could still fit
    const heat = new Float32Array(N * N);
    for (const len of left) for (const hz of [true, false]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const cells = fleetCells('', len, c, r, hz); if (!cells) continue;
      let bad = false, hits = 0;
      for (const x of cells) { if (sh[x] === 'm' || sunkCells.has(x)) { bad = true; break; } if (sh[x] === 'h') hits++; }
      if (bad) continue;
      if (liveHits.length && !hits) continue;
      const w = liveHits.length ? 1 + hits * 12 : 1;
      for (const x of cells) if (!sh[x]) heat[x] += w;
    }
    let best = -1, bv = -1; for (const i of open) { const v = heat[i] + rnd() * .01; if (v > bv) { bv = v; best = i; } }
    return pickShot(best >= 0 ? best : GN.pick(open, rnd));
  }

  /* ---------- 3D ---------- */
  const S = .72, GAP = 4.6; // grid spacing and distance from the middle to each grid's centre
  const gx = side => side === 'mine' ? -GAP - N * S / 2 + N * S / 2 : GAP; // left: your fleet, right: enemy waters
  const cellPos = (side, i, y = 0) => new T.Vector3(gx(side) + ((i % N) - (N - 1) / 2) * S, y, (((i / N) | 0) - (N - 1) / 2) * S);
  /* wave height, shared by the shader and the floating ships */
  const wave = (x, z, t) => Math.sin(x * .6 + t * .9) * .045 + Math.sin(z * .8 - t * 1.1) * .04 + Math.sin((x + z) * 1.3 + t * 1.7) * .02 + Math.sin((x * 1.9 - z * 1.1) + t * 2.3) * .012;
  const WAVE_GLSL = 'float wv(vec2 p,float t){return sin(p.x*.6+t*.9)*.045+sin(p.y*.8-t*1.1)*.04+sin((p.x+p.y)*1.3+t*1.7)*.02+sin((p.x*1.9-p.y*1.1)+t*2.3)*.012;}';
  function ocean(lite) {
    const seg = lite ? 70 : 180, g = new T.PlaneGeometry(48, 30, seg, Math.round(seg * .62)); g.rotateX(-Math.PI / 2);
    const m = new T.ShaderMaterial({
      transparent: true, toneMapped: false, depthWrite: true,
      uniforms: { time: { value: 0 }, deep: { value: new T.Color('#06304f') }, shallow: { value: new T.Color('#1b8fb3') }, sky: { value: new T.Color('#9fd8ff') }, sun: { value: new T.Vector3(-.4, .8, .45).normalize() } },
      vertexShader: WAVE_GLSL + `uniform float time; varying vec3 vW; varying vec3 vN; varying float vH;
        void main(){ vec3 p = position; float h = wv(p.xz,time); p.y += h; vH = h;
          float e=.08; vec3 n = normalize(vec3(-(wv(p.xz+vec2(e,0.),time)-h)/e, 1., -(wv(p.xz+vec2(0.,e),time)-h)/e));
          vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; vN = n; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 deep,shallow,sky,sun; uniform float time; varying vec3 vW; varying vec3 vN; varying float vH;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        void main(){ vec3 N = normalize(vN + vec3(sin(vW.x*7.+time*2.)*.04, 0., cos(vW.z*6.-time*1.6)*.04));
          vec3 V = normalize(cameraPosition - vW);
          float fr = pow(1. - max(dot(N,V),0.), 3.);
          vec3 c = mix(deep, shallow, smoothstep(-.06,.09,vH)*.75 + .12);
          c = mix(c, sky, fr*.55);
          vec3 R = reflect(-sun, N); float sp = pow(max(dot(R,V),0.), 160.) * 1.6 + pow(max(dot(R,V),0.), 24.) * .12;
          c += vec3(sp) + smoothstep(.05,.1,vH) * .06;
          float d = length(vW.xz*vec2(.055,.085)); float a = 1. - smoothstep(.62, 1.0, d);
          gl_FragColor = vec4(c, a); }`,
    });
    const mesh = new T.Mesh(g, m); mesh.renderOrder = 0; return mesh;
  }
  function gridTex(label) {
    return E.tex.canvas('bsgrid' + label, 1024, 1024, (x, w) => {
      const pad = w * .09, cs = (w - pad * 2) / N;
      x.clearRect(0, 0, w, w);
      x.fillStyle = 'rgba(160,230,255,.06)'; x.fillRect(pad, pad, cs * N, cs * N);
      x.strokeStyle = 'rgba(190,240,255,.55)'; x.lineWidth = 2.5;
      for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(pad + i * cs, pad); x.lineTo(pad + i * cs, pad + N * cs); x.stroke(); x.beginPath(); x.moveTo(pad, pad + i * cs); x.lineTo(pad + N * cs, pad + i * cs); x.stroke(); }
      x.strokeStyle = 'rgba(220,250,255,.9)'; x.lineWidth = 5; x.strokeRect(pad, pad, N * cs, N * cs);
      x.fillStyle = 'rgba(225,248,255,.92)'; x.font = `600 ${cs * .42}px Fredoka, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (let i = 0; i < N; i++) { x.fillText('ABCDEFGHIJ'[i], pad + (i + .5) * cs, pad * .5); x.fillText(String(i + 1), pad * .5, pad + (i + .5) * cs); }
    }, false);
  }
  /* ---- warships ---- */
  function hullShape(len, w) { // top view: pointed bow (+x), rounded stern
    const L = len * S - .12, h = w / 2, s = new T.Shape();
    s.moveTo(-L / 2 + .12, -h); s.lineTo(L / 2 - L * .22, -h); s.quadraticCurveTo(L / 2 - .02, -h * .55, L / 2, 0); s.quadraticCurveTo(L / 2 - .02, h * .55, L / 2 - L * .22, h);
    s.lineTo(-L / 2 + .12, h); s.quadraticCurveTo(-L / 2, h, -L / 2, h - .12); s.lineTo(-L / 2, -h + .12); s.quadraticCurveTo(-L / 2, -h, -L / 2 + .12, -h);
    return s;
  }
  function ship(name, len, look = 'mine') {
    const g = new T.Group(), L = len * S - .12, w = name === 'submarine' ? .34 : name === 'carrier' ? .56 : .46;
    const hullC = look === 'mine' ? 0x4f5d6b : 0x34383e, deckC = look === 'mine' ? 0x8e99a3 : 0x4c5056, darkC = look === 'mine' ? 0x3c4652 : 0x24272b, accent = look === 'mine' ? 0xd8462f : 0x8a2a1c;
    const hullM = E.mat.metal(hullC, { roughness: .45, metalness: .55 }), deckM = E.mat.matte(deckC, { roughness: .7 }), darkM = E.mat.metal(darkC, { roughness: .5, metalness: .5 });
    if (name === 'submarine') {
      const body = new T.Mesh(T.CapsuleGeometry ? new T.CapsuleGeometry(w / 2, L - w, 8, 20) : new T.CylinderGeometry(w / 2, w / 2, L - w * .6, 20), hullM);
      body.rotation.z = Math.PI / 2; body.scale.set(1, 1, .8); body.position.y = .06; g.add(body);
      if (!T.CapsuleGeometry) for (const sx of [-1, 1]) { const cap = new T.Mesh(new T.SphereGeometry(w / 2, 20, 12), hullM); cap.scale.set(1.4, .8, 1); cap.position.set(sx * L / 2, .06, 0); g.add(cap); }
      const tower = new T.Mesh(E.roundedBox(.42, .26, .16, .07, .03), darkM); tower.position.set(-.1, .14, 0); g.add(tower);
      const per = new T.Mesh(new T.CylinderGeometry(.015, .015, .22, 6), darkM); per.position.set(-.05, .45, 0); g.add(per);
      g.userData.draft = .02; return g;
    }
    const hull = new T.Mesh(E.extrudeUp(hullShape(len, w), .22, .035, 2, 10), hullM); g.add(hull);
    const stripe = new T.Mesh(E.extrudeUp(hullShape(len, w + .012), .04, 0, 1, 10), E.mat.plastic(accent, { roughness: .5 })); stripe.position.y = .0; g.add(stripe);
    const deck = new T.Mesh(E.extrudeUp(hullShape(len, w - .08), .02, 0, 1, 10), deckM); deck.position.y = .225; g.add(deck);
    const add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const turret = (x, dir = 1) => {
      const t = new T.Group(); const base = new T.Mesh(new T.CylinderGeometry(.11, .13, .08, 18), darkM); t.add(base);
      for (const z of [-.03, .03]) { const b = new T.Mesh(new T.CylinderGeometry(.014, .016, .26, 8), darkM); b.rotation.z = Math.PI / 2; b.position.set(.13 * dir, .02, z); t.add(b); }
      t.position.set(x, .28, 0); g.add(t);
    };
    if (name === 'carrier') {
      const fd = new T.Mesh(E.roundedBox(L * .98, .05, w + .14, .06, .015), deckM); fd.position.set(0, .23, .03); g.add(fd);
      for (let k = -3; k <= 3; k++) add(new T.BoxGeometry(.14, .005, .018), E.mat.matte(0xf4f1e6), k * L * .12, .283, .05);
      add(new T.BoxGeometry(L * .9, .004, .012), E.mat.matte(0xffd45c), 0, .283, -.08);
      const isl = add(E.roundedBox(.42, .3, .14, .03, .015), hullM, L * .12, .28, -(w + .14) / 2 + .08);
      add(new T.CylinderGeometry(.012, .012, .3, 6), darkM, L * .14, .7, -(w + .14) / 2 + .08);
      void isl;
      for (const p of [-.3, .1]) { const pl = add(new T.BoxGeometry(.18, .02, .04), E.mat.matte(0x8a96a3), p * L, .3, .1); const wg = new T.Mesh(new T.BoxGeometry(.04, .018, .2), pl.material); wg.position.x = -.01; pl.add(wg); }
    } else {
      const bridgeH = name === 'battleship' ? .32 : name === 'destroyer' ? .2 : .26;
      add(E.roundedBox(L * .26, bridgeH, w * .55, .04, .02), deckM, -L * .05, .24, 0);
      add(E.roundedBox(L * .12, .08, w * .42, .03, .015), darkM, -L * .07, .24 + bridgeH, 0);
      add(new T.CylinderGeometry(.06, .075, .2, 14), darkM, -L * .2, .32, 0); // funnel
      add(new T.CylinderGeometry(.012, .012, .42, 6), darkM, -L * .02, .5 + bridgeH * .6, 0); // mast
      turret(L * .28, 1); if (len >= 3) turret(L * .14, 1); if (len >= 4) turret(-L * .32, -1);
    }
    g.userData.draft = 0; return g;
  }

  class View extends GN.BaseView {
    build() {
      const lite = E.quality === 'lite';
      const st = this.stage = new E.Stage({ elev: 58, size: [N * S + 1.2, .6, N * S + 1.2], target: [gx('mine'), 0, 0], floor: false, shadowSize: 12, key: 2.4, keyPos: [-6, 12, 7], hemi: .5, sway: .7 });
      this.water = ocean(lite); st.root.add(this.water);
      this.side = 'mine'; this.ships = { mine: [], foe: [] }; this.pegs = new Map(); this.fires = [];
      for (const side of ['mine', 'foe']) {
        const plane = new T.Mesh(new T.PlaneGeometry(N * S / .82, N * S / .82), new T.MeshBasicMaterial({ map: gridTex(side), transparent: true, depthWrite: false, toneMapped: false }));
        plane.rotation.x = -Math.PI / 2; plane.position.set(gx(side), .14, 0); plane.renderOrder = 2; st.root.add(plane);
        // a sleek metal frame floating around each grid
        const fw = N * S + .5, fm = E.mat.metal(side === 'mine' ? 0x9fb3c6 : 0xc2876a, { roughness: .3 });
        for (const [x, z, w, d] of [[0, fw / 2, fw + .14, .14], [0, -fw / 2, fw + .14, .14], [fw / 2, 0, .14, fw], [-fw / 2, 0, .14, fw]]) { const b = new T.Mesh(E.roundedBox(w, .12, d, .05, .03), fm); b.position.set(gx(side) + x, .04, z); st.add(b); }
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const buoy = new T.Mesh(new T.CylinderGeometry(.16, .2, .26, 18), E.mat.plastic(side === 'mine' ? 0xf2f6fa : 0xff7b3d, { roughness: .3 })); buoy.position.set(gx(side) + x * fw / 2, .1, z * fw / 2); st.add(buoy); const lamp = new T.Mesh(new T.SphereGeometry(.06, 12, 8), E.mat.glow(side === 'mine' ? 0x7fe7ff : 0xffb36b, 1)); lamp.position.set(buoy.position.x, .28, buoy.position.z); st.root.add(lamp); }
        const hit = new T.Mesh(new T.PlaneGeometry(N * S, N * S), new T.MeshBasicMaterial({ visible: false })); hit.rotation.x = -Math.PI / 2; hit.position.set(gx(side), .14, 0); hit.userData.side = side; st.root.add(hit);
        if (side === 'foe') this.foeHit = hit; else this.mineHit = hit;
      }
      // sonar sweep over enemy waters
      const sweep = new T.Mesh(new T.CircleGeometry(N * S * .5, 48, 0, .7), new T.MeshBasicMaterial({ color: E.col(0x6ff0ff), transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      sweep.rotation.x = -Math.PI / 2; sweep.position.set(gx('foe'), .16, 0); sweep.renderOrder = 3; st.root.add(sweep); this.sweep = sweep;
      // the aiming reticle
      const ret = this.reticle = new T.Group();
      const r1 = new T.Mesh(new T.RingGeometry(.26, .31, 40), E.mat.glow(0xff4a3d, .95)); r1.rotation.x = -Math.PI / 2; ret.add(r1);
      for (let k = 0; k < 4; k++) { const tick = new T.Mesh(new T.PlaneGeometry(.04, .14), E.mat.glow(0xff4a3d, .95)); tick.rotation.x = -Math.PI / 2; tick.rotation.z = k * Math.PI / 2; tick.position.set(Math.cos(k * Math.PI / 2) * .38, 0, Math.sin(k * Math.PI / 2) * .38); tick.rotation.z = (k % 2) ? 0 : Math.PI / 2; ret.add(tick); }
      const cellGlow = new T.Mesh(new T.PlaneGeometry(S * .94, S * .94), E.mat.glow(0xff4a3d, .18)); cellGlow.rotation.x = -Math.PI / 2; ret.add(cellGlow);
      ret.visible = false; ret.renderOrder = 10; ret.children.forEach(c => c.renderOrder = 10); st.root.add(ret);
      this.hover = -1; this.cursor = 44; this.cursorOn = false; this.selShip = -1;
      st.onUpdate(dt => this.tick(dt));
      this.autoFrame();
      return st;
    }
    wide() { if (this.single) return false; const { W, H } = E.size(); return W / H > 1.35; }
    autoFrame(force) {
      const both = this.wide() && !this.setup();
      const size = both ? [GAP * 2 + N * S + 1.6, .6, N * S + 1.4] : [N * S + 1.2, .6, N * S + 1.2];
      this.stage.frame({ target: [both ? (gx('mine') + gx('foe')) / 2 : gx(this.side), 0, 0], size, elev: both ? 54 : 60 }, !!force);
    }
    resize() { this.autoFrame(); }
    setup() { return this.state && this.state.phase === 'setup'; }
    focus(side) { if (this.side === side) return; this.side = side; this.autoFrame(); this.ctx.refreshHud && this.ctx.refreshHud(); this.syncHud(); }
    tick(dt) {
      const t = E.time / 1000; this.water.material.uniforms.time.value = t;
      this.sweep.rotation.z = -t * .9;
      for (const side of ['mine', 'foe']) for (const sh of this.ships[side]) { // ships bob and roll on the waves
        const p = sh.userData.base; const h = wave(p.x, p.z, t);
        sh.position.y = h - .02 + (sh.userData.sink || 0); sh.rotation.z = (wave(p.x + .5, p.z, t) - wave(p.x - .5, p.z, t)) * .8; sh.rotation.x = (wave(p.x, p.z + .3, t) - wave(p.x, p.z - .3, t)) * .8;
      }
      if (this.reticle.visible) { const k = 1 + Math.sin(E.time * .008) * .07; this.reticle.scale.set(k, 1, k); this.reticle.rotation.y += dt * .0012; }
      // burning hits
      this.fireT = (this.fireT || 0) + dt;
      if (this.fireT > (E.quality === 'lite' ? 120 : 55)) {
        this.fireT = 0;
        for (const f of this.fires) {
          this.stage.particles.emit({ pos: f.clone().add(new T.Vector3(0, .05, 0)), count: 1, color: 0xffb02e, color2: 0xff3d1a, speed: .5, size: .22, life: 520, gravity: 2.2, cone: .4, spread: .12 });
          if (Math.random() < .35) this.stage.smoke.emit({ pos: f.clone().add(new T.Vector3(0, .25, 0)), count: 1, color: 0x2b2b30, color2: 0x55565c, speed: .3, size: .38, life: 1500, gravity: .8, grow: 1.6, spread: .1 });
        }
      }
    }
    /* ---- ships on my side, from my secret fleet ---- */
    setPrivate(priv) { this.priv = priv; this.drawMyFleet(); }
    placeShip(sh, cells, hz, side) {
      const a = cellPos(side, cells[0]), b = cellPos(side, cells[cells.length - 1]);
      sh.userData.base = a.clone().add(b).multiplyScalar(.5);
      sh.position.copy(sh.userData.base); sh.rotation.y = hz ? 0 : -Math.PI / 2;
    }
    drawMyFleet() {
      for (const s of this.ships.mine) this.stage.root.remove(s); this.ships.mine = [];
      if (!this.priv) return;
      this.priv.fleet.forEach((f, k) => { const s = ship(f.name, f.len, 'mine'); this.placeShip(s, f.cells, f.hz, 'mine'); s.userData.k = k; this.stage.add(s); this.ships.mine.push(s); });
      this.markSel();
    }
    markSel() { this.ships.mine.forEach((s, k) => GN.setTint(s, 0x4dffb5, k === this.selShip && this.setup() ? .45 : 0)); }
    addPeg(side, i, hit, animate) {
      const key = side + i; if (this.pegs.has(key)) return;
      const p = cellPos(side, i, .14);
      const g = new T.Group();
      const peg = new T.Mesh(new T.CylinderGeometry(.075, .09, .3, 16), hit ? E.mat.plastic(0xff2a2a, { emissive: 0xff2a1a, emissiveIntensity: .6 }) : E.mat.plastic(0xf4f7fb, { roughness: .3 }));
      peg.position.y = .15; g.add(peg);
      const cap = new T.Mesh(new T.SphereGeometry(.09, 16, 10), peg.material); cap.position.y = .3; cap.scale.y = .6; g.add(cap);
      if (!hit) { const ring = new T.Mesh(new T.RingGeometry(.12, .2, 32), E.mat.glow(0xdff6ff, .35)); ring.rotation.x = -Math.PI / 2; ring.position.y = .01; g.add(ring); }
      g.position.copy(p); this.stage.add(g); this.pegs.set(key, g);
      if (hit) this.fires.push(p.clone().add(new T.Vector3(0, side === 'mine' ? .2 : .05, 0)));
      if (animate) GN.popIn(g, 300);
    }
    async shell(side, i) { // a glowing shell arcs in from the far side
      const to = cellPos(side, i, .2), from = to.clone().add(new T.Vector3(side === 'foe' ? -9 : 9, 7, -3)), o = { k: 0 };
      const ball = new T.Mesh(new T.SphereGeometry(.08, 12, 8), E.mat.glow(0xffe2a0, 1)); this.stage.root.add(ball);
      this.ctx.sfx('whistle');
      await E.tween(o, { k: 1 }, {
        dur: 760, ease: 'inCubic', onUpdate: () => {
          const p = from.clone().lerp(to, o.k); p.y += Math.sin(o.k * Math.PI) * 2.2; ball.position.copy(p);
          this.stage.particles.emit({ pos: p, count: 2, color: 0xffd27a, color2: 0xff7a2e, speed: .2, size: .16, life: 320, gravity: 0 });
        }
      });
      this.stage.root.remove(ball);
    }
    boom(side, i, hit) {
      const p = cellPos(side, i, .2);
      if (hit) {
        this.ctx.sfx('boom'); this.ctx.buzz([30, 30, 60]);
        this.stage.particles.emit({ pos: p, count: 70, color: 0xfff1a8, color2: 0xff4d12, speed: 4.5, size: .3, life: 800, gravity: 1, cone: 1.2 });
        this.stage.smoke.emit({ pos: p.clone().setY(.5), count: 26, color: 0x3a3a40, color2: 0x7a7470, speed: 1.6, size: .7, life: 1800, gravity: .9, grow: 1.4, spread: .3 });
        const flash = new T.PointLight(E.col(0xff8a3a), 6, 4); flash.position.copy(p).setY(.8); this.stage.scene.add(flash);
        E.tween(flash, { intensity: 0 }, { dur: 600 }).then(() => this.stage.scene.remove(flash));
      } else {
        this.ctx.sfx('splash');
        this.stage.smoke.emit({ pos: p, count: 46, color: 0xffffff, color2: 0xbfeaff, speed: 3.2, size: .17, life: 900, gravity: -7, cone: .35, dir: [0, 1.4, 0] });
        const ring = new T.Mesh(new T.RingGeometry(.1, .16, 40), E.mat.glow(0xe9fbff, .8)); ring.rotation.x = -Math.PI / 2; ring.position.copy(p).setY(.16); this.stage.root.add(ring);
        E.tween(ring.scale, { x: 5, y: 5, z: 5 }, { dur: 900, ease: 'outCubic' }); E.tween(ring.material, { opacity: 0 }, { dur: 900 }).then(() => this.stage.root.remove(ring));
      }
    }
    revealFoe(sunk, animate) { // a sunk enemy ship surfaces, scorched
      if (this.ships.foe.some(s => s.userData.name === sunk.name)) return;
      const s = ship(sunk.name, sunk.cells.length, 'foe'); s.userData.name = sunk.name; this.placeShip(s, sunk.cells, sunk.hz, 'foe'); s.userData.sink = -.08;
      this.stage.add(s); this.ships.foe.push(s);
      if (animate) { s.userData.sink = -.7; E.tween(s.userData, { sink: -.08 }, { dur: 900, ease: 'outCubic' }); }
    }
    async sync(state, ev) {
      const fresh = !this.state || !ev; this.state = state;
      if (fresh) {
        for (const g of this.pegs.values()) this.stage.root.remove(g); this.pegs.clear(); this.fires = [];
        for (const s of this.ships.foe) this.stage.root.remove(s); this.ships.foe = [];
      }
      const me = this.ctx.mySeat();
      if (me != null && !fresh && ev && state.last) {
        const L = state.last;
        if (L.t === 'shot') { const side = L.by === me ? 'foe' : 'mine'; this.focus(side); await this.shell(side, L.i); }
        if (L.t === 'res') {
          const side = L.by === me ? 'foe' : 'mine';
          this.boom(side, L.i, L.hit); this.addPeg(side, L.i, L.hit, true);
          if (L.sunk) { this.ctx.toast(this.ctx.t(L.by === me ? 'youSank' : 'theySank', this.ctx.t('s_' + L.sunk.name))); this.ctx.sfx('sunk'); if (side === 'foe') this.revealFoe(L.sunk, true); else { const sh = this.ships.mine.find(x => this.priv.fleet[x.userData.k].name === L.sunk.name); if (sh) E.tween(sh.userData, { sink: -.12 }, { dur: 900 }); } }
          await E.wait(500);
        }
      }
      if (me != null) for (const by of [0, 1]) {
        const side = by === me ? 'foe' : 'mine';
        for (const k in state.shots[by]) this.addPeg(side, +k, state.shots[by][k] === 'h', false);
        if (side === 'foe') for (const sk of state.sunk[by]) this.revealFoe(sk, false);
      }
      if (fresh && me != null && this.priv) this.drawMyFleet();
      this.syncHud();
    }
    setTurn(seat) {
      this.my = seat;
      const s = this.state, me = this.ctx.mySeat();
      if (s && s.phase === 'play' && me != null && !s.res) this.focus(s.pending ? (s.pending.by === me ? 'foe' : 'mine') : (s.turn === me ? 'foe' : 'mine'));
      else if (s && s.phase === 'setup') this.focus('mine');
      this.updateReticle(); this.syncHud();
    }
    canShoot() { const s = this.state; return this.my != null && s && s.phase === 'play' && !s.pending && !s.res && s.turn === this.my; }
    updateReticle() {
      const i = this.cursorOn ? this.cursor : this.hover;
      const ok = this.canShoot() && i >= 0 && !this.state.shots[this.my][i];
      this.reticle.visible = ok; if (ok) this.reticle.position.copy(cellPos('foe', i, .17));
    }
    /* ---- bottom HUD: setup controls, or a switch between the two grids on small screens ---- */
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker bship'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.act;
          if (a === 'shuffle') this.shuffle();
          else if (a === 'rot') this.rotateSel();
          else if (a === 'ready') this.ready();
          else if (a === 'mine' || a === 'foe') { this.focus(a); this.ctx.sfx('tick'); }
        });
      }
      const s = this.state, me = this.ctx.mySeat(), t = this.ctx.t;
      if (!s || me == null) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      if (s.phase === 'setup') {
        const done = s.ready[me];
        this.hudEl.innerHTML = done ? `<p class="hud-note">${t('waitFleet')}</p>` : `<p class="hud-note">${t('placeFleet')}</p><div class="tray-act"><button class="ta" data-act="shuffle">${t('shuffle')}</button><button class="ta" data-act="rot" ${this.selShip < 0 ? 'disabled' : ''}>${t('rotate')}</button><button class="ta go" data-act="ready">${t('ready')}</button></div>`;
        return;
      }
      const left = sd => FLEET.length - s.sunk[sd].length;
      const both = this.wide();
      this.hudEl.innerHTML = `<div class="seg2">${both ? '' : `<button class="ta ${this.side === 'mine' ? 'on' : ''}" data-act="mine">${t('yourFleet')} · ${left(1 - me)}</button><button class="ta ${this.side === 'foe' ? 'on' : ''}" data-act="foe">${t('enemyWaters')} · ${left(me)}</button>`}${both ? `<span class="fleetlbl">${t('yourFleet')} · ${left(1 - me)}/5</span><span class="fleetlbl foe">${t('enemyWaters')} · ${left(me)}/5</span>` : ''}</div>`;
    }
    /* ---- setting up the fleet ---- */
    shuffle() { if (!this.priv || this.state.ready[this.ctx.mySeat()]) return; this.priv.fleet = randomFleet(); this.selShip = -1; this.drawMyFleet(); this.ctx.sfx('splash'); this.ctx.event && this.ctx.event('select'); this.ships.mine.forEach((s, k) => { s.userData.sink = -.5; E.tween(s.userData, { sink: 0 }, { dur: 500, delay: k * 60, ease: 'outBack' }); }); this.syncHud(); }
    ready() { if (!this.priv) return; this.selShip = -1; this.markSel(); this.ctx.onMove({ t: 'ready' }); }
    tryMove(k, c, r, hz) {
      const f = this.priv.fleet[k], cells = fleetCells(f.name, f.len, c, r, hz);
      if (!cells) return false;
      const used = new Set(this.priv.fleet.filter((_, j) => j !== k).flatMap(x => x.cells));
      if (cells.some(x => used.has(x))) return false;
      f.cells = cells; f.hz = hz; this.drawMyFleet(); return true;
    }
    rotateSel() { const k = this.selShip; if (k < 0) return; const f = this.priv.fleet[k], c0 = f.cells[0] % N, r0 = (f.cells[0] / N) | 0; if (this.tryMove(k, c0, r0, !f.hz) || this.tryMove(k, Math.min(c0, N - f.len), Math.min(r0, N - f.len), !f.hz)) this.ctx.sfx('tick'); else { this.ctx.sfx('nope'); this.ctx.toast(this.ctx.t('noRoom')); } }
    cellAt(x, y, side) { const p = E.rayPlane(x, y, .14); if (!p) return -1; const c = Math.floor((p.x - gx(side)) / S + N / 2), r = Math.floor(p.z / S + N / 2); return c >= 0 && r >= 0 && c < N && r < N ? r * N + c : -1; }
    wantsDrag() { return !!this.drag; }
    pointer(type, x, y) {
      const s = this.state, me = this.ctx.mySeat(); if (!s || me == null) return;
      if (s.phase === 'setup' && !s.ready[me] && this.priv) {
        const i = this.cellAt(x, y, 'mine'); if (i < 0) return;
        if (type === 'tap' || type === 'down') {
          const k = this.priv.fleet.findIndex(f => f.cells.includes(i));
          if (type === 'tap') {
            if (k >= 0) { if (k === this.selShip) this.rotateSel(); else { this.selShip = k; this.ctx.sfx('tick'); this.markSel(); this.syncHud(); this.ctx.event && this.ctx.event('select'); } }
            else if (this.selShip >= 0) { const f = this.priv.fleet[this.selShip]; if (this.tryMove(this.selShip, Math.min(i % N, f.hz ? N - f.len : N - 1), Math.min((i / N) | 0, f.hz ? N - 1 : N - f.len), f.hz)) this.ctx.sfx('tock'); else this.ctx.sfx('nope'); }
          } else if (k >= 0) { this.drag = { k, off: this.priv.fleet[k].cells.indexOf(i) }; }
        }
        if (type === 'drag' && this.drag) { const f = this.priv.fleet[this.drag.k], c = (i % N) - (f.hz ? this.drag.off : 0), r = ((i / N) | 0) - (f.hz ? 0 : this.drag.off); if (this.tryMove(this.drag.k, c, r, f.hz)) { this.selShip = this.drag.k; this.markSel(); this.ctx.event && this.ctx.event('select'); } }
        if (type === 'up') { if (this.drag) { this.drag = null; this.syncHud(); } }
        return;
      }
      if (this.side !== 'foe' && !this.wide()) { this.hover = -1; this.updateReticle(); return; }
      const i = this.cellAt(x, y, 'foe');
      if (type === 'move' || type === 'down') { this.cursorOn = false; this.hover = i; this.updateReticle(); }
      if (type === 'tap' && i >= 0 && this.canShoot() && !s.shots[this.my][i]) { this.reticle.visible = false; this.ctx.onMove({ t: 'shot', i }); }
    }
    hwCycle(d) {
      const s = this.state; if (s && s.phase === 'setup') { this.shuffle(); return; }
      if (!this.canShoot()) return; this.cursorOn = true;
      for (let k = 0; k < N * N; k++) { this.cursor = (this.cursor + d + N * N) % (N * N); if (!s.shots[this.my][this.cursor]) break; }
      this.ctx.sfx('tick'); this.updateReticle();
    }
    hwArrow(dx, dy) {
      const s = this.state; if (s && s.phase === 'setup') return;
      if (!this.canShoot()) return; this.cursorOn = true;
      const c = E.clamp(this.cursor % N + dx, 0, N - 1), r = E.clamp(((this.cursor / N) | 0) + dy, 0, N - 1); this.cursor = r * N + c; this.ctx.sfx('tick'); this.updateReticle();
    }
    hwOk() {
      const s = this.state; if (s && s.phase === 'setup') { if (!s.ready[this.ctx.mySeat()]) this.ready(); return; }
      if (!this.cursorOn) { this.cursorOn = true; this.updateReticle(); return; }
      if (this.canShoot() && !s.shots[this.my][this.cursor]) { this.reticle.visible = false; this.ctx.onMove({ t: 'shot', i: this.cursor }); }
    }
    win(res) {
      if (!res || res.draw) return;
      const me = this.ctx.mySeat(); this.focus(res.winners[0] === me ? 'foe' : 'mine');
    }
    demo() {
      const s = rules.init({ first: 0 }); s.phase = 'play'; s.ready = [true, true];
      const ctxSeat = () => 0; this.ctx.mySeat = this.ctx.mySeat || ctxSeat;
      const priv = { fleet: [{ name: 'carrier', len: 5, cells: [12, 13, 14, 15, 16], hz: true }, { name: 'battleship', len: 4, cells: [41, 51, 61, 71], hz: false }, { name: 'cruiser', len: 3, cells: [66, 67, 68], hz: true }, { name: 'submarine', len: 3, cells: [35, 45, 55], hz: false }, { name: 'destroyer', len: 2, cells: [88, 89], hz: true }] };
      Object.assign(s.shots[1], { 13: 'h', 14: 'h', 51: 'h', 22: 'm', 77: 'm', 3: 'm' });
      Object.assign(s.shots[0], { 33: 'h', 34: 'h', 35: 'h', 60: 'm', 18: 'm', 46: 'h', 47: 'm', 81: 'm' });
      s.sunk[0].push({ name: 'cruiser', cells: [33, 34, 35], hz: true });
      this.priv = priv; this.sync(s, null);
      this.side = 'foe'; this.my = 0; this.hover = 46 + 10;
      if (arguments[0] === 'thumb') { this.single = true; this.side = 'mine'; this.stage.frame({ target: [gx('mine') + 1.2, 0, 0], size: [N * S * .75, .6, N * S * .8], elev: 44, azim: 12 }, true); } else this.autoFrame(true);
      this.updateReticle();
    }
  }
  GN.register({
    id: 'bship', min: 2, max: 2, soloMax: 1, theme: 'bship',
    seatColor: (s, seat) => CSS[seat],
    chip: (s, seat) => s && s.phase === 'play' ? (FLEET.length - s.sunk[1 - seat].length) + '/5' : '',
    hero: () => [ship('battleship', 4, 'mine'), ship('submarine', 3, 'mine')],
    ...rules, ai, View, randomFleet,
  });
})();
