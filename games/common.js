/* Shared pieces for every game: registry, base view, animation helpers. */
(function (global) {
  'use strict';
  const T = THREE;
  global.GAMES = {};
  global.GAME_ORDER = [];
  const GN = global.GN = {};

  /* a game can belong to a family (Mahjong's versions): only the family's first game gets a menu card; the rest are its versions */
  GN.FAM = {};
  GN.register = g => { GAMES[g.id] = g; if (g.family && g.family !== g.id) { (GN.FAM[g.family] = GN.FAM[g.family] || [g.family]).push(g.id); return; } GAME_ORDER.push(g.id); if (g.family) GN.FAM[g.id] = GN.FAM[g.id] || [g.id]; };
  GN.clone = o => JSON.parse(JSON.stringify(o));
  GN.shuffle = (a, r = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  GN.pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

  /* drop a piece in from above with a soft bounce and a little squash */
  GN.dropIn = async (obj, o = {}) => {
    const y1 = obj.position.y, y0 = y1 + (o.height ?? 2.6), dur = o.dur ?? 520;
    obj.position.y = y0; obj.visible = true;
    const sx = obj.scale.x, sy = obj.scale.y, sz = obj.scale.z;
    if (o.spin) obj.rotation.y += o.spin;
    E.tween(obj.rotation, { y: obj.rotation.y - (o.spin || 0) }, { dur: dur * .9, ease: 'outCubic' });
    await E.tween(obj.position, { y: y1 }, { dur, ease: 'outBounce' });
    if (o.onLand) o.onLand();
    obj.scale.set(sx * 1.12, sy * .82, sz * 1.12);
    await E.tween(obj.scale, { x: sx, y: sy, z: sz }, { dur: 260, ease: 'outElastic' });
  };
  GN.popIn = async (obj, dur = 360) => { const s = obj.scale.x || 1; obj.scale.setScalar(.001); obj.visible = true; await E.tween(obj.scale, { x: s, y: s, z: s }, { dur, ease: 'outBack' }); };
  GN.popOut = async (obj, dur = 260) => { await E.tween(obj.scale, { x: .001, y: .001, z: .001 }, { dur, ease: 'inCubic' }); obj.visible = false; };
  /* a happy hop used to celebrate winning pieces */
  GN.hop = (obj, delay = 0, h = .55) => {
    const y = obj.position.y;
    E.tween(obj.position, { y: y + h }, { dur: 220, delay, ease: 'outCubic' }).then(() => E.tween(obj.position, { y }, { dur: 420, ease: 'outBounce' }));
    E.tween(obj.rotation, { y: obj.rotation.y + Math.PI * 2 }, { dur: 640, delay, ease: 'inOutCubic' });
  };
  /* glowing beam between two points (win lines) */
  GN.beam = (stage, a, b, color, r = .09) => {
    const g = new T.Group(), len = a.distanceTo(b);
    const core = new T.Mesh(new T.CylinderGeometry(r * .45, r * .45, len, 16, 1, true), E.mat.glow(0xffffff, .95));
    const halo = new T.Mesh(new T.CylinderGeometry(r * 1.6, r * 1.6, len, 20, 1, true), E.mat.glow(color, .45));
    const halo2 = new T.Mesh(new T.CylinderGeometry(r * 3.2, r * 3.2, len, 20, 1, true), E.mat.glow(color, .16));
    for (const m of [core, halo, halo2]) { m.renderOrder = 15; g.add(m); }
    const mid = a.clone().add(b).multiplyScalar(.5); g.position.copy(mid);
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.scale.set(1, .001, 1);
    stage.root.add(g);
    E.tween(g.scale, { y: 1 }, { dur: 520, ease: 'outCubic' });
    const off = stage.onUpdate(() => { const p = .75 + Math.sin(E.time * .008) * .25; halo.material.opacity = .45 * p; halo2.material.opacity = .16 * p; });
    g.userData.dispose = () => { off(); stage.root.remove(g); };
    return g;
  };
  /* soft circular contact shadow */
  GN.blob = (w, d, opacity = .5, y = .003) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: E.tex.blob(), transparent: true, opacity, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 1; m.userData.shadow = false; return m;
  };
  GN.softRect = (w, d, opacity = .55, y = .002) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: E.tex.softRect(), transparent: true, opacity, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 1; return m;
  };
  /* make every material in a group see-through (for "ghost" previews) */
  GN.ghostify = (obj, opacity = .45, tint = null) => {
    obj.traverse(m => {
      if (!m.isMesh) return;
      const src = m.material; m.material = src.clone(); m.material.transparent = true; m.material.opacity = opacity; m.material.depthWrite = false;
      if (tint) { m.material.emissive = E.col(tint); m.material.emissiveIntensity = .35; }
      m.castShadow = false; m.renderOrder = 5;
    });
    return obj;
  };
  GN.setTint = (obj, color, k) => obj.traverse(m => { if (m.isMesh && m.material.emissive) { m.material.emissive.copy(E.col(color)); m.material.emissiveIntensity = k; } });
  GN.disposeTree = obj => obj.traverse(m => { if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); });

  /* selection ring shown under the keyboard / r1 cursor */
  GN.cursorRing = (radius = .55, color = 0xffe066) => {
    const g = new T.Group();
    const ring = new T.Mesh(new T.RingGeometry(radius * .86, radius, 48), E.mat.glow(color, .9));
    ring.rotation.x = -Math.PI / 2; g.add(ring);
    const soft = new T.Mesh(new T.RingGeometry(radius * .6, radius * 1.25, 48), E.mat.glow(color, .25));
    soft.rotation.x = -Math.PI / 2; g.add(soft);
    g.userData.tick = () => { const p = 1 + Math.sin(E.time * .007) * .06; g.scale.set(p, 1, p); };
    g.renderOrder = 12; return g;
  };

  /* ------------ base view ------------ */
  class BaseView {
    constructor(game, ctx) { this.game = game; this.ctx = ctx; this.stage = null; this.state = null; this.my = null; this.cursor = 0; this.cursorOn = false; this.busy = false; this.hudEl = null; }
    /* ctx: { onMove(move), seatColor(seat), isLocal(seat), sfx(name), buzz(p), t(key) } */
    build() {}
    async sync(state, ev) { this.state = state; }
    setTurn(seat) { this.my = seat; } // seat = local player whose turn it is, or null
    pointer(type, x, y, e) {}
    hwCycle(d) {}
    hwArrow(dx, dy) { this.hwCycle(dx + dy); }
    hwOk() {}
    hwKey(k) { return false; }
    win(result) {}
    demo() {}
    resize() {}
    // a thumbnail being drawn mustn't stop the game's animations
    dispose() { if (this.stage) { if (!E.getStage || E.getStage() === this.stage) E.cancelTweens(); this.stage.dispose(); } if (this.hudEl) this.hudEl.remove(); }
  }
  GN.BaseView = BaseView;

  /* lines of a 3x3 grid */
  GN.LINES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
})(window);
