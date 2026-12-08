// EPISODE 002 — DAS KATZENBETT. Silent film: no song, the timeline lives in film.js (all times in seconds).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const FPS = 30, FORMAT = U.pickFormat('9:16'), [W, H] = U.formatSize(FORMAT), DURATION = 30;
  const S = { hook: [0, 2.2], s1_bed: [2.2, 6.4], s2_box: [6.4, 10.6], s3_treat: [10.6, 17.5], s4_flip: [17.5, 23], s5_pillow: [23, 30] };
  const markers = { stare: 0.6, thud: 1.32, reveal: 2.3, present: 4.3, sniff: 8.6, inBox: 10.3, longCat: 11.5, treat: 14.2, paw: 16.0, pile: 19.2, flip: 21.1, pillow: 25.6, won: 28.5 };
  const SCORE = { FPS, FORMAT, W, H, DURATION, S, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
