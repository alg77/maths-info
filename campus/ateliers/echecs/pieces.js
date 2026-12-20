// Pièces dessinées pour le campus (formes simples, lisibles en petit). a = contour, f = remplissage.
const BASE = '<path d="M12 40h24l2 4H10z"/><path d="M15 36h18v4H15z"/>';
const F = {
  p: BASE + '<path d="M18 36c0-7 3-9 4-13h4c1 4 4 6 4 13z"/><circle cx="24" cy="17" r="6.5"/>', r: BASE + '<path d="M17 36l2-17h10l2 17z"/><path d="M14 10h5v4h3v-4h4v4h3v-4h5v10H14z"/>',
  n: BASE + '<path d="M16 36c0-9 8-11 8-16l-6 4-5-1-1-4 8-9 1-5 4 4c8 2 10 10 10 18 0 4-2 6-2 9z"/><circle cx="21.5" cy="15" r="1.2" class="o"/>', b: BASE + '<path d="M18 36c-1-4 0-6 2-9h8c2 3 3 5 2 9z"/><path d="M24 7c6 5 8 9 8 13 0 5-4 8-8 8s-8-3-8-8c0-4 2-8 8-13z"/><path d="M24 13v8M20.5 17h7" class="l"/><circle cx="24" cy="6" r="2.2"/>',
  q: BASE + '<path d="M16 36l-6-21 7 8 2-13 5 11 5-11 2 13 7-8-6 21z"/><circle cx="10" cy="13" r="2.4"/><circle cx="19" cy="8" r="2.4"/><circle cx="29" cy="8" r="2.4"/><circle cx="38" cy="13" r="2.4"/>', k: BASE + '<path d="M16 36c-5-6-7-9-7-13 0-6 9-8 15-1 6-7 15-5 15 1 0 4-2 7-7 13z"/><path d="M24 22V6M19 10.5h10" class="m"/>',
};
export const NOMS = { p: ['pion', 0], r: ['tour', 1], n: ['cavalier', 0], b: ['fou', 0], q: ['dame', 1], k: ['roi', 0] };
export const nomPiece = (q) => { const [n, f] = NOMS[q.toLowerCase()], b = q < 'a'; return `${n} ${b ? (f ? 'blanche' : 'blanc') : f ? 'noire' : 'noir'}`; };
export const piece = (q) => `<svg viewBox="0 0 48 48" aria-hidden="true" class="${q < 'a' ? 'blanc' : 'noir'}">${F[q.toLowerCase()]}</svg>`;
