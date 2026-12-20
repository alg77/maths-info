// Modèle d'atelier : tout ce qu'un atelier doit faire avec le campus tient dans ces lignes.
import { ouvrirAtelier } from '../../modules/atelier-sdk.js';
const $ = (id) => document.getElementById(id), N = 8, toile = $('toile'), x = toile.getContext('2d'), COULEURS = ['#fffdf8', '#c8343b', '#f6d77b', '#9fb79b'];
const ETATS = { local: 'Enregistré sur cet appareil.', 'a-jour': 'Enregistré dans ton espace.', 'en-attente': 'Enregistrement…', envoi: 'Enregistrement…', 'hors-ligne': 'Pas de réseau : ton travail est gardé sur cet appareil.', deconnecte: 'Ta connexion a expiré : reconnecte-toi depuis le campus.' };

const campus = await ouvrirAtelier({ id: 'exemple-lanterne', schema: 1 });
let partie = (await campus.charger()) ?? { cases: Array(N * N).fill(0) };
$('qui').textContent = campus.eleve ? `${campus.eleve.prenom} · ${campus.eleve.nomClasse}` : 'Sans connexion';
campus.surEtat((e) => { $('etat').textContent = ETATS[e]; });

const c = toile.width / N;
const dessiner = () => partie.cases.forEach((v, i) => { x.fillStyle = COULEURS[v]; x.fillRect((i % N) * c, Math.floor(i / N) * c, c, c); x.strokeStyle = '#d8c9a8'; x.strokeRect((i % N) * c, Math.floor(i / N) * c, c, c); });
toile.onclick = (e) => { const r = toile.getBoundingClientRect(), i = Math.floor((e.clientY - r.top) / r.height * N) * N + Math.floor((e.clientX - r.left) / r.width * N); partie.cases[i] = (partie.cases[i] + 1) % COULEURS.length; dessiner(); campus.sauver(partie); };
$('vider').onclick = () => { partie = { cases: Array(N * N).fill(0) }; dessiner(); campus.sauver(partie); };
$('deposer').onclick = async (e) => { e.target.disabled = true; try { await campus.deposer({ titre: 'Ma lanterne', image: toile }); $('etat').textContent = 'Déposée ! Elle sera visible après validation.'; } catch (x2) { $('etat').textContent = x2.message; } finally { e.target.disabled = false; } };
$('quitter').onclick = () => campus.quitter();
dessiner();
