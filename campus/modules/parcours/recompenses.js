// Catalogue des récompenses : uniquement décoratives, toujours liées à une condition annoncée.
// Ni hasard, ni achat, ni obligation de se connecter chaque jour ; une récompense gagnée n'est jamais reprise.
// type 'meuble' / 'plante' / 'peluche' / 'figurine' / 'trophee' / 'decor' : à placer dans l'atelier personnel.
// type 'tenue' : se porte ; type 'compagnon' : pour le compagnon.
export const RECOMPENSES = [
  { id: 'couronne-fleurs', nom: 'Couronne de cerisier', icone: '🌸', type: 'tenue', si: { activite: 'hoshi-matsuri', palier: 2 }, condition: 'Terminer Hoshi Matsuri' },
  { id: 'casque-pixel', nom: 'Casque pixel', icone: '🎧', type: 'tenue', si: { activite: 'pixel-matsuri', palier: 2 }, condition: 'Terminer Pixel Matsuri' },
  { id: 'bonnet-noel', nom: 'Bonnet de Noël', icone: '🎅', type: 'tenue', si: { activite: 'mission-noel', palier: 1 }, condition: 'Participer à la Mission Noël' },
  { id: 'noeud-coeur', nom: 'Barrette cœur', icone: '💗', type: 'tenue', si: { activite: 'cartes-coeurs', palier: 1 }, condition: 'Participer au Festival des cœurs' },
  { id: 'echarpe-compagnon', nom: 'Écharpe de compagnon', icone: '🧣', type: 'compagnon', si: { activites: 2, palier: 2 }, condition: 'Réussir deux activités' },
  { id: 'lanterne', nom: 'Lanterne de papier', icone: '🏮', type: 'decor', si: { activite: 'hoshi-matsuri', palier: 1 }, condition: 'Commencer Hoshi Matsuri' },
  { id: 'bonsai', nom: 'Petit bonsaï', icone: '🌳', type: 'plante', si: { activites: 1, palier: 1 }, condition: 'Commencer une première activité' },
  { id: 'sapin', nom: 'Mini sapin', icone: '🎄', type: 'decor', si: { activite: 'mission-noel', palier: 1 }, condition: 'Participer à la Mission Noël' },
  { id: 'etoile', nom: 'Trophée de l’étoile', icone: '⭐', type: 'trophee', si: { activite: 'mission-noel', palier: 2 }, condition: 'Réussir la finale de la Mission Noël' },
  { id: 'cavalier', nom: 'Cavalier géant', icone: '♞', type: 'figurine', si: { activite: 'echecs', palier: 1 }, condition: 'Terminer une leçon d’échecs' },
  { id: 'coupe-echecs', nom: 'Coupe d’échecs', icone: '🏆', type: 'trophee', si: { activite: 'echecs', palier: 2 }, condition: 'Terminer le parcours d’échecs' },
  { id: 'kana', nom: 'Panneau あ', icone: 'あ', type: 'decor', si: { activite: 'hiragana', palier: 2 }, condition: 'Reconnaître 25 hiragana' },
  { id: 'ecran', nom: 'Écran de code', icone: '🖥️', type: 'meuble', si: { uneDe: ['sql', 'poo'], palier: 2 }, condition: 'Réussir 10 exercices de SQL ou de POO' },
  { id: 'peluche-roux', nom: 'Peluche panda roux', icone: '🧸', type: 'peluche', si: { oeuvre: true }, condition: 'Faire valider une création' },
  { id: 'coeur', nom: 'Cœur suspendu', icone: '💗', type: 'decor', si: { activite: 'cartes-coeurs', palier: 2 }, condition: 'Réussir les défis du Festival des cœurs' },
];
export function estGagnee(r, journal, oeuvres = []) {
  const s = r.si, ok = (id) => (journal[id]?.palier || 0) >= s.palier;
  if (s.oeuvre) return oeuvres.some((o) => ['validee', 'exposee', 'archivee'].includes(o.statut));
  if (s.activite) return ok(s.activite);
  if (s.uneDe) return s.uneDe.some(ok);
  return Object.keys(journal).filter((k) => !k.startsWith('festival-') && ok(k)).length >= s.activites;
}
export const gagnees = (journal, oeuvres) => RECOMPENSES.filter((r) => estGagnee(r, journal, oeuvres));
