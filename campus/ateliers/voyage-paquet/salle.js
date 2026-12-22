// Salle réseau : adresses IP, noms de domaine, routage et paquets. Tout est simulé, rien n'est envoyé.
export default {
  id: 'voyage-paquet', titre: 'Salle réseau', sousTitre: 'Network Room · ネットワーク室',
  missions: [{ id: 'paquet-perdu', statut: 'pret', charger: () => import('./contenus/paquet-perdu.js') }],
};
