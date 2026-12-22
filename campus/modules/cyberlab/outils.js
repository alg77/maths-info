// Boîte à outils du Cyber Lab. Tout est calculé dans le navigateur : aucun texte, aucun fichier n'est envoyé.
// Deux modes : « Découverte » montre les étapes, « Autonome » donne seulement le résultat.
import { el } from '../noyau/ui.js';
import { ALPHABET, decaler, compter } from './moteur/cesar.js';
import * as C from './moteur/codages.js';
const champ = (nom, valeur, f, x = {}) => { const e = el(x.long ? 'textarea' : 'input', { class: 'cyb-outil-champ', rows: x.long ? 3 : null, type: x.long ? null : 'text', autocomplete: 'off', spellcheck: 'false', maxlength: x.max || 4000, inputmode: x.nombre ? 'numeric' : null, 'aria-label': nom, oninput: () => f(e.value) }); e.value = valeur; return { noeud: el('label', { class: 'cyb-outil-ligne' }, el('b', {}, nom), e), e }; };
const sortie = () => el('output', { class: 'cyb-sortie', 'aria-live': 'polite' }), etapes = (...l) => el('div', { class: 'cyb-explique' }, el('h3', {}, 'Ce que fait l’outil'), l.flat().map((x) => (typeof x === 'string' ? el('p', {}, x) : x)));
const segments = (nom, l, actif, f) => { const g = el('div', { class: 'cyb-bascule', role: 'group', 'aria-label': nom }, l.map(([id, t]) => el('button', { type: 'button', class: 'b', 'aria-pressed': String(id === actif), onclick: (e) => { [...g.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); f(id); } }, t))); return g; };
const table = (tete, l) => el('div', { class: 'cyb-defile', tabindex: 0 }, el('table', { class: 'cyb-table' }, el('thead', {}, el('tr', {}, tete.map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, l.map((r) => el('tr', {}, r.map((c) => el('td', {}, c)))))));

const OUTILS = [
  { id: 'cesar', icone: '🔐', titre: 'César et ROT13', faire(z, d) {
    let t = d ? 'SAKURA' : '', k = d ? 3 : 13, s = 1; const o = sortie(), x = el('div'), cle = el('input', { type: 'range', min: 0, max: 25, value: k, 'aria-label': 'Clé', oninput: () => { k = Number(cle.value); maj(); } }), n = el('b', { class: 'cyb-cle' });
    const maj = () => { n.textContent = k === 13 ? 'Clé 13 : ROT13' : `Clé ${k}`; const m = C.majuscules(t); o.textContent = decaler(m, s * k); x.replaceChildren(d ? etapes(`${s > 0 ? 'Chiffrer, c’est avancer' : 'Déchiffrer, c’est reculer'} de ${k} rang${k > 1 ? 's' : ''}. Après Z, on repart à A.`, table(['Lettre', 'Calcul du rang', 'Résultat'], [...m].filter((c) => ALPHABET.includes(c)).slice(0, 6).map((c) => { const i = ALPHABET.indexOf(c); return [c, `(${i} ${s > 0 ? '+' : '−'} ${k}) modulo 26 = ${(i + s * k + 26) % 26}`, decaler(c, s * k)]; }))) : ''); };
    z.append(segments('Sens', [[1, 'Chiffrer'], [-1, 'Déchiffrer']], 1, (v) => { s = v; maj(); }), champ('Texte', t, (v) => { t = v; maj(); }, { long: true }).noeud, el('div', { class: 'cyb-outil-ligne' }, n, el('div', { class: 'cyb-reglage' }, cle), el('button', { type: 'button', class: 'b leger', onclick: () => { k = 13; cle.value = 13; maj(); } }, 'ROT13')), o, x); maj();
  } },
  { id: 'nombres', icone: '🔢', titre: 'Binaire, décimal, hexadécimal', faire(z, d) {
    const x = el('div'), L = [['Décimal', 10, /[^0-9]/g], ['Binaire', 2, /[^01]/g], ['Hexadécimal', 16, /[^0-9a-f]/gi]].map(([nom, base, non]) => { const c = champ(nom, '', (v) => { const p = v.replace(non, '').slice(0, base === 2 ? 32 : base === 16 ? 8 : 9); if (p !== v) c.e.value = p; poser(p ? parseInt(p, base) : null, c.e); }, { max: 40 }); return { ...c, base }; });
    const poser = (n, source) => { for (const { e, base } of L) if (e !== source) e.value = n == null ? '' : n.toString(base).toUpperCase(); if (!d || n == null) { x.replaceChildren(); return; } const b = n.toString(2), h = n.toString(16).toUpperCase(); x.replaceChildren(etapes(`${n} = ${[...b].map((c, i) => (c === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean).join(' + ') || 0}`, `En hexadécimal : ${[...h].map((c, i) => `${parseInt(c, 16)} × ${16 ** (h.length - 1 - i)}`).join(' + ')}`, 'Astuce : quatre bits donnent exactement un chiffre hexadécimal.')); };
    z.append(...L.map((l) => l.noeud), x); if (d) poser(42);
  } },
  { id: 'octets', icone: '💡', titre: 'Texte et octets', faire(z, d) {
    let t = d ? 'Été' : '', mode = 'vers'; const o = sortie(), x = el('div'), zone = champ('Texte, ou octets à lire', t, (v) => { t = v; maj(); }, { long: true });
    const maj = () => { if (mode === 'vers') { const h = C.enHexa(t).split(' ').filter(Boolean); o.replaceChildren(...[['Décimal', h.map((y) => parseInt(y, 16)).join(' ')], ['Hexadécimal', h.join(' ')], ['Binaire', C.enBinaire(t)]].map(([n, v]) => el('div', {}, el('small', {}, n), v || '…'))); x.replaceChildren(d && t ? etapes('Chaque caractère simple occupe un octet, selon la table ASCII. Les accents en occupent deux ou plus : c’est la norme UTF-8.', table(['Caractère', 'Octets (hexadécimal)'], [...t].slice(0, 8).map((c) => [c === ' ' ? '(espace)' : c, C.enHexa(c)]))) : ''); return; }
      const p = t.trim(), bin = /^[01\s]+$/.test(p) && p.replace(/\s/g, '').length % 8 === 0, l = p.split(/[\s,;]+/), dec = !bin && l.every((y) => /^\d{2,3}$/.test(y) && Number(y) < 256) && l.some((y) => y.length === 3 || Number(y) > 31), hex = !bin && C.depuisHexa(p); const r = [bin && ['Lu en binaire', C.depuisBinaire(p)], dec && ['Lu en décimal', C.depuisHexa(l.map((y) => Number(y).toString(16).padStart(2, '0')).join(''))], hex && ['Lu en hexadécimal', hex]].filter(Boolean); o.replaceChildren(...(!p ? ['…'] : r.length ? r.map(([n, v]) => el('div', {}, el('small', {}, n), v)) : ['Je ne reconnais pas d’octets ici.'])); x.replaceChildren(d ? etapes('L’outil essaie chaque lecture possible. À toi de garder celle qui a un sens.') : ''); };
    z.append(segments('Sens', [['vers', 'Texte vers octets'], ['depuis', 'Octets vers texte']], 'vers', (v) => { mode = v; maj(); }), zone.noeud, o, x, el('details', { class: 'cyb-plan' }, el('summary', {}, 'Table ASCII'), el('div', { class: 'cyb-ascii' }, Array.from({ length: 95 }, (_, i) => el('span', {}, el('b', {}, i ? String.fromCharCode(32 + i) : 'espace'), ` ${32 + i}`))))); maj();
  } },
  { id: 'base64', icone: '📦', titre: 'Base64', faire(z, d) {
    let t = d ? 'Oui' : '', mode = 'vers'; const o = sortie(), x = el('div');
    const maj = () => { o.textContent = mode === 'vers' ? C.enBase64(t) || '…' : t.trim() ? C.depuisBase64(t) ?? 'Ce texte n’est pas du Base64 valable.' : '…'; if (!d || mode !== 'vers' || !t) { x.replaceChildren(d ? etapes('Pour décoder, on fait le chemin inverse : chaque caractère redonne 6 bits, que l’on regroupe par 8.') : ''); return; } const e = C.etapesBase64(t.slice(0, 6)); x.replaceChildren(etapes('1. On écrit les octets : ' + e.huit.join(' '), '2. On regroupe les bits par six, et on lit chaque nombre dans la table de 64 signes.', table(['Paquet de 6 bits', 'Nombre', 'Signe'], e.six.map((s, i) => [s, String(parseInt(s, 2)), e.signes[i]])), '3. On complète avec = pour finir un groupe de quatre signes.', 'Il n’y a aucune clé : ce n’est pas une protection.')); };
    z.append(segments('Sens', [['vers', 'Encoder'], ['depuis', 'Décoder']], 'vers', (v) => { mode = v; maj(); }), champ('Texte', t, (v) => { t = v; maj(); }, { long: true, max: 20000 }).noeud, o, x); maj();
  } },
  { id: 'vigenere', icone: '🎡', titre: 'Vigenère', faire(z, d) {
    let t = d ? 'LE CLUB' : '', k = d ? 'JEU' : '', s = 1; const o = sortie(), x = el('div');
    const maj = () => { o.textContent = C.vigenere(t, k, s) || '…'; const cle = C.majuscules(k).replace(/[^A-Z]/g, ''); if (!d || !cle) { x.replaceChildren(); return; } let n = 0; x.replaceChildren(etapes('Chaque lettre de la clé donne un décalage de César : A = 0, B = 1, C = 2…', table(['Lettre', 'Clé', 'Décalage', 'Résultat'], [...C.majuscules(t)].filter((c) => ALPHABET.includes(c)).slice(0, 8).map((c) => { const q = cle[n++ % cle.length], r = ALPHABET.indexOf(q); return [c, q, `${s > 0 ? '+' : '−'} ${r}`, decaler(c, s * r)]; })))); };
    z.append(segments('Sens', [[1, 'Chiffrer'], [-1, 'Déchiffrer']], 1, (v) => { s = v; maj(); }), champ('Texte', t, (v) => { t = v; maj(); }, { long: true }).noeud, champ('Clé (un mot)', k, (v) => { k = v; maj(); }, { max: 40 }).noeud, o, x); maj();
  } },
  { id: 'frequences', icone: '📊', titre: 'Fréquence des lettres', faire(z, d) {
    let t = d ? 'Les élèves du club cherchent des indices dans les messages.' : ''; const g = el('div', { class: 'cyb-barres', role: 'img' }), x = el('p', { class: 'cyb-compte' });
    const maj = () => { const n = compter(C.majuscules(t)), total = Object.values(n).reduce((a, b) => a + b, 0), max = Math.max(1, ...Object.values(n)), tri = Object.entries(n).filter((y) => y[1]).sort((a, b) => b[1] - a[1]); g.setAttribute('aria-label', 'Fréquences : ' + tri.map(([c, v]) => `${c} ${v}`).join(', ')); g.replaceChildren(...Object.entries(n).map(([c, v]) => el('span', { class: 'cyb-barre-lettre' }, el('small', {}, v || ''), el('i', { style: { height: `${(v / max) * 110 + 3}px` } }), c))); x.textContent = total ? `${total} lettres. Les plus fréquentes : ${tri.slice(0, 5).map(([c, v]) => `${c} (${Math.round((v / total) * 100)} %)`).join(', ')}.` : 'Écris ou colle un texte.'; };
    z.append(champ('Texte', t, (v) => { t = v; maj(); }, { long: true }).noeud, g, x, d ? etapes('En français, le E représente environ une lettre sur sept. Dans un texte chiffré par substitution, la barre la plus haute cache donc souvent le E.', 'Plus le texte est long, plus la mesure est fiable.') : ''); maj();
  } },
  { id: 'empreinte', icone: '🧾', titre: 'Empreinte SHA-256', faire(z, d) {
    let t = d ? 'bonjour' : ''; const o = sortie(), x = el('div');
    const maj = () => { const e = C.empreinte(t); o.textContent = e; if (!d) return; const v = t ? t[0] === t[0].toUpperCase() ? t[0].toLowerCase() + t.slice(1) : t[0].toUpperCase() + t.slice(1) : 'a', f = C.empreinte(v); x.replaceChildren(etapes('Une empreinte a toujours 64 caractères hexadécimaux, même pour un livre entier. On ne peut pas revenir au texte.', `Un seul détail change, et tout change. Voici l’empreinte de « ${v} » :`, el('code', { class: 'cyb-sortie' }, f), `Caractères identiques à la même place : ${[...e].filter((c, i) => c === f[i]).length} sur 64.`)); };
    z.append(champ('Texte', t, (v) => { t = v; maj(); }, { long: true }).noeud, o, x); maj();
  } },
  { id: 'fichier', icone: '📷', titre: 'Métadonnées d’un fichier', faire(z, d) {
    const x = el('div', { 'aria-live': 'polite' }); z.append(el('p', {}, 'Choisis un de tes fichiers. Il est lu ici, sur ton appareil, et n’est envoyé à personne.'), el('input', { type: 'file', 'aria-label': 'Fichier à examiner', onchange: async (e) => { const f = e.target.files[0]; if (!f) return; try { x.replaceChildren(await examiner(f, d)); } catch { x.replaceChildren(el('p', {}, 'Ce fichier n’a pas pu être lu.')); } } }), x, d ? etapes('Le nom et la date viennent de ton appareil. Les premiers octets donnent le vrai type. Les photos JPEG contiennent souvent une partie « Exif » : appareil, date, et parfois le lieu.', 'Beaucoup d’applications et de réseaux effacent ces informations à l’envoi. Leur absence ne prouve donc rien.') : '');
  } },
  { id: 'html', icone: '🌐', titre: 'Loupe à code HTML', faire(z, d) {
    let t = d ? '<h1>Le club Thé</h1>\n<!-- commander du matcha -->\n<img src="the.png" alt="une théière bleue">\n<p hidden>Réunion annulée</p>\n<p>Bienvenue !</p>' : ''; const x = el('div', { 'aria-live': 'polite' });
    const maj = () => { const doc = new DOMParser().parseFromString(t, 'text/html'), l = []; const w = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT); while (w.nextNode()) l.push(['Commentaire', w.currentNode.data.trim()]); for (const e of doc.querySelectorAll('*')) { const n = `<${e.localName}>`; if (e.hidden || e.type === 'hidden') l.push([`Élément caché ${n}`, e.value || e.textContent.trim()]); for (const a of e.attributes) if (/^(alt|title|placeholder|content)$|^data-/.test(a.name)) l.push([`${a.name} de ${n}`, a.value]); if (e.localName === 'script') l.push(['Script', e.textContent.trim().slice(0, 300) || e.getAttribute('src') || '']); } for (const e of doc.querySelectorAll('script,style,[hidden]')) e.remove();
      x.replaceChildren(el('h3', {}, 'Texte visible'), el('p', { class: 'cyb-sortie' }, doc.body.textContent.replace(/\s+/g, ' ').trim() || '…'), el('h3', {}, 'Ce qu’un visiteur ne voit pas forcément'), l.length ? table(['Où', 'Quoi'], l.slice(0, 40)) : el('p', {}, 'Rien de particulier.')); };
    z.append(champ('Code HTML', t, (v) => { t = v; maj(); }, { long: true, max: 60000 }).noeud, x, d ? etapes('L’outil lit le code sans l’exécuter. Il sépare le texte visible du reste : commentaires, attributs, éléments cachés, scripts.', 'Sur ordinateur, « Afficher le code source de la page » montre le code d’une vraie page.') : ''); maj();
  } },
  { id: 'carnet', icone: '📓', titre: 'Carnet d’enquête', faire(z) { z.append(carnet()); } },
];

