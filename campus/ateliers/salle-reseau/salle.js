// Missions du bureau des communications. Une mission 'brouillon' n'est ni téléchargée, ni montrée, ni comptée.
// La suite de l'enquête (niveaux 2 et 3) se joue au Centre de sécurité : ateliers/centre-securite/salle.js
export default {
  id: 'salle-reseau', titre: 'Alerte au Campus', sousTitre: 'Bureau des communications · Communications Office',
  missions: [{ id: 'reseau-n1', statut: 'pret', charger: () => import('./contenus/n1-messages.js') }],
};
