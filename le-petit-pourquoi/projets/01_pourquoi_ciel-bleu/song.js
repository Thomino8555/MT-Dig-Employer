// THE SONG — music + sound effects from score.js, the MPT/ElevenLabs voice on top -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), verb = bus(), dly = bus();
const quiet = (t) => t >= ev.evening && t < ev.bonus; // the sunset breathes: no drums
const end = ev.outro + 0.1;

// ---------- drums: a soft, light groove under the voice ----------
const K = I.kick({ punch: 0.5 }), RIM = I.rim(1.1, 2), SH = [I.shaker(1, 5), I.shaker(0, 6)], HC = I.hat(false, 3), CL = I.clap();
clock.eachStep(2, Math.ceil(DURATION / clock.BAR), 16, (t, b, s) => {
  if (t > DURATION - 2) return;
  if (t >= end) { if (s === 0) drums.addMono(K, t, 0.6); return; }
  if (quiet(t)) { if (s % 4 === 2) drums.addMono(SH[(s / 2) % 2], t, 0.08, 0.3); return; }
  const mars = t >= ev.mars && t < ev.outro;
  if (s === 0 || s === 10) drums.addMono(K, t, 0.55);
  if (s === 4 || s === 12) drums.addMono(mars ? CL : RIM, t, mars ? 0.3 : 0.35);
  if (s % 2 === 0) drums.addMono(mars ? HC : SH[(s / 2) % 2], t, s % 4 === 2 ? 0.14 : 0.08, s % 4 ? 0.3 : -0.3);
});

// ---------- bass: round plucks ----------
clock.eachStep(1, Math.ceil(DURATION / clock.BAR), 8, (t, b, s) => {
  if (t > DURATION - 2.5) return;
  const c = sc.chordAt(t); if (!c) return;
  if (quiet(t)) { if (s === 0) bass.addMono(I.bass(c.bass + 12, clock.BAR * 0.9, { sub: 0.8, bright: 0.2 }), t, 0.4); return; }
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.pizz(c.bass + 24), t, s === 0 ? 0.5 : 0.35);
});

// ---------- pads (strings for the sunset) ----------
for (const c of sc.chords) {
  if (c.t0 >= DURATION) continue;
  const d = Math.min(c.t1, DURATION) - c.t0;
  const warm = c.t0 >= ev.evening - 1 && c.t0 < ev.bonus;
  for (const n of c.notes) {
    const { L, R } = warm ? I.strings(n, d, { attack: 0.5, release: 0.8 }) : I.padNote(n, d, { cutoff: 1300, attack: 0.3, release: 1.0 });
    pad.addStereo(L, R, c.t0, warm ? 0.07 : 0.06);
  }
}

// ---------- music box: intro motif and outro ----------
const mb = (note, t, g = 0.22, pan = 0) => { const x = I.musicBox(m(note)); keys.addMono(x, t, g, pan); verb.addMono(x, t, 0.2); dly.addMono(x, t, 0.08); };
[['C5', 0], ['F5', 0.31], ['A5', 0.62], ['G5', 0.94]].forEach(([n, t]) => mb(n, t + 0.05, 0.16));
[['F5', 0], ['A5', 0.31], ['C6', 0.62], ['F6', 1.25]].forEach(([n, t]) => mb(n, ev.outro + t, 0.2));

