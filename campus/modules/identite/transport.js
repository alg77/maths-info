// Dialogue avec la collecte Google Apps Script. Le corps part en text/plain : c'est une requête « simple »,
// la seule que Google accepte depuis un autre site. Rien de personnel ne passe dans l'adresse.
export class ErreurServeur extends Error { constructor(code, message) { super(message); this.code = code; } }
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Actions qu'on peut renvoyer sans risque après une coupure (elles ne créent pas de doublon).
const RENVOYABLES = /^(connexion|moi|reglages|espace\.|oeuvre\.deposer|oeuvres\.miennes|galerie|avancee\.|prof\.etat|prof\.avancee|prof\.oeuvres|prof\.export)/;

export async function demander(url, requete, { delai = 25000, essais = 3 } = {}) {
  if (!url) throw new ErreurServeur('inactif', 'La collecte n’est pas configurée.');
  const n = RENVOYABLES.test(requete.action) ? essais : 1;
  for (let i = 1; ; i++) {
    const a = new AbortController(), t = setTimeout(() => a.abort(), delai);
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(requete), signal: a.signal, redirect: 'follow', credentials: 'omit', referrerPolicy: 'no-referrer' });
      let j; try { j = await r.json(); } catch { throw new ErreurServeur('reseau', 'Réponse illisible.'); } // page d'erreur Google (trop de demandes…)
      if (j.ok) return j.donnees;
      throw new ErreurServeur(j.erreur, j.message);
    } catch (e) {
      const passager = !(e instanceof ErreurServeur) || e.code === 'reseau' || e.code === 'occupe';
      if (!passager) throw e;
      if (i >= n) throw e instanceof ErreurServeur && e.code === 'occupe' ? e : new ErreurServeur('reseau', 'Pas de réponse. Vérifie la connexion à Internet et réessaie.');
      await pause(600 * i + Math.random() * 1400); // décalage au hasard : toute une classe ne redemande pas à la même seconde
    } finally { clearTimeout(t); }
  }
}
