// Chiffre de César : fonctions pures. L'alphabet a 26 lettres ; les espaces ne changent pas.
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const modulo = (n) => ((n % 26) + 26) % 26;
/** Décale chaque lettre de k rangs. Déchiffrer, c'est décaler de -k. */
export const decaler = (texte, k) => [...texte].map((c) => { const i = ALPHABET.indexOf(c); return i < 0 ? c : ALPHABET[modulo(i + k)]; }).join('');
/** Nombre d'apparitions de chaque lettre. */
export const compter = (texte) => { const n = Object.fromEntries([...ALPHABET].map((c) => [c, 0])); for (const c of texte) if (c in n) n[c]++; return n; };
/** Réponse tapée par l'élève : sans accents, espaces ni majuscules. */
export const normaliser = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
