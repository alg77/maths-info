# Installation et déploiement

## Version compilée (recommandé)

`dist/index.html` est un **fichier unique** (~880 Ko, ~300 Ko compressé) qui contient tout : moteur 3D (three.js), code, styles, polices et sons. Il n'appelle aucun serveur.

- **Clé USB / poste élève** : double-cliquer sur `index.html`.
- **GitHub Pages** : copier `dist/index.html` dans le dépôt (par ex. `escape/noel-5e/index.html`), activer Pages. Les chemins sont relatifs : un sous-répertoire fonctionne.
- **Site pédagogique / ENT** : déposer le fichier tel quel. Pour l'intégrer dans une page existante : `<iframe src="escape/noel-5e/index.html" style="width:100%;height:85vh;border:0" allow="fullscreen"></iframe>`.

## Données

- La partie est enregistrée dans le `localStorage` du navigateur (clé `sakura-escape:christmas-maths-5e:save`, avec une copie de secours).
- Format versionné (`saveVersion`), migrations automatiques ; une copie corrompue est ignorée au profit de la copie de secours.
- Aucune donnée personnelle obligatoire (pseudonyme libre). Aucune synchronisation entre appareils : chaque appareil garde sa partie.

## Lien et code de configuration

L'Espace professeur génère un lien `index.html#cfg=…` (configuration encodée) et le même code à saisir sur l'écran d'accueil. Le lien ne contient aucune solution, mais la configuration n'est pas chiffrée : le mode professeur local **n'est pas une authentification sécurisée**.

## Reconstruire

```bash
npm install
npm run build   # dist/index.html
npm test
```
Node 18+ requis pour le développement uniquement.

## Navigateurs

Chrome, Edge, Firefox récents ; Safari iPadOS 15+. WebGL 1 ou 2 requis pour la 3D ; sinon le **mode pédagogique 2D de secours** donne accès à toutes les énigmes (bouton sur l'écran d'accueil, ou bascule automatique).
