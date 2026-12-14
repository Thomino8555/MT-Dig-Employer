// THE SCORE — Le Petit Pourquoi #01 « Pourquoi le ciel est bleu ? »
// The voice (MoneyPrinterTurbo + ElevenLabs « Antoine ») is the master clock: every scene and every
// sound effect is placed on the voice's word/phrase times (ep.js), read by song.js AND film.js.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const EP = node ? require('./ep') : globalThis.EP;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 96, offset: 0 }); // 1 beat = 0.625 s, 1 bar = 2.5 s
  const { T, BEAT } = clock;
  const VOICE_END = 60.83;
  const DURATION = 62.6;

  // ---------- story beats, all taken from the voice ----------
  const ev = {
    sun: 2.23, white: 3.94,
    prism: 4.91, rainbow: 7.10,
    colors: [8.85, 9.48, 10.14, 10.77, 11.35, 12.09], // rouge orange jaune vert bleu violet
    atmo: 13.06, molecules: 15.2,
    surprise: 17.92, surpriseWord: 19.47, bounce: 20.26, five: 23.16,
    scatter: 24.42, everywhere: 27.93, skyBlue: 29.62,
    violetQ: 31.01, violetBounce: 33.97, sunLess: 36.10, eyes: 37.84,
    evening: 40.60, lowSun: 41.73, longPath: 42.92, lost: 45.29, orange: 46.92, red: 48.57, sunset: 49.48,
    bonus: 50.96, mars: 51.88, inverse: 52.66, marsDay: 53.63, marsSunset: 55.72,
    outro: 57.73, comment: 59.90,
  };
  ev.bounces = [ev.bounce + 0.35, ev.bounce + 0.75, ev.bounce + 1.15, ev.bounce + 1.55]; // the blue ball ricochets
  ev.violetBounces = [0.3, 0.6, 0.9, 1.2, 1.5].map((d) => ev.violetBounce + d);

  const S = {
    hook: [0, ev.prism], prism: [ev.prism, ev.atmo], atmo: [ev.atmo, ev.surprise], bounce: [ev.surprise, ev.scatter],
    scatter: [ev.scatter, ev.violetQ], violet: [ev.violetQ, ev.evening], sunset: [ev.evening, ev.bonus],
    mars: [ev.bonus, ev.outro], outro: [ev.outro, DURATION],
  };

  // ---------- harmony: a bright, curious loop (darker for the sunset) ----------
  const CH = {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Fmaj7: { notes: ['A3', 'C4', 'E4'], bass: 'F1' },
  };
  const BARS = Math.ceil(DURATION / clock.BAR);
  const prog = [];
  for (let b = 0; b < BARS; b++) {
    const t0 = T(b);
    const sunset = t0 >= ev.evening - 0.6 && t0 < ev.bonus - 0.6;
    prog.push([b, 0, 4, b === BARS - 1 ? 'Fmaj7' : sunset ? ['Dm', 'Bb', 'F', 'C'][b % 4] : ['F', 'Am', 'Bb', 'C'][b % 4]]);
  }
  const { chords, chordAt } = makeChords(clock, CH, prog);

  // ---------- a seeded field of air molecules (shared by the scatter scenes) ----------
  const R = U.mulberry32(7);
  const molecules = Array.from({ length: 70 }, (_, i) => ({ x: R() * W, y: SAFE.y + R() * (H * 0.62), a: R() * 6.28, s: 0.7 + R() * 0.6, i }));

  const markers = {
    white: { t: ev.white, sync: 'v' },
    five: { t: ev.five, sync: 'av' },
    skyBlue: { t: ev.skyBlue, sync: 'v' },
    mars: { t: ev.mars, sync: 'av' },
    outro: ev.outro,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, VOICE_END, clock, T, BEAT, S, m, chords, chordAt, ev, markers, molecules, EP };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
