// Centre de sécurité : suite de l'enquête du bureau des communications.
export default {
  id: 'centre-securite', titre: 'Centre de sécurité', sousTitre: 'Security Operations Centre · 対策室',
  missions: [
    { id: 'reseau-n2', statut: 'pret', charger: () => import('../salle-reseau/contenus/n2-enquete.js') },
    { id: 'reseau-n3', statut: 'pret', charger: () => import('../salle-reseau/contenus/n3-reponse.js') },
  ],
};
