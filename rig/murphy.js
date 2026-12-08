// MURPHY — the one and only rig. Every sheet and every future episode draws him through murphy() / murphyHead(),
// so colours, proportions, markings and line weight can never drift.
(function () {
  const C = { FUR: '#F8962A', SH: '#E67B1C', STR: '#C2540E', CREAM: '#FFF1D8', CREAM_SH: '#EFD6AE', PINK: '#F7A8B4', NOSE: '#F28CA2', INK: '#1B1515', WHITE: '#FFFFFF', MOUTH: '#7A2230', TONGUE: '#F58C9B' };
  const TAU = Math.PI * 2, D = Math.PI / 180;
  // Two looks from one rig: 'outline' (bold black lines) and 'flat' (no black lines, tone-on-tone edges, cat eyes) for the dusk world.
  let FLAT = false;
  const EDGE = () => (FLAT ? C.EDGE : C.INK), OW = (w) => (FLAT ? w * 0.45 : w);
  const ORANGE = { ...C };
  function setStyle(name) {
    Object.assign(C, ORANGE); FLAT = name !== 'outline'; C.DARK = '#1B1515';
    C.INK = FLAT ? '#5A2812' : '#1B1515'; C.BROW = C.INK; C.EDGE = '#CC6614'; C.EYE = FLAT ? '#D8F06A' : '#FFFFFF';
    if (name === 'black') Object.assign(C, { FUR: '#2C2C38', SH: '#1D1D27', STR: '#22222C', CREAM: '#353542', CREAM_SH: '#2A2A35', EDGE: '#50506A', INK: '#C9C9DE', BROW: '#7E7E9A', DARK: '#111116' });
  }

  function cel(ctx, path, base, shade, ox, oy, lw) {
    ctx.save(); ctx.beginPath(); path(ctx); ctx.fillStyle = shade; ctx.fill(); ctx.clip();
    ctx.translate(ox, oy); ctx.beginPath(); path(ctx); ctx.fillStyle = base; ctx.fill(); ctx.restore();
    if (lw) { ctx.beginPath(); path(ctx); ctx.lineWidth = OW(lw); ctx.strokeStyle = EDGE(); ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
  function tube(ctx, pts, w, ol, base = C.FUR, shade = C.SH) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    poly(ctx, pts); ctx.lineWidth = w + 2 * OW(ol); ctx.strokeStyle = EDGE(); ctx.stroke();
    poly(ctx, pts); ctx.lineWidth = w; ctx.strokeStyle = shade; ctx.stroke();
    ctx.save(); ctx.translate(-0.11 * w, -0.11 * w); poly(ctx, pts); ctx.lineWidth = w * 0.64; ctx.strokeStyle = base; ctx.stroke(); ctx.restore();
  }
  const cubic = (p0, c1, c2, p1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3; return [a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1]]; });
  const quad = (p0, c, p1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (1 - t) ** 2, b = 2 * (1 - t) * t, d = t * t; return [a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]; });

  function mouth(ctx, type, u, m) {
    const L = (pts, lw = 0.13) => { ctx.beginPath(); pts(ctx); ctx.lineWidth = lw * u; ctx.strokeStyle = C.INK; ctx.lineCap = 'round'; ctx.stroke(); };
    const X = (v) => v * m * u, Y = (v) => v * u;
    const fillStroke = (path, fill, inner) => { ctx.beginPath(); path(); ctx.fillStyle = fill; ctx.fill(); if (inner) { ctx.save(); ctx.clip(); inner(); ctx.restore(); } ctx.beginPath(); path(); ctx.lineWidth = 0.13 * u; ctx.strokeStyle = C.INK; ctx.lineJoin = 'round'; ctx.stroke(); };
    if (type !== 'angry' && type !== 'shock' && type !== 'happy' && type !== 'evil') L((c) => { c.moveTo(0, Y(-0.38)); c.lineTo(0, Y(-0.05)); }, 0.1);
    if (type === 'bored') L((c) => { c.moveTo(X(-0.34), Y(0.02)); c.quadraticCurveTo(0, Y(-0.08), X(0.34), Y(0.02)); });
    else if (type === 'w') L((c) => { c.moveTo(X(-0.46), Y(-0.1)); c.quadraticCurveTo(X(-0.24), Y(0.22), 0, Y(-0.05)); c.quadraticCurveTo(X(0.24), Y(0.22), X(0.46), Y(-0.1)); });
    else if (type === 'smirk') { L((c) => { c.moveTo(X(-0.36), Y(0.06)); c.quadraticCurveTo(X(0.05), Y(0.2), X(0.56), Y(-0.2)); }); L((c) => { c.moveTo(X(0.5), Y(-0.34)); c.quadraticCurveTo(X(0.68), Y(-0.24), X(0.62), Y(-0.06)); }, 0.1); }
    else if (type === 'flatskew') L((c) => { c.moveTo(X(-0.36), Y(0.12)); c.quadraticCurveTo(X(0), Y(-0.04), X(0.34), Y(0.0)); });
    else if (type === 'wavy') L((c) => { c.moveTo(X(-0.5), Y(0.08)); c.bezierCurveTo(X(-0.3), Y(-0.16), X(-0.15), Y(0.28), X(0.02), Y(0.06)); c.bezierCurveTo(X(0.2), Y(-0.16), X(0.34), Y(0.26), X(0.52), Y(0.02)); });
    else if (type === 'sleepy') fillStroke(() => ctx.ellipse(0, Y(0.2), X(0.2), Y(0.16), 0, 0, TAU), C.MOUTH);
    else if (type === 'whistle') fillStroke(() => ctx.ellipse(X(0.22), Y(0.14), X(0.15), Y(0.17), 0, 0, TAU), C.MOUTH);
    else if (type === 'shock') fillStroke(() => ctx.ellipse(0, Y(0.42), X(0.42), Y(0.6), 0, 0, TAU), C.MOUTH, () => { ctx.fillStyle = C.TONGUE; ctx.beginPath(); ctx.ellipse(0, Y(0.95), X(0.32), Y(0.3), 0, 0, TAU); ctx.fill(); });
    else if (type === 'happy') fillStroke(() => { ctx.moveTo(X(-0.8), Y(-0.1)); ctx.quadraticCurveTo(0, Y(0.12), X(0.8), Y(-0.1)); ctx.bezierCurveTo(X(0.72), Y(1.0), X(-0.72), Y(1.0), X(-0.8), Y(-0.1)); }, C.MOUTH, () => { ctx.fillStyle = C.TONGUE; ctx.beginPath(); ctx.ellipse(0, Y(0.78), X(0.42), Y(0.3), 0, 0, TAU); ctx.fill(); ctx.fillStyle = C.WHITE; ctx.fillRect(X(-0.5), Y(-0.1), X(1.0), Y(0.2)); });
    else if (type === 'evil') fillStroke(() => { ctx.moveTo(X(-0.9), Y(-0.2)); ctx.quadraticCurveTo(0, Y(0.2), X(0.9), Y(-0.2)); ctx.quadraticCurveTo(0, Y(1.05), X(-0.9), Y(-0.2)); }, C.WHITE, () => { ctx.strokeStyle = C.DARK || C.INK; ctx.lineWidth = 0.08 * u; ctx.beginPath(); for (const v of [-0.54, -0.27, 0, 0.27, 0.54]) { ctx.moveTo(X(v), Y(-0.3)); ctx.lineTo(X(v), Y(0.9)); } ctx.moveTo(X(-0.9), Y(0.27)); ctx.quadraticCurveTo(0, Y(0.5), X(0.9), Y(0.27)); ctx.stroke(); });
    else if (type === 'angry') fillStroke(() => { ctx.moveTo(X(-0.72), Y(0.02)); ctx.quadraticCurveTo(0, Y(-0.22), X(0.72), Y(0.02)); ctx.lineTo(X(0.6), Y(0.62)); ctx.quadraticCurveTo(0, Y(0.5), X(-0.6), Y(0.62)); ctx.closePath(); }, C.WHITE, () => { ctx.strokeStyle = C.DARK || C.INK; ctx.lineWidth = 0.08 * u; ctx.beginPath(); for (const v of [-0.36, -0.12, 0.12, 0.36]) { ctx.moveTo(X(v), Y(-0.3)); ctx.lineTo(X(v), Y(0.8)); } ctx.moveTo(X(-0.8), Y(0.28)); ctx.lineTo(X(0.8), Y(0.28)); ctx.stroke(); });
  }

  // HEAD. (hx, hy) = centre, yaw/rot in radians, e = expression.
  function head(ctx, hx, hy, u, yaw, rot, e = {}) {
    const ol = 0.16 * u, RX = 2.3 * u, RY = 2.0 * u;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(rot); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const cy = Math.cos(yaw), sn = Math.sin(yaw), front = Math.max(0, cy);
    const S = (a, el, k = 1) => { const A = a * D + yaw, E = el * D; return { x: RX * k * Math.cos(E) * Math.sin(A), y: -RY * k * Math.sin(E), z: Math.cos(E) * Math.cos(A) }; };
    const headPath = (c) => c.ellipse(0, 0, RX, RY, 0, 0, TAU);
    // ears (far one first)
    const back = e.ear || 0, fwd = e.earFwd || 0;
    [1, -1].map((s) => ({ s, ...S(s * 78, 48) })).sort((a, b) => a.z - b.z).forEach((er) => {
      const s = er.s, w = (0.68 + 0.17 * Math.abs(cy)) * u, h = (2.15 - 0.55 * back + 0.3 * fwd) * u;
      ctx.save(); ctx.translate(er.x * 0.86 - Math.sign(sn) * er.z * 0.75 * u * Math.abs(sn), er.y + 0.42 * u); ctx.rotate(s * cy * (0.16 + 1.0 * back - 0.12 * fwd) - sn * (0.75 * back - 0.1 * fwd));
      const ear = (c) => { c.moveTo(-w, 0.45 * u); c.quadraticCurveTo(-w * 0.7, -h * 0.7, 0, -h); c.quadraticCurveTo(w * 0.7, -h * 0.7, w, 0.45 * u); c.closePath(); };
      cel(ctx, ear, C.FUR, C.SH, -0.1 * u, -0.1 * u, ol);
      if (cy > 0.15) { ctx.beginPath(); ctx.moveTo(-w * 0.5, 0.3 * u); ctx.quadraticCurveTo(-w * 0.36, -h * 0.5, 0, -h * 0.7); ctx.quadraticCurveTo(w * 0.36, -h * 0.5, w * 0.5, 0.3 * u); ctx.closePath(); ctx.fillStyle = C.PINK; ctx.fill(); }
      ctx.restore();
    });
    cel(ctx, headPath, C.FUR, C.SH, -0.2 * u, -0.24 * u, 0);
    // markings, clipped to the head
    ctx.save(); ctx.beginPath(); headPath(ctx); ctx.clip(); ctx.strokeStyle = C.STR; ctx.lineWidth = 0.32 * u;
    for (const base of [0, 180]) for (const a of [-17, 0, 17]) { const p1 = S(base + a, base ? 8 : 50), p2 = S(base + a * 0.55, base ? 46 : 82); if (p1.z > 0.05) { ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); } }
    for (const s of [1, -1]) for (const el of [-6, -26]) { ctx.beginPath(); let on = false; for (let a = 56; a <= 112; a += 4) { const p = S(s * a, el); if (p.z > 0.02) { on ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); on = true; } } ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); headPath(ctx); ctx.lineWidth = OW(ol); ctx.strokeStyle = EDGE(); ctx.stroke();
    if (cy > -0.15) {
      // muzzle, mouth, nose, whiskers
      const mx = RX * 0.9 * sn, my = 0.78 * u, mrx = 1.28 * (0.42 + 0.58 * front) * u, mry = 0.84 * u, profile = Math.abs(sn) > 0.75;
      const muz = (c) => c.ellipse(mx, my, mrx, mry, 0, 0, TAU);
      ctx.save(); if (!profile) { ctx.beginPath(); headPath(ctx); ctx.clip(); }
      cel(ctx, muz, C.CREAM, C.CREAM_SH, -0.1 * u, -0.12 * u, profile ? ol : 0); ctx.restore();
      const m = 0.42 + 0.58 * front;
      ctx.save(); ctx.translate(mx + sn * 0.22 * u, my + 0.1 * u); mouth(ctx, e.mouth || 'bored', u, m); ctx.restore();
      const nx = mx + sn * 0.5 * u, ny = my - 0.56 * u, nw = 0.34 * u * (0.55 + 0.45 * front);
      ctx.beginPath(); ctx.moveTo(nx - nw, ny - 0.2 * u); ctx.lineTo(nx + nw, ny - 0.2 * u); ctx.lineTo(nx, ny + 0.22 * u); ctx.closePath(); ctx.fillStyle = C.NOSE; ctx.fill(); if (!FLAT) { ctx.lineWidth = ol * 0.6; ctx.strokeStyle = C.INK; ctx.stroke(); }
      for (const s of [1, -1]) if (Math.cos(s * 40 * D + yaw) > -0.1) {
        const wx = mx + s * mrx * 0.72 * (profile ? 0.2 : 1), wl = 1.75 * u * (0.55 + 0.45 * Math.abs(Math.sin(s * 90 * D + yaw)));
        ctx.lineWidth = ol * 0.5; ctx.strokeStyle = FLAT ? 'rgba(255,255,255,0.85)' : C.INK;
        for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(wx, my + k * 0.16 * u); ctx.quadraticCurveTo(wx + s * wl * 0.5, my + k * 0.3 * u - 0.06 * u, wx + s * wl, my + k * 0.52 * u + (e.whisk || 0) * u); ctx.stroke(); }
      }
      // eyes + brows
      ctx.save(); ctx.beginPath(); headPath(ctx); ctx.clip();
      for (const s of [1, -1]) {
        const P = S(s * 30, 4); if (P.z < 0.12) continue;
        const o = { lid: 0.5, lidTilt: 0, low: 0, pupil: [0, 0], pSize: 1, browA: 0, browY: 0, ...e, ...(s > 0 ? e.A : e.B) };
        const wsc = Math.max(0.46, Math.cos(s * 30 * D + yaw)), ex = P.x * (0.8 - 0.2 * Math.abs(sn)), ey = P.y + 0.05 * u, rx = 0.68 * u * wsc, ry = 0.8 * u;
        if (o.blush) { ctx.fillStyle = 'rgba(245,110,130,0.45)'; ctx.beginPath(); ctx.ellipse(ex + s * 0.35 * u, ey + 0.95 * u, 0.42 * u * wsc, 0.22 * u, 0, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = C.INK;
        if (o.happyEyes) { ctx.lineWidth = ol * 1.1; ctx.beginPath(); ctx.arc(ex, ey + 0.35 * u, rx * 0.95, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
        else if (o.closed) { ctx.lineWidth = ol * 1.1; ctx.beginPath(); ctx.arc(ex, ey - 0.3 * u, rx * 0.95, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke(); }
        else {
          const eye = (c) => c.ellipse(ex, ey, rx, ry, 0, 0, TAU);
          ctx.save(); ctx.beginPath(); eye(ctx); ctx.fillStyle = C.EYE || C.WHITE; ctx.fill(); ctx.clip();
          const px = ex + o.pupil[0] * 0.3 * u * wsc, py = ey + 0.1 * u + o.pupil[1] * 0.3 * u, pr = 0.42 * u * o.pSize * Math.min(1, wsc + 0.25);
          ctx.fillStyle = C.DARK || C.INK; ctx.beginPath(); ctx.ellipse(px, py, pr * Math.min(1, wsc + 0.2) * (FLAT ? 0.3 + 0.35 * (1 - o.lid) : 1), pr * (FLAT ? 1.45 : 1), 0, 0, TAU); ctx.fill();
          ctx.fillStyle = C.WHITE; ctx.beginPath(); ctx.arc(px - pr * 0.32, py - pr * 0.36, pr * 0.26, 0, TAU); ctx.fill();
          ctx.translate(ex, ey); ctx.rotate(-s * o.lidTilt);
          const yl = -ry + 2 * ry * o.lid; ctx.fillStyle = C.FUR; ctx.fillRect(-3 * rx, -4 * ry, 6 * rx, 4 * ry + yl);
          ctx.lineWidth = ol * 0.9; ctx.beginPath(); ctx.moveTo(-3 * rx, yl); ctx.lineTo(3 * rx, yl); ctx.stroke();
          if (o.low) { const y2 = ry - 2 * ry * o.low; ctx.fillRect(-3 * rx, y2, 6 * rx, 4 * ry); ctx.beginPath(); ctx.moveTo(-3 * rx, y2); ctx.lineTo(3 * rx, y2); ctx.stroke(); }
          ctx.restore(); ctx.beginPath(); eye(ctx); ctx.lineWidth = ol * (FLAT ? 0.45 : 0.85); ctx.stroke();
          if (o.bags) { ctx.lineWidth = ol * 0.45; ctx.beginPath(); ctx.arc(ex, ey + 0.55 * u, rx * 0.8, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
        }
        ctx.save(); ctx.translate(ex, ey - ry - 0.2 * u + o.browY * u); ctx.rotate(-s * o.browA); ctx.fillStyle = C.BROW || C.INK; ctx.beginPath(); ctx.roundRect(-0.64 * u * wsc, -0.15 * u, 1.28 * u * wsc, 0.3 * u, 0.12 * u); ctx.fill(); ctx.restore();
      }
      ctx.restore();
      if (e.vein) { ctx.strokeStyle = '#D5362B'; ctx.lineWidth = ol * 0.9; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(1.5 * u, -1.35 * u); ctx.rotate(i * Math.PI / 2 + 0.3); ctx.beginPath(); ctx.arc(0.34 * u, 0.34 * u, 0.24 * u, Math.PI, Math.PI * 1.5); ctx.stroke(); ctx.restore(); } }
      if (e.sweat) { ctx.fillStyle = '#9FD8F2'; ctx.strokeStyle = C.INK; ctx.lineWidth = ol * 0.5; ctx.beginPath(); ctx.moveTo(-1.75 * u, -1.5 * u); ctx.quadraticCurveTo(-1.45 * u, -0.9 * u, -1.75 * u, -0.86 * u); ctx.quadraticCurveTo(-2.05 * u, -0.9 * u, -1.75 * u, -1.5 * u); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }

  // FULL BODY. (x, y) = the ground under him, u = unit (he stands ~9.5u tall). All pose numbers are in u.
  function murphy(ctx, x, y, u, p = {}) {
    const yaw = (p.yaw || 0) * D, hyaw = (p.headYaw !== undefined ? p.headYaw : p.yaw || 0) * D, brot = (p.bodyRot || 0) * D, ol = 0.16 * u, sy = p.stretch || 1;
    const cy = Math.cos(yaw), sn = Math.sin(yaw);
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = p.alpha || 1;
    if (p.shadow !== false) { ctx.fillStyle = FLAT ? 'rgba(8,10,30,0.4)' : 'rgba(120,90,50,0.16)'; ctx.beginPath(); ctx.ellipse((p.shadowX || 0) * u, 0.05 * u, (p.shadowW || 2.7) * u, 0.3 * u, 0, 0, TAU); ctx.fill(); }
    const bx = p.bodyX || 0, by = -(p.bodyY !== undefined ? p.bodyY : 2.75);
    const loc = (lx, ly) => { ly *= sy; return [(bx + lx * Math.cos(brot) - ly * Math.sin(brot)) * u, (by + lx * Math.sin(brot) + ly * Math.cos(brot)) * u]; };
    const limb = (J, T, w, foot) => {
      const P = [T[0] * u, T[1] * u], mid = [(J[0] + P[0]) / 2, (J[1] + P[1]) / 2], dx = P[0] - J[0], dy = P[1] - J[1], b = (T[2] || 0);
      tube(ctx, quad(J, [mid[0] - dy * b, mid[1] + dx * b], P), w * u, ol);
      ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate((T[3] || 0) * D);
      const rx = (foot ? 0.86 : 0.68) * u, ry = (foot ? 0.5 : 0.56) * u, off = foot ? (T[4] === undefined ? sn * 0.3 : T[4]) * u : 0;
      cel(ctx, (c) => c.ellipse(off, 0, rx, ry, 0, 0, TAU), C.FUR, C.SH, -0.08 * u, -0.1 * u, ol);
      ctx.lineWidth = ol * 0.55; ctx.strokeStyle = EDGE(); const dir = foot ? (Math.abs(sn) > 0.3 ? Math.sign(sn) : 0) : 0;
      for (const k of [-1, 1]) { ctx.beginPath(); if (dir) { ctx.moveTo(off + dir * rx * 0.55, k * ry * 0.3 - ry * 0.1); ctx.lineTo(off + dir * rx * 0.92, k * ry * 0.3 - ry * 0.05); } else { ctx.moveTo(off + k * rx * 0.28, ry * 0.25); ctx.lineTo(off + k * rx * 0.3, ry * 0.9); } ctx.stroke(); }
      ctx.restore();
    };
    const arms = [1, -1].map((s) => ({ s, J: loc(s * 1.2 * cy, -0.95), z: -s * sn, T: p[s > 0 ? 'armA' : 'armB'] || [bx + s * 1.85 * cy + 0.35 * sn, by + 0.85, s * 0.12 * cy] })).sort((a, b) => a.z - b.z);
    const legs = [1, -1].map((s) => ({ s, J: loc(1.0 * Math.sin(s * 55 * D + yaw), 1.25), z: Math.cos(s * 55 * D + yaw), T: p[s > 0 ? 'legA' : 'legB'] || [bx + 1.05 * Math.sin(s * 55 * D + yaw) + 0.2 * sn, -0.42] })).sort((a, b) => a.z - b.z);
    const tailZ = -cy, tb = loc(-1.4 * sn, 1.2);
    const drawTail = (spec, alpha) => {
      const dir = Math.abs(sn) > 0.35 ? -Math.sign(sn) : (cy > 0 ? 1 : -1) * (p.tailSide || 1);
      const t = spec || [[2.4 * dir, 0.9], [4.1 * dir, -0.3], [3.0 * dir, -3.0]];
      const pts = cubic(tb, ...t.map((q) => [tb[0] + q[0] * u, tb[1] + q[1] * u]), 48);
      ctx.save(); if (alpha) ctx.globalAlpha = alpha;
      tube(ctx, pts, 0.95 * u, ol);
      ctx.lineCap = 'butt'; ctx.strokeStyle = C.STR; ctx.lineWidth = 0.95 * u;
      for (const i0 of [13, 21, 29, 37]) { poly(ctx, pts.slice(i0, i0 + 4)); ctx.stroke(); }
      ctx.lineCap = 'round'; ctx.restore();
    };
    const tailFront = p.tailFront !== undefined ? p.tailFront : tailZ >= 0.3;
    if (p.ghostTail) drawTail(p.ghostTail, 0.28);
    if (!tailFront) drawTail(p.tail);
    for (const a of arms) if (a.z < -0.3 && !p.armsFront) limb(a.J, a.T, 0.8);
    if (!p.legsFront) for (const l of legs) limb(l.J, l.T, 0.95, true);
    // body
    ctx.save(); ctx.translate(bx * u, by * u); ctx.rotate(brot);
    const body = (c) => { const X = (v) => v * u, Y = (v) => v * u * sy; c.moveTo(X(-1.05), Y(-1.55)); c.bezierCurveTo(X(-1.05), Y(-2.15), X(1.05), Y(-2.15), X(1.05), Y(-1.55)); c.bezierCurveTo(X(1.95), Y(-0.4), X(2.05), Y(1.85), 0, Y(1.85)); c.bezierCurveTo(X(-2.05), Y(1.85), X(-1.95), Y(-0.4), X(-1.05), Y(-1.55)); c.closePath(); };
    cel(ctx, body, C.FUR, C.SH, -0.2 * u, -0.2 * u, 0);
    ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
    if (cy > -0.25) cel(ctx, (c) => c.ellipse(1.45 * sn * u, 0.4 * u * sy, (1.12 * Math.max(0, cy) + 0.3) * u, 1.3 * u * sy, 0, 0, TAU), C.CREAM, C.CREAM_SH, -0.12 * u, -0.12 * u, 0);
    ctx.strokeStyle = C.STR; ctx.lineWidth = 0.32 * u;
    for (const yy of [-0.7, 0.05, 0.8]) for (const [a0, a1] of [[66, 150], [210, 294]]) { const bw = 1.3 + ((yy + 1.5) / 3.2) * 0.72; ctx.beginPath(); let on = false; for (let a = a0; a <= a1; a += 4) { const A = a * D + yaw, z = Math.cos(A); if (z > 0.02) { const px = bw * Math.sin(A) * u, py = (yy + 0.22 * (1 - z)) * u * sy; on ? ctx.lineTo(px, py) : ctx.moveTo(px, py); on = true; } } ctx.stroke(); }
    ctx.restore(); ctx.beginPath(); body(ctx); ctx.lineWidth = OW(ol); ctx.strokeStyle = EDGE(); ctx.stroke(); ctx.restore();
    if (p.legsFront) for (const l of legs) limb(l.J, l.T, 0.95, true);
    if (tailFront) drawTail(p.tail);
    for (const a of arms) if (a.z >= -0.3 || p.armsFront) limb(a.J, a.T, 0.8);
    const n = loc(0, -1.75), ho = p.headOff || [0, 0];
    head(ctx, n[0] + Math.sin(brot) * 1.3 * u + ho[0] * u, n[1] - Math.cos(brot) * 1.3 * u + ho[1] * u, u, hyaw, (p.headRot || 0) * D, p.expr || {});
    ctx.restore();
  }

  // MURPHY ON ALL FOURS. (x, y) = ground under the middle of his body. Pose numbers are in u, in his own side view:
  // a = along his body (forward +), h = height above the ground. yaw 90 = facing right, 0 = facing us, 180 = away.
  function murphy4(ctx, x, y, u, p = {}) {
    const yaw = (p.yaw === undefined ? 90 : p.yaw) * D, sn = Math.sin(yaw), cy = Math.cos(yaw), ol = 0.16 * u;
    const P3 = (a, h, lat = 0) => { const z = a * cy - lat * sn; return [(a * sn + lat * cy) * u, (-h + z * 0.13) * u, z]; };
    const hr = p.hr ?? 2.4, hf = p.hf ?? 2.55, ar = p.ar ?? -1.3, af = p.af ?? 1.3;
    const hAt = (a) => hr + (hf - hr) * ((a - ar) / (af - ar));
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const R = P3(ar, hr), F = P3(af, hf);
    if (p.shadow !== false) { ctx.fillStyle = FLAT ? 'rgba(8,10,30,0.4)' : 'rgba(120,90,50,0.16)'; ctx.beginPath(); ctx.ellipse((R[0] + F[0]) / 2 + (p.shadowX || 0) * u, 0.05 * u, (p.shadowW || (1.6 + 2.0 * Math.abs(sn))) * u, 0.3 * u, 0, 0, TAU); ctx.fill(); }
    const legs = [['FL', af - 0.3, 0.75], ['FR', af - 0.3, -0.75], ['RL', ar + 0.3, 0.75], ['RR', ar + 0.3, -0.75]].map(([k, a, lat]) => { const T = p[k] || [a + (k[0] === 'F' ? 0.15 : -0.1), 0.38]; const J = P3(a, hAt(a) - 0.4, lat * 0.8); return { J, W: P3(T[0], T[1], lat), z: J[2], b: T[2] || 0 }; }).sort((m, n) => m.z - n.z);
    const leg = (l) => {
      const { J, W } = l, dx = W[0] - J[0], dy = W[1] - J[1];
      tube(ctx, quad(J, [(J[0] + W[0]) / 2 - dy * l.b, (J[1] + W[1]) / 2 + dx * l.b], W), 0.85 * u, ol);
      cel(ctx, (c) => c.ellipse(W[0] + sn * 0.2 * u, W[1] + 0.02 * u, 0.62 * u, 0.42 * u, 0, 0, TAU), C.FUR, C.SH, -0.07 * u, -0.08 * u, ol);
    };
    const tb = P3(ar - 0.25, hr + 0.55);
    const tail = (spec, alpha) => {
      const t = spec || [[-1.3, 0.2, 0.5 * cy], [-2.9, 1.4, 1.4 * cy], [-1.9, 3.5, 1.1 * cy]];
      const pts = cubic(tb, ...t.map((q) => [tb[0] + (q[0] * sn + (q[2] || 0) * (spec ? cy : 1)) * u, tb[1] - q[1] * u]), 48);
      ctx.save(); if (alpha) ctx.globalAlpha = alpha; tube(ctx, pts, 0.8 * u, ol);
      ctx.lineCap = 'butt'; ctx.strokeStyle = C.STR; ctx.lineWidth = 0.8 * u; for (const i0 of [13, 21, 29, 37]) { poly(ctx, pts.slice(i0, i0 + 4)); ctx.stroke(); } ctx.restore(); ctx.lineCap = 'round';
    };
    const hd = () => { const H = P3(af + (p.headA ?? 0.75), hf + (p.headH ?? 1.45)); head(ctx, H[0], H[1], u * 0.72, yaw + (p.headYaw || 0) * D, (p.headRot || 0) * D, p.expr || {}); };
    const away = cy < -0.1, tailFront = p.tailFront ?? away;
    if (p.ghostTail) tail(p.ghostTail, 0.3);
    if (!tailFront) tail(p.tail);
    if (away) hd();
    if (!p.legsFront) for (const l of legs) if (l.z < -0.05) leg(l);
    tube(ctx, [R, F], 2.5 * u, ol);
    for (const l of legs) if (p.legsFront || l.z >= -0.05) leg(l);
    if (tailFront) tail(p.tail);
    if (!away) hd();
    ctx.restore();
  }

  // The 10 official expressions.
  const EXPR = {
    bored: { lid: 0.52, pupil: [0, 0.15], browY: 0.06, mouth: 'bored' },
    smirk: { lid: 0.46, pupil: [0.5, 0], mouth: 'smirk', A: { browY: -0.32, browA: -0.18, lid: 0.36 }, B: { browY: 0.08, browA: 0.2 } },
    angry: { lid: 0.34, lidTilt: 0.42, pSize: 0.72, browA: 0.5, browY: 0.34, mouth: 'angry', ear: 0.8, vein: true },
    shocked: { lid: 0, pSize: 0.5, browY: -0.32, browA: -0.15, mouth: 'shock', earFwd: 1 },
    happy: { happyEyes: true, browY: -0.25, browA: -0.12, mouth: 'happy', blush: true, earFwd: 0.4 },
    suspicious: { lid: 0.58, lidTilt: 0.12, low: 0.14, pupil: [0.85, 0], mouth: 'flatskew', A: { browY: 0.14, browA: 0.22 }, B: { browY: -0.05, browA: 0.1 } },
    sleepy: { lid: 0.84, pupil: [0, 0.5], browA: -0.3, browY: 0.1, mouth: 'sleepy', ear: 0.35, bags: true },
    innocent: { lid: 0.06, pupil: [-0.8, -0.8], pSize: 0.9, browY: -0.42, browA: -0.22, mouth: 'whistle' },
    evil: { lid: 0.42, lidTilt: 0.34, low: 0.12, pupil: [0, 0.2], browA: 0.46, browY: 0.3, mouth: 'evil' },
    confused: { pupil: [0.1, -0.1], mouth: 'wavy', sweat: true, A: { lid: 0.1, browY: -0.5, browA: -0.25, pSize: 0.62 }, B: { lid: 0.56, browY: 0.12, browA: 0.3, pSize: 0.95 } },
  };
  globalThis.Murphy = { draw: murphy, draw4: murphy4, head, EXPR, C, setStyle };
})();
