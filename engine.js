/* Game Night 3D engine: one renderer shared by every game.
   Studio lighting with reflections, soft shadows, tweens, particles, confetti,
   procedural textures, camera framing that respects the on-screen HUD, and picking. */
(function (global) {
  'use strict';
  const T = THREE, TAU = Math.PI * 2;
  /* r128 culls an instanced mesh by its first copy's bounds, so scattered scenery vanished when zoomed into a corner: never cull them */
  try { const IM = T.InstancedMesh; if (!IM.__gnPatched) { const P = class extends IM { constructor(g, m, n) { super(g, m, n); this.frustumCulled = false; } }; P.__gnPatched = true; THREE.InstancedMesh = P; } } catch (e) {}
  const E = global.E = {};
  let renderer = null, canvas = null, stage = null, W = 1, H = 1, envRT = null, lastT = 0, running = false;
  const tweens = [];
  E.time = 0;
  E.inset = { top: 0, bottom: 0 }; // pixels hidden by the HUD at the top and bottom

  /* ---------------- quality ---------------- */
  E.quality = 'full'; // 'full' | 'lite'
  E.setQuality = q => {
    E.quality = q;
    if (!renderer) return;
    renderer.setPixelRatio(q === 'lite' ? Math.min(1.25, devicePixelRatio || 1) : Math.min(2, devicePixelRatio || 1));
    renderer.shadowMap.enabled = q !== 'lite';
    if (stage) stage.applyQuality();
    E.resize();
  };

  /* ---------------- easing ---------------- */
  const ease = E.ease = {
    linear: t => t,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inCubic: t => t * t * t,
    inOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1,
    outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
    inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  };
  E.lerp = (a, b, t) => a + (b - a) * t;
  E.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* tween numeric props of obj: E.tween(mesh.position, {y: 2}, {dur: 400, ease: 'outBack'}) -> Promise */
  /* the newest instruction for a property wins: when a tween starts, it takes over that property from any older
     tween still moving it (the older one keeps its timing, so anything waiting on it still waits the same) */
  let tweenSeq = 0;
  function supersede(w) { for (const v of tweens) if (v !== w && v.obj === w.obj && v.started) { const [lo, hi] = v.seq < w.seq ? [v, w] : [w, v]; for (const k in hi.to) if (k in lo.to) { delete lo.to[k]; delete lo.from[k]; } } }
  /* stop every animation of obj where it is: call before setting it directly */
  E.stopTweens = obj => { if (!obj) return; for (const v of tweens) if (v.obj === obj) { v.to = {}; v.from = {}; } };
  E.isTweening = obj => tweens.some(v => v.obj === obj && Object.keys(v.to).length > 0);
  E.minZoom = .55; /* how far out every game can zoom: a little over half the size of the fitted view */
  E.tween = (obj, to, o = {}) => new Promise(res => {
    const from = {}; for (const k in to) from[k] = obj[k];
    tweens.push({ obj, from, to, t0: E.time + (o.delay || 0), dur: Math.max(1, o.dur || 300), ease: typeof o.ease === 'function' ? o.ease : ease[o.ease || 'outCubic'], upd: o.onUpdate, res, started: false, owner: o.owner || null, seq: ++tweenSeq });
  });
  E.wait = ms => new Promise(r => tweens.push({ obj: {}, from: {}, to: {}, t0: E.time, dur: ms, ease: ease.linear, res: r, started: false, seq: ++tweenSeq }));
  E.cancelTweens = owner => { for (let i = tweens.length - 1; i >= 0; i--) if (!owner || tweens[i].owner === owner) { tweens[i].res(); tweens.splice(i, 1); } };
  function runTweens() {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i]; if (E.time < w.t0) continue;
      if (!w.started) { w.started = true; supersede(w); for (const k in w.to) w.from[k] = w.obj[k]; }
      const k = Math.min(1, (E.time - w.t0) / w.dur), e = w.ease(k);
      for (const p in w.to) w.obj[p] = w.from[p] + (w.to[p] - w.from[p]) * e;
      try { if (w.upd) w.upd(e, k); } catch (err) { console.error(err); tweens.splice(i, 1); w.res(); continue; } // one broken animation must never stop the others
      if (k >= 1) { tweens.splice(i, 1); w.res(); }
    }
  }

  /* ---------------- procedural textures ---------------- */
  const texCache = new Map();
  function canvasTex(key, w, h, draw, srgb = true, repeat = false) {
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    if (srgb) t.encoding = T.sRGBEncoding;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    texCache.set(key, t); return t;
  }
  function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296); }
  E.rng = rnd;
  E.tex = {
    // wood grain: long fibers with gentle waves and growth rings
    wood(key, base, dark, light, seed = 7, size = 512) {
      return canvasTex('wood:' + key, size, size, (x, w, h) => {
        const r = rnd(seed);
        x.fillStyle = base; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 220; i++) {
          const y0 = r() * h, amp = 2 + r() * 10, f = .004 + r() * .012, ph = r() * TAU, lw = .5 + r() * 2.4;
          x.strokeStyle = r() < .6 ? dark : light; x.globalAlpha = .05 + r() * .18; x.lineWidth = lw;
          x.beginPath();
          for (let px = -10; px <= w + 10; px += 8) { const py = y0 + Math.sin(px * f + ph) * amp + Math.sin(px * f * 3.1 + ph * 2) * amp * .3; px < 0 ? x.moveTo(px, py) : x.lineTo(px, py); }
          x.stroke();
        }
        for (let i = 0; i < 5; i++) { // knots / ring patches
          const cx = r() * w, cy = r() * h, rr = 10 + r() * 30;
          for (let k = 0; k < 7; k++) { x.globalAlpha = .07; x.strokeStyle = dark; x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx, cy, rr * (1 + k * .55) * 2.6, rr * (1 + k * .55) * .55, 0, 0, TAU); x.stroke(); }
        }
        x.globalAlpha = 1;
      }, true, true);
    },
    // soft round blob used as ambient occlusion under boards and pieces
    blob() {
      return canvasTex('blob', 256, 256, (x, w) => {
        const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.45, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(0, 0, w, w);
      }, false);
    },
    // rounded-rect soft shadow (for square boards)
    softRect() {
      return canvasTex('softRect', 256, 256, (x, w) => {
        x.filter = 'blur(22px)'; x.fillStyle = 'rgba(0,0,0,.8)';
        x.beginPath(); if (x.roundRect) x.roundRect(48, 48, w - 96, w - 96, 30); else x.rect(48, 48, w - 96, w - 96); x.fill();
      }, false);
    },
    // round glow sprite for particles
    dot() {
      return canvasTex('dot', 64, 64, (x, w) => {
        const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.fillRect(0, 0, w, w);
      }, false);
    },
    // fine speckle noise used for stone and felt
    speckle(key, base, a, b, seed = 3, size = 256) {
      return canvasTex('spk:' + key, size, size, (x, w, h) => {
        const r = rnd(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
        for (let i = 0; i < w * h / 6; i++) { x.fillStyle = r() < .5 ? a : b; x.globalAlpha = .05 + r() * .12; const s = 1 + r() * 2.5; x.fillRect(r() * w, r() * h, s, s); }
        x.globalAlpha = 1;
      }, true, true);
    },
    canvas: canvasTex,
  };

  /* ---------------- materials ---------------- */
  /* colors are written as normal (sRGB) hex values; three r128 wants them linear */
  const C = E.col = c => (c && c.isColor) ? c : new T.Color(c).convertSRGBToLinear();
  const fixO = o => { for (const k of ['emissive', 'sheen']) if (o[k] != null && !(o[k] && o[k].isColor)) o[k] = C(o[k]); return o; };
  E.mat = {
    plastic: (color, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: C(color), roughness: .28, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.1 }, fixO(o))),
    candy: (color, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: C(color), roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.0 }, fixO(o))),
    wood: (map, color = 0xffffff, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ map, color: C(color), roughness: .42, metalness: 0, clearcoat: .7, clearcoatRoughness: .22, envMapIntensity: .9 }, fixO(o))),
    metal: (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: C(color), roughness: .32, metalness: .85, envMapIntensity: 1.2 }, fixO(o))),
    matte: (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: C(color), roughness: .8, metalness: 0 }, fixO(o))),
    glow: (color, opacity = 1) => new T.MeshBasicMaterial({ color: C(color), transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }),
  };

  /* ---------------- geometry helpers ---------------- */
  function roundedRectShape(w, d, r) {
    const s = new T.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2 - 1e-4, d / 2 - 1e-4);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  E.roundedRectShape = roundedRectShape;
  const geoCache = new Map();
  /* box with rounded vertical edges and bevelled top/bottom; y from 0 to h */
  E.roundedBox = (w, h, d, r = .1, bevel = .04, seg = 3) => {
    const key = [w, h, d, r, bevel, seg].map(v => +v.toFixed(4)).join();
    if (geoCache.has(key)) return geoCache.get(key);
    bevel = Math.min(bevel, h / 2 - 1e-3, w / 2 - 1e-3, d / 2 - 1e-3);
    const g = new T.ExtrudeGeometry(roundedRectShape(w - bevel * 2, d - bevel * 2, Math.max(.001, r - bevel)), { depth: Math.max(1e-3, h - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
    g.computeVertexNormals();
    geoCache.set(key, g); return g;
  };
  /* extrude any shape upward (y from 0 to h) */
  E.extrudeUp = (shape, h, bevel = .03, seg = 3, curveSegments = 12) => {
    const g = new T.ExtrudeGeometry(shape, { depth: Math.max(1e-3, h - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments });
    g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0); return g;
  };
  /* ring / disc made by revolving a rounded cross-section: inner radius ri, outer ro, height h */
  E.ring = (ri, ro, h, rr = .04, seg = 64) => {
    const pts = [], q = 6; rr = Math.min(rr, (ro - ri) / 2 - 1e-3, h / 2 - 1e-3);
    const corner = (cx, cy, a0) => { for (let i = 0; i <= q; i++) { const a = a0 + i / q * Math.PI / 2; pts.push(new T.Vector2(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)); } };
    if (ri <= 0.001) { // solid disc: profile from the axis
      pts.push(new T.Vector2(0, 0)); corner(ro - rr, rr, -Math.PI / 2); corner(ro - rr, h - rr, 0); pts.push(new T.Vector2(0, h));
    } else {
      corner(ri + rr, rr, Math.PI); corner(ro - rr, rr, -Math.PI / 2); corner(ro - rr, h - rr, 0); corner(ri + rr, h - rr, Math.PI / 2); pts.push(pts[0].clone());
      // order must go around the section counter-clockwise for outward normals
    }
    const g = new T.LatheGeometry(pts, seg); g.computeVertexNormals(); return g;
  };
  /* outline (closed loop of [x,z] points, in board units) of a polyomino given cell list [[c,r],...] */
  E.polyominoOutline = cells => {
    const set = new Set(cells.map(([c, r]) => c + ',' + r)), has = (c, r) => set.has(c + ',' + r);
    const edges = new Map(); // start "x,y" -> end [x,y]; interior on the left walking CCW in x-right, y-down space
    for (const [c, r] of cells) {
      if (!has(c, r - 1)) edges.set((c + 1) + ',' + r, [c, r]);
      if (!has(c - 1, r)) edges.set(c + ',' + r, [c, r + 1]);
      if (!has(c, r + 1)) edges.set(c + ',' + (r + 1), [c + 1, r + 1]);
      if (!has(c + 1, r)) edges.set((c + 1) + ',' + (r + 1), [c + 1, r]);
    }
    const startKey = edges.keys().next().value; let k = startKey; const loop = [];
    for (let guard = 0; guard < 400; guard++) { const [x, y] = k.split(',').map(Number); loop.push([x, y]); const n = edges.get(k); k = n[0] + ',' + n[1]; if (k === startKey) break; }
    // drop collinear points
    const out = loop.filter((p, i) => { const a = loop[(i - 1 + loop.length) % loop.length], b = loop[(i + 1) % loop.length]; return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1])); });
    return out;
  };
  /* inset a rectilinear loop by m (positive = shrink) */
  E.insetLoop = (loop, m) => {
    const n = loop.length, area = loop.reduce((s, p, i) => { const q = loop[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), sgn = area > 0 ? 1 : -1;
    return loop.map((p, i) => {
      const a = loop[(i - 1 + n) % n], b = loop[(i + 1) % n];
      const d1 = [p[0] - a[0], p[1] - a[1]], d2 = [b[0] - p[0], b[1] - p[1]];
      const n1 = norm2([-d1[1] * sgn, d1[0] * sgn]), n2 = norm2([-d2[1] * sgn, d2[0] * sgn]);
      return [p[0] + (n1[0] + n2[0]) * m, p[1] + (n1[1] + n2[1]) * m];
    });
  };
  const norm2 = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

  /* ---------------- studio environment (reflections) ---------------- */
  function buildEnv() {
    // a painted studio panorama: soft gradient room with bright softboxes that make glossy pieces sparkle
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#8d8a96'); gr.addColorStop(.3, '#55525e'); gr.addColorStop(.5, '#3a3844'); gr.addColorStop(.62, '#26242d'); gr.addColorStop(1, '#121116');
    x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
    const box = (u, v, w, h, col, blur) => { x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = col; x.beginPath(); if (x.roundRect) x.roundRect(u - w / 2, v - h / 2, w, h, 10); else x.rect(u - w / 2, v - h / 2, w, h); x.fill(); x.restore(); };
    box(512, 30, 1024, 50, '#c8c4cf', 20);      // ceiling glow
    box(512, 92, 260, 80, '#ffffff', 4);        // key softbox overhead-front
    box(170, 196, 100, 140, '#ffe9cc', 5);      // warm left box
    box(850, 206, 90, 130, '#d6e8ff', 5);       // cool right box
    box(0, 226, 150, 34, '#ffffff', 4); box(1024, 226, 150, 34, '#ffffff', 4); // rim strip behind (wraps)
    box(512, 300, 1024, 14, '#6d6878', 10);     // horizon bounce
    const t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; t.encoding = T.sRGBEncoding;
    const pm = new T.PMREMGenerator(renderer);
    envRT = pm.fromEquirectangular(t);
    pm.dispose(); t.dispose();
    return envRT.texture;
  }

  /* ---------------- particles ---------------- */
  class Particles {
    constructor(parent, max = 600, additive = true) {
      this.max = max; this.n = 0; this.list = [];
      const g = new T.BufferGeometry();
      this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.siz = new Float32Array(max); this.alp = new Float32Array(max);
      g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute('color', new T.BufferAttribute(this.col, 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute('size', new T.BufferAttribute(this.siz, 1).setUsage(T.DynamicDrawUsage));
      g.setAttribute('alpha', new T.BufferAttribute(this.alp, 1).setUsage(T.DynamicDrawUsage));
      const m = new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, toneMapped: false,
        uniforms: { map: { value: E.tex.dot() }, scale: { value: 400 } },
        vertexShader: 'attribute float size; attribute float alpha; varying vec3 vC; varying float vA; uniform float scale; void main(){ vC=color; vA=alpha; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = size*scale/(-mv.z); gl_Position = projectionMatrix*mv; }',
        fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC, t.a*vA); }',
        vertexColors: true,
      });
      this.mesh = new T.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20;
      parent.add(this.mesh); this.geo = g; this.mat = m;
    }
    emit(o) {
      const c = C(o.color || 0xffffff), c2 = o.color2 ? C(o.color2) : null;
      for (let i = 0; i < (o.count || 20); i++) {
        if (this.list.length >= this.max) this.list.shift();
        const a = Math.random() * TAU, el = (o.cone != null ? (Math.PI / 2 - Math.random() * o.cone) : (Math.random() * Math.PI - Math.PI / 2)), sp = (o.speed || 2) * (.4 + Math.random() * .8);
        const dir = o.dir ? new T.Vector3(...o.dir).normalize() : null;
        let v = new T.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp);
        if (dir) v.add(dir.clone().multiplyScalar(sp));
        const col = c2 ? c.clone().lerp(c2, Math.random()) : c.clone();
        const sp0 = o.spread || 0;
        this.list.push({ p: new T.Vector3(o.pos.x + (Math.random() - .5) * sp0, o.pos.y + (Math.random() - .5) * sp0 * (o.flat ? 0 : 1), o.pos.z + (Math.random() - .5) * sp0), v, life: (o.life || 900) * (.6 + Math.random() * .6), age: 0, size: (o.size || .25) * (.6 + Math.random() * .8), grow: o.grow || 0, g: o.gravity == null ? -6 : o.gravity, drag: o.drag || 1.6, col, fade: o.fade || 'out' });
      }
    }
    update(dt) {
      const s = dt / 1000; let n = 0;
      for (let i = this.list.length - 1; i >= 0; i--) { const q = this.list[i]; q.age += dt; if (q.age >= q.life) this.list.splice(i, 1); }
      for (const q of this.list) {
        q.v.y += q.g * s; q.v.multiplyScalar(Math.max(0, 1 - q.drag * s)); q.p.addScaledVector(q.v, s);
        const k = q.age / q.life;
        this.pos[n * 3] = q.p.x; this.pos[n * 3 + 1] = q.p.y; this.pos[n * 3 + 2] = q.p.z;
        this.col[n * 3] = q.col.r; this.col[n * 3 + 1] = q.col.g; this.col[n * 3 + 2] = q.col.b;
        this.siz[n] = q.size * (1 + q.grow * k); this.alp[n] = q.fade === 'in-out' ? Math.sin(k * Math.PI) : (1 - k) * (1 - k * .3);
        n++;
      }
      this.geo.setDrawRange(0, n);
      for (const a of ['position', 'color', 'size', 'alpha']) this.geo.attributes[a].needsUpdate = true;
      this.mat.uniforms.scale.value = H * .9;
    }
  }
  E.Particles = Particles;

  /* ---------------- confetti ---------------- */
  class Confetti {
    constructor(parent, n = 180) {
      this.n = n; this.items = []; this.active = false;
      const g = new T.PlaneGeometry(.11, .19);
      const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .45, metalness: .25 });
      this.mesh = new T.InstancedMesh(g, m, n); this.mesh.frustumCulled = false; this.mesh.visible = false;
      this.dummy = new T.Object3D(); parent.add(this.mesh);
    }
    burst(center, colors, spread = 4) {
      const pal = colors.map(c => C(c));
      this.items = [];
      for (let i = 0; i < this.n; i++) {
        const a = Math.random() * TAU, sp = 2 + Math.random() * 6;
        this.items.push({ p: new T.Vector3(center.x + (Math.random() - .5) * spread * .3, center.y + Math.random() * .5, center.z + (Math.random() - .5) * spread * .3), v: new T.Vector3(Math.cos(a) * sp * .5, 5 + Math.random() * 7, Math.sin(a) * sp * .5), r: new T.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: new T.Vector3((Math.random() - .5) * 14, (Math.random() - .5) * 14, (Math.random() - .5) * 14), age: 0 });
        this.mesh.setColorAt(i, pal[i % pal.length]);
      }
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
      this.active = true; this.mesh.visible = true;
    }
    update(dt) {
      if (!this.active) return; const s = Math.min(dt, 50) / 1000; let alive = 0;
      for (let i = 0; i < this.items.length; i++) {
        const q = this.items[i]; q.age += dt;
        q.v.y -= 9 * s; q.v.multiplyScalar(1 - 1.8 * s); if (q.v.y < -1.6) q.v.y = -1.6;
        q.v.x += Math.sin(E.time * .003 + i) * .6 * s;
        q.p.addScaledVector(q.v, s); q.r.x += q.w.x * s; q.r.y += q.w.y * s; q.r.z += q.w.z * s;
        const sc = q.age > 3800 ? Math.max(0, 1 - (q.age - 3800) / 800) : 1; if (sc > 0) alive++;
        this.dummy.position.copy(q.p); this.dummy.rotation.copy(q.r); this.dummy.scale.setScalar(sc); this.dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.mesh.instanceMatrix.needsUpdate = true;
      if (!alive) { this.active = false; this.mesh.visible = false; }
    }
  }

  /* ---------------- stage: one scene + camera + lights ---------------- */
  class Stage {
    constructor(o = {}) {
      this.o = o;
      this.scene = new T.Scene();
      this.scene.environment = E.env;
      this.camera = new T.PerspectiveCamera(o.fov || 34, 1, .1, 200);
      this.root = new T.Group(); this.scene.add(this.root);
      this.updaters = new Set();
      // lights: environment does most of the work; a warm key light gives shape and shadows
      const hemi = new T.HemisphereLight(E.col(0xfff4e6), E.col(0x334055), (o.hemi ?? .35) * .55); this.scene.add(hemi);
      const key = this.key = new T.DirectionalLight(E.col(o.keyColor || 0xfff1dc), (o.key ?? 1.9) * .78);
      key.position.set(...(o.keyPos || [-4, 10, 6])); key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 4;
      const sc = o.shadowSize || 7; Object.assign(key.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: .5, far: 40 });
      this.scene.add(key); this.scene.add(key.target);
      const rim = new T.DirectionalLight(o.rimColor || 0xbfd8ff, o.rim ?? .6); rim.position.set(5, 4, -8); this.scene.add(rim);
      // invisible floor that only shows shadows, plus a soft contact shadow
      if (o.floor !== false) {
        const fl = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: o.shadowOpacity ?? .22 }));
        fl.rotation.x = -Math.PI / 2; fl.position.y = o.floorY || 0; fl.receiveShadow = true; this.scene.add(fl); this.floor = fl;
      }
      this.particles = new Particles(this.scene, E.quality === 'lite' ? 260 : 700, true);
      this.smoke = new Particles(this.scene, E.quality === 'lite' ? 120 : 300, false);
      this.confetti = new Confetti(this.scene, E.quality === 'lite' ? 90 : 200);
      this.view = { target: new T.Vector3(...(o.target || [0, 0, 0])), elev: o.elev ?? 52, azim: o.azim ?? 0, size: o.size || [6, 1, 6], margin: o.margin ?? .1, sway: o.sway ?? 1, zoom: 1, pan: new T.Vector3() };
      this.cur = null; // smoothed camera state
      this.pointer = { x: 0, y: 0 };
      this.applyQuality();
    }
    applyQuality() {
      const lite = E.quality === 'lite';
      this.key.castShadow = !lite;
      this.scene.traverse(m => { if (m.isMesh && m.userData.shadow !== false && !m.isInstancedMesh) { if (m.userData.cast) m.castShadow = !lite; } });
    }
    add(obj, opts = {}) { this.root.add(obj); if (opts.cast !== false) markShadows(obj, opts); return obj; }
    onUpdate(f) { this.updaters.add(f); return () => this.updaters.delete(f); }
    /* camera: frame the box `size` centered on target, seen from elev/azim, inside the HUD-free area */
    frame(o = {}, instant = false) {
      Object.assign(this.view, o); if (this.topOn && o.elev != null) { this.elev0 = o.elev; this.view.elev = 89; }
      if (o.target && !(o.target instanceof T.Vector3)) this.view.target = new T.Vector3(...o.target);
      this.goal = this.computeCam();
      if (instant || !this.cur) this.cur = { pos: this.goal.pos.clone(), tgt: this.goal.tgt.clone() };
    }
    computeCam(aspectW = W, aspectH = H, inset = E.inset) {
      const v = this.view, cam = this.camera, availH = Math.max(40, aspectH - inset.top - inset.bottom);
      const el = v.elev * Math.PI / 180, az = v.azim * Math.PI / 180;
      const dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const [sx, sy, sz] = v.size, t = v.target;
      const corners = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) corners.push(new T.Vector3(t.x + a * sx / 2, t.y + (b + 1) / 2 * sy, t.z + c * sz / 2));
      const aspect = aspectW / availH; cam.aspect = aspect; cam.clearViewOffset(); cam.updateProjectionMatrix();
      const tmp = new T.PerspectiveCamera(cam.fov, aspect, .1, 400);
      const lim = 1 - v.margin * 2;
      let lo = 1, hi = 300, center = t.clone().add(new T.Vector3(0, sy * (v.cy ?? .5), 0));
      for (let i = 0; i < 28; i++) {
        const d = (lo + hi) / 2; tmp.position.copy(center).addScaledVector(dir, d); tmp.lookAt(center); tmp.updateMatrixWorld(); tmp.updateProjectionMatrix();
        let ok = true; for (const p of corners) { const q = p.clone().project(tmp); if (Math.abs(q.x) > lim || Math.abs(q.y) > lim || q.z > 1) { ok = false; break; } }
        if (ok) hi = d; else lo = d;
      }
      /* player zoom: closer by v.zoom, or farther than the fitted view (down to E.minZoom), shifted by v.pan across the table */
      const z = Math.max(E.minZoom, v.zoom || 1); center.add(v.pan);
      return { pos: center.clone().addScaledVector(dir, hi / z), tgt: center, fitDist: hi };
    }
    /* ---- zoom and pan, driven by pinch, wheel, drag and the on-screen buttons ---- */
    clampPan() { const v = this.view, z = Math.max(1, v.zoom), [sx, , sz] = v.size, mx = sx / 2 * (1 - 1 / z) + .01, mz = sz / 2 * (1 - 1 / z) + .01;
      v.pan.x = Math.max(-mx, Math.min(mx, v.pan.x)); v.pan.z = Math.max(-mz, Math.min(mz, v.pan.z)); v.pan.y = 0; }
    setZoom(z, ax, ay) { // ax, ay: the screen point to zoom towards (it stays under the finger or pointer)
      const v = this.view, z0 = v.zoom, z1 = Math.max(E.minZoom, Math.min(this.o.maxZoom || 3.2, z));
      if (z1 === z0) return;
      if (ax != null && this.goal) { const hit = E.rayPlane(ax, ay, v.target.y), c = this.goal.tgt; if (hit) { const k = 1 - z0 / z1; v.pan.x += (hit.x - c.x) * k; v.pan.z += (hit.z - c.z) * k; } }
      v.zoom = z1; if (z1 <= 1) v.pan.set(0, 0, 0); this.clampPan(); this.goal = this.computeCam();
    }
    panBy(px, py) { // move the view by a screen drag of px, py pixels
      const v = this.view; if (v.zoom <= 1.001 || !this.goal) return;
      const cam = this.camera, dist = this.goal.pos.distanceTo(this.goal.tgt), availH = Math.max(40, H - E.inset.top - E.inset.bottom);
      const per = 2 * dist * Math.tan(cam.fov * Math.PI / 360) / availH;
      const fwd = this.goal.tgt.clone().sub(this.goal.pos); fwd.y = 0; fwd.normalize(); const right = new T.Vector3(-fwd.z, 0, fwd.x);
      v.pan.addScaledVector(right, -px * per).addScaledVector(fwd, py * per / Math.max(.35, Math.sin(v.elev * Math.PI / 180))); this.clampPan(); this.goal = this.computeCam();
      this.cur.pos.copy(this.goal.pos); this.cur.tgt.copy(this.goal.tgt); // follow the fingers exactly
    }
    resetZoom() { this.view.zoom = 1; this.view.pan.set(0, 0, 0); this.goal = this.computeCam(); }
    /* look straight down on the table (and back) */
    setTop(on) { const v = this.view; if (on && !this.topOn) { this.elev0 = v.elev; this.azim0 = v.azim; v.elev = 89; v.azim = Math.round(v.azim / 90) * 90; } else if (!on && this.topOn) { v.elev = this.elev0 ?? v.elev; v.azim = this.azim0 ?? v.azim; } this.topOn = !!on; this.clampPan(); this.goal = this.computeCam(); }
    updateCamera(dt, aspectW = W, aspectH = H, inset = E.inset) {
      if (!this.goal) this.frame({}, true);
      const k = 1 - Math.exp(-dt / 160);
      this.cur.pos.lerp(this.goal.pos, k); this.cur.tgt.lerp(this.goal.tgt, k);
      const cam = this.camera, sw = this.view.sway * (E.quality === 'lite' ? 0 : 1);
      const dist = this.cur.pos.distanceTo(this.cur.tgt);
      /* depth range hugs the scene: phones keep far less depth precision than computers, and a near plane at 0.1
         made cards and tiles only a hair apart flicker into each other there. (E._phoneDepth imitates a phone in tests.) */
      cam.near = (E.nearFix === false ? .1 : Math.max(.1, dist * .25)) / (E._phoneDepth ? 256 : 1); cam.far = Math.max(60, dist * 8);
      const off = new T.Vector3(Math.sin(E.time * .00023) * .012 + this.pointer.x * .03, Math.sin(E.time * .00031) * .008 + this.pointer.y * .02, 0).multiplyScalar(dist * sw);
      cam.position.copy(this.cur.pos).add(off); cam.lookAt(this.cur.tgt);
      const availH = Math.max(40, aspectH - inset.top - inset.bottom);
      // full-screen view with the image centre shifted into the HUD-free band
      cam.aspect = aspectW / aspectH;
      const fovFull = 2 * Math.atan(Math.tan(this.camera.fov * Math.PI / 360) * aspectH / availH) * 180 / Math.PI;
      cam.userData.fov0 = cam.userData.fov0 || cam.fov;
      cam.fov = fovFull;
      const shift = (inset.top - inset.bottom) / 2;
      cam.setViewOffset(aspectW, aspectH, 0, -shift, aspectW, aspectH);
      cam.updateProjectionMatrix();
      cam.fov = cam.userData.fov0;
    }
    update(dt) {
      for (const f of this.updaters) f(dt);
      this.particles.update(dt); this.smoke.update(dt); this.confetti.update(dt);
    }
    dispose() {
      this.scene.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
    }
  }
  E.Stage = Stage;
  function markShadows(obj, o) { obj.traverse(m => { if (m.isMesh) { m.castShadow = o.cast !== false && E.quality !== 'lite'; m.receiveShadow = o.receive !== false; m.userData.cast = o.cast !== false; } }); }
  E.markShadows = markShadows;

  /* ---------------- core ---------------- */
  E.init = cv => {
    canvas = cv;
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
    renderer.physicallyCorrectLights = false;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    E.renderer = renderer;
    E.env = buildEnv();
    E.setQuality(E.quality);
    addEventListener('resize', E.resize);
    E.resize();
  };
  E.resize = () => {
    if (!renderer) return;
    W = Math.max(1, innerWidth); H = Math.max(1, innerHeight);
    renderer.setSize(W, H, false);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    if (stage) stage.frame({});
  };
  E.size = () => ({ W, H });
  E.setStage = s => { stage = s; if (s) s.frame({}, true); };
  E.getStage = () => stage;
  const frameHooks = new Set();
  E.onFrame = f => { frameHooks.add(f); return () => frameHooks.delete(f); };
  let perfAcc = 0, perfN = 0, perfSlow = 0;
  E.onSlow = null;
  /* if the browser stops drawing frames (a window it thinks is in the background), keep animations and waits moving on a
     timer, so the game's moves still play through and online games never stall waiting for a hidden screen */
  let lastFrameAt = 0;
  setInterval(() => { const now = performance.now(); if (!running || now - lastFrameAt < 300) return; const dt = Math.min(250, now - (E.lastTick || now)) * (E.speed || 1); E.lastTick = now; E.time += dt; runTweens(); }, 100);
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    lastFrameAt = performance.now(); E.lastTick = lastFrameAt;
    const dt = Math.min(64, now - (lastT || now)) * (E.speed || 1); lastT = now; E.time += dt;
    runTweens();
    for (const f of frameHooks) f(dt);
    if (stage && !document.hidden) {
      stage.update(dt); stage.updateCamera(dt);
      renderer.render(stage.scene, stage.camera);
    }
    // automatic quality: if frames stay slow for a while, switch to lite
    perfAcc += dt; perfN++;
    if (perfN >= 90) { const avg = perfAcc / perfN; perfAcc = 0; perfN = 0; if (avg > 42 && E.quality === 'full') { if (++perfSlow >= 2 && E.onSlow) E.onSlow(); } else perfSlow = 0; }
  }
  E.start = () => { if (running) return; running = true; lastT = 0; requestAnimationFrame(loop); };
  E.stop = () => { running = false; };
  /* render a stage into a still picture (for the menu cards) */
  E.snapshot = (s, w, h, paint) => {
    const pr = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    const saveIn = E.inset; E.inset = { top: 0, bottom: 0 };
    s.goal = s.computeCam(w, h, E.inset); s.cur = { pos: s.goal.pos.clone(), tgt: s.goal.tgt.clone() }; s.update(16); s.updateCamera(1000, w, h, E.inset);
    renderer.render(s.scene, s.camera);
    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x = c2.getContext('2d');
    if (paint) paint(x, w, h); x.drawImage(canvas, 0, 0, w, h);
    const url = c2.toDataURL('image/jpeg', .88);
    E.inset = saveIn; renderer.setPixelRatio(pr); renderer.setSize(W, H, false);
    if (stage) { stage.goal = null; stage.frame({}, true); }
    return url;
  };
  /* raycast from a screen point into the current stage */
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  E.pick = (cx, cy, objs, recursive = true) => {
    if (!stage) return null;
    const r = canvas.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    const hits = ray.intersectObjects(objs, recursive);
    return hits[0] || null;
  };
  E.rayPlane = (cx, cy, y = 0) => { // where the pointer meets the horizontal plane at height y
    if (!stage) return null;
    const r = canvas.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    const p = new T.Vector3(); return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), p) ? p : null;
  };
  E.toScreen = v => { const p = v.clone().project(stage.camera), r = canvas.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; };
})(window);
