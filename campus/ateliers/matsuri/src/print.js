let eco = false,
  format = 'A4'
function fabrication(o) {
  let h = tab === 'hoshi'
  return `<section class="box"><h2>${h ? 'La lanterne à suspendre' : 'La fresque de la classe'}</h2>${h ? `<div class="scene" id="view">${lantern(o, 'live', o.yaw, o.calque)}</div><p>Inclinaison prévue · ${fmt(physics(o).angle)}°</p>` : `<img class="pixelated" style="width:100%" src="${bitmap(o.cells, o.n, '#ffffff')}"><p>Support carré de ${fmt(metrics(o)[1])} cm de côté</p>`}
 <label>Observation après fabrication<input maxlength="140" placeholder="Qu’as-tu constaté ?" value="${esc(o.note)}" onchange="current().note=this.value;save()"></label></section>
 <section class="box"><h2>Fichiers de fabrication</h2><p>${h ? 'Page 1 · les deux gabarits. Page 2 · la notice de ton projet. Pour la classe, imprime uniquement les gabarits.' + (o.calque?' La fiche commune convient à toutes les formes avec calque, tiges de 5 cm et sans perle.':'') : 'Modèle, plan général, quantités, découpe et une fiche par zone.'}</p>
 <div class="row"><label>Papier<select onchange="format=this.value"><option>A4</option><option ${format === 'A3' ? 'selected' : ''}>A3</option></select></label><label>Encre<select onchange="eco=!!+this.value">${options(['Couleur', 'Contours · économique'], +eco)}</select></label></div>
 <div class="note">Choisis « Taille réelle » ou 100 %, désactive les en-têtes et mesure le trait de 50 mm avant découpe.</div><div class="tools">${btn(h?'Gabarits + notice · 2 pages':'Imprimer à 100 %', 'printSet()', 'primary')}${h ? btn('Gabarits seuls · 1 page','printSet("bases")')+btn('Notice seule','printSet("notice")')+(o.calque?btn('Fiche commune · Classroom','printSet("classe")'):'')+btn('Patron vierge', 'printSet("blank")')+(o.faces?btn('Parois séparées','printSet("parois")'):'') : btn('Plan seul', 'printSet("plan")')}</div>
 ${
   !h
     ? `<select id="zone">${zones(o)
         .map((z) => '<option>' + z.id + '</option>')
         .join(
           '',
         )}</select> ${btn('Fiche de zone', "printSet($('zone').value)")}`
     : ''
 }
 <hr><h3>Exposer ma création</h3><label>Titre<input maxlength="45" value="${esc(o.title)}" onchange="current().title=this.value;save()"></label>
 ${liaison.eleve ? `<p>Elle sera visible par la classe quand Mme Le Guern l’aura validée.</p><div class="tools">${btn('Déposer dans mon espace', 'deposer(this)', 'primary')}${fileButton(h ? 'Déposer la photo de la lanterne fabriquée' : 'Déposer la photo de la fresque fabriquée', 'photo')}</div><small>Sur la photo, seulement l’objet : aucune personne.</small>` : `<p>Garde ton passeport pour reprendre ton travail. Seule ta création est à rendre.</p>`}
 <div class="tools">${btn('Télécharger l’image', 'telechargerImage()')}</div><p id="depot" role="status"></p></section>`
}
function page(title, body) {
  return `<section class="sheet" style="width:${format === 'A4' ? 182 : 265}mm"><small>IMAGINE CAMPUS　 /　 MATSURI　　 ${liaison.eleve ? esc(liaison.eleve.prenom) + ' · ' + esc(liaison.eleve.nomClasse) : 'Nom ________________　Classe ______'}</small><h2>${title}</h2>${body}
 <svg width="54mm" height="6mm" viewBox="0 0 54 6"><path d="M2 1v4M2 3h50M52 1v4" stroke="black" stroke-width=".25"/><text x="27" y="2.5" text-anchor="middle" font-size="2.6">50 mm</text></svg></section>`
}
/** Lanterne « Un jardin suspendu » : carton décoré dessous, calque dessus, trois cure-dents. */
// Les unités du viewBox sont des millimètres. Aucun ajustement à la taille du papier.
function plancheHoshi(h, blank, mobile = false) {
  const {lengths, mids} = geometry(h.v)
  const calque = !!h.calque
  const milieu = [0,1].map(i => {
    const a=h.v.map(p=>p[i])
    return (Math.min(...a)+Math.max(...a))/2
  })
  const mesures = lengths.map((x,i)=>['AB','BC','CA'][i]+' '+fmt(x)+' mm').join('   ·   ')
  const titre = esc(String(h.title || 'Hoshi Matsuri').slice(0,22))
  function piece(top, y) {
    const miroir = !top && calque ? -1 : 1
    const centre = 103
    const xy = ([x,z]) => [centre + miroir*(x-milieu[0]), y+z-milieu[1]]
    const v=h.v.map(xy)
    const [sx,sy]=xy(h.pin)
    const nom=mobile?'Mobile':top?(calque?'Calque':'Carton'):'Carton'
    const cote=mobile?'Patron':top?'Dessus':'Dessous'
    const motif = !top && calque && !blank && !eco
      ? `<g transform="translate(${centre} ${y}) scale(${miroir} 1) translate(${-milieu[0]} ${-milieu[1]})">${decorDessous(h,'fiche')}</g>` : ''
    const lignes = !blank && calque && !motif ? mids.map((m,i)=>`<path d="M${v[i]}L${xy(m)}" stroke="${eco?'#666':'#ac2840'}" stroke-width=".34" fill="none"/>`).join('') : ''
    const lettres = v.map(([x,z],i)=>{
      const sens=x<centre?-1:1
      return `<text x="${x+3.4*sens}" y="${Math.max(y-63,Math.min(y+65,z+1.35))}" text-anchor="middle" font-weight="bold" stroke="white" stroke-width="1" paint-order="stroke">${abc[i]}${top&&!mobile?'′':''}</text>`
    }).join('')
    return `<g transform="translate(6 ${y+53}) rotate(-90)" fill="#513040">
      <text font-size="4.3" font-weight="bold">${cote} · ${nom}</text>
      <text y="5.2" font-size="3.1">${top?(mobile?'Report sur le support':blank?'Construire les médianes':'S indique la suspension choisie'):calque?'Décor vers le sol · vue inversée':'Reporter sur le carton'}</text></g>
      ${motif}${lignes}<polygon points="${v.join(' ')}" fill="none" stroke="#151515" stroke-width=".32"/>
      ${lettres}
      ${top&&!blank?`<circle cx="${sx}" cy="${sy}" r="1.15" fill="white" stroke="black" stroke-width=".32"/><text x="${sx+2}" y="${sy>y?sy-2:sy+4}" font-weight="bold" stroke="white" stroke-width=".85" paint-order="stroke">S</text>`:''}`
  }
  return `<section class="sheet" style="width:190mm">
  <svg xmlns="http://www.w3.org/2000/svg" width="190mm" height="278mm" viewBox="0 0 190 278" style="width:190mm;height:278mm;margin:0 auto;max-width:none;display:block" font-family="Arial,sans-serif" font-size="3.8" fill="#222">
  <text x="1" y="4.6" font-size="4.1" font-weight="bold" fill="#72263d">HOSHI　/　${titre}</text>
  <text x="1" y="10.6" font-size="3.3">${mesures}</text>
  <text x="96" y="4.6" font-size="3.1">Pseudo _____________</text>
  <text x="163" y="4.5" text-anchor="middle" font-size="3.2">100 % · vérifier 50 mm</text>
  <path d="M138 7v4M138 9h50M188 7v4" stroke="black" stroke-width=".28"/>
  <path d="M1 13H189${mobile?'':'M1 145H189'}" stroke="#aaa" stroke-width=".18" stroke-dasharray="2 1.5"/>
  ${mobile?piece(true,126):piece(false,79)+piece(true,211)}
  </svg></section>`
}

