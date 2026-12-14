// Avatar "Le Petit Pourquoi" — a ? whose dot is the face, the hook a curl of hair.
(function () {
  const U = globalThis.U, G = globalThis.G, Studio = globalThis.Studio;
  const W = G.W, H = G.H, INK = '#2A2230';
  const CORAL = '#FF7A59', CORAL_D = '#E85A3C';
  function draw(ctx, t) {
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5FB7EC'); g.addColorStop(1, '#BFE6FA');
    ctx.fillStyle = g; ctx.fillRect(-50, -50, W + 100, H + 100);
    const halo = ctx.createRadialGradient(540, 600, 60, 540, 600, 520);
    halo.addColorStop(0, 'rgba(255,248,220,0.75)'); halo.addColorStop(1, 'rgba(255,248,220,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
    // little clouds and sparkles
    [[170, 300, 1], [900, 380, 0.8], [210, 880, 0.7]].forEach(([x, y, s], i) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      G.shape(ctx, G.ellPts(0, 0, 70, 34).concat([]), { fill: '#FFFFFF', lw: 3.5, seed: 20 + i });
      G.ellipse(ctx, -30, -22, 38, 30, { fill: '#FFFFFF', lw: 3.5, seed: 30 + i });
      G.ellipse(ctx, 25, -28, 44, 36, { fill: '#FFFFFF', lw: 3.5, seed: 40 + i });
      ctx.restore();
    });
    G.star(ctx, 860, 190, 34, { fill: '#FFD25A', seed: 3 });
    G.star(ctx, 250, 150, 22, { fill: '#FFD25A', seed: 4 });
    G.star(ctx, 880, 820, 26, { fill: '#FFD25A', seed: 5 });
    // the ? hook (hair curl)
    const hook = [[548, 470], [552, 400], [600, 350], [680, 300], [705, 220], [670, 145], [580, 112], [490, 130], [430, 190]];
    G.limb(ctx, hook, { color: CORAL, lw: 92, seed: 7, outline: 6 });
    G.ellipse(ctx, 430, 192, 46, 46, { fill: CORAL, lw: 6, seed: 8 });
    // the dot = face
    G.ellipse(ctx, 540, 700, 240, 228, { fill: CORAL, lw: 7, seed: 9, hatch: { color: 'rgba(160,40,20,0.10)', gap: 11 } });
    G.ellipse(ctx, 375, 600, 30, 46, { fill: 'rgba(255,255,255,0.35)', lw: 0, seed: 10 });
    // eyes
    [[460, 690], [620, 690]].forEach(([x, y], i) => {
      G.ellipse(ctx, x, y, 44, 56, { fill: '#FFFFFF', lw: 5, seed: 11 + i });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + 8, y + 8, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x + 16, y - 6, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y + 22, 5, 0, Math.PI * 2); ctx.fill();
    });
    // brows (curious: one raised)
    G.line(ctx, [[420, 610], [460, 598], [498, 606]], { color: INK, lw: 9, seed: 13 });
    G.line(ctx, [[585, 596], [625, 578], [662, 586]], { color: INK, lw: 9, seed: 14 });
    // cheeks + mouth
    G.ellipse(ctx, 400, 780, 38, 22, { fill: 'rgba(232,60,90,0.45)', lw: 0, seed: 15 });
    G.ellipse(ctx, 680, 780, 38, 22, { fill: 'rgba(232,60,90,0.45)', lw: 0, seed: 16 });
    G.shape(ctx, [[500, 790], [540, 822], [584, 792], [570, 838], [540, 852], [512, 838]], { fill: '#8E2A33', lw: 5, seed: 17 });
  }
  Studio.film({ draw, post: { paper: 0.35, vignette: 0.15, grain: 0.03 } });
})();
