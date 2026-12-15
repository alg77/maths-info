# Notes techniques et rapport de recette · V4

## Structure

Le projet reprend les modules de la V3. Les sources communes incluent le village, les intérieurs, les interactions, le carnet, l’état de partie et le bilan. Les données propres aux trois nouvelles aventures sont dans scenarios/catalog.js. Le générateur initial de 5e est dans scenarios/noel.js. Le moteur de campagne valide les manifestes, recense les missions requises et suit les étapes. Chaque fichier HTML contient les ressources nécessaires au niveau choisi. Les banques JSON sont des exports pour la consultation et les tests. Les fichiers de séance JSON sont importables par l’enseignant.

Le monde jouable s’étend entre −48 et 48 en x et −54 et 54 en z. Le plan du campus de référence imagine-campus (7), dans src/layout.js, indique −33 à 49 et −31 à 72. Cette comparaison porte sur les coordonnées, avec des décors et une densité différents. Les bâtiments périphériques se masquent à distance. Le village garde son horloge propre, suspendue pendant les intérieurs. Les déplacements rapides et la caméra du train réutilisent les lieux du plan.

## Géométrie

La matrice inverse de l’élément SVG convertit les coordonnées de l’écran dans la figure. Les validations utilisent une tolérance de 0,12 carreau par défaut. La médiane demande la proximité de [BC], l’égalité des distances à 0,24 près, la proximité du milieu calculé et la connexion de A à M. Le validateur sait aussi traiter une droite lorsque le sujet l’autorise. L’outil de déplacement modifie les extrémités liées. Un glissement ne compte pas comme un essai. Les données des missions sont partagées entre le jeu et les carnets. Le carnet de 5e sélectionne des traces essentielles quand la banque dépasse la place disponible.

## Exécution et limites

- Le fichier src/execution.js crée un Worker pour chaque essai. Les données embarquées sont décodées à la première utilisation du type de moteur demandé, puis à chaque nouvel essai. Les navigateurs lisent les octets inclus dans la page NSI à l’ouverture. Aucun moteur de code n’est incorporé aux pages de maths. Skulpt en mode Python 3 fournit un sous-ensemble de Python, avec sortie texte et sans bibliothèque générale. La limite interne est de 1,7 s environ. Un délai externe de 4,5 s couvre aussi le démarrage du Worker. Une nouvelle exécution repart de zéro.
- L’instrumentation entoure la création et les appels dans le deuxième éditeur. Les instantanés conservent les attributs utiles dans l’ordre de création. Le lecteur de src/stage.js tire les variations de PV des valeurs observées. Les opérations invisibles de validation utilisent des objets distincts. La visualisation se limite à 120 événements, à huit gardiens visibles et aux attributs du contrat demandé. Les états successifs se rejouent après calcul. Les appels écrits directement dans la zone de définition peuvent précéder l’instrumentation. Les entrées incorrectes ne sont pas rectifiées par la scène.
- Les variantes d’implémentation sont admises dans les limites du contrat. Pour les structures, self.data est une liste avec les entrées à droite. La validation automatique porte sur le comportement. Elle ne prouve ni le choix d’un algorithme précis ni sa complexité. Les justifications restent à lire sur papier. Le robot pâtissier contrôle l’état final et les préconditions de chaque action.
- SQLite s’exécute par sql.js en mémoire. La base est recréée avant chaque essai avec les clés et relations de cinq tables fictives. Les résultats sont comparés par valeurs et par colonnes, avec multiplicité, sans tenir compte des alias. L’ordre intervient pour le stock critique. SELECT et WITH sont prévus. La table affichée est limitée à 50 lignes et 12 colonnes. Les tests portent sur un jeu de données fixe.
- Les appels réseau sont limités par la politique de contenu. L’aperçu HTML est filtré et placé dans une iframe sandbox sans scripts. Les Workers isolent l’interface et peuvent être terminés. Il ne s’agit pas d’une infrastructure d’exécution de code hostile. Il n’existe pas de quota matériel strict de mémoire par programme. Ne pas utiliser de données confidentielles. Une politique de navigateur ou d’hébergement qui bloque les scripts intégrés, les URL Blob ou la compilation dynamique peut empêcher les ateliers.
- Les ateliers physiques et le vol partagent des décors entre niveaux. Les scènes détaillées de programmation s’ouvrent à l’établi. L’arène Python et le tournoi récréatif sont distincts. Les boîtes de pâtisserie ne forment pas une chaîne persistante reliant chaque atelier. Les arbres utilisent un exercice de parcours et les réseaux un défi de logique. Les défis communs, les ensembles de créatures et les décorations constituent une première banque extensible.

