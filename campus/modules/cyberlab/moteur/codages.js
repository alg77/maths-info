// Encodages, chiffres et empreinte : fonctions pures, sans affichage ni accès réseau. Utilisées par les missions et la boîte à outils.
import { ALPHABET } from './cesar.js';
const octets = (t) => [...new TextEncoder().encode(t)], lire = (o) => new TextDecoder().decode(new Uint8Array(o));
export const majuscules = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

export const enHexa = (t) => octets(t).map((o) => o.toString(16).toUpperCase().padStart(2, '0')).join(' ');
/** Lecture tolérante : une paire illisible est remplacée par �, sans décaler la suite. */
export const depuisHexa = (h) => { const mots = String(h).trim().split(/[\s,:]+/), paires = mots.length > 1 && mots.every((m) => m.length === 2) ? mots : String(h).replace(/[^0-9a-f]/gi, '').match(/../g) || [], bonnes = paires.filter((m) => /^[0-9a-f]{2}$/i.test(m)); if (!bonnes.length || (paires !== mots && /[^0-9a-f\s,:]/i.test(h)) || bonnes.length < paires.length / 2 || (paires !== mots && String(h).replace(/[^0-9a-f]/gi, '').length % 2)) return null; const r = []; let suite = []; const vider = () => { if (suite.length) r.push(lire(suite)); suite = []; }; for (const m of paires) { if (/^[0-9a-f]{2}$/i.test(m)) suite.push(parseInt(m, 16)); else { vider(); r.push('\ufffd'); } } vider(); return r.join(''); };
export const enBinaire = (t) => octets(t).map((o) => o.toString(2).padStart(8, '0')).join(' ');
export const depuisBinaire = (b) => { const p = String(b).replace(/[^01]/g, ''); return !p || p.length % 8 ? null : lire(p.match(/.{8}/g).map((x) => parseInt(x, 2))); };

export const ALPHABET64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export const enBase64 = (t) => btoa(String.fromCharCode(...octets(t)));
export const depuisBase64 = (b) => { try { const p = String(b).replace(/\s/g, ''); return p ? lire([...atob(p)].map((c) => c.charCodeAt(0))) : null; } catch { return null; } };
/** Les étapes de Base64 : octets, puis paquets de 6 bits, puis caractères. */
export const etapesBase64 = (t) => { const bits = octets(t).map((o) => o.toString(2).padStart(8, '0')).join(''), six = bits.match(/.{1,6}/g) || []; return { huit: bits.match(/.{8}/g) || [], six: six.map((s) => s.padEnd(6, '0')), signes: six.map((s) => ALPHABET64[parseInt(s.padEnd(6, '0'), 2)]) }; };

/** Substitution : table de 26 lettres, dans l'ordre de A à Z. */
export const substituer = (texte, table) => [...texte].map((c) => { const i = ALPHABET.indexOf(c); return i < 0 ? c : table[i]; }).join('');
/** Alphabet désordonné par un mot-clé : ses lettres sans répétition, puis le reste de l'alphabet. */
export const alphabetCle = (mot) => [...new Set([...majuscules(mot).replace(/[^A-Z]/g, ''), ...ALPHABET])].join('');
/** Vigenère : une clé de César différente à chaque lettre. sens : 1 chiffrer, -1 déchiffrer. */
export const vigenere = (texte, cle, sens = 1) => { const k = [...majuscules(cle).replace(/[^A-Z]/g, '')].map((c) => ALPHABET.indexOf(c)); let n = 0; return k.length ? [...majuscules(texte)].map((c) => { const i = ALPHABET.indexOf(c); return i < 0 ? c : ALPHABET[(i + sens * k[n++ % k.length] + 26) % 26]; }).join('') : texte; };

/** Empreinte SHA-256, en hexadécimal. Version courte et synchrone, vérifiée par les tests sur les exemples officiels. */
export function empreinte(texte) {
  const rot = (x, n) => (x >>> n) | (x << (32 - n)), premiers = []; for (let n = 2; premiers.length < 64; n++) if (premiers.every((p) => n % p)) premiers.push(n);
  const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0, H = premiers.slice(0, 8).map((p) => frac(Math.sqrt(p))), K = premiers.map((p) => frac(Math.cbrt(p)));
  const m = octets(texte), longueur = m.length * 8; m.push(128); while (m.length % 64 !== 56) m.push(0); for (let i = 7; i >= 0; i--) m.push(Math.floor(longueur / 256 ** i) & 255);
  for (let d = 0; d < m.length; d += 64) {
    const w = []; for (let i = 0; i < 64; i++) { if (i < 16) w[i] = (m[d + 4 * i] << 24) | (m[d + 4 * i + 1] << 16) | (m[d + 4 * i + 2] << 8) | m[d + 4 * i + 3]; else { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10))) | 0; } }
    let [a, b, c, e4, e, f, g, h] = H; for (let i = 0; i < 64; i++) { const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; h = g; g = f; f = e; e = (e4 + t1) | 0; e4 = c; c = b; b = a; a = (t1 + t2) | 0; }
    [a, b, c, e4, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
/** Premiers octets d'un fichier : ils disent son vrai type, quel que soit son nom. */
export const SIGNATURES = [['89 50 4E 47', 'Image PNG'], ['FF D8 FF', 'Image JPEG'], ['47 49 46 38', 'Image GIF'], ['25 50 44 46', 'Document PDF'], ['50 4B 03 04', 'Archive ZIP (ou document Word, Excel, OpenDocument)'], ['49 44 33', 'Musique MP3']];
export const typeReel = (hexa) => SIGNATURES.find(([s]) => hexa.startsWith(s))?.[1] || null;
