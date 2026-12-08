// MURPHY SOUND KIT — every cartoon sound is synthesized here (no samples). Shared by all episodes.
//   const S = require('./sfx')(DURATION);  S.at(t, 'meow', { gain, pan, ... });  S.write('out/music.wav')
const path = require('path');
const { SR, TAU, Bus, rng, Pink, Saw, SVF, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const buf = (sec) => new Float32Array(Math.max(1, Math.ceil(sec * SR)));
const env = (x, a = 0.08, r = 0.25) => Math.min(1, x / a) * Math.min(1, (1 - x) / r);

const K = {
  // slide whistle: f0 -> f1, with a wobble (the slow paw, the long cat)
  slide({ f0 = 400, f1 = 900, dur = 0.6, vib = 0.012, vibHz = 7, curve = 1 } = {}) { const o = buf(dur); let ph = 0; for (let i = 0; i < o.length; i++) { const x = i / o.length, f = f0 * Math.pow(f1 / f0, Math.pow(x, curve)) * (1 + vib * Math.sin(TAU * vibHz * (i / SR))); ph += (TAU * f) / SR; o[i] = (Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.08 * Math.sin(3 * ph)) * env(x, 0.06, 0.15) * 0.5; } return o; },
  // meow: a saw through two moving formants, pitch up then down. short = startled "mrow!"
  meow({ dur = 0.55, base = 520, bend = 0.45, seed = 3 } = {}) { const o = buf(dur), s = new Saw(), f1 = new SVF(), f2 = new SVF(), lp = new SVF(); for (let i = 0; i < o.length; i++) { const x = i / o.length, f = base * (1 + bend * Math.sin(Math.PI * Math.pow(x, 0.6)) - 0.25 * x) * (1 + 0.012 * Math.sin(TAU * 6 * (i / SR))); const v = s.next(f); const a = Math.sin(Math.PI * Math.min(1, x * 1.15)); o[i] = (f1.bp(v, 700 + 900 * a, 4) * 1.2 + f2.bp(v, 1700 + 1300 * a, 5) * 0.8 + lp.lp(v, 500, 0.7) * 0.25) * env(x, 0.12, 0.4) * 0.6; } return o; },
  // purr: slow-pulsed low rumble
  purr({ dur = 2 } = {}) { const o = buf(dur), p = new Pink(7), lp = new SVF(); for (let i = 0; i < o.length; i++) { const t = i / SR, x = i / o.length, g = 0.5 + 0.5 * Math.sin(TAU * 0.42 * t - 1.2); const pulse = Math.pow(0.5 + 0.5 * Math.sin(TAU * 25 * t), 3); o[i] = lp.lp(p.next() * 3, 260, 1.2) * pulse * (0.35 + 0.65 * g) * env(x, 0.15, 0.3) * 1.3; } return o; },
  // snore: breath in (rising rasp), then a little whistle out
  snore() { const a = I.noiseSweep(0.75, 140, 420, { q: 3, pink: true, shape: (x) => Math.sin(Math.PI * x) * (0.6 + 0.4 * Math.sin(x * 60)) }), w = K.slide({ f0: 1500, f1: 900, dur: 0.5, vib: 0.004 }), o = buf(1.5); o.set(a, 0); for (let i = 0; i < w.length; i++) o[Math.round(0.85 * SR) + i] += w[i] * 0.22; return o; },
  crunch({ seed = 5 } = {}) { const o = buf(0.07), w = rng(seed), hp = new SVF(); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = hp.bp(w(), 2600, 1.2) * Math.exp(-t / 0.012) * (i % 300 < 170 ? 1 : 0.2); } return o; },
  key({ pitch = 1, seed = 1 } = {}) { const o = buf(0.03), w = rng(seed), bp = new SVF(); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = (bp.bp(w(), 3200 * pitch, 2) * 0.9 + Math.sin(TAU * 520 * pitch * t) * 0.35) * Math.exp(-t / 0.005); } return o; },
  // sad trombone: wah wah wah waaah
  trombone() { const notes = [[58, 0.3], [57, 0.3], [56, 0.3], [55, 0.95]], total = notes.reduce((s, n) => s + n[1], 0), o = buf(total + 0.1); let t0 = 0; for (const [m, d] of notes) { const s = new Saw(), lp = new SVF(), n = Math.round(d * SR), f = 440 * Math.pow(2, (m - 69) / 12), last = d > 0.5; for (let i = 0; i < n; i++) { const x = i / n, ff = f * (last ? 1 - 0.05 * x * x : 1) * (1 + (last ? 0.012 * Math.sin(TAU * 5.5 * (i / SR)) : 0)); o[Math.round(t0 * SR) + i] += Math.tanh(lp.lp(s.next(ff), 350 + 1500 * Math.sin(Math.PI * Math.min(1, x * (last ? 1.6 : 1))), 2.2) * 1.6) * env(x, 0.08, last ? 0.45 : 0.2) * 0.5; } t0 += d; } return o; },
  beep({ f = 880, dur = 0.14 } = {}) { const o = buf(dur); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = (Math.sin(TAU * f * t) > 0 ? 1 : -1) * 0.22 * env(i / o.length, 0.02, 0.2); } return o; },
  sigh() { return I.noiseSweep(0.7, 1400, 350, { q: 0.8, pink: true, shape: (x) => Math.pow(1 - x, 1.5) * Math.min(1, x * 12) }); },
  sniff() { return I.noiseSweep(0.09, 900, 2600, { q: 1.5, shape: (x) => Math.sin(Math.PI * x) }); },
  whoosh({ dur = 0.35, f0 = 500, f1 = 2400 } = {}) { return I.noiseSweep(dur, f0, f1, { q: 1, pink: true }); },
  thud({ f = 90, d = 0.09 } = {}) { return I.thud(f, d); },
  boom() { return I.subBoom(0.7, 70, 30); },
  boing() { return I.boing(); },
  pop({ pitch = 1400 } = {}) { return I.pop(pitch); },
  tick({ pitch = 1 } = {}) { return I.woodTick(pitch); },
  thwack() { return I.thwack(); },
  fwip({ pitch = 1 } = {}) { return I.paperFwip(pitch); },
  scrape({ dur = 0.4 } = {}) { return I.scribble(dur); },
  shake() { return I.shaker(1); },
  pizz({ midi = 60 } = {}) { return I.pizz(midi); },
  ding({ f = 1760, d = 0.6 } = {}) { return I.bell(f, d); },
  box({ midi = 84 } = {}) { return I.musicBox(midi); },
  timp({ midi = 43 } = {}) { return I.timpani(midi, { decay: 0.7 }); },
};

