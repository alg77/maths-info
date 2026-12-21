import {profils,local} from '../noyau/stockage.js'
import {el,dialogue} from '../noyau/ui.js'
import {telechargerProfil} from '../identite/passeport.js'
export const defauts={hoshi:'matsuri',pixel:'create'}
export function travaux(k){
 const a=local.lire('imc.atelier.'+k+'-matsuri.'+profils.joueur())?.donnees,b=profils.lire('imagineCreate'),s=b?.[k==='hoshi'?'h':'p']
 return [[a,'matsuri',a?.phase],[s&&(b.cursor?.tab===k||s.visits?.length||s.revision>1||s.tries>0||s.done>0||s.pass)?s:null,'create',b?.cursor?.tab===k?b.cursor.step:0]].filter(x=>x[0])
}
export function choisir(k){
 const t=travaux(k),ouvrir=src=>src==='create'?import('./create.js').then(m=>m.ouvrir(k)):classique(k)
 if(t.length<2)return ouvrir(t[0]?.[1]||defauts[k])
 const d=dialogue({titre:'Mes créations',sousTitre:'Quel travail veux-tu continuer ?'},t.map(([o,src,p],i)=>el('button',{class:'imc-b',onclick:()=>{d.fermer();ouvrir(src)}},/^data:image\/png;base64,/.test(o.art)?el('img',{src:o.art,width:56}):'🎨',String(o.title)+' · '+(i+1),el('small',{},'Étape '+(1+(Number(p)||0))+' · '+(o.v?'Hauteur '+o.height+' mm':o.n+' colonnes')))))
}
export function classique(k){
 const id=profils.actif(),d=el('dialog',{id:'atelierGuide',style:{padding:0,border:0,maxWidth:'100%',maxHeight:'100%',width:'100%',height:'100%',margin:0}})
 const frame=el('iframe',{title:'Atelier Matsuri',src:'ateliers/matsuri/?module='+encodeURIComponent(k)+'&cadre=1',style:{width:'100%',height:'100%',border:0,display:'block'}})
 d.append(frame);document.body.append(d);d.showModal()
 const fermer=()=>{d.close();d.remove()}
 d.oncancel=e=>{e.preventDefault();frame.contentWindow.Matsuri?.retour?.()}
 frame.onload=()=>{frame.contentWindow.hoteMatsuri={fermer,apercu:o=>window.apercuHoshi?.(o),sauver:()=>{if(profils.actif()===id)telechargerProfil(id)},aller:o=>{if(profils.actif()===id&&window.alleeHoshi){fermer();window.alleeHoshi(o)}}};frame.contentWindow.Matsuri?.actualiser?.()}
}
