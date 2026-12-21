// Fenêtre d'un espace, au-dessus de la salle 3D. L'élève reste dans le campus.
import { el } from '../noyau/ui.js';
import { local, profils, EDITION } from '../noyau/stockage.js';
import * as session from '../identite/session.js';
const RETOUR = EDITION === 'eleves' ? 'index.html' : 'famille.html';

/** Parties enregistrées d'un espace : { mission: partie }. */
export const parties = (id) => local.lire(`imc.atelier.${id}.${session.eleve()?.id || profils.joueur()}`)?.donnees?.missions || {};
export const estReussi = (id) => Object.values(parties(id)).some((m) => m?.reussites > 0);

export function creerFenetre({ changement, fermeture }) {
  let boite = null;
  function fermer() { if (!boite) return; boite.close(); boite.remove(); const e = boite.espace; boite = null; changement(); document.querySelector('#app canvas')?.focus?.(); fermeture?.(e); }
  function ouvrir(espace) {
    if (boite) return; const cadre = el('iframe', { title: espace.titre, src: `${espace.page}?cadre=1&retour=../../${RETOUR}`, style: { width: '100%', height: '100%', border: 0, display: 'block', borderRadius: 'inherit', background: '#eef4fb' } });
    boite = el('dialog', { class: 'imc-fond', id: 'cyberLab', 'aria-label': espace.titre, style: { width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', margin: 0, border: 0, padding: 'min(2.2vh, 2vw)', background: 'rgba(10,18,42,.45)' } }, el('div', { style: { width: '100%', height: '100%', maxWidth: '1180px', borderRadius: 'min(22px, 2.5vw)', overflow: 'hidden', boxShadow: '0 0 0 2px #35d0c3, 0 18px 50px rgba(10,18,42,.5)' } }, cadre)); boite.espace = espace;
    boite.addEventListener('keydown', (e) => e.stopPropagation()); boite.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
    cadre.onload = () => { cadre.contentWindow.hoteCyberLab = { fermer, maj: changement }; cadre.focus(); };
    document.body.append(boite); boite.showModal();
  }
  return { ouvrir, fermer, get ouverte() { return !!boite; } };
}
