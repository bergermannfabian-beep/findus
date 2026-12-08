// MURPHY — EPISODE 001: THE KEYBOARD. Every frame is a pure function of t. Murphy comes from murphy.js (the reference rig).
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
  const HOME = [868, 1335], KB = [592, 1347], TOP = [600, 1333];
  const POS = [
    [0, 0, HOME], [4.0, 0.5, [575, 1347], 210],
    [8.6, 0.5, [575, 1180]], [9.1, 0.45, [HOME[0], 1170]], [9.55, 0.22, HOME],
    [17.55, 0.6, KB], [19.1, 0.42, [905, 1345]], [19.7, 0.5, KB], [20.5, 0.32, [915, 1345]], [20.95, 0.36, [600, 1347]],
    [24.0, 0.3, [600, 1195]], [24.3, 0.3, [HOME[0], 1185]], [24.6, 0.2, HOME],
    [26.25, 0.7, TOP],
  ];
  const P0 = { yaw: -65, hr: 2.4, hf: 2.55, ar: -1.3, af: 1.3, FL: [1.15, 0.38, 0], FR: [1.15, 0.38, 0], RL: [-1.1, 0.38, 0], RR: [-1.1, 0.38, 0], headA: 0.75, headH: 1.45, headYaw: 20, headRot: 0, walk: 0, tail: [[-1.3, 0.2, 0], [-2.9, 1.4, 0], [-1.9, 3.5, 0]] };
  const mk = (o) => ({ ...P0, ...o });
  const SIT = mk({ hr: 1.25, hf: 2.95, ar: -1.1, af: 0.7, FL: [1.0, 0.38, 0], FR: [1.0, 0.38, 0], RL: [0.2, 0.38, 0], RR: [0.2, 0.38, 0], headA: 0.45, headH: 1.5, headYaw: 28, tail: [[-1.3, -0.9, 0], [-2.8, -1.0, 0], [-2.6, 0.5, 0]] });
  const CROUCH = mk({ hr: 1.55, hf: 1.75, FL: [1.5, 0.38, 0.1], FR: [1.5, 0.38, 0.1], RL: [-0.9, 0.38, -0.1], RR: [-0.9, 0.38, -0.1], headA: 0.9, headH: 1.15, headYaw: 15, tail: [[-1.4, -0.2, 0], [-2.8, -0.4, 0], [-3.6, 0.3, 0]] });
  const JUMP = mk({ yaw: -78, hr: 2.5, hf: 3.0, FL: [3.0, 1.7, 0], FR: [2.6, 1.3, 0], RL: [-2.8, 1.5, 0], RR: [-2.4, 1.1, 0], headA: 1.0, headH: 1.3, headYaw: 10, tail: [[-1.4, 0.1, 0], [-2.8, 0.6, 0], [-3.9, 0.2, 0]] });
  const SIT_KB = { ...SIT, yaw: -75, headYaw: 32 };
  const HANG = mk({ yaw: -70, ar: -0.2, af: 0.3, hr: 1.7, hf: 5.0, FL: [1.4, 3.4, 0.2], FR: [1.2, 3.0, 0.2], RL: [0.5, -0.5, 0], RR: [0.1, -0.9, 0], headA: 0.1, headH: 1.4, headYaw: 60, tail: [[-0.5, -1.2, 0], [-0.9, -2.4, 0], [-0.4, -3.3, 0]] });
  const SIT_BACK = { ...SIT, yaw: 118, headYaw: -18, tail: [[-1.3, -0.9, 0], [-2.6, -1.0, 0], [-3.0, -0.4, 0]] };
  const REACH = mk({ hr: 1.25, hf: 2.5, ar: -0.9, af: 1.45, FL: [4.35, -0.3, -0.1], FR: [1.5, 0.38, 0], RL: [0.3, 0.38, 0], RR: [0.3, 0.38, 0], headA: 0.55, headH: 1.5, headYaw: 30, tail: [[-1.3, -0.9, 0], [-2.8, -0.8, 0], [-3.2, 0.6, 0]] });
  const LIE = mk({ yaw: -75, hr: 1.3, hf: 1.4, ar: -1.1, af: 1.0, FL: [1.9, 0.4, 0], FR: [1.6, 0.4, 0], RL: [-0.6, 0.4, 0], RR: [-0.9, 0.4, 0], headA: 0.8, headH: 0.9, headYaw: 38, tail: [[-1.3, -0.9, 0], [-2.6, -0.9, 0], [-3.0, 0.2, 0]] });
  const SLEEP = { ...LIE, yaw: -65, headYaw: 30 };
  const SLEEP_REACH = { ...SLEEP, FL: [4.75, -0.2, -0.06] };
  const LIE_LONG = mk({ yaw: -80, hr: 1.3, hf: 1.3, ar: -2.1, af: 1.9, FL: [3.7, 0.4, 0], FR: [3.3, 0.4, 0], RL: [-3.5, 0.4, 0], RR: [-3.1, 0.4, 0], headA: 0.9, headH: 0.95, headYaw: 45, tail: [[-1.1, 0.4, 0], [-2.0, 1.7, 0], [-1.2, 2.7, 0]] });
  const WALK = mk({ yaw: -80, walk: 1, headYaw: 12 }), RUN = mk({ yaw: -80, walk: 1.6, hf: 2.4, headYaw: 8, headH: 1.3, tail: [[-1.4, 0.1, 0], [-2.8, 0.5, 0], [-3.8, 0.3, 0]] });
  const TURN = mk({ yaw: 20, walk: 0.6, headYaw: -15 });
  const LOAF = mk({ yaw: 76, hr: 1.3, hf: 1.38, ar: -1.1, af: 1.0, FL: [1.55, 0.4, 0], FR: [1.35, 0.4, 0], RL: [-0.6, 0.4, 0], RR: [-0.9, 0.4, 0], headA: 0.55, headH: 1.0, headYaw: -76, tail: [[-1.3, -0.9, -0.3], [-2.4, -1.0, -1.0], [-1.0, -1.05, -1.7]] });
  const POSE = [
    [0, 0, SIT], [3.3, 0.4, CROUCH], [4.0, 0.14, JUMP], [4.42, 0.1, { ...CROUCH, yaw: -75 }], [4.62, 0.3, SIT_KB],
    [8.45, 0.35, HANG], [9.55, 0.25, SIT], [9.95, 0.45, SIT_BACK], [11.55, 0.3, { ...SIT_BACK, headYaw: -100 }], [12.0, 0.4, SIT], [12.4, 1.2, REACH], [13.7, 0.12, SLEEP],
    [15.55, 0.85, SLEEP_REACH], [16.5, 0.12, SLEEP],
    [17.45, 0.2, WALK], [18.1, 0.28, LIE], [19.65, 0.15, WALK], [20.15, 0.25, LIE], [20.92, 0.12, RUN], [21.28, 0.3, LIE_LONG],
    [23.95, 0.25, HANG], [24.6, 0.2, SIT], [26.15, 0.2, WALK], [26.85, 0.3, TURN], [27.15, 0.35, LOAF],
  ];
  const X0 = { lid: 0.52, lidTilt: 0, low: 0, pupil: [0, 0.15], pSize: 1, browA: 0, browY: 0.06, ear: 0, earFwd: 0, mouth: 'bored', la: 0.52, lb: 0.52 };
  const ex = (o) => { const e = { ...X0, ...o }; if (o.lid !== undefined && o.la === undefined) e.la = e.lb = o.lid; return e; };
  const AT_KB = [-0.85, 0.5], AT_MIMO = [-0.85, -0.5], AT_CAM = [0, 0.1];
  const BORED = ex({}), OFFENDED = ex({ lid: 0.46, lidTilt: 0.3, browA: 0.42, browY: 0.24, mouth: 'flatskew', ear: 0.9, pupil: [0.5, 0.1] });
  const ASLEEP = ex({ lid: 1, mouth: 'w', browY: 0.1 }), ALERT = ex({ lid: 0.16, pSize: 1.2, earFwd: 1, browY: -0.2, pupil: AT_KB });
  const FACE = [
    [0, 0, BORED], [1.0, 0.3, ex({ pupil: AT_KB })], [1.8, 0.3, ex({ pupil: AT_MIMO })], [2.6, 0.3, ex({ pupil: AT_KB })], [3.3, 0.3, ALERT], [4.0, 0.1, ex({ lid: 0.1, pSize: 0.9, ear: 0.7 })],
    [4.62, 0.25, ex({ pupil: AT_MIMO })], [6.3, 0.3, ex({ lid: 1, pupil: AT_MIMO })], [6.72, 0.3, ex({ pupil: AT_MIMO })],
    [8.5, 0.2, ex({ pupil: AT_CAM, ear: 0.4 })], [9.6, 0.25, OFFENDED], [11.55, 0.25, ex({ lid: 0.55, pupil: [0.9, 0.3], ear: 0.3 })], [12.0, 0.3, ex({ pupil: AT_MIMO })],
    [12.4, 0.4, ex({ lid: 0.42, pupil: AT_KB, browA: 0.2, browY: 0.16, mouth: 'smirk' })], [13.68, 0.08, ASLEEP],
    [15.35, 0.22, ex({ la: 0.4, lb: 1, pupil: AT_MIMO, mouth: 'w' })], [15.85, 0.25, ex({ la: 0.4, lb: 1, pupil: AT_KB, mouth: 'smirk' })], [16.48, 0.08, ASLEEP],
    [17.45, 0.2, ex({ pupil: AT_KB })], [18.2, 0.25, ex({ pupil: AT_MIMO, mouth: 'w' })], [19.05, 0.15, ex({ pupil: AT_CAM })], [19.65, 0.15, ex({ pupil: AT_KB, browA: 0.25, browY: 0.15 })], [20.2, 0.2, ex({ pupil: AT_MIMO, mouth: 'w' })],
    [20.45, 0.12, ex({ pupil: AT_CAM })], [20.92, 0.1, ALERT], [21.35, 0.3, ex({ lid: 0.5, pupil: AT_MIMO, mouth: 'smirk', browA: 0.15 })], [23.4, 0.3, ex({ pupil: AT_CAM, mouth: 'smirk' })],
    [23.95, 0.2, ex({ pupil: AT_CAM, ear: 0.4 })], [24.6, 0.2, OFFENDED], [25.3, 0.1, ex({ lid: 0.12, pSize: 0.8, pupil: AT_KB, earFwd: 0.8, browY: -0.25 })], [25.9, 0.3, ex({ pupil: AT_KB })],
    [26.85, 0.2, ex({ pupil: AT_CAM })], [27.2, 0.3, ex({ pupil: AT_CAM })], [27.6, 0.4, ex({ lid: 1, pupil: AT_CAM, mouth: 'w' })],
  ];
  function murphy(ctx, t) {
    const ps = track(POS, t), pose = { ...track(POSE, t).v }, f = { ...track(FACE, t).v };
    let [x, y] = ps.v;
    if (ps.key[3]) y -= ps.key[3] * 4 * ps.raw * (1 - ps.raw); // the jump
    // life: breathing, a tail that never stops, walking legs
    pose.hf += 0.035 * Math.sin(t * 2.1);
    const sw = Math.sin(t * 2.6) * 0.35 + Math.sin(t * 6.1) * 0.08;
    pose.tail = pose.tail.map((q, i) => [q[0] + (i === 2 ? sw * 0.5 : 0), q[1] + i * 0.12 * Math.sin(t * 2.6 + 1), q[2]]);
    if (inAny(t, [[10.1, 11.6], [24.75, 25.3]])) pose.tail[2] = [pose.tail[2][0], pose.tail[2][1] + 0.9 * Math.abs(Math.sin(t * 9)), pose.tail[2][2]]; // offended tail thumping
    if (pose.walk > 0.01) { const ph = t * 15; for (const [k, o] of [['FL', 0], ['RR', 0.4], ['FR', Math.PI], ['RL', Math.PI + 0.4]]) { const L = pose[k]; pose[k] = [L[0] + Math.sin(ph + o) * 0.8 * pose.walk, L[1] + Math.max(0, Math.cos(ph + o)) * 0.5 * pose.walk, L[2]]; } pose.hf += 0.06 * Math.sin(ph * 2); }
    if (t > 12.6 && t < 13.6) pose.FL = [pose.FL[0] + 0.03 * Math.sin(t * 40), pose.FL[1], pose.FL[2]]; // the paw trembles with effort
    const press = Math.max(U.pulse(t, 13.62, 14), U.pulse(t, 16.42, 14)); pose.FL = [pose.FL[0], pose.FL[1] - 0.22 * press, pose.FL[2]];
    f.A = { lid: f.la, closed: f.la > 0.93 }; f.B = { lid: f.lb, closed: f.lb > 0.93 };
    if (Math.abs(((t + 0.7) % 3.4) - 0.1) < 0.07 && f.la < 0.9 && !(t > 5 && t < 8)) { f.A = { closed: true }; f.B = { closed: true }; } // ordinary blinks
    const twitch = U.pulse(t, 2.2, 9) + U.pulse(t, 7.3, 9) + U.pulse(t, 14.6, 9) + U.pulse(t, 28.9, 7); f.ear = clamp(f.ear + 0.5 * twitch);
    pose.expr = f;
    const land = U.pulse(t, 4.5, 9), flop = U.pulse(t, 18.38, 8) + U.pulse(t, 20.4, 8) + U.pulse(t, 21.58, 7) + U.pulse(t, 27.5, 7);
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + 0.14 * land + 0.07 * flop, 1 - 0.2 * land - 0.1 * flop);
    M.draw4(ctx, 0, 0, CU, { ...pose, shadowW: 2.4 - clamp((1335 - y) / 260) }); ctx.restore();
    return [x, y];
  }
  const catXY = (t) => { const ps = track(POS, t); return [ps.v[0], ps.v[1] - (ps.key[3] ? ps.key[3] * 4 * ps.raw * (1 - ps.raw) : 0)]; };

  // ---------- the laptop ----------
  const A = [440, 1385], B = [790, 1385], C = [651, 1276], Dd = [301, 1276], LID = 350;
  const lidAngle = (t) => { const k = clamp((t - 24.95) / 0.38); return lerp(82, 180, k * k * k) - 7 * U.pulse(t, 25.33, 14) * Math.abs(Math.cos((t - 25.33) * 30)) * (t >= 25.33 ? 1 : 0); };
  const lidTop = (t) => { const a = (lidAngle(t) * Math.PI) / 180, dx = Math.cos(a) * LID, dy = -Math.sin(a) * LID - 12 * clamp((lidAngle(t) - 150) / 30); return [[B[0] + dx, B[1] + dy], [C[0] + dx, C[1] + dy]]; };
  const keyPt = (u, v) => [Dd[0] + u * 350 + v * 139, Dd[1] + v * 109];
  const TYPING = [[0.3, 4.42], [10.95, 13.66], [15.0, 16.42], [17.0, 18.08], [19.58, 20.14]];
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
    const hit = Math.max(U.pulse(t, 13.62, 5), U.pulse(t, 16.42, 5)); if (hit > 0.05) { ctx.fillStyle = `rgba(255,214,90,${hit})`; ctx.beginPath(); ctx.roundRect(78 + 9 * 26.5, 28 + 3 * 66, 21, 52, 5); ctx.fill(); }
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
    [0, 0, fc({ mouth: 'smile' })], [4.45, 0.1, fc({ brow: 0.9, eye: 1.2, pup: 0.6, look: 0.6, lookY: 0.7, mouth: 'o', lean: -0.05 })], [5.2, 0.3, fc({ brow: -0.7, eye: 0.72, look: 0.55, lookY: 0.7, lean: 0.0 })],
    [6.9, 0.08, fc({ brow: -0.7, eye: 0.45, look: 0.55, lookY: 0.7, lean: 0.0 })], [7.05, 0.08, fc({ brow: -0.7, eye: 0.72, look: 0.55, lookY: 0.7, lean: 0.0 })],
    [8.1, 0.3, fc({ brow: -0.4, eye: 0.8, look: 0.7, lookY: 0.5, lean: 0.08 })], [9.1, 0.4, fc({ brow: -0.4, eye: 0.8, look: 1, lookY: 0.2, lean: 0.17 })], [9.8, 0.3, fc({ brow: 0.5, eye: 0.12, mouth: 'smile', lean: -0.04, tilt: -0.08 })],
    [10.35, 0.2, fc({ mouth: 'smile', look: 1 })], [13.72, 0.1, fc({ brow: -0.5, eye: 0.6, look: 1, lookY: 0.45 })], [15.0, 0.2, fc({ brow: -0.5 })],
    [16.45, 0.08, fc({ brow: -1, eye: 1.15, pup: 0.7, look: 1, lookY: 0.45, mouth: 'grit', lean: -0.03 })], [17.0, 0.2, fc({ brow: -0.9, mouth: 'grit' })],
    [18.2, 0.2, fc({ brow: 0.3, eye: 0.95, look: 0.7, lookY: 0.9 })], [19.0, 0.1, fc({ brow: -0.9, mouth: 'grit', look: 0.9, lookY: 0.6, lean: 0.1 })], [19.58, 0.15, fc({ brow: -0.9, mouth: 'grit' })],
    [20.2, 0.12, fc({ brow: -1, eye: 0.7, look: 0.7, lookY: 0.9, mouth: 'grit' })], [20.42, 0.1, fc({ brow: -1, mouth: 'grit', look: 0.9, lookY: 0.6, lean: 0.11 })], [20.88, 0.12, fc({ brow: -0.6, eye: 0.9, look: 1, lookY: 0.4 })],
    [21.4, 0.12, fc({ brow: 0.9, eye: 1.2, pup: 0.55, look: 0.6, lookY: 0.8, mouth: 'o' })], [22.1, 0.4, fc({ brow: 1, eye: 0.9, look: 0.2, lookY: -0.8, mouth: 'wavy', sweat: 1, tilt: -0.22, lean: -0.08 })],
    [23.8, 0.2, fc({ brow: -1, mouth: 'grit', look: 0.8, lookY: 0.6, lean: 0.1 })], [24.3, 0.3, fc({ brow: -1, mouth: 'grit', look: 1, lookY: 0.2, lean: 0.17 })], [24.85, 0.15, fc({ brow: -1, mouth: 'grit', look: 1, lookY: 0.4, lean: 0.1 })],
    [25.6, 0.4, fc({ brow: 0.5, eye: 0.1, mouth: 'smile', lean: -0.07, tilt: -0.1 })], [26.7, 0.2, fc({ brow: 0.6, eye: 1.05, pup: 0.8, look: 0.9, lookY: 0.6, lean: -0.02 })], [27.6, 0.4, fc({ brow: 0.2, eye: 0.62, look: 0, lookY: 0, lean: -0.03 })],
  ];
  // hands: near and far. Each is [t, d, [x, y]].
  const NK = [562, 1356], FK = [486, 1310];
  const NEAR = [
    [0, 0, NK], [4.45, 0.12, [450, 1215]], [8.1, 0.35, [560, 1245]], [8.6, 0.5, [575, 1075]], [9.1, 0.45, [868, 1065]], [9.55, 0.22, [868, 1230]], [9.85, 0.3, [318, 842]], [10.1, 0.2, [250, 836]], [10.35, 0.22, [718, 1352]], [10.92, 0.14, NK],
    [16.45, 0.08, [480, 1250]], [16.95, 0.15, NK], [19.0, 0.1, [520, 1285]], [19.1, 0.42, [822, 1290]], [19.55, 0.14, NK], [20.42, 0.08, [520, 1285]], [20.5, 0.32, [832, 1290]], [20.84, 0.12, NK],
    [21.42, 0.14, [440, 1190]], [22.1, 0.4, [312, 1016]], [23.75, 0.25, [600, 1250]], [24.0, 0.3, [600, 1100]], [24.3, 0.3, [868, 1090]], [24.6, 0.2, [868, 1235]], [24.8, 0.15, [770, 985]], [25.5, 0, [370, 1318]], [25.75, 0.4, [470, 1432]],
  ];
  const FAR = [
    [0, 0, FK], [4.45, 0.12, [400, 1180]], [8.1, 0.35, [585, 1235]], [8.6, 0.5, [600, 1068]], [9.1, 0.45, [893, 1058]], [9.55, 0.22, [893, 1222]], [9.85, 0.3, FK],
    [16.45, 0.08, [420, 1225]], [16.95, 0.15, FK], [21.42, 0.14, [380, 1165]], [22.1, 0.4, [150, 1008]], [23.75, 0.25, [625, 1240]], [24.0, 0.3, [625, 1092]], [24.3, 0.3, [893, 1082]], [24.6, 0.2, [893, 1227]], [24.8, 0.2, [430, 1318]], [25.7, 0.4, [392, 1392]],
  ];
  const HIP = [190, 1500];
  const typing = (t) => (inAny(t, TYPING) ? 1 : 0);
  function hand(T, t, phase) {
    let [x, y] = track(T, t).v;
    if (T === NEAR && t >= 24.95 && t < 25.7) { const [Bt, Ct] = lidTop(t); x = (Bt[0] + Ct[0]) / 2; y = (Bt[1] + Ct[1]) / 2; } // riding the lid down
    const ty = typing(t) * (t < 16.9 || t > 18.1 ? 1 : 1.4);
    return [x + ty * 5 * Math.sin(t * 23 + phase), y - ty * 9 * Math.max(0, Math.sin(t * 31 + phase * 2))];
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
  function mimoState(t) { const e = { ...track(MFACE, t).v }; e.lean = Math.max(-0.02, e.lean) + 0.006 * Math.sin(t * 1.7) + typing(t) * 0.006 * Math.sin(t * 11); if (Math.abs(((t + 1.9) % 3.9) - 0.1) < 0.07 && e.eye > 0.3 && !(t > 5 && t < 8)) e.eye = 0.1; return e; }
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
    [0, 0, WIDE], [0.01, 3.9, [505, 1012, 1.07]], [4.0, 0.5, [520, 990, 1.04]], [5.1, 0.7, PUSH], [7.95, 0.5, WIDE],
    [12.3, 1.3, PUSH], [13.74, 0.22, [530, 975, 1.03]], [15.3, 0.9, PUSH], [16.5, 0.22, [530, 975, 1.03]],
    [21.9, 0.5, PUSH], [23.85, 0.3, WIDE], [26.4, 1.2, [505, 1012, 1.07]], [27.7, 2.3, PUSH],
  ];
  function camera(ctx, t) {
    let [cx, cy, z] = track(CAM, t).v;
    const shake = 16 * U.pulse(t, 4.5, 7) + 22 * U.pulse(t, 25.33, 6) + 8 * (U.pulse(t, 18.38, 9) + U.pulse(t, 20.4, 9) + U.pulse(t, 21.58, 7));
    cx = clamp(cx, W / 2 / z, W - W / 2 / z); cy = clamp(cy, H / 2 / z, H - H / 2 / z);
    ctx.translate(W / 2 + U.noise1(t * 28, 1) * shake, H / 2 + U.noise1(t * 28, 2) * shake); ctx.scale(z, z); ctx.translate(-cx, -cy);
  }
  const OVER_CAT = [[8.1, 9.85], [19.0, 19.56], [20.42, 20.86], [23.75, 24.82]];
  function fxLines(ctx, t) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineCap = 'round';
    for (const tp of [13.62, 16.42]) { const k = (t - tp) / 0.3; if (k > 0 && k < 1) { const [kx, ky] = keyPt(0.93, 0.83); ctx.lineWidth = 5 * (1 - k); for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.1 + (0.8 * i) / 5); ctx.beginPath(); ctx.moveTo(kx + Math.cos(a) * (26 + 34 * k), ky - 14 + Math.sin(a) * (26 + 34 * k)); ctx.lineTo(kx + Math.cos(a) * (42 + 50 * k), ky - 14 + Math.sin(a) * (42 + 50 * k)); ctx.stroke(); } } }
    for (const [tp, x, y] of [[4.5, 575, 1350], [25.33, 560, 1380]]) { const k = (t - tp) / 0.35; if (k > 0 && k < 1) { ctx.lineWidth = 6 * (1 - k); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.15 - i * 0.32; ctx.beginPath(); ctx.moveTo(x + s * (150 + 60 * k) * Math.cos(a), y + (150 + 60 * k) * Math.sin(a) * 0.5); ctx.lineTo(x + s * (190 + 110 * k) * Math.cos(a), y + (190 + 110 * k) * Math.sin(a) * 0.5); ctx.stroke(); } } }
  }

  Studio.film({
    draw(ctx, t) {
      ctx.save(); camera(ctx, t);
      room(ctx); chair(ctx); desk(ctx);
      const e = mimoState(t), sN = rotAbout([272, 1165], HIP, e.lean), sF = rotAbout([222, 1140], HIP, e.lean);
      const hN = hand(NEAR, t, 0), hF = hand(FAR, t, 2.1), over = inAny(t, OVER_CAT);
      laptop(ctx, t);
      arm(ctx, sF, hF, true);
      mimoTorso(ctx, t, e);
      if (!over) arm(ctx, sN, hN, false);
      murphy(ctx, t);
      if (over) arm(ctx, sN, hN, false);
      fxLines(ctx, t);
      ctx.restore();
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,8,30,0.42)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    },
    fadeOut: 0,
    post: { paper: 0, vignette: 0, grain: 0.03 },
  });
})();
