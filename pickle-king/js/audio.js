'use strict';
/* ===================== audio: tiny synth, generated soundtrack, sfx ===================== */
const AX = { ctx: null, music: true, sfx: true };
(function () { try { const s = JSON.parse(localStorage.getItem('pkr2') || '{}'); if (s.music === false) AX.music = false; if (s.sfx === false) AX.sfx = false; } catch (e) {} })();

function audioInit() {
  try {
    if (AX.ctx) { if (AX.ctx.state !== 'running') AX.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = new AC(); AX.ctx = c;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; comp.connect(c.destination);
    AX.master = c.createGain(); AX.master.gain.value = 0.85; AX.master.connect(comp);
    const len = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    AX.rev = c.createConvolver(); AX.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = 0.42; AX.rev.connect(rg); rg.connect(AX.master);
    AX.mus = c.createGain(); AX.mus.connect(AX.master);
    AX.fx = c.createGain(); AX.fx.connect(AX.master);
    AX.musRev = c.createGain(); AX.musRev.gain.value = 0.5; AX.musRev.connect(AX.rev); AX.mus.connect(AX.musRev);
    AX.fxRev = c.createGain(); AX.fxRev.gain.value = 0.3; AX.fxRev.connect(AX.rev);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; AX.noise = nb;
    const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
    audioApply();
  } catch (e) {}
}
function audioApply() { if (!AX.ctx) return; AX.mus.gain.value = AX.music && !AX.muted ? 0.5 : 0; AX.fx.gain.value = AX.sfx && !AX.muted ? 1 : 0; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function vo(o) {
  const c = AX.ctx; if (!c) return;
  const t = o.t != null ? o.t : c.currentTime + (o.at || 0), d = o.d || 0.2, v = o.v == null ? 0.2 : o.v, a = o.a || 0.004;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
  if (o.sus) { g.gain.setValueAtTime(v, t + Math.max(a, d - (o.rel || 0.3))); g.gain.linearRampToValueAtTime(0.0001, t + d); }
  else g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let out = g;
  if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + d); f.Q.value = o.q || 0.7; g.connect(f); out = f; }
  const dest = o.dest || AX.fx; out.connect(dest); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; out.connect(r); r.connect(dest === AX.mus ? AX.musRev : AX.fxRev); }
  for (const p of (o.parts || [[1, 1]])) {
    const os = c.createOscillator(); os.type = p[2] || o.w || 'sine';
    os.frequency.setValueAtTime(o.f * p[0], t); if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2 * p[0]), t + (o.gl || d));
    if (o.det) os.detune.value = (p[3] || 0) * o.det;
    let src = os;
    if (p[1] !== 1) { const pg = c.createGain(); pg.gain.value = p[1]; os.connect(pg); src = pg; }
    src.connect(g); os.start(t); os.stop(t + d + 0.05);
  }
}
function nz(o) {
  const c = AX.ctx; if (!c) return;
  const t = o.t != null ? o.t : c.currentTime + (o.at || 0), d = o.d || 0.1, v = o.v || 0.1;
  const s = c.createBufferSource(); s.buffer = AX.noise;
  const f = c.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1500, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d); f.Q.value = o.q || 1;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(o.dest || AX.fx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(AX.fxRev); }
  s.start(t, Math.random() * 0.6); s.stop(t + d + 0.05);
}
const BELL = [[1, 1], [2.76, 0.35], [5.4, 0.12]];
/* tiny formant "voice": a buzzy source through vowel-shaped band filters, with a pitch contour */
const VOW = { u: [300, 870, 2240], o: [450, 800, 2830], a: [730, 1090, 2440], e: [530, 1840, 2480], i: [280, 2250, 2890], er: [490, 1350, 1690], m: [260, 1000, 2200] };
function voice(o) {
  const c = AX.ctx; if (!c) return;
  const t = c.currentTime + (o.at || 0), d = o.d || 0.25, v = o.v == null ? 0.22 : o.v;
  const f0 = VOW[o.v0 || 'a'], f1 = VOW[o.v1 || o.v0 || 'a'];
  const src = c.createOscillator(); src.type = o.w || 'sawtooth';
  src.frequency.setValueAtTime(o.p, t); if (o.p2) src.frequency.exponentialRampToValueAtTime(o.p2, t + d * (o.pg || 1));
  if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vibR || 6; lg.gain.value = o.vib; l.connect(lg); lg.connect(src.frequency); l.start(t); l.stop(t + d + 0.05); }
  const env = c.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(v, t + (o.a || 0.015));
  env.gain.setValueAtTime(v, t + d * (o.hold || 0.5)); env.gain.exponentialRampToValueAtTime(0.0001, t + d);
  const mix = c.createGain(); mix.gain.value = 3.2 * (o.gain || 1);
  [0, 1, 2].forEach(i => {
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = [5, 8, 10][i];
    bp.frequency.setValueAtTime(f0[i] * (o.fs || 1), t); bp.frequency.linearRampToValueAtTime(f1[i] * (o.fs || 1), t + d * (o.vg || 0.8));
    const g = c.createGain(); g.gain.value = [1, 0.55, 0.22][i]; src.connect(bp); bp.connect(g); g.connect(mix);
  });
  if (o.am) { const l = c.createOscillator(), lg = c.createGain(), am = c.createGain(); am.gain.value = 0.6; l.frequency.value = o.am; lg.gain.value = 0.4; l.connect(lg); lg.connect(am.gain); mix.connect(am); am.connect(env); l.start(t); l.stop(t + d + 0.05); }
  else mix.connect(env);
  env.connect(AX.fx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; env.connect(r); r.connect(AX.fxRev); }
  src.start(t); src.stop(t + d + 0.05);
  if (o.breath) nz({ type: 'bandpass', f: 1600, d: 0.08, v: o.breath, at: o.at, q: 0.7 });
}
const VOICES = {
  // Pip
  oof: () => voice({ p: 270, p2: 150, d: 0.26, v0: 'o', v1: 'u', breath: 0.05 }),
  umf: () => voice({ p: 220, p2: 160, d: 0.14, v0: 'u', v1: 'm', v: 0.12 }),
  splat: () => { voice({ p: 230, p2: 95, d: 0.42, v0: 'o', v1: 'u', v: 0.3, breath: 0.08 }); nz({ type: 'highpass', f: 2600, d: 0.12, v: 0.03, at: 0.3 }); },
  ow: () => voice({ p: 380, p2: 250, d: 0.3, v0: 'a', v1: 'u', vg: 0.9 }),
  yow: () => { voice({ p: 300, p2: 520, d: 0.1, v0: 'i', v1: 'a', pg: 1 }); voice({ p: 520, p2: 300, d: 0.32, v0: 'a', v1: 'u', at: 0.08 }); },
  glub: () => { [0, 0.16].forEach((at, i) => voice({ p: 210 - i * 40, p2: 120, d: 0.13, v0: 'u', v1: 'u', at, fs: 0.8 })); nz({ type: 'lowpass', f: 900, d: 0.3, v: 0.12, at: 0.05 }); },
  brr: () => voice({ p: 240, p2: 210, d: 0.45, v0: 'er', v1: 'er', am: 30, v: 0.2 }),
  wah: () => voice({ p: 480, p2: 160, d: 0.9, v0: 'a', v1: 'o', rev: 0.6, hold: 0.7, v: 0.16 }),
  hup: () => voice({ p: 300, p2: 400, d: 0.1, v0: 'a', v1: 'u', v: 0.1 }),
  yay: () => voice({ p: 380, p2: 520, d: 0.42, v0: 'e', v1: 'i', rev: 0.4, v: 0.14 }),
  ooh: () => voice({ p: 330, p2: 420, d: 0.3, v0: 'o', v1: 'u', v: 0.12, rev: 0.3 }),
  hmm: () => voice({ p: 190, p2: 250, d: 0.32, v0: 'm', v1: 'm', v: 0.1, w: 'triangle', gain: 1.6 }),
  // enemies
  eek: () => voice({ p: 950, p2: 1300, d: 0.13, v0: 'i', v1: 'i', v: 0.16, gain: 3.2 }),
  hehe: () => [0, 0.12].forEach(at => voice({ p: 760, p2: 680, d: 0.09, v0: 'e', v1: 'i', at, v: 0.13, gain: 3.5 })),
  hiss: () => { nz({ f: 4200, f2: 5600, d: 0.7, v: 0.42, a: 0.06, q: 0.9 }); nz({ type: 'highpass', f: 6500, d: 0.6, v: 0.12, a: 0.05 }); },
  squeak: () => [0, 0.09].forEach(at => voice({ p: 1500, p2: 2000, d: 0.07, v0: 'i', v1: 'i', at, v: 0.11, gain: 7 })),
  eep: () => voice({ p: 1800, p2: 2400, d: 0.07, v0: 'i', v1: 'i', v: 0.1, gain: 6 }),
  groan: () => { voice({ p: 100, p2: 82, d: 0.75, v0: 'o', v1: 'er', vib: 4, vibR: 7, rev: 0.4, v: 0.26 }); nz({ type: 'lowpass', f: 380, d: 0.7, v: 0.06, a: 0.15 }); },
  mmf: () => voice({ p: 120, p2: 95, d: 0.24, v0: 'm', v1: 'u', v: 0.22 }),
  groandie: () => voice({ p: 105, p2: 55, d: 1.0, v0: 'a', v1: 'u', vib: 6, vibR: 5, rev: 0.5, v: 0.26 }),
  boo: () => voice({ p: 200, p2: 150, d: 0.5, v0: 'u', v1: 'u', w: 'triangle', breath: 0.08, rev: 0.6, gain: 1.5 }),
  wail: () => voice({ p: 620, p2: 240, d: 0.7, v0: 'o', v1: 'u', w: 'triangle', vib: 18, vibR: 6, rev: 0.7, gain: 0.6 }),
  // the Pickle King
  kow: () => voice({ p: 240, p2: 150, d: 0.38, v0: 'a', v1: 'u', v: 0.3 }),
  hmph: () => { voice({ p: 170, p2: 130, d: 0.22, v0: 'm', v1: 'm', w: 'triangle', gain: 1.6, v: 0.2 }); nz({ type: 'bandpass', f: 1200, d: 0.12, v: 0.06, at: 0.12 }); },
  laugh: () => [0, 0.15, 0.3].forEach((at, i) => voice({ p: 330 - i * 20, p2: 300 - i * 25, d: 0.12, v0: 'i', v1: 'e', at, v: 0.18 })),
  bosshup: () => voice({ p: 140, p2: 190, d: 0.14, v0: 'a', v1: 'u', v: 0.16 }),
  noo: () => voice({ p: 260, p2: 110, d: 1.1, v0: 'o', v1: 'u', vib: 5, vibR: 5, rev: 0.6, v: 0.18, hold: 0.7 })
};
const SFX = {
  last: {},
  vlast: {},
  /* voices are rate-limited per name so a crowd never turns into a choir */
  voice(n, gap) {
    if (!AX.ctx || !AX.sfx || !VOICES[n]) return;
    const now = performance.now(); if (this.vlast[n] && now - this.vlast[n] < (gap || 300)) return; this.vlast[n] = now;
    try { VOICES[n](); } catch (e) {}
  },
  play(n, s) {
    if (!AX.ctx || !AX.sfx) return;
    const now = performance.now(); if (this.last[n] && now - this.last[n] < 35) return; this.last[n] = now;
    try { (this.fx[n] || (() => {}))(s == null ? 1 : s); } catch (e) {}
  },
  fx: {
    jump: () => { vo({ f: 330, f2: 640, d: 0.11, v: 0.16, w: 'sine', gl: 0.08 }); nz({ f: 1400, f2: 2600, d: 0.08, v: 0.07 }); },
    land: s => { const k = Math.max(0.45, s); vo({ f: 160, f2: 60, d: 0.1, v: 0.26 * k, w: 'sine' }); nz({ f: 900, d: 0.07, v: 0.16 * k, q: 0.8 }); },
    step: () => { SFX.foot = !SFX.foot; nz({ f: SFX.foot ? 1500 : 1900, d: 0.05, v: 0.2, q: 1 }); vo({ f: SFX.foot ? 130 : 150, f2: 80, d: 0.05, v: 0.1, w: 'sine' }); },
    climb: () => { vo({ f: 460 + Math.random() * 60, d: 0.05, v: 0.12, w: 'triangle' }); nz({ f: 2400, d: 0.03, v: 0.07, q: 2 }); },
    grab: () => { nz({ f: 1100, d: 0.08, v: 0.22, q: 0.9 }); vo({ f: 320, f2: 260, d: 0.07, v: 0.16, w: 'triangle' }); },
    rope: () => { nz({ f: 800, f2: 2600, d: 0.2, v: 0.55, q: 0.7 }); vo({ f: 190, f2: 140, d: 0.18, v: 0.1, w: 'sawtooth', lp: 900, at: 0.04 }); },
    gem: () => { vo({ f: 1318.5, d: 0.6, v: 0.11, parts: BELL, rev: 0.6 }); vo({ f: 1975.5, d: 0.7, v: 0.09, parts: BELL, rev: 0.6, at: 0.07 }); },
    key: () => [1046.5, 1318.5, 1568, 2093].forEach((f, i) => vo({ f, d: 0.6, v: 0.09, parts: BELL, rev: 0.6, at: i * 0.06 })),
    unlock: () => { [1568, 2093].forEach((f, i) => vo({ f, d: 0.25, v: 0.05, parts: BELL, at: i * 0.07 })); vo({ f: 2400, d: 0.04, v: 0.07, w: 'square', lp: 6000, at: 0.28 }); vo({ f: 1700, d: 0.05, v: 0.08, w: 'square', lp: 5000, at: 0.34 }); nz({ type: 'highpass', f: 3000, d: 0.06, v: 0.07, at: 0.3 }); },
    door: () => {
      vo({ f: 120, f2: 42, d: 0.55, v: 0.4, w: 'sine' }); nz({ type: 'lowpass', f: 900, f2: 200, d: 0.25, v: 0.3 });
      nz({ type: 'lowpass', f: 320, f2: 180, d: 1.3, v: 0.26, a: 0.12, at: 0.05 }); vo({ f: 62, f2: 48, d: 1.2, v: 0.14, w: 'sawtooth', lp: 260, at: 0.05 });
      [523.3, 659.3, 784, 1046.5].forEach((f, i) => vo({ f, d: 1.1, v: 0.07, parts: BELL, rev: 0.8, at: 0.12 + i * 0.08 }));
    },
    locked: () => { vo({ f: 180, d: 0.09, v: 0.12, w: 'square', lp: 700 }); vo({ f: 140, d: 0.12, v: 0.12, w: 'square', lp: 600, at: 0.1 }); },
    stomp: () => { vo({ f: 190, f2: 820, d: 0.15, v: 0.17, w: 'sine', gl: 0.12 }); nz({ type: 'highpass', f: 2600, d: 0.06, v: 0.12 }); },
    die: () => { vo({ f: 620, f2: 110, d: 0.45, v: 0.16, w: 'sawtooth', lp: 1600, lp2: 300 }); nz({ f: 800, f2: 200, d: 0.3, v: 0.16 }); },
    splat: () => { nz({ type: 'lowpass', f: 600, f2: 120, d: 0.35, v: 0.42 }); vo({ f: 110, f2: 38, d: 0.28, v: 0.3, w: 'sine' }); vo({ f: 340, f2: 90, d: 0.3, v: 0.08, w: 'triangle', at: 0.08 }); },
    whistle: () => vo({ f: 1700, f2: 480, d: 0.9, v: 0.08, w: 'sine', gl: 0.9 }),
    crack: () => nz({ type: 'highpass', f: 2200, d: 0.05, v: 0.08 }),
    crumble: () => nz({ type: 'lowpass', f: 900, f2: 200, d: 0.4, v: 0.2 }),
    king: () => { vo({ f: 210, f2: 150, d: 0.18, v: 0.1, w: 'sawtooth', lp: 900 }); vo({ f: 180, f2: 120, d: 0.22, v: 0.1, w: 'sawtooth', lp: 800, at: 0.2 }); },
    pickle: () => { [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => vo({ f, d: 1.2, v: 0.08, parts: BELL, rev: 0.8, at: i * 0.07 })); nz({ type: 'lowpass', f: 300, d: 1.2, v: 0.25, a: 0.3, at: 0.5 }); },
    win: () => { [523.3, 659.3, 784, 1046.5].forEach((f, i) => vo({ f, d: 0.35, v: 0.12, w: 'triangle', at: i * 0.09 })); [523.3, 659.3, 784, 1046.5].forEach(f => vo({ f, d: 1.6, v: 0.06, parts: BELL, rev: 0.8, at: 0.42 })); },
    star: s => vo({ f: [880, 1108.7, 1318.5][s | 0] || 880, d: 0.9, v: 0.12, parts: BELL, rev: 0.7 }),
    ui: () => vo({ f: 880, d: 0.05, v: 0.06, w: 'sine' }),
    flood: () => nz({ type: 'lowpass', f: 250, d: 1.6, v: 0.3, a: 0.4 }),
    djump: () => { vo({ f: 520, f2: 1100, d: 0.14, v: 0.1, w: 'sine', gl: 0.1 }); vo({ f: 1560, d: 0.25, v: 0.04, parts: BELL, rev: 0.4 }); },
    spring: () => { vo({ f: 180, f2: 900, d: 0.22, v: 0.15, w: 'triangle', gl: 0.2 }); vo({ f: 260, f2: 1300, d: 0.18, v: 0.05, w: 'square', lp: 2400, at: 0.02 }); },
    dash: () => { nz({ f: 900, f2: 3200, d: 0.2, v: 0.12, q: 0.8 }); vo({ f: 220, f2: 520, d: 0.14, v: 0.08, w: 'sawtooth', lp: 1400 }); },
    slash: () => { nz({ type: 'highpass', f: 2400, f2: 5200, d: 0.12, v: 0.12 }); vo({ f: 900, f2: 300, d: 0.1, v: 0.04, w: 'triangle' }); },
    clang: () => { vo({ f: 1240, d: 0.35, v: 0.08, parts: [[1, 1], [2.4, 0.4], [3.9, 0.2]], rev: 0.4 }); nz({ type: 'highpass', f: 3500, d: 0.05, v: 0.08 }); },
    thwack: () => { vo({ f: 220, f2: 90, d: 0.12, v: 0.2, w: 'sine' }); nz({ f: 1200, d: 0.08, v: 0.12 }); },
    poof: () => { nz({ type: 'lowpass', f: 1800, f2: 300, d: 0.3, v: 0.16 }); vo({ f: 700, f2: 1400, d: 0.15, v: 0.05, w: 'sine' }); },
    click: () => { vo({ f: 1900, d: 0.03, v: 0.05, w: 'square', lp: 4000 }); vo({ f: 1500, d: 0.03, v: 0.05, w: 'square', lp: 4000, at: 0.06 }); },
    dart: () => nz({ f: 3000, f2: 900, d: 0.12, v: 0.08, q: 3 }),
    shatter: () => { for (let i = 0; i < 4; i++) vo({ f: 2400 + Math.random() * 1800, d: 0.18, v: 0.04, parts: BELL, at: i * 0.025 }); nz({ type: 'highpass', f: 4000, d: 0.12, v: 0.08 }); },
    splash: () => { nz({ type: 'lowpass', f: 1400, f2: 300, d: 0.3, v: 0.18 }); vo({ f: 900, f2: 400, d: 0.08, v: 0.05, w: 'sine' }); },
    spit: () => { vo({ f: 300, f2: 130, d: 0.12, v: 0.1, w: 'sine' }); nz({ type: 'lowpass', f: 900, d: 0.1, v: 0.1 }); },
    charge: () => vo({ f: 200, f2: 520, d: 0.42, v: 0.05, w: 'sawtooth', lp: 900, gl: 0.4 }),
    thud: () => { vo({ f: 90, f2: 34, d: 0.4, v: 0.35, w: 'sine' }); nz({ type: 'lowpass', f: 500, d: 0.35, v: 0.3 }); },
    throw: () => nz({ f: 700, f2: 1800, d: 0.14, v: 0.07, q: 1.4 }),
    dizzy: () => [1318.5, 1174.7, 1046.5, 987.8].forEach((f, i) => vo({ f, d: 0.25, v: 0.05, parts: BELL, at: i * 0.09 })),
    bosshit: () => { vo({ f: 260, f2: 70, d: 0.4, v: 0.28, w: 'sawtooth', lp: 1500, lp2: 200 }); nz({ f: 1500, d: 0.2, v: 0.2 }); vo({ f: 1568, d: 0.6, v: 0.06, parts: BELL, rev: 0.5, at: 0.05 }); },
    swim: () => { nz({ type: 'lowpass', f: 900, f2: 400, d: 0.22, v: 0.16 }); vo({ f: 520, f2: 760, d: 0.12, v: 0.05, w: 'sine' }); },
    air: () => { vo({ f: 880, d: 0.08, v: 0.09, w: 'sine' }); vo({ f: 660, d: 0.1, v: 0.08, w: 'sine', at: 0.1 }); },
    lever: () => { vo({ f: 220, f2: 140, d: 0.12, v: 0.2, w: 'square', lp: 1400 }); nz({ f: 2600, d: 0.05, v: 0.12, q: 2 }); vo({ f: 1046.5, d: 0.4, v: 0.06, parts: BELL, at: 0.08 }); },
    crush: () => { vo({ f: 110, f2: 40, d: 0.35, v: 0.35, w: 'sine' }); nz({ type: 'lowpass', f: 1200, f2: 200, d: 0.3, v: 0.3 }); vo({ f: 180, d: 0.15, v: 0.08, w: 'square', lp: 900 }); },
    whoosh: () => nz({ f: 500, f2: 1600, d: 0.25, v: 0.05, q: 0.8 }),
    portal: () => { vo({ f: 300, f2: 1200, d: 0.22, v: 0.12, w: 'sine' }); vo({ f: 900, f2: 450, d: 0.25, v: 0.08, w: 'triangle', at: 0.05 }); nz({ f: 3000, f2: 800, d: 0.2, v: 0.05, q: 3 }); },
    flip: () => { vo({ f: 220, f2: 660, d: 0.18, v: 0.14, w: 'square', lp: 1800 }); vo({ f: 880, d: 0.25, v: 0.06, parts: BELL, at: 0.08 }); },
    walljump: () => { nz({ type: 'lowpass', f: 1400, f2: 400, d: 0.08, v: 0.2 }); vo({ f: 420, f2: 760, d: 0.12, v: 0.1, w: 'triangle' }); },
    platinum: () => { [1568, 1975.5, 2349.3, 3136, 3951].forEach((f, i) => vo({ f, d: 1.2, v: 0.06, parts: BELL, rev: 0.9, at: i * 0.07 })); nz({ type: 'highpass', f: 6000, f2: 9000, d: 0.9, v: 0.04, a: 0.2 }); },
    item: () => { [392, 523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => vo({ f, d: 1.4, v: 0.07, parts: BELL, rev: 0.8, at: i * 0.08 })); vo({ f: 130.8, d: 1.6, v: 0.12, w: 'triangle', a: 0.05, at: 0.1 }); }
  }
};