/** Notes de l'équipe : gardées jusqu'à la fermeture de l'onglet, jamais dans le passeport. */
const CLE = 'imc.carnet-enquete'; let memoire = null;
const lireNotes = () => { if (memoire != null) return memoire; try { return sessionStorage.getItem(CLE) || ''; } catch { return ''; } };
export function carnet() {
  const t = el('textarea', { class: 'cyb-outil-champ', rows: 8, maxlength: 8000, 'aria-label': 'Notes de l’équipe', placeholder: 'Défi :\nCe qu’on a essayé :\nCe qu’on a trouvé :', oninput: () => { memoire = t.value; try { sessionStorage.setItem(CLE, t.value); } catch { /* gardé en mémoire */ } } }); t.value = lireNotes();
  return el('div', {}, t, el('p', { class: 'note' }, 'Ces notes disparaissent quand on ferme l’onglet. Télécharge-les pour les garder.'), el('button', { type: 'button', class: 'b', onclick: () => { const u = URL.createObjectURL(new Blob([t.value], { type: 'text/plain;charset=utf-8' })), a = el('a', { href: u, download: 'carnet-enquete.txt' }); (t.closest('dialog') || document.body).append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); } }, 'Télécharger mes notes'));
}

async function examiner(f, d) {
  const o = new Uint8Array(await f.slice(0, 262144).arrayBuffer()), hexa = [...o.slice(0, 16)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' '), reel = C.typeReel(hexa), l = [['Nom', f.name], ['Taille', `${f.size.toLocaleString('fr-FR')} octets`], ['Dernière modification', new Date(f.lastModified).toLocaleString('fr-FR')], ['Premiers octets', hexa || 'fichier vide'], ['Type d’après ces octets', reel || 'non reconnu, peut-être du texte']];
  if (reel === 'Image PNG' && o.length > 24) { const v = new DataView(o.buffer); l.push(['Dimensions', `${v.getUint32(16)} × ${v.getUint32(20)} pixels`]); } if (reel === 'Image JPEG') l.push(...exif(o));
  return el('div', {}, table(['Information', 'Valeur'], l), d && l.some((x) => x[0] === 'Position GPS') ? el('p', { class: 'dit non' }, 'Cette photo indique un lieu précis. Pense à retirer la position avant de la partager.') : null);
}
/** Lecture prudente des champs Exif utiles d'un JPEG. */
export function exif(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength), r = []; let p = 2;
  try {
    while (p < o.length - 10 && o[p] === 0xff) { const taille = v.getUint16(p + 2); if (o[p + 1] === 0xe1 && String.fromCharCode(...o.slice(p + 4, p + 8)) === 'Exif') {
      const b = p + 10, petit = v.getUint16(b) === 0x4949, u16 = (a) => v.getUint16(b + a, petit), u32 = (a) => v.getUint32(b + a, petit), noms = { 0x010f: 'Marque', 0x0110: 'Appareil', 0x0131: 'Logiciel', 0x0132: 'Date du fichier', 0x9003: 'Date de prise de vue' };
      const table2 = (a) => { const m = new Map(); for (let i = 0, n = Math.min(200, u16(a)); i < n; i++) { const e = a + 2 + i * 12; m.set(u16(e), e); } return m; }, texte = (e) => { const n = Math.min(120, u32(e + 4)), a = n > 4 ? u32(e + 8) : e + 8; return String.fromCharCode(...o.slice(b + a, b + a + n)).replace(/\0.*$/, '').trim(); };
      const un = table2(u32(4)), lire = (m) => { for (const [k, n] of Object.entries(noms)) if (m.has(Number(k))) { const t = texte(m.get(Number(k))); if (t) r.push([n, t]); } }; lire(un); if (un.has(0x8769)) lire(table2(u32(un.get(0x8769) + 8)));
      if (un.has(0x8825)) { const g = table2(u32(un.get(0x8825) + 8)), deg = (e) => { const a = u32(e + 8); return [0, 1, 2].reduce((s, i) => s + u32(a + i * 8) / (u32(a + i * 8 + 4) || 1) / 60 ** i, 0); }; if (g.has(2) && g.has(4)) r.push(['Position GPS', `${deg(g.get(2)).toFixed(4)}° ${texte(g.get(1))}, ${deg(g.get(4)).toFixed(4)}° ${texte(g.get(3))}`]); } break;
    } p += 2 + taille; }
  } catch { /* bloc abîmé : on garde ce qui a été lu */ }
  return r.length ? r : [['Données de la photo', 'aucune trouvée']];
}

