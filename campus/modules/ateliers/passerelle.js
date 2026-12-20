// Relie un module au contrat commun avec le campus : contexte, sauvegarde, journal, dépôt, décisions.
// Le module ne reçoit jamais la session, le code, le prénom ou le pseudo de l'élève.
import { lancer } from '../../contrat/v1/hote.js';
import { VERSION, ErreurContrat, identifiant, secrets } from '../../contrat/v1/contrat.js';
import { creationDepuisOeuvre, STATUTS } from '../../contrat/v1/migrations.js';
import { ouvrirAtelier } from '../atelier-sdk.js';
import * as session from '../identite/session.js';
import * as journal from '../parcours/journal.js';
import { local, profils } from '../noyau/stockage.js';
import { modulesCommuns } from './registre.js';
import { el } from '../noyau/ui.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), zone = $('zone'), dire = (t) => { $('etat').textContent = t; };
const ETATS = { local: 'Gardé sur cet appareil', 'a-jour': 'Enregistré', 'en-attente': 'Enregistrement…', envoi: 'Enregistrement…', 'hors-ligne': 'Hors ligne, gardé ici', deconnecte: 'Déconnecté, gardé ici' };
const CODES = { session: 'SESSION_EXPIRED', quota: 'QUOTA_EXCEEDED', taille: 'TOO_LARGE', format: 'INVALID_PAYLOAD', verrou: 'CREATION_LOCKED', reseau: 'NETWORK', occupe: 'NETWORK' };
const graine = (t) => { let a = 2166136261; for (const c of t) a = Math.imul(a ^ c.codePointAt(0), 16777619); return a >>> 0; };
const retour = () => { const r = q.get('retour'); location.href = /^[a-z0-9-]+\.html$/.test(r || '') ? r : 'eleves.html'; };

