// Imagine Campus — point d'entrée des modules. Chargé par index.html et eleves.html :
//   <script type="module" src="modules/chargeur.js"></script>
// Les modules s'ajoutent au campus sans modifier son code. Si l'un d'eux échoue, le campus continue sans lui.
import config from './config.js';
import { EDITION, onglet } from './noyau/stockage.js';
import { quandPret, creerMonde } from './noyau/monde.js';
import { demarrerEvenements } from './evenements/moteur.js';
import * as session from './identite/session.js';
import './identite/passeport.js'; // complète l'export et l'import du campus

// Le bouton « Retour au campus » de Sakura Escape mène à index.html (édition famille). Un élève parti
// d'eleves.html y est donc ramené ici.
if (EDITION === 'famille' && /\/escape\//.test(document.referrer) && onglet.lire('imc.retour') === 'eleves.html') {
  onglet.effacer('imc.retour'); location.replace('eleves.html');
}

onglet.ecrire('imc.edition', EDITION);
// Conserver le monde en mémoire, sans charger le studio avant le premier clic.
document.addEventListener('click', e=>{
 const a=e.target.closest?.('a[href^="ateliers/create/"]');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 import('./ateliers/create.js').then(m=>m.ouvrir(new URL(a.href).searchParams.get('module')||'')).catch(()=>location.assign(a.href));
});
import('./identite/accueil.js').then((a) => a.installerReprise()).catch((e) => console.warn('[campus] accueil', e));

// Écran d'accueil : la connexion n'apparaît que dans l'édition élèves, et seulement si la collecte est branchée.
const avecEleves = EDITION === 'eleves' && !!config.serveur;
if (avecEleves) import('./identite/panneau.js').then((p) => p.installerAccueil()).catch((e) => console.warn('[campus] connexion', e));

if (EDITION === 'famille' && config.petitCampus && !document.querySelector('script[src*="petit-campus.js"]')) {
  const s = document.createElement('script'); s.src = new URL('../petit-campus.js', import.meta.url).href; document.body.append(s);
}

quandPret(async (C) => {
  const moteur = demarrerEvenements(C, { eleve: () => (avecEleves ? session.eleve() : null) });
  window.campusModules = { version: config.version, edition: EDITION, get evenements() { return moteur.actifs; }, evaluer: moteur.evaluer };
  import('./lieux/hall.js').then((l) => l.installerLieux(creerMonde(C, 'lieux'), { evenements: () => moteur.actifs })).then((l) => { window.campusModules.lieux = l; if (config.cyberLab) import('./cyberlab/installer.js').then((c) => { window.campusModules.cyberLab = c.installer(creerMonde(C, 'cyberlab'), { guide: l.guide }); }).catch((e) => console.warn('[campus] cyber lab', e)); }).catch((e) => console.warn('[campus] lieux', e));
  if (config.laboAlgo) import('./algo/installer.js').then((a) => { window.campusModules.laboAlgo = a.installerLaboAlgo(creerMonde(C, 'algo')); }).catch((e) => console.warn('[campus] labo des algorithmes', e));
  import('./lieux/nsi.js').then((n) => { window.campusModules.laboNsi = n.installerLaboNsi(creerMonde(C, 'nsi'), C); }).catch((e) => console.warn('[campus] labo NSI', e));
  if (!avecEleves) return;
  import('./identite/panneau.js').then((p) => p.installerCampus(C)).catch((e) => console.warn('[campus] espace', e));
  import('./avancee/suivi.js').then((a) => a.suivre()).catch((e) => console.warn('[campus] avancée', e));
  session.reglagesPublics().then((r) => moteur.reglerDepuisProf(r.evenements, r.dates)).catch(() => { /* hors ligne : les dates suffisent */ });
});
