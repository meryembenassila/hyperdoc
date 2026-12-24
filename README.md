# Hyperdoc de Meryem BEN ASSILA

Un site d'une page : un cercle central, et 7 éléments qui tournent autour. Aucune installation n'est nécessaire.

## Remplacer un fichier

Garde les mêmes noms. Si un fichier manque, le site affiche « coming soon ».

| Fichier | Emplacement |
| --- | --- |
| CV en anglais | `documents/Meryem_BEN_ASSILA_Resume.pdf` |
| Vidéo : mon CV en une minute | `videos/cv.mp4` |
| Vidéo : pitch d'un projet | `videos/project.mp4` |
| Vidéo : présentation du Hyperdoc | `videos/hyperdoc.mp4` |

Les fichiers `.jpg` du dossier `videos` sont les images affichées avant la lecture.
GitHub refuse les fichiers de plus de 25 Mo envoyés depuis le navigateur. Les vidéos doivent être en H.264
(le format HEVC des téléphones ne marche pas dans tous les navigateurs).

## Mettre en ligne avec GitHub Pages

1. Sur https://github.com/new, crée un dépôt public nommé `hyperdoc`.
2. Clique sur « uploading an existing file » et glisse tout le contenu de ce dossier, pas le dossier lui-même.
3. Clique sur « Commit changes ».
4. Dans Settings > Pages, choisis « Deploy from a branch », puis la branche `main` et `/ (root)`, et enregistre.

Le site sera en ligne à l'adresse https://meryembenassila.github.io/hyperdoc/

## Modifier

- `data.js` : les 7 éléments, leur ordre, leurs textes et leurs liens
- `index.html` : la candidature, dans `<template id="application">`
- `style.css` : les couleurs, en haut du fichier
- `portfolio/` : la version construite du portfolio