// Une notice commune ne reprend ni le titre ni les mesures d'un projet individuel.
function noticePage(h, commune = false) {
  const {lengths} = geometry(h.v)
  const mesure = n => fmt(Math.round(n*10)/10)
  const cote = i => mesure(lengths[i])
  const hauteur = commune ? 50 : h.height
  const calque = commune || h.calque
  const materiau = calque ? 'calque' : 'carton'
  const schema = schema31({height:hauteur})
  const suspension = commune
    ? 'Pour le modèle sans perle ni parois, place le point de suspension S en G.'
    : `Sur le dessus, vérifie les distances ${h.v.map((p,i)=>'S'+abc[i]+'′ ≈ '+mesure(dist(h.pin,p))+' mm').join(' · ')}. ${physics(h).angle>1?'Ton essai penche. Vérifie S dans le simulateur avant de percer.':'Vérifie S avant de percer.'}${!h.weight&&!h.faces?' Pour une lanterne droite, vise G.':''}`
  const panneaux = !commune && h.faces
    ? `Découpe trois parois en papier de ${h.paper} g/m², hautes de ${hauteur} mm et larges de ${lengths.map(mesure).join(', ')} mm, pour AB, BC et CA. Colle-les aux tiges.` : ''
  const lest = !commune && h.weight ? `Fixe la perle de ${h.weight} g à mi-hauteur de la tige ${abc[h.corner]}.` : ''
  const dessus = (h.v[1][0]-h.v[0][0])*(h.v[2][1]-h.v[0][1]) < (h.v[1][1]-h.v[0][1])*(h.v[2][0]-h.v[0][0])
  return `<section class="sheet" style="width:182mm;font:11pt/1.35 Arial;color:#272336">
    <div style="font-size:9pt;letter-spacing:1.6px;font-weight:bold;color:#6b3b4e">IMAGINE CAMPUS　 /　 HOSHI MATSURI　 /　 ${commune?'FICHE DE CLASSE':'FABRICATION'}</div>
    <h2 style="font-size:21pt;margin:3mm 0">Assembler ma lanterne</h2>
    <div style="display:grid;grid-template-columns:1fr 78mm;gap:4mm;align-items:center;padding:3mm 4mm;background:#f7f3ed;border-top:1.5pt solid #87344b">
      <div><b>Matériel pour une lanterne</b>
      <p>Un carton de ${commune?250:h.card} g/m², une feuille de ${materiau} de ${commune?90:h.top} g/m², trois tiges en bois sans pointes de ${hauteur} mm, 60 cm de fil et une petite rondelle en carton fin.</p>
      Règle, crayon, gomme, compas, ciseaux, feutres, colle vinylique et pâte à modeler.</div>
      <div class="schema31" style="width:78mm">${schema}</div>
    </div>
    <p style="margin:3mm 0"><b>Avant de découper</b> · Sur la feuille de gabarits, vérifie que le trait mesure 5 cm. Imprime à 100 % sans ajustement.${commune?' Utilise les longueurs de ta propre feuille.':` AB ≈ ${cote(0)} mm, BC ≈ ${cote(1)} mm, CA ≈ ${cote(2)} mm.`}</p>
    <h3 style="margin:3mm 0 1mm;color:#762a42">1　Préparer le dessous</h3>
    <p>${calque?'Le décor est vu depuis le sol. Colorie les six zones si nécessaire. Colle la face non imprimée du gabarit sur le carton.':'Reporte le triangle du dessous sur le carton.'} Note les lettres des sommets au dos, puis découpe uniquement le contour noir. ${calque?'Retourne le carton, décor contre la table.':''}</p>
    <h3 style="margin:3mm 0 1mm;color:#762a42">2　Construire le dessus et repérer G</h3>
    <p>Reproduis le second triangle sur le ${materiau}. Marque A′, B′ et C′. Place les milieux des trois côtés. Trace en rouge chaque médiane en reliant un sommet au milieu du côté opposé. Les trois médianes se coupent en G. Découpe le contour et vérifie que A′ se superpose à A, B′ à B et C′ à C.</p>
    <p><b>Sans gabarit</b> · Trace [AB], A à gauche. Au compas, trace un arc de centre A et de rayon AC, puis un arc de centre B et de rayon BC. Place C à l’intersection ${commune?'qui respecte l’orientation du modèle':dessus?'au-dessus de (AB)':'au-dessous de (AB)'}. Reproduis le même triangle pour le dessus.</p>
    <h3 style="margin:3mm 0 1mm;color:#762a42">3　Fixer le fil avant de fermer</h3>
    <p>${suspension} Un adulte colle le renfort sous le dessus et perce les deux épaisseurs en S, loin du bord. Passe le fil par le haut et fais un gros nœud sous le renfort. Tire doucement pour le tester. Le fil ne traverse pas le fond.</p>
    <h3 style="margin:3mm 0 1mm;color:#762a42">4　Monter et tester</h3>
    <p>Colle une tige à chaque sommet du fond. Cale les trois tiges à angle droit avec de la pâte. Après prise, colle le dessus en faisant correspondre les lettres. ${panneaux} ${lest} Laisse sécher selon les indications de la colle, puis retire les cales.</p>
    <p>Soulève la lanterne de quelques centimètres au-dessus de la table. ${commune?'Le dessous est-il horizontal ?':`Compare avec la pente prévue de ${mesure(physics(h).angle)}°.`} Si elle penche, vérifie les tiges, la colle et la position du fil.</p>
    <div style="border-top:1pt solid #87344b;margin-top:3mm;padding-top:2mm;font-weight:bold">Décoration sans flamme. Seul un adulte accroche les lanternes en hauteur.</div>
  </section>`
}
function printH(h, blank, which) {
  if(which==='parois' && h.faces) {
    const {lengths}=geometry(h.v)
    const [A, B, C] = h.v,
      rev = (B[0] - A[0]) * (C[1] - A[1]) > (B[1] - A[1]) * (C[0] - A[0])
    const panels = parPages(lengths
          .map((w, i) =>
              `<h3>Paroi ${abc[(i + Number(rev)) % 3]}${abc[(i + Number(!rev)) % 3]} · vue extérieure</h3><p>${fmt(w)} × ${h.height} mm · Le bord du haut rejoint la base supérieure. De gauche à droite, ${abc[(i + Number(rev)) % 3]} puis ${abc[(i + Number(!rev)) % 3]}.</p>
 <svg width="${w + 1}mm" height="${h.height + 1}mm" viewBox="0 0 ${w + 1} ${h.height + 1}"><rect x=".5" y=".5" width="${w}" height="${h.height}" stroke="black" stroke-width=".25" fill="${eco || blank ? 'white' : h.tint}"/>${eco || blank ? '' : `<image href="${h.art}" x="${0.5 + w * 0.12}" y="${0.5 + h.height * 0.12}" width="${w * 0.76}" height="${h.height * 0.76}" preserveAspectRatio="none"/>`}</svg>`,
          ), h.height + 24)
    return panels
  }
  const bases=plancheHoshi(h,blank)
  return which==='bases'?bases:bases+noticePage(h)
}
function parPages(blocs, hauteur) {
  let n = Math.max(1, Math.floor((format === 'A4' ? 232 : 355) / hauteur)), r = ''
  for (let i = 0; i < blocs.length; i += n) r += page('Parois', '<p>Découpe sur le trait. Assemble au ruban adhésif fin, sans languettes.</p>' + blocs.slice(i, i + n).join(''))
  return r
}
function supply(p) {
  let across = Math.floor((format === 'A4' ? 180 : 265) / p.mm),
    down = Math.floor((format === 'A4' ? 240 : 360) / p.mm)
  return { across, down, cap: across * down }
}
function materials(p, a = p.cells, start = 0, end = Infinity) {
  let { cap } = supply(p),
    all = Object.keys(counts(p.cells)),
    m = counts(a)
  return `<table><tr><th>Code</th><th>Couleur</th><th>Carrés</th><th>Feuilles*</th></tr>${Object.keys(
    m,
  )
    .slice(start, end)
    .map(
      (c) =>
        `<tr><td>${all.indexOf(c) + 1}</td><td><span style="background:${eco ? 'white' : c};border:1px solid #999">　　 </span> ${nomCouleur(c)}</td><td>${m[c]}</td><td>${Math.ceil(m[c] / cap)}</td></tr>`,
    )
    .join(
      '',
    )}</table><small>* Feuilles ${format} de cette couleur.</small>`
}
function mapSvg(p, z, real = false) {
  let { x, y, w, h, cells } = z,
    l = real ? 5 : Math.min(14, 140 / Math.max(w, h)),
    colors = Object.keys(counts(p.cells))
  let label = (i, j, t, fill = 'black') =>
    `<text x="${(i + 0.5) * l}" y="${(j + 0.68) * l}" text-anchor="middle" font-size="${Math.min(3.4, l * 0.38)}" fill="${fill}">${t}</text>`
  return `<svg width="${(w + 1) * l + 0.5}mm" height="${(h + 1) * l + 0.5}mm" viewBox="0 0 ${(w + 1) * l + 0.5} ${(h + 1) * l + 0.5}">${cells
    .map((c, k) => {
      let i = (k % w) + 1,
        j = Math.floor(k / w) + 1
      return (
        (i === 1 ? label(0, j, y + j) : '') +
        (j === 1 ? label(i, 0, x + i) : '') +
        `<rect x="${i * l}" y="${j * l}" width="${l}" height="${l}" fill="${(!eco && c) || 'white'}" stroke="#888" stroke-width=".12"/>` +
        (c
          ? label(
              i,
              j,
              colors.indexOf(c) + 1,
              !eco &&
                parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) < 270
                ? 'white'
                : 'black',
            )
          : '')
      )
    })
    .join('')}${
    real
      ? zones(p)
          .map(
            (t) =>
              `<rect x="${(t.x + 1) * l}" y="${(t.y + 1) * l}" width="${t.w * l}" height="${t.h * l}" stroke="black" stroke-width=".48" fill="none"/>`,
          )
          .join('')
      : ''
  }</svg>`
}
function printP(p, which) {
  let { cap, across, down } = supply(p),
    m = metrics(p),
    zs = zones(p),
    nc = Object.keys(counts(p.cells)).length,
    ensemble = nc <= 8 && p.n <= 24
  let out = page(
    'Pixel Matsuri · Plan général',
    `<p>Modèle à pixels de 5 mm. Les traits forts séparent les zones. Colonnes de zones A à ${'ABCDEFGH'[p.cols - 1]} de gauche à droite, rangées 1 à ${p.rows} de haut en bas.</p>${mapSvg(p, { x: 0, y: 0, w: p.n, h: p.n, cells: p.cells }, true)}<p>Coefficient ______　Côté final ______ cm　Quantité ______</p><p>Aire colorée ______ cm²　Aire du support ______ cm²</p>${ensemble ? '<h3>Matériaux</h3>' + materials(p) : ''}`,
  )
  let tables = (a, title) =>
    Array.from(
      { length: Math.ceil(Object.keys(counts(a)).length / 22) },
      (_, i) => page(title, materials(p, a, i * 22, i * 22 + 22)),
    ).join('')
  if (!ensemble) out += tables(p.cells, 'Matériaux · Ensemble')
  for (let j = 0; j < zs.length; j += 22)
    out += page(
      'Répartition · Support de ' + fmt(m[1]) + ' cm de côté',
      '<table><tr><th>Zone</th><th>Responsable</th><th>Lignes</th><th>Colonnes</th><th>Carrés</th></tr>' +
        zs
          .slice(j, j + 22)
          .map(
            (z) =>
              `<tr><td>${z.id}</td><td>${esc(p.names[z.id] || '________')}</td><td>${z.y + 1}–${z.y + z.h}</td><td>${z.x + 1}–${z.x + z.w}</td><td>${z.cells.filter(Boolean).length}</td></tr>`,
          )
          .join('') +
        '</table>',
    )
  let w = across * p.mm,
    h = down * p.mm
  out += page(
    'Découpe · ' + p.mm + ' mm par carré',
    `<p>Par feuille ${format}, tracer ${across} colonnes × ${down} lignes sur une surface de ${w} × ${h} mm. Soit ${cap} carrés. Pour la dernière feuille, ne découper que le reste nécessaire.</p><svg width="150mm" height="93mm" viewBox="0 0 ${w + 2} ${h + 2}"><defs><pattern id="cut" width="${p.mm}" height="${p.mm}" patternUnits="userSpaceOnUse"><path d="M${p.mm} 0H0V${p.mm}" stroke="#444" fill="none" stroke-width=".55"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#cut)" stroke="black"/></svg><p>Schéma réduit. Gabarit d’un carré à taille réelle ci-dessous.</p><svg width="${p.mm + 1}mm" height="${p.mm + 1}mm" viewBox="0 0 ${p.mm + 1} ${p.mm + 1}"><rect x=".5" y=".5" width="${p.mm}" height="${p.mm}" fill="none" stroke="black" stroke-width=".2"/></svg>`,
  )
  if (which === 'plan') return out
  if (which) out = ''
  for (let z of zs)
    if (!which || which === z.id) {
      let nz = Object.keys(counts(z.cells)).length, title =
        'Zone ' + z.id + ' · ' + esc(p.names[z.id] || '________________')
      out +=
        page(
          title,
          `<p>Place le coin haut gauche à ${fmt((z.x * p.mm) / 10)} cm du bord gauche et ${fmt((z.y * p.mm) / 10)} cm du haut. Zone de ${fmt((z.w * p.mm) / 10)} × ${fmt((z.h * p.mm) / 10)} cm.</p>${mapSvg(p, z)}<p>Plan de repérage réduit ou agrandi. Colle un carré de ${p.mm} mm par case numérotée. Laisse les autres vides. Vérifie les raccords.</p>${nz <= 8 ? materials(p, z.cells) : ''}`,
        ) + (nz <= 8 ? '' : tables(z.cells, title + ' · Couleurs'))
    }
  return out
}
function printSet(which) {
  let style =
    $('paper') || document.head.appendChild(document.createElement('style'))
  style.id = 'paper'
  style.textContent = '@page{size:' + format + ' portrait;margin:' + (tab==='hoshi'?'8mm':'12mm') + '}'
  document.querySelector('article').innerHTML =
    tab === 'hoshi' ? which==='classe'?noticePage(S.h,true):which==='notice'?noticePage(S.h):printH(S.h, which==='blank', which) : printP(S.p, which)
  if (tab === 'pixel' && S.p.pass) liaison.progres('pixel', { fait: 3, total: 3 })
  setTimeout(() => window.print(), 150)
}
