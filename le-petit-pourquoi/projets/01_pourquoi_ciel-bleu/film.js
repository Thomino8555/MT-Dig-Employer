// THE FILM — « Pourquoi le ciel est bleu ? » — every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Shots = globalThis.Shots, Studio = globalThis.Studio, S = globalThis.SCORE, EP = globalThis.EP;
  const { ev, SAFE } = S;
  const { clamp, lerp, ease, pulse, springKick, invLerp } = U;
  const W = G.W, H = G.H;
  const INK = '#2A2230', CORAL = '#FF7A59', YEL = '#FFD25A', SKY1 = '#5FB7EC', SKY2 = '#BFE6FA', CREAM = '#FFF6E6';
  const RAINBOW = ['#F0473E', '#FF9A3C', '#FFD84A', '#5CC56A', '#3F8EF0', '#8E5BE0'];
  const BLUE = RAINBOW[4], VIOLET = RAINBOW[5];
  const FAM = 'Caveat', HAND = 'Patrick Hand', MARK = 'Permanent Marker', BIG = 'Bungee';
  const after = (t, t0, d = 0.4) => clamp((t - t0) / d); // 0..1 progress
  const popS = (t, t0, d = 0.45) => (t < t0 ? 0 : ease.outBack(after(t, t0, d))); // pop-in scale
  const h = (a, b) => U.hash(a, b);
  const mixC = (a, b, k) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return 'rgb(' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k)))).join(',') + ')'; };
  const mouthAt = (t) => { const i = Math.floor(t * EP.envRate); return i >= 0 && i < EP.env.length ? EP.env[i] : 0; };

  function grad(ctx, stops) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  }
  function glow(ctx, x, y, r, color, a = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  }
  function cloud(ctx, x, y, s, seed, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
    G.ellipse(ctx, 0, 0, 80, 36, { fill: '#FFFFFF', lw: 3.5, seed });
    G.ellipse(ctx, -34, -24, 42, 32, { fill: '#FFFFFF', lw: 3.5, seed: seed + 1 });
    G.ellipse(ctx, 28, -32, 50, 40, { fill: '#FFFFFF', lw: 3.5, seed: seed + 2 });
    ctx.restore();
  }
  function sun(ctx, x, y, r, t, { color = YEL, rays = true, face = true } = {}) {
    glow(ctx, x, y, r * 2.6, color === '#FFFFFF' ? 'rgba(255,255,255,0.9)' : 'rgba(255,220,120,0.7)');
    if (rays) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; G.line(ctx, [[Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25], [Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6]], { color: INK, lw: 5, seed: 60 + i }); }
      ctx.restore();
    }
    G.ellipse(ctx, x, y, r, r, { fill: color, lw: 5, seed: 50 });
    if (face) {
      ctx.fillStyle = INK;
      [[-0.32, -0.1], [0.32, -0.1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, r * 0.08, r * 0.12, 0, 0, 7); ctx.fill(); });
      G.line(ctx, [[x - r * 0.25, y + r * 0.22], [x, y + r * 0.36], [x + r * 0.25, y + r * 0.22]], { color: INK, lw: 5, seed: 55 });
    }
  }

  // ---------- the mascot: a coral « ? » whose dot is the face (lip-synced to the voice) ----------
  function mascot(ctx, x, y, s, t, { look = [0.3, -0.4], tilt = 0, talk = true, hook = true } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
    const bob = Math.sin(t * 3.1) * 6;
    ctx.translate(0, bob);
    if (hook) {
      const pts = [[8, -230], [12, -300], [60, -350], [140, -400], [165, -480], [130, -555], [40, -588], [-50, -570], [-110, -510]];
      G.limb(ctx, pts, { color: CORAL, lw: 92, seed: 7, outline: 6 });
      G.ellipse(ctx, -110, -508, 46, 46, { fill: CORAL, lw: 6, seed: 8 });
    }
    G.ellipse(ctx, 0, 0, 240, 228, { fill: CORAL, lw: 7, seed: 9, hatch: { color: 'rgba(160,40,20,0.10)', gap: 11 } });
    G.ellipse(ctx, -165, -100, 30, 46, { fill: 'rgba(255,255,255,0.35)', lw: 0, seed: 10 });
    const blink = ((t + 1.5) % 3.7) < 0.12 ? 0.12 : 1;
    [[-80, -10], [80, -10]].forEach(([ex, ey], i) => {
      G.ellipse(ctx, ex, ey, 44, 56 * blink, { fill: '#FFFFFF', lw: 5, seed: 11 + i });
      if (blink > 0.5) {
        ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex + look[0] * 18, ey + look[1] * 22, 26, 34, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + look[0] * 18 + 8, ey + look[1] * 22 - 12, 10, 0, 7); ctx.fill();
      }
    });
    G.line(ctx, [[-120, -90], [-80, -102], [-42, -94]], { color: INK, lw: 9, seed: 13 });
    G.line(ctx, [[45, -104], [85, -122], [122, -114]], { color: INK, lw: 9, seed: 14 });
    G.ellipse(ctx, -140, 80, 38, 22, { fill: 'rgba(232,60,90,0.45)', lw: 0, seed: 15 });
    G.ellipse(ctx, 140, 80, 38, 22, { fill: 'rgba(232,60,90,0.45)', lw: 0, seed: 16 });
    const o = talk ? mouthAt(t) : 0;
    const mh = 10 + 46 * o, mw = 44 - 8 * o;
    G.shape(ctx, [[-mw, 92], [0, 92 + 8], [mw, 92], [mw * 0.7, 92 + mh * 0.8], [0, 92 + mh], [-mw * 0.7, 92 + mh * 0.8]], { fill: '#8E2A33', lw: 5, seed: 17 });
    ctx.restore();
  }
  const miniMascot = (ctx, t) => mascot(ctx, 150, 1170, 0.3, t, { look: [0.6, -0.5] });

  function molecule(ctx, x, y, r, seed, { face = false, rot = 0, color = '#CFE8F7' } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    G.line(ctx, [[-r * 0.9, 0], [r * 0.9, 0]], { color: INK, lw: Math.max(3, r * 0.12), seed });
    G.ellipse(ctx, -r * 0.9, 0, r * 0.75, r * 0.75, { fill: color, lw: Math.max(2.5, r * 0.06), seed: seed + 1 });
    G.ellipse(ctx, r * 0.9, 0, r * 0.75, r * 0.75, { fill: color, lw: Math.max(2.5, r * 0.06), seed: seed + 2 });
    if (face) {
      ctx.rotate(-rot);
      ctx.fillStyle = INK;
      [-0.3, 0.3].forEach((d) => { ctx.beginPath(); ctx.ellipse(-r * 0.9 + d * r * 0.9, -r * 0.1, r * 0.08, r * 0.13, 0, 0, 7); ctx.fill(); });
      G.line(ctx, [[-r * 1.1, r * 0.25], [-r * 0.9, r * 0.38], [-r * 0.7, r * 0.25]], { color: INK, lw: 5, seed: seed + 3 });
    }
    ctx.restore();
  }
  function photon(ctx, x, y, r, color, t, trail) {
    if (trail) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = color; ctx.lineWidth = r * 0.9; ctx.lineCap = 'round'; ctx.beginPath(); trail.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); ctx.restore(); }
    glow(ctx, x, y, r * 2.4, color + 'AA');
    G.ellipse(ctx, x, y, r, r, { fill: color, lw: 4, seed: 70 });
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, 7); ctx.fill();
  }
  function stamp(ctx, str, x, y, t, t0, { size = 120, color = CORAL, fam = BIG, rot = -0.06, stroke = INK, sw = 14, weight = 400 } = {}) {
    const k = popS(t, t0, 0.4); if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + springKick(t, t0, 3, 6) * 0.06); ctx.scale(k, k);
    G.text(ctx, str, 0, size * 0.35, { size, fam, weight, color, align: 'center', stroke, strokeW: sw });
    ctx.restore();
  }
  function label(ctx, str, x, y, t, t0, { size = 64, color = INK, rot = -0.04, fill = '#FFFFFF' } = {}) {
    const k = popS(t, t0, 0.35); if (k <= 0) return;
    const w = G.measure(ctx, str, size, FAM, 700) + 60, hh = size * 1.25;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    G.tornPaper(ctx, -w / 2, -hh / 2, w, hh, { fill, seed: Math.round(t0 * 10), shadow: true });
    G.text(ctx, str, 0, size * 0.32, { size, fam: FAM, color, align: 'center' });
    ctx.restore();
  }
  // path through waypoints [[x,y,t],...] -> position at time t
  function along(pts, t) {
    if (t <= pts[0][2]) return [pts[0][0], pts[0][1]];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][2]) { const k = (t - pts[i - 1][2]) / (pts[i][2] - pts[i - 1][2]); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
    const a = pts[pts.length - 2], b = pts[pts.length - 1], k = (t - b[2]) / (b[2] - a[2]);
    return [lerp(b[0], b[0] + (b[0] - a[0]), k), lerp(b[1], b[1] + (b[1] - a[1]), k)];
  }
  const trailOf = (pts, t, n = 8, dt = 0.03) => Array.from({ length: n }, (_, i) => along(pts, t - (n - 1 - i) * dt));

  // ======================= S1 — hook =======================
  function shotHook(ctx, t) {
    grad(ctx, [[0, SKY1], [1, SKY2]]);
    cloud(ctx, 180 + t * 12, 420, 1, 20); cloud(ctx, 860 - t * 9, 300, 0.8, 30); cloud(ctx, 260 + t * 6, 760, 0.7, 40);
    const white = t >= ev.white;
    if (t >= ev.sun) {
      const k = popS(t, ev.sun, 0.5);
      ctx.save(); ctx.translate(800, 470); ctx.scale(k, k);
      if (white) G.rays(ctx, 0, 0, { n: 18, r0: 150, r1: 150 + 230 * ease.outCubic(after(t, ev.white, 0.5)), color: '#FFFFFF', lw: 7, alpha: 0.9, spin: t * 0.2 });
      sun(ctx, 0, 0, 110, t, { color: white ? '#FFFFFF' : YEL });
      ctx.restore();
      if (white) label(ctx, 'BLANCHE !', 790, 700, t, ev.white + 0.05, { size: 70, rot: 0.05 });
    }
    const look = t < ev.sun ? [0, -0.7] : [0.8, -0.7];
    mascot(ctx, 470, 1000, 0.62, t, { look, tilt: Math.sin(t * 1.4) * 0.04 });
    if (t < ev.sun) stamp(ctx, '?', 800, 470, t, 0.15, { size: 260, color: '#FFFFFF', rot: 0.12 });
    // white flash when the sun turns white
    const f = pulse(t, ev.white, 7);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${0.85 * f})`; ctx.fillRect(0, 0, W, H); }
  }

  // ======================= S2 — the prism =======================
  function shotPrism(ctx, t) {
    grad(ctx, [[0, '#1B2340'], [1, '#2E3A66']]);
    for (let i = 0; i < 40; i++) { const x = h(i, 1) * W, y = 240 + h(i, 2) * 1100, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.4 * tw})`; ctx.beginPath(); ctx.arc(x, y, 2 + h(i, 3) * 2.5, 0, 7); ctx.fill(); }
    const px = 470, py = 760;
    // white beam in
    const kIn = ease.outCubic(after(t, ev.prism + 0.1, 0.6));
    const bx0 = -40, by0 = 900, bx1 = px - 60, by1 = py + 10;
    if (kIn > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 30;
      ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(lerp(bx0, bx1, kIn), lerp(by0, by1, kIn)); ctx.stroke(); ctx.restore();
    }
    // the fan
    const on = t >= ev.rainbow;
    const fx = px + 70, fy = py + 10;
    RAINBOW.forEach((c, i) => {
      const lit = t >= ev.colors[i];
      const a = on ? (lit ? 0.95 : 0.22) * ease.outCubic(after(t, ev.rainbow, 0.6)) : 0;
      if (a <= 0) return;
      const ex = 1140, ey = 560 + i * 105;
      const grow = lit ? ease.outCubic(after(t, ev.colors[i], 0.3)) : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(fx, fy - 6 + i * 2.5); ctx.lineTo(ex, ey - 46); ctx.lineTo(ex, ey + 46); ctx.lineTo(fx, fy + 8 + i * 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (lit) {
        const k = popS(t, ev.colors[i], 0.35), lx = 860, ly = lerp(fy, ey, (lx - fx) / (ex - fx)) + 4;
        ctx.save(); ctx.translate(lx, ly); ctx.scale(k * grow, k * grow);
        G.text(ctx, ['rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet'][i], 0, 18, { size: 56, fam: FAM, color: '#FFFFFF', align: 'center', stroke: INK, strokeW: 9 });
        ctx.restore();
      }
    });
    // prism on top
    const s = 1 + 0.04 * pulse(t, ev.rainbow, 6);
    ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
    G.poly(ctx, [[0, -190], [165, 100], [-165, 100]], { fill: 'rgba(210,235,255,0.55)', stroke: '#FFFFFF', lw: 6, seed: 80 });
    G.line(ctx, [[-60, -40], [-100, 40]], { color: 'rgba(255,255,255,0.8)', lw: 6, seed: 81 });
    ctx.restore();
    if (t < ev.rainbow) label(ctx, 'lumière blanche', 300, 420, t, ev.prism + 0.5, { size: 58, rot: -0.05 });
    miniMascot(ctx, t);
  }

  // ======================= S3 — the atmosphere =======================
  function shotAtmo(ctx, t) {
    grad(ctx, [[0, '#121733'], [1, '#26305C']]);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(h(i, 4) * W, 230 + h(i, 5) * 600, 2, 0, 7); ctx.fill(); }
    const ex = 540, ey = 2350, R = 1380;
    const kA = ease.outCubic(after(t, ev.atmo, 0.8));
    const g = ctx.createRadialGradient(ex, ey, R, ex, ey, R + 170);
    g.addColorStop(0, 'rgba(120,190,255,0.9)'); g.addColorStop(1, 'rgba(120,190,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, R + 170, 0, 7); ctx.fill();
    G.ellipse(ctx, ex, ey + (1 - kA) * 200, R, R, { fill: '#3C7FD0', lw: 7, seed: 90, hatch: { color: 'rgba(20,40,90,0.15)', gap: 14 } });
    G.shape(ctx, [[180, 1080], [330, 1020], [480, 1060], [460, 1140], [260, 1150]], { fill: '#5CB86A', lw: 5, seed: 91 });
    G.shape(ctx, [[700, 1040], [860, 1010], [930, 1090], [780, 1130]], { fill: '#5CB86A', lw: 5, seed: 92 });
    sun(ctx, 130, 330, 70, t, { face: false });
    // light rays streaming down
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.9 + i * 0.2) % 1;
      const x0 = 200 + i * 40, y0 = 380 + i * 10, x1 = 330 + i * 150, y1 = 1000;
      const a = lerp(x0, x1, k), b = lerp(y0, y1, k);
      G.line(ctx, [[lerp(x0, x1, Math.max(0, k - 0.12)), lerp(y0, y1, Math.max(0, k - 0.12))], [a, b]], { color: '#FFFFFF', lw: 8, seed: 95 + i, alpha: 0.9 });
    }
    // magnifier: billions of tiny air molecules
    const kM = ease.outBack(after(t, ev.molecules, 0.5));
    if (kM > 0) {
      const cx = 610, cy = 640, r = 300 * kM;
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = '#DDEFFC'; ctx.fill(); ctx.clip();
      for (let i = 0; i < 46; i++) {
        const mx = cx - 300 + h(i, 6) * 600 + Math.sin(t * 2.3 + i) * 10, my = cy - 300 + h(i, 7) * 600 + Math.cos(t * 2.1 + i * 1.3) * 10;
        const vis = after(t, ev.molecules + 0.15 + h(i, 8) * 1.3, 0.2);
        if (vis > 0) molecule(ctx, mx, my, 16 * vis, 100 + i, { rot: t * (h(i, 9) - 0.5) * 3 + i, color: i % 3 ? '#9CCBF0' : '#F4C7D8' });
      }
      ctx.restore();
      G.limb(ctx, [[cx + r * 0.72, cy + r * 0.72], [cx + r * 1.05, cy + r * 1.05]], { color: '#7A5230', lw: 34, seed: 120, outline: 5 });
      G.ellipse(ctx, cx, cy, r, r, { lw: 12, seed: 121 });
      label(ctx, 'des milliards !', 560, 280 + 30, t, ev.molecules + 1.0, { size: 60, rot: 0.04, fill: YEL });
    }
  }

  // ======================= S4 — red passes, blue bounces =======================
  const redPath = [[-80, 520, ev.bounce], [1160, 520, ev.bounce + 1.3]];
  const bluePath = [[-80, 900, ev.bounce], [395, 800, ev.bounces[0]], [190, 500, ev.bounces[1]], [700, 450, ev.bounces[2]], [860, 900, ev.bounces[3]], [560, 1240, ev.bounces[3] + 0.45]];
  function shotBounce(ctx, t) {
    grad(ctx, [[0, CREAM], [1, '#FCE7CF']]);
    for (let i = 0; i < 9; i++) molecule(ctx, 120 + (i % 3) * 420 + h(i, 11) * 60, 330 + Math.floor(i / 3) * 420 + h(i, 12) * 60 + Math.sin(t * 2 + i) * 8, 16, 200 + i, { rot: t + i, color: '#E7DCCB' });
    const hit = Math.max(...ev.bounces.slice(0, 1).map((b) => pulse(t, b, 10)));
    molecule(ctx, 540, 760, 105 + 12 * hit, 300, { face: true, rot: Math.sin(t * 1.6) * 0.08, color: '#9CCBF0' });
    // red photon passes straight through
    if (t >= ev.bounce && t < ev.bounce + 1.5) { const [x, y] = along(redPath, t); photon(ctx, x, y, 34, RAINBOW[0], t, trailOf(redPath, t)); }
    // blue photon ricochets
    if (t >= ev.bounce) {
      ev.bounces.forEach((b, i) => { const k = after(t, b, 0.35); if (k > 0 && k < 1) { const [x, y] = [bluePath[i + 1][0], bluePath[i + 1][1]]; ctx.save(); ctx.globalAlpha = 1 - k; G.rays(ctx, x, y, { n: 10, r0: 40 + 40 * k, r1: 70 + 70 * k, color: BLUE, lw: 6 }); ctx.restore(); } });
      const [x, y] = along(bluePath, t); photon(ctx, x, y, 34, BLUE, t, trailOf(bluePath, t, 10));
    }
    stamp(ctx, 'SURPRISE !', 540, 300, t, ev.surpriseWord, { size: 96, color: YEL, rot: -0.05 });
    // ×5
    if (t >= ev.five) {
      const k = ease.outCubic(after(t, ev.five, 0.5));
      const bx = 680, by = 1230;
      G.shape(ctx, [[bx, by], [bx + 90, by], [bx + 90, by - 40], [bx, by - 40]], { fill: RAINBOW[0], lw: 4, seed: 330 });
      G.shape(ctx, [[bx + 120, by], [bx + 210, by], [bx + 210, by - 40 - 160 * k], [bx + 120, by - 40 - 160 * k]], { fill: BLUE, lw: 4, seed: 331 });
      stamp(ctx, '×5', 330, 1110, t, ev.five, { size: 230, color: BLUE, rot: -0.08, sw: 18 });
      const f = pulse(t, ev.five, 9); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${0.7 * f})`; ctx.fillRect(0, 0, W, H); }
    }
  }

  // ======================= S5 — scattered everywhere =======================
  function scatterDot(i, t) {
    const t0 = ev.scatter + 0.5 + h(i, 20) * 2.8;
    if (t < t0) return null;
    const k = (i + 0.5) / 60, sx = lerp(230, 640, k), sy = lerp(370, 1080, k);
    let x = sx, y = sy, d = t - t0;
    for (let seg = 0; seg < 4 && d > 0; seg++) {
      const a = h(i, 30 + seg) * Math.PI * 2, sp = 260 + h(i, 40 + seg) * 160, len = Math.min(d, 0.55);
      x += Math.cos(a) * sp * len; y += Math.sin(a) * sp * len; d -= 0.55;
    }
    x = ((x % W) + W) % W; y = 240 + ((((y - 240) % 900) + 900) % 900);
    return [x, y];
  }
  function shotScatter(ctx, t) {
    const kb = ease.inOutQuad(after(t, ev.skyBlue, 0.5));
    grad(ctx, [[0, mixC('#D9DEE6', '#3D8FE0', kb)], [1, mixC('#F2F2F0', '#B8E0FA', kb)]]);
    // the sun's beam
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - kb * 0.6); ctx.fillStyle = '#FFFBE8';
    ctx.beginPath(); ctx.moveTo(180, 330); ctx.lineTo(760, 1150); ctx.lineTo(520, 1180); ctx.closePath(); ctx.fill(); ctx.restore();
    sun(ctx, 180, 330, 80, t);
    for (let i = 0; i < 60; i++) {
      const p = scatterDot(i, t); if (!p) continue;
      const a = 1 - kb * 0.85;
      ctx.save(); ctx.globalAlpha = a; glow(ctx, p[0], p[1], 26, 'rgba(63,142,240,0.6)');
      G.ellipse(ctx, p[0], p[1], 11, 11, { fill: BLUE, lw: 3, seed: 400 + i }); ctx.restore();
    }
    // arrows from everywhere to the little mascot
    const kE = after(t, ev.everywhere, 0.5);
    if (kE > 0 && kb < 1) {
      [[120, 520], [880, 420], [940, 820], [140, 900], [560, 330]].forEach(([x, y], i) => {
        const tx = 540, ty = 1080, k = ease.outCubic(after(t, ev.everywhere + i * 0.08, 0.4));
        ctx.save(); ctx.globalAlpha = 1 - kb; ctx.setLineDash([18, 14]);
        G.line(ctx, [[x, y], [lerp(x, tx, k * 0.85), lerp(y, ty, k * 0.85)]], { color: BLUE, lw: 7, seed: 420 + i });
        ctx.restore();
      });
    }
    // ground + mascot
    G.shape(ctx, [[-50, 1230], [200, 1150], [480, 1180], [760, 1130], [1130, 1190], [1130, 2100], [-50, 2100]], { fill: '#7CC46F', lw: 6, seed: 430 });
    mascot(ctx, 540, 1110, 0.26, t, { look: [0, -1] });
    if (t >= ev.skyBlue) { stamp(ctx, 'BLEU !', 540, 560, t, ev.skyBlue, { size: 150, color: '#FFFFFF', rot: -0.05, sw: 16 }); const f = pulse(t, ev.skyBlue, 8); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${0.8 * f})`; ctx.fillRect(0, 0, W, H); } }
  }

  // ======================= S6 — why not violet? =======================
  const violetPath = [[-80, 760, ev.violetBounce], [300, 560, ev.violetBounces[0]], [760, 440, ev.violetBounces[1]], [900, 860, ev.violetBounces[2]], [420, 1000, ev.violetBounces[3]], [180, 640, ev.violetBounces[4]], [620, 300, ev.violetBounces[4] + 0.35]];
  const SUN_OUT = [0.86, 0.95, 1.0, 1.0, 0.9, 0.5];
  function shotViolet(ctx, t) {
    grad(ctx, [[0, '#EFE6FB'], [1, '#DCCEF4']]);
    if (t < ev.sunLess) {
      const out = ease.inQuad(after(t, ev.sunLess - 0.35, 0.35));
      ctx.save(); ctx.globalAlpha = 1 - out;
      stamp(ctx, 'VIOLET ?', 540, 470, t, ev.violetQ + 1.73, { size: 130, color: VIOLET, rot: -0.05, sw: 14 });
      if (t < ev.violetBounce) { const k = popS(t, ev.violetQ + 0.2, 0.5); ctx.save(); ctx.translate(540, 840); ctx.scale(k, k); photon(ctx, 0, Math.sin(t * 4) * 12, 120, VIOLET, t); ctx.fillStyle = INK; [-40, 40].forEach((d) => { ctx.beginPath(); ctx.ellipse(d, -10 + Math.sin(t * 4) * 12, 12, 18, 0, 0, 7); ctx.fill(); }); ctx.restore(); }
      else {
        ev.violetBounces.forEach((b, i) => { const k = after(t, b, 0.3); if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha *= 1 - k; G.rays(ctx, violetPath[i + 1][0], violetPath[i + 1][1], { n: 10, r0: 40 + 40 * k, r1: 70 + 70 * k, color: VIOLET, lw: 6 }); ctx.restore(); } });
        const [x, y] = along(violetPath, t); photon(ctx, x, y, 40, VIOLET, t, trailOf(violetPath, t, 10));
        label(ctx, 'encore plus !', 540, 1180, t, ev.violetBounce + 0.6, { size: 64, rot: 0.03, fill: YEL });
      }
      ctx.restore();
      miniMascot(ctx, t);
      return;
    }
    // the Sun's colours (bars) ...
    const base = 760, x0 = 165;
    sun(ctx, 540, 330, 62, t, { rays: false });
    RAINBOW.forEach((c, i) => {
      const k = ease.outBack(after(t, ev.sunLess + 0.1 + i * 0.18, 0.4));
      const hh = 330 * SUN_OUT[i] * k, x = x0 + i * 130;
      const dim = i === 5 && t >= ev.eyes + 0.9 ? 0.35 : 1;
      ctx.save(); ctx.globalAlpha = dim;
      if (hh > 1) G.shape(ctx, [[x, base], [x + 100, base], [x + 100, base - hh], [x, base - hh]], { fill: c, lw: 5, seed: 500 + i });
      ctx.restore();
    });
    G.line(ctx, [[130, base], [950, base]], { color: INK, lw: 6, seed: 510 });
    if (t >= ev.sunLess + 1.1) { const k = popS(t, ev.sunLess + 1.1); ctx.save(); ctx.translate(x0 + 5 * 130 + 50, base - 330 * 0.5 - 60); ctx.scale(k, k); G.text(ctx, 'moins', 0, 0, { size: 52, fam: FAM, color: VIOLET, align: 'center', stroke: '#FFFFFF', strokeW: 8 }); ctx.restore(); }
    // ... and our eye
    if (t >= ev.eyes) {
      const k = popS(t, ev.eyes, 0.45), squint = 0.35 + 0.65 * (1 - after(t, ev.eyes + 0.9, 0.4) * 0.5);
      ctx.save(); ctx.translate(540, 1040); ctx.scale(k, k);
      G.shape(ctx, [[-230, 0], [-120, -110 * squint], [0, -140 * squint], [120, -110 * squint], [230, 0], [120, 110 * squint], [0, 140 * squint], [-120, 110 * squint]], { fill: '#FFFFFF', lw: 7, seed: 520 });
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 225, 138 * squint, 0, 0, 7); ctx.clip();
      G.ellipse(ctx, 40, 0, 95, 95, { fill: '#5AA0D8', lw: 5, seed: 521 }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(40, 0, 44, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(62, -24, 14, 0, 7); ctx.fill(); ctx.restore();
      ctx.restore();
      if (t >= ev.eyes + 0.9) label(ctx, 'violet ? bof…', 790, 1210, t, ev.eyes + 0.9, { size: 56, rot: -0.04 });
    }
  }

  // ======================= S7 — sunset =======================
  function shotSunset(ctx, t) {
    const k = ease.inOutQuad(invLerp(ev.lowSun, ev.sunset + 0.4, t));
    grad(ctx, [[0, mixC('#3D8FE0', '#3A3470', k)], [0.55, mixC('#7FC0F0', '#F2785C', k)], [1, mixC('#B8E0FA', '#FFC46A', k)]]);
    const sy = lerp(440, 1060, ease.inOutQuad(invLerp(ev.evening, ev.sunset, t)));
    const sc = t >= ev.red ? '#F0563E' : t >= ev.orange ? '#FF9A3C' : YEL;
    glow(ctx, 760, sy, 420 * (0.6 + k), `rgba(255,140,80,${0.6 * k})`);
    sun(ctx, 760, sy, 90 + 30 * k, t, { color: sc, rays: k < 0.6 });
    // ground silhouette
    G.shape(ctx, [[-50, 1160], [240, 1100], [520, 1140], [820, 1090], [1130, 1150], [1130, 2100], [-50, 2100]], { fill: mixC('#7CC46F', '#3B2E4A', k), lw: 6, seed: 600 });
    mascot(ctx, 250, 1060, 0.24, t, { look: [1, -0.4] });
    // the long path through the air
    if (t >= ev.longPath && t < ev.sunset + 0.6) {
      const out = 1 - after(t, ev.sunset, 0.6), kp = ease.outCubic(after(t, ev.longPath, 0.7));
      const ax = 760, ay = sy, bx = 300, by = 1010;
      const pc = t >= ev.red ? RAINBOW[0] : t >= ev.orange ? RAINBOW[1] : '#FFFFFF';
      ctx.save(); ctx.globalAlpha = out; ctx.setLineDash([22, 14]);
      G.line(ctx, [[ax, ay], [lerp(ax, bx, kp), lerp(ay, by, kp)]], { color: pc, lw: 10, seed: 610 });
      ctx.setLineDash([]);
      for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14; if (u > kp) break; molecule(ctx, lerp(ax, bx, u) + (h(i, 50) - 0.5) * 70, lerp(ay, by, u) + (h(i, 51) - 0.5) * 70, 10, 620 + i, { rot: t + i, color: '#E6E0F0' }); }
      // blue lost on the way
      for (let i = 0; i < 16; i++) {
        const t0 = ev.lost + h(i, 52) * 1.2; if (t < t0) continue;
        const u = h(i, 53), d = t - t0, a = -Math.PI / 2 + (h(i, 54) - 0.5) * 2.2;
        const x = lerp(ax, bx, u) + Math.cos(a) * d * 300, y = lerp(ay, by, u) + Math.sin(a) * d * 300;
        ctx.globalAlpha = out * clamp(1 - d / 2.5); G.ellipse(ctx, x, y, 10, 10, { fill: BLUE, lw: 3, seed: 640 + i });
      }
      ctx.restore();
      label(ctx, 'beaucoup plus d\'air', 520, 330, t, ev.longPath + 0.4, { size: 58, rot: -0.03 });
    }
    if (t >= ev.sunset) { const r = ease.outCubic(after(t, ev.sunset, 1)); ctx.save(); ctx.globalAlpha = 0.5 * r; G.rays(ctx, 760, sy, { n: 22, r0: 150, r1: 150 + 500 * r, color: '#FFD9A0', lw: 6, spin: t * 0.1 }); ctx.restore(); }
  }

  // ======================= S8 — bonus: Mars =======================
  function shotBonus(ctx, t) {
    grad(ctx, [[0, '#0E0F24'], [1, '#22183A']]);
    for (let i = 0; i < 50; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(h(i, 60) * W, 230 + h(i, 61) * 1100, 1.5 + h(i, 62) * 2, 0, 7); ctx.fill(); }
    const k = popS(t, ev.bonus, 0.6);
    ctx.save(); ctx.translate(540, 820); ctx.scale(k * (1 + (t - ev.bonus) * 0.08), k * (1 + (t - ev.bonus) * 0.08));
    G.ellipse(ctx, 0, 0, 260, 260, { fill: '#C9552E', lw: 7, seed: 700, hatch: { color: 'rgba(80,20,10,0.2)', gap: 12 } });
    [[-80, -60, 40], [90, 40, 55], [-20, 120, 30]].forEach(([x, y, r], i) => G.ellipse(ctx, x, y, r, r * 0.8, { fill: '#A8411F', lw: 4, seed: 701 + i }));
    ctx.restore();
    stamp(ctx, 'BONUS !', 540, 400, t, ev.bonus + 0.05, { size: 130, color: YEL, rot: -0.07 });
  }
  function rover(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 8) * 2);
    G.shape(ctx, [[-120, -20], [120, -20], [110, -90], [-110, -90]], { fill: '#E8E4DA', lw: 5, seed: 720 });
    G.line(ctx, [[60, -90], [60, -170]], { color: INK, lw: 6, seed: 721 });
    G.ellipse(ctx, 60, -185, 34, 24, { fill: '#E8E4DA', lw: 5, seed: 722 });
    ctx.fillStyle = INK; [48, 72].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -187, 7, 0, 7); ctx.fill(); });
    G.shape(ctx, [[-150, -100], [-20, -100], [-20, -116], [-150, -116]], { fill: '#3A5A9A', lw: 4, seed: 723 });
    [-90, 0, 90].forEach((wx, i) => { G.ellipse(ctx, wx, 10, 34, 34, { fill: '#4A4048', lw: 5, seed: 724 + i }); });
    ctx.restore();
  }
  function shotMars(ctx, t) {
    const k = ease.inOutQuad(after(t, ev.marsSunset, 1.2));
    grad(ctx, [[0, mixC('#D69A5E', '#3A2E3E', k)], [1, mixC('#F2C690', '#7A5E58', k)]]);
    const sy = lerp(420, 930, ease.inOutQuad(after(t, ev.marsSunset - 0.3, 1.4)));
    if (k > 0) glow(ctx, 760, sy, 380 * (0.5 + k), `rgba(90,170,240,${0.85 * k})`);
    G.ellipse(ctx, 760, sy, 48, 48, { fill: '#FFFDF2', lw: 4, seed: 730 });
    G.shape(ctx, [[-50, 1010], [200, 960], [420, 1000], [700, 940], [1130, 1000], [1130, 2100], [-50, 2100]], { fill: mixC('#B5532F', '#5A3226', k), lw: 6, seed: 731, hatch: { color: 'rgba(60,20,10,0.18)', gap: 12 } });
    [[160, 1150, 50], [820, 1210, 70], [560, 1300, 40]].forEach(([x, y, r], i) => G.ellipse(ctx, x, y, r, r * 0.4, { fill: mixC('#9A4426', '#4A281E', k), lw: 4, seed: 740 + i }));
    rover(ctx, 330 + (t - ev.mars) * 18, 1040, t);
    label(ctx, 'MARS', 800, 330, t, ev.mars + 0.2, { size: 66, rot: 0.05, fill: YEL });
    if (t >= ev.marsDay && t < ev.marsSunset) label(ctx, 'ciel orangé', 300, 520, t, ev.marsDay + 0.1, { size: 60, rot: -0.04 });
    if (t >= ev.marsSunset) label(ctx, 'coucher… BLEU !', 420, 560, t, ev.marsSunset + 0.5, { size: 62, rot: -0.04, color: BLUE });
  }

  // ======================= S9 — outro =======================
  function shotOutro(ctx, t) {
    grad(ctx, [[0, SKY1], [1, SKY2]]);
    cloud(ctx, 160 + (t - ev.outro) * 14, 640, 0.9, 20); cloud(ctx, 900 - (t - ev.outro) * 10, 760, 0.7, 30);
    G.text(ctx, 'Le Petit', 540, 340, { size: 92, fam: MARK, weight: 400, color: '#FFFFFF', align: 'center', stroke: INK, strokeW: 12 });
    G.text(ctx, 'Pourquoi', 540, 450, { size: 120, fam: MARK, weight: 400, color: CORAL, align: 'center', stroke: INK, strokeW: 14 });
    mascot(ctx, 480, 1010, 0.56, t, { look: [0.2, -0.2], tilt: Math.sin((t - ev.outro) * 5) * 0.07 });
    if (t >= ev.comment) {
      const k = popS(t, ev.comment, 0.45);
      ctx.save(); ctx.translate(800, 680); ctx.scale(k, k); ctx.rotate(0.06);
      G.shape(ctx, [[-150, -90], [150, -90], [150, 70], [-40, 70], [-100, 130], [-90, 70], [-150, 70]], { fill: '#FFFFFF', lw: 6, seed: 800 });
      G.text(ctx, '?', -40, 40, { size: 120, fam: BIG, weight: 400, color: CORAL, align: 'center' });
      [20, 60, 100].forEach((x) => { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, 0, 10, 0, 7); ctx.fill(); });
      ctx.restore();
    }
    G.confetti(ctx, t, ev.comment, { n: 50, seed: 9, spawn: 1.2 });
  }

  // ---------- captions: the phrase being spoken, current word highlighted ----------
  const CAP = { size: 74, maxW: 900, y: 1475 };
  const capWords = (p) => {
    const ws = EP.words.slice(p.i0, p.i0 + p.n), toks = [];
    ws.forEach((w) => { if (/^[?!:;…]+$/.test(w.w) && toks.length) toks[toks.length - 1].s += ' ' + w.w; else toks.push({ s: w.w, t0: w.t0, t1: w.t1 }); });
    return toks;
  };
  function captions(ctx, t) {
    const P = EP.phrases; let p = null;
    for (let i = 0; i < P.length; i++) { const nx = P[i + 1] ? P[i + 1].t0 : S.VOICE_END + 0.6; if (t >= P[i].t0 && t < Math.min(nx, P[i].t1 + 0.7)) { p = P[i]; break; } }
    if (!p) return;
    const toks = capWords(p), sp = G.measure(ctx, ' ', CAP.size, HAND, 400);
    const lines = [[]]; let lw = 0;
    toks.forEach((tk) => { tk.w = G.measure(ctx, tk.s, CAP.size, HAND, 400); if (lw + tk.w > CAP.maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(tk); lw += tk.w + sp; });
    const k = popS(t, p.t0, 0.25), lh = CAP.size * 1.12;
    ctx.save(); ctx.translate(W / 2, CAP.y - (lines.length - 1) * lh); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
    lines.forEach((ln, li) => {
      const tot = ln.reduce((a, b) => a + b.w, 0) + sp * (ln.length - 1); let x = -tot / 2;
      ln.forEach((tk) => {
        const cur = t >= tk.t0 && t < tk.t1 + 0.05, said = t >= tk.t0;
        const lift = cur ? -6 : 0;
        G.text(ctx, tk.s, x, li * lh + lift, { size: CAP.size, fam: HAND, weight: 400, color: cur ? YEL : said ? '#FFFFFF' : 'rgba(255,255,255,0.75)', stroke: INK, strokeW: 13, boil: 0.3 });
        x += tk.w + sp;
      });
    });
    ctx.restore();
  }

  const film = Shots.film([
    { at: 0, draw: shotHook, cam: Shots.push(1.0, 1.05) },
    { at: ev.prism, draw: shotPrism, in: 'whip', cam: Shots.push(1.02, 1.08) },
    { at: ev.atmo, draw: shotAtmo, in: 'zoom', cam: Shots.push(1.0, 1.06) },
    { at: ev.surprise, draw: shotBounce, in: 'paper', cam: Shots.combine(Shots.handheld(4), Shots.shake(22, ev.five, 6)) },
    { at: ev.scatter, draw: shotScatter, in: { type: 'wipe' }, cam: Shots.push(1.0, 1.05) },
    { at: ev.violetQ, draw: shotViolet, in: { type: 'push', dir: 'up' }, cam: Shots.handheld(4) },
    { at: ev.evening, draw: shotSunset, in: 'dip', cam: Shots.push(1.0, 1.07) },
    { at: ev.bonus, draw: shotBonus, in: 'iris', cam: Shots.push(1.0, 1.04) },
    { at: ev.mars, draw: shotMars, in: 'flash', cam: Shots.combine(Shots.push(1.04, 1.0), Shots.shake(16, ev.mars, 6)) },
    { at: ev.outro, draw: shotOutro, in: 'whip', cam: Shots.push(1.0, 1.04) },
  ]);
  Studio.film({ draw: (ctx, t) => { film(ctx, t); captions(ctx, t); }, post: { paper: 0.3, vignette: 0.15, grain: 0.03 }, fadeOut: 0.8 });
})();
