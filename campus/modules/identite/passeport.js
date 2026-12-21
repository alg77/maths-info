// Passeport du personnage : un fichier que l'élève garde. Il contient sa progression dans le campus et dans les ateliers.
// Tout se passe sur l'appareil : rien n'est envoyé, aucun compte n'est nécessaire.
import { el, dialogue } from '../noyau/ui.js';
import { local, profils, PREFIXE } from '../noyau/stockage.js';
import { lireLabos, remettreLabos } from '../avancee/suivi.js';

const FAMILLES = /^imc\.((?:atelier|progres)\.[a-z0-9-]{2,40}|journal|contrat)\.(.+)$/, NOM = /^[\w.:-]{1,80}$/, IMAGE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const estObjet = (x) => !!x && typeof x === 'object' && !Array.isArray(x), texte = (x, n) => String(x ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n), proprietaire = (id) => profils.liste().find((p) => p.id === id)?.eleve || 'j-' + id;
let avecLabos = false; // coché par l'élève dans la fenêtre de sauvegarde

/** Ce que les modules ajoutent au fichier du campus. */
export function exporter(id) {
  const qui = proprietaire(id), modules = {}; for (const k of local.cles()) { const m = FAMILLES.exec(k); if (m && m[2] === qui) { const v = local.lire(k); modules[m[1]] = m[1].startsWith('atelier.') && v ? { ...v, aEnvoyer: false } : v; } }
  const labos = lireLabos(avecLabos ? null : profils.liste().find((p) => p.id === id)?.name || ''); return { modules, ...(Object.keys(labos).length ? { labos } : {}) };
}
export function importer(id, f) { for (const [k, v] of Object.entries(f.modules || {})) if (FAMILLES.test(`imc.${k}.x`)) local.ecrire(`imc.${k}.j-${id}`, v); remettreLabos(f.labos); }

/** Un fichier peut venir de n'importe où : seuls les champs connus, de taille raisonnable, sont gardés. */
export function verifier(f) {
  if (!estObjet(f) || f.format !== 'imagine-campus') throw new Error('Ce fichier n’est pas un passeport du campus.');
  if (f.version != null && ![1,2].includes(f.version)) throw Error('Version de passeport inconnue. Conserve le fichier.');
  if (!['profil','famille'].includes(f.type)) throw Error('Type de passeport inconnu.');
  const autre = local.lire((PREFIXE==='campus.'?'campusE.':'campus.')+'profiles',[]);
  const propre = (x) => {
    if (!estObjet(x) || !estObjet(x.profile)) throw new Error('Ce passeport est abîmé.'); const p = x.profile, r = { ...x, profile: { id: /^p[a-z0-9]{4,24}$/.test(p.id) ? p.id : 'p' + Date.now().toString(36), name: texte(p.name, 18) || 'Joueur', avatar: texte(p.avatar, 8) || '🐾', created: Number(p.created) || Date.now(), kids: p.kids === true } };
    // Les clés j-id du SDK sont communes aux deux éditions. Une copie change de propriétaire.
    if(autre.some(a=>a.id===r.profile.id))r.profile.id='p'+crypto.getRandomValues(new Uint32Array(2)).join('');
    if(x.data?.imagineCreate!=null){
      const o=x.data.imagineCreate;
      if(o.schema!=='imagine.matsuri'||!['1.0.0','2.0.0','2.1.0','2.2.0'].includes(o.version)||!estObjet(o.h)||!estObjet(o.p)||!estObjet(o.context)||!Array.isArray(o.gallery))throw Error('Ateliers incompatibles. Conserve le fichier.');
    }
    if (p.icon) r.profile.icon = texte(p.icon, 12); if (IMAGE.test(p.portrait || '')) r.profile.portrait = p.portrait; if (p.recovery === true) r.profile.recovery = true;
    r.data = {}; for (const [k, v] of Object.entries(estObjet(x.data) ? x.data : {})) if (NOM.test(k)) r.data[k] = v;
    r.photos = (Array.isArray(x.photos) ? x.photos : []).filter((q) => estObjet(q) && IMAGE.test(q.url || '')).slice(0, 300).map((q) => ({ id: texte(q.id, 30), url: q.url, caption: texte(q.caption, 200), tag: texte(q.tag, 30), date: Number(q.date) || 0 }));
    r.modules = {}; for (const [k, v] of Object.entries(estObjet(x.modules) ? x.modules : {})) if (FAMILLES.test(`imc.${k}.x`)) r.modules[k] = v;
    const l = {}; for (const n of ['sql', 'poo']) { const y = x.labos?.[n]; if (estObjet(y) && estObjet(y.donnees) && texte(y.qui, 60)) l[n] = { qui: texte(y.qui, 60), donnees: Object.fromEntries(Object.entries(y.donnees).filter(([k]) => NOM.test(k))) }; } r.labos = l; return r;
  };
  if (f.type === 'famille') return { ...f, profiles: (Array.isArray(f.profiles) ? f.profiles : []).slice(0, 40).map(propre) }; return propre(f);
}
if (typeof window !== 'undefined') window.campusPasseport = { exporter, importer, verifier };

