/* Santorini: build white towers with blue domes on an island in the Aegean.
   Base 2-player rules: move one worker (up at most one level), then build next to it.
   Move up onto a level-3 tower to win. If you can't move and build, you lose. */
(function () {
  'use strict';
  const T = THREE, N = 5, NN = 25;
  const STOCK = [22, 18, 14, 18]; // level 1, level 2, level 3, domes
  const COL = [0xffb21e, 0xe8345a], CSS = ['#ffb21e', '#e8345a'];
  const NB = []; for (let i = 0; i < NN; i++) { const x = i % N, y = (i / N) | 0, a = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N) a.push(ny * N + nx); } NB.push(a); }

  /* ---------------- rules ---------------- */
  const rules = {
    init({ first = 0 }) { return { h: Array(NN).fill(0), w: [[-1, -1], [-1, -1]], stock: STOCK.slice(), phase: 'place', first, turn: first, res: null, n: 0 }; },
    turn: s => s.res ? -1 : s.turn,
    occupied: (s, i) => s.w[0].includes(i) || s.w[1].includes(i),
    legalFor(s, seat) {
      const out = [];
      if (s.res) return out;
      if (s.phase === 'place') { for (let i = 0; i < NN; i++) if (!rules.occupied(s, i)) out.push({ t: 'place', i }); return out; }
      for (let k = 0; k < 2; k++) {
        const from = s.w[seat][k];
        for (const to of NB[from]) {
          if (rules.occupied(s, to) || s.h[to] >= 4 || s.h[to] > s.h[from] + 1) continue;
          if (s.h[to] === 3 && s.h[from] < 3) { out.push({ k, to, b: -1 }); continue; } // moving up onto level 3 wins at once
          for (const b of NB[to]) {
            if (b !== from && rules.occupied(s, b)) continue;
            if (s.h[b] >= 4 || s.stock[s.h[b]] <= 0) continue;
            out.push({ k, to, b });
          }
        }
      }
      return out;
    },
    legal: s => rules.legalFor(s, s.turn),
    apply(s, m, seat) {
      s = GN.clone(s); s.n++;
      if (m.t === 'place') {
        const k = s.w[seat][0] < 0 ? 0 : 1; s.w[seat][k] = m.i; s.last = { t: 'place', seat, k, i: m.i };
        if (s.w[seat][1] >= 0) { // this player is done placing: the other places, then play begins with the start player
          if (s.w[1 - seat][1] < 0) s.turn = 1 - seat; else { s.phase = 'play'; s.turn = s.first; }
        }
        if (s.phase === 'play' && !rules.legalFor(s, s.turn).length) s.res = { winners: [1 - s.turn], stuck: true };
        return s;
      }
      const from = s.w[seat][m.k];
      s.w[seat][m.k] = m.to; s.last = { t: 'move', seat, k: m.k, from, to: m.to, b: m.b };
      if (s.h[m.to] === 3 && s.h[from] < 3) { s.res = { winners: [seat], tower: m.to }; return s; }
      s.stock[s.h[m.b]]--; s.h[m.b]++;
      s.turn = 1 - seat;
      if (!rules.legalFor(s, s.turn).length) s.res = { winners: [seat], stuck: true }; // the next player is stuck and loses
      return s;
    },
    result: s => s.res,
  };

  /* ---------------- computer player: negamax with alpha-beta and a time budget ---------------- */
  const LVL = [0, 12, 40, 0, 0], CENTER = [0, 1, 1, 1, 0, 1, 3, 3, 3, 1, 1, 3, 5, 3, 1, 1, 3, 3, 3, 1, 0, 1, 1, 1, 0];
  function gen(h, w, st, p) {
    const out = [], o0 = w[0], o1 = w[1], o2 = w[2], o3 = w[3];
    for (let k = 0; k < 2; k++) {
      const from = w[p * 2 + k], hf = h[from];
      for (const to of NB[from]) {
        if (to === o0 || to === o1 || to === o2 || to === o3) continue;
        const ht = h[to]; if (ht >= 4 || ht > hf + 1) continue;
        if (ht === 3 && hf < 3) { out.push([k, to, -1, 1000]); continue; }
        for (const b of NB[to]) {
          if (b !== from && (b === o0 || b === o1 || b === o2 || b === o3)) continue;
          const hb = h[b]; if (hb >= 4 || st[hb] <= 0) continue;
          out.push([k, to, b, ht * 4 + (ht > hf ? 3 : 0)]);
        }
      }
    }
    return out;
  }
  function side(h, w, p) {
    let v = 0;
    for (let k = 0; k < 2; k++) {
      const c = w[p * 2 + k], hc = h[c]; v += LVL[hc] + CENTER[c];
      for (const n of NB[c]) { const hn = h[n]; if (hn < 4 && hn <= hc + 1) { v += hn * 2; if (hc === 2 && hn === 3) v += 45; } }
    }
    return v;
  }
  function search(h, w, st, p, depth, alpha, beta, ply, clock) {
    if ((++clock.n & 1023) === 0 && performance.now() > clock.end) clock.out = true;
    if (clock.out) return 0;
    const ms = gen(h, w, st, p);
    if (!ms.length) return -100000 + ply; // stuck: lose
    for (const m of ms) if (m[2] < 0) return 100000 - ply; // can step up onto level 3
    if (depth === 0) return side(h, w, p) - side(h, w, 1 - p) * 1.1;
    ms.sort((a, b) => b[3] - a[3]);
    let best = -1e9;
    for (const [k, to, b] of ms) {
      const wi = p * 2 + k, from = w[wi]; w[wi] = to; st[h[b]]--; h[b]++;
      const v = -search(h, w, st, 1 - p, depth - 1, -beta, -alpha, ply + 1, clock);
      h[b]--; st[h[b]]++; w[wi] = from;
      if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
    }
    return best;
  }
  function ai(s, seat, level, rnd = Math.random) {
    if (s.phase === 'place') { // near the middle, not on top of anyone
      const free = rules.legalFor(s, seat).map(m => m.i);
      const good = free.filter(i => CENTER[i] >= (level === 'easy' ? 1 : 3));
      return { t: 'place', i: GN.pick(good.length ? good : free, rnd) };
    }
    const h = Int8Array.from(s.h), w = Int8Array.from([...s.w[0], ...s.w[1]]), st = Int8Array.from(s.stock);
    const root = gen(h, w, st, seat); if (!root.length) return null;
    const win = root.find(m => m[2] < 0); if (win && (level !== 'easy' || rnd() < .8)) return { k: win[0], to: win[1], b: -1 };
    if (level === 'easy' && rnd() < .45) { const m = GN.pick(root, rnd); return { k: m[0], to: m[1], b: m[2] }; }
    const maxD = level === 'easy' ? 1 : level === 'normal' ? 2 : 6, clock = { n: 0, out: false, end: performance.now() + (level === 'hard' ? 1100 : 450) };
    root.sort((a, b) => b[3] - a[3]);
    let best = root[0];
    for (let d = 1; d <= maxD; d++) {
      let bv = -1e9, bm = null; const scored = [];
      for (const m of root) {
        const [k, to, b] = m, wi = seat * 2 + k, from = w[wi]; w[wi] = to; st[h[b]]--; h[b]++;
        const v = -search(h, w, st, 1 - seat, d - 1, -1e9, 1e9, 1, clock) + rnd() * (level === 'hard' ? .3 : 4);
        h[b]--; st[h[b]]++; w[wi] = from;
        if (clock.out) break;
        scored.push([v, m]); if (v > bv) { bv = v; bm = m; }
      }
      if (clock.out) break;
      best = bm; root.sort((a, b) => (scored.find(x => x[1] === b) || [0])[0] - (scored.find(x => x[1] === a) || [0])[0]);
      if (bv > 50000) break;
    }
    return { k: best[0], to: best[1], b: best[2] };
  }

  /* ---------------- 3D: a whitewashed island on the sea ---------------- */
  const S = 1.02, BASE = .46, LH = [.5, .42, .34]; // block heights for levels 1..3
  const cpos = i => new T.Vector3(((i % N) - 2) * S, 0, (((i / N) | 0) - 2) * S);
  const topY = h => BASE + LH.slice(0, Math.min(h, 3)).reduce((a, b) => a + b, 0);
  const WAVE = 'float wv(vec2 p,float t){return sin(p.x*.55+t*.8)*.05+sin(p.y*.7-t*1.05)*.04+sin((p.x+p.y)*1.2+t*1.6)*.02;}';
  function sea(lite) {
    const seg = lite ? 60 : 150, g = new T.PlaneGeometry(40, 30, seg, Math.round(seg * .75)); g.rotateX(-Math.PI / 2);
    const m = new T.ShaderMaterial({
      transparent: true, toneMapped: false,
      uniforms: { time: { value: 0 }, deep: { value: new T.Color('#0a4f86') }, shallow: { value: new T.Color('#21b3d6') }, sky: { value: new T.Color('#bfe9ff') }, sun: { value: new T.Vector3(-.4, .8, .45).normalize() } },
      vertexShader: WAVE + `uniform float time; varying vec3 vW; varying vec3 vN; varying float vH;
        void main(){ vec3 p = position; float h = wv(p.xz,time); p.y += h; vH = h; float e=.08;
          vN = normalize(vec3(-(wv(p.xz+vec2(e,0.),time)-h)/e, 1., -(wv(p.xz+vec2(0.,e),time)-h)/e));
          vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 deep,shallow,sky,sun; varying vec3 vW; varying vec3 vN; varying float vH;
        void main(){ vec3 V = normalize(cameraPosition - vW); float fr = pow(1.-max(dot(vN,V),0.),3.);
          float shore = 1. - smoothstep(4.2, 7.5, length(vW.xz));          // turquoise shallows around the island
          vec3 c = mix(deep, shallow, clamp(shore*.85 + smoothstep(-.05,.08,vH)*.25, 0., 1.));
          c = mix(c, sky, fr*.5);
          vec3 R = reflect(-sun, vN); c += pow(max(dot(R,V),0.),140.)*1.4 + smoothstep(5.6,4.9,length(vW.xz))*smoothstep(4.3,4.9,length(vW.xz))*.08;
          float a = 1. - smoothstep(.62, 1., length(vW.xz*vec2(.06,.085)));
          gl_FragColor = vec4(c, a); }`,
    });
    const mesh = new T.Mesh(g, m); mesh.position.y = -.55; return mesh;
  }
  let geos = null;
  function G() {
    if (geos) return geos;
    const lvl = [E.roundedBox(.92, LH[0], .92, .08, .035, 3), E.roundedBox(.78, LH[1], .78, .07, .03, 3), E.roundedBox(.62, LH[2], .62, .06, .03, 3)];
    lvl.forEach(g => g.userData.shared = true);
    const dome = new T.SphereGeometry(.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); dome.userData.shared = true;
    const win = new T.BoxGeometry(.14, .2, .02); win.userData.shared = true;
    // a worker: a smooth pawn turned on a lathe, with a round head
    const prof = [[0, 0], [.2, 0], [.21, .03], [.19, .07], [.12, .12], [.09, .3], [.12, .36], [.12, .38], [0, .38]].map(([x, y]) => new T.Vector2(x, y));
    const body = new T.LatheGeometry(prof, 40); body.computeVertexNormals(); body.userData.shared = true;
    const head = new T.SphereGeometry(.105, 28, 20); head.userData.shared = true;
    return (geos = { lvl, dome, win, body, head });
  }
  const whiteM = () => E.mat.plastic(0xfbfaf6, { roughness: .4, clearcoat: .6, clearcoatRoughness: .25 });
  const blueM = () => E.mat.plastic(0x1f5fd6, { roughness: .2, clearcoat: 1 });
  function block(level) { // level 1..3 block, or 4 = dome
    const g = G();
    if (level === 4) { const m = new T.Mesh(g.dome, blueM()); return m; }
    const m = new T.Mesh(g.lvl[level - 1], whiteM());
    // little dark-blue windows on the sides of the lower floors
    if (level < 3) { const wm = E.mat.plastic(0x274a8c, { roughness: .4 }); const half = (level === 1 ? .92 : .78) / 2 + .006, y = LH[level - 1] * .55; for (const [x, z, r] of [[0, half, 0], [0, -half, 0], [half, 0, Math.PI / 2], [-half, 0, Math.PI / 2]]) { const w = new T.Mesh(g.win, wm); w.position.set(x, y, z); w.rotation.y = r; m.add(w); } }
    return m;
  }
  function worker(seat) {
    const g = G(), grp = new T.Group(), mat = E.mat.plastic(COL[seat], { roughness: .22, emissive: COL[seat], emissiveIntensity: 0 });
    const b = new T.Mesh(g.body, mat), hd = new T.Mesh(g.head, mat); hd.position.y = .47; grp.add(b, hd); grp.userData.mat = mat;
    return grp;
  }

  class View extends GN.BaseView {
    build() {
      const lite = E.quality === 'lite';
      const st = this.stage = new E.Stage({ elev: 40, size: [5.9, 1.5, 5.9], target: [0, -.1, 0], floor: false, shadowSize: 5, key: 2.5, keyPos: [-5, 11, 6], hemi: .45, sway: .8 });
      this.water = sea(lite); st.root.add(this.water);
      // the island: sandy cliffs, a band of grass and a paved stone top
      const rock = E.tex.speckle('rock', '#d6b98f', '#9c7a52', '#f1dcb8', 17, 256);
      const cliff = new T.Mesh(E.roundedBox(6.4, 1.2, 6.4, 1.3, .25, 4), E.mat.wood(rock, 0xffffff, { roughness: .9, clearcoat: 0 }));
      cliff.position.y = -1.0; st.add(cliff);
      const grass = new T.Mesh(E.roundedBox(6.05, .22, 6.05, 1.1, .08, 4), E.mat.matte(0x5f9a45, { roughness: .9 }));
      grass.position.y = .17; st.add(grass, { cast: false });
      const paveM = E.mat.wood(E.tex.speckle('pave', '#d8c09a', '#a88a62', '#eedcbc', 23, 256), 0xffffff, { roughness: .6, clearcoat: .2 });
      const tileG = E.roundedBox(.96, .1, .96, .1, .035, 3);
      this.hits = [];
      for (let i = 0; i < NN; i++) {
        const p = cpos(i); const t = new T.Mesh(tileG, paveM); t.position.set(p.x, .36, p.z); st.add(t, { cast: false }); t.userData.cell = i; this.hits.push(t);
      }
      // a few olive trees and a windmill-white chapel corner for charm
      const trunkM = E.mat.matte(0x6b4a2c), leafM = E.mat.matte(0x6f9b4a, { roughness: .8 });
      for (const [x, z, s] of [[-2.85, 2.6, 1], [2.75, -2.75, .8], [2.9, 2.5, .9]]) { const tr = new T.Mesh(new T.CylinderGeometry(.05, .07, .4, 8), trunkM); tr.position.set(x, .45, z); st.add(tr); const lf = new T.Mesh(new T.IcosahedronGeometry(.32 * s, 1), leafM); lf.position.set(x, .78, z); lf.scale.y = .8; st.add(lf); }
      this.blocks = Array.from({ length: NN }, () => []); this.workers = [[null, null], [null, null]];
      this.pads = new T.Group(); st.root.add(this.pads);
      this.selRing = GN.cursorRing(.4, 0xfff27a); this.selRing.visible = false; st.root.add(this.selRing);
      this.sel = -1; this.step = 'pick'; this.cursorOn = false; this.hk = -1;
      st.onUpdate(() => {
        this.water.material.uniforms.time.value = E.time / 1000; this.selRing.userData.tick();
        for (const m of this.pads.children) m.material.opacity = m.userData.o * (.75 + Math.sin(E.time * .007) * .25);
      });
      return st;
    }
    /* ---- drawing the board from the game state ---- */
    putBlocks(i, h) {
      const stack = this.blocks[i];
      while (stack.length > h) this.stage.root.remove(stack.pop());
      while (stack.length < h) { const lv = stack.length + 1, m = block(lv), p = cpos(i); m.position.set(p.x, topY(lv - 1), p.z); this.stage.add(m); stack.push(m); }
    }
    placeWorker(seat, k, i) {
      let g = this.workers[seat][k];
      if (!g) { g = worker(seat); this.stage.add(g); this.workers[seat][k] = g; }
      if (i < 0) { g.visible = false; return g; }
      const p = cpos(i); g.visible = true; g.position.set(p.x, topY(this.state.h[i]), p.z); return g;
    }
    async hop(g, i, h) { // worker jumps in an arc to cell i at height h
      const p = cpos(i), y1 = topY(h), from = g.position.clone(), o = { k: 0 };
      this.ctx.sfx('lift');
      await E.tween(o, { k: 1 }, { dur: 420, ease: 'inOutCubic', onUpdate: () => { g.position.lerpVectors(from, new T.Vector3(p.x, y1, p.z), o.k); g.position.y = E.lerp(from.y, y1, o.k) + Math.sin(o.k * Math.PI) * .55; } });
      g.scale.set(1.12, .85, 1.12); E.tween(g.scale, { x: 1, y: 1, z: 1 }, { dur: 260, ease: 'outElastic' });
      this.ctx.sfx('tock');
    }
    async buildAt(i, h) { // drop the new piece onto cell i (h = new height)
      const m = block(h), p = cpos(i); m.position.set(p.x, topY(h - 1), p.z); this.stage.add(m); this.blocks[i].push(m);
      this.ctx.sfx(h === 4 ? 'pop' : 'wood');
      await GN.dropIn(m, { height: 1.6, dur: 420, onLand: () => { this.ctx.buzz(10); this.stage.smoke.emit({ pos: new T.Vector3(p.x, topY(h - 1) + .02, p.z), count: 14, color: 0xffffff, color2: 0xe7ddc8, speed: 1.4, size: .32, life: 700, gravity: .3, spread: .5, grow: 1 }); } });
    }
    async sync(state, ev) {
      const fresh = !this.state || !ev, prev = this.state; this.state = state;
      this.clearPads();
      if (fresh || !state.last) {
        for (let i = 0; i < NN; i++) this.putBlocks(i, state.h[i]);
        for (const s of [0, 1]) for (const k of [0, 1]) this.placeWorker(s, k, state.w[s][k]);
      } else {
        const L = state.last;
        if (L.t === 'place') { const g = this.placeWorker(L.seat, L.k, L.i); GN.dropIn(g, { height: 1.4, dur: 380 }); this.ctx.sfx('tock'); await E.wait(380); }
        else {
          const g = this.workers[L.seat][L.k];
          if (!this.premoved) await this.hop(g, L.to, state.h[L.to] - (L.b === L.to ? 1 : 0));
          this.premoved = false;
          if (L.b >= 0) await this.buildAt(L.b, state.h[L.b]);
          void prev;
        }
      }
      this.sel = -1; this.step = 'pick'; this.selRing.visible = false; this.syncHud();
    }
    /* ---- choosing a move: pick a worker, a space to move to, then where to build ---- */
    setTurn(seat) { this.my = seat; this.sel = -1; this.step = 'pick'; this.hk = -1; this.showPads(); this.syncHud(); }
    legal() { return this.my == null || !this.state ? [] : rules.legalFor(this.state, this.my); }
    clearPads() { while (this.pads.children.length) this.pads.remove(this.pads.children[0]); }
    pad(i, color, h = null, o = .55) {
      // a tinted square with a bright frame: easy to see on white towers and on paving
      const m = new T.Mesh(new T.PlaneGeometry(.7, .7), new T.MeshBasicMaterial({ color: E.col(color), transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2;
      const fr = new T.Mesh(new T.RingGeometry(.4, .47, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: E.col(color), transparent: true, opacity: .95, depthWrite: false, toneMapped: false })); fr.rotation.z = 0; fr.scale.set(1.06, 1.06, 1); m.add(fr);
      const p = cpos(i); m.position.set(p.x, topY(h == null ? this.state.h[i] : h) + .014, p.z); m.userData.o = o; m.renderOrder = 8; fr.renderOrder = 9; this.pads.add(m);
    }
    showPads() {
      this.clearPads(); this.selRing.visible = false;
      if (this.my == null || !this.state || this.state.res) return;
      const lg = this.legal();
      if (this.state.phase === 'place') { lg.forEach(m => this.pad(m.i, 0xffb800, 0, .3)); if (this.cursorOn && this.hk >= 0) this.pad(lg[this.hk].i, 0xffb800, 0, .8); return; }
      if (this.step === 'pick') {
        for (const k of [0, 1]) if (lg.some(m => m.k === k)) { const i = this.state.w[this.my][k]; this.pad(i, 0xffb800, null, .45); }
        if (this.cursorOn && this.hk >= 0) this.markSel(this.hkMoves()[this.hk]);
        return;
      }
      const from = this.state.w[this.my][this.sel];
      this.selRing.visible = true; const p = cpos(this.step === 'move' ? from : this.moved.to); this.selRing.position.set(p.x, topY(this.state.h[this.step === 'move' ? from : this.moved.to]) + .02, p.z);
      if (this.step === 'move') { const tos = [...new Set(lg.filter(m => m.k === this.sel).map(m => m.to))]; tos.forEach(to => { const win = this.state.h[to] === 3 && this.state.h[from] < 3; this.pad(to, win ? 0xffb800 : 0x14b85a, null, win ? .85 : .5); }); }
      if (this.step === 'build') lg.filter(m => m.k === this.sel && m.to === this.moved.to).forEach(m => this.pad(m.b, this.state.h[m.b] === 3 ? 0x1d4fd6 : 0x2f7cf6, null, .55));
    }
    markSel(m) { if (!m) return; const p = cpos(m.to); this.pad(m.to, 0x14b85a, null, .9); if (m.b >= 0) this.pad(m.b, 0x2f7cf6, null, .9); void p; }
    hkMoves() { return this.legal(); }
    syncHud() {
      if (!this.ctx.hud) return;
      if (!this.hudEl) {
        this.hudEl = document.createElement('div'); this.hudEl.className = 'picker santo'; this.ctx.hud.appendChild(this.hudEl);
        this.hudEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.act === 'undo') this.undo(); });
      }
      const s = this.state, t = this.ctx.t;
      if (this.my == null || !s || s.res) { this.hudEl.hidden = true; return; }
      this.hudEl.hidden = false;
      const note = s.phase === 'place' ? t('stPlace') : this.step === 'pick' ? t('stPick') : this.step === 'move' ? t('stMove') : t('stBuild');
      this.hudEl.innerHTML = `<p class="hud-note">${note}</p>${this.step === 'build' ? `<div class="tray-act"><button class="ta" data-act="undo">${t('stUndo')}</button></div>` : ''}`;
    }
    async undo() {
      if (this.step !== 'build' || this.busyAnim) return;
      this.busyAnim = true; const g = this.workers[this.my][this.sel], from = this.state.w[this.my][this.sel];
      this.clearPads(); await this.hop(g, from, this.state.h[from]); this.busyAnim = false;
      this.step = 'move'; this.showPads(); this.syncHud();
    }
    async choose(i) { // the player tapped cell i
      const s = this.state, lg = this.legal(); if (this.my == null || this.busyAnim || !lg.length) return;
      if (s.phase === 'place') { if (lg.some(m => m.i === i)) this.ctx.onMove({ t: 'place', i }); return; }
      const mine = s.w[this.my].indexOf(i);
      if (this.step !== 'build' && mine >= 0 && lg.some(m => m.k === mine)) { this.sel = mine; this.step = 'move'; this.ctx.sfx('tick'); this.showPads(); this.syncHud(); this.ctx.event && this.ctx.event('pick'); return; }
      if (this.step === 'move') {
        const opts = lg.filter(m => m.k === this.sel && m.to === i);
        if (!opts.length) { this.ctx.sfx('nope'); return; }
        if (opts[0].b < 0) { this.ctx.onMove(opts[0]); return; } // a winning climb needs no build
        this.busyAnim = true; this.clearPads(); this.moved = { to: i };
        await this.hop(this.workers[this.my][this.sel], i, s.h[i]); this.busyAnim = false;
        this.step = 'build'; this.showPads(); this.syncHud(); this.ctx.event && this.ctx.event('moved'); return;
      }
      if (this.step === 'build') {
        const m = lg.find(x => x.k === this.sel && x.to === this.moved.to && x.b === i);
        if (!m) { this.ctx.sfx('nope'); return; }
        this.premoved = true; this.clearPads(); this.selRing.visible = false; this.ctx.onMove(m);
      }
    }
    cellAt(x, y) {
      const h = E.pick(x, y, [...this.hits, ...this.blocks.flat(), ...this.workers.flat().filter(Boolean)]);
      if (!h) return -1;
      let o = h.object; while (o && o.userData.cell == null && o.parent) { if (this.workers.flat().includes(o)) break; o = o.parent; }
      if (o && o.userData.cell != null) return o.userData.cell;
      // a block or a worker: find which cell it stands on
      const p = h.object.getWorldPosition(new T.Vector3()); const c = Math.round(p.x / S + 2), r = Math.round(p.z / S + 2);
      return c >= 0 && r >= 0 && c < N && r < N ? r * N + c : -1;
    }
    pointer(type, x, y) { if (type === 'tap') { this.cursorOn = false; const i = this.cellAt(x, y); if (i >= 0) this.choose(i); } }
    /* r1 wheel and keyboard: step through every complete move, press to play it */
    hwCycle(d) {
      const lg = this.legal(); if (!lg.length || this.busyAnim) return;
      if (this.step === 'build') return; // finish with taps once a worker has moved
      this.cursorOn = true; this.step = 'pick'; this.hk = ((this.hk < 0 ? -1 : this.hk) + d + lg.length) % lg.length;
      this.ctx.sfx('tick'); this.showPads(); if (this.state.phase === 'play') this.ctx.event && this.ctx.event('cycle'); 
    }
    hwArrow(dx, dy) { this.hwCycle(dx + dy >= 0 ? 1 : -1); }
    hwOk() { const lg = this.legal(); if (!this.cursorOn || this.hk < 0) return this.hwCycle(1); const m = lg[this.hk]; if (m) { this.hk = -1; this.cursorOn = false; this.ctx.onMove(m); } }
    hwBack() { if (this.step === 'build') { this.undo(); return true; } if (this.step === 'move') { this.step = 'pick'; this.sel = -1; this.showPads(); this.syncHud(); return true; } return false; }
    win(res) {
      if (!res || res.draw) return;
      const seat = res.winners[0];
      for (const g of this.workers[seat]) if (g) { GN.hop(g, 0, .6); GN.setTint(g, COL[seat], .4); }
      if (res.tower != null) { const p = cpos(res.tower); this.stage.particles.emit({ pos: new T.Vector3(p.x, topY(3) + .6, p.z), count: 80, color: 0xffe27a, color2: 0xffffff, speed: 5, size: .2, life: 1300, gravity: -2 }); }
    }
    demo() {
      let s = rules.init({ first: 0 });
      s.h = [0, 1, 0, 0, 0, 1, 2, 1, 0, 4, 0, 3, 2, 1, 0, 0, 1, 4, 2, 0, 0, 0, 1, 0, 1];
      s.w = [[6, 13], [7, 18]]; s.phase = 'play';
      this.sync(s, null);
    }
  }
  GN.register({
    id: 'santorini', min: 2, max: 2, soloMax: 1, theme: 'santorini',
    seatColor: (s, seat) => CSS[seat],
    myStatus: s => s.phase === 'place' ? 'stPlaceS' : 'yourTurn',
    hero: () => { const g = new T.Group(); [1, 2, 3].forEach(l => { const b = block(l); b.position.y = topY(l - 1) - BASE; g.add(b); }); const d = block(4); d.position.y = topY(3) - BASE; g.add(d); const w = worker(0); w.position.set(.75, 0, .3); g.add(w); return [g]; },
    ...rules, ai, View,
  });
})();
