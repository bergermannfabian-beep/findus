// EPISODE 001 — THE KEYBOARD. Silent film: no song, the timeline lives in film.js (all times in seconds).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const FPS = 30, FORMAT = U.pickFormat('9:16'), [W, H] = U.formatSize(FORMAT), DURATION = 30;
  const S = { s1_watching: [0, 4], s2_jump: [4, 8], s3_moved: [8, 12], s4_paw: [12, 17], s5_hands: [17, 24], s6_laptop: [24, 30] };
  const markers = { jump: 4.25, stare: 6, lifted: 9.1, offended: 10.6, paw: 13.4, press: 13.65, asleep: 14.4, oneEye: 15.8, onHands: 18.6, pushed: 19.4, flood: 22.2, despair: 23, slam: 25.35, turning: 27.0, won: 29 };
  const SCORE = { FPS, FORMAT, W, H, DURATION, S, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