/* ---------- soundtrack: seeded generative loops ---------- */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SONGS = {
  title: { bpm: 92, key: 50, scale: [0, 2, 3, 5, 7, 9, 10], prog: [[0, 'm'], [-2, 'M'], [-4, 'M'], [-2, 'M']], lead: 'marimba', dens: 0.42, pad: 1, bass: 'root8', drums: 'soft', seed: 7, vol: 1 },
  sand: { bpm: 96, key: 45, scale: [0, 2, 3, 5, 7, 8, 10], prog: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']], lead: 'marimba', dens: 0.36, pad: 1, bass: 'root8', drums: 'soft', seed: 21, vol: 0.9 },
  lava: { bpm: 116, key: 40, scale: [0, 1, 3, 5, 7, 8, 10], prog: [[0, 'm'], [-4, 'M'], [-2, 'M'], [-4, 'M']], lead: 'pluck', dens: 0.34, pad: 1, bass: 'pulse', drums: 'drive', seed: 5, vol: 0.85 },
  vault: { bpm: 80, key: 38, scale: [0, 2, 3, 5, 7, 8, 10], prog: [[0, 'm'], [-4, 'M'], [5, 'm'], [7, 'M']], lead: 'bell', dens: 0.22, pad: 1, bass: 'sustain', drums: 'heart', seed: 13, vol: 1 },
  ice: { bpm: 88, key: 47, scale: [0, 2, 4, 6, 7, 9, 11], prog: [[0, 'M'], [-3, 'm'], [5, 'M'], [-5, 'M']], lead: 'bell', dens: 0.3, pad: 1, bass: 'sustain', drums: 'soft', seed: 41, vol: 0.95 },
  jungle: { bpm: 108, key: 43, scale: [0, 2, 3, 5, 7, 9, 10], prog: [[0, 'm'], [5, 'M'], [-2, 'M'], [3, 'M']], lead: 'marimba', dens: 0.44, pad: 1, bass: 'root8', drums: 'drive', seed: 57, vol: 0.85 },
  palace: { bpm: 100, key: 46, scale: [0, 2, 3, 5, 7, 8, 11], prog: [[0, 'm'], [-4, 'M'], [5, 'm'], [7, 'M']], lead: 'pluck', dens: 0.38, pad: 1, bass: 'pulse', drums: 'soft', seed: 64, vol: 0.85 },
  shrine: { bpm: 84, key: 45, scale: [0, 2, 4, 7, 9], prog: [[0, 'M'], [-3, 'm'], [5, 'M'], [-5, 'M']], lead: 'bell', dens: 0.32, pad: 1, bass: 'sustain', drums: 'soft', seed: 91, vol: 0.9 },
  clock: { bpm: 120, key: 48, scale: [0, 2, 3, 5, 7, 8, 10], prog: [[0, 'm'], [3, 'M'], [-2, 'M'], [-4, 'M']], lead: 'pluck', dens: 0.5, pad: 1, bass: 'root8', drums: 'drive', seed: 103, vol: 0.8 },
  sky: { bpm: 112, key: 52, scale: [0, 2, 4, 6, 7, 9, 11], prog: [[0, 'M'], [2, 'M'], [-3, 'm'], [-5, 'M']], lead: 'marimba', dens: 0.4, pad: 1, bass: 'pulse', drums: 'soft', seed: 117, vol: 0.85 },
  vats: { bpm: 96, key: 50, scale: [0, 3, 5, 6, 7, 10], prog: [[0, 'm'], [-2, 'M'], [3, 'M'], [-4, 'M']], lead: 'pluck', dens: 0.42, pad: 1, bass: 'root8', drums: 'soft', seed: 131, vol: 0.85 },
  mirror: { bpm: 104, key: 53, scale: [0, 2, 3, 5, 7, 9, 11], prog: [[0, 'm'], [5, 'M'], [-2, 'M'], [-5, 'M']], lead: 'bell', dens: 0.36, pad: 1, bass: 'sustain', drums: 'soft', seed: 149, vol: 0.85 },
  pantry: { bpm: 124, key: 48, scale: [0, 2, 4, 5, 7, 9, 10], prog: [[0, 'M'], [5, 'M'], [-3, 'm'], [-5, 'M']], lead: 'marimba', dens: 0.46, pad: 1, bass: 'pulse', drums: 'drive', seed: 163, vol: 0.8 },
  boss: { bpm: 138, key: 41, scale: [0, 1, 3, 5, 7, 8, 11], prog: [[0, 'm'], [1, 'M'], [-4, 'M'], [7, 'M']], lead: 'pluck', dens: 0.48, pad: 1, bass: 'pulse', drums: 'drive', seed: 77, vol: 0.9 },
  flood: { bpm: 150, key: 38, scale: [0, 2, 3, 5, 7, 8, 10], prog: [[0, 'm'], [-4, 'M'], [-2, 'M'], [7, 'M']], lead: 'pluck', dens: 0.5, pad: 0, bass: 'pulse', drums: 'drive', seed: 99, vol: 0.9 }
};
function buildSong(s) {
  const r = mulberry(s.seed), notes = [];
  for (let o = 0; o < 3; o++) for (const iv of s.scale) notes.push(s.key + 24 + o * 12 + iv);
  const chordPcs = ch => { const root = s.key + ch[0]; return [root % 12, (root + (ch[1] === 'm' ? 3 : 4)) % 12, (root + 7) % 12]; };
  let i = 7; const bar = () => {
    const out = [];
    return out;
  };
  const mel = [];
  for (let b = 0; b < 8; b++) {
    if (b >= 4 && b < 7) { for (let k = 0; k < 16; k++) mel.push(mel[(b - 4) * 16 + k]); continue; }
    const pcs = chordPcs(s.prog[b % 4]);
    for (let k = 0; k < 16; k++) {
      const strong = k % 4 === 0, p = strong ? s.dens * 1.5 : k % 2 === 0 ? s.dens : s.dens * 0.3;
      if (r() < p) {
        if (strong) { let best = i, bd = 99; for (let j = 0; j < notes.length; j++) if (pcs.includes(notes[j] % 12) && Math.abs(j - i) < bd) { bd = Math.abs(j - i); best = j; } i = best; }
        else i = clamp(i + pick2(r, [-2, -1, -1, 1, 1, 2]), 3, notes.length - 4);
        const len = strong && r() < 0.4 ? 2 : 1;
        mel.push({ n: notes[i], l: len });
      } else mel.push(null);
    }
  }
  bar();
  return { ...s, mel, step: 60 / s.bpm / 4 };
}
function pick2(r, a) { return a[(r() * a.length) | 0]; }
const Music = {
  cur: null, name: null, i: 0, t: 0,
  play(name) {
    if (name === this.name) return;
    this.name = name; this.cur = name ? (SONGS[name].built || (SONGS[name].built = buildSong(SONGS[name]))) : null;
    this.i = 0; if (AX.ctx) this.t = AX.ctx.currentTime + 0.1;
  },
  tick() {
    const c = AX.ctx, s = this.cur; if (!c || !s || c.state !== 'running' || !AX.music || AX.muted) { if (c) this.t = c.currentTime + 0.05; return; }
    if (this.t < c.currentTime - 0.3) this.t = c.currentTime + 0.05;
    while (this.t < c.currentTime + 0.15) { this.step(s, this.i, this.t); this.i = (this.i + 1) % 128; this.t += s.step; }
  },
  step(s, i, t) {
    const D = AX.mus, v = s.vol, bar = (i / 16) | 0, k = i % 16, ch = s.prog[bar % 4], root = s.key + ch[0];
    const third = ch[1] === 'm' ? 3 : 4, bl = s.step * 16;
    if (k === 0 && s.pad) for (const iv of [0, third, 7, 12]) vo({ t, f: mtof(root + 12 + iv), d: bl * 1.02, v: 0.028 * v, w: 'sawtooth', parts: [[1, 1, 'sawtooth', -1], [1, 1, 'sawtooth', 1]], det: 9, lp: 800, a: 0.5, sus: 1, rel: 0.5, dest: D, rev: 0.8 });
    if (s.bass === 'root8' && k % 4 === 0) vo({ t, f: mtof(root + (k % 8 ? 7 : 0)), d: s.step * 3.5, v: 0.13 * v, w: 'triangle', lp: 600, dest: D });
    if (s.bass === 'pulse' && k % 2 === 0) vo({ t, f: mtof(root + (k % 8 === 6 ? 12 : 0)), d: s.step * 1.6, v: 0.09 * v, w: 'square', lp: 420, dest: D });
    if (s.bass === 'sustain' && k === 0) vo({ t, f: mtof(root), d: bl, v: 0.16 * v, w: 'sine', a: 0.2, sus: 1, rel: 0.4, dest: D });
    if (s.drums === 'soft') { if (k === 0 || k === 10) vo({ t, f: 120, f2: 45, d: 0.16, v: 0.18 * v, dest: D }); if (k % 4 === 2) nz({ t, f: 7000, d: 0.04, v: 0.018 * v, type: 'highpass', dest: D }); if (k % 2 === 1) nz({ t, f: 5000, d: 0.025, v: 0.008 * v, type: 'highpass', dest: D }); }
    if (s.drums === 'drive') { if (k % 4 === 0) vo({ t, f: 130, f2: 42, d: 0.15, v: 0.22 * v, dest: D }); if (k % 8 === 4) nz({ t, f: 1800, d: 0.12, v: 0.06 * v, dest: D }); if (k % 2 === 1) nz({ t, f: 7500, d: 0.03, v: 0.02 * v, type: 'highpass', dest: D }); }
    if (s.drums === 'heart' && (k === 0 || k === 3)) vo({ t, f: 80, f2: 40, d: 0.2, v: (k ? 0.12 : 0.18) * v, dest: D });
    const m = s.mel[i]; if (!m) return;
    const f = mtof(m.n), d = s.step * m.l;
    if (s.lead === 'marimba') vo({ t, f, d: 0.5, v: 0.08 * v, parts: [[1, 1], [4, 0.12], [10, 0.03]], dest: D, rev: 0.4 });
    else if (s.lead === 'pluck') vo({ t, f, d: Math.max(0.18, d * 1.5), v: 0.06 * v, w: 'triangle', parts: [[1, 1, 'triangle'], [2, 0.25, 'square']], lp: 2400, lp2: 600, dest: D, rev: 0.3 });
    else vo({ t, f, d: 1.4, v: 0.06 * v, parts: BELL, dest: D, rev: 0.9 });
  }
};
