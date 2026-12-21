const uid31=()=>crypto.getRandomValues(new Uint32Array(2)).join('-')
function guideShape(i){
 const v=shapes[i],k=Math.sqrt(4050/geometry(v).area)
 return v.map(q=>add([80,70],mul(sub(q,[80,70]),k)))
}
const depart=v=>add(mul(mean(v),.56),mul(v[0],.44))
function resetModel31(h){
 const key=JSON.stringify(encoder(h).filter((_,i)=>![7,8,17].includes(i)))
 if(h.scenario!==key){if(h.scenario){h.best=null;h.attempts=0;h.prior=null}h.scenario=key}
}
function essai31(){
 const h=S.h,a=physics(h).angle
 h.attempts++
 if(!h.best||a<physics({...h,pin:h.best}).angle)h.best=h.pin.slice()
 parole31(h,false,true);h.prior=a
 if($('suite31'))$('suite31').innerHTML=transition31(h)
}
let voix31
function parole31(h,camera=false,fin=false){
 const a=physics(h).angle,delta=h.prior==null?0:a-h.prior
 const phrase=a<1e-7?'Bien joué ! Comment prouver que ce point est le bon ?':a<=1?'Presque horizontale ! Comment retrouver ce point sur le carton ?':!camera&&delta>.02?'Elle penche davantage. Reviens vers ton meilleur essai.':a<=5?'Presque ! Déplace le fil d’un tout petit peu.':!camera&&delta<-.02?'Tu te rapproches ! Le carton penche moins.':a>15?'Elle penche beaucoup ! Repère le côté qui descend, puis déplace S.':'Encore un effort ! Déplace S vers le côté le plus bas.'
 const t='🌸 Akari · '+(camera?'Tu as tourné la vue. La pente reste la même. ':'')+phrase+(h.best?'  ◇ Record '+fmt(physics({...h,pin:h.best}).angle)+'°':'')
 clearTimeout(voix31)
 const show=()=>{if($('akari'))$('akari').textContent=t}
 if(!fin&&$('akari').textContent)voix31=setTimeout(show,170);else show()
}
function transition31(h){
 return (h.best?btn('Revoir mon meilleur essai','S.h.pin=S.h.best.slice();live();save()'):'')+(h.attempts>=3?'<details><summary>Indice</summary>Procède par petits pas. Si la pente augmente, essaie la direction opposée.<details><summary>Autre indice</summary>Imagine une ligne entre un sommet et le milieu du côté opposé.</details></details>':'')+(h.attempts||h.done?'<p>Comment retrouver ce point sur le papier ? Avec deux plaques homogènes, trois tiges identiques, sans parois ni lest, le fil doit passer à la verticale du centre de gravité G du triangle. Traçons les médianes !</p>':'')
}
const conseil31=h=>'<div id="suite31">'+transition31(h)+'</div>'+(h.done===7?btn('Ajouter une perle de 1 g','S.h.weight=1;render()')+'<p>Avec des parois ou une perle, vise M, la projection du centre de masse sur le dessus. Elle peut différer de G. La lanterne peut rester immobile tout en penchant.</p>'+btn('Décorer','go(2)'):'')
function preuve31(h){
 const g=mean(h.v),a=p=>fmt(physics({...h,pin:p}).angle)
 return h.done!==7&&!h.help?'':(h.best?'<p>◇ Meilleur essai à '+fmt(dist(h.best,g))+' mm de G · '+a(h.best)+'° → '+a(g)+'° en G.</p>':'')+'<details><summary>Même aire, même forme ?</summary>Chaque médiane partage le triangle en deux aires égales. Les deux petits triangles appuyés sur un même côté ont la même hauteur et deux bases égales. Les demi-aires imposent donc la même aire aux trois paires. Chaque zone vaut un sixième, sans avoir forcément la même forme.</details>'
}
function retour31(){
 save()
 if(['hoshi','pixel'].includes(tab)&&!window.etatValide?.(tab,current())&&!confirm('Enregistrement impossible. Quitter malgré tout ?'))return
 if(window.hoteMatsuri)window.hoteMatsuri.fermer();else liaison.quitter?.()
}
function archives31(){
 const h=S.h
 return '<h3>Mes lanternes</h3>'+btn('Commencer une autre lanterne','autre31(-1)')+h.archives.map((a,i)=>btn(String(a?.title)+' · '+(i+1),'autre31('+i+')')).join('')
}
function autre31(i){
 const {archives,...old}=S.h,arr=archives.slice()
 const h=i<0?initial().h:verify(arr.splice(i,1)[0],true)
 arr.push(old);h.archives=arr;S.h=h;dialog.close();openTab('hoshi')
}
function panneau31(body){
 if(dialog.open)dialog.close()
 dialog.innerHTML='<div class="between"><b>🏮 Hoshi Matsuri</b>'+btn('Fermer','dialog.close()')+'</div>'+body
 dialog.showModal();dialog.scrollTop=0
}
function debut31(){
 const h=S.h
 panneau31(`<h2>Un jardin suspendu</h2><p class="akari">🌸 Akari · Aide-moi à préparer le festival ! Fabrique une petite lanterne triangulaire à suspendre dans la classe. Où placer le fil pour qu’elle reste droite ?</p>
 <div class="triptyque"><div>${lantern(h,'debut',-43,false)}Au-dessus</div><div>${lantern(h,'bas',27,true)}Depuis le sol</div><div>${schema31(h)}Les pièces</div></div>
 <p><b>Aujourd’hui · 55 min</b> — Essaie le fil, construis les médianes, crée six décors puis visite l’allée.</p>
 <p><b>Prochaine séance · 55 min + séchage</b> — Imprime les patrons ou trace tout à la main. Le montage en hauteur est réservé à un adulte.</p>
 ${materiel31(h,1)}
 ${btn(h.started?'Reprendre':'Je teste le fil','dialog.close();if(!S.h.started){S.h.started=true;go(0)}','primary')}`)
}
function enrich31(){
 const h=S.h,nav=document.querySelector('header .row')
 if(window.hoteMatsuri)nav.insertAdjacentHTML('beforeend',btn('Sauvegarder mon passeport','passe31()','primary'))
 if(tab==='book'){document.querySelector('.hero').insertAdjacentHTML('afterend',btn('Créer mon motif','openTab("hoshi",2);dessiner31()','primary')+btn('Mes motifs','openTab("hoshi",2);motifs31()'));return}
 if(tab!=='hoshi')return
 document.querySelector('.hero').insertAdjacentHTML('afterend','<div class="entre"><strong>Étape '+(step+1)+'/4 · '+['Déplace S dans le triangle, puis observe la pente.','Construis les milieux, puis les médianes.','Choisis des motifs différents pour deux voisins.','Imprime ou construis à la main.'][step]+'</strong>'+btn('Revoir le projet','debut31()')+'</div>')
 if(step===1&&h.best&&(h.done===7||h.help))$('geo').insertAdjacentHTML('beforeend','<circle cx="'+h.best[0]+'" cy="'+h.best[1]+'" r="3" stroke="#dc7d24" fill="none"/>')
 if(step>=2)document.querySelector('main').insertAdjacentHTML('beforeend','<section class="box entre">'+btn('Imprimer mes gabarits','go(3)')+btn('Construire à la main','manuel31()')+btn('Voir ma lanterne dans l’allée','apercu31()')+btn('Préparer mon devoir Classroom','devoir31()','primary')+'</section>')
 if(step===3)document.querySelector('main').insertAdjacentHTML('beforeend','<section class="box">'+notice31(h)+'<label>Nombre de lanternes<input type="number" value="1" min="1" max="200" onchange="if(this.checkValidity())$(\'classe31\').innerHTML=materiel31(S.h,+this.value)"></label><div id="classe31">'+materiel31(h,1)+'</div></section>')
 if(!h.started&&!step&&!dialog.open)debut31()
 if(step===2&&$('morceaux')){
   const svg=$('morceaux'),g=mean(h.v)
   svg.insertAdjacentHTML('beforeend',h.v.map(([x,y],i)=>'<text pointer-events="none" text-anchor="middle" x="'+x+'" y="'+(y+1)+'" font-size="5" stroke="white" stroke-width="1" paint-order="stroke">'+abc[i]+'</text>').join(''))
   svg.insertAdjacentHTML('beforeend',morceaux(h.v).map((m,i)=>{const [x,y]=mean(m);return '<g pointer-events="none"><circle cx="'+x+'" cy="'+y+'" r="3" fill="#542139"/><text x="'+x+'" y="'+(y+1.35)+'" fill="white" text-anchor="middle" font-size="4">'+(i+1)+'</text></g>'}).join(''))
 }
 if(step===1)instruments31()
}
function passe31(){
 save()
 if(['hoshi','pixel'].includes(tab)&&!window.etatValide(tab,current()))return toast('Stockage plein. Libère de la place et réessaie.')
 window.hoteMatsuri.sauver()
}
function dessiner31(i=-1){
 studio(i<0?{art:bitmap([],192)}:structuredClone(S.h.tiles[i]))
}
function motifs31(){
 panneau31('<h2>Mes motifs</h2>'+S.h.tiles.map((t,i)=>'<div class="row"><img width="72" src="'+t.art+'">'+btn('Utiliser','choixZones(S.h.tiles['+i+'])')+btn('Modifier une copie','dialog.close();dessiner31('+i+')')+'</div>').join('')+btn('Nouveau motif','dialog.close();dessiner31()')+'<div id="collection"></div>')
 if(location.protocol!=='file:')fetch('../../festival/selection.json').then(r=>r.json()).then(list=>{for(const t of list.filter(x=>x.library&&image(x.png))){const b=document.createElement('button');b.innerHTML='<img width="64" src="'+t.png+'"> Motif de la classe';b.onclick=()=>choixZones({art:t.png});$('collection')?.append(b)}}).catch(()=>{})
}
function choixZones(t){
 const h=S.h
 panneau31('<h2>Où utiliser ton dessin ?</h2><img width="112" src="'+t.art+'"><p>De A vers B puis C, en tournant autour de G. Une copie identique compte comme le même motif. Un dessin tourné visuellement différent compte comme un nouveau motif.</p><div class="row">'+h.pieces.map((_,i)=>'<label><input type="checkbox" class="zone31" '+(i===0?'checked':'')+'>Zone '+(i+1)+'</label>').join('')+'</div><button id="appliquer" class="primary">Appliquer</button> '+btn('Annuler','dialog.close()'))
 $('appliquer').onclick=()=>{
 let n=h.tiles.findIndex(x=>x.art===t.art)
 if(n===-1){if(h.tiles.length>=24)return toast('24 motifs maximum par projet.');n=h.tiles.push(t)-1}
 document.querySelectorAll('.zone31').forEach((e,i)=>{if(e.checked)h.pieces[i]=n+3})
 h.art=t.art;dialog.close();go(2)
 }
}
function schema31(h){
 return `<svg viewBox="0 0 310 198" role="img" aria-label="Vue éclatée, montage et suspension" font-size="12" fill="#462838"><g stroke="#803949" stroke-width="1.6"><path d="M22 58L138 58L64 25Z" fill="#f3eee1"/><path d="M22 165L138 165L64 132Z" fill="#ffcc92"/><path d="M22 66V156M138 66V156M64 34V124" stroke-width="4"/><path d="M75 5V49" stroke-dasharray="3 2"/><path d="M197 63H296M197 153H296M202 63V153M289 63V153M245 5V72" fill="none"/><path d="M230 68H260" stroke-width="5"/><circle cx="245" cy="73" r="3"/></g><text x="8" y="56">A′</text><text x="141" y="56">B′</text><text x="55" y="21">C′</text><text x="9" y="173">A</text><text x="141" y="173">B</text><text x="50" y="132">C</text><text x="86" y="23">② dessus</text><text x="19" y="187">① décor vers le sol ↓</text><text x="71" y="106">④ ${h.height} mm</text><text x="250" y="21">③ fil</text><text x="207" y="90">renfort</text><text x="211" y="105">+ nœud</text><text x="206" y="171">Coupe</text></svg>`
}
function materiel31(h,n){
 const dim=[0,1].map(i=>Math.ceil(Math.max(...h.v.map(v=>v[i]))-Math.min(...h.v.map(v=>v[i])))+10)
 return `<p>Matériel pour ${n} ${n===1?"lanterne":"lanternes"} · ${n} carton(s) de ${h.card} g/m² et ${n} ${h.calque?'calque(s)':'carton(s)'} de ${h.top} g/m², chacun de ${dim.join(' × ')} mm minimum avec marge. ${3*n} tiges en bois sans pointes de ${h.height} mm, ${fmt(n*.6)} m de fil, ${n} petite(s) rondelle(s) de renfort en carton fin. ${h.faces?n+' jeux de 3 parois papier de '+h.paper+' g/m².':''} Colle vinylique, pâte à modeler pour caler, crayon, gomme, règle, compas, ciseaux et feutres.</p>`
}
function notice31(h){
 const l=geometry(h.v).lengths.map(x=>+x.toFixed(2)),[a,b,c]=l.slice().sort((x,y)=>x-y)
 if(a+b<=c)return 'Change le triangle avant de fabriquer.'
 const s=h.pin
 return `<h2>Un jardin suspendu</h2><div class="schema31">${schema31(h)}</div>
 <p><b>① Carton.</b> ${l.map((x,i)=>['AB','BC','CA'][i]+' = '+fmt(x)+' mm ('+(x/10).toFixed(3).replace('.',',')+' cm)').join(' · ')}. Trace AB. Au compas, trace les arcs de centre A et de rayon AC puis de centre B et de rayon BC. Choisis leur intersection ${((h.v[1][0]-h.v[0][0])*(h.v[2][1]-h.v[0][1])-(h.v[1][1]-h.v[0][1])*(h.v[2][0]-h.v[0][0]))<0?'au-dessus':'au-dessous'} de AB quand A est à gauche. Si les arcs se manquent, contrôle les unités.</p>
 <p><b>② Dessus.</b> Reproduis le triangle sur ${h.calque?'le calque':'le carton'}. Marque A′, B′ et C′. Construis sur les deux pièces les milieux de BC, CA et AB à la règle. Relie chacun au sommet opposé. Vérifie que les trois traits passent par G. ${h.calque?'Le gabarit du dessous est en miroir. Colle le décor sur le carton puis retourne-le, décor contre la table.':'Garde les deux triangles dans le même sens.'} Superpose les triangles et vérifie que les sommets correspondants coïncident. Découpe le contour noir uniquement, sans plier.</p>
 <p><b>③ Fil.</b> Pour reproduire ton essai, place S sur le dessus à ${fmt(dist(s,h.v[0]))} mm de A′, ${fmt(dist(s,h.v[1]))} mm de B′ et ${fmt(dist(s,h.v[2]))} mm de C′. ${physics(h).angle>1?'Attention, ton essai penche. Corrige S avant de percer !':'Vérifie la position avant de percer.'} Sans parois ni perle, vise G. L’adulte colle un petit renfort sous le dessus et perce les deux épaisseurs en S, loin du bord. Passe 60 cm de fil par le haut et fais un gros nœud sous le renfort. Réserve 10 cm pour les nœuds. Tire doucement pour vérifier. Le fil s’arrête ici, sans traverser le fond.</p>
 <p><b>④ Montants.</b> Décor contre la table, colle une tige à chaque sommet. Cale-les à angle droit avec de la pâte amovible. Contrôle les trois hauteurs. Après prise, colle le dessus A′ sur A, B′ sur B et C′ sur C. Si le dessus vrille, réaligne avant prise. ${h.faces?'Ajoute trois parois de hauteur '+h.height+' mm et largeurs AB, BC, CA. Colle les bords aux tiges.':''} ${h.weight?'Ajoute '+h.weight+' g à mi-hauteur de '+abc[h.corner]+'.':''} Laisse sécher selon la colle puis retire les cales.</p>
 <p><b>Essai.</b> Suspends à quelques centimètres de la table. Compare à ${fmt(physics(h).angle)}°. Si le carton penche, vérifie les tiges et la colle, teste une attache provisoire vers le côté bas. Le modèle néglige renfort, fil, colle, flexion et air. Un adulte seul accroche sur support autorisé. Aucune flamme ni éclairage nécessaire.</p>`
}
function manuel31(){panneau31(materiel31(S.h,1)+notice31(S.h)+btn('Imprimer la notice seule','dialog.close();printSet("notice")'))}
async function rendu31(h){
 const c=document.createElement('canvas');c.width=768;c.height=h.calque?672:768
 const ctx=c.getContext('2d')
 if(h.calque){
 const img=await svgImage(`<svg width="768" height="672" viewBox="0 0 160 140">${decorDessous(h,'remise')}</svg>`)
 ctx.translate(768,0);ctx.scale(-1,1);ctx.drawImage(img,0,0)
 }else{ctx.fillStyle=h.tint;ctx.fillRect(0,0,768,768);ctx.drawImage(await charger(h.art),92,92,584,584)}
 return {model:encoder(h),png:c.toDataURL()}
}
async function apercu31(){
 panneau31(`<h2>Mon emplacement dans l’allée</h2><div class="scene" id="photo31" style="max-width:560px;margin:auto">${lantern(S.h,'allee',0,true)}</div><p>Vue simulée depuis le sol · ${fmt(physics(S.h).angle)}°. Ton essai reste visible sur ton personnage uniquement.</p>${window.hoteMatsuri||location.protocol!=='file:'?btn('Me téléporter avec ma lanterne','teleporter31()','primary'):'Ouvre ce projet depuis le campus pour te promener dans le jardin.'}`)
 if(window.hoteMatsuri?.apercu){
  try{const photo=await window.hoteMatsuri.apercu(await rendu31(S.h));if(photo&&$('photo31')){const im=new Image();im.src=photo;im.style.width='100%';$('photo31').replaceChildren(im)}}catch{toast('Vue simplifiée disponible.')}
 }
}
async function teleporter31(){
 save();if(!window.etatValide('hoshi',S.h))return alert('Enregistrement impossible. Garde le projet ouvert.')
 const o=await rendu31(S.h)
 if(window.hoteMatsuri)window.hoteMatsuri.aller(o);else window.retourAllee(o)
}
function devoir31(){
 const h=S.h
 panneau31(`<h2>Préparer mon devoir Classroom</h2><p>Choisis le travail demandé. Télécharge le JSON, ouvre le devoir dans Classroom, ajoute le fichier, puis rends le devoir. Tu peux aussi joindre le PNG. Garde ton passeport pour reprendre ton travail.</p>
 <label>Mon travail<select id="type31"><option value="-2">Ma lanterne complète</option><option value="-1">Mon motif seul · dernier dessin</option>${h.tiles.map((_,i)=>'<option value="'+i+'">Mon motif '+(i+1)+'</option>').join('')}</select></label>
 <div id="ficheEleve">
 <label>Pseudo sur mon gabarit<input type="text" id="pseudo31" autocomplete="off" maxlength="28" placeholder="Mon pseudo de classe"></label>
 <small>Écris un pseudo différent de celui de tes camarades, sans nom de famille. Il figurera dans ton fichier JSON et sur le gabarit imprimé.</small>
 <details><summary>Mon raisonnement pour la relecture</summary>
 <ol><li>Décris tes essais et le rôle du point S. Comment fais-tu correspondre les deux triangles ?</li>
 <li>Explique comment tu as tracé une médiane. Donne une base et sa hauteur, puis calcule l’aire du triangle avec son unité.</li>
 <li>Pourquoi cette médiane partage-t-elle le triangle en deux triangles de même aire ?</li></ol>
 <label>Mon explication, si elle est demandée<textarea id="explication31" maxlength="1200" rows="5" style="width:100%;font:inherit" placeholder="Mes essais, mes calculs et ma justification…"></textarea></label>
 </details><small>Ces réponses sont jointes au JSON et au ZIP pour ton professeur. Télécharge le fichier avant de fermer cette fenêtre. Un PNG seul ne suffit pas.</small></div>
 <div id="rem31"></div><p role="status" id="stat31"></p>`)
 $('pseudo31').value=String(window.pseudoHoshi||'').slice(0,28)
 let ticket=0
 const refresh=async()=>{
 const actuel=++ticket
 const i=+$('type31').value
 $('ficheEleve').hidden=i!==-2
 $('rem31').replaceChildren()
 const o=i===-2?await rendu31(h):{png:i===-1?h.art:h.tiles[i].art}
 if(!image(o.png))return
 if(!o.png.startsWith('data:image/png;')){
 const c=document.createElement('canvas');c.width=c.height=384;c.getContext('2d').drawImage(await charger(o.png),0,0,384,384);o.png=c.toDataURL()
 }
 if(actuel!==ticket)return
 const type=i===-2?'lanterne':'motif'
 const id=h.uid+(i===-2?'':'-m'+(i+1))
 const data={format:'hoshi.remise/1',type,id,revision:++h.rev,...o}
 if(i===-2){
 data.pieces=h.pieces.slice();data.textures=[]
 for(let k=0;k<6;k++){
  const j=h.pieces[k];if(j<3)continue
  const t=h.tiles[j-3].art
  if(!data.textures.includes(t))data.textures.push(t)
  data.pieces[k]=3+data.textures.indexOf(t)
 }
 }
 save()
 let dernierEnvoi=null
 const png=Uint8Array.from(atob(o.png.split(',')[1]),x=>x.charCodeAt(0))
 $('rem31').innerHTML='<img style="max-width:260px;max-height:225px" src="'+o.png+'"><div class="tools"><button class="primary">Télécharger le JSON</button><button>PNG</button><button>ZIP des deux</button></div>'
 $('rem31').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
 const copie={...data}
 if(i===-2&&k!==1){
  const pseudo=$('pseudo31').value.trim(), explication=$('explication31').value.trim()
  if(pseudo)copie.pseudo=pseudo
  if(explication)copie.explication=explication
 }
 const signature=JSON.stringify([copie.pseudo,copie.explication])
 if(k!==1){
  if(dernierEnvoi!==null&&signature!==dernierEnvoi){data.revision=++h.rev;save()}
  dernierEnvoi=signature
 }
 copie.revision=data.revision
 const name=type+'-'+id+'-r'+copie.revision
 const json=zip31.strToU8(JSON.stringify(copie))
 if(json.length>4000000&&k!==1){$('stat31').textContent='Ce projet est trop volumineux. Réduis le nombre de textures.';return}
 const a=document.createElement('a')
 a.download=name+['.json','.png','.zip'][k];a.href=URL.createObjectURL(new Blob([k===2?zip31.zipSync({[name+'.json']:json,[name+'.png']:png}):k?png:json]))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 $('stat31').textContent='Fichier préparé · pense à le joindre au devoir.'
 })
 }
 $('type31').onchange=refresh;refresh()
}
let pointe31=null
function instruments31(){
 pointe31=null
 $('board').insertAdjacentHTML('beforebegin','<div class="tools"><select id="instrument31" aria-label="Instrument" onchange="pointe31=null"><option>Placer et tracer</option><option>Règle</option><option>Compas</option></select>'+btn('Effacer les mesures','render()')+'</div><small id="mes31">Pour mesurer, choisis deux points. Pour un cercle, choisis son centre puis un point du cercle.</small>')
}
function outil31(p){
 const k=$('instrument31')?.selectedIndex
 if(!k)return false
 const pt=S.h.v.find(v=>dist(v,p)<3)||p
 if(!pointe31){pointe31=pt;$('mes31').textContent='Premier point choisi. Touche le second.';return true}
 const r=dist(pointe31,pt)
 $('geo').insertAdjacentHTML('beforeend','<g stroke="#345899" stroke-width=".55" fill="none" pointer-events="none"><path d="M'+point(pointe31)+'L'+point(pt)+'"/>'+(k===2?'<circle cx="'+pointe31[0]+'" cy="'+pointe31[1]+'" r="'+r+'"/>':'')+'</g>')
 $('mes31').textContent=(k===2?'Rayon ':'Longueur ')+fmt(r)+' mm. Reviens à « Placer et tracer » pour valider un point.'
 pointe31=null;return true
}