module.exports = function (DURATION) {
  const N = Math.ceil(DURATION * SR), dry = new Bus(N), wet = new Bus(N);
  const S = {
    K,
    // x = where it happens on screen (0..1080) -> stereo position
    at(t, name, o = {}) { const b = K[name](o), pan = o.x !== undefined ? ((o.x - 540) / 540) * 0.6 : o.pan || 0, g = o.gain ?? 0.5; dry.addMono(b, t, g, pan); wet.addMono(b, t, g * (o.verb ?? 0.12), pan); return S; },
    many(t0, t1, every, name, fn) { let i = 0; for (let t = t0; t < t1; t += every, i++) S.at(t, name, fn ? fn(i, t) : {}); return S; },
    // typing: irregular key clicks; rate = keys per second
    typing(t0, t1, rate = 11, o = {}) { const r = rng(Math.round(t0 * 100) + 3); let t = t0; let i = 0; while (t < t1) { S.at(t, 'key', { pitch: 0.85 + 0.3 * Math.abs(r()), seed: i++, gain: (o.gain ?? 0.16) * (0.7 + 0.3 * Math.abs(r())), x: o.x ?? 540 }); t += (1 / rate) * (0.55 + 0.9 * Math.abs(r())); } return S; },
    // tiptoe steps on pizzicato strings
    steps(t0, t1, every, o = {}) { const scale = o.notes || [60, 64, 62, 65, 64, 67, 65, 69]; let i = 0; for (let t = t0; t < t1; t += every, i++) S.at(t, 'pizz', { midi: scale[i % scale.length] + (o.up || 0), gain: o.gain ?? 0.3, x: o.x0 !== undefined ? o.x0 + ((o.x1 - o.x0) * (t - t0)) / (t1 - t0) : 540 }); return S; },
    write(file, drive = 0.75) { const mix = MIX.mixdown({ dry, wet: reverb(wet, { room: 0.7, damp: 0.4 }) }, { dry: 1, wet: 1 }); MIX.highpass(mix, 30); MIX.master(mix, drive); MIX.writeWav(path.resolve(file), mix); console.log('wrote', file, 'LUFS', MIX.lufs(mix).toFixed(1)); },
  };
  return S;
};
