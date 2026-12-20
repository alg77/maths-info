// Petit bouton « carte élève » dans les laboratoires SQL et POO, aussi quand on les ouvre directement par leur lien.
// Rien n'apparaît tant que la collecte n'est pas branchée.
import * as session from '../identite/session.js';
import { suivre, envoyer } from './suivi.js';
import { formulaire } from '../identite/panneau.js';
import { el, dialogue, poserStyle } from '../noyau/ui.js';

if (session.estActif() && !new URLSearchParams(location.search).has('prof')) {
  poserStyle(); suivre();
  const b = el('button', { type: 'button', class: 'imc-b imc-labo', onclick: () => {
    const e = session.eleve();
    if (!e) { const d = dialogue({ titre: 'Ma carte élève', sousTitre: 'Ton avancée dans ce laboratoire sera gardée à ton nom', largeur: 440 }); d.corps.append(formulaire(async () => { location.reload(); })); d.corps.querySelector('input').focus(); return; }
    const d = dialogue({ titre: `${e.prenom} · ${e.nomClasse}`, largeur: 420 }, el('p', {}, 'Tes exercices réussis sont enregistrés à ton nom.'), el('div', { class: 'imc-rang' }, el('button', { class: 'imc-b leger', onclick: async (x) => { x.currentTarget.disabled = true; await envoyer(); await session.deconnecter(); location.reload(); } }, 'Se déconnecter'), el('button', { class: 'imc-b', onclick: () => d.fermer() }, 'Continuer')));
  } });
  const dire = () => { const e = session.eleve(); b.textContent = e ? `🎓 ${e.prenom}` : '🎓 Me connecter'; }; dire(); session.surChangement(dire);
  document.body.append(b);
}
