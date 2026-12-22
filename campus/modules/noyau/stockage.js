// Stockage local. L'édition élèves du campus range tout sous « campusE. », l'édition famille sous « campus. » :
// passer par ce fichier évite de lire les sauvegardes de la mauvaise édition.
// Les pages annexes (ateliers, espace, labos) suivent l'édition d'où vient l'élève.
function trouverEdition() {
  if (typeof location === 'undefined') return 'famille'; const p = location.pathname;
  if (/\/famille\.html$/i.test(p)) return 'famille';
  if (!/\/(ateliers\/|atelier\.html|espace\.html|sql\.html|poo\.html)/.test(p)) return 'eleves';
  const r = new URLSearchParams(location.search).get('retour') || '';
  if (/(?:^|\/)famille\.html$/.test(r)) return 'famille';
  if (/(?:^|\/)(?:eleves|index)\.html$/.test(r)) return 'eleves';
  try { return JSON.parse(sessionStorage.getItem('imc.edition')) === 'famille' ? 'famille' : 'eleves'; } catch { return 'eleves'; }
}
export const EDITION = trouverEdition();
export const PREFIXE = EDITION === 'eleves' ? 'campusE.' : 'campus.';

const boite = (type) => ({
  lire(cle, defaut = null) { try { const v = window[type].getItem(cle); return v == null ? defaut : JSON.parse(v); } catch { return defaut; } },
  ecrire(cle, valeur) { try { window[type].setItem(cle, JSON.stringify(valeur)); return true; } catch { return false; } },
  effacer(cle) { try { window[type].removeItem(cle); } catch { /* stockage indisponible */ } },
  cles() { try { return Object.keys(window[type]); } catch { return []; } },
});
export const local = boite('localStorage');
export const onglet = boite('sessionStorage');

// ---- profils du campus (format « schéma 2 » du campus d'origine, inchangé)
export const profils = {
  liste: () => local.lire(PREFIXE + 'profiles', []),
  actif: () => local.lire(PREFIXE + 'activeProfile', 'invite'),
  /** Propriétaire des sauvegardes faites sans connexion : chaque personnage a les siennes. */
  joueur: () => { const a = profils.actif(); return a === 'invite' ? (EDITION === 'famille' ? 'invite-famille' : 'invite') : 'j-' + a; },
  cle: (nom) => `${PREFIXE}p.${profils.actif()}.${nom}`,
  lire: (nom, defaut) => local.lire(profils.cle(nom), defaut),
  ecrire: (nom, valeur) => local.ecrire(profils.cle(nom), valeur),
  /** Retrouve ou crée le joueur local associé à un élève connecté, sans toucher aux autres joueurs. */
  pourEleve({ id, prenom, niveau }) {
    const liste = profils.liste();
    let p = liste.find((x) => x.eleve === id);
    if (!p) {
      p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: prenom.slice(0, 18), avatar: '🦊', created: Date.now(), kids: false, eleve: id };
      liste.push(p); local.ecrire(PREFIXE + 'profiles', liste);
    }
    // le niveau du campus (salles ouvertes) suit celui de la classe
    const cle = `${PREFIXE}p.${p.id}.settings`;
    local.ecrire(cle, { ...local.lire(cle, {}), niveau: ['6e', '5e', '4e', '3e'].includes(niveau) ? 'college' : 'lycee' });
    return p;
  },
  /** Ouvre ce joueur au prochain chargement (mécanisme déjà prévu par le campus). */
  choisir(id) { try { sessionStorage.setItem('campus.pick', id); } catch { /* rien */ } local.ecrire(PREFIXE + 'activeProfile', id); },
};
