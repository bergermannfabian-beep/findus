// MURPHY — EPISODE 002: DAS KATZENBETT (starts where 001 ended: Murphy asleep on the closed laptop). Every frame is a pure function of t. Murphy comes from murphy.js (the reference rig).
(function () {
  const U = globalThis.U, G = globalThis.G, Studio = globalThis.Studio, M = globalThis.Murphy;
  const W = G.W, H = G.H, TAU = Math.PI * 2, { clamp, lerp } = U, E = U.ease.inOutCubic;
  M.setStyle('black');
  const CU = 42; // Murphy's unit
  const ell = (ctx, x, y, rx, ry, fill, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };

  // ---------- tracks: [t, d, value]; the value is reached d seconds after t, blending from the one before ----------
  function blend(a, b, k) {
    if (typeof b === 'number') return typeof a === 'number' ? a + (b - a) * k : b;
    if (Array.isArray(b)) return b.map((v, i) => blend(a ? a[i] : v, v, k));
    if (b && typeof b === 'object') { const o = {}; for (const key in b) o[key] = blend(a ? a[key] : b[key], b[key], k); return o; }
    return k > 0.5 ? b : a;
  }
  function track(T, t, ease = E) {
    let i = 0; while (i + 1 < T.length && T[i + 1][0] <= t) i++;
    const [t0, d, v] = T[i], raw = d > 0 ? clamp((t - t0) / d) : 1;
    return { v: i === 0 ? v : blend(T[i - 1][2], v, ease(raw)), raw, key: T[i] };
  }
  const inAny = (t, R) => R.some(([a, b]) => t >= a && t < b);

  // ---------- Murphy: positions, poses, faces ----------
  const TOP = [600, 1333], BY_BED = [768, 1395], BEDP = [905, 1398], BOXF = [850, 1850];
  const POS = [
    [0, 0, TOP], [7.5, 0.8, BY_BED], [9.3, 0.5, [850, 1838], 110],
    [11.2, 0.35, [850, 1560]], [11.55, 0.4, [905, 1235]], [11.95, 0.3, [905, 1392]], [13.0, 0.45, [765, 1395]],
    [23.0, 1.05, TOP],
  ];
  const P0 = { yaw: -65, hr: 2.4, hf: 2.55, ar: -1.3, af: 1.3, FL: [1.15, 0.38, 0], FR: [1.15, 0.38, 0], RL: [-1.1, 0.38, 0], RR: [-1.1, 0.38, 0], headA: 0.75, headH: 1.45, headYaw: 20, headRot: 0, walk: 0, tail: [[-1.3, 0.2, 0], [-2.9, 1.4, 0], [-1.9, 3.5, 0]] };
  const mk = (o) => ({ ...P0, ...o });
  const SIT = mk({ hr: 1.25, hf: 2.95, ar: -1.1, af: 0.7, FL: [1.0, 0.38, 0], FR: [1.0, 0.38, 0], RL: [0.2, 0.38, 0], RR: [0.2, 0.38, 0], headA: 0.45, headH: 1.5, headYaw: 28, tail: [[-1.3, -0.9, 0], [-2.8, -1.0, 0], [-2.6, 0.5, 0]] });
  const SITR = { ...SIT, yaw: 70, headYaw: -28 };
  const CROUCH = mk({ yaw: 78, hr: 1.55, hf: 1.75, FL: [1.5, 0.38, 0.1], FR: [1.5, 0.38, 0.1], RL: [-0.9, 0.38, -0.1], RR: [-0.9, 0.38, -0.1], headA: 0.9, headH: 1.15, headYaw: -15, tail: [[-1.4, -0.2, 0], [-2.8, -0.4, 0], [-3.6, 0.3, 0]] });
  const JUMP = mk({ yaw: 78, hr: 2.9, hf: 2.3, FL: [3.0, 0.9, 0], FR: [2.6, 0.6, 0], RL: [-2.8, 2.3, 0], RR: [-2.4, 2.0, 0], headA: 1.0, headH: 1.1, headYaw: -10, tail: [[-1.2, 0.9, 0], [-2.2, 2.0, 0], [-2.6, 3.2, 0]] });
  const HANG = mk({ yaw: -70, ar: -0.2, af: 0.3, hr: 1.7, hf: 6.3, FL: [1.4, 4.7, 0.2], FR: [1.2, 4.3, 0.2], RL: [0.5, -0.5, 0], RR: [0.1, -0.9, 0], headA: 0.1, headH: 1.4, headYaw: 60, tail: [[-0.5, -1.2, 0], [-0.9, -2.4, 0], [-0.4, -3.3, 0]] });
  const SIT_BACK = { ...SIT, yaw: 118, headYaw: -18, tail: [[-1.3, -0.9, 0], [-2.6, -1.0, 0], [-3.0, -0.4, 0]] };
  const REACH = mk({ yaw: 70, hr: 1.25, hf: 2.5, ar: -0.9, af: 1.45, FL: [3.95, 0.55, -0.1], FR: [1.5, 0.38, 0], RL: [0.3, 0.38, 0], RR: [0.3, 0.38, 0], headA: 0.55, headH: 1.5, headYaw: -30, tail: [[-1.3, -0.9, 0], [-2.8, -0.8, 0], [-3.2, 0.6, 0]] });
  const EAT = mk({ yaw: 78, hr: 2.3, hf: 1.9, FL: [1.6, 0.38, 0.1], FR: [1.6, 0.38, 0.1], headA: 1.25, headH: 0.55, headYaw: -12, tail: [[-1.0, 0.9, 0], [-1.6, 2.2, 0], [-0.8, 3.2, 0]] });
  const WALKR = mk({ yaw: 80, walk: 1, headYaw: -12 }), WALKL = mk({ yaw: -80, walk: 1, headYaw: 12 }), STANDR = mk({ yaw: 80, headYaw: -10 });
  const TURN = mk({ yaw: 20, walk: 0.6, headYaw: -15 });
  const LOAF = mk({ yaw: 76, hr: 1.3, hf: 1.38, ar: -1.1, af: 1.0, FL: [1.55, 0.4, 0], FR: [1.35, 0.4, 0], RL: [-0.6, 0.4, 0], RR: [-0.9, 0.4, 0], headA: 0.55, headH: 1.0, headYaw: -76, tail: [[-1.3, -0.9, -0.3], [-2.4, -1.0, -1.0], [-1.0, -1.05, -1.7]] });
  const POSE = [
    [0, 0, LOAF], [6.4, 0.3, { ...LOAF, headYaw: -38 }], [7.0, 0.4, STANDR], [7.5, 0.15, WALKR], [8.3, 0.25, mk({ yaw: 80, hf: 2.2, headA: 1.25, headH: 0.75, headYaw: 0 })], [8.9, 0.2, { ...STANDR, headYaw: -80 }],
    [9.3, 0.12, JUMP], [9.78, 0.1, CROUCH], [9.95, 0.3, SIT], [11.05, 0.3, HANG], [11.95, 0.3, SIT], [13.0, 0.15, WALKL], [13.4, 0.35, SIT_BACK], [14.0, 0.3, { ...SIT_BACK, headYaw: -100 }],
    [14.9, 0.4, SITR], [15.3, 1.1, REACH], [16.4, 0.5, { ...REACH, FL: [1.5, 0.38, 0.1] }], [16.9, 0.22, EAT], [17.4, 0.3, SITR], [19.6, 0.3, { ...SITR, headYaw: -95 }], [19.95, 0.25, { ...SITR, headYaw: -70 }],
    [20.2, 0.6, { ...REACH, FL: [2.75, 0.2, -0.05] }], [20.9, 0.12, { ...REACH, FL: [3.0, 2.3, 0] }], [21.2, 0.25, EAT], [23.0, 0.2, WALKL], [23.85, 0.3, TURN], [24.2, 0.4, LOAF],
  ];
  const X0 = { lid: 0.52, lidTilt: 0, low: 0, pupil: [0, 0.15], pSize: 1, browA: 0, browY: 0.06, ear: 0, earFwd: 0, mouth: 'bored', la: 0.52, lb: 0.52, ba: 0 };
  const ex = (o) => { const e = { ...X0, ...o }; if (o.lid !== undefined && o.la === undefined) e.la = e.lb = o.lid; return e; };
  const AT_BED = [0.85, 0.45], AT_MIMO = [-0.85, -0.3], AT_CAM = [0, 0.1];
  const BORED = ex({}), OFFENDED = ex({ lid: 0.46, lidTilt: 0.3, browA: 0.42, browY: 0.24, mouth: 'flatskew', ear: 0.9, pupil: [0.5, 0.1] });
  const ALERT = ex({ lid: 0.16, pSize: 1.2, earFwd: 1, browY: -0.2, pupil: AT_BED }), YUM = ex({ lid: 1, mouth: 'w', browY: -0.1 }), SNEAKY = ex({ lid: 0.42, pupil: AT_BED, browA: 0.2, browY: 0.16, mouth: 'smirk' });
  const SHOCK = ex({ lid: 0, pSize: 0.45, earFwd: 1, browY: -0.34, mouth: 'shock', pupil: [0.3, -0.2] });
  const FACE = [
    [0, 0, ex({ pupil: AT_CAM })], [6.4, 0.25, ex({ pupil: [0.85, 0.3] })], [8.3, 0.2, ex({ lid: 0.25, pupil: [0.6, 0.7], earFwd: 0.8 })], [8.9, 0.2, ex({ pupil: AT_CAM })], [9.3, 0.1, ex({ lid: 0.1, pSize: 0.9, ear: 0.7 })],
    [9.95, 0.2, ex({ pupil: AT_MIMO })], [11.05, 0.2, ex({ pupil: AT_CAM, ear: 0.4 })], [11.95, 0.2, ex({ pupil: AT_MIMO })], [13.0, 0.2, OFFENDED], [14.0, 0.25, ex({ lid: 0.5, pupil: [-0.9, 0.1], ear: 0.3 })],
    [14.9, 0.3, ex({ lid: 0.3, pupil: AT_BED, earFwd: 0.8 })], [15.3, 0.3, SNEAKY], [16.9, 0.2, YUM], [17.45, 0.25, ex({ pupil: [-0.8, -0.2], mouth: 'smirk' })], [18.0, 0.25, ex({ lid: 0.3, pupil: [0.7, -0.4], earFwd: 0.6 })],
    [19.0, 0.3, ex({ pupil: AT_BED })], [19.6, 0.25, ex({ pupil: [0, 0.1] })], [19.95, 0.2, ex({ pupil: AT_CAM })], [20.2, 0.3, SNEAKY], [20.9, 0.1, ALERT], [21.25, 0.2, YUM], [23.0, 0.2, BORED], [24.3, 0.3, ex({ pupil: AT_CAM })],
    [25.6, 0.3, ex({ pupil: [-0.85, -0.2] })], [26.4, 0.3, ex({ pupil: AT_CAM })], [26.9, 0.45, ex({ lid: 1, pupil: AT_CAM, mouth: 'w' })],
  ];
  function murphy(ctx, t) {
    const ps = track(POS, t), pose = { ...track(POSE, t).v }, f = { ...track(FACE, t).v };
    let [x, y] = ps.v;
    if (ps.key[3]) y -= ps.key[3] * 4 * ps.raw * (1 - ps.raw); // the jump
    // life: breathing, a tail that never stops, walking legs
    pose.hf += 0.035 * Math.sin(t * 2.1);
    const sw = Math.sin(t * 2.6) * 0.35 + Math.sin(t * 6.1) * 0.08;
    pose.tail = pose.tail.map((q, i) => [q[0] + (i === 2 ? sw * 0.5 : 0), q[1] + i * 0.12 * Math.sin(t * 2.6 + 1), q[2]]);
    if (inAny(t, [[13.5, 14.9]])) pose.tail[2] = [pose.tail[2][0], pose.tail[2][1] + 0.9 * Math.abs(Math.sin(t * 9)), pose.tail[2][2]]; // offended tail thumping
    if (pose.walk > 0.01) { const ph = t * 15; for (const [k, o] of [['FL', 0], ['RR', 0.4], ['FR', Math.PI], ['RL', Math.PI + 0.4]]) { const L = pose[k]; pose[k] = [L[0] + Math.sin(ph + o) * 0.8 * pose.walk, L[1] + Math.max(0, Math.cos(ph + o)) * 0.5 * pose.walk, L[2]]; } pose.hf += 0.06 * Math.sin(ph * 2); }
    if (t > 15.5 && t < 16.4) pose.FL = [pose.FL[0] + 0.03 * Math.sin(t * 40), pose.FL[1], pose.FL[2]]; // the paw trembles with effort
    if (inAny(t, [[16.98, 17.4], [21.4, 22.95]])) pose.headH += 0.14 * Math.sin(t * 24); // chewing
    f.A = { lid: f.la, closed: f.la > 0.93 }; f.B = { lid: f.lb, closed: f.lb > 0.93 };
    if (Math.abs(((t + 0.7) % 3.4) - 0.1) < 0.07 && f.la < 0.9 && t < 26.5) { f.A = { closed: true }; f.B = { closed: true }; } // ordinary blinks
    const twitch = U.pulse(t, 3.0, 9) + U.pulse(t, 6.0, 9) + U.pulse(t, 13.7, 9) + U.pulse(t, 28.6, 7); f.ear = clamp(f.ear + 0.5 * twitch);
    pose.expr = f;
    const land = U.pulse(t, 9.8, 9), flop = U.pulse(t, 12.25, 8) + U.pulse(t, 24.6, 7);
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + 0.14 * land + 0.07 * flop, 1 - 0.2 * land - 0.1 * flop);
    M.draw4(ctx, 0, 0, CU, { ...pose, shadow: !(t > 9.5 && t < 11.3), shadowW: 2.4 - clamp((1335 - y) / 260) }); ctx.restore();
    return [x, y];
  }
  const catXY = (t) => { const ps = track(POS, t); return [ps.v[0], ps.v[1] - (ps.key[3] ? ps.key[3] * 4 * ps.raw * (1 - ps.raw) : 0)]; };

  // ---------- the laptop ----------
  const A = [440, 1385], B = [790, 1385], C = [651, 1276], Dd = [301, 1276], LID = 350;
  const lidAngle = () => 180;
  const lidTop = (t) => { const a = (lidAngle(t) * Math.PI) / 180, dx = Math.cos(a) * LID, dy = -Math.sin(a) * LID - 12 * clamp((lidAngle(t) - 150) / 30); return [[B[0] + dx, B[1] + dy], [C[0] + dx, C[1] + dy]]; };
  const keyPt = (u, v) => [Dd[0] + u * 350 + v * 139, Dd[1] + v * 109];
  const TYPING = [];
  const typedTime = (t) => TYPING.reduce((s, [a, b]) => s + clamp(t - a, 0, b - a), 0);
  const junkCount = (t) => Math.round(
    t < 10.35 ? 44 * clamp((t - 4.5) / 0.7) : t < 13.62 ? 44 * (1 - clamp((t - 10.35) / 0.55)) : t < 16.42 ? 1 : t < 18.3 ? 3 : t < 20.38 ? 3 + 10 * clamp((t - 18.3) / 0.5) : t < 21.55 ? 13 + 12 * clamp((t - 20.38) / 0.4) : 25 + 150 * clamp((t - 21.55) / 1.6));
  function screenContent(ctx, t) { // drawn in a 330 x 347 box
    ctx.fillStyle = '#F3F6FF'; ctx.fillRect(0, 0, 330, 347); ctx.fillStyle = '#C9D3F2'; ctx.fillRect(0, 0, 330, 34);
    for (const [i, c] of ['#F0736A', '#F2C35B', '#73C77F'].entries()) ell(ctx, 20 + i * 22, 17, 7, 7, c);
    const tt = typedTime(t) * 1.25, n = Math.floor(tt), first = Math.max(0, n - 3); let y = 62;
    for (let i = first; i <= n; i++) { const full = 110 + 170 * U.hash(i, 3), w = i < n ? full : full * (tt - n); ctx.fillStyle = '#7C88B8'; ctx.beginPath(); ctx.roundRect(22, y, w, 15, 7); ctx.fill(); y += 30; }
    const j = junkCount(t), CH = 'jjkkll;;öäfdsaaghj#+';
    ctx.font = '700 30px Inter, sans-serif'; ctx.textBaseline = 'top'; ctx.fillStyle = '#D5362B';
    for (let i = 0; i < j; i++) { const col = i % 13, row = Math.floor(i / 13), yy = y + 2 + row * 32; if (yy > 320) break; ctx.fillText(CH[Math.floor(U.hash(i, 9) * CH.length)], 22 + col * 22, yy); }
    if (Math.floor(t * 2.5) % 2 === 0 && j < 150) { ctx.fillStyle = '#39406E'; const col = j % 13, row = Math.floor(j / 13); ctx.fillRect(j ? 22 + col * 22 : 26 + (n >= first ? (110 + 170 * U.hash(n, 3)) * (tt - n) : 0), j ? y + 2 + row * 32 : y - 32, 4, j ? 30 : 19); }
  }
  function laptop(ctx, t) {
    const [Bt, Ct] = lidTop(t), ang = lidAngle(t), SILVER = '#B4BCDC', SILVER_D = '#8C95BA';
    // base: side, top, keys
    ctx.fillStyle = SILVER_D; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(B[0], B[1] + 13); ctx.lineTo(A[0], A[1] + 13); ctx.lineTo(Dd[0], Dd[1] + 13); ctx.lineTo(Dd[0], Dd[1]); ctx.fill();
    ctx.fillStyle = SILVER; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(Dd[0], Dd[1]); ctx.fill();
    ctx.save(); ctx.transform(1, 0, 139 / 330, 109 / 330, Dd[0], Dd[1]);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { ctx.fillStyle = '#3B416B'; ctx.beginPath(); ctx.roundRect(78 + c * 26.5, 28 + r * 66, 21, 52, 5); ctx.fill(); }
    ctx.fillStyle = SILVER_D; ctx.beginPath(); ctx.roundRect(14, 95, 46, 140, 8); ctx.fill();
    const hit = 0; if (hit > 0.05) { ctx.fillStyle = `rgba(255,214,90,${hit})`; ctx.beginPath(); ctx.roundRect(78 + 9 * 26.5, 28 + 3 * 66, 21, 52, 5); ctx.fill(); }
    ctx.restore();
    // lid: the screen while we can see it, then its back
    ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(Ct[0], Ct[1]); ctx.lineTo(Bt[0], Bt[1]); ctx.closePath();
    if (ang < 126) {
      ctx.fillStyle = '#2A2F52'; ctx.fill();
      ctx.save(); ctx.transform((Bt[0] - Ct[0]) / 330, (Bt[1] - Ct[1]) / 330, (C[0] - Ct[0]) / 347, (C[1] - Ct[1]) / 347, Ct[0], Ct[1]);
      ctx.beginPath(); ctx.rect(10, 10, 310, 327); ctx.clip(); ctx.translate(-10, -10); ctx.scale(350 / 330, 1); screenContent(ctx, t); ctx.restore();
    } else {
      ctx.fillStyle = SILVER; ctx.fill(); ell(ctx, (B[0] + C[0] + Bt[0] + Ct[0]) / 4, (B[1] + C[1] + Bt[1] + Ct[1]) / 4, 20, 12, SILVER_D);
      ctx.fillStyle = SILVER_D; ctx.beginPath(); ctx.moveTo(Bt[0], Bt[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(B[0], B[1] + 4); ctx.lineTo(Bt[0], Bt[1] + 10); ctx.fill();
    }
    // screen glow on the wall side
    if (ang < 100) { const g = ctx.createRadialGradient(560, 1150, 20, 560, 1150, 420); g.addColorStop(0, 'rgba(190,210,255,0.16)'); g.addColorStop(1, 'rgba(190,210,255,0)'); ctx.fillStyle = g; ctx.fillRect(100, 700, 900, 800); }
  }

  // ---------- Mimo ----------
  const SKIN = '#D9AB86', SKIN_D = '#B98A6C', HAIR = '#1C1820', TEE = '#E6E8F2', TEE_D = '#BEC3D8', JEANS = '#3D63B8';
  const F0 = { brow: -0.3, eye: 0.85, pup: 1, look: 0.95, lookY: 0.25, mouth: 'flat', sweat: 0, tilt: 0, lean: 0.03, dy: 0 };
  const fc = (o) => ({ ...F0, ...o });
  const MFACE = [
    [0, 0, fc({ brow: 0.4, eye: 1, mouth: 'smile', look: 0.9, lookY: 0.3 })], [3.3, 0.2, fc({ brow: 0.6, eye: 1.1, mouth: 'smile', look: 0.7, lookY: -0.2, lean: 0.08 })], [4.0, 0.25, fc({ brow: 0.2, mouth: 'smile', look: 1, lookY: 0.9, lean: 0.13 })],
    [4.9, 0.3, fc({ brow: 0.3, mouth: 'smile', look: 1, lookY: 0.4, lean: 0.15 })], [5.6, 0.25, fc({ brow: 0.7, eye: 1.15, mouth: 'smile', look: 0.8, lookY: 0.35, lean: 0.06 })], [8.3, 0.2, fc({ brow: 0.9, eye: 1.22, mouth: 'smile', look: 0.9, lookY: 0.45, lean: 0.09 })],
    [9.9, 0.2, fc({ brow: 0.3, eye: 0.8, look: 0.9, lookY: 1, lean: 0.04 })], [10.6, 0.2, fc({ brow: -0.7, mouth: 'grit', look: 1, lookY: 0.9, lean: 0.14 })], [11.55, 0.3, fc({ brow: -0.4, look: 1, lookY: 0.2, lean: 0.17 })],
    [12.3, 0.3, fc({ brow: 0.8, eye: 1.15, mouth: 'smile', look: 0.95, lookY: 0.4, lean: 0.05 })], [13.2, 0.2, fc({ brow: -0.2, eye: 0.7, look: 0.9, lookY: 0.4 })], [13.6, 0.2, fc({ brow: -0.4, eye: 0.9, mouth: 'smile', look: 0.5, lookY: -0.2 })],
    [14.4, 0.25, fc({ brow: -0.2, mouth: 'smile', look: 1, lookY: 0.5, lean: 0.16 })], [14.95, 0.3, fc({ brow: 0.7, eye: 1.15, mouth: 'smile', look: 0.95, lookY: 0.4, lean: 0.04 })], [16.5, 0.12, fc({ brow: 0.9, eye: 1.2, pup: 0.6, mouth: 'o', look: 0.9, lookY: 0.45 })],
    [17.2, 0.25, fc({ brow: 0.8, eye: 0.1, look: 0.5, tilt: 0.06 })], [17.7, 0.2, fc({ brow: -1, mouth: 'grit', look: 1, lookY: 0.45, lean: 0.16 })], [18.8, 0.3, fc({ brow: -0.5, eye: 0.7, mouth: 'smile', look: 0.95, lookY: 0.4, lean: 0.0 })],
    [21.0, 0.1, fc({ brow: 0.9, eye: 1.2, pup: 0.55, mouth: 'o', look: 0.95, lookY: 0.45 })], [21.6, 0.4, fc({ brow: 1, eye: 0.9, look: 0.3, lookY: -0.8, mouth: 'wavy', sweat: 1, tilt: -0.2 })],
    [23.4, 0.3, fc({ brow: 0.7, eye: 0.5, look: 1, lookY: 0.5, lean: 0.16 })], [24.0, 0.5, fc({ brow: 0.7, eye: 0.5, look: 0.6, lookY: 0.6, lean: 0.02 })], [25.0, 0.5, fc({ brow: 0.5, eye: 0.1, mouth: 'o', look: 0, lookY: 0, tilt: 0.3, lean: 0.04 })],
  ];
  // hands: near and far. Each is [t, d, [x, y]].
  const REST_N = [470, 1420], REST_F = [400, 1338];
  const NEAR = [
    [0, 0, [960, 1195]], [2.6, 0.3, [1010, 1165]], [3.1, 0.25, [905, 1225]], [3.4, 0.6, [700, 1050]], [4.9, 0.55, [850, 1353]], [5.5, 0.18, [770, 1290]], [5.72, 0.1, [806, 1345]], [5.9, 0.1, [790, 1300]], [6.08, 0.1, [806, 1345]], [6.3, 0.25, REST_N],
    [10.75, 0.4, [840, 1690]], [11.2, 0.35, [840, 1380]], [11.55, 0.4, [895, 1055]], [11.95, 0.3, [895, 1215]], [12.3, 0.3, REST_N],
    [13.6, 0.3, [560, 1150]], [14.4, 0.4, [895, 1300]], [14.95, 0.3, REST_N], [17.2, 0.25, [292, 902]], [17.7, 0.3, [900, 1250]], [18.8, 0.3, [330, 1300]], [21.0, 0.12, [450, 1215]], [21.6, 0.4, [318, 1016]],
    [23.4, 0.5, [985, 1372]], [23.95, 0.6, [345, 1262]],
  ];
  const FAR = [
    [0, 0, [850, 1195]], [2.6, 0.3, [800, 1165]], [3.1, 0.3, [800, 1300]], [4.0, 0.6, [770, 1730]], [4.7, 0.4, REST_F],
    [10.75, 0.4, [865, 1680]], [11.2, 0.35, [865, 1372]], [11.55, 0.4, [920, 1048]], [11.95, 0.3, [920, 1208]], [12.3, 0.3, REST_F], [18.8, 0.3, [255, 1290]], [21.0, 0.12, [380, 1165]], [21.6, 0.4, [150, 1008]], [23.4, 0.4, REST_F], [23.95, 0.6, [270, 1318]],
  ];
  const HIP = [190, 1500];
  const typing = (t) => (inAny(t, TYPING) ? 1 : 0);
  function hand(T, t, phase) {
    let [x, y] = track(T, t).v;
    if (T === NEAR && t > 13.75 && t < 14.4) x += 12 * Math.sin(t * 30); // rattling the treat
    if (T === NEAR && t > 17.85 && t < 18.75) y += 10 * Math.sin(t * 34); // shaking them all out
    return [x, y];
  }
  function arm(ctx, S, Hn, far) {
    const mid = [(S[0] + Hn[0]) / 2 - 10, Math.max(S[1], Hn[1]) + 70 - Math.max(0, S[1] - Hn[1]) * 0.25];
    const pt = (k) => [(1 - k) ** 2 * S[0] + 2 * (1 - k) * k * mid[0] + k * k * Hn[0], (1 - k) ** 2 * S[1] + 2 * (1 - k) * k * mid[1] + k * k * Hn[1]];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = far ? SKIN_D : SKIN; ctx.lineWidth = 44; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const p = pt(i / 20); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    ctx.strokeStyle = far ? TEE_D : TEE; ctx.lineWidth = 62; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const p = pt((i / 6) * 0.26); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    const p9 = pt(0.9); ell(ctx, Hn[0], Hn[1], 36, 27, far ? SKIN_D : SKIN, Math.atan2(Hn[1] - p9[1], Hn[0] - p9[0]));
  }
  function mimoHead(ctx, cx, cy, r, e) {
    const turn = 0.75, fx = turn * r * 0.2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(e.tilt);
    ell(ctx, -r * 0.86, r * 0.08, r * 0.17, r * 0.22, SKIN_D);
    for (let i = 0; i < 12; i++) { const a = Math.PI * 0.92 + (i / 11) * Math.PI * 1.05; ell(ctx, Math.cos(a) * r * 0.9 - r * 0.08, Math.sin(a) * r * 0.86 - r * 0.08, r * (0.31 + 0.08 * U.hash(i, 3)), r * (0.31 + 0.08 * U.hash(i, 4)), HAIR); }
    ell(ctx, -r * 0.72, -r * 0.2, r * 0.42, r * 0.7, HAIR);
    ell(ctx, 0, 0, r, r * 0.95, SKIN);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.95, 0, 0, TAU); ctx.clip(); ell(ctx, -r * 1.05, r * 0.3, r * 0.62, r * 1.15, 'rgba(110,60,90,0.18)');
    ell(ctx, -r * 0.95, -r * 0.3, r * 0.42, r * 0.75, HAIR); ctx.restore();
    for (let i = 0; i < 9; i++) { const u = i / 8, x = (u - 0.5) * r * 1.75 - r * 0.05, y = -r * 0.72 - Math.sin(u * Math.PI) * r * 0.2; ell(ctx, x, y, r * (0.27 + 0.07 * U.hash(i, 8)), r * (0.25 + 0.06 * U.hash(i, 9)), HAIR); }
    for (const s of [-1, 1]) {
      const k = s < 0 ? 0.92 : 0.86, ex = fx + s * r * 0.36 * (s < 0 ? 1.05 : 0.9), ey = r * 0.02, eh = r * 0.27 * Math.min(1.25, e.eye);
      if (e.eye < 0.2) { ctx.strokeStyle = '#3A2530'; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ex, ey + r * 0.12, r * 0.2 * k, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      else {
        ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.24 * k, eh, 0, 0, TAU); ctx.fillStyle = '#F4F1EA'; ctx.fill(); ctx.clip();
        ell(ctx, ex + e.look * r * 0.1, ey + e.lookY * r * 0.1, r * 0.105 * e.pup, r * 0.115 * e.pup, '#17141C'); ell(ctx, ex + e.look * r * 0.1 - r * 0.035, ey + e.lookY * r * 0.1 - r * 0.04, r * 0.03, r * 0.03, '#FFFFFF'); ctx.restore();
      }
      ctx.save(); ctx.translate(ex, ey - r * (0.3 + 0.12 * Math.min(1.2, e.eye)) - r * 0.05 * Math.max(0, e.brow)); ctx.rotate(s * e.brow * 0.42); ctx.fillStyle = HAIR; ctx.beginPath(); ctx.roundRect(-r * 0.22 * k, -r * 0.045, r * 0.44 * k, r * 0.09, r * 0.04); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = SKIN_D; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(fx + r * 0.1, r * 0.3, r * 0.09, 0.0 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    const mx = fx + r * 0.04, my = r * 0.6;
    if (e.mouth === 'grit') { ctx.fillStyle = '#3A1B22'; ctx.beginPath(); ctx.roundRect(mx - r * 0.28, my - r * 0.11, r * 0.56, r * 0.24, r * 0.08); ctx.fill(); ctx.fillStyle = '#F4F1EA'; ctx.beginPath(); ctx.roundRect(mx - r * 0.24, my - r * 0.07, r * 0.48, r * 0.16, r * 0.03); ctx.fill(); ctx.strokeStyle = '#3A1B22'; ctx.lineWidth = r * 0.02; ctx.beginPath(); for (const q of [-0.12, 0, 0.12]) { ctx.moveTo(mx + q * r, my - r * 0.07); ctx.lineTo(mx + q * r, my + r * 0.09); } ctx.stroke(); }
    else if (e.mouth === 'o') ell(ctx, mx, my + r * 0.03, r * 0.13, r * 0.17, '#3A1B22');
    else { ctx.strokeStyle = '#5A2F36'; ctx.lineWidth = r * 0.055; ctx.beginPath();
      if (e.mouth === 'smile') ctx.arc(mx, my - r * 0.12, r * 0.24, 0.18 * Math.PI, 0.82 * Math.PI);
      else if (e.mouth === 'wavy') { ctx.moveTo(mx - r * 0.26, my + r * 0.04); ctx.bezierCurveTo(mx - r * 0.14, my - r * 0.1, mx - r * 0.06, my + r * 0.14, mx + r * 0.04, my + r * 0.02); ctx.bezierCurveTo(mx + r * 0.12, my - r * 0.08, mx + r * 0.2, my + r * 0.12, mx + r * 0.28, my); }
      else { ctx.moveTo(mx - r * 0.16, my); ctx.lineTo(mx + r * 0.16, my); } ctx.stroke(); }
    if (e.sweat > 0.05) { ctx.globalAlpha = e.sweat; ctx.fillStyle = '#9FD8F2'; const sx = -r * 0.5, sy = -r * 0.35; ctx.beginPath(); ctx.moveTo(sx, sy - r * 0.2); ctx.quadraticCurveTo(sx + r * 0.16, sy + r * 0.1, sx, sy + r * 0.12); ctx.quadraticCurveTo(sx - r * 0.16, sy + r * 0.1, sx, sy - r * 0.2); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  const rotAbout = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
  function mimoState(t) { const e = { ...track(MFACE, t).v }; e.lean = Math.max(-0.02, e.lean) + 0.006 * Math.sin(t * 1.7) + typing(t) * 0.006 * Math.sin(t * 11); if (Math.abs(((t + 1.9) % 3.9) - 0.1) < 0.07 && e.eye > 0.3) e.eye = 0.1; if (t > 25.4) e.dy = 5 * Math.sin(t * 1.6); return e; }
  function mimoTorso(ctx, t, e) {
    ctx.save(); ctx.translate(HIP[0], HIP[1]); ctx.rotate(e.lean); ctx.translate(-HIP[0], -HIP[1]);
    ctx.fillStyle = TEE; ctx.beginPath(); ctx.moveTo(70, 1540); ctx.bezierCurveTo(40, 1380, 60, 1180, 150, 1110); ctx.bezierCurveTo(230, 1085, 320, 1110, 335, 1200); ctx.bezierCurveTo(345, 1330, 330, 1460, 320, 1540); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ell(ctx, 60, 1350, 90, 260, TEE_D); ctx.restore();
    ctx.fillStyle = SKIN_D; ctx.fillRect(185, 1040, 62, 90);
    mimoHead(ctx, 236, 932, 158, e);
    ctx.restore();
  }

  // ---------- the room ----------
  function room(ctx) {
    ctx.fillStyle = '#4C5798'; ctx.fillRect(-200, -200, W + 400, 1900);
    ctx.fillStyle = '#434D8A'; for (let x = -100; x < W + 200; x += 180) ctx.fillRect(x, -200, 6, 1832);
    // window: the evening outside
    ctx.fillStyle = '#2C3366'; ctx.beginPath(); ctx.roundRect(566, 196, 438, 468, 16); ctx.fill();
    const sky = ctx.createLinearGradient(0, 220, 0, 640); sky.addColorStop(0, '#1F2C68'); sky.addColorStop(0.6, '#5A5FA3'); sky.addColorStop(1, '#D4938A');
    ctx.save(); ctx.beginPath(); ctx.rect(590, 220, 390, 420); ctx.clip(); ctx.fillStyle = sky; ctx.fillRect(590, 220, 390, 420);
    ell(ctx, 900, 300, 34, 34, '#FFF3D0'); ell(ctx, 888, 292, 30, 30, '#2A3875');
    for (const [x, w, h, c] of [[590, 90, 150, '#2A2F5E'], [672, 110, 220, '#33386C'], [776, 80, 120, '#2A2F5E'], [850, 130, 190, '#30356A']]) { ctx.fillStyle = c; ctx.fillRect(x, 640 - h, w, h); for (let wy = 640 - h + 18; wy < 620; wy += 34) for (let wx = x + 14; wx < x + w - 16; wx += 30) { ctx.fillStyle = U.hash(wx, wy) < 0.4 ? '#FFD58A' : '#252A55'; ctx.fillRect(wx, wy, 14, 18); } }
    ctx.restore(); ctx.fillStyle = '#2C3366'; ctx.fillRect(778, 220, 14, 420); ctx.fillRect(590, 420, 390, 12); ctx.beginPath(); ctx.roundRect(546, 656, 478, 26, 8); ctx.fill();
    // shelf with books and a plant
    ctx.fillStyle = '#353D78'; ctx.beginPath(); ctx.roundRect(50, 470, 400, 22, 6); ctx.fill();
    [['#D8503C', 34, 120], ['#E8B24A', 28, 96], ['#5F8F6A', 40, 132], ['#C9CFE0', 24, 104], ['#8A5AA0', 36, 118]].reduce((x, [c, w, h]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, 470 - h, w, h, 4); ctx.fill(); return x + w + 5; }, 80);
    ctx.fillStyle = '#C97A5A'; ctx.beginPath(); ctx.moveTo(338, 412); ctx.lineTo(412, 412); ctx.lineTo(400, 470); ctx.lineTo(350, 470); ctx.fill();
    for (const [a, l] of [[-1.9, 96], [-1.55, 118], [-1.2, 92], [-2.3, 70], [-0.85, 66]]) ell(ctx, 375 + Math.cos(a) * l * 0.55, 410 + Math.sin(a) * l * 0.55, l * 0.5, 17, '#3F8F6A', a);
    // floor
    ctx.fillStyle = '#39427C'; ctx.fillRect(-200, 1632, W + 400, 30); ctx.fillStyle = '#343A70'; ctx.fillRect(-200, 1660, W + 400, 600);
  }
  // Mimo is always shown whole: chair, both legs and shoes are visible under the open table.
  const WOOD = '#93725F', WOOD_D = '#6D544A', WOOD_DD = '#5B463F';
  function chair(ctx) {
    ell(ctx, 190, 1856, 250, 22, 'rgba(8,10,30,0.3)'); ell(ctx, 680, 1858, 420, 22, 'rgba(8,10,30,0.25)');
    ctx.fillStyle = WOOD_DD; ctx.fillRect(236, 1300, 30, 400); ctx.fillRect(950, 1300, 30, 400); // the table's far legs
    ctx.fillStyle = '#1F2349'; ctx.fillRect(62, 1560, 22, 252); ctx.fillRect(262, 1560, 22, 252);
    ctx.fillStyle = '#272C58'; ctx.beginPath(); ctx.roundRect(16, 1090, 104, 470, 40); ctx.fill(); ctx.beginPath(); ctx.roundRect(16, 1520, 310, 52, 22); ctx.fill(); ctx.fillRect(36, 1568, 24, 286); ctx.fillRect(286, 1568, 24, 286);
  }
  function legs(ctx) {
    for (const [dx, dy, jeans, shoe] of [[-34, -16, '#32529A', '#C9CCDA'], [0, 0, JEANS, '#F2F2F6']]) {
      ctx.fillStyle = jeans; ctx.beginPath(); ctx.roundRect(120 + dx, 1458 + dy, 372, 92, 46); ctx.fill(); ctx.beginPath(); ctx.roundRect(402 + dx, 1480 + dy, 90, 330, 40); ctx.fill();
      ctx.fillStyle = shoe; ctx.beginPath(); ctx.roundRect(396 + dx, 1790 + dy, 150, 62, [26, 34, 12, 12]); ctx.fill(); ctx.fillStyle = '#8E93AE'; ctx.fillRect(398 + dx, 1840 + dy, 146, 12);
    }
  }
  function desk(ctx) {
    legs(ctx);
    ctx.fillStyle = WOOD_D; ctx.fillRect(322, 1460, 34, 394); ctx.fillRect(1014, 1460, 34, 394); // near legs
    ctx.fillStyle = WOOD_DD; ctx.beginPath(); ctx.roundRect(690, 1460, 300, 108, [0, 0, 12, 12]); ctx.fill(); ctx.fillStyle = '#C9A77A'; ctx.beginPath(); ctx.roundRect(806, 1506, 70, 14, 7); ctx.fill();
    ctx.fillStyle = WOOD_DD; ctx.beginPath(); ctx.moveTo(300, 1436); ctx.lineTo(216, 1232); ctx.lineTo(216, 1262); ctx.lineTo(300, 1466); ctx.fill();
    ctx.fillStyle = WOOD; ctx.beginPath(); ctx.moveTo(300, 1436); ctx.lineTo(1300, 1436); ctx.lineTo(1300, 1232); ctx.lineTo(216, 1232); ctx.fill();
    ctx.fillStyle = '#7F6253'; ctx.fillRect(300, 1436, 1000, 30);
    ctx.fillStyle = '#D8503C'; ctx.beginPath(); ctx.roundRect(960, 1196, 58, 66, 10); ctx.fill(); ctx.strokeStyle = '#D8503C'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(1022, 1228, 15, -1.2, 1.2); ctx.stroke(); ell(ctx, 989, 1199, 29, 7, '#5A2A22');
    const g = ctx.createRadialGradient(700, 1330, 30, 700, 1330, 520); g.addColorStop(0, 'rgba(255,214,150,0.13)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(216, 1232, 900, 204);
  }

  // ---------- camera: [t, d, [cx, cy, zoom]] ----------
  // The camera never crops Mimo: it only breathes between the full frame and a 1.1x push that still holds him head to shoes.
  const WIDE = [540, 960, 1.0], PUSH = [491, 1017, 1.1];
  const CAM = [
    [0, 0, WIDE], [2.21, 3.2, [505, 1012, 1.07]], [9.2, 0.5, WIDE], [12.4, 2.6, [505, 1012, 1.07]], [17.6, 0.5, WIDE], [19.0, 1.6, [505, 1012, 1.07]], [21.0, 0.3, WIDE], [24.4, 2.4, PUSH],
  ];
  function camera(ctx, t) {
    let [cx, cy, z] = track(CAM, t).v;
    const shake = 12 * U.pulse(t, 9.8, 8) + 14 * U.pulse(t, 21.22, 8);
    cx = clamp(cx, W / 2 / z, W - W / 2 / z); cy = clamp(cy, H / 2 / z, H - H / 2 / z);
    ctx.translate(W / 2 + U.noise1(t * 28, 1) * shake, H / 2 + U.noise1(t * 28, 2) * shake); ctx.scale(z, z); ctx.translate(-cx, -cy);
  }
  const OVER_CAT = [[10.75, 12.3]];

  // ---------- props: the box, the cat bed, the treats ----------
  const CARD = '#C79A62', CARD_D = '#A67B48', CARD_IN = '#7E5A34', TEAL = '#3FB6B0', TEAL_D = '#2F9993', CUSH = '#F3E6D2', TREAT = '#F2B84B';
  const BOXP = [[0, 0, [905, 1400]], [4.0, 0.6, BOXF]];
  const boxState = (t) => { const [x, y] = track(BOXP, t).v; return { x, y, w: 230, h: 172, open: clamp((t - 2.6) / 0.3), rot: 0.05 * U.pulse(t, 9.8, 7) * Math.sin((t - 9.8) * 30) + 0.03 * U.pulse(t, 11.25, 7) * Math.sin((t - 11.25) * 30) }; };
  function boxBack(ctx, b) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.fillStyle = CARD_IN; ctx.beginPath(); ctx.moveTo(-b.w / 2, -b.h); ctx.lineTo(-b.w / 2 - 34, -b.h - 30); ctx.lineTo(b.w / 2 - 34, -b.h - 30); ctx.lineTo(b.w / 2, -b.h); ctx.lineTo(b.w / 2, -20); ctx.lineTo(-b.w / 2, -20); ctx.fill(); ctx.restore(); }
  function boxFront(ctx, b) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    ell(ctx, 0, 2, b.w * 0.62, 14, 'rgba(8,10,30,0.28)');
    ctx.fillStyle = CARD_D; ctx.beginPath(); ctx.moveTo(-b.w / 2, 0); ctx.lineTo(-b.w / 2 - 34, -30); ctx.lineTo(-b.w / 2 - 34, -b.h - 30); ctx.lineTo(-b.w / 2, -b.h); ctx.fill();
    ctx.fillStyle = CARD; ctx.fillRect(-b.w / 2, -b.h, b.w, b.h); ctx.fillStyle = '#E8D3A8'; ctx.fillRect(-16, -b.h, 32, b.h);
    ctx.strokeStyle = CARD_D; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 72, -44); ctx.lineTo(sx * 72, -92); ctx.moveTo(sx * 72 - 16, -76); ctx.lineTo(sx * 72, -94); ctx.lineTo(sx * 72 + 16, -76); ctx.stroke(); }
    if (b.open < 1) { ctx.fillStyle = '#D8B27A'; ctx.beginPath(); ctx.moveTo(-b.w / 2, -b.h); ctx.lineTo(-b.w / 2 - 34, -b.h - 30); ctx.lineTo(b.w / 2 - 34, -b.h - 30); ctx.lineTo(b.w / 2, -b.h); ctx.fill(); ctx.fillStyle = '#E8D3A8'; ctx.beginPath(); ctx.moveTo(-16, -b.h); ctx.lineTo(-50, -b.h - 30); ctx.lineTo(-18, -b.h - 30); ctx.lineTo(16, -b.h); ctx.fill(); }
    else for (const sx of [-1, 1]) { ctx.fillStyle = sx < 0 ? '#B98C55' : '#D8B27A'; ctx.beginPath(); ctx.moveTo(sx * b.w / 2 - (sx < 0 ? 34 : 0), -b.h - (sx < 0 ? 30 : 0)); ctx.lineTo(sx * b.w / 2 - (sx > 0 ? 34 : 0), -b.h - (sx > 0 ? 30 : 0)); ctx.lineTo(sx * (b.w / 2 + 62) - 22, -b.h - 78); ctx.lineTo(sx * (b.w / 2 + 62) + 12, -b.h - 48); ctx.fill(); }
    ctx.restore();
  }
  // the bed: where it is, whether it is upside down, who carries it
  function bedState(t) {
    if (t < 3.2) return null;
    const hn = hand(NEAR, t, 0);
    if (t < 5.45) return { x: hn[0] + 10, y: Math.min(hn[1] + 70, 1398), rot: 0.12 * Math.sin(t * 9) * clamp((4.9 - t) * 3), carried: t > 3.4 && t < 5.3, hide: clamp((3.55 - t) / 0.35) };
    if (t < 20.9) return { x: BEDP[0], y: BEDP[1] + 3 * (U.pulse(t, 5.82, 12) + U.pulse(t, 6.18, 12) + U.pulse(t, 12.25, 9)), rot: 0 };
    if (t < 21.22) { const k = (t - 20.9) / 0.32; return { x: BEDP[0] + 65 * k, y: BEDP[1] - 110 * 4 * k * (1 - k), rot: Math.PI * k, flying: true }; }
    if (t < 23.95) return { x: BEDP[0] + 65, y: BEDP[1], flip: true, squash: U.pulse(t, 21.22, 9) };
    return { x: hn[0] - 30, y: hn[1] + 48, flip: true, carried: true, rot: -0.25 * clamp((t - 23.95) / 0.6) };
  }
  function bed(ctx, b, part) { // part: 'back' | 'front' | 'all'
    if (!b) return;
    ctx.save(); ctx.translate(b.x, b.y - 30); ctx.rotate(b.rot || 0); ctx.translate(0, 30);
    if (b.flip) { if (part !== 'back') { const q = b.squash || 0; ctx.scale(1 + 0.1 * q, 1 - 0.18 * q); ell(ctx, 0, 0, 130, 16, 'rgba(8,10,30,0.25)'); ctx.fillStyle = TEAL_D; ctx.beginPath(); ctx.ellipse(0, -2, 126, 66, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = TEAL; ctx.beginPath(); ctx.ellipse(-14, -6, 104, 52, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = TEAL_D; ctx.fillRect(-126, -4, 252, 8); } ctx.restore(); return; }
    if (part !== 'front') { if (!b.carried && !b.flying) ell(ctx, 0, 0, 132, 16, 'rgba(8,10,30,0.25)'); ell(ctx, 0, -46, 126, 44, TEAL_D); ell(ctx, 0, -40, 100, 29, CUSH); ell(ctx, 16, -36, 70, 18, '#E6D4B8'); }
    if (part !== 'back') { ctx.save(); ctx.beginPath(); ctx.rect(-140, -38, 280, 80); ctx.clip(); ell(ctx, 0, -30, 126, 42, TEAL); ctx.restore(); ctx.strokeStyle = '#7FD6D0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, -34, 112, 34, 0, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
    if (b.hide) { ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${b.hide})`; ctx.fillRect(-150, -100, 300, 130); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  }
  function treat(ctx, x, y, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ell(ctx, 0, 0, 15, 9, TREAT); ctx.fillStyle = TREAT; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(24, -9); ctx.lineTo(24, 9); ctx.fill(); ell(ctx, -7, -2, 2.2, 2.2, '#8A5A18'); ctx.restore(); }
  function treats(ctx, t) {
    // the first treat: shown off, dropped in, fished out, eaten
    if (t > 13.6 && t < 17.1) {
      const hn = hand(NEAR, t, 0); let p;
      if (t < 14.8) p = [hn[0] + 26, hn[1] - 26]; else if (t < 15.0) { const k = (t - 14.8) / 0.2; p = [lerp(hn[0] + 26, 915, k), lerp(hn[1] - 26, 1366, k * k)]; }
      else if (t < 16.42) p = [915, 1366]; else { const k = E(clamp((t - 16.42) / 0.48)); p = [lerp(915, 826, k), lerp(1366, 1392, k) - 26 * 4 * k * (1 - k) * (k < 0.5 ? 1 : 0.2)]; }
      treat(ctx, p[0], p[1], t < 14.8 ? 0.4 : 0);
    }
    // the pile: poured in, then catapulted out with the bed
    for (let i = 0; i < 5; i++) {
      const t0 = 17.92 + i * 0.16, inBed = [872 + i * 17, 1368 - (i % 2) * 9], out = [806 + i * 20, 1408 + (i % 2) * 12], eaten = 21.55 + i * 0.3;
      if (t < t0 || t > eaten) continue;
      let p;
      if (t < t0 + 0.25) { const k = (t - t0) / 0.25; p = [lerp(905, inBed[0], k), lerp(1262, inBed[1], k * k)]; }
      else if (t < 20.9) p = inBed;
      else { const k = clamp((t - 20.9) / 0.4); p = [lerp(inBed[0], out[0], k), lerp(inBed[1], out[1], k) - (150 + i * 22) * 4 * k * (1 - k)]; }
      treat(ctx, p[0], p[1], i * 1.3 + (t > 20.9 && t < 21.3 ? (t - 20.9) * 14 : 0));
    }
  }
  function fxLines(ctx, t) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.fillStyle = 'rgba(255,246,200,0.95)'; ctx.lineCap = 'round';
    for (const [tp, x, y, r] of [[9.8, 850, 1850, 150], [21.22, 970, 1400, 150]]) { const k = (t - tp) / 0.35; if (k > 0 && k < 1) { ctx.lineWidth = 6 * (1 - k); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.15 - i * 0.32; ctx.beginPath(); ctx.moveTo(x + s * (r + 60 * k) * Math.cos(a), y + (r + 60 * k) * Math.sin(a) * 0.5); ctx.lineTo(x + s * (r + 40 + 110 * k) * Math.cos(a), y + (r + 40 + 110 * k) * Math.sin(a) * 0.5); ctx.stroke(); } } }
    if (t > 3.9 && t < 4.9) { const b = bedState(t); for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 1.5, r = 175 + 12 * Math.sin(t * 9 + i), sz = 13 + 7 * Math.sin(t * 12 + i * 2); const x = b.x + Math.cos(a) * r, y = b.y - 40 + Math.sin(a) * r * 0.6; ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.quadraticCurveTo(x, y, x + sz, y); ctx.quadraticCurveTo(x, y, x, y + sz); ctx.quadraticCurveTo(x, y, x - sz, y); ctx.quadraticCurveTo(x, y, x, y - sz); ctx.fill(); } }
  }

  // ---------- THE HOOK (0 - 2.2 s): Murphy's face fills the frame, then the parcel lands ----------
  const HOOK = 2.2;
  const HFACE = [[0, 0, ex({ pupil: AT_CAM })], [0.45, 0.3, ex({ pupil: AT_CAM, ba: -0.4 })], [0.95, 0.15, ex({ lid: 0.34, pupil: [0.7, -0.9], ba: -0.4 })], [1.3, 0.06, SHOCK], [1.75, 0.3, ex({ pupil: [0.8, 0.1], ear: 0.3 })], [2.0, 0.15, ex({ pupil: AT_CAM })]];
  function hook(ctx, t) {
    const thud = U.pulse(t, 1.3, 6), sh = 26 * thud;
    ctx.save(); ctx.translate(U.noise1(t * 30, 1) * sh, U.noise1(t * 30, 2) * sh);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#434D8A'); g.addColorStop(1, '#5560A6'); ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120);
    ctx.fillStyle = '#434D8A'; for (let x = 90; x < W; x += 300) ctx.fillRect(x, -60, 10, H);
    ctx.fillStyle = '#93725F'; ctx.fillRect(-60, 1560, W + 120, 500); ctx.fillStyle = '#B4BCDC'; ctx.beginPath(); ctx.roundRect(-60, 1500, 900, 90, 20); ctx.fill(); ctx.fillStyle = '#8C95BA'; ctx.fillRect(-60, 1560, 900, 30);
    // the parcel drops in behind him
    const k = clamp((t - 1.02) / 0.28), by = lerp(-1300, 1560, k * k);
    if (t > 0.6) { ctx.fillStyle = `rgba(8,10,30,${0.3 * clamp((t - 0.6) / 0.5)})`; ctx.beginPath(); ctx.ellipse(900, 1575, 420 * clamp((t - 0.6) / 0.7), 50, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = CARD; ctx.fillRect(610, by - 1180, 640, 1180); ctx.fillStyle = CARD_D; ctx.fillRect(610, by - 1180, 26, 1180); ctx.fillStyle = '#E8D3A8'; ctx.fillRect(880, by - 1180, 90, 1180);
    ctx.strokeStyle = CARD_D; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(740, by - 240); ctx.lineTo(740, by - 420); ctx.moveTo(690, by - 370); ctx.lineTo(740, by - 426); ctx.lineTo(790, by - 370); ctx.stroke();
    // Murphy: loafing on the laptop, head to the camera
    const hop = 70 * thud * Math.abs(Math.cos((t - 1.3) * 9)) * (t > 1.3 ? 1 : 0), f = { ...track(HFACE, t).v };
    f.A = { lid: f.la, closed: f.la > 0.93, browY: f.browY + f.ba }; f.B = { lid: f.lb, closed: f.lb > 0.93 };
    f.ear = clamp(f.ear + 0.6 * U.pulse(t, 0.25, 8) + 0.5 * U.pulse(t, 2.02, 9));
    ell(ctx, 520, 1545, 560, 44, 'rgba(8,10,30,0.3)');
    ell(ctx, 480, 1385 - hop, 500, 180, '#50506A'); ell(ctx, 480, 1387 - hop, 493, 174, '#2C2C38'); ctx.save(); ctx.beginPath(); ctx.ellipse(480, 1387 - hop, 493, 174, 0, 0, TAU); ctx.clip(); ell(ctx, 560, 1460 - hop, 470, 150, '#22222C'); ctx.restore();
    for (const px of [250, 420]) { ell(ctx, px, 1520 - hop, 92, 50, '#50506A'); ell(ctx, px, 1521 - hop, 86, 45, '#2C2C38'); }
    M.head(ctx, 500, 900 - hop + 4 * Math.sin(t * 2.2), 150, 0, 0.03 * Math.sin(t * 1.3) - 0.1 * thud, f);
    if (t > 1.3 && t < 1.7) { const q = (t - 1.3) / 0.4; ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - q)})`; ctx.lineWidth = 16 * (1 - q); for (let i = 0; i < 5; i++) { const a = -0.25 - i * 0.28; ctx.beginPath(); ctx.moveTo(640 - Math.cos(a) * (180 + 160 * q), 1540 + Math.sin(a) * (120 + 100 * q)); ctx.lineTo(640 - Math.cos(a) * (280 + 320 * q), 1540 + Math.sin(a) * (190 + 200 * q)); ctx.stroke(); } }
    ctx.restore();
  }

  Studio.film({
    draw(ctx, t) {
      if (t < HOOK) hook(ctx, t);
      else {
        ctx.save(); camera(ctx, t);
        room(ctx); chair(ctx); desk(ctx);
        const e = mimoState(t), sN = rotAbout([272, 1165], HIP, e.lean), sF = rotAbout([222, 1140], HIP, e.lean);
        const hN = hand(NEAR, t, 0), hF = hand(FAR, t, 2.1), over = inAny(t, OVER_CAT);
        const bx = boxState(t), bd = bedState(t), held = bd && (bd.carried || bd.flying);
        laptop(ctx, t);
        if (bd && !held) bed(ctx, bd, 'back');
        boxBack(ctx, bx);
        if (bd && t < 3.6) bed(ctx, bd, 'all');
        arm(ctx, sF, hF, true);
        mimoTorso(ctx, t, e);
        if (!over && !(bd && bd.carried)) arm(ctx, sN, hN, false);
        murphy(ctx, t);
        if (bd && !held) bed(ctx, bd, 'front');
        boxFront(ctx, bx);
        treats(ctx, t);
        if (bd && held && t >= 3.6) bed(ctx, bd, 'all');
        if (over || (bd && bd.carried)) arm(ctx, sN, hN, false);
        fxLines(ctx, t);
        ctx.restore();
      }
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,8,30,0.42)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    },
    fadeOut: 0,
    post: { paper: 0, vignette: 0, grain: 0.03 },
  });
})();