const jour = () => new Date().toLocaleDateString('fr-CA'), nomFichier = () => 'imagine-passeport-'+new Date().toISOString().slice(0,19).replace('T','-').replaceAll(':','')+'.json';
const bilan = (f) => { const s = Object.keys(f.data?.stamps || {}).length, a = Object.keys(f.modules?.journal || {}).filter((k) => !k.startsWith('festival-')).length; return [`Salles visitées : ${s}`, `Activités commencées : ${a}`, f.photos?.length ? `Photos : ${f.photos.length}` : ''].filter(Boolean).join(' · '); };

/** Fenêtre « Sauvegarder mon passeport ». Le fichier est préparé d'avance : Safari exige un partage immédiat après le toucher. */
export async function sauvegarder(id=profils.actif()) {
  const p = profils.liste().find((x) => x.id === id), d = dialogue({ id: 'imcSauver', titre: 'Sauvegarder mon passeport', sousTitre: p?.name || '', largeur: 520 }, el('p', {}, 'Préparation…')); let fichier = null, contenu = null; avecLabos = false;
  const autres = [].filter((l) => !Object.values(lireLabos(p?.name || '')).some((m) => m.qui === l.qui)), preparer = async () => { contenu = await window.campusSauvegarde.exporter(id); fichier = new File([JSON.stringify(contenu)], nomFichier(p.name), { type: 'application/json' }); };
  const note = () => profils.ecrire('sauvegarde', jour()), fini = (t) => { note(); etat.textContent = t; }, etat = el('p', { class: 'imc-note', role: 'status' });
  const telecharger = () => { const u = URL.createObjectURL(fichier), a = el('a', { href: u, download: fichier.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); fini(`Fichier créé : ${fichier.name}`); };
  try { await preparer(); } catch (e) { console.warn('[campus] passeport', e); d.corps.replaceChildren(el('p', { class: 'imc-err' }, 'Le passeport n’a pas pu être préparé. Recharge la page et réessaie.')); return; }
  let partage = false; try { partage = !!navigator.canShare?.({ files: [fichier] }); } catch { /* indisponible */ }
  d.corps.replaceChildren(el('p', {}, bilan(contenu)), el('p', {}, 'Enregistre ce fichier pour retrouver ton personnage plus tard, ou sur un autre appareil. Sur iPad, il va dans l’app Fichiers.'),
    autres.length ? el('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', minHeight: '44px' } }, el('input', { type: 'checkbox', onchange: async (e) => { const c = e.target; c.disabled = true; avecLabos = c.checked; await preparer(); c.disabled = false; } }), `Ajouter les exercices SQL ou POO de « ${[...new Set(autres.map((l) => l.qui))].join(' », « ')} »`) : null,
    el('div', { class: 'imc-rang' }, partage ? el('button', { class: 'imc-b', type: 'button', onclick: async () => { try { await navigator.share({ files: [fichier], title: 'Mon passeport du campus' }); fini('Passeport partagé.'); } catch (e) { if (e.name !== 'AbortError') etat.textContent = 'Le partage n’a pas marché : utilise Télécharger.'; } } }, 'Partager…') : null, el('button', { class: 'imc-b fort', type: 'button', onclick: telecharger }, 'Télécharger')), etat);
  d.corps.querySelector('.fort').focus();
}

