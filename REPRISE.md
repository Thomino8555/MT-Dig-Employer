# Reprendre le travail dans Claude Code en local

Ce fichier résume tout ce qui a été fait dans la session cloud, pour continuer sur ton PC sans rien refaire.

## 1. Installer (une seule fois, sur le PC)

1. **Claude Code** : installe l'app de bureau Claude (onglet Code) ou le CLI (`npm install -g @anthropic-ai/claude-code`), puis connecte-toi avec ton compte.
2. **Récupérer ce dépôt** dans un dossier, par exemple `Documents` :
   ```
   git clone https://github.com/thomino8555/MT-Dig-Employer.git
   cd MT-Dig-Employer
   git checkout claude/dreamy-thompson-v3tx0o
   ```
3. **Outils** : Node.js 22 ou plus, ffmpeg, Python 3 avec numpy et scipy, Google Chrome. Sous Windows, le plus simple pour animation-studio est **WSL (Ubuntu)**. Claude pourra t'aider à l'installer.
4. **Plugins / skills** à réactiver dans Claude Code (commande `/plugin`) : animation-studio, remotion, tweenkit, motion-reel, soundweaver, it-reelsmaker, caveman, seo-audit, aeotester, content-strategy, et les deux skills perso « trois-secrets-tiktok » et « dossiers-mysteres-tiktok ».
5. **MoneyPrinterTurbo** est déjà sur ton PC. Dans son `config.toml`, mets ta clé ElevenLabs (`elevenlabs_api_key`). **Ne la colle jamais dans le chat ni dans ce dépôt.**

## 2. Ouvrir la nouvelle conversation

Ouvre Claude Code **dans le dossier `MT-Dig-Employer`**. Il lira automatiquement `CLAUDE.md`, qui contient tout le contexte. Ensuite, colle ce premier message :

> Lis CLAUDE.md et REPRISE.md : c'est la suite de mon travail commencé dans une session cloud. MoneyPrinterTurbo est installé sur mon PC dans [chemin]. On continue Le Petit Pourquoi : fais l'épisode 02 « Pourquoi on bâille ? » (script dans le-petit-pourquoi/scripts/02_pourquoi_baillement.txt), voix Antoine via MoneyPrinterTurbo, même style que l'épisode 01, puis dépose la vidéo dans le dossier « Le Petit Pourquoi » de mon Bureau.

## 3. Ce qui est déjà fait (et où le trouver)

| Quoi | Où |
|---|---|
| 5 vidéos test (3 Secrets / Remotion, Dossiers Mystères / Remotion, « Ton corps en 5 chiffres » / Tweenkit, « Pourquoi les flamants roses » / animation-studio, « Café 3 faits » / motion-reel) | `videos-test/` |
| Identité de « Le Petit Pourquoi » : nom, @, bios TikTok, Instagram et YouTube, hashtags, palette, structure d'une vidéo | `le-petit-pourquoi/identite-chaine.md` |
| Photo de profil (mascotte « ? ») | `le-petit-pourquoi/photo-de-profil.png` (code : `le-petit-pourquoi/projets/avatar/film_avatar.js`) |
| **Épisode 01 « Pourquoi le ciel est bleu ? »** : vidéo finie, 62,6 s, 9:16, −14 LUFS | `le-petit-pourquoi/videos/01_pourquoi_ciel-bleu.mp4` |
| Projet source complet de l'épisode 01, réutilisable comme modèle | `le-petit-pourquoi/projets/01_pourquoi_ciel-bleu/` |
| Voix brute de MoneyPrinterTurbo pour l'épisode 01 (74,7 s), et version resserrée (60,8 s) | `projets/01_…/voix_mpt_brute.mp3`, `projets/01_…/voice.wav` |
| Scripts des épisodes 01 et 02 | `le-petit-pourquoi/scripts/` |
| Pipeline voix (MPT → resserrer → timings → `ep.js`) | `le-petit-pourquoi/outils/voix_pipeline.py` |
| Suivi des épisodes | `le-petit-pourquoi/videos/README.md` |

## 4. Comment l'épisode 01 a été fabriqué (pour refaire pareil)

1. Écrire le script (environ 170 mots, balises v3) dans `script.txt`.
2. `python le-petit-pourquoi/outils/voix_pipeline.py voix <dossier> --mpt <chemin MoneyPrinterTurbo>` génère `audio.mp3` avec la voix Antoine (`eleven_v3`).
3. `… serrer <dossier>` : les pauses de plus de 0,4 s passent à 0,35 s, puis `atempo` ramène la voix à environ 60,8 s (`voice.wav`).
4. `… timing <dossier>` produit `ep.js` : mots et phrases avec leurs temps, plus l'ouverture de la bouche 60 fois par seconde.
5. Copier `projets/01_pourquoi_ciel-bleu/` comme base, y mettre `voice.wav` et `ep.js`, réécrire `score.js` (les moments clés = temps des phrases), `film.js` (les scènes) et `song.js` (les bruitages).
6. `node song.js`, puis la planche (`sheet`) à vérifier, puis `video`, `mux`, `check` et `verify`.
7. Copier le MP4 dans `le-petit-pourquoi/videos/` et dans le dossier « Le Petit Pourquoi » du Bureau.

## 5. Points à savoir

- **Timings des sous-titres** : le début de chaque phrase est mesuré, mais le mot surligné dans la phrase est estimé, parce que la clé ElevenLabs n'a pas la permission « forced alignment ». En local, Whisper (word timestamps) peut donner des timings exacts.
- **Son** : Claude ne peut pas écouter ; tout est vérifié par mesure. Donne ton avis sur le volume de la musique et des bruitages de l'épisode 01, et Claude ajustera le `GAIN` dans `song.js`.
- **Recommandations déjà données** :
  - Pour 3 Secrets et Dossiers Mystères : garder MPT pour le script et la voix, refaire le montage dans Remotion avec des sous-titres mot à mot, un hook animé et un habillage aux couleurs du compte.
  - Pour Dossiers Mystères en plus : motion-reel pour 2 ou 3 plans « preuves » par vidéo.
- **Perplexity** : il existe un MCP officiel (`@perplexity-ai/mcp-server`). Il demande une clé API et n'est pas installé.
- **Agent Browser** (vercel-labs) était installé dans l'environnement cloud. En local, il s'installe avec `npm i -g agent-browser`.
- **Épisodes suivants possibles** : pourquoi les chats ronronnent, pourquoi la mer est salée, pourquoi on a la chair de poule, pourquoi les oignons font pleurer…
