# Sakura Escape — Mission Noël : le mystère de l'étoile brisée

Moteur réutilisable d'escape games pédagogiques en 3D (navigateur) et première aventure : **Mathématiques 5e**.
Aucun compte, aucune installation, aucune clé d'API, aucun service payant, aucune ressource distante pendant la partie.

## Jouer tout de suite

- Ouvrir `dist/index.html` dans Chrome, Edge, Firefox ou Safari (fichier unique et autonome : JS, CSS, polices et sons intégrés).
- Ou déposer `dist/index.html` sur n'importe quel hébergement statique (GitHub Pages, ENT, site pédagogique), y compris dans un sous-répertoire.

## Séance type (55 min)

1. Le professeur ouvre **Espace professeur** (écran d'accueil), choisit le profil de durée, les missions, la graine de classe, puis imprime le **carnet élève** et le **corrigé** (fenêtre d'impression → « Enregistrer au format PDF »).
2. Il copie le **lien élève** (ou le code de configuration) et le donne à la classe.
3. Les élèves (seuls ou en binôme) créent leur avatar en moins d'une minute, suivent le tutoriel (2-3 min) et jouent.
4. En fin de séance : **Bilan** → export JSON/CSV ou impression. Le professeur importe les bilans JSON dans l'Espace professeur pour un récapitulatif local de la classe.

## Développement

```bash
npm install        # three, vite, vite-plugin-singlefile, polices Concert One / Open Sans (OFL)
npm run dev        # serveur de développement
npm test           # tests automatisés (node --test) : 24 tests, 1 200 variantes vérifiées
npm run build      # produit dist/index.html (fichier unique)
```

## Structure

| Dossier | Rôle |
|---|---|
| `src/core/` | PRNG déterministe, orchestrateur de partie (`app.js`) |
| `src/math/` | rationnels exacts, analyseur d'expressions (sans `eval`), calcul pas à pas, validateurs |
| `src/geometry/` | géométrie analytique, tableau de construction (règle, compas, équerre…) |
| `src/rendering/`, `src/world/` | village 3D, collisions, A*, caméra, attractions, cinématique |
| `src/player/`, `src/companions/` | avatar chibi modulaire, compagnons |
| `src/puzzles/` | coquille d'énigme (indices, temporisation) + 20 mécaniques réutilisables |
| `src/ui/`, `src/input/`, `src/audio/` | interface, clavier/souris/tactile, sons synthétisés |
| `src/storage/`, `src/teacher/`, `src/documents/` | sauvegarde versionnée, mode professeur, carnet/corrigé |
| `scenarios/christmas-maths-5e/` | manifeste + générateurs de l'aventure 5e |
| `scenarios/christmas-maths-4e/`, `…-nsi-premiere/`, `…-nsi-terminale/` | exemples d'extension et configurations |
| `tests/` | tests pédagogiques et fonctionnels |
| `docs/` | déploiement, création de scénarios, composants mathématiques, rapport, licences |

Voir `docs/` pour le détail, et `docs/rapport-fonctionnalites.md` pour la liste honnête de ce qui est fait, de ce qui ne l'est pas, et des tests restant à faire sur matériel physique.
