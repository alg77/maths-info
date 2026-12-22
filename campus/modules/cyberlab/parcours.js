// Les quatre modules du parcours express. Il réutilise les missions des espaces : rien n'est dupliqué.
export const MODULES = [
  { id: 'express-1', titre: 'Messages secrets', duree: 45, icone: '🔐', notions: 'César, ROT13, substitutions', etapes: [{ espace: 'cabinet-crypto', mission: 'crypto-cesar', titre: 'Les secrets de César' }, { espace: 'cabinet-crypto', serie: 'crypto-substitution', titre: 'Le carnet codé' }] },
  { id: 'express-2', titre: 'Langage des machines', duree: 45, icone: '💡', notions: 'Binaire, hexadécimal, ASCII, Base64', etapes: [{ espace: 'labo-encodages', mission: 'encodages-octet', titre: 'Les huit lampes' }, { espace: 'labo-encodages', serie: 'encodages-machines', titre: 'Le langage des machines' }] },
  { id: 'express-3', titre: 'Enquête numérique', duree: 45, icone: '🔍', notions: 'Métadonnées, images cachées, code HTML', etapes: [{ espace: 'labo-investigation', mission: 'photo-lanternes', titre: 'La photo des lanternes' }, { espace: 'labo-investigation', serie: 'web-coulisses', titre: 'Les coulisses de la page' }] },
  { id: 'express-4', titre: 'Mini-CTF en équipe', duree: 55, icone: '🚩', notions: 'Tout à la fois, avec des rôles', etapes: [{ espace: 'arene-ctf', serie: 'ctf-campus', titre: 'Le grand CTF du campus' }] },
];
const AGENTS = ['junior', 'confirme', 'expert'];
/** Niveaux réussis d'une étape, à partir des parties enregistrées. Une mission sans niveau donne ['fait']. */
export const reussis = (etape, parties) => (etape.mission ? (parties[etape.mission]?.reussites > 0 ? ['fait'] : []) : AGENTS.filter((a) => parties[`${etape.serie}-${a}`]?.reussites > 0));
/** Un module est terminé quand chaque étape est réussie, à un niveau au choix. */
export const estTermine = (module, lire) => module.etapes.every((e) => reussis(e, lire(e.espace)).length > 0);
