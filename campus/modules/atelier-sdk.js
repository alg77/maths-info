// Imagine Campus — liaison entre un atelier indépendant et le campus. Contrat complet : docs/CONTRAT-ATELIERS.
//
//   import { ouvrirAtelier } from '../../modules/atelier-sdk.js';
//   const campus = await ouvrirAtelier({ id: 'mon-atelier', schema: 1 });
//   const partie = await campus.charger() ?? nouvellePartie();
//   campus.sauver(partie);                                    // aussi souvent que nécessaire
//   await campus.deposer({ titre: 'Ma lanterne', image: canvas });
//
// L'atelier fonctionne aussi sans connexion ni collecte : la sauvegarde reste alors sur l'appareil.
import * as session from './identite/session.js';
import { noter } from './parcours/journal.js';
import { local, profils } from './noyau/stockage.js';

export const VERSION_CONTRAT = 1;

export async function ouvrirAtelier({ id, schema = 1, migrer } = {}) {
  if (!/^[a-z0-9-]{2,40}$/.test(id || '')) throw new Error('Atelier : identifiant invalide (minuscules, chiffres et tirets).');
  const eleve = session.eleve(), cle = `imc.atelier.${id}.${eleve?.id || profils.joueur()}`, connecte = !!eleve && session.estActif();
  let minuterie = 0, envoi = Promise.resolve(), etat = connecte ? 'a-jour' : 'local'; const ecoute = new Set();
  const changer = (e) => { if (etat !== e) { etat = e; ecoute.forEach((f) => f(e)); } };
  const garder = (x) => { if (!local.ecrire(cle, x)) console.warn('[atelier] sauvegarde locale impossible'); };
  const lisible = (s) => { if (!s) return null; if (s.schema === schema) return s.donnees; if (migrer && s.schema < schema) return migrer(s.donnees, s.schema); return null; };

  async function envoyer() {
    const s = local.lire(cle); if (!connecte || !s?.aEnvoyer) return;
    changer('envoi');
    try {
      await session.requete('espace.ecrire', { atelier: id, donnees: { schema: s.schema, date: s.date, donnees: s.donnees } });
      const maintenant = local.lire(cle); if (maintenant?.date === s.date) { garder({ ...s, aEnvoyer: false }); changer('a-jour'); } else programmer(4000);
    } catch (e) { changer(e.code === 'session' ? 'deconnecte' : 'hors-ligne'); if (e.code === 'reseau' || e.code === 'occupe') programmer(30000); }
  }
  const programmer = (ms) => { clearTimeout(minuterie); minuterie = setTimeout(() => { envoi = envoi.then(envoyer); }, ms); };

  const campus = {
    contrat: VERSION_CONTRAT,
    eleve: eleve ? { prenom: eleve.prenom, classe: eleve.classe, nomClasse: eleve.nomClasse, niveau: eleve.niveau } : null,
    estConnecte: connecte,
    /** Dernière sauvegarde (la plus récente entre l'appareil et l'espace de l'élève), ou null. */
    async charger() {
      const ici = local.lire(cle); if (!connecte) return lisible(ici);
      try {
        const [l] = await session.requete('espace.lire', { atelier: id }), la = l?.donnees;
        if (la && (!ici || la.date > ici.date)) { garder({ ...la, aEnvoyer: false }); return lisible(la); }
      } catch { changer('hors-ligne'); }
      if (ici?.aEnvoyer) programmer(1000);
      return lisible(ici);
    },
    /** Enregistre tout de suite sur l'appareil, puis dans l'espace de l'élève (au plus toutes les 4 secondes). */
    sauver(donnees) { garder({ schema, date: new Date().toISOString(), donnees, aEnvoyer: connecte }); if (connecte) { changer('en-attente'); programmer(4000); } },
    /** Attend que la sauvegarde soit partie. À appeler avant de quitter. */
    async vider() { clearTimeout(minuterie); envoi = envoi.then(envoyer); await envoi; return etat; },
    get etat() { return etat; },
    surEtat(f) { ecoute.add(f); return () => ecoute.delete(f); },
    /** Œuvres validées de cet atelier : { total, suite, oeuvres: [{ titre, auteur, classe, creee, contenu, modele }] }. portee : 'classe' ou 'campus'. */
    galerie({ portee = 'classe', page = 0 } = {}) { return connecte ? session.requete('galerie', { portee, page, atelier: id }) : Promise.resolve({ total: 0, suite: false, oeuvres: [] }); },
    /** Avancée visible par le professeur : { fait, total }. Ne redescend jamais. */
    progres({ fait, total }) {
      const k = `imc.progres.${id}.${eleve?.id || profils.joueur()}`, avant = local.lire(k);
      if (avant && avant.fait >= fait) return; local.ecrire(k, { fait, total }); if (connecte) import('./avancee/suivi.js').then((a) => a.envoyer());
    },
    /** Entrée du journal de bord : 1 participation, 2 réussite, 3 maîtrise (critère annoncé et mesuré). Donne les récompenses liées. */
    journal(palier) { return noter(id, palier); },
    estCollecteActive: session.estActif(),
    /** Dépose une image (canvas, ou adresse data:image/png|jpeg|webp) ; elle attend la validation du professeur.
     *  modele : facultatif, 64 nombres au plus (dimensions d'un objet 3D, par exemple). */
    async deposer({ titre, image, modele, description, contexte }) {
      if (!connecte) throw Object.assign(new Error('Connecte-toi avec ta carte élève pour déposer ta création.'), { code: 'session' });
      const contenu = typeof image === 'string' ? image : reduire(image);
      const o = await session.requete('oeuvre.deposer', { id: `o-${crypto.getRandomValues(new Uint32Array(3)).join('-')}`, atelier: id, type: 'image', titre, contenu, modele, description, contexte, remplace: local.lire(`imc.depot.${id}.${eleve.id}`) || undefined });
      local.ecrire(`imc.depot.${id}.${eleve.id}`, o.id); // un nouveau dépôt remplace le précédent tant qu'il n'est pas validé
      return { id: o.id, statut: o.statut };
    },
    async quitter() { await Promise.race([campus.vider(), new Promise((r) => setTimeout(r, 4000))]); const r = new URLSearchParams(location.search).get('retour'); location.href = /^(\.\.\/){1,2}[a-z0-9-]+\.html$/.test(r || '') ? r : '../../eleves.html'; },
  };
  addEventListener('pagehide', () => { if (local.lire(cle)?.aEnvoyer) envoyer(); });
  return campus;
}

/** Ramène un canvas sous la limite de la collecte (250 000 caractères) en réduisant taille puis qualité. */
export function reduire(canvas, max = 240000) {
  for (let cote = 1024; cote >= 256; cote = Math.round(cote * 0.75)) {
    const k = Math.min(1, cote / Math.max(canvas.width, canvas.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(canvas.width * k)); c.height = Math.max(1, Math.round(canvas.height * k));
    const x = c.getContext('2d'); const png = (x.drawImage(canvas, 0, 0, c.width, c.height), c.toDataURL('image/png')); if (png.length <= max) return png;
    x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    for (const q of [0.9, 0.75]) { const j = c.toDataURL('image/jpeg', q); if (j.length <= max) return j; }
  }
  throw new Error('Image trop lourde.');
}
