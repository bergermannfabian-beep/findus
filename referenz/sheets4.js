// Reference sheets for Murphy on all fours, black. sheets4.html?sheet=A|B|C|D
(function () {
  const { draw4, head, EXPR, C } = Murphy; Murphy.setStyle('black');
  const sheet = new URLSearchParams(location.search).get('sheet') || 'A', LINE = 'rgba(255,255,255,0.8)';
  const cv = document.getElementById('c'), ctx = cv.getContext('2d'); ctx.scale(2, 2);
  ctx.fillStyle = '#5E6CA8'; ctx.fillRect(0, 0, 1920, 1080);
  const grid = (cols, rows, i) => { const w = 1920 / cols, h = 1080 / rows; return [w * (i % cols) + w / 2, h * Math.floor(i / cols)]; };
  const arc = (x, y, r, a0, a1) => { ctx.strokeStyle = LINE; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke(); };
  const SIT = { yaw: 60, hr: 1.25, hf: 2.95, ar: -1.1, af: 0.7, FL: [1.0, 0.38], FR: [1.0, 0.38], RL: [0.2, 0.38], RR: [0.2, 0.38], headA: 0.45, headH: 1.5, tail: [[-1.3, -0.9], [-2.8, -1.0], [-2.6, 0.5]] };
  if (sheet === 'A') {
    [0, 30, -90, 90, 180, 150].forEach((yaw, i) => { const [cx, top] = grid(3, 2, i); draw4(ctx, cx, top + 480, 56, { yaw, expr: EXPR.bored }); });
  } else if (sheet === 'B') {
    Object.keys(EXPR).forEach((k, i) => { const [cx, top] = grid(5, 2, i); head(ctx, cx, top + 300, 62, 0, k === 'confused' ? 0.13 : 0, EXPR[k]); });
  } else if (sheet === 'C') {
    const u = 36, P = [
      { p: { ...SIT, expr: EXPR.bored } },
      { p: { hr: 1.3, hf: 1.35, FL: [3.4, 0.4], FR: [3.0, 0.4], RL: [-0.9, 0.4], RR: [-1.3, 0.4], headA: 1.0, headH: 0.95, tail: [[-1.4, -0.9], [-2.9, -0.8], [-3.3, 0.5]], expr: { ...EXPR.sleepy, mouth: 'w', bags: false, ear: 0 } } },
      { p: { FL: [2.4, 0.38], FR: [0.6, 0.38], RL: [-0.8, 0.38], RR: [-2.5, 0.55, 0.1], tail: [[-0.9, 0.9], [-1.6, 2.4], [-0.6, 3.6]], expr: EXPR.smirk } },
      { dx: 10, dy: -10, p: { hr: 2.9, hf: 2.9, FL: [4.0, 1.7, -0.1], FR: [3.5, 1.3, -0.1], RL: [-3.9, 1.5, 0.1], RR: [-3.4, 1.1, 0.1], headA: 1.0, headH: 1.15, tail: [[-1.4, 0.1], [-2.8, 0.5], [-3.9, 0.1]], shadowW: 2.4, speed: true, expr: { lid: 0.12, pSize: 0.8, browA: 0.3, browY: 0.1, mouth: 'happy', ear: 0.7 } } },
      { dy: 10, p: { hr: 3.9, hf: 5.6, ar: -1.3, af: 1.3, FL: [3.3, 6.3], FR: [2.9, 5.8], RL: [-2.9, 2.6, 0.1], RR: [-2.5, 2.2, 0.1], tail: [[-1.2, -0.6], [-2.2, -1.4], [-3.2, -1.0]], shadowW: 1.8, expr: EXPR.happy } },
      { p: { hr: 3.2, hf: 1.5, FL: [3.7, 0.38], FR: [3.3, 0.38], RL: [-1.3, 0.38], RR: [-1.8, 0.38], headA: 1.1, headH: 0.75, tail: [[-0.5, 1.0], [-1.0, 2.2], [-0.2, 3.2]], expr: { closed: true, browY: -0.1, browA: -0.2, mouth: 'shock', ear: 0.3 } } },
      { p: { hr: 1.95, hf: 1.7, FL: [2.9, 0.38], FR: [1.4, 0.7, -0.15], RL: [-0.9, 0.38], RR: [-2.6, 0.38], headA: 1.3, headH: 0.95, tail: [[-1.4, -0.3], [-2.8, -0.5], [-3.8, 0.1]], expr: { ...EXPR.evil, pupil: [0.7, 0.1] } } },
      { dx: -40, p: { ...SIT, FR: [2.7, 3.1, -0.1], expr: { ...EXPR.bored, pupil: [0.6, 0.3] }, cup: true } },
      { p: { yaw: 70, ar: -0.2, af: 0.45, hr: 1.75, hf: 4.3, RL: [-0.3, 0.38], RR: [0.3, 0.38], FL: [1.9, 3.5, 0.2], FR: [1.7, 3.0, 0.2], headA: 0.15, headH: 1.5, tail: [[-1.3, -0.8], [-2.6, -0.6], [-2.7, 1.2]], expr: EXPR.smirk } },
      { dx: -45, p: { hr: 1.3, hf: 1.3, FL: [1.9, 3.7], FR: [1.2, 3.9], RL: [-1.0, 3.8], RR: [-1.8, 3.5], legsFront: true, headA: 1.5, headH: 0.15, headYaw: -90, headRot: 115, tail: [[-1.4, -0.9], [-2.8, -0.9], [-3.2, 0.4]], expr: EXPR.happy } },
    ];
    P.forEach((q, i) => {
      const [cx, top] = grid(5, 2, i), gx = cx + (q.dx || 0), gy = top + 440 + (q.dy || 0);
      if (q.p.speed) { ctx.strokeStyle = LINE; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const [a, b, w] of [[-170, -150, 60], [-185, -105, 80], [-165, -60, 50]]) { ctx.beginPath(); ctx.moveTo(gx + a, gy + b); ctx.lineTo(gx + a - w, gy + b); ctx.stroke(); } }
      if (q.p.cup) { ctx.fillStyle = '#C9A77A'; ctx.beginPath(); ctx.roundRect(gx + 2.6 * u, gy - 2.75 * u, 2.9 * u, 0.4 * u, 0.1 * u); ctx.fill(); ctx.save(); ctx.translate(gx + 4.5 * u, gy - 2.75 * u); ctx.rotate(0.22); ctx.fillStyle = '#BFE6F5'; ctx.beginPath(); ctx.moveTo(-0.5 * u, -1.5 * u); ctx.lineTo(0.5 * u, -1.5 * u); ctx.lineTo(0.38 * u, 0); ctx.lineTo(-0.38 * u, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
      draw4(ctx, gx, gy, u, q.p);
    });
  } else {
    const u = 36, A = [
      { p: { yaw: 180, tail: [[0, 0.6, 1.3], [0, 2.0, 2.6], [0, 3.6, 1.6]], ghostTail: [[0, 0.6, -1.3], [0, 2.0, -2.6], [0, 3.6, -1.6]], expr: EXPR.bored }, fx: (x, y) => { arc(x - 105, y - 215, 44, 0.8 * Math.PI, 1.2 * Math.PI); arc(x - 105, y - 215, 62, 0.86 * Math.PI, 1.14 * Math.PI); arc(x + 105, y - 215, 44, -0.2 * Math.PI, 0.2 * Math.PI); arc(x + 105, y - 215, 62, -0.14 * Math.PI, 0.14 * Math.PI); } },
      { p: { yaw: -90, tail: [[-0.2, 1.2], [-0.3, 2.6], [-0.2, 4.2]], expr: { ...EXPR.bored, lid: 0.3 } } },
      { p: { ...SIT, yaw: 40, tail: [[-1.0, -1.0, 1.2], [1.2, -1.25, 2.4], [2.6, -1.15, 0.6]], tailFront: true, expr: EXPR.bored } },
      { p: { yaw: 35, expr: { ...EXPR.suspicious, ear: 1, pupil: [0, 0.1] } } },
      { p: { yaw: 35, expr: { lid: 0.12, pSize: 0.9, browY: -0.3, mouth: 'w', earFwd: 1 } } },
      { p: { yaw: 35, expr: { closed: true, mouth: 'w' } } },
      { p: { yaw: 35, expr: { ...EXPR.shocked, mouth: 'whistle' } } },
      { dx: -30, p: { FL: [3.7, 1.9, -0.12], headH: 1.6, expr: { ...EXPR.bored, lid: 0.35, pupil: [0.7, 0] } }, fx: (x, y) => arc(x + 150, y - 95, 50, -0.4 * Math.PI, -0.05 * Math.PI) },
      { p: { headYaw: -75, expr: EXPR.suspicious }, fx: (x, y) => { arc(x + 85, y - 150, 88, -0.62 * Math.PI, -0.38 * Math.PI); arc(x + 85, y - 150, 104, -0.6 * Math.PI, -0.4 * Math.PI); } },
      { p: { ...SIT, yaw: 25, headH: 1.05, FL: [1.3, 0.38], FR: [1.3, 0.38], expr: { lid: 0.5, browY: -0.35, browA: -0.2, pupil: [0, -0.2], mouth: 'flatskew', ear: 0.5 } }, fx: (x, y) => { arc(x - 78, y - 150, 30, 1.1 * Math.PI, 1.5 * Math.PI); arc(x + 96, y - 150, 30, -0.5 * Math.PI, -0.1 * Math.PI); } },
    ];
    A.forEach((q, i) => { const [cx, top] = grid(5, 2, i), gx = cx + (q.dx || 0), gy = top + 440; draw4(ctx, gx, gy, u, q.p); if (q.fx) q.fx(gx, gy); });
  }
})();
