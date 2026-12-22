// Composants interactifs, un par type d'étape. Chacun reçoit { etape, reponse, changer, fige } et retourne { noeud, montrer(details) }.
// Il ne connaît ni la correction, ni la sauvegarde : il signale un choix par changer(reponse) et affiche les retours qu'on lui donne.
import { trier } from './trier.js';
import { surligner } from './surligner.js';
import { choisir } from './choisir.js';
import { cesar } from './cesar.js';
import { frequences } from './frequences.js';
import { octet } from './octet.js';
import { texte } from './texte.js';
import { carteReseau } from './carte-reseau.js';
import { chronologie } from './chronologie.js';
import { classer } from './classer.js';
import { prioriser } from './prioriser.js';
import { inspecter } from './inspecter.js';
import { routage } from './routage.js';
import { saisie } from './saisie.js';
import { substituer } from './substituer.js';
import { source } from './source.js';
import { calques } from './calques.js';
export const COMPOSANTS = { trier, surligner, choisir, cesar, frequences, octet, texte, 'carte-reseau': carteReseau, chronologie, classer, prioriser, inspecter, routage, saisie, substituer, source, calques };
