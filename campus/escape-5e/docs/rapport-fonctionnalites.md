# Rapport de livraison — fonctionnalités réellement implémentées

Version 1.0.0 du scénario « Mission Noël – Le mystère de l'étoile brisée » (Mathématiques 5e), moteur Sakura Escape.

## 1. Référentiel pédagogique (livrets 5e joints)

| Chapitre | Contenu du livret repris dans le jeu |
|---|---|
| N1 | priorités (sans/avec parenthèses, crochets, même priorité de gauche à droite), vocabulaire et traduction (« opération effectuée en dernier »), distributivité pour le calcul astucieux (k × (a ± b)) |
| G1 | symétrie axiale (pliage, médiatrice) et centrale (demi-tour, O milieu de [AA′]) ; méthode demi-droite + compas ; niveaux 1 à 4 du livret |
| N2 | produire une expression, conventions de simplification, carré/cube, 0 et 1, carrés parfaits de 0² à 12², substitution, tester une égalité (membres calculés séparément, phrase de conclusion) |
| G2 | prisme droit et cylindre de révolution, perspective cavalière, patrons (rectangle 2πr × h, disques de part et d'autre) — **aucune formule de volume** |
| N3 | égalité de quotients, comparaison, addition/soustraction (même dénominateur, dénominateurs différents) — **aucune multiplication/division de fractions** |
| G3 | inégalité triangulaire (3 cas), médiatrice et propriété caractéristique, cercle circonscrit, hauteurs (dont extérieure), médianes, centre de gravité |
| D1 | reconnaître, propriétés additive/multiplicative, coefficient, passage à l'unité — toutes méthodes correctes acceptées |
| Automatismes | thèmes de la dernière page du livret 2 : périmètres, divisibilité par 2/3/5/9/10, lecture et écriture décimale de fractions, comparaison/addition, fraction et 1 %/10 %/50 % d'une quantité, plus carrés parfaits et calcul mental |

## 2. Implémenté et testé

**Monde 3D** : village compact (rayon ≈ 40 unités, traversée < 30 s à la course), place de l'Étoile (grand sapin, étoile brisée puis restaurée, horloge affichant le chronomètre, fontaine gelée, panneaux, Cannelle), 7 bâtiments identifiables avec 3 états (en panne / mission en cours / restauré : couleurs, fenêtres, lumière, fumée, marqueur), hangar verrouillé jusqu'aux cristaux obligatoires, quartiers décorés (engrenages, traces d'explosion, sculptures de glace, cadeaux géométriques, maisons en pain d'épices, enclos et rennes, ruisseau et pont), forêt instanciée, neige, lanternes oscillantes, guirlandes (après N2), empreintes, ciel évolutif de l'heure bleue vers la nuit étoilée avec aurores (jamais trop sombre).

**Attractions (désactivables)** : patinoire au déplacement glissant avec patineurs, petit train qui tourne autour du village (montée à une gare, descente à la gare choisie), grande roue arrêtée puis remise en marche après N1 avec vue panoramique.

**Personnages** : lutins chibi modulaires humains (oreilles pointues, 6 teintes de peau, 6 coiffures qui n'entourent jamais le visage, 8 couleurs de cheveux) ou animaux (shiba, panda roux, lapin, chat, ours polaire, panda), 5 couleurs d'yeux, 4 expressions, 7 tenues de lutin, bonnet de Noël, chapeau de lutin, couronne de houx ou cache-oreilles, écharpes, lunettes ; 10 lutins prêts à jouer (avec portrait) et tirage aléatoire ; les PNJ utilisent le même système (Biscotte le shiba, Praline le panda roux, Ruban le lapin, Cristaline l'ours polaire, Pistache le chat…) ; 4 compagnons aux capacités identiques (suivi, vitesse adaptée, assis puis endormi à l'arrêt, célébration, repositionnement s'il est bloqué, signale les zones secrètes, donne les indices) ; 4 accessoires cosmétiques à débloquer ; PNJ responsables fixes près de leur bâtiment, se tournent vers le joueur et saluent.

**Commandes** : ZQSD/WASD/flèches (détection physique, valable en AZERTY et QWERTY), clic ou toucher au sol avec contournement des obstacles (A*), Maj, Espace, E, I, M, J, H, Échap, caméra souris/tactile/molette/pincement, recentrage automatique désactivable, caméra qui évite les murs, joystick virtuel, boutons course/saut/interaction, gestes (salut, danse, câlin au compagnon, boule de neige, ange dans la neige, clochettes). Les commandes du personnage sont suspendues pendant les saisies.

**Missions** : N1, G1, N2, G2, N3, D1 complètes (3 énigmes chacune, D1 une énigme à plusieurs commandes) + bonus ; G3 facultative par défaut avec 6 défis activables un par un. **Intérieurs 3D visitables** (vue maison de poupée, les murs côté caméra s'effacent) : en panne, pénombre bleutée, machines arrêtées, un lutin affolé qui court en rond (« on est en retard ! ») ; une fois la mission réussie, la lumière se rallume sous les yeux du joueur et les lutins se mettent au travail selon le lieu (chaîne de jouets et petit train, vitraux illuminés, fioles qui bouillonnent, cadeaux emballés et empilés, chocolat remué et fontaine, pâte pétrie et biscuits enfournés dans le four rougeoyant, rennes nourris). 5 à 8 objets par salle (énigmes, documents, objets narratifs) avec étiquettes, et une vue « liste des objets » accessible au clavier ; progression conservée en sortant ; indices narratifs donnés automatiquement en fin de mission ; chaîne objet → combinaison → accès (engrenage + clé → générateur).

**20 mécaniques réutilisables** : machine à priorités, traduction par tuiles + cadenas, assemblage d'étapes, reconnaissance de symétrie, vitraux, sceau (quadrillage ou fond blanc avec instruments), guirlande, simplification, test d'égalité avec balance, défis rapides, visionneuse de solides avec sélection des bases, choix de patron avec pliage 3D réel (prisme et cylindre), emballage sur mesure, perspective cavalière, tablettes équivalentes, rangement, calcul de fractions guidé, recette/balance, charpente triangulaire, tableau de construction G3.

**Validation** : jamais de comparaison de chaînes naïve ni d'`eval` ; rationnels exacts ; équivalence algébrique ; forme simplifiée distinguée de la justesse ; structure des traductions ; tolérance explicite (approximation au dixième de 2πr) ; constructions vérifiées géométriquement.

**Aide** : 4 niveaux d'indices par énigme via le compagnon (plafond réglable) ; après 3 validations fausses consécutives, bouton de validation bloqué 5 s (réglable) sans aucune autre pénalité ; seules les validations explicites comptent ; tentatives et indices enregistrés.

**Énigme finale** (générée à partir des missions activées) : relecture des indices, chronologie (tout ordre cohérent accepté), identification du rôle involontaire d'Étincelle, rangement des cristaux selon leurs nombres (fractions et décimaux, ordre unique), activation du traîneau, cinématique passable (décollage, survol, confettis), dénouement bienveillant, bilan.

**Outils pédagogiques** : carnet élève et corrigé générés depuis la **même instance** que le jeu, dans la charte du site élèves (rose pastel, titre en Style Script) : 2 pages en profil standard, 3 au maximum avec G3 (vérifié sur 36 combinaisons profils × graines), uniquement des cases à compléter, cases à cocher et petits tableaux, vitrail et sceau imprimés sur quadrillage, bilan d'auto-évaluation en une ligne par mission ; graine commune par défaut, variantes par équipe en option ; mode professeur (profil, missions, obligation, sous-compétences G3, graine, chronomètre, indices, temporisation, attractions, test de chaque mission, solutions, vérification automatique des données, déblocage exceptionnel noté au bilan, export/import JSON validé par schéma, lien et code élève, réinitialisation, import de plusieurs bilans → récapitulatif de classe) ; chronomètre non bloquant (fin de séance : continuer, indices complets ou bilan) ; bilan lisible, imprimable, CSV, JSON, sans classement, distinguant réussite autonome et réussite avec aide.

**Technique** : fichier unique déployable (≈ 880 Ko), chemins relatifs, aucune ressource distante, sauvegarde locale versionnée avec copie de secours et migration, trois niveaux graphiques + détection, résolution adaptative, instanciation et matériaux partagés, gestion de la perte du contexte WebGL (sauvegarde + reprise), mode pédagogique 2D de secours, son désactivé par défaut (synthétisé, original), texte agrandi, animations réduites, alternatives au glisser-déposer partout, symboles en plus des couleurs dans les vitraux.

## 3. Limitations (à connaître avant la séance)

- **Animations des personnages** : procédurales sur des modèles en primitives (pas de squelette ni de modèles 3D artistiques).
- **Bonus non développés** : chorégraphies symétriques sur la patinoire, axes obliques (papillon), coffre du vocabulaire, bonus N1/N3/D1 dédiés (le calcul mental et la lecture de fractions sont couverts par les automatismes cachés).
- **Mode professeur** : le niveau de difficulté et le nombre d'exercices se règlent via le profil de durée (pas de réglage séparé) ; seul le scénario 5e est sélectionnable ; ce n'est pas une authentification sécurisée.
- **PDF** : le carnet et le corrigé passent par la fenêtre d'impression du navigateur (« Enregistrer au format PDF »), pas par un fichier PDF généré directement. Deux PDF d'exemple (graine « classe-noel », profil standard) sont fournis.
- **Police mathématique** : pas de police dédiée embarquée ; les expressions utilisent Cambria Math / STIX / Times du système.
- **Aperçu Claude** : dans l'aperçu hébergé sur claude.ai, l'impression, les téléchargements (exports) et les liens `#cfg=` sont bloqués par le cadre d'affichage ; ils fonctionnent sur votre site ou en local.
- **4e et NSI** : seulement l'architecture d'extension, deux exemples techniques minimaux (relatifs ; prédiction de sortie Python) et des configurations d'exemple. Le référentiel 4e n'a pas été inventé.

## 4. Tests

**Exécutés automatiquement (`npm test`, 24 tests, tous réussis)** : calculs et priorités (exemples du cahier des charges et du livret), traductions, distributivité, expressions équivalentes et simplifiées, fractions exactes, tests d'égalité vrais/faux, transformations, triangles constructibles, proportionnalité, dimensions des patrons, géométrie des constructions, cohérence de 1 200 variantes générées (3 profils × 400 graines), absence de notions non étudiées, reproductibilité, variantes par équipe, missions désactivées, sous-compétences G3, unicité de la solution finale, correspondance jeu/carnet/corrigé, validation des configurations, migration de sauvegarde, construction d'un scénario 4e minimal.

**Exécutés dans Chrome sans écran (rendu logiciel SwiftShader)** : 1366 × 768 (création, village, ouverture des 7 salles et des 25 énigmes sans erreur, résolution réelle par l'interface de N1-1, N1-2, N1-3 avec combinaison d'objets, N2-2 avec rejet d'une forme non simplifiée, N3-3, temporisation de 5 s après 3 erreurs, finale complète, cinématique, bilan) ; iPad émulé 1024 × 768 tactile (joystick, sceau niveaux 1 et 2 construits au doigt, patrons et pliage 3D) ; mode 2D de secours ; génération des PDF.

**Restant à faire sur matériel physique** : Safari sur iPad réel, Firefox, Edge, clavier AZERTY physique, ordinateurs du collège (fluidité réelle : l'objectif de 30 images/s n'a pas pu être mesuré en rendu logiciel), son sur haut-parleurs, orientation portrait/paysage, impression papier réelle du carnet.
