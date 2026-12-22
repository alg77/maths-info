// Description d'une mission : ce que chaque fichier de contenu doit fournir. Vérifiée au chargement et par les tests.
// Aucune interface ici : ce fichier peut tourner dans Node.
export const MODES = ['entrainement', 'mission'];
export const VALIDATIONS = ['auto', 'enseignante'];
/** Niveaux d'une même mission. Aucun n'est verrouillé : l'élève choisit. */
export const AGENTS = { junior: ['🌱', 'Agent junior', 'on découvre, avec des exemples et de l’aide'], confirme: ['🔎', 'Agent confirmé', 'on cherche, avec ses outils'], expert: ['🚀', 'Agent expert', 'on programme et on se débrouille'] };
const ID = /^[a-z0-9-]{2,40}$/, VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
const NIVEAUX = ['6e', '5e', '4e', '3e', '2de', '1re', 'Tle'];

/** Liste des problèmes d'une mission ; vide si elle est conforme. */
export function problemes(m) {
  const p = [], exiger = (ok, texte) => { if (!ok) p.push(texte); };
  if (!m || typeof m !== 'object') return ['mission absente'];
  exiger(ID.test(m.id || ''), 'id invalide');
  exiger(VERSION.test(m.version || ''), 'version invalide');
  exiger(['pret', 'brouillon'].includes(m.statut), 'statut : pret ou brouillon');
  exiger(!!m.titre, 'titre manquant');
  exiger(Array.isArray(m.niveaux) && m.niveaux.length > 0 && m.niveaux.every((n) => NIVEAUX.includes(n)), 'niveaux scolaires invalides');
  exiger(Array.isArray(m.prerequis), 'prérequis manquants (liste, éventuellement vide)');
  exiger(m.objectifs?.length && m.objectifs.every((o) => ID.test(o.id || '') && o.libelle), 'objectifs invalides');
  exiger(m.competences?.length, 'compétences manquantes');
  exiger(m.duree?.length === 2 && m.duree[0] <= m.duree[1], 'durée : [min, max] en minutes');
  exiger(m.difficulte >= 1 && m.difficulte <= 5, 'difficulté : 1 à 5');
  exiger(m.modes?.length && m.modes.every((x) => MODES.includes(x)), 'modes invalides');
  exiger(m.tentatives?.aideApres >= 1, 'tentatives.aideApres manquant');
  exiger(VALIDATIONS.includes(m.validation), 'validation : auto ou enseignante');
  exiger(m.recompense?.tampon?.titre, 'récompense manquante');
  exiger(m.etapes?.length, 'étapes manquantes');
  exiger(!m.agent || (AGENTS[m.agent] && ID.test(m.serie || '')), 'agent ou série invalide');
  exiger(!m.libre || (m.seuil >= 1 && m.seuil <= m.etapes?.length), 'seuil invalide');
  const vus = new Set(), objectifs = new Set((m.objectifs || []).map((o) => o.id));
  for (const e of m.etapes || []) {
    exiger(ID.test(e.id || '') && !vus.has(e.id), `étape ${e.id} : identifiant absent ou répété`); vus.add(e.id);
    exiger(e.type && e.titre && e.consigne, `étape ${e.id} : type, titre ou consigne manquant`);
    exiger(objectifs.has(e.objectif), `étape ${e.id} : objectif inconnu`);
    exiger(e.indices?.length === 4, `étape ${e.id} : quatre indices attendus`);
    exiger(e.solution != null, `étape ${e.id} : solution manquante`);
    exiger(m.libre || /^\d$/.test(e.fragment || ''), `étape ${e.id} : fragment de code (un chiffre) manquant`);
  }
  return p;
}
