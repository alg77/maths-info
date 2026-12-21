// Missions de la salle réseau, dans l'ordre. Une mission 'brouillon' n'est ni téléchargée, ni montrée, ni comptée.
// Publier un niveau : écrire son composant, passer son fichier de contenu à 'pret', puis changer le statut ici.
export default {
  id: 'salle-reseau', titre: 'Alerte au Campus', sousTitre: 'Bureau des communications · Communications Office',
  missions: [
    { id: 'reseau-n1', statut: 'pret', charger: () => import('./contenus/n1-messages.js') },
    { id: 'reseau-n2', statut: 'brouillon', charger: () => import('./contenus/n2-enquete.js') },
    { id: 'reseau-n3', statut: 'brouillon', charger: () => import('./contenus/n3-reponse.js') },
  ],
};
