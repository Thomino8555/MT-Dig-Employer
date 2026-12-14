#!/usr/bin/env python3
"""Le Petit Pourquoi — chaîne de production de la voix (utilisée pour l'épisode 01).

Étapes :
  1. voix    : génère audio.mp3 avec le code ElevenLabs de MoneyPrinterTurbo (voix Antoine, modèle eleven_v3)
  2. serrer  : raccourcit les pauses > 0,4 s, puis accélère (atempo) pour viser ~60 s -> voice.wav
  3. timing  : timings mot par mot estimés (silences + syllabes) + enveloppe de bouche -> ep.js

Usage :
  python voix_pipeline.py voix   <dossier_episode> --mpt <chemin MoneyPrinterTurbo>
  python voix_pipeline.py serrer <dossier_episode> [--cible 60.8]
  python voix_pipeline.py timing <dossier_episode>
Le dossier doit contenir script.txt (avec les balises v3 [curious] etc.).
La clé ElevenLabs est lue dans la variable d'environnement ELEVENLABS_API_KEY (jamais dans un fichier du dépôt).
Dépendances : ffmpeg, numpy, scipy.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np, scipy.io.wavfile as wf

ANTOINE = "RINb2PsSYGXD07PG6mx3"  # « Antoine – Clear French Explainer »

def sh(*a): return subprocess.run(a, capture_output=True, text=True)
def dur(f): return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout)
def silences(f, db, d):
    err = sh('ffmpeg', '-hide_banner', '-i', f, '-af', f'silencedetect=noise={db}dB:d={d}', '-f', 'null', '-').stderr
    v = [float(x) for x in re.findall(r'silence_(?:start|end): ([0-9.]+)', err)]
    return list(zip(v[0::2], v[1::2]))

def voix(ep, mpt):
    sys.path.insert(0, mpt); os.chdir(mpt)
    from app.providers.tts.elevenlabs import elevenlabs_tts
    text = open(os.path.join(ep, 'script.txt'), encoding='utf-8').read()
    r = elevenlabs_tts(text, ANTOINE, os.path.join(ep, 'audio.mp3'), 1.0, 1.0, 'eleven_v3')
    print('voix:', 'ok' if r is not None else 'ÉCHEC', dur(os.path.join(ep, 'audio.mp3')), 's')

def serrer(ep, cible):
    raw, tight, out = (os.path.join(ep, n) for n in ('raw.wav', 'tight.wav', 'voice.wav'))
    sh('ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(ep, 'audio.mp3'), '-ar', '44100', '-ac', '1', raw)
    sr, x = wf.read(raw); keep = []; pos = 0
    for s, e in silences(raw, -38, 0.35):
        if e - s <= 0.4: continue
        keep.append(x[int(pos * sr):int((s + 0.18) * sr)]); pos = e - 0.17
    keep.append(x[int(pos * sr):])
    wf.write(tight, sr, np.concatenate(keep).astype(np.int16))
    tempo = max(1.0, min(1.15, dur(tight) / cible))
    sh('ffmpeg', '-loglevel', 'error', '-y', '-i', tight, '-af', f'atempo={tempo:.3f}', out)
    print(f'serré: {dur(tight):.2f}s -> atempo {tempo:.3f} -> voice.wav {dur(out):.2f}s')

def timing(ep):
    v = os.path.join(ep, 'voice.wav'); D0 = dur(v)
    text = re.sub(r'\[[^\]]*\]', '', open(os.path.join(ep, 'script.txt'), encoding='utf-8').read())
    words = text.split()
    chunks = []; pos = 0.0
    for s, e in silences(v, -36, 0.11):
        if s - pos > 0.05: chunks.append([pos, s])
        pos = e
    if D0 - pos > 0.05: chunks.append([pos, D0])
    def w8(w):
        core = re.sub(r"[^\wÀ-ÿ']", '', w)
        return max(1, len(re.findall(r'[aeiouyàâäéèêëîïôöùûüœ]+', core.lower()))) + 0.15 * len(core)
    W = np.array([w8(w) for w in words]); brk = {i for i, w in enumerate(words) if re.search(r'[,.!?…:;]$', w)}
    M, N = len(chunks), len(words); D = np.array([e - s for s, e in chunks]); k = D.sum() / W.sum()
    cum = np.concatenate([[0], np.cumsum(W)]); INF = 1e18
    dp = np.full((M + 1, N + 1), INF); bp = np.zeros((M + 1, N + 1), int); dp[0][0] = 0
    for m in range(1, M + 1):
        for j in range(1, N + 1):
            pen = 0.6 if (j < N and (j - 1) not in brk) else 0.0
            for i in range(max(0, j - 40), j):
                if dp[m - 1][i] >= INF: continue
                c = dp[m - 1][i] + ((D[m - 1] - k * (cum[j] - cum[i])) / max(D[m - 1], 0.3)) ** 2 + pen
                if c < dp[m][j]: dp[m][j] = c; bp[m][j] = i
    j = N; groups = []
    for m in range(M, 0, -1): i = bp[m][j]; groups.append((i, j)); j = i
    groups = groups[::-1]; out = []; phrases = []
    for (i, j), (s, e) in zip(groups, chunks):
        tot = cum[j] - cum[i]; t = s; i0 = len(out)
        for q in range(i, j):
            d = (e - s) * W[q] / tot; out.append({'w': words[q], 't0': round(float(t), 3), 't1': round(float(t + d), 3)}); t += d
        if j > i: phrases.append({'t0': round(float(s), 3), 't1': round(float(e), 3), 'text': ' '.join(words[i:j]), 'i0': int(i0), 'n': int(j - i)})
    # enveloppe de bouche (60 valeurs / s)
    tmp = os.path.join(ep, '_v16.wav'); sh('ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-ar', '16000', '-ac', '1', tmp)
    sr, x = wf.read(tmp); os.remove(tmp); x = x.astype(np.float32) / 32768; hop = sr // 60; n = len(x) // hop
    db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)]) + 1e-6)
    env = np.convolve(np.clip((db + 42) / 26, 0, 1), np.ones(3) / 3, 'same')
    data = {'words': out, 'phrases': phrases, 'env': [round(float(a), 2) for a in env], 'envRate': 60}
    open(os.path.join(ep, 'ep.js'), 'w', encoding='utf-8').write(
        "(function(){const EP=" + json.dumps(data, ensure_ascii=False) + ";if(typeof module!=='undefined'&&module.exports)module.exports=EP;else globalThis.EP=EP;})();\n")
    print(f'ep.js : {len(phrases)} phrases, {len(out)} mots, durée voix {D0:.2f}s')
    for p in phrases: print(f"{p['t0']:6.2f}  {p['text']}")

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('etape', choices=['voix', 'serrer', 'timing']); a.add_argument('ep')
    a.add_argument('--mpt', default='MoneyPrinterTurbo'); a.add_argument('--cible', type=float, default=60.8); o = a.parse_args()
    ep = os.path.abspath(o.ep)
    {'voix': lambda: voix(ep, os.path.abspath(o.mpt)), 'serrer': lambda: serrer(ep, o.cible), 'timing': lambda: timing(ep)}[o.etape]()
