import {el,dialogue} from '../../noyau/ui.js'
import {profils,onglet} from '../../noyau/stockage.js'
import {classique} from '../../ateliers/porte.js'
import {decoder} from '../../../ateliers/matsuri/src/modele.js'
export function promenade({monde,tableau,panneau,image,fabrique,ouvrir}){
 const {T}=monde,x=20.6,root=monde.ajouter(new T.Group()),mat=(c,l)=>monde.matiere(c,l?{lueur:l,force:.78}:{}),
 red=mat('#d43b21','#681409'),wood=mat('#66332c'),ink=mat('#392642'),gold=mat('#ffd38a','#ffad31'),rose=mat('#f392a3','#fe6846'),ivory=mat('#fff2cd','#ffb742'),stone=mat('#ad9995'),silk=mat('#883957'),pink=mat('#f6b6cc')
 function add(type,size,m,X,Y,Z,r){
  const q=monde.forme(type,size,m,[x+X,Y,Z],r)
  if(q){q.castShadow=false;root.add(q)}return q
 }
 const box=(X,Y,Z,w,h,d,m,r)=>add('Box',[w,h,d],m,X,Y,Z,r)
 const post=(X,Z,H,m,r=.075)=>{add('Cylinder',[r,r,H,10],m,X,H/2,Z);monde.mur(x+X,Z,r+.03)}
 function sign(X,y,z,title,sub,w=1.6){
  const q=tableau(panneau(title,sub),w,w/2);q.position.set(x+X,y,z);q.rotation.y=Math.PI;root.add(q)
 }
 monde.ecran(17,21.8,36.25,36.68,2.7)
 for(let i=0;i<18;i++)box(0,.018,22+i*.75,2.38,.034,.71,i%3?stone:mat('#c5b4a1'))
 for(const j of [-1,1]){
  post(j*1.86,23,4.3,red,.15);box(j*1.86,.28,23,.4,.55,.42,ink)
  for(const z of [27.6,32,35])post(j*1.96,z,3.8,wood)
  box(j*1.96,3.69,29,.05,.05,12,ink)
  for(const z of [25,33]){
   const X=j*3.35
   post(X,z,2.85,wood,.14)
   for(let i=0;i<4;i++)add('Sphere',[.89,8,6],pink,X+Math.cos(i*2)*.7,2.85+(i===3?.85:0),z+Math.sin(i*2)*.75)
  }
  box(j*2.9,.55,29.4,1.15,.85,2.7,wood);box(j*2.9,1,29.4,1.35,.1,2.88,gold)
  monde.bloc(x+j*2.9-.6,x+j*2.9+.6,28,30.8)
  for(const z of [28,30.8])post(j*3.4,z,2.7,wood)
  box(j*2.95,2.7,29.4,1.9,.18,3.2,ink)
  for(let i=0;i<5;i++)box(j*2.05,2.35,28.27+i*.56,.04,.62,.53,i%2?red:silk)
  sign(j*2.9,2.24,27.94,j===1?'Motifs':'Fabrication','星',1.45)
  box(j*2.8,.47,34.55,.66,.15,1.65,wood)
  for(const z of [34,35])box(j*2.8,.22,z,.4,.44,.12,ink)
 }
 box(0,4.29,23,5.25,.25,.35,red);box(0,4.51,23,5.65,.18,.52,ink);box(0,3.63,23,4.7,.17,.19,red)
 sign(0,3.92,22.72,'Hoshi Matsuri','星祭り',1.66)
 for(let i=0;i<9;i++){
  const z=23+i*1.49
  box(0,3.66,z,4,.028,.028,ink)
  for(const j of [-1,1]){
   const a=j*1.52,y=3-(i%2)*.26
   box(a,(3.66+y)/2,z,.015,3.66-y,.015,wood)
   const q=add('Sphere',[.245,14,9],[gold,rose,ivory][(i+j+3)%3],a,y,z);q.scale.y=1.39
   for(const k of [-1,1])add('Cylinder',[.15,.15,.07,12],ink,a,y+k*.31,z)
   box(a,y-.43,z,.036,.19,.036,red)
   if(i%2)box(j*.77,3.5,z,.21,.21,.014,j>0?red:gold,[0,0,.785])
  }
 }
 const petals=Array.from({length:18},(_,i)=>box(Math.sin(i*7)*2,1,24+i*.6,.08,.015,.045,pink))
 const ak=monde.personnage({kind:'animal',species:'kitsune',fur:0,markings:'aucune',eyes:1,expr:'joyeux',outfit:'happi',outfitColor:'#b73451',hat:'aucun',extra:'aucun',tails:1})
 if(ak){ak.root.position.set(x-1.6,0,29);ak.root.rotation.y=2.2}
 const bulle=monde.bulle(x-1.6,1.9,29,()=>ouvrir(false))
 monde.interaction({id:'akari',x:x-1.6,z:29,texte:'Rencontrer Akari',icone:'🌸',action:()=>{bulle.dire('Regarde en haut ! Place ton fil puis invente ton motif.',6);ouvrir(false)}})
 const prive=new T.Group();root.add(prive)
 let actif=true,owner,projet,animer=!matchMedia('(prefers-reduced-motion: reduce)').matches,collectif=[]
 function clear(g){for(const c of [...g.children]){c.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map){o.material.map.dispose();o.material.dispose()}}});g.remove(c)}}
 async function suspendre(o,g,X,z,k){
  const h=decoder(o.model)
  if(!h||!/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(o.png))return
  const img=await image(o.png)
  if(!actif)return
  const c=document.createElement('canvas');c.width=384;c.height=h.calque?336:384
  const ctx=c.getContext('2d');ctx.fillStyle=h.tint;ctx.fillRect(0,0,384,c.height)
  if(h.calque){ctx.translate(384,0);ctx.scale(-1,1)}
  ctx.drawImage(img,0,0,384,c.height)
  const scale=Math.min(k,(k<.3?.48:1.55)/(Math.max(...h.v.map(([a,b])=>Math.hypot(a-h.pin[0],b-h.pin[1],h.height)))*2*(h.calque?.0125:.0078)))
  k=scale
  const l=fabrique(h,h.faces?c:null,h.calque?c:null,.69/k)
  l.position.set(x+X,2.97,z);l.scale.setScalar(k);g.add(l)
  return l
 }
 let generation=0
 async function aller(o){
  monde.joueur.pitch=-.08;monde.joueur.teleport(x,20.5,0)
  if(o){
   const n=++generation
   const tmp=new T.Group()
   await suspendre(o,tmp,0,24.49,.89)
   if(n!==generation)return
   clear(prive);prive.add(tmp);owner=profils.actif();projet=o
   const spot=tmp.children[0]
   if(spot){const m=spot.children[1]?.material;if(m){m.color.set('#ffffb1');monde.minuterie(()=>m.color.set('#ffffff'),2600)}}
   monde.message('Ta lanterne est sous le deuxième câble. Avance puis lève les yeux !','🏮')
  }else monde.message('Passe le torii et suis les lanternes jusqu’au jardin.','🏮')
 }
 window.alleeHoshi=aller
 window.apercuHoshi=async o=>{
  const tmp=new T.Group()
  await suspendre(o,tmp,0,24.49,.89)
  const before=root.visible
  root.visible=true;prive.visible=false;root.add(tmp)
  try{return monde.photoDepuis([x+.43,1.53,22.94],[x,2.77,24.49])}
  finally{root.remove(tmp);clear(tmp);prive.visible=true;root.visible=before}
 }
 function voir(){
  const d=dialogue({titre:projet?'Ma lanterne • essai privé':'Allée des lanternes',sousTitre:'Les lampions du festival sont des exemples. Les œuvres de classe proviennent de la sélection autorisée.',
  },projet?el('img',{src:projet.png,style:{maxWidth:'235px',display:'block',margin:'auto'}}):null,
  el('button',{class:'imc-b fort',onclick:()=>{d.fermer();if(projet?.studio)import('../../ateliers/create.js').then(m=>m.ouvrir('hoshi'));else classique('hoshi')}},'Revenir à ma lanterne'),
  el('button',{class:'imc-b',onclick:()=>{d.fermer();document.getElementById('bPhoto')?.click()}},'Photographier'),
  el('button',{class:'imc-b',onclick:()=>{animer=!animer;d.fermer()}},animer?'Réduire les animations':'Animer'))
 }
 monde.interaction({id:'allee',x,z:24.49,rayon:2.4,icone:'🏮',texte:'Allée des lanternes',salle:'jardin',action:voir})
 const publicGroup=new T.Group();root.add(publicGroup)
 let page=0
 async function classe(list){
  clear(publicGroup);collectif=list.filter(o=>o.exhibit&&o.model)
  for(const [i,o] of collectif.slice(page*35,page*35+35).entries())await suspendre(o,publicGroup,(i%5-2)*.54,25.98+Math.floor(i/5)*1.49,.235)
 }
 fetch(new URL('../../../festival/selection.json',import.meta.url)).then(r=>r.json()).then(classe).catch(()=>{})
 monde.interaction({id:'selection',x:x+.6,z:32.7,rayon:1.55,texte:'Œuvres de la classe',salle:'jardin',icone:'✨',action:()=>{
  const input=el('input',{type:'file',accept:'.json',onchange:async()=>{try{if(input.files[0].size>25000000)throw Error();page=0;await classe(JSON.parse(await input.files[0].text()).slice(0,140));d.fermer()}catch{monde.message('Sélection illisible')}}})
  const d=dialogue({titre:'Projection locale',sousTitre:'Sélection temporaire sur cet écran uniquement. Aucun envoi.',largeur:650},el('p',{},collectif.length+' œuvres'),collectif.length>35?el('button',{class:'imc-b',onclick:()=>{page=(page+1)%Math.ceil(collectif.length/35);classe(collectif);d.fermer()}},'Allée suivante'):null,input)
 }})
 monde.animer((dt,t)=>{
  if(owner&&owner!==profils.actif()){clear(prive);projet=owner=null}
  root.visible=monde.distance(x,29)<37
  if(!root.visible||!animer)return
  if(monde.distance(x,29)<12){ak?.update?.(dt);if(ak)ak.root.rotation.y=2.2+.22*Math.sin(t*2);prive.rotation.y=0;const g=prive.children[0]?.children[0];if(g)g.rotation.y=.18*Math.sin(t);petals.forEach((p,i)=>{p.position.y=3.3-(t*.27+i*.84)%3.25;p.rotation.z=t+i})}
 })
 monde.quandRanger(()=>{actif=false;delete window.apercuHoshi;delete window.alleeHoshi;delete window.ouvrirFestival})
 const key='hoshi.tp.'+profils.actif(),pending=onglet.lire(key)
 if(pending){onglet.effacer(key);const arrive=()=>{if(monde.estCommence())aller(pending);else monde.minuterie(arrive,300)};arrive()}
}
