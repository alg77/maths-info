# Sakura Dressing 🌸

Assistant vestimentaire personnel : PWA 100 % locale (IndexedDB), sans framework, sans étape de build, sans dépendance d'exécution. Hébergeable tel quel sur GitHub Pages.

## Lancer en local

```bash
python3 -m http.server 8080   # puis http://localhost:8080
```

Les modules ES ne fonctionnent pas en `file://` : il faut un petit serveur. Le service worker ne s'active qu'en HTTPS (GitHub Pages), pas en local, pour éviter les caches gênants pendant le développement.

## Tests

```bash
npm test            # tests unitaires (node --test), aucune installation requise
npm i && npm run test:e2e   # parcours lot 1 + lot 2 dans Chrome (Playwright), serveur lancé sur :8080
```

## Déploiement GitHub Pages

1. Pousser le dossier tel quel (le dépôt ne contient **aucune donnée personnelle** : tout est dans le navigateur).
2. Settings → Pages → branche `main`, dossier `/ (root)`.
3. À chaque publication : incrémenter `APP_VERSION` (`js/version.js`), `CACHE` (`sw.js`) et `version` (`package.json`) — un test vérifie la cohérence.

## Architecture

```
index.html, manifest.webmanifest, sw.js
css/       tokens.css (palette, thèmes clair/sombre) · app.css (composants)
js/
  main.js          démarrage, navigation, routes
  core/            dom (h()), router (#/…), events, icons
  domain/          logique métier PURE, testée sous Node : schema, item, wish, search, stats
  data/            db (IndexedDB + migrations), migrations, repo (seule porte vers les données), backup-store
  services/        zip, csv, backup (format), images (compression locale), weather (Open-Meteo)
  seed/            données de démonstration (tag « démo »)
  ui/              components/ui.js, actions.js, theme.js, views/*
tests/             *.test.js (unitaires) · e2e/smoke.mjs
```

Règles : l'interface ne parle qu'à `data/repo.js` ; `domain/` ne touche jamais au DOM ni à IndexedDB ; toute évolution du schéma passe par une **nouvelle** entrée dans `SCHEMA_MIGRATIONS` (structure) et `RECORD_MIGRATIONS` (données).

## Données et vie privée

- Photos stockées en Blobs dans IndexedDB (compressées à 1600 px + miniature 480 px), jamais dans `localStorage`.
- Sauvegarde ZIP complète (manifest + data.json + photos) depuis Réglages. À ranger dans un espace privé, jamais dans un dépôt public.
- Seul appel réseau : Open-Meteo (coordonnées de la ville choisie), sans clé API.

## Convention de nommage des photos

`<marque>_<type>_<modèle>_<couleur>.<ext>` — ex. `sézane_jupe_peter_taupe.png`. Espaces d'un champ → tirets (`bois-de-rose`). À l'import (formulaire, import multiple, ZIP), la fiche est pré-remplie ; un nom non conforme (`IMG_1234.jpg`) ne pré-remplit rien. L'export lisible du dressing utilise la même convention.

## État d'avancement

- Lot 1 (MVP) : livré (v0.1.0).
- Lot 2 (tenues, mannequin, détourage, journal OOTD, calendrier, export lisible) : livré (v0.2.0). Base IndexedDB v2 (magasins `outfits`, `looks`, `days`).
- Suite : lot 3 (assistant, emploi du temps A/B, retours thermiques).
