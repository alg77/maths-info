// Labo Algoréa : accueil par couleur, défi (plateau, blocs ou Python), préparation au vrai concours. Sauvegarde par atelier-sdk.js.
import { cadre, el } from '../atelier-cadre.js';
import { COULEURS, NIVEAUX, niveau as trouver, deCouleur, ceintures, POUR_CEINTURE } from './niveaux.js';
import { jouer, ACTIONS } from './monde.js';
import * as Pr from './programme.js';
import { plateau } from './plateau.js';
import { editeur, editeurPython } from './editeur.js';
import { jouerPython, preparer, diagnostic, telecharger, FICHIERS } from './python.js';
import { ENTRAINEMENTS, SEUILS } from './concours-algorea.js';
import { CONCOURS } from '../cyberlab/concours.js';
import { etat as etatConcours } from '../cyberlab/champions.js';
const bouton = (t, f, c = '', x = {}) => el('button', { type: 'button', class: 'b ' + c, onclick: f, ...x }, t), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function demarrer() {
  const { campus, main } = await cadre({ id: 'labo-algo', titre: 'Labo des algorithmes', sousTitre: 'Algorithm Lab · アルゴリズム' }), hote = () => (window.parent !== window ? window.hoteCyberLab : null), quitter = campus.quitter;
  campus.quitter = () => (hote() ? hote().fermer() : quitter()); addEventListener('keydown', (e) => { if (e.key === 'Escape' && hote() && !/TEXTAREA|INPUT|SELECT/.test(e.target.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); campus.quitter(); } });
  const lu = (await campus.charger()) || {}, objet = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), entier = (n, m) => Math.max(0, Math.min(m, Math.floor(Number(n) || 0)));
  const S = { v: 1, niveaux: {}, programmes: {}, langue: lu.langue === 'python' ? 'python' : 'blocs' };
  for (const n of NIVEAUX) { const a = objet(objet(lu.niveaux)[n.id]), p = objet(objet(lu.programmes)[n.id]); if (Object.keys(a).length) S.niveaux[n.id] = { ok: a.ok === true, court: a.court === true, essais: entier(a.essais, 9999), indices: entier(a.indices, 4) }; if (Object.keys(p).length) S.programmes[n.id] = { ...(p.blocs && n.blocs ? { blocs: Pr.relire(p.blocs, n) } : {}), ...(typeof p.python === 'string' ? { python: p.python.slice(0, 6000) } : {}) }; }
  const garder = () => campus.sauver(S), suivi = (n) => (S.niveaux[n.id] ||= { ok: false, court: false, essais: 0, indices: 0 }); let arreter = () => {};
  const ecran = (...c) => { arreter(); main.replaceChildren(...c.flat().filter(Boolean)); const h = main.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); };
  const ceinture = (c, petit) => el('span', { class: 'alg-ceinture' + (petit ? ' petite' : ''), 'aria-hidden': 'true', style: { cssText: `--c:${c.fond};--b:${c.bord}` } });
  const onglets = (ici) => el('div', { class: 'rang', role: 'group', 'aria-label': 'Labo' }, bouton('🤖 Les défis', accueil, '', { 'aria-pressed': String(ici === 'defis') }), bouton('🏁 Le vrai concours', concours, '', { 'aria-pressed': String(ici === 'concours') }));

  // ---------------------------------------------------------------- accueil
  function accueil() {
    const gagnees = ceintures(S.niveaux);
    ecran(onglets('defis'), el('section', { class: 'carte alg-entree' }, el('div', {}, el('h2', {}, 'Programme Boulon, le robot du fablab'), el('p', {}, 'Comme au concours Algoréa, les défis sont rangés par couleur. Choisis une ceinture : elles sont toutes ouvertes.'), el('p', { class: 'note' }, `Quatre défis réussis sur six donnent la ceinture. Tes ceintures : ${gagnees.length ? gagnees.map((g) => COULEURS.find((c) => c.id === g).titre.replace('Ceinture ', '')).join(', ') : 'aucune pour l’instant'}.`)), el('div', { class: 'alg-portrait', 'aria-hidden': 'true' }, portrait())),
      COULEURS.map((c) => { const l = deCouleur(c.id), n = l.filter((x) => S.niveaux[x.id]?.ok).length; return el('section', { class: 'carte alg-couleur', 'data-couleur': c.id }, el('div', { class: 'alg-titre' }, ceinture(c), el('div', {}, el('h2', {}, c.titre, ' ', el('small', {}, c.jp)), el('p', {}, `${c.pour}. ${c.notions.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(', ')}.`)), el('b', { class: 'alg-compte' + (n >= POUR_CEINTURE ? ' ok' : '') }, n >= POUR_CEINTURE ? `✓ ${n} sur ${l.length}` : `${n} sur ${l.length}`)),
        el('div', { class: 'alg-defis' }, l.map((x, i) => { const f = S.niveaux[x.id]; return el('button', { type: 'button', 'data-defi': x.id, class: f?.ok ? 'ok' : '', onclick: () => defi(x) }, el('b', {}, `${i + 1}. ${x.titre}`), el('small', {}, f?.ok ? (f.court ? '⭐ ⚡ réussi, programme court' : '⭐ réussi') : f?.essais ? 'en cours' : 'à découvrir')); })), fiche(c)); }));
  }
  const fiche = (c) => el('details', { class: 'alg-fiche' }, el('summary', {}, '📖 Fiche de connaissances'), el('div', {}, c.fiche.map(([t, d, code]) => el('div', {}, el('b', {}, t), el('p', {}, d), el('pre', {}, code)))));
  const portrait = () => { const p = plateau(); p.poser({ carte: ['>oA'] }); return p.noeud; };

  // ---------------------------------------------------------------- défi
  function defi(N) {
    const c = COULEURS.find((x) => x.id === N.couleur), liste = deCouleur(N.couleur), rang = liste.indexOf(N), f = suivi(N), M = (S.programmes[N.id] ||= {}); let langue = N.python ? 'python' : S.langue, gi = 0, etats = N.grilles.map(() => null), minuterie = 0, lecture = null, vitesse = 2;
    if (N.blocs) M.blocs ||= Pr.vide(); const T = plateau(); T.poser(N.grilles[0]);
    const dit = el('div', { class: 'dit', role: 'status' }), pas = el('p', { class: 'alg-discret alg-pas' }), zone = el('div'), taille = el('p', { class: 'alg-discret' }), aide = el('ol', { class: 'alg-indices', 'aria-live': 'polite' }), grilles = el('div', { class: 'alg-grilles', role: 'group', 'aria-label': 'Grilles' }), suite = el('div', { class: 'rang' });
    let ed = null, py = null;
    const compter = () => { if (langue === 'blocs') { const n = Pr.compter(M.blocs); taille.textContent = n ? `${n} bloc${n > 1 ? 's' : ''}. Étoile ⚡ avec ${N.court} blocs ou moins.` : `Étoile ⚡ avec ${N.court} blocs ou moins.`; } else taille.textContent = `Étoile ⚡ avec ${N.court} instructions ou moins (sans compter import et def).`; };
    const change = () => { garder(); compter(); if (etats.some(Boolean)) { etats = N.grilles.map(() => null); dessinerGrilles(); } if (dit.textContent) { dit.className = 'dit'; dit.textContent = ''; suite.replaceChildren(); } if (lecture) { stop(); T.poser(N.grilles[gi]); } };
    function dessinerGrilles() { grilles.replaceChildren(...(N.grilles.length > 1 ? N.grilles.map((_, i) => el('button', { type: 'button', class: etats[i] ? (etats[i].ok ? 'ok' : 'non') : '', 'aria-pressed': String(i === gi), onclick: () => { stop(); gi = i; T.poser(N.grilles[i]); dessinerGrilles(); if (etats[i]) dire(i); } }, `${etats[i] ? (etats[i].ok ? '✓ ' : '✗ ') : ''}Grille ${i + 1}`)) : [])); }
    // ---- lecture d'une trace
    const stop = () => { clearTimeout(minuterie); if (lecture) { lecture = null; ed?.figer(false); boutons(); } pas.textContent = ''; };
    function montrer() { const t = lecture.r.trace[lecture.k]; T.image(t); ed?.montrer(t.bloc); pas.textContent = `${t.ligne ? `Ligne ${t.ligne} · ` : ''}${{ depart: 'Départ', avancer: 'Boulon avance', tourner: 'Boulon pivote', allumer: 'Lumière !', ramasser: 'Colis ramassé', deposer: 'Colis livré', annoncer: 'Boulon annonce', erreur: 'Oups !' }[t.quoi]} · étape ${lecture.k} sur ${lecture.r.trace.length - 1}`; }
    function avance() { if (!lecture) return; if (lecture.k >= lecture.r.trace.length - 1) { const fin = lecture.fin; clearTimeout(minuterie); const dernier = lecture.r.trace.at(-1); lecture = null; ed?.figer(false); boutons(); T.image(dernier); pas.textContent = ''; fin?.(); return; } lecture.k++; montrer(); if (!lecture.manuel) minuterie = setTimeout(avance, calme ? 60 : [700, 380, 150][vitesse - 1]); }
    function lire(i, r, fin, manuel) { stop(); gi = i; T.poser(N.grilles[i]); dessinerGrilles(); lecture = { r, k: 0, fin, manuel }; ed?.figer(true); boutons(); montrer(); if (!manuel) minuterie = setTimeout(avance, 250); }
    function dire(i) { const r = etats[i]; dit.className = 'dit ' + (r.ok ? 'ok' : 'non'); dit.replaceChildren(el('b', {}, r.ok ? (N.grilles.length > 1 ? `La grille ${i + 1} est réussie.` : 'Réussi !') : N.grilles.length > 1 ? `Grille ${i + 1} : pas encore.` : 'Pas encore.'), ...r.messages.map((t) => el('p', {}, t)), r.sortie ? el('pre', { class: 'alg-sortie' }, r.sortie) : ''); }
    // ---- exécution
    let occupe = false;
    async function executer(manuel) {
      if (occupe) return; stop(); suite.replaceChildren(); const vide = langue === 'blocs' ? !M.blocs.principal.length : !(M.python || '').replace(/^\s*(from|import|#).*$/gm, '').trim(); if (vide) { dit.className = 'dit non'; dit.textContent = 'Ton programme est vide. Commence par un premier geste.'; return; }
      occupe = true; boutons(); let l = [], instructions = 0;
      if (langue === 'blocs') { l = N.grilles.map((g) => jouer(g, (m) => Pr.executer(M.blocs, m, N))); instructions = Pr.compter(M.blocs); }
      else { dit.className = 'dit'; dit.textContent = 'Python travaille… Le premier lancement peut prendre une minute avec un Wi-Fi lent.'; for (const g of N.grilles) { const r = await jouerPython(M.python, g); if (r.panne) { occupe = false; boutons(); console.warn('[labo-algo] python', r.panne); if (main.contains(zone)) enPanne(dit, () => executer(manuel), N.blocs ? () => { langue = S.langue = 'blocs'; garder(); dit.className = 'dit'; dit.textContent = ''; programme(); } : null); return; } l.push(r); instructions = r.instructions || instructions; if (!r.trace.length) { l = N.grilles.map(() => r); break; } } }
      occupe = false; if (!main.contains(zone)) return; f.essais = Math.min(9999, f.essais + 1); campus.journal(1); etats = l; const rate = l.findIndex((r) => !r.ok), i = rate >= 0 ? rate : gi; dit.className = 'dit'; dit.textContent = '';
      if (!l[i].trace.length) { gi = i; dessinerGrilles(); boutons(); dire(i); garder(); return; }
      lire(i, l[i], () => { if (rate >= 0) { dire(i); if (f.essais >= 3 && f.indices < 4) dit.append(el('p', {}, 'Besoin d’un coup de main ? Prends un indice, il ne coûte rien.')); } else gagne(instructions); garder(); }, manuel);
    }
    function gagne(instructions) {
      const avant = ceintures(S.niveaux), court = instructions <= N.court; f.ok = true; f.court ||= court; garder(); campus.progres({ fait: NIVEAUX.filter((x) => S.niveaux[x.id]?.ok).length, total: NIVEAUX.length }); const apres = ceintures(S.niveaux), neuve = apres.find((x) => !avant.includes(x)); if (apres.length) campus.journal(apres.includes('orange') || apres.includes('verte') ? 3 : 2); hote()?.maj?.();
      dit.className = 'dit ok'; dit.replaceChildren(el('b', {}, N.grilles.length > 1 ? 'Bravo ! Toutes les grilles sont réussies.' : 'Bravo, défi réussi !'), el('p', {}, court ? `⭐ ⚡ Et ton programme est court : ${instructions}.` : `⭐ Ton programme a ${instructions} ${langue === 'blocs' ? 'blocs' : 'instructions'}. Peux-tu descendre à ${N.court} ?`), etats[gi].sortie ? el('pre', { class: 'alg-sortie' }, etats[gi].sortie) : '', neuve ? el('p', { class: 'alg-gagnee' }, ceinture(COULEURS.find((x) => x.id === neuve)), el('b', {}, `${COULEURS.find((x) => x.id === neuve).titre} obtenue !`)) : '');
      const s = liste[rang + 1] || deCouleur(COULEURS[COULEURS.indexOf(c) + 1]?.id)[0]; suite.replaceChildren(s ? bouton(liste[rang + 1] ? 'Défi suivant' : 'Première épreuve de la couleur suivante', () => defi(s), 'fort') : bouton('Retour aux défis', accueil, 'fort')); suite.firstChild.focus({ preventScroll: true });
    }
    // ---- commandes
    const bJouer = bouton('▶ Lancer', () => (lecture ? (lecture.manuel ? (lecture.manuel = false, boutons(), avance()) : (lecture.manuel = true, clearTimeout(minuterie), boutons())) : executer(false)), 'fort', { id: 'alg-lancer' }), bPas = bouton('Pas à pas', () => { if (!lecture) return executer(true); lecture.manuel = true; clearTimeout(minuterie); boutons(); avance(); }), bZero = bouton('⏮ Début', () => { stop(); T.poser(N.grilles[gi]); }), bVite = el('label', { class: 'alg-vitesse' }, 'Vitesse ', el('input', { type: 'range', min: 1, max: 3, step: 1, value: 2, 'aria-label': 'Vitesse du robot', oninput: (e) => { vitesse = Number(e.target.value); } }));
    function boutons() { bJouer.textContent = lecture ? (lecture.manuel ? '▶ Continuer' : '⏸ Pause') : '▶ Lancer'; bJouer.disabled = bPas.disabled = occupe; bPas.textContent = lecture?.manuel ? 'Étape suivante' : 'Pas à pas'; }
    const bIndice = bouton('', () => { f.indices = Math.min(4, f.indices + 1); garder(); indices(); }); function indices() { aide.replaceChildren(...N.indices.slice(0, f.indices).map((t) => el('li', {}, t))); bIndice.textContent = f.indices >= 4 ? 'Tous les indices sont affichés' : `💡 Indice ${f.indices + 1} sur 4`; bIndice.disabled = f.indices >= 4; } indices();
    // ---- blocs ou Python
    function programme() {
      stop(); ed = py = null; const choix = N.python ? null : el('div', { class: 'rang', role: 'group', 'aria-label': 'Langage' }, [['blocs', '🧩 Blocs'], ['python', '🐍 Python']].map(([k, t]) => bouton(t, () => { if (langue === k) return; langue = S.langue = k; garder(); etats = N.grilles.map(() => null); T.poser(N.grilles[gi]); dessinerGrilles(); dit.className = 'dit'; dit.textContent = ''; suite.replaceChildren(); programme(); }, '', { 'aria-pressed': String(langue === k), 'data-langue': k })));
      if (langue === 'blocs') { ed = editeur({ niveau: N, programme: M.blocs, changer: change }); const code = el('pre', { class: 'alg-traduction' }), voir = el('details', { class: 'alg-fiche' }, el('summary', {}, '🐍 Mon programme en Python'), code); voir.addEventListener('toggle', () => { code.textContent = Pr.enPython(M.blocs, N); }); zone.replaceChildren(choix, el('p', { class: 'alg-discret' }, 'Touche un bloc pour l’ajouter. Touche un bloc du programme pour le déplacer ou l’enlever.'), ed.palette, ed.dit, ed.noeud, taille, el('div', { class: 'rang' }, bouton('Tout effacer', () => { if (Pr.compter(M.blocs)) ed.effacer(); }, 'leger')), voir); }
      else {
        const caps = N.python ? ['obstacleDevant', 'surArrivee', 'surNombre'] : N.capteurs || [], gestes = N.python ? ['avancer', 'pivoterDroite', 'pivoterGauche', 'allumer'] : N.blocs.filter((b) => Pr.SIMPLES[b]).map((b) => Pr.SIMPLES[b]), autres = [...(N.python || N.lire || N.id === 'jaune-5' ? ['lireNombre()'] : []), ...(N.grilles.some((g) => g.annonces) ? ['annoncer()'] : []), ...(N.grilles.some((g) => g.plan) ? ['lirePlan()'] : []), ...(N.grilles.some((g) => g.pasMax) ? ['lireCarte()'] : [])];
        M.python ??= N.depart || 'from robot import *\n\n'; py = editeurPython({ code: M.python, mots: ['    ', ...gestes.map((g) => `${g}()\n`), ...caps.map((x) => `${x}()`), ...autres, 'for loop in range():', 'while not ', 'if ', 'else:'], changer: (t) => { M.python = t; change(); } });
        zone.replaceChildren(...[choix, el('p', { class: 'alg-discret' }, 'Les commandes à toucher s’écrivent à l’endroit du curseur. Touche Échap puis Tab pour sortir de la zone au clavier.'), py.noeud, taille, el('div', { class: 'rang' }, N.blocs ? bouton('Partir de mes blocs', () => { if (Pr.compter(M.blocs)) py.remplacer(Pr.enPython(M.blocs, N)); }, 'leger') : null, bouton('Recommencer', () => py.remplacer(N.depart || 'from robot import *\n\n'), 'leger'), bouton('Python ne marche pas ?', python, 'leger'))].filter(Boolean)); preparer();
      }
      compter(); boutons();
    }
    ecran(el('div', { class: 'rang alg-fil' }, bouton('← Les défis', accueil, 'leger'), ceinture(c, true), el('span', {}, `${c.titre} · ${rang + 1} sur ${liste.length}`)), el('section', { class: 'carte' }, el('h2', {}, N.titre), el('p', {}, N.texte), el('div', { class: 'alg-deux' }, el('div', { class: 'alg-gauche' }, grilles, T.noeud, el('div', { class: 'rang' }, bJouer, bPas, bZero, bVite), pas, dit, suite, el('div', { class: 'rang' }, bIndice), aide), el('div', { class: 'alg-droite' }, zone)), fiche(c)));
    arreter = () => { clearTimeout(minuterie); lecture = null; arreter = () => {}; }; dessinerGrilles(); programme();
  }

  // ---------------------------------------------------------------- Python ne démarre pas
  async function enPanne(ou, encore, blocs) {
    ou.className = 'dit non'; ou.replaceChildren(el('b', {}, 'Python n’a pas démarré.'), el('p', {}, 'Ton programme est gardé. Je cherche pourquoi…')); const l = await diagnostic(), k = l.find((x) => !x.ok);
    ou.replaceChildren(el('b', {}, 'Python n’a pas démarré.'), el('p', {}, 'Ton programme est gardé.'), el('ul', { class: 'alg-controles' }, l.map((x) => el('li', {}, `${x.ok ? '✓' : '✗'} ${x.nom}`))), el('p', {}, k.aide), el('div', { class: 'rang' }, bouton('Réessayer', encore, 'fort'), blocs ? bouton('🧩 Continuer en blocs', blocs) : bouton('🧩 Un défi en blocs', () => { S.langue = 'blocs'; garder(); accueil(); })));
  }
  /** Charge Python à l'avance et vérifie qu'il répond. Sert aussi à préparer un poste avant une séance. */
  function python() {
    const barre = el('progress', { max: 1, value: 0, 'aria-label': 'Téléchargement de Python' }), dit = el('div', { class: 'dit', role: 'status' }), mo = Math.round(FICHIERS.reduce((s, f) => s + f[1], 0)); let marche = false;
    const go = async () => { if (marche) return; marche = true; dit.className = 'dit'; dit.textContent = 'Téléchargement…'; const t = performance.now(); try { await telecharger((x) => { barre.value = x; }); dit.textContent = 'Python démarre…'; const r = await jouerPython('from robot import *\navancer()\nprint(6 * 7)', { carte: ['>A'] }); if (r.panne || !r.ok || !/42/.test(r.sortie)) throw new Error(r.panne || 'réponse inattendue'); if (!main.contains(dit)) return; dit.className = 'dit ok'; dit.replaceChildren(el('b', {}, 'Python est prêt sur cet appareil.'), el('p', {}, `En ${Math.round((performance.now() - t) / 1000)} secondes. Boulon a avancé d’une case et 6 × 7 donne bien 42.`), bouton('Voir les défis', accueil, 'fort')); } catch (e) { console.warn('[labo-algo] python', e); if (main.contains(dit)) await enPanne(dit, go, null); } marche = false; };
    ecran(el('div', { class: 'rang' }, bouton('← Les défis', accueil, 'leger')), el('section', { class: 'carte' }, el('h2', {}, 'Préparer Python'), el('p', {}, `Python pèse environ ${mo} Mo. Une fois chargé, il démarre plus vite.`), barre, dit)); go();
  }

  // ---------------------------------------------------------------- le vrai concours
  function concours() {
    const A = CONCOURS.find((c) => c.id === 'algorea'), e = A && etatConcours(A), lien = (l) => el('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, el('b', {}, `${l.titre} ↗`), el('small', {}, l.texte));
    ecran(onglets('concours'), el('section', { class: 'carte' }, el('h2', {}, 'Algoréa, le concours'), e ? el('p', {}, el('b', { class: 'alg-compte ok' }, e.texte)) : null, el('p', {}, 'Une épreuve dure 45 minutes, en Scratch, en Blockly ou en Python. En blanche et en jaune, on peut jouer à deux.'),
      el('h3', {}, 'Passer à la couleur suivante'), el('div', { class: 'alg-seuils' }, SEUILS.map(([id, s]) => { const c = COULEURS.find((x) => x.id === id); return el('div', {}, ceinture(c, true), el('span', {}, `${c.titre.replace('Ceinture ', '')} : ${s}`)); })), el('p', {}, 'Dès que le score est atteint, on peut essayer la couleur suivante l’heure d’après.')),
      el('section', { class: 'carte' }, el('h2', {}, 'S’entraîner comme au concours'), el('p', {}, 'Ces liens s’ouvrent sur les sites des organisateurs. Les blocs s’y assemblent en les faisant glisser : essaie au moins une fois avant le jour J.'), el('div', { class: 'alg-liens' }, ENTRAINEMENTS.map(lien))),
      el('section', { class: 'carte' }, el('h2', {}, 'Le jour J'), el('ul', {}, ['Garde ton code de participant : il sert pendant tout le concours, et il est secret.', 'N’utilise jamais deux codes : c’est un motif de disqualification.', 'Lis tous les sujets, puis commence par la version la plus facile de chacun.', 'Avant de coder, raconte la solution à voix basse, avec des mots simples.', 'Teste souvent, après chaque petit ajout.'].map((t) => el('li', {}, t)))));
  }
  const p = new URLSearchParams(location.search), voulu = trouver(p.get('defi')); voulu ? defi(voulu) : p.get('partie') === 'concours' ? concours() : p.get('partie') === 'python' ? python() : accueil();
}
