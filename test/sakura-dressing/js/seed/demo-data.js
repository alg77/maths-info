// Jeu de démonstration, issu du cahier des charges.
// Règle : aucune information inventée. Prix, tailles, compositions et catégories
// inconnus restent vides (à compléter). Toutes les fiches portent le tag « démo ».
// Les identifiants sont stables pour permettre un rechargement sans doublon.

import { normalizeItem } from '../domain/item.js';
import { normalizeWish } from '../domain/wish.js';

export const DEMO_TAG = 'démo';

const I = (id, o) => normalizeItem({
  id: `demo-${id}`, tags: [DEMO_TAG], wearHistoryComplete: false, ...o,
}, { keepTimestamps: false });

export function demoItems() {
  return [
    I('othello-bois-de-rose', { name: 'Othello', brand: 'Sézane', category: 'gilets', colorName: 'Bois de rose foncé', colors: { primary: ['bois-de-rose'] }, details: 'Boutons bijoux', tags: [DEMO_TAG, 'maille'] }),
    I('etienne-raisin', { name: 'Étienne', brand: 'Sézane', colorName: 'Raisin', colors: { primary: ['raisin'] }, details: 'Broderies et strass sur les manches', tags: [DEMO_TAG, 'maille'] }),
    I('stacy-grenat', { name: 'Stacy', brand: 'Sézane', colorName: 'Grenat', colors: { primary: ['rose-grenat'] }, details: 'Dentelle sur les manches', tags: [DEMO_TAG, 'maille'] }),
    I('samuel-vert-parfait', { name: 'Samuel', brand: 'Sézane', colorName: 'Vert parfait', colors: { primary: ['vert-parfait'] } }),
    I('betty-rouille', { name: 'Betty', brand: 'Sézane', colorName: 'Rouille', colors: { primary: ['rouille'] } }),
    I('noemie-camel', { name: 'Noémie', brand: 'Sézane', category: 'robes-chasubles', colorName: 'Camel', colors: { primary: ['camel'] }, composition: [{ material: 'laine', percent: 100 }] }),
    I('freja-ecureuil', { name: 'Freja', brand: 'Sézane', pattern: 'Motif écureuil' }),
    I('thais-vert-parfait', { name: 'Thais', brand: 'Sézane', colorName: 'Vert parfait', colors: { primary: ['vert-parfait'] } }),
    I('marianne-blush', { name: 'Marianne', brand: 'Sézane', colorName: 'Blush', colors: { primary: ['rose-blush'] } }),
    I('marianne-camel', { name: 'Marianne', brand: 'Sézane', colorName: 'Camel', colors: { primary: ['camel'] } }),
    I('jupe-kaki-chine', { name: 'Jupe kaki chiné à boutons dorés', category: 'jupes', colorName: 'Kaki chiné', colors: { primary: ['kaki'], secondary: ['dore'] }, details: 'Boutons dorés' }),
    I('jupe-pied-de-poule', { name: 'Jupe pied-de-poule', category: 'jupes', colorName: 'Marron et beige', colors: { primary: ['chocolat', 'beige'] }, pattern: 'Pied-de-poule' }),
    I('jupe-tartan', { name: 'Jupe tartan à nœuds latéraux', category: 'jupes', pattern: 'Tartan', details: 'Nœuds latéraux' }),
    I('blouse-ecrue-brodee', { name: 'Blouse écrue brodée', category: 'blouses', colorName: 'Écru', colors: { primary: ['ecru'] }, details: 'Broderies' }),
    I('bottes-camel', { name: 'Bottes hautes camel', category: 'bottes', colorName: 'Camel', colors: { primary: ['camel'] } }),
    I('manteau-long-noir', { name: 'Manteau long noir', category: 'manteaux', colorName: 'Noir', colors: { primary: ['noir'] } }),
    I('sac-bellissima', { name: 'Bellissima mini', brand: 'Sœur', category: 'sacs', colorName: 'Kaki doré', colors: { primary: ['kaki'], secondary: ['dore'] } }),
    I('sous-pull-laine-soie', { name: 'Sous-pull laine et soie', brand: 'Monoprix', category: 'sous-pulls', composition: [{ material: 'laine', percent: null }, { material: 'soie', percent: null }] }),
    I('heattech', { name: 'Sous-pulls Heattech', brand: 'Uniqlo', category: 'sous-pulls', notes: 'Fiche regroupant plusieurs sous-pulls : à dupliquer pour suivre chaque modèle (classique, Extra Warm, Ultra Warm…).' }),
    I('collants-thermiques', { name: 'Collants thermiques', category: 'collants' }),
  ];
}

const W = (id, o) => normalizeWish({ id: `demo-wish-${id}`, tags: [DEMO_TAG], status: 'envie', ...o });

export function demoWishlist() {
  return [
    W('solene', { name: 'Solène bois de rose strass', category: 'pulls', colorName: 'Bois de rose', price: 135 }),
    W('othello-ecru', { name: 'Othello écru', category: 'gilets', colorName: 'Écru', price: 120 }),
    W('laurent', { name: 'Laurent jacquard bordeaux orange écru', colorName: 'Bordeaux, orange, écru', price: 135 }),
    W('melanie', { name: 'Mélanie naturel chiné', colorName: 'Naturel chiné', price: 150 }),
    W('victor', { name: 'Victor rose grenat', colorName: 'Rose grenat', price: 180 }),
    W('armelie', { name: 'Armelie carreaux bordeaux', colorName: 'Carreaux bordeaux', price: 130 }),
    W('laure', { name: 'Laure carreaux rouge et vert', colorName: 'Carreaux rouge et vert', price: 110 }),
    W('avia', { name: 'Avia écru', colorName: 'Écru', price: 105 }),
    W('emilie', { name: 'Émilie broderie vert kaki', colorName: 'Vert kaki', price: 135 }),
  ].map((w) => ({ ...w, notes: 'Exemple issu de mes sélections — pas une information de disponibilité en temps réel.' }));
}
