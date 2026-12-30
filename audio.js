/* Sound: every effect is synthesised (no files to download), plus a soft lounge music loop. */
(function (global) {
  'use strict';
  let ac = null, master = null, sfxBus = null, musBus = null, verb = null;
  const A = global.AUDIO = { sound: true, music: true };
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = global.AudioContext || global.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(master);
    sfxBus = ac.createGain(); sfxBus.connect(comp); musBus = ac.createGain(); musBus.gain.value = 0; musBus.connect(comp);
    // small room reverb from a noise impulse
    verb = ac.createConvolver(); const len = ac.sampleRate * 1.6, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = buf; const vg = ac.createGain(); vg.gain.value = .22; verb.connect(vg); vg.connect(comp);
  }
  A.init = init;
  const now = () => ac.currentTime;
  function env(g, t, a, peak, d, end = .0001) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); }
  function tone(type, f0, f1, dur, vol, o = {}) {
    const t = now() + (o.delay || 0), osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f0, t); if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, o.a || .005, vol, dur);
    let node = osc; if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
    node.connect(g); g.connect(o.bus || sfxBus); if (o.verb) g.connect(verb);
    osc.start(t); osc.stop(t + (o.a || .005) + dur + .05);
  }
  function noise(dur, vol, o = {}) {
    const t = now() + (o.delay || 0), len = Math.max(1, Math.floor(ac.sampleRate * dur)), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur); f.Q.value = o.q || 1;
    const g = ac.createGain(); env(g, t, o.a || .003, vol, dur);
    s.connect(f); f.connect(g); g.connect(sfxBus); if (o.verb) g.connect(verb); s.start(t); s.stop(t + dur + .05);
  }
  const FX = {
    ui: () => tone('sine', 880, 1320, .07, .12),
    tick: () => tone('triangle', 1500, 1500, .03, .06),
    pop: () => tone('sine', 520, 980, .09, .12),
    /* the Pop-O-Matic: the plastic bubble pressed down, the snap as it springs back, the die rattling on the floor */
    popomatic: () => { tone('triangle', 240, 110, .09, .38, { lp: 1600 }); noise(.06, .4, { f: 1400, q: 1.2 }); tone('square', 1500, 640, .03, .14, { lp: 4200, delay: .085 }); noise(.035, .42, { f: 4400, q: 2.5, delay: .085 });
      for (let i = 0; i < 6; i++) { const d = .16 + i * .062 + i * i * .006; noise(.022, .26 - i * .035, { f: 2800 + (i * 977) % 1300, q: 3, delay: d }); tone('square', 980 - i * 70, 720 - i * 60, .014, .06 - i * .008, { lp: 3200, delay: d }); } },
    tock: () => { tone('sine', 300, 180, .12, .35); noise(.04, .15, { f: 2400, q: 2 }); },
    wood: () => { tone('triangle', 220, 140, .16, .3, { lp: 1600 }); noise(.06, .25, { f: 900, q: 1.5 }); },
    clack: () => { tone('square', 900, 600, .03, .1, { lp: 3000 }); noise(.05, .3, { f: 3000, q: 3 }); tone('sine', 180, 120, .08, .2); },
    slide: () => noise(.25, .07, { f: 1800, f1: 600, q: 4 }),
    lift: () => tone('sine', 400, 700, .12, .08),
    capture: () => { tone('triangle', 660, 330, .35, .15, { verb: true }); tone('sine', 990, 495, .3, .08, { delay: .05 }); },
    claim: () => [523, 659, 784].forEach((f, i) => tone('sine', f, f, .35, .1, { delay: i * .07, verb: true })),
    nope: () => tone('sawtooth', 200, 150, .14, .08, { lp: 900 }),
    whistle: () => tone('sine', 1800, 500, .7, .05),
    boom: () => { noise(.9, .7, { type: 'lowpass', f: 900, f1: 80, q: .7, verb: true }); tone('sine', 90, 35, .7, .6); },
    splash: () => { noise(.6, .35, { f: 2600, f1: 500, q: .8, verb: true }); noise(.25, .2, { f: 5000, q: 1, delay: .05 }); },
    sunk: () => { tone('sawtooth', 220, 55, 1.2, .12, { lp: 700, verb: true }); },
    turn: () => { tone('sine', 784, 784, .12, .1); tone('sine', 1175, 1175, .18, .09, { delay: .09, verb: true }); },
    start: () => [392, 523, 659, 784].forEach((f, i) => tone('triangle', f, f, .22, .12, { delay: i * .08, verb: true })),
    win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, .4, .14, { delay: i * .1, verb: true })); [1047, 1319, 1568].forEach((f, i) => tone('sine', f, f, .8, .07, { delay: .55 + i * .02, verb: true })); },
    lose: () => [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * .98, .35, .1, { delay: i * .16, lp: 1800, verb: true })),
    draw: () => [523, 523, 659].forEach((f, i) => tone('sine', f, f, .25, .1, { delay: i * .12, verb: true })),
    join: () => [659, 988].forEach((f, i) => tone('sine', f, f, .16, .12, { delay: i * .08 })),
  };
  A.sfx = name => { if (!A.sound || !ac || ac.state !== 'running') return; const f = FX[name]; if (f) try { f(); } catch (e) { /* ignore */ } };

  /* ---- music: warm electric-piano chords, a soft bass and a gentle melody, in a slow loop ---- */
  const CH = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]; // Am7 Fmaj7 G7ish Em7
  const MEL = [76, 74, 72, 71, 72, 74, 76, 79, 77, 76, 74, 72, 71, 72, 74, 72];
  let musT = null, step = 0, nextT = 0;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function keys(f, t, dur, vol) {
    for (const [type, mul, v] of [['sine', 1, 1], ['triangle', 2, .18], ['sine', 3, .05]]) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f * mul;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(musBus); g.connect(verb); o.start(t); o.stop(t + dur + .05);
    }
  }
  function schedule() {
    const beat = .62;
    while (nextT < now() + 1.2) {
      const bar = Math.floor(step / 4) % CH.length, b = step % 4, ch = CH[bar];
      if (b === 0) { ch.forEach((m, i) => keys(hz(m), nextT + i * .015, beat * 3.6, .035)); keys(hz(ch[0] - 12), nextT, beat * 2, .06); }
      if (b === 2) keys(hz(ch[0] - 12 + 7), nextT, beat * 1.6, .045);
      const mi = step % MEL.length; if ((step % 8) !== 7 && Math.random() < .7) keys(hz(MEL[mi]), nextT + beat * .5, beat * 1.2, .022);
      nextT += beat; step++;
    }
  }
  A.setMusic = on => {
    A.music = on; if (!ac) return;
    const t = now(); musBus.gain.cancelScheduledValues(t); musBus.gain.setTargetAtTime(on ? .55 : 0, t, .6);
    if (on && !musT) { nextT = now() + .2; musT = setInterval(schedule, 300); schedule(); }
    if (!on && musT) { setTimeout(() => { if (!A.music && musT) { clearInterval(musT); musT = null; } }, 2500); }
  };
  A.duck = on => { if (ac && musBus) musBus.gain.setTargetAtTime(A.music ? (on ? .2 : .55) : 0, now(), .3); };
  A.suspend = () => { if (ac && ac.state === 'running') ac.suspend(); };
  A.resume = () => { if (ac && ac.state === 'suspended') ac.resume(); };
})(window);