/** Boîte à outils complète, à placer où l'on veut. */
export function boiteOutils(premier = 'cesar') {
  let mode = 'decouverte', actif = OUTILS.find((o) => o.id === premier) || OUTILS[0]; const zone = el('div', { class: 'cyb-outil' }), liste = el('div', { class: 'cyb-outils-liste', role: 'group', 'aria-label': 'Outils' });
  const montrer = () => { [...liste.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.outil === actif.id))); const z = el('div'); actif.faire(z, mode === 'decouverte'); zone.replaceChildren(el('h3', {}, `${actif.icone} ${actif.titre}`), z); };
  liste.append(...OUTILS.map((o) => el('button', { type: 'button', class: 'b', 'data-outil': o.id, onclick: () => { actif = o; montrer(); if (matchMedia('(max-width:820px)').matches) zone.scrollIntoView({ block: 'start' }); } }, el('span', { 'aria-hidden': 'true' }, o.icone), o.titre))); montrer();
  return el('div', { class: 'cyb-outils' }, segments('Mode', [['decouverte', 'Découverte : montre les étapes'], ['autonome', 'Autonome : le résultat seulement']], mode, (m) => { mode = m; montrer(); }), el('div', { class: 'cyb-outils-corps' }, liste, zone));
}
/** Fenêtre par-dessus la mission : l'élève garde son énoncé. */
let fenetre = null;
export function ouvrirOutils(premier) {
  if (!fenetre?.isConnected) { fenetre = el('dialog', { class: 'cyb-dialogue', 'aria-label': 'Boîte à outils' }, el('div', { class: 'cyb-dialogue-tete' }, el('h2', {}, '🧰 Boîte à outils'), el('button', { type: 'button', class: 'b leger', onclick: () => fenetre.close() }, 'Fermer')), boiteOutils(premier)); fenetre.addEventListener('keydown', (e) => e.stopPropagation()); document.body.append(fenetre); }
  fenetre.showModal();
}
