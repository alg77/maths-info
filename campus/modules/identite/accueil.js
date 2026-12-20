// Écran d'accueil de l'édition élèves, sans compte : continuer avec son personnage, ou le reprendre depuis son passeport.
import { el, poserStyle } from '../noyau/ui.js';
import { onglet, profils, local, PREFIXE } from '../noyau/stockage.js';
import * as session from './session.js';
import { reprendre } from './passeport.js';
const $ = (id) => document.getElementById(id);

export function installerReprise() {
  const etape = $('wStep1'), suite = $('wStep2'), grille = $('profGrid'); if (!etape || !suite || !grille) return; poserStyle();
  const titre = etape.querySelector('h3'), zone = el('div', { id: 'imcContinuer' }), texteTitre = [...titre.childNodes].map((n) => n.cloneNode(true)), dernier = () => { const l = profils.liste().filter((p) => !p.recovery && !p.eleve); return l.find((p) => p.id === profils.actif()) || l.find((p)=>p.id===local.lire(PREFIXE+'lastPlayed')) || null; };
  const dessiner = () => {
    const p = session.estActif() && session.eleve() ? null : dernier(); zone.replaceChildren(...(p ? [el('button', { class: 'imc-continuer', type: 'button', onclick: () => continuer(p) }, p.portrait ? el('img', { src: p.portrait, alt: '' }) : el('span', { 'aria-hidden': 'true' }, p.avatar), el('div', {}, el('b', {}, `Continuer avec ${p.name}`), el('small', {}, 'reprendre là où tu t’étais arrêté')))] : []));
    if(p)zone.append(el('button',{class:'btn ghost sm',id:'ouvrirCreate',onclick:()=>import('../ateliers/create.js').then(m=>m.ouvrir('',p.id))},'✿ Mes ateliers'));
    if(p)zone.append(el('button',{class:'btn ghost sm',id:'exportCreate',onclick:async()=>{
     try{
      const data=await window.campusSauvegarde.exporter(p.id);
      if(!data)throw Error();
      const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      const a=el('a',{href:url,download:'passeport-campus.json'});zone.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
     }catch{alert('Export impossible. Essaie depuis le journal du campus.')}
    }},'↓ Mon passeport'));
    titre.replaceChildren(...(p ? ['Ou choisir un autre personnage'] : texteTitre.map((n) => n.cloneNode(true))));
  };
  titre.before(zone); const b = el('button', { class: 'btn ghost sm', type: 'button', id: 'imcPasseport', onclick: () => reprendre((id) => { onglet.ecrire('imc.direct', id); profils.choisir(id); location.reload(); }) }, '📂 J’ai un passeport'); $('bFamily').before(b);
  $('bFamily').textContent = '⚙️ Gérer les joueurs'; new MutationObserver(dessiner).observe(grille, { childList: true }); session.surChangement(dessiner); dessiner();

  // Un pseudo suffit : rien n'invite à écrire son vrai nom.
  const champ = $('pname'), lab = champ.previousElementSibling; if (lab?.classList.contains('lab')) lab.textContent = 'Mon pseudo'; champ.placeholder = 'Panda Sakura'; champ.after(el('p', { class: 'small', style: { margin: '4px 0 0' } }, 'Choisis un pseudo, pas ton vrai nom. Tout reste sur cet appareil.'));

  const panneau = el('div', { class: 'imc-retour', hidden: true }); suite.prepend(panneau); let minuterie = 0;
  const normal = () => { clearInterval(minuterie); suite.classList.remove('imc-direct'); panneau.hidden = true; };
  /** Passe l'éditeur de personnage. auto : entre dès que le campus est chargé. */
  function direct(p, auto) {
    suite.classList.add('imc-direct'); panneau.hidden = false; panneau.replaceChildren(p.portrait ? el('img', { src: p.portrait, alt: '' }) : el('span', { 'aria-hidden': 'true' }, p.avatar), el('h3', {}, `Bon retour, ${p.name} !`), el('button', { class: 'btn ghost sm', type: 'button', onclick: normal }, 'Modifier mon personnage'));
    if (auto) minuterie = setInterval(() => { const e = $('enter'); if (!suite.classList.contains('hidden') && !e.disabled) { clearInterval(minuterie); e.click(); } }, 250);
  }
  function continuer(p) { const i = profils.liste().findIndex((x) => x.id === p.id), c = grille.querySelectorAll('.pcard:not(.add)')[i]; if (!c) return; c.click(); direct(p, true); }
  $('wBack').addEventListener('click', normal);
  const d = onglet.lire('imc.direct'); if (d) { onglet.effacer('imc.direct'); const p = profils.liste().find((x) => x.id === d); if (p && !suite.classList.contains('hidden')) direct(p, false); }
  navigator.storage?.persist?.().catch(() => { /* le navigateur décide */ });
}
