let eco = false,
  format = 'A4'
function fabrication(o) {
  let h = tab === 'hoshi'
  return `<section class="box"><h2>${h ? 'La lanterne à suspendre' : 'La fresque de la classe'}</h2>${h ? `<div class="scene" id="view">${lantern(o, 'live', o.yaw, o.calque)}</div><p>Inclinaison prévue · ${fmt(physics(o).angle)}°</p>` : `<img class="pixelated" style="width:100%" src="${bitmap(o.cells, o.n, '#ffffff')}"><p>Support carré de ${fmt(metrics(o)[1])} cm de côté</p>`}
 <label>Observation après fabrication<input maxlength="140" placeholder="Qu’as-tu constaté ?" value="${esc(o.note)}" onchange="current().note=this.value;save()"></label></section>
 <section class="box"><h2>Fichiers de fabrication</h2><p>${h ? o.calque ? 'Le dessous décoré, le dessus à décalquer, la notice et la fiche de recherche.' : 'Deux bases, trois parois, notice et fiche de recherche.' : 'Modèle, plan général, quantités, découpe et une fiche par zone.'}</p>
 <div class="row"><label>Papier<select onchange="format=this.value"><option>A4</option><option ${format === 'A3' ? 'selected' : ''}>A3</option></select></label><label>Encre<select onchange="eco=!!+this.value">${options(['Couleur', 'Économique'], +eco)}</select></label></div>
 <div class="note">Choisis « Taille réelle » ou 100 %, désactive les en-têtes et mesure le trait de 50 mm avant découpe.</div><div class="tools">${btn('Tout imprimer', 'printSet()', 'primary')}${h ? btn('Patron vierge', 'printSet("blank")') : btn('Plan seul', 'printSet("plan")')}</div>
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
 ${liaison.eleve ? `<p>Elle sera visible par la classe quand Mme Le Guern l’aura validée.</p><div class="tools">${btn('Déposer dans mon espace', 'deposer(this)', 'primary')}${fileButton(h ? 'Déposer la photo de la lanterne fabriquée' : 'Déposer la photo de la fresque fabriquée', 'photo')}</div><small>Sur la photo, seulement l’objet : aucune personne.</small>` : `<p>Pour la déposer dans ton espace, entre d’abord avec ta carte élève depuis le campus. Ton travail reste enregistré sur cet appareil.</p>`}
 <div class="tools">${btn('Télécharger l’image', 'telechargerImage()')}</div><p id="depot" role="status"></p></section>`
}
function page(title, body) {
  return `<section class="sheet" style="width:${format === 'A4' ? 182 : 265}mm"><small>IMAGINE CAMPUS　 /　 MATSURI　　 ${liaison.eleve ? esc(liaison.eleve.prenom) + ' · ' + esc(liaison.eleve.nomClasse) : 'Nom ________________　Classe ______'}</small><h2>${title}</h2>${body}
 <svg width="54mm" height="6mm" viewBox="0 0 54 6"><path d="M2 1v4M2 3h50M52 1v4" stroke="black" stroke-width=".25"/><text x="27" y="2.5" text-anchor="middle" font-size="2.6">50 mm</text></svg></section>`
}
/** Lanterne « Un jardin suspendu » : carton décoré dessous, calque dessus, trois cure-dents. */
function printCalque(h, blank) {
  let { g, lengths } = geometry(h.v), f = physics(h), w = h.v.map(([x, y]) => [160 - x, y]), s = [160 - h.pin[0], h.pin[1]], G = [160 - g[0], g[1]]
  const noms = (v) => v.map(([x, y], i) => `<text x="${x}" y="${y + (y > 75 ? 7 : -3)}" text-anchor="middle" font-size="4">${abc[i]}</text>`).join('')
  const trou = (p) => blank ? '' : `<circle cx="${p[0]}" cy="${p[1]}" r="1.1" fill="white" stroke="black" stroke-width=".3"/><text x="${p[0] + 2}" y="${p[1] - 1}" font-size="4">S</text>`
  const svg = (x) => `<svg width="174mm" height="154mm" viewBox="-7 -7 174 154">${x}</svg>`, contour = (v) => `<polygon points="${v.map(point).join(' ')}" fill="none" stroke="black" stroke-width=".3"/>`
  const mesures = `<p>AB = ${fmt(lengths[0])} mm　 BC = ${fmt(lengths[1])} mm　 CA = ${fmt(lengths[2])} mm</p>`
  const traits = eco || blank ? geometry(w).mids.map((m, i) => `<path d="M${point(w[i])}L${point(m)}" stroke="#888" stroke-width=".25" fill="none"/>`).join('') : `<g transform="matrix(-1 0 0 1 160 0)">${decorDessous(h, 'pr')}</g>`
  return (
    page('01  /  Le dessous, vu d’en bas', `<p>${blank ? 'Décore les six morceaux.' : 'À colorier ou à coller sur le carton, décor vers le sol.'} Les sommets sont inversés : c’est normal, on regarde par en dessous.</p>${svg((blank ? '' : traits) + contour(w) + noms(w) + trou(s))}${mesures}`) +
    page('02  /  Le dessus, à décalquer', `<p>Pose le calque sur cette page. Trace le contour au crayon et les trois médianes en rouge.</p>${svg((blank ? '' : medianes(h.v, 0.5)) + contour(h.v) + noms(h.v) + trou(h.pin))}${mesures}<p>${blank ? 'Construis les milieux I, J et K, puis les trois médianes. Place G.' : 'Vérifie à la règle que les trois médianes se coupent bien en un seul point.'}</p>`) +
    page('Hoshi Matsuri · Monter et tester', `<h3>Matériel</h3>Carton fin, papier calque, 3 cure-dents coupés à ${fmt(h.height)} mm, colle vinylique, fil, 2 perles, pâte à modeler.
 <h3>1 · Coller</h3>Colle le dessous décoré sur le carton, décor vers l’extérieur, puis découpe. Mets une toute petite goutte de colle à chaque sommet, sur la face non décorée. Dresse les trois cure-dents et cale-les avec la pâte à modeler pendant le séchage.
 <h3>2 · Fermer</h3>Pose le calque sur les cure-dents, sommet sur sommet, avec une goutte de colle à chaque fois. Laisse sécher.
 <h3>3 · Suspendre</h3>Perce en S avec une aiguille, sur une gomme. Passe le fil : un nœud et une perle sous le carton, une perle au-dessus du calque.
 <h3>Fiche de recherche</h3><p>Pourquoi deux médianes suffisent-elles pour construire G ?</p><hr class="ecrire"><hr class="ecrire"><p>Inclinaison prévue ______ °　　 Inclinaison observée ______ °</p><p>Ma lanterne penche un peu. Explique ce qui a pu se passer.</p><hr class="ecrire"><hr class="ecrire">${blank ? '' : `<p>Simulation : masse ${fmt(f.total)} g, inclinaison ${fmt(f.angle)}°.</p>`}`)
  )
}
function printH(h, blank) {
  if (h.calque) return printCalque(h, blank)
  let { g, mids, lengths } = geometry(h.v),
    f = physics(h)
  let base = (top) =>
    page(
      top ? '01  /  Base supérieure' : '02  /  Base inférieure',
      `<p>Découpe le contour noir. ${top ? 'S indique le point de fixation choisi.' : 'Garde la même orientation que le dessus.'}</p>
 <svg width="174mm" height="154mm" viewBox="-7 -7 174 154"><polygon points="${h.v.map(point).join(' ')}" fill="none" stroke="black" stroke-width=".28"/>${h.v.map(([x, y], i) => `<text x="${x}" y="${y + (y > 75 ? 7 : -3)}" text-anchor="middle" font-size="4">${abc[i]}</text>`).join('')}
 ${top && !blank ? `<circle cx="${h.pin[0]}" cy="${h.pin[1]}" r="1" stroke="black" stroke-width=".25" fill="none"/><text x="${h.pin[0] + 2}" y="${h.pin[1]}" font-size="4">S</text>` : ''}</svg>
 <p>AB = ${fmt(lengths[0])} mm　 BC = ${fmt(lengths[1])} mm　 CA = ${fmt(lengths[2])} mm</p>
 <p>${top ? 'Construis les milieux I, J et K de [BC], [CA] et [AB]. Trace les trois médianes. Où se situe G par rapport à ton point de suspension ?' : 'Repère les trois sommets sur le carton avant de retirer le patron. Prépare trois entretoises de ' + h.height + ' mm.'}</p>`,
    )
  let [A, B, C] = h.v,
    rev = (B[0] - A[0]) * (C[1] - A[1]) > (B[1] - A[1]) * (C[0] - A[0])
  let panels = h.faces
    ? parPages(lengths
        .map((w, i) =>
            `<h3>Paroi ${abc[(i + Number(rev)) % 3]}${abc[(i + Number(!rev)) % 3]} · vue extérieure</h3><p>${fmt(w)} × ${h.height} mm · Le bord du haut rejoint la base supérieure. De gauche à droite, ${abc[(i + Number(rev)) % 3]} puis ${abc[(i + Number(!rev)) % 3]}.</p>
 <svg width="${w + 1}mm" height="${h.height + 1}mm" viewBox="0 0 ${w + 1} ${h.height + 1}"><rect x=".5" y=".5" width="${w}" height="${h.height}" stroke="black" stroke-width=".25" fill="${eco || blank ? 'white' : h.tint}"/>${eco || blank ? '' : `<image href="${h.art}" x="${0.5 + w * 0.12}" y="${0.5 + h.height * 0.12}" width="${w * 0.76}" height="${h.height * 0.76}" preserveAspectRatio="none"/>`}</svg>`,
        ), h.height + 24)
    : ''
  return (
    base(true) +
    base(false) +
    panels +
    page(
      'Hoshi Matsuri · Monter et tester',
      `
 <svg width="162mm" height="56mm" viewBox="0 0 162 56"><g stroke="#463743" fill="none" stroke-width=".65"><path d="M2 40H45L18 10ZM2 40L31.5 25M45 40L10 25M18 10L23.5 40M60 17H104L78 4ZM60 17v33h44V17M78 4V37L60 50M78 37L104 50M120 18H160L136 7ZM120 18V50H160V18M139 0V14"/></g><text font-size="13" x="132" y="39">✧</text></svg>
 <h3>1 · Préparer</h3>Reporte deux triangles identiques sur du carton de ${h.card} g/m². Marque S sur le dessus. Fixe un fil en S avec un petit morceau de ruban. Utilise uniquement du papier décoratif, sans flamme.
 <h3>2 · Assembler</h3>Relie les sommets correspondants avec trois tiges identiques de ${h.height} mm, ${h.rod} g chacune. Maintiens les bases parallèles. ${h.faces ? 'Ajoute les parois de ' + h.paper + ' g/m².' : ''} ${h.weight ? 'Fixe ' + h.weight + ' g au milieu de la tige ' + abc[h.corner] + '.' : ''}
 <h3>3 · Expérimenter</h3>Suspends par le fil. Compare le bord le plus incliné à l’horizontale puis déplace le fil. Pour mesurer l’angle du plan, observe de profil suivant la plus grande pente.
 <h3>Fiche de recherche</h3><p>Explique pourquoi deux médianes suffisent à construire G.</p><hr><p>Prévision pour S ______ °　 Observation ______ °</p><p>Le fil passe-t-il au-dessus du centre de masse ? Justifie les écarts avec le modèle.</p><hr><hr>${blank ? '' : 'Simulation · ' + fmt(f.total) + ' g, inclinaison ' + fmt(f.angle) + '°.'}`,
    )
  )
}
/** Regroupe les parois pour ne pas gaspiller de papier : autant que la feuille en contient. */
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
  style.textContent = '@page{size:' + format + ' portrait;margin:12mm}'
  document.querySelector('article').innerHTML =
    tab === 'hoshi' ? printH(S.h, which) : printP(S.p, which)
  if (tab === 'pixel' && S.p.pass) liaison.progres('pixel', { fait: 3, total: 3 })
  setTimeout(() => window.print(), 150)
}
