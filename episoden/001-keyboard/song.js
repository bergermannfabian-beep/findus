// EPISODE 001 — the sound effects, timed to the same seconds film.js uses.   node song.js -> out/music.wav
const { DURATION } = require('./score');
const S = require('./sfx')(DURATION);
const KB = 600;
// 1: typing, Murphy watches
S.typing(0.3, 4.42, 11, { x: KB }).at(1.0, 'tick', { pitch: 1.4, gain: 0.1, x: 868 }).at(1.8, 'tick', { pitch: 1.2, gain: 0.1, x: 868 }).at(2.6, 'tick', { pitch: 1.4, gain: 0.1, x: 868 });
S.at(3.3, 'slide', { f0: 300, f1: 520, dur: 0.66, vib: 0.04, vibHz: 11, gain: 0.24, x: 868 });
// 2: the jump, the stare
S.at(4.0, 'boing', { gain: 0.42, x: 800 }).at(4.02, 'slide', { f0: 500, f1: 1100, dur: 0.24, vib: 0, gain: 0.2, x: 760 }).at(4.5, 'thud', { f: 110, d: 0.1, gain: 0.7, x: 575 }).at(4.52, 'meow', { dur: 0.4, base: 560, bend: 0.35, gain: 0.32, x: 575 });
S.typing(4.5, 5.2, 30, { x: KB, gain: 0.2 }).at(5.2, 'timp', { midi: 43, gain: 0.34 }).at(6.3, 'slide', { f0: 700, f1: 480, dur: 0.3, vib: 0, gain: 0.12, x: 575 }).at(6.92, 'tick', { pitch: 0.8, gain: 0.16, x: 240 }).at(7.3, 'tick', { pitch: 1.5, gain: 0.1, x: 575 });
// 3: the long cat, the cold shoulder
S.at(8.15, 'whoosh', { dur: 0.3, gain: 0.16 }).at(8.6, 'slide', { f0: 260, f1: 1050, dur: 0.5, vib: 0.02, gain: 0.32, x: 575 }).at(9.1, 'whoosh', { dur: 0.42, f0: 700, f1: 2200, gain: 0.2, x: 720 }).at(9.76, 'thud', { f: 140, d: 0.05, gain: 0.3, x: 868 });
S.at(9.98, 'pizz', { midi: 52, gain: 0.3, x: 868 }).at(10.0, 'sigh', { gain: 0.24, x: 250 });
for (let k = 0; k < 4; k++) S.at(10.2 + k * 0.349, 'thud', { f: 100, d: 0.03, gain: 0.16, x: 950 });
S.typing(10.36, 10.9, 22, { x: 718, gain: 0.13 }).typing(10.95, 13.66, 11, { x: KB });
// 4: the slow paw, the fake sleep
S.at(12.4, 'slide', { f0: 280, f1: 800, dur: 1.2, vib: 0.03, vibHz: 9, curve: 1.3, gain: 0.3, x: 780 }).at(13.62, 'pop', { pitch: 1800, gain: 0.5, x: 713 }).at(13.64, 'beep', { f: 660, gain: 0.4, x: KB });
S.at(13.74, 'whoosh', { dur: 0.14, gain: 0.2, x: 800 }).at(14.2, 'snore', { gain: 0.28, x: 868 }).typing(15.0, 16.42, 11, { x: KB }).at(15.37, 'pop', { pitch: 1100, gain: 0.26, x: 840 });
S.at(15.55, 'slide', { f0: 300, f1: 820, dur: 0.85, vib: 0.03, vibHz: 10, gain: 0.3, x: 780 }).at(16.42, 'pop', { pitch: 1800, gain: 0.5, x: 713 }).at(16.44, 'beep', { f: 660, gain: 0.4, x: KB }).at(16.47, 'thwack', { gain: 0.2, x: 300 }).at(16.62, 'snore', { gain: 0.24, x: 868 });
// 5: on the hands, pushed off, back again
S.typing(17.0, 18.08, 16, { x: KB, gain: 0.2 }).steps(17.56, 18.1, 0.12, { x0: 868, x1: 600 }).at(18.38, 'thud', { f: 120, d: 0.07, gain: 0.45, x: 590 }).typing(18.36, 18.75, 26, { x: KB, gain: 0.18 });
S.at(19.02, 'thwack', { gain: 0.14, x: 540 }).at(19.1, 'scrape', { dur: 0.42, gain: 0.24, x: 720 }).at(19.1, 'slide', { f0: 600, f1: 900, dur: 0.4, vib: 0, gain: 0.16, x: 720 }).typing(19.58, 20.14, 16, { x: KB, gain: 0.2 });
S.steps(19.72, 20.2, 0.1, { x0: 900, x1: 600, up: 2 }).at(20.4, 'thud', { f: 120, d: 0.07, gain: 0.45, x: 590 }).typing(20.38, 20.6, 26, { x: KB, gain: 0.18 }).at(20.5, 'scrape', { dur: 0.32, gain: 0.26, x: 740 }).at(20.5, 'slide', { f0: 700, f1: 1100, dur: 0.3, vib: 0, gain: 0.16, x: 740 });
S.steps(20.96, 21.3, 0.07, { x0: 915, x1: 600, up: 5, gain: 0.32 }).at(21.58, 'thud', { f: 95, d: 0.12, gain: 0.65, x: 600 }).at(21.6, 'meow', { dur: 0.5, base: 480, bend: 0.3, gain: 0.26, x: 600 }).typing(21.55, 22.5, 34, { x: KB, gain: 0.2 }).typing(22.5, 23.15, 14, { x: KB, gain: 0.14 });
S.at(22.2, 'trombone', { gain: 0.34, x: 260, verb: 0.3 });
// 6: the laptop is his
S.at(23.96, 'slide', { f0: 260, f1: 1150, dur: 0.34, vib: 0.02, gain: 0.3, x: 600 }).at(24.3, 'whoosh', { dur: 0.3, f0: 700, f1: 2200, gain: 0.2, x: 740 }).at(24.78, 'thud', { f: 140, d: 0.05, gain: 0.3, x: 868 });
S.at(24.95, 'whoosh', { dur: 0.38, f0: 1600, f1: 300, gain: 0.3, x: 600 }).at(25.33, 'thwack', { gain: 0.6, x: 600 }).at(25.33, 'thud', { f: 75, d: 0.14, gain: 0.8, x: 600 }).at(25.7, 'sigh', { gain: 0.34, x: 250 });
S.steps(26.27, 26.95, 0.13, { x0: 868, x1: 600, notes: [67, 65, 64, 62, 60, 62], gain: 0.26 }).at(27.5, 'thud', { f: 130, d: 0.05, gain: 0.26, x: 600 }).at(27.55, 'purr', { dur: 2.4, gain: 0.32, x: 600 });
S.at(28.0, 'ding', { f: 2093, d: 0.7, gain: 0.2, verb: 0.5 }).at(28.0, 'box', { midi: 96, gain: 0.22, verb: 0.5 });
// the theme: pulled down under the stare and the slow paw, cut by the slam, button on the slow blink
S.music({ start: 0.1, end: 28.0, duck: [[5.15, 8.0, 0.12], [12.3, 15.0, 0.12], [15.5, 16.5, 0.15], [22.1, 23.6, 0.25], [25.3, 26.2, 0]] });
S.write('out/music.wav');