// ---------- sound effects, each on its word ----------
const sparkle = (t, base = 'C6', g = 0.16) => [0, 4, 7, 12].forEach((k, i) => mb(MUSICnote(base, k), t + i * 0.05, g, (i - 1.5) * 0.3));
function MUSICnote(base, k) { const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; const x = m(base) + k; return names[x % 12] + (Math.floor(x / 12) - 1); }
fx.addMono(I.ting(86), ev.sun, 0.25);
sparkle(ev.white, 'F6', 0.14);
fx.addMono(I.noiseSweep(0.7, 400, 5000, { q: 1, pink: true }), ev.prism - 0.2, 0.18);
fx.addMono(I.noiseSweep(1.0, 3000, 600, { q: 0.8, pink: true }), ev.rainbow - 0.1, 0.12);
['C5', 'D5', 'E5', 'F5', 'G5', 'A5'].forEach((n, i) => { const x = I.marimba(m(n), { thock: 0.3 }); keys.addMono(x, ev.colors[i], 0.4, (i - 2.5) * 0.15); verb.addMono(x, ev.colors[i], 0.12); });
fx.addMono(I.noiseSweep(0.8, 300, 4000, { q: 1, pink: true }), ev.atmo - 0.25, 0.2);
for (let i = 0; i < 10; i++) fx.addMono(I.pop(1400 + (i * 397) % 1200), ev.molecules + i * 0.12, 0.12, ((i * 7) % 5 - 2) * 0.25);
fx.addMono(I.woodTick(1.4), ev.surprise, 0.3); fx.addMono(I.woodTick(1.7), ev.surpriseWord, 0.3);
ev.bounces.forEach((t, i) => fx.addMono(I.boing(), t, 0.16, i % 2 ? 0.35 : -0.35));
fx.addMono(I.thud(80, 0.12), ev.five, 0.7); fx.addMono(I.subBoom(1.2), ev.five, 0.35); fx.addMono(CL, ev.five, 0.4);
fx.addMono(I.noiseSweep(0.6, 500, 5000, { q: 1, pink: true }), ev.scatter - 0.2, 0.15);
for (let i = 0; i < 8; i++) fx.addMono(I.pop(1800 + (i * 311) % 1500), ev.everywhere + i * 0.11, 0.1, ((i * 3) % 5 - 2) * 0.3);
sparkle(ev.skyBlue, 'C6', 0.18); fx.addMono(I.noiseSweep(0.9, 6000, 1200, { q: 0.7, pink: true }), ev.skyBlue, 0.1);
fx.addMono(I.pop(900), ev.violetQ + 0.98, 0.3);
ev.violetBounces.forEach((t, i) => fx.addMono(I.pop(1500 + i * 250), t, 0.2, i % 2 ? 0.3 : -0.3));
[0, 0.18, 0.36, 0.54, 0.72, 0.9].forEach((d, i) => fx.addMono(I.woodTick(1 + i * 0.12), ev.sunLess + 0.1 + d, 0.22));
fx.addMono(I.paperFwip(1, 4), ev.eyes, 0.2);
fx.addMono(I.noiseSweep(ev.orange - ev.longPath, 3000, 400, { q: 0.8, pink: true }), ev.longPath, 0.12);
sparkle(ev.sunset, 'F5', 0.12);
fx.addMono(I.ting(84), ev.bonus, 0.25);
fx.addMono(I.noiseSweep(0.5, 600, 6000, { q: 1.2, pink: true }), ev.mars - 0.45, 0.25); fx.addMono(I.thud(70, 0.1), ev.mars, 0.6); fx.addMono(K, ev.mars, 0.6);
fx.addMono(I.bwomp(), ev.inverse + 0.05, 0.2);
sparkle(ev.marsSunset, 'D6', 0.14);
fx.addMono(I.pop(1200), ev.outro, 0.3); fx.addMono(I.pop(1600), ev.comment, 0.35); fx.addMono(I.ting(88), ev.comment + 0.08, 0.2);

// ---------- voice, and the music ducked under it ----------
const voice = MIX.loadAudio(path.join(__dirname, 'voice.wav'), { length: DURATION });
const music = [drums, bass, pad, keys, fx];
const wet = { verb: reverb(verb, { room: 0.8, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3800) };
MIX.duck([drums, bass, pad, keys, wet.verb, wet.dly], voice, { depth: 0.55, release: 0.35 });
MIX.duck([fx], voice, { depth: 0.25, release: 0.3 });
const stems = { voice, drums, bass, pad, keys, fx, ...wet };
const GAIN = { voice: 1.0, drums: 0.38, bass: 0.9, pad: 2.0, keys: 0.8, fx: 0.75, verb: 0.9, dly: 0.9 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 1.4, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs !== undefined ? M.lufs.toFixed(1) + ' LUFS' : ''})`);
