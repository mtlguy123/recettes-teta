# Les recettes de Teta

Les cahiers de recettes de Teta Hend, transcrits page par page pour la famille.

## Corriger une recette

Chaque recette vit dans `data/transcripts/*.json`, recopiée **telle qu'elle l'a écrite**.
Conventions : `{mot}` = mot réécrit à la place d'une marque de répétition (〃) ; `[?]` = lecture incertaine.
Les règles complètes sont dans `data/TRANSCRIPTION_RULES.md`.

Après une correction :

```
python tools/build_data.py "<dossier contenant les PDF Recettes Hend-1..4.pdf>"
```

Le script régénère `src/data/recipes.json` et les titres manuscrits (`public/titres/`).
La version en étapes (ponctuation, regroupement et petites fautes évidentes, chacune listée dans « corrections ») est dans `data/steps.json` ; le script vérifie mot à mot qu'il n'y a rien d'autre de changé. Son texte exact reste intact dans `data/transcripts/`.
Les photos d'illustration (Wikimedia Commons, avec crédit et licence) sont listées dans `data/photos.json`.

## Lancer le site en local

```
npm install
npm run dev
```

## Publication

Chaque envoi sur la branche `main` publie le site sur GitHub Pages (`.github/workflows/deploy.yml`).
Dans les réglages du dépôt : *Settings → Pages → Source : GitHub Actions*.
