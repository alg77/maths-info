// Composants interactifs, un par type d'étape. Chacun reçoit { etape, reponse, changer, fige } et retourne { noeud, montrer(details) }.
// Il ne connaît ni la correction, ni la sauvegarde : il signale un choix par changer(reponse) et affiche les retours qu'on lui donne.
import { trier } from './trier.js';
import { surligner } from './surligner.js';
import { choisir } from './choisir.js';
export const COMPOSANTS = { trier, surligner, choisir };
