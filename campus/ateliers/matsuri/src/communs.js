// Le modèle mathématique et les motifs sont des modules partagés avec le campus 3D.
// Les écrans d'Astra (hoshi.js, pixel.js, print.js, app.js) les attendent comme fonctions globales.
import * as modele from './modele.js';
import * as art from './art.js';
Object.assign(window, modele, art);
