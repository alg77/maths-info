// Relie les ateliers Matsuri au campus : carte élève, sauvegarde, dépôt, galeries et avancée.
import {local,profils} from '../../../modules/noyau/stockage.js';
import { ouvrirAtelier } from '../../../modules/atelier-sdk.js';

const ETATS = { local: '', 'a-jour': 'Enregistré', 'en-attente': 'Enregistrement…', envoi: 'Enregistrement…', 'hors-ligne': 'Hors ligne, gardé ici', deconnecte: 'Connexion expirée' };
const q = new URLSearchParams(location.search);
const [hoshi, pixel] = await Promise.all(['hoshi-matsuri', 'pixel-matsuri'].map((id) => ouvrirAtelier({ id, schema: 1 })));
const atelier = { hoshi, pixel };
const etat = () => ETATS[hoshi.etat === 'a-jour' || hoshi.etat === 'local' ? pixel.etat : hoshi.etat];
for (const a of [hoshi, pixel]) a.surEtat(() => { const e = document.getElementById('etat'); if (e) e.textContent = etat(); });

const owner=hoshi.eleve?.id||profils.joueur()
// Ne proposer que le pseudo local, jamais le prénom d’un compte scolaire.
const personnage31 = profils.liste().find(p => p.id === profils.actif())
window.pseudoHoshi = personnage31 && !personnage31.eleve && !hoshi.eleve ? personnage31.name : ''
window.retourAllee=o=>{if(sessionStorage){sessionStorage.setItem("hoshi.tp."+profils.actif(),JSON.stringify(o));hoshi.quitter()}}
window.etatValide=(id,d)=>JSON.stringify(local.lire('imc.atelier.'+id+'-matsuri.'+owner)?.donnees)===JSON.stringify(d)
const parties = await Promise.all([hoshi.charger(), pixel.charger()]);
const dernier = { hoshi: JSON.stringify(parties[0]), pixel: JSON.stringify(parties[1]) };
window.Matsuri.start({
  module: q.get('module'), hoshi: parties[0], pixel: parties[1],
  liens: {
    eleve: hoshi.eleve, etat,
    sauver(id, d) { const t = JSON.stringify(d); if(t===dernier[id]&&window.etatValide(id,d))return;atelier[id].sauver(d);dernier[id]=t;if(!window.etatValide(id,d))document.getElementById('etat').textContent='Stockage plein • garde cette page ouverte'; }, // seulement si quelque chose a changé
    progres: (id, p) => { atelier[id].progres(p); atelier[id].journal(p.fait >= p.total ? 2 : 1); },
    galerie: (id, p) => atelier[id].galerie(p),
    deposer: (id, o) => atelier[id].deposer(o),
    quitter: location.protocol === 'file:' ? null : async () => { await pixel.vider(); hoshi.quitter(); },
  },
});
