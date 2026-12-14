# Contexte du projet (lu automatiquement par Claude Code)

L'utilisateur parle **français** : répondre en français, simplement, sans jargon. Il crée des comptes TikTok / YouTube Shorts de vidéos courtes et veut que Claude s'occupe de la production (script, montage, animation, musique, sous-titres).
Il a démarré dans une session Claude Code **cloud**, puis passé en **local** sur son PC Windows (`DESKTOP-NDHFV9N`), pour avoir accès à MoneyPrinterTurbo et au Bureau. Voir `REPRISE.md` pour l'historique complet.

## Les comptes

| Compte | Style | Outil de montage conseillé | État |
|---|---|---|---|
| **3 Secrets** | culture générale, 3 faits, couleur cyan | MoneyPrinterTurbo + Remotion | vidéo test faite (`videos-test/1-…`) |
| **Dossiers Mystères** | affaires non résolues, rouge/noir | MoneyPrinterTurbo + Remotion (+ motion-reel pour les « preuves ») | vidéo test faite (`videos-test/2-…`) |
| **Le Petit Pourquoi** (@lepetitpourquoi) | questions « Pourquoi… ? » en science, dessin animé fait main, 1 min, 9:16 | animation-studio | **épisode 01 fini**, épisode 02 script prêt |

Sur le Bureau du PC, il y a déjà des dossiers « 3secrets video » et « Dossiers Mystères video ». Il faut créer « Le Petit Pourquoi » pour y déposer les vidéos finies.

## Le Petit Pourquoi : la recette (à suivre pour chaque épisode)

- **Identité** : `le-petit-pourquoi/identite-chaine.md` (nom, bios, palette : corail #FF7A59, ciel #5FB7EC→#BFE6FA, jaune #FFD25A, encre #2A2230), avatar `le-petit-pourquoi/photo-de-profil.png`. La mascotte est un « ? » corail dont le point est le visage. Son code de dessin est la fonction `mascot()` dans `le-petit-pourquoi/projets/01_pourquoi_ciel-bleu/film.js`.
- **Voix** : **uniquement** MoneyPrinterTurbo, fournisseur ElevenLabs, voix **« Antoine – Clear French Explainer »** (voice_id `RINb2PsSYGXD07PG6mx3`), modèle `eleven_v3`. Le script peut contenir des balises v3 en anglais (`[curious]`, `[excited]`, `[surprised]`, `[calm]`, `[playful]`, `[cheerful]`, `[whispers]`, `[laughs]`). Elles ne sont pas prononcées.
- **Tout le reste est fait par Claude** avec le skill **animation-studio** : dessin, animation, mascotte qui parle (bouche calée sur la voix), sous-titres mot par mot (mot en cours en jaune), musique synthétisée baissée sous la voix, bruitages sur les mots clés, son à −14 LUFS.
- **Durée** : environ 60 s. Script d'environ 165 à 180 mots. Si la voix est trop longue : raccourcir les pauses, puis `atempo` ≤ 1,1.
- **Pipeline voix** : `le-petit-pourquoi/outils/voix_pipeline.py` (étapes `voix` → `serrer` → `timing`, qui produit `ep.js`). Les timings mot par mot sont **estimés** à partir des silences. Pour des timings exacts en local : Whisper (word timestamps), ou activer la permission « forced alignment » sur la clé ElevenLabs.
- **Projet animation-studio de l'épisode 01** : `le-petit-pourquoi/projets/01_pourquoi_ciel-bleu/`. C'est le modèle à copier pour les épisodes suivants (`score.js` = moments clés repris des timings de la voix, `song.js` = musique + bruitages + voix + duck + master, `film.js` = scènes `Shots.film` + mascotte + sous-titres, `index.html` charge `ep.js` avant `score.js`).
- **Livraison** : `le-petit-pourquoi/videos/NN_pourquoi_<sujet>.mp4`, mettre à jour `le-petit-pourquoi/videos/README.md`, et copier dans le dossier du Bureau « Le Petit Pourquoi ».
- Scripts des épisodes : `le-petit-pourquoi/scripts/`.
- Faits scientifiques : exacts, et prudents quand c'est une hypothèse (« une des pistes »).

## Commandes animation-studio (depuis le dossier du projet)

```
node song.js                                   # musique + voix -> out/music.wav (−14 LUFS)
node engine/render.js sheet 0 62.5 30 6        # planche de 30 images à vérifier
node engine/render.js stills 23.2              # images précises
node engine/render.js video                    # rendu complet (long, à lancer en arrière-plan)
node engine/render.js mux                      # -> out/<dossier>.mp4
node engine/render.js check                    # loudness + planche
node engine/render.js verify --allow-unclear   # synchro image/son aux marqueurs
```

animation-studio est officiellement prévu pour macOS et Linux. Sous Windows, s'il y a un souci, utiliser **WSL (Ubuntu)** avec Node 22+, ffmpeg et Chromium. Le wrapper Chrome `--no-sandbox` n'était nécessaire que dans le cloud (exécution en root).

## Règles

- **Ne jamais écrire une clé API dans un fichier du dépôt ni la demander dans le chat.** La clé ElevenLabs se met dans `config.toml` de MoneyPrinterTurbo (sur le PC, hors dépôt) ou dans la variable d'environnement `ELEVENLABS_API_KEY`. Elle a les permissions TTS + Voices (lecture), mais pas « forced alignment ».
- Forfait ElevenLabs : environ 30 000 caractères par mois. Un épisode consomme environ 1 100 caractères, avec les balises.
- Demander avant tout commit ou push. Branche de travail : `claude/dreamy-thompson-v3tx0o`. Pas de pull request sans demande.
- Ne pas recréer de vidéo copiant un jeu, un film ou une marque existants.
- Signaler honnêtement que l'audio est vérifié par mesure (Claude ne peut pas écouter).