async function ouvrir() {
  zone.replaceChildren(el('p', { class: 'carte' }, 'Ouverture de l’atelier…'));
  const m = modulesCommuns.find((x) => x.id === q.get('module')); if (!m) throw new Error('Cet atelier n’existe pas.');
  const base = new URL(`../../${m.dossier}`, import.meta.url), r = await fetch(new URL('module-manifest.json', base)); if (!r.ok) throw new ErreurContrat('NETWORK'); const manifest = await r.json();
  const activityId = q.get('activite') || manifest.activities?.[0]?.activityId, activite = manifest.activities?.find((a) => a.activityId === activityId); if (!activite) throw new ErreurContrat('WRONG_ACTIVITY'); $('titre').textContent = activite.title; document.title = `${activite.title} · Imagine Campus`;
  const campus = await ouvrirAtelier({ id: activityId, schema: 1 }), eleve = session.eleve(), connecte = campus.estConnecte, apercu = m.statut !== 'pret'; campus.surEtat((e) => dire(ETATS[e] || '')); dire(apercu ? 'Aperçu : aucun dépôt' : ETATS[campus.etat]);
  let studentId = eleve?.id; if (!studentId) { const k = `imc.contrat.${profils.joueur()}`; studentId = local.lire(k) || 'local-' + identifiant().slice(0, 12); local.ecrire(k, studentId); }
  const garde = Object.assign({ contrat: VERSION, resultat: null, creations: {}, statuts: {} }, await campus.charger());
  let mission = null; if (connecte) try { mission = (await journal.accueil()).missions.find((x) => x.activite === activityId); } catch { /* hors ligne */ }
  const partie = q.get('partie') || mission?.detail, parameters = partie && /^[a-z0-9-]{1,40}$/.test(partie) ? { part: partie } : {};
  const permissions = manifest.permissions.filter((p) => p !== 'creation.submit' || (connecte && !apercu)), context = { schemaVersion: VERSION, activityId, studentId, classId: eleve && /^[A-Za-z0-9-]{1,12}$/.test(eleve.classe) ? eleve.classe : null, gradeLevel: eleve?.niveau || null, sessionId: identifiant(), mode: apercu ? 'preview' : mission ? 'assignment' : 'free', locale: 'fr-FR', seed: graine(studentId + activityId), parameters, permissions };

  const oeuvres = async () => { if (!connecte || apercu) return []; const l = []; for (let page = 0; page < 3; page++) { const d = await session.requete('oeuvres.miennes', { page, atelier: activityId }); l.push(...d.oeuvres); if (!d.suite) break; } return l; };
  let enLigne = []; try { enLigne = await oeuvres(); } catch { /* les brouillons suffisent */ }
  const creations = [...enLigne.map((o) => creationDepuisOeuvre(o, studentId)), ...Object.values(garde.creations).filter((c) => !enLigne.some((o) => o.id === c.creationId && STATUTS[o.statut] !== 'changes_requested'))];
  const etape = (f) => async (...a) => { try { return await f(...a); } catch (e) { throw e instanceof ErreurContrat ? e : new ErreurContrat(CODES[e.code] || 'INTERNAL', [], CODES[e.code] === 'INVALID_PAYLOAD' ? e.message : undefined); } };
  const service = {
    result: etape(async (type, x) => { garde.resultat = x; campus.sauver(garde); if (apercu) return {}; const total = Math.max(1, x.objectives.length), fait = x.objectives.filter((o) => o.status === 'achieved').length; if (type !== 'activity.started') campus.progres({ fait, total }); campus.journal(type === 'activity.completed' ? 2 : 1); return {}; }), // déclaré par l'atelier : jamais une validation
    save: etape(async (c) => { garde.creations[c.creationId] = { ...c, preview: null, assets: [] }; const k = Object.keys(garde.creations); if (k.length > 20) delete garde.creations[k[0]]; if (JSON.stringify(garde).length > 80000) { delete garde.creations[c.creationId]; throw new ErreurContrat('TOO_LARGE'); } campus.sauver(garde); return { validationStatus: 'draft' }; }),
    submit: etape(async (c) => { const o = await session.requete('oeuvre.deposer', { id: c.creationId, remplace: c.creationId, atelier: activityId, type: 'image', titre: c.title, contenu: c.preview.dataUrl, description: c.preview.alt, contexte: activite.objectives.map((x) => x.label).join(', ').slice(0, 200), fiche: { creationType: c.creationType, mathematicalParameters: c.mathematicalParameters, artisticParameters: c.artisticParameters, width: c.preview.width, height: c.preview.height } }); delete garde.creations[c.creationId]; garde.statuts[c.creationId] = STATUTS[o.statut]; campus.sauver(garde); return { validationStatus: STATUTS[o.statut] }; }),
  };
  zone.replaceChildren(); const fermer = async (e) => { if (e) return echec(e); await Promise.race([campus.vider(), new Promise((ok) => setTimeout(ok, 4000))]); retour(); }; $('retour').onclick = () => fermer();
  const module = await lancer({ manifest, base: base.href, context, creations, service, container: zone, integration: m.integration, surFermeture: fermer });

  // Décisions : lues sur le serveur, puis annoncées au module. Le navigateur ne décide de rien.
  const suivre = async () => { if (document.hidden || !connecte || apercu) return; try { for (const o of await oeuvres()) { const s = STATUTS[o.statut]; if (garde.statuts[o.id] === s) continue; const avant = garde.statuts[o.id]; garde.statuts[o.id] = s; campus.sauver(garde); if (s !== 'submitted' && (avant || !creations.some((c) => c.creationId === o.id))) module.decider({ creationId: o.id, validationStatus: s, message: secrets(o.mot).length ? '' : o.mot || '' }); } } catch { /* prochain passage */ } };
  for (const o of enLigne) garde.statuts[o.id] = STATUTS[o.statut]; setInterval(suivre, 60000); window.campusPasserelle = { context, suivre };
}
function echec(e) { console.warn('[campus] atelier', e); zone.replaceChildren(el('section', { class: 'carte' }, el('h2', {}, 'L’atelier ne s’est pas ouvert'), el('p', {}, e.message), el('div', { class: 'rang' }, el('button', { class: 'b fort', type: 'button', onclick: () => location.reload() }, 'Réessayer'), el('button', { class: 'b', type: 'button', onclick: retour }, 'Retour au campus')))); }
$('retour').onclick = retour; ouvrir().catch(echec);
