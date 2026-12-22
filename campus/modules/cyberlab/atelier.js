// Déroulé d'une salle du Cyber Lab : accueil, étapes, code du poste, bilan. Le même code sert dans le campus (fenêtre) et en page directe.
// Contenus : ateliers/<salle>/contenus/ · correction : moteur/validation.js · affichage des étapes : composants/ · dessins : graphismes.js
import { cadre, el } from '../atelier-cadre.js';
import { problemes, AGENTS } from './moteur/schema.js';
import { valider, estBonCode } from './moteur/validation.js';
import { nouvellePartie, relire, equipier, hasardId } from './moteur/partie.js';
import { resultat, csv } from './moteur/resultats.js';
import { COMPOSANTS } from './composants/index.js';
import { siteFictif, planEtAnnuaire, memo, tampon, GUIDES } from './graphismes.js';
import { composerAnnonce, lireAnnonce } from './composants/annonce.js';
import { ouvrirOutils, carnet } from './outils.js';
import { trouver, SITES } from './challenges.js';

const MODES = { entrainement: ['Entraînement', 'on voit tout de suite quoi revoir'], mission: ['Mission', 'on sait seulement combien de points sont à revoir'] };
const minuscule = (t) => t[0].toLowerCase() + t.slice(1); // garde les noms propres
const bouton = (t, f, c = '') => el('button', { type: 'button', class: 'b ' + c, onclick: f }, t);

