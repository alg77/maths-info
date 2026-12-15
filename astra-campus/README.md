# Sakura Escape · Campus de Noël V4

## Démarrer

Extraire l’archive en entier. Ouvrir dist/Jouer.html dans un navigateur moderne, puis choisir une aventure. Les quatre pages du jeu sont autonomes. Elles fonctionnent hors ligne sur les navigateurs qui autorisent les scripts locaux et les Web Workers créés à partir de Blob. Le sélecteur attend les quatre fichiers côte à côte.

Pour une mise en ligne, copier uniquement le contenu de dist sur un hébergement statique. La page Jouer.html propose les quatre aventures. La page index.html ouvre la 5e et propose le bouton Niveaux. Les liens 4e.html, 1re.html et Tle.html mènent directement aux autres aventures. Ne pas publier les corrigés ni les configurations de travail dans l’espace élèves. Sur tablette, préférer une URL HTTPS à l’aperçu de l’application Fichiers.

## Préparer une classe

1. Choisir le niveau et ouvrir Espace professeur. Cocher uniquement les chapitres étudiés. Pour la 5e, garder Collège et la graine SAKURA pour les PDF fournis. Le profil Standard propose davantage de questions. Les deux parcours incluent G3.
2. Choisir un effectif de 1 à 4 ou le laisser libre. La rotation proposée répartit les rôles. Pour une séance courte de Terminale, sélectionner « Séance courte · 55 min » puis appliquer. L’arène, la pile et la file sont alors les trois missions principales. La durée est une estimation à ajuster aux élèves.
3. Dans Affichage et performances, le verrouillage masque le choix du niveau. Le réglage des loisirs contrôle l’arcade et le tournoi. Le profil Scolaire réduit la résolution. L’accès 2D propose les mêmes missions principales avec des états textuels à la place des modèles 3D.
4. Appliquer et générer un carnet par élève, puis le corrigé séparé. Le repère SN imprimé doit coïncider avec celui du jeu. Après modification, régénérer les supports. Le repère seul ne charge pas la configuration. Utiliser « Lien ou code » pour transmettre la séance ou importer le JSON depuis le bon niveau.
5. Le nom de l’équipe peut être un pseudonyme. Le jeu conserve une partie par niveau, navigateur et origine. Éviter les postes partagés sans export. Une nouvelle partie remplace la précédente sur ce niveau. L’aperçu professeur n’écrase pas la sauvegarde. Les sauvegardes antérieures restent séparées.
6. Récupérer le bilan JSON de chaque équipe en fin de séance. Il inclut les sources et les appels libres. Le CSV résume les résultats. Le professeur peut regrouper les JSON du même niveau. L’évaluation individuelle repose sur les carnets et les échanges.

## Jouer

Déplacement par flèches, ZQSD, WASD ou joystick. Toucher une destination, glisser pour orienter la caméra, pincer pour zoomer. Maj permet de courir, E d’interagir et M de voyager. I ouvre le sac, J le journal et Échap le menu. Sur la carte, les boutons sous le plan doublent les repères. Dans une salle, utiliser Postes, l’étiquette de l’établi ou le bouton d’objectif. Les documents cachés se trouvent dans les rangements. Les lutins proposent des défis après réparation. Le hangar F attend tous les cristaux actifs. La fin libère le village.

Dans G3, placer le point nommé puis relier les deux extrémités en mode Segments. Le mode Demi-carreaux convient à la médiane de la séance Collège. Avec Déplacer, toucher le point puis sa nouvelle position ou le faire glisser. Le mode Libre supprime l’aimantation. Sur segment projette à proximité d’un côté. Les flèches et Entrée permettent de placer un point au clavier. Maj affine le déplacement du curseur. L’outil Milieu se déverrouille dans les options G3.

## Ateliers et périphérie

- A propose quatre jeux originaux. Utiliser les flèches, Espace ou les commandes tactiles. Le jeu des paires fonctionne aussi par tabulation et Entrée.
- B réunit trois manches de duel à motifs cycliques. L’arène de programmation de Terminale est en N1.
- L permet de fabriquer six objets après une réparation. Rester dans la salle avec l’imprimante de gauche visible. La fabrication dure huit secondes de simulation. Rouvrir l’établi pour récupérer la broche. En 4e, G2 lance la commande d’étoile.
- P propose Hanoï manuel avec deux à cinq cadeaux, Q six énigmes originales, M un achat sous contraintes et V les objets débloqués. Sélectionner à nouveau un accessoire pour le retirer.
- Les gares R2, E, S et W forment une boucle. La commande de sortie rejoint la gare la plus proche. La grande roue nécessite une première réparation.

## Programmer

Écrire la classe dans le premier éditeur, puis les créations et appels de méthodes dans le second. Conserver les noms et conventions indiqués. Avec les piles et les files, les boutons d’entrée et de sortie complètent les appels à la variable cadeaux. Les contrôles de lecture rejouent les états enregistrés. La validation repose sur d’autres instances de test. Pour Hanoï, les tests vérifient les mouvements et le minimum théorique pour 1 à 5 cadeaux. Vérifier la récursivité sur le code rendu.

Exécuter ou Ctrl + Entrée lance un environnement neuf. Arrêter interrompt le calcul. Réinitialiser rétablit le texte de départ. Sur erreur, modifier puis réexécuter. Après réussite, utiliser Valider la mission. Les simulations Python visent les constructions du cours. Les imports, les entrées interactives et l’accès aux fichiers ne font pas partie des exercices. Le catalogue accepte seulement h1, ul, li et style. Le volet SQL présente le schéma et toutes les données fictives. Les exercices visent des requêtes en lecture.

## Reconstruire et contrôler

Avec Node.js 22 ou plus récent et npm, lancer npm ci, npm run build puis npm test depuis la racine. Les dépendances de compilation sont épinglées dans package-lock.json. Elles ne sont nécessaires qu’à la reconstruction. Pour les tests navigateur, installer Playwright Python, Chromium et PyMuPDF. Définir CHROME si le navigateur n’est pas celui de Playwright. Exécuter les scripts depuis la racine du projet. Les PDF sont générés par tests/print.py, tests/carnets.py et tests/court.py. Les licences tierces se trouvent dans licences. Le guide et les mesures de cette livraison sont dans docs.

L’outil est destiné au travail accompagné. Les paramètres de classe, tests et solutions se trouvent côté client. Le verrouillage est un réglage d’interface. Les tests ne constituent pas une protection contre la triche.
