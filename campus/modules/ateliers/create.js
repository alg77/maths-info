// Hôte local. Les travaux sont ceux du profil capturé à l'ouverture, jamais du dernier onglet actif.
import {profils,local,EDITION,PREFIXE} from '../noyau/stockage.js';
import {el} from '../noyau/ui.js';
import {noter} from '../parcours/journal.js';
const titres={hoshi:'Lanterne',pixel:'Fresque',book:'Carnet',museum:'Musée privé',toy:'Paper Toy',geo:'Géométrie',tree:'Fractales',maker:'Code & Maker'};
const retour=EDITION==='eleves'?'index.html':'famille.html';
const base=new URL('../../',import.meta.url);
const btn=(t,f)=>el('button',{type:'button',onclick:f,style:{minHeight:'44px',padding:'8px 12px',font:'bold 14px system-ui',cursor:'pointer',borderRadius:'16px',background:'#812e44',color:'#fff',border:'none'}},t);
export async function ouvrir(module='',id=profils.actif(),page=false){
 if(document.getElementById('imcCreate'))return;
 const joueur=()=>profils.liste().find(x=>x.id===id);
 if(!joueur()){alert('Choisis ton personnage dans le campus pour retrouver ses ateliers.');if(page)location.replace(new URL(retour,base));return}
 const cle=PREFIXE+'p.'+id+'.imagineCreate';
 let etat=local.lire(cle),dernier=JSON.stringify(etat),sale=false,pret=false;
 if(etat===null&&local.cles().includes(cle)){alert('Sauvegarde illisible. Le fichier existant est conservé.');return}
 const bande=el('small',{role:'status',style:{flex:'1',minWidth:'100px',font:'14px system-ui'}},'Ouverture…');
 const frame=el('iframe',{name:'imagine-create-local',title:'Imagine Create',sandbox:'allow-scripts allow-downloads allow-modals',style:{width:'100%',flex:'1',border:0,minHeight:0}});
 const {port1:port,port2}=new MessageChannel();
 function sortir(){
  if(sale&&!confirm('Les modifications ne sont pas enregistrées. Quitter malgré tout ?'))return;
  clearTimeout(delai);port.close();port2.close();d.close();d.remove();
  if(page)location.assign(new URL(retour,base));
 }
 function quitter(){if(!pret)return sortir();port.postMessage({type:'flush'});clearTimeout(delai);delai=setTimeout(()=>{sale=true;sortir()},3500)}
 let attente
 function synchroniser(action){
   if(attente||!pret)return
   const token=crypto.getRandomValues(new Uint32Array(2)).join('-')
   attente={token,action};port.postMessage({type:'sync',token})
   setTimeout(()=>{if(attente?.token===token){attente=null;bande.textContent='Enregistrement trop long. Réessaie.'}},4000)
 }
 async function exporter(){(await import('../identite/passeport.js')).telechargerProfil(id)}
 async function fiche(){
  try{
   const {brouillon}=await import('./brouillon.js');
   const obj=brouillon(etat,etat.cursor.tab,'local-'+crypto.getRandomValues(new Uint32Array(2)).join(''));
   const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
   const a=el('a',{href:url,download:obj.activityId+'-fiche.json'});d.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }catch(e){bande.textContent=e.name==='TypeError'?'Chargement impossible. Réessaie.':'Paramètres incomplets. Vérifie ton projet.'}
 }
 const ficheBtn=btn('Fiche technique JSON',()=>synchroniser(fiche));ficheBtn.hidden=true;
 ficheBtn.title='Paramètres du projet actif uniquement, sans photos. Pour reprendre, utilise le passeport.';
 const barre=el('div',{style:{background:'#fff9ee',color:'#382139',padding:'6px',display:'flex',gap:'6px',alignItems:'center',flexWrap:'wrap'}},btn('← Campus',quitter),bande);
 barre.append(el('details',{},el('summary',{},'Options'),ficheBtn));
 const visiter=btn('Allée',()=>synchroniser(async()=>{let h=etat.h;let o=null;if(etat.cursor.tab==='hoshi'&&h.kind>=2&&!h.weight2&&(!h.weight||h.level===50)&&h.faces){const {encoder,decoder}=await import('../../ateliers/matsuri/src/modele.js');const model=encoder({...h,top:h.card,calque:false});if(decoder(model))o={model,png:h.art,studio:true}}if(!o&&etat.cursor.tab==='hoshi'&&!confirm('Ce modèle spécial ne peut pas être accroché ici. Visiter sans le modifier ?'))return;sortir();window.alleeHoshi(o)}));if(!page&&window.alleeHoshi)barre.append(visiter);
 for(const [k,nom] of [['h','hoshi'],['p','pixel']]){
 const projet=local.lire('imc.atelier.'+nom+'-matsuri.j-'+id)?.donnees
 if(projet)barre.querySelector('details').append(btn(k==='h'?'Copier le motif':'Copier la grille',()=>port.postMessage({type:'classic',[k]:k==='h'?{art:projet.art}:Object.fromEntries(['n','mm','cells','title','rows','cols'].map(a=>[a,projet[a]]))})))
 }
 if(!page)barre.append(btn('Sauvegarder mon passeport',()=>synchroniser(exporter)));
 if(page)barre.append(el('a',{href:'../matsuri/?retour=../../'+retour},'Matsuri classique'));
 const d=el('dialog',{id:'imcCreate',style:{position:'fixed',inset:0,width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',border:0,padding:0,margin:0,display:'flex',flexDirection:'column',background:'#fff9ee'}},barre);
 document.body.append(d);d.showModal();d.oncancel=e=>{e.preventDefault();quitter()};
 let delai;
 port.onmessage=({data:m})=>{
  if(m?.type==='ack'&&attente&&m.token===attente.token){const a=attente;attente=null;if(!sale&&m.ok)a.action();else bande.textContent='Sauvegarde impossible. Vérifie le stockage et réessaie.';return}
  if(m?.type==='close')return sortir();
  if(m?.type==='export')return exporter();
  if(m?.type==='journal'&&Object.hasOwn(titres,m.id)&&profils.actif()===id){
   if(m.event==='validation'&&['hoshi','pixel'].includes(m.id))noter(m.id+'-matsuri',2);
   noter('imagine-create',1);return
  }
  if(m?.type!=='save'||m.state?.schema!=='imagine.matsuri'||m.state.version!=='2.2.0')return;
  pret=true;etat=m.state;ficheBtn.hidden=!['hoshi','pixel'].includes(etat.cursor?.tab);
  if(!joueur()||JSON.stringify(local.lire(cle))!==dernier){sale=true;bande.textContent='Profil modifié ailleurs. Exporte tes ateliers avant de quitter.';return}
  sale=!local.ecrire(cle,etat);
  if(!sale)dernier=JSON.stringify(etat);
  bande.textContent=sale?'Stockage plein. Exporte avant de quitter.':joueur().name+' · '+(titres[etat.cursor?.tab]||'Ateliers')+' · enregistré ici';
 };
 try{
  const res=await fetch(new URL('ateliers/create/studio.html',base));if(!res.ok)throw Error();
  const html=await res.text();if(!d.isConnected)return;
  // srcdoc sandboxé possède une origine opaque. Aucun message global après ce transfert unique.
  frame.onload=()=>{frame.onload=null;const copie=structuredClone(etat);
   if(copie?.context){copie.context={niveau:'Libre',classe:'local',eleve:'Visiteur'};
    for(const o of [copie.h,copie.p,...Object.values(copie.extra||{}),...(copie.gallery||[]).map(a=>a.work)])if(o)o.author='Visiteur'}
   frame.contentWindow.postMessage({type:'imagine.create.init',state:copie,grade:local.lire(PREFIXE+'p.'+id+'.settings')?.niveau||'Libre',module},'*',[port2]);
  };
  frame.srcdoc=html;d.append(frame);
 }catch{bande.textContent='Ateliers indisponibles. Vérifie le dossier du site ou ouvre le HTML autonome.'}
}
