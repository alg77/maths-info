// Export anonyme, au format « activity-result » 1.0.0 du contrat commun (campus/contrat/v1). L'élève décide de l'enregistrer : rien n'est envoyé.
// Ni pseudo, ni classe, ni texte saisi. L'identifiant est tiré au hasard et ne sert qu'à relier deux exports du même appareil.
import { somme } from './partie.js';
export function resultat(mission, partie, anonyme) {
  const fini = !!partie.fin, sans = (d) => new Date(d).toISOString();
  return {
    schemaVersion: '1.0.0', activityId: mission.id, studentId: anonyme, sessionId: 'session-' + Date.parse(partie.debut).toString(36),
    status: fini ? 'completed' : 'in_progress', startedAt: sans(partie.debut), completedAt: fini ? sans(partie.fin) : null, durationSeconds: partie.secondes,
    objectives: mission.etapes.map((e) => ({ objectiveId: e.objectif, status: partie.valides.includes(e.id) ? 'achieved' : partie.essais[e.id] ? 'in_progress' : 'not_started' })),
    attempts: somme(partie.essais), hintsUsed: somme(partie.indices), teacherValidationRequired: mission.validation === 'enseignante', creations: [],
    missionVersion: mission.version, playMode: partie.mode, teamSize: partie.equipe,
    steps: mission.etapes.map((e) => ({ stepId: e.id, attempts: partie.essais[e.id] || 0, hintsUsed: partie.indices[e.id] || 0 })),
  };
}
/** Une ligne par étape, séparateur « ; » et BOM : s'ouvre directement dans Excel et LibreOffice en français. */
export function csv(r) {
  const tete = ['identifiant', 'mission', 'version', 'mode', 'equipe', 'statut', 'duree_s', 'etape', 'essais', 'indices', 'objectif_atteint'];
  const lignes = r.steps.map((s, i) => [r.studentId, r.activityId, r.missionVersion, r.playMode, r.teamSize, r.status, r.durationSeconds, s.stepId, s.attempts, s.hintsUsed, r.objectives[i].status === 'achieved' ? 'oui' : 'non']);
  return '\ufeff' + [tete, ...lignes].map((l) => l.join(';')).join('\r\n') + '\r\n';
}
