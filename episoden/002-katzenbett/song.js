// EPISODE 002 — the sound effects, timed to the same seconds film.js uses.   node song.js -> out/music.wav
const { DURATION } = require('./score');
const S = require('./sfx')(DURATION);
// the hook
S.at(0.25, 'tick', { pitch: 1.6, gain: 0.12 }).at(0.47, 'pizz', { midi: 67, gain: 0.3 }).at(0.66, 'slide', { f0: 1900, f1: 260, dur: 0.62, vib: 0, gain: 0.34, x: 800 });
S.at(1.3, 'thud', { f: 62, d: 0.22, gain: 0.95, x: 760 }).at(1.3, 'boom', { gain: 0.6 }).at(1.3, 'thwack', { gain: 0.3, x: 760 }).at(1.34, 'meow', { dur: 0.32, base: 760, bend: 0.3, gain: 0.5 }).at(2.02, 'tick', { pitch: 1.5, gain: 0.1 });
// the bed comes out
S.at(2.2, 'fwip', { gain: 0.3 }).at(2.62, 'fwip', { pitch: 0.8, gain: 0.3, x: 900 }).at(2.78, 'fwip', { pitch: 1.1, gain: 0.26, x: 900 });
S.at(3.42, 'slide', { f0: 380, f1: 980, dur: 0.55, gain: 0.3, x: 800 });
[84, 88, 91, 96].forEach((m, i) => S.at(4.0 + i * 0.1, 'box', { midi: m, gain: 0.3, verb: 0.4, x: 700 }));
S.at(4.05, 'whoosh', { dur: 0.5, f0: 1800, f1: 400, gain: 0.22, x: 820 }).at(4.6, 'thud', { f: 150, d: 0.05, gain: 0.4, x: 850 }).at(4.62, 'fwip', { pitch: 0.7, gain: 0.2, x: 850 });
S.at(5.45, 'thud', { f: 120, d: 0.05, gain: 0.3, x: 900 }).at(5.82, 'thud', { f: 210, d: 0.03, gain: 0.28, x: 850 }).at(6.18, 'thud', { f: 210, d: 0.03, gain: 0.28, x: 850 });
// Murphy inspects, then chooses the box
S.at(6.42, 'tick', { pitch: 1.4, gain: 0.12 }).steps(7.5, 8.28, 0.13, { x0: 600, x1: 770 }).at(8.42, 'sniff', { gain: 0.3, x: 820 }).at(8.62, 'sniff', { gain: 0.3, x: 820 }).at(8.92, 'timp', { midi: 45, gain: 0.3 });
S.at(9.3, 'boing', { gain: 0.4, x: 800 }).at(9.34, 'slide', { f0: 1000, f1: 280, dur: 0.44, vib: 0, gain: 0.26, x: 840 }).at(9.8, 'thud', { f: 130, d: 0.09, gain: 0.6, x: 850 }).at(9.81, 'fwip', { pitch: 0.6, gain: 0.3, x: 850 }).at(10.15, 'pop', { pitch: 900, gain: 0.4, x: 850 });
S.at(10.25, 'slide', { f0: 420, f1: 250, dur: 0.4, vib: 0.02, gain: 0.26, x: 240 });
// the long cat, the bed, the cold shoulder
S.at(10.78, 'whoosh', { dur: 0.3, gain: 0.18 }).at(11.2, 'slide', { f0: 260, f1: 1250, dur: 0.74, vib: 0.02, gain: 0.34, x: 860 }).at(11.57, 'whoosh', { dur: 0.36, f0: 800, f1: 2200, gain: 0.16, x: 880 });
S.at(12.24, 'thud', { f: 140, d: 0.05, gain: 0.32, x: 905 }).at(12.26, 'pop', { pitch: 600, gain: 0.25, x: 905 }).at(12.62, 'tick', { pitch: 0.7, gain: 0.14 }).steps(13.02, 13.42, 0.13, { notes: [67, 64, 62, 60], x0: 900, x1: 765, gain: 0.26 });
for (let k = 0; k < 4; k++) S.at(13.62 + k * 0.349, 'thud', { f: 100, d: 0.03, gain: 0.16, x: 700 });
// one treat: the slow paw
S.many(13.76, 14.38, 0.105, 'shake', () => ({ gain: 0.2, x: 560 })).at(14.82, 'slide', { f0: 900, f1: 500, dur: 0.16, vib: 0, gain: 0.16, x: 900 }).at(15.0, 'tick', { pitch: 1.3, gain: 0.24, x: 915 });
S.at(14.92, 'tick', { pitch: 1.5, gain: 0.1 }).at(15.3, 'slide', { f0: 300, f1: 760, dur: 1.1, vib: 0.03, vibHz: 9, curve: 1.3, gain: 0.3, x: 820 }).at(16.42, 'pop', { pitch: 1700, gain: 0.45, x: 915 }).at(16.44, 'scrape', { dur: 0.42, gain: 0.16, x: 870 });
S.at(17.0, 'crunch', { gain: 0.4, x: 820 }).at(17.14, 'crunch', { seed: 6, gain: 0.36, x: 820 }).at(17.28, 'crunch', { seed: 7, gain: 0.32, x: 820 }).at(17.42, 'thwack', { gain: 0.22, x: 250 });
// all the treats: the flip
S.many(17.86, 18.74, 0.11, 'shake', () => ({ gain: 0.22, x: 900 }));
for (let i = 0; i < 5; i++) S.at(17.92 + i * 0.16 + 0.25, 'tick', { pitch: 1.1 + i * 0.12, gain: 0.22, x: 890 });
S.at(18.92, 'pizz', { midi: 60, gain: 0.3, x: 240 }).at(19.08, 'pizz', { midi: 67, gain: 0.3, x: 240 }).at(19.02, 'tick', { pitch: 1.4, gain: 0.1 }).at(19.62, 'tick', { pitch: 1.2, gain: 0.1 }).at(19.97, 'timp', { midi: 45, gain: 0.26 });
S.at(20.2, 'slide', { f0: 240, f1: 520, dur: 0.66, vib: 0.03, vibHz: 9, gain: 0.28, x: 840 }).at(20.9, 'boing', { gain: 0.45, x: 905 }).at(20.92, 'whoosh', { dur: 0.3, gain: 0.3, x: 930 }).at(21.22, 'thud', { f: 95, d: 0.1, gain: 0.6, x: 970 });
for (let i = 0; i < 5; i++) S.at(21.26 + i * 0.045, 'tick', { pitch: 1.5 - i * 0.1, gain: 0.2, x: 800 + i * 20 });
for (let i = 0; i < 5; i++) S.at(21.55 + i * 0.3, 'crunch', { seed: 10 + i, gain: 0.34, x: 830 }).at(21.63 + i * 0.3, 'crunch', { seed: 20 + i, gain: 0.22, x: 830 });
S.at(21.75, 'trombone', { gain: 0.34, x: 260, verb: 0.3 });
// the pillow
S.steps(23.02, 24.0, 0.13, { x0: 765, x1: 600, notes: [67, 65, 64, 62, 60, 62, 64, 60], gain: 0.24 }).at(23.98, 'scrape', { dur: 0.55, gain: 0.2, x: 650 }).at(24.6, 'thud', { f: 130, d: 0.05, gain: 0.26, x: 600 }).at(24.85, 'sigh', { gain: 0.3, x: 250 });
S.at(24.9, 'purr', { dur: 4.9, gain: 0.3, x: 600 }).at(25.7, 'snore', { gain: 0.3, x: 250 }).at(27.45, 'snore', { gain: 0.3, x: 250 }).at(28.9, 'snore', { gain: 0.24, x: 250 });
S.at(27.36, 'ding', { f: 2093, d: 0.7, gain: 0.2, verb: 0.5 }).at(27.36, 'box', { midi: 96, gain: 0.22, verb: 0.5 });
// the theme: silent under the hook, pulled down under the quiet gags, button on the slow blink
S.music({ start: 2.2, end: 27.36, duck: [[8.3, 9.3, 0.15], [11.15, 12.2, 0.3], [15.25, 16.5, 0.12], [19.0, 20.9, 0.15], [21.7, 23.3, 0.25]] });
S.write('out/music.wav');