/** Reprendre un personnage depuis son fichier. surReussite(id) : le personnage est prêt. */
export function reprendre(surReussite) {
  const zone = el('div', { role: 'status' }), choix = el('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Fichier du passeport', onchange: () => lire(choix.files[0]) }), d = dialogue({ id: 'imcReprendre', titre: 'J’ai un passeport', sousTitre: 'Reprendre mon personnage', largeur: 520 }, el('p', {}, 'Choisis ton fichier « passeport… ». Sur iPad, il est dans l’app Fichiers, souvent dans Téléchargements.'), choix, zone);
  async function lire(f) {
    if (!f) return; zone.replaceChildren('Lecture…'); let x; try { if (f.size > 4e7) throw new Error('Ce fichier est trop lourd pour être un passeport.'); try { x = JSON.parse(await f.text()); } catch { throw new Error('Ce fichier est illisible.'); } x = verifier(x); if (x.type !== 'profil') throw new Error('Ce fichier contient plusieurs joueurs : utilise « Famille et sauvegardes ».'); } catch (e) { zone.replaceChildren(el('p', { class: 'imc-err' }, e.message)); return; }
    const deja = profils.liste().find((p) => p.id === x.profile.id), bouton = (t, fort, f2) => el('button', { class: 'imc-b' + (fort ? ' fort' : ''), type: 'button', onclick: f2 }, t);
    const prendre = async (remplacer) => { try { placer(x); if (remplacer) for (const k of local.cles()) { const m = FAMILLES.exec(k); if (m && m[2] === 'j-' + x.profile.id) local.effacer(k); } const [id] = await window.campusSauvegarde.importer(x, { replace: remplacer }); d.fermer(); surReussite(id); } catch (e) { zone.replaceChildren(el('p', { class: 'imc-err' }, e.message)); } };
    zone.replaceChildren(el('div', { class: 'imc-reprise' }, x.profile.portrait ? el('img', { src: x.profile.portrait, alt: '' }) : el('span', {}, x.profile.avatar), el('div', {}, el('b', {}, x.profile.name), el('small', {}, `Sauvegardé le ${new Date(Number(x.date) || Date.now()).toLocaleDateString('fr-FR')}. ${bilan(x)}`))),
      ...(deja ? [el('p', {}, `« ${deja.name} » est déjà sur cet appareil. Reprendre le passeport efface sa progression d’ici.`), el('div', { class: 'imc-rang' }, bouton('Garder les deux', true, () => prendre(false)), bouton('Remplacer par le passeport', false, () => prendre(true)))] : [el('div', { class: 'imc-rang' }, bouton('Reprendre ce personnage', true, () => prendre(false)))])); zone.querySelector('button').focus();
  }
}
/** Vérifie qu'il reste assez de place avant d'écrire quoi que ce soit. */
function placer(x) { const n = JSON.stringify([x.profile, x.data, x.modules, x.labos]).length; try { localStorage.setItem('imc.place', 'x'.repeat(n)); } catch { throw new Error('Il n’y a plus assez de place sur cet appareil. Supprime un ancien joueur, puis réessaie.'); } finally { try { localStorage.removeItem('imc.place'); } catch { /* rien */ } } }

export async function telechargerProfil(id){
 try{
  const contenu=await window.campusSauvegarde.exporter(id)
  if(!contenu||contenu.profile?.id!==id)throw Error()
  const url=URL.createObjectURL(new Blob([JSON.stringify(contenu)],{type:'application/json'}))
  const a=el('a',{href:url,download:nomFichier()})
  ;(document.querySelector('dialog[open]')||document.body).append(a)
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),12000)
 }catch{alert('Passeport indisponible. Garde la page ouverte et réessaie.')}
}