## Mesures

Chromium 158 sous Linux avec SwiftShader, 1 366 × 768, après environ 3,3 s d’échauffement. Le script tests/perf.py mesure le village pendant environ 12,5 s, puis la carte et le menu pendant 5,5 s chacun. Les mesures de la V3 et du premier prototype sont historiques. Les machines virtuelles et les résolutions internes peuvent différer.

| État | Images/s | Moyenne en ms | 95e centile en ms | Appels par image | Triangles par image |
|---|---:|---:|---:|---:|---:|
| Ancien prototype | 14,59 | 68,6 | 91,3 | 264 | 118 853 |
| V3 | 26,52 | 37,7 | 44,0 | 127 | 65 440 |
| V4 avant agrandissement | 27,05 | 37,0 | 50,4 | 127 | 65 453 |
| V4 campus initial | 24,52 | 40,8 | 48,1 | 138 | 90 096 |
| V4 livrée | 26,61 | 37,6 | 49,1 | 132 | 86 248 |

La résolution interne scolaire a été ramenée de 1 065 × 599 à 997 × 560 et la distance d’affichage des quartiers ajustée. Le village final affiche une cadence voisine de la V3, avec un 95e centile plus élevé. Le test ne démontre pas un gain généralisé sur le matériel scolaire. Le compteur concerne le rendu principal de Three.js. Le lecteur NSI et les bornes ont leur propre cycle, arrêté à la fermeture.

## Vérifications

Les journaux sont conservés dans le sous-dossier tests de docs. Relancer les scripts Python depuis la racine. Le script de mesure prend les arguments dist/index.html et un chemin JSON.

- 18 tests Node, dont les 127 sous-ensembles non vides de missions, la correspondance documentaire, les milieux à demi-coordonnées et les réponses signées.
- Parcours de 5e à quatre joueurs, sept ateliers en 3D, énigme finale et exports. Parcours Standard, Express et Complet également testés en 2D.
- Saisies à la souris et contacts simulés sur écrans 1 024 × 768 et 820 × 1 180. Déplacement de M, zoom et validation. Pas d’essai sur Safari iPad ni sur PC de l’établissement.
- 41 allers-retours, 32 aperçus professeur, vérification de la reprise, masquage d’onglet simulé, 17 écouteurs mesurés au début et à la fin. Une boucle principale active en jeu, zéro devant la carte ou en pause. Le contrôle court d’inactivité a duré 12 s. Ces essais ne peuvent exclure toute fuite sur une journée.
- Test des sept salles périphériques, quatre bornes, panier du marché, trois manches du tournoi, déplacement interdit et solution de Hanoï, fabrication et récupération, train, tenue et compagnon.
- Les trois nouveaux parcours ont été testés en activant tous les chapitres. Les essais incluent une attaque sur soi par erreur, un soin excessif, l’arrêt manuel et automatique, les structures vides, les déplacements interdits, les résultats SQL incorrects et inversés, puis la validation et les exports.
- Les PDF ont été contrôlés sous Chromium sur les configurations distribuées et des sélections supplémentaires. Les tailles et marges dépendent du moteur d’impression. Le jeu reste utilisable après la finale.