export async function demarrer(salle) {
  const { campus, main } = await cadre({ id: salle.id, titre: salle.titre, sousTitre: salle.sousTitre });
  // Dans le campus, l'atelier est affiché dans une fenêtre : le retour la ferme et l'élève retrouve la salle 3D.
  const hote = () => (window.parent !== window ? window.hoteCyberLab : null), quitterPage = campus.quitter;
  campus.quitter = () => { compter(); hote() ? hote().fermer() : quitterPage(); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && hote()) { e.preventDefault(); campus.quitter(); } });

  // ---- missions publiées seulement, vérifiées avant d'être montrées
  const missions = [];
  for (const x of salle.missions.filter((m) => m.statut === 'pret')) {
    const m = (await x.charger()).default, p = [...problemes(m), ...m.etapes.filter((e) => !COMPOSANTS[e.type]).map((e) => `composant absent : ${e.type}`)];
    if (m.statut === 'pret' && !p.length) missions.push(m); else console.warn(`[cyberlab] ${x.id} non affichée`, p);
  }
  const lu = await campus.charger(), S = { v: 1, anonyme: /^anonyme-[0-9a-f]{12}$/.test(lu?.anonyme || '') ? lu.anonyme : hasardId(), missions: {}, autres: {} };
  for (const [id, p] of Object.entries(lu?.missions || {})) { const m = missions.find((y) => y.id === id); if (m) { const r = relire(m, p); if (r) S.missions[id] = r; } else S.autres[id] = p; }
  Object.assign(S.autres, lu?.autres && typeof lu.autres === 'object' ? lu.autres : {}); // mission retirée ou future : sa sauvegarde est gardée telle quelle
  const pasFaite = (m) => !S.missions[m.id]?.reussites;
  const voulue = new URLSearchParams(location.search).get('mission'), serie = (m) => m.serie || m.id, memeSerie = (m) => missions.filter((x) => serie(x) === serie(m)); // mission ou série demandée par le parcours express
  let M = missions.find((m) => m.id === voulue) || missions.find((m) => serie(m) === voulue && S.missions[m.id] && !S.missions[m.id].fin) || missions.find((m) => serie(m) === voulue) || missions.find((m) => S.missions[m.id] && !S.missions[m.id].fin && S.missions[m.id].ecran !== 'accueil') || missions.find(pasFaite) || missions[0], P = S.missions[M?.id] || null, depuis = 0;

  const garder = () => { campus.sauver(S); };
  const compter = () => { if (depuis && P && !P.fin) { P.secondes = Math.min(86400, P.secondes + Math.round((Date.now() - depuis) / 1000)); depuis = Date.now(); garder(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { compter(); depuis = 0; } else if (P && !P.fin && P.ecran !== 'accueil') depuis = Date.now(); });
  addEventListener('pagehide', compter);
  // Une série compte une fois : l'élève choisit son niveau, il n'a pas à faire les trois.
  const avancee = () => { const series = [...new Set(missions.map(serie))].map((x) => missions.filter((m) => serie(m) === x)), pas = (m) => m.seuil || m.etapes.length, total = (l) => Math.max(...l.map(pas)); campus.progres({ fait: series.reduce((t, l) => t + (l.some((m) => S.missions[m.id]?.reussites) ? total(l) : Math.max(...l.map((m) => Math.min(pas(m) - 1, S.missions[m.id]?.valides.length || 0)))), 0), total: series.reduce((t, l) => t + total(l), 0) }); };

  /** Remplace l'écran et place le focus sur son titre : lecteur d'écran et clavier repartent du bon endroit. */
  /** Espace insécable avant ? ! : ; et » dans les phrases, jamais dans le code ni dans les messages à étudier. */
  const insecables = (r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (/ [?!:;»]|« /.test(n.data) && !n.parentElement.closest('pre,code,textarea,output,.cyb-message,.cyb-sortie')) n.data = n.data.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } };
  function ecran(...contenu) { main.replaceChildren(...contenu.flat().filter(Boolean)); insecables(main); const h = main.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); }
  const guide = () => GUIDES[M.guide] || GUIDES.nagi, ouvrirPoste = () => M.poste.ouvrir || 'Ouvrir le poste 1';
  const parle = (...c) => el('div', { class: 'cyb-parle' }, guide().dessin(), el('div', {}, el('b', {}, guide().nom), ...c.map((t) => el('p', {}, t))));
  const temps = () => { const s = P.secondes + (depuis ? Math.round((Date.now() - depuis) / 1000) : 0); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; };
  const fragments = (petit) => el('div', { class: 'cyb-fragments' + (petit ? ' petit' : ''), role: 'img', 'aria-label': `Fragments du code : ${P.valides.map((id) => M.etapes.find((e) => e.id === id).fragment).join(', ') || 'aucun'}` }, M.etapes.map((e) => el('span', { class: P.valides.includes(e.id) ? '' : 'vide' }, P.valides.includes(e.id) ? e.fragment : '?')));

  const boutonOutils = () => bouton('🧰 Boîte à outils', () => ouvrirOutils(), 'leger');
  function fil() {
    if (M.libre) { const c = P.chrono ? el('li', { id: 'cyb-chrono' }, `⏱ ${temps()}`) : null; if (c) { const t = setInterval(() => { if (!c.isConnected) return clearInterval(t); c.textContent = `⏱ ${temps()}`; }, 1000); } return el('ol', { class: 'cyb-fil', 'aria-label': 'Avancée' }, el('li', { class: 'fait' }, `🚩 ${P.valides.length} flag${P.valides.length > 1 ? 's' : ''} sur ${M.etapes.length}`), el('li', {}, P.valides.length >= M.seuil ? 'Objectif atteint' : `Objectif : ${M.seuil} flags`), c); }
    const noms = [...M.etapes.map((e) => e.titre), ouvrirPoste()], ici = P.ecran === 'code' ? noms.length - 1 : P.etape, chrono = P.chrono ? el('li', { id: 'cyb-chrono' }, `⏱ ${temps()}`) : null;
    if (chrono) { const t = setInterval(() => { if (!chrono.isConnected) return clearInterval(t); chrono.textContent = `⏱ ${temps()}`; }, 1000); }
    return el('ol', { class: 'cyb-fil', 'aria-label': 'Avancée' }, noms.map((n, i) => el('li', { class: i < P.valides.length ? 'fait' : '', 'aria-current': i === ici ? 'step' : null }, `${i < P.valides.length ? '✓ ' : ''}${i + 1}. ${n}`)), chrono);
  }

  // ---------------------------------------------------------------- accueil
  function accueil() {
    depuis = 0;
    if (!M) { ecran(el('section', { class: 'carte' }, el('h2', {}, 'La salle est en préparation'), el('p', {}, 'Reviens bientôt !'))); return; }
    const reprise = P && !P.fin && P.ecran !== 'accueil', choix = { equipe: P?.equipe || 1, mode: P?.mode || M.modes[0], chrono: P?.chrono ?? !!M.libre };
    const groupe = (titre, nom, l) => el('fieldset', {}, el('legend', {}, titre), l.map(([v, t, d]) => el('label', { class: 'cyb-choix' }, el('input', { type: 'radio', name: nom, value: String(v), checked: choix[nom] === v, onchange: () => { choix[nom] = v; } }), el('span', {}, t, d ? el('small', {}, d) : null))));
    const lancer = () => { P = S.missions[M.id] = nouvellePartie(M, { ...choix, reussites: P?.reussites || 0 }); garder(); M.libre ? tableau() : etape(); };
    const series = [...new Set(missions.map(serie))], niveaux = memeSerie(M), changer = (m) => { M = m; P = S.missions[m.id] || null; accueil(); };
    ecran(series.length > 1 ? el('div', { class: 'rang', role: 'group', 'aria-label': 'Missions' }, series.map((x) => { const l = missions.filter((m) => serie(m) === x), m = l.find((y) => S.missions[y.id]?.reussites) || l[0]; return el('button', { type: 'button', class: 'b', 'aria-pressed': String(x === serie(M)), onclick: () => changer(l.find((y) => y === M) || l.find((y) => S.missions[y.id] && !S.missions[y.id].fin) || l[0]) }, `${S.missions[m.id]?.reussites ? '✓ ' : ''}${m.titre}`); })) : null,
      niveaux.length > 1 ? el('section', { class: 'carte cyb-niveaux' }, el('h3', {}, 'Choisis ton niveau'), el('div', { role: 'group', 'aria-label': 'Niveau' }, niveaux.map((m) => { const [icone, nom, texte] = AGENTS[m.agent]; return el('button', { type: 'button', 'data-agent': m.agent, 'aria-pressed': String(m === M), onclick: () => { changer(m); main.querySelector(`[data-agent=${m.agent}]`)?.focus({ preventScroll: true }); } }, el('span', { 'aria-hidden': 'true' }, icone), el('b', {}, `${S.missions[m.id]?.reussites ? '✓ ' : ''}${nom}`), el('small', {}, texte)); })), el('p', { class: 'note' }, 'Tous les niveaux sont ouverts. Tu peux changer quand tu veux.')) : null,
      el('section', { class: 'carte cyb-accueil' }, el('div', {}, el('h2', {}, `${M.sousTitre} : ${minuscule(M.titre)}`), parle(M.intro.dit)), M.intro.annonce ? siteFictif(M.intro.annonce) : el('div', {}, el('h3', {}, 'Tu vas apprendre à'), el('ul', { class: 'cyb-objectifs' }, M.objectifs.map((o) => el('li', {}, o.libelle))))),
      M.resume && !reprise ? el('details', { class: 'cyb-plan', open: !P?.reussites }, el('summary', {}, '📖 Les épisodes précédents'), el('ul', {}, M.resume.map((t) => el('li', {}, t)))) : null,
      reprise ? el('section', { class: 'carte' }, el('h2', {}, 'Une mission est en cours'), el('p', {}, `${M.libre ? 'Flags trouvés' : 'Étapes réussies'} : ${P.valides.length} sur ${M.etapes.length}.`), el('div', { class: 'rang' }, bouton('Reprendre', M.libre ? tableau : etape, 'fort'), bouton('Recommencer', () => { P = { ...P, ecran: 'accueil' }; accueil(); }, 'leger')))
        : el('section', { class: 'carte' }, el('h2', {}, P?.reussites ? 'Refaire la mission' : 'Former l’équipe'), el('div', { class: 'cyb-reglages' },
          groupe('Combien êtes-vous ?', 'equipe', [[1, 'Je joue seul·e'], [2, 'À deux'], [3, 'À trois'], [4, 'À quatre'], [5, 'À cinq']].slice(0, M.equipeMax || 3)), groupe('Quel mode ?', 'mode', M.modes.map((m) => [m, ...MODES[m]])), groupe('Avec le temps affiché ?', 'chrono', [[false, 'Sans chrono', 'prends ton temps'], [true, 'Afficher le temps', 'sans limite']])),
        el('div', { class: 'rang' }, bouton('Commencer', lancer, 'fort'), P?.fin ? bouton('Revoir le bilan', () => { P.ecran = 'bilan'; bilan(); }) : null, el('span', { class: 'note' }, `Durée : ${M.duree[0]} à ${M.duree[1]} minutes. Tout est fictif et reste sur cet appareil.`))));
  }

  // ---------------------------------------------------------------- étape
  function etape() {
    if (P.ecran === 'code') return code(); P.ecran = 'etape'; depuis ||= Date.now(); const libre = !!M.libre;
    const E = M.etapes[P.etape], fait = P.valides.includes(E.id), dit = el('div', { class: 'dit', role: 'status' }), zone = el('div', { class: 'rang' }), aide = el('ol', { class: 'cyb-indices', 'aria-live': 'polite' }), C = COMPOSANTS[E.type]({ etape: E, reponse: P.reponses[E.id], fige: fait, changer: (r) => { P.reponses[E.id] = r; dit.className = 'dit'; dit.textContent = ''; garder(); } });
    const bIndice = bouton('', () => { P.indices[E.id] = Math.min(4, (P.indices[E.id] || 0) + 1); garder(); indices(); });
    function indices() { const n = P.indices[E.id] || 0; aide.replaceChildren(...E.indices.slice(0, n).map((t) => el('li', {}, t))); bIndice.textContent = n >= 4 ? 'Tous les indices sont affichés' : n === 3 ? '💡 Voir la réponse expliquée' : `💡 Indice ${n + 1} sur 4`; bIndice.disabled = n >= 4; }
    const retours = (d) => el('ul', { class: 'cyb-retours' }, d.map((x) => el('li', {}, `${x.juste ? '✓' : '↻'} ${x.retour}`)));
    function reussie(v) {
      dit.className = 'dit ok'; dit.replaceChildren(el('b', {}, 'Bien vu !'), retours(v.details), el('p', {}, E.suite), libre ? null : el('p', {}, `Fragment du code gagné : ${E.fragment}`));
      if (libre) { const b = bouton('Revenir au tableau des défis', tableau, 'fort'); zone.replaceChildren(b); return b; }
      const suite = bouton(P.etape < M.etapes.length - 1 ? 'Étape suivante' : ouvrirPoste(), () => { if (P.etape < M.etapes.length - 1) { P.etape++; garder(); etape(); } else { P.ecran = 'code'; garder(); code(); } }, 'fort'); zone.replaceChildren(suite); return suite;
    }
    function verifier() {
      P.reponses[E.id] ??= C.depart?.(); const v = valider(E, P.reponses[E.id]), manque = v.complet ? C.manque?.() : v.message; if (manque) { dit.className = 'dit non'; dit.textContent = manque; return; }
      P.essais[E.id] = (P.essais[E.id] || 0) + 1; campus.journal(1);
      if (v.juste) { P.valides.push(E.id); garder(); avancee(); etape(); main.querySelector('.dit.ok')?.scrollIntoView({ block: 'nearest' }); main.querySelector('.rang .fort')?.focus({ preventScroll: true }); return; }
      const faux = v.details.filter((d) => !d.juste), conseil = P.essais[E.id] >= M.tentatives.aideApres && (P.indices[E.id] || 0) < 4 ? 'Besoin d’un coup de main ? Prends un indice, il ne coûte rien.' : 'Rien n’est perdu : change ta réponse et vérifie à nouveau.';
      dit.className = 'dit non'; if (P.mode === 'entrainement') C.montrer(v.details);
      dit.replaceChildren(el('b', {}, faux.length > 1 ? `${faux.length} points à revoir.` : 'Un point à revoir.'), P.mode === 'entrainement' ? retours(['trier', 'classer'].includes(E.type) ? v.details.filter((d) => d.juste) : E.type === 'chronologie' ? [] : v.details) : '', el('p', {}, conseil)); garder();
    }
    indices(); const n = P.equipe;
    ecran(fil(), el('section', { class: 'carte' }, el('h2', {}, libre ? `${E.icone} ${E.titre}` : `Étape ${P.etape + 1} : ${minuscule(E.titre)}`), el('p', {}, E.consigne),
      M.exemple && !P.etape && !fait ? el('details', { class: 'cyb-plan', open: M.agent === 'junior' }, el('summary', {}, `👀 ${M.exemple.titre}`), el('ol', {}, M.exemple.lignes.map((t) => el('li', {}, t)))) : null,
      n > 1 && !libre ? el('ul', { class: 'cyb-roles', 'aria-label': 'Rôles de l’étape' }, Array.from({ length: n }, (_, k) => el('li', {}, el('b', {}, `Équipier ${k + 1} : `), M.roles.map((r, i) => [r, i]).filter(([, i]) => equipier(i, P.etape, n) === k + 1).map(([r]) => `${r.icone} ${r.nom.toLowerCase()} (${E.roles[r.id]})`).join(' ; ')))) : null,
      C.noeud, M.plan ? planEtAnnuaire(M.plan) : memo(M.aide), dit, zone, fait ? null : aide), ...(libre ? [] : [el('p', { class: 'note' }, 'Fragments du code'), fragments(true)]));
    if (fait) { const v = valider(E, P.reponses[E.id]); if (v.juste) { C.montrer(v.details); reussie(v); } else { P.valides = libre ? P.valides.filter((i) => i !== E.id) : P.valides.slice(0, P.etape); garder(); etape(); } } // réponse absente d'une sauvegarde abîmée : l'étape est à refaire
    else zone.append(bouton('Vérifier', verifier, 'fort'), bIndice, ...(M.serie ? [boutonOutils()] : []), ...(libre ? [bouton('← Tableau des défis', tableau, 'leger')] : []));
  }

  // ---------------------------------------------------------------- CTF : tableau des défis, dans l'ordre que l'équipe veut
  function tableau() {
    P.ecran = 'tableau'; depuis ||= Date.now(); garder(); const n = P.equipe, assez = P.valides.length >= M.seuil;
    const finir = () => { compter(); depuis = 0; const nouvelle = !P.fin; P.fin = new Date().toISOString(); if (nouvelle) P.reussites++; P.ecran = 'bilan'; garder(); avancee(); campus.journal(M.recompense.palier); hote()?.maj?.(); bilan(true); };
    ecran(fil(), el('section', { class: 'carte' }, el('h2', {}, 'Tableau des défis'), el('p', {}, assez ? 'Objectif atteint ! Vous pouvez continuer, ou terminer et faire le point.' : `Choisissez un défi. Il faut ${M.seuil} flags sur ${M.etapes.length}.`),
      el('div', { class: 'cyb-defis' }, M.etapes.map((e, i) => { const ok = P.valides.includes(e.id), essais = P.essais[e.id] || 0; return el('button', { type: 'button', class: ok ? 'ok' : '', 'data-defi': e.id, onclick: () => { P.etape = i; garder(); etape(); } }, el('span', { 'aria-hidden': 'true' }, ok ? '🚩' : e.icone), el('b', {}, e.titre), el('small', {}, `Difficulté ${e.difficulte} sur 3`), el('small', {}, ok ? 'Flag trouvé' : essais ? `${essais} essai${essais > 1 ? 's' : ''}` : 'À découvrir')); })),
      el('div', { class: 'rang' }, assez ? bouton('🏁 Terminer et faire le point', finir, 'fort') : null, boutonOutils())),
    n > 1 ? el('section', { class: 'carte' }, el('h3', {}, 'Qui fait quoi ?'), el('ul', { class: 'cyb-taches' }, M.roles.map((r, i) => el('li', {}, el('span', { 'aria-hidden': 'true' }, r.icone), el('b', {}, `${r.nom} : équipier ${(i % n) + 1}`), el('small', {}, r.tache)))), el('p', { class: 'note' }, 'Changez de rôle après deux flags.')) : null,
    el('section', { class: 'carte' }, el('h3', {}, '📓 Carnet d’enquête'), carnet()));
  }

  // ---------------------------------------------------------------- code du poste
  function code() {
    P.ecran = 'code'; depuis ||= Date.now(); const n = M.etapes.length, dit = el('div', { class: 'dit', role: 'status' }), champ = el('input', { class: 'cyb-code', inputmode: 'numeric', autocomplete: 'off', maxlength: n, 'aria-label': `Code de jeu à ${n} chiffres`, oninput: () => { champ.value = champ.value.replace(/\D/g, ''); } });
    const ouvrir = (e) => { e?.preventDefault(); if (!champ.value) { dit.className = 'dit non'; dit.textContent = 'Recopie les fragments gagnés, dans l’ordre des étapes.'; return; } if (!estBonCode(M, champ.value)) { P.codeEssais++; garder(); dit.className = 'dit non'; dit.textContent = 'Ce n’est pas ce code. Inutile de deviner : les fragments sont affichés au-dessus.'; champ.select(); return; }
      compter(); depuis = 0; P.fin = new Date().toISOString(); P.reussites++; P.ecran = M.final ? 'final' : 'bilan'; garder(); avancee(); campus.journal(M.validation === 'auto' ? M.recompense.palier : 1); hote()?.maj?.(); M.final ? final() : bilan(true); };
    const touche = (t, f, nom) => el('button', { type: 'button', class: 'b', 'aria-label': nom, onclick: f }, t);
    ecran(fil(), el('section', { class: 'carte' }, el('h2', {}, ouvrirPoste()), el('p', {}, 'Il faut le code gagné pendant la mission. C’est un code de jeu, pas le mot de passe d’un compte.'), fragments(),
      el('form', { onsubmit: ouvrir }, champ, el('div', { class: 'cyb-pave', role: 'group', 'aria-label': 'Pavé numérique' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => touche(String(k), () => { if (champ.value.length < n) champ.value += k; })), touche('⌫', () => { champ.value = champ.value.slice(0, -1); }, 'Effacer un chiffre'), touche('0', () => { if (champ.value.length < n) champ.value += 0; })), el('button', { class: 'b fort' }, '🔓 Déverrouiller')), dit));
  }

  // ---------------------------------------------------------------- annonce à remettre en ordre
  function final() {
    P.ecran = 'final'; const A = composerAnnonce(M.final, P.annonce, (c) => { P.annonce = c; garder(); });
    ecran(el('section', { class: 'carte' }, el('h2', {}, M.final.titre), parle(M.final.dit), A.noeud, el('div', { class: 'rang' }, bouton('📢 Publier sur le grand écran', () => { P.annonce = A.valeur(); P.ecran = 'bilan'; garder(); hote()?.maj?.(); bilan(true); }, 'fort'))));
  }

  // ---------------------------------------------------------------- bilan
  function enregistrer(contenu, nom, type) { const u = URL.createObjectURL(new Blob([contenu], { type })), a = el('a', { href: u, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); }
  function bilan(nouveau) {
    const suivante = missions[missions.indexOf(M) + 1]; const B = M.bilan, T = B.titres || ['Ce qu’on sait', 'Ce qu’on ne sait pas', 'Ce qu’on fait ensuite'], R = resultat(M, P, S.anonyme), nom = `${M.id}-${S.anonyme}`, colonne = (t, l) => el('div', {}, el('h3', {}, t), el('ul', {}, l.map((x) => el('li', {}, x)))), manuel = M.validation === 'enseignante';
    ecran(el('section', { class: 'carte' }, el('div', { class: 'cyb-fin' }, tampon(M.recompense.tampon), el('div', {}, el('h2', {}, M.poste.titre), el('p', {}, M.poste.texte), el('p', { class: 'note' }, manuel ? 'Montre cet écran à ta professeure pour valider la mission.' : nouveau ? 'Ta réussite est inscrite dans ton passeport, à la page « Mes apprentissages ».' : 'Ta réussite est inscrite dans ton passeport.')))),
      M.final ? el('section', { class: 'carte cyb-accueil' }, el('div', {}, el('h2', {}, 'Sur le grand écran'), el('p', {}, 'Ton annonce est affichée dans le Cyber Lab.'), bouton('Changer l’annonce', () => { garder(); final(); })), siteFictif(lireAnnonce(M.final, P.annonce))) : null,
      el('section', { class: 'carte' }, el('h2', {}, B.titres ? 'Le point sur la mission' : 'Le point sur l’enquête'), el('div', { class: 'cyb-bilan' }, colonne(T[0], B.sait), colonne(T[1], B.ignore), colonne(T[2], B.ensuite)), parle(B.question),
        M.bonus ? el('div', { class: 'cyb-bonus' }, el('h3', {}, '⭐ Mission bonus, si tu en as envie'), el('p', {}, M.bonus)) : null,
        el('div', { class: 'rang' }, bouton('Revenir au campus', () => campus.quitter(), 'fort'), bouton('Refaire la mission', () => { P.ecran = 'accueil'; garder(); accueil(); }, 'leger'), suivante ? bouton(suivante.serie && serie(suivante) === serie(M) ? `Niveau suivant : ${AGENTS[suivante.agent][1]}` : `Mission suivante : ${minuscule(suivante.titre)}`, () => { M = suivante; P = S.missions[M.id] || null; accueil(); }) : null)),
      M.challenges?.length ? el('section', { class: 'carte' }, el('h2', {}, 'Pour aller plus loin, sur d’autres sites'), el('ul', { class: 'cyb-liens' }, M.challenges.map(trouver).filter(Boolean).map((c) => el('li', {}, el('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer' }, `${c.titre} ↗`), el('small', {}, [SITES[c.site], c.competence, c.duree && `environ ${c.duree} min`, c.langue === 'anglais' && 'en anglais', c.compte && c.compte !== 'aucun' && `compte : ${c.compte}`].filter(Boolean).join(' · '))))), el('p', { class: 'note' }, 'On s’entraîne seulement sur des sites prévus pour cela.')) : null,
      el('details', { class: 'cyb-plan' }, el('summary', {}, 'Enregistrer mes résultats sans mon nom'), el('p', {}, `Vérifications : ${R.attempts}. Indices : ${R.hintsUsed}. Temps : ${temps()}. Le fichier ne contient ni pseudo, ni classe. Il n’est envoyé à personne.`), el('div', { class: 'rang' }, bouton('Fichier CSV (tableur)', () => enregistrer(csv(R), nom + '.csv', 'text/csv;charset=utf-8')), bouton('Fichier JSON', () => enregistrer(JSON.stringify(R, null, 2), nom + '.json', 'application/json')))));
  }

  if (P?.ecran === 'bilan' && missions.length === 1) bilan(); else if (P?.ecran === 'final' && M.final) final(); else accueil();
}
